import { joinRoom } from './room-link.js'
import { WebSocketServer } from 'ws'
import { createHash, timingSafeEqual } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { accept, signing } from '../transport/channel.js'

// Every player in a room receives the same frame. Compress it once, then
// encrypt separately with each connection's key and counter.
const frames = new WeakMap()
function compressed(msg) {
  let bytes = frames.get(msg)
  if (!bytes) {
    bytes = gzipSync(JSON.stringify(msg), { level: 2 })
    if (msg.type === 'state' || msg.type === 'frame') frames.set(msg, bytes)
  }
  return bytes
}

export function sealed({ privateKey, hash, attempts, sessions, issue, parties, invites }) {
  const key = crypto.subtle.importKey('pkcs8', Buffer.from(privateKey,'base64'), signing, false, ['sign'])
  const ws = new WebSocketServer({noServer:true, maxPayload:1040})
  function signIn(ip, { type, name, password }) {
    const admin = type === 'adminSignIn'
    const bucket = `${admin ? 'admin' : 'player'}:${ip}`
    const failures = attempts.get(bucket) ?? 0
    if (failures >= (admin ? 6 : 12) || sessions.size >= 2000) return {error:'limit'}
    if (!admin && (typeof name !== 'string' || !/^[\p{L}\p{N}_-]{1,10}$/u.test(name) ||
        name.normalize('NFKC').toLowerCase() === 'admin')) return {error:'invalid'}
    if (typeof password !== 'string' || !password) return {error:'invalid'}
    const now = Date.now()
    const expires = !admin && invites?.expires(password, now)
    const valid = admin ? invites?.isAdmin(password) :
      expires || timingSafeEqual(createHash('sha256').update(password).digest(), hash)
    if (!valid) {
      attempts.set(bucket, failures + 1)
      return {error:'invalid'}
    }
    attempts.delete(bucket)
    const account = {name:admin ? 'admin' : name, admin}
    const maxUntil = now + (admin ? 3600000 : 86400000)
    const until = Math.min(expires || maxUntil, maxUntil)
    const inviteKey = expires ? invites.key(password) : undefined
    const ticket = issue(until, account, inviteKey, maxUntil)
    return {...account, now, until, ticket, maxUntil, editableInvites:admin}
  }
  return (req, socket, head) => {
    if (req.url !== '/connect' || req.headers.origin !== 'null' || ws.clients.size >= 160)
      return socket.destroy()
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress
    ws.handleUpgrade(req, socket, head, conn => {
      let channel, game, loggingIn = false, failed = false, queued = 0
      let read = Promise.resolve(), write = Promise.resolve()
      const timer = setTimeout(() => conn.terminate(),15000)
      conn.once('close', () => clearTimeout(timer))
      function fail() {
        failed = true
        conn.terminate()
      }
      conn.on('error',fail)
      function send(bytes) {
        if (++queued > 32) return fail()
        write = write.then(async () => {
          if (failed || conn.readyState !== 1) return
          const encrypted = await channel.seal(bytes)
          await new Promise((resolve,reject) => conn.send(encrypted, err => err ? reject(err) : resolve()))
          queued--
        }).catch(fail)
        return write
      }
      async function replyOnce(result) {
        loggingIn = true
        await send(compressed(result))
        conn.close()
      }
      async function processFrame(data) {
        if (failed || loggingIn || conn.readyState !== 1) return
        if (!channel) {
          const {session,reply} = await accept(data,await key)
          channel = session
          conn.send(reply)
          return
        }
        const m = JSON.parse(Buffer.from(await channel.open(data)).toString())
        if (game) return game(m)
        if (m?.type === 'signin' || m?.type === 'adminSignIn') return replyOnce(signIn(ip, m))
        // Only a server-issued account session can reach the room service.
        // Reject old party/hello frames before any room lookup or response.
        const session = sessions.get(m?.ticket)
        const valid = () => session?.account && session.until > Date.now()
        if (!valid()) return conn.close(4401)
        if (m.type === 'logout') {
          session.expire()
          return replyOnce({ok:true})
        }
        if (m.type === 'invite' || m.type === 'updateInvite') {
          if (!session.account.admin || !invites) return conn.close(4403)
          if (parties.rooms.has(m.code)) return replyOnce({error:'reserved'})
          const update = m.type === 'updateInvite'
          if (update && m.minutes === undefined) return replyOnce({error:'duration'})
          const result = invites.issue(m.code, Date.now(), m.minutes, update)
          if (update && !result.error) {
            const inviteKey = invites.key(m.code)
            for (const player of sessions.values()) {
              if (player.inviteKey === inviteKey && player.until > result.now)
                player.setDeadline(result.until ?? player.maxUntil)
            }
          }
          return replyOnce(result)
        }
        if (m.type !== 'party') return conn.close(1008)
        if (session.account.admin) return conn.close(4403)
        const bucket = `party:${ip}`
        const failures = attempts.get(bucket) ?? 0
        const result = failures >= 15 ? {error:'limit'} : joinRoom(conn, parties,
          {...m, name:session.account.name}, msg => valid() && send(compressed(msg)), session.account)
        if (result.error) {
          if (['missing','reserved'].includes(result.error)) attempts.set(bucket, failures + 1)
          return replyOnce({type:'problem',error:result.error})
        }
        clearTimeout(timer)
        session.connections.add(conn)
        conn.once('close', () => session.connections.delete(conn))
        game = input => valid() ? result.handle(input) : conn.close(4401)
      }
      let pending = 0
      conn.on('message',(bytes,binary) => {
        if (!binary || loggingIn || ++pending > 64) return fail()
        read = read.then(() => processFrame(bytes)).catch(fail).finally(() => pending--)
      })
    })
  }
}
