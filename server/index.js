import { plainRoom } from './room-link.js'
import { sealed } from './sealed.js'
import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { WebSocketServer } from 'ws'
import { Lobby } from './rooms.js'
import { Parties } from './parties.js'
import { Invites } from './invites.js'

const privateKey = process.env.GAME_SIGNING_KEY
const origin = process.env.GAME_ORIGIN
const local = origin === 'http://127.0.0.1:3210'
const hash = Buffer.from(process.env.GAME_HASH ?? '', 'hex')
if (hash.length !== 32 || (!privateKey && !local && !origin?.startsWith('https://'))) throw Error('Check GAME_ORIGIN and GAME_HASH')
const sessions = new Map(), attempts = new Map(), clients = new Set()
const lobby = new Lobby()
const invites = privateKey && process.env.ADMIN_HASH ? new Invites(process.env.ADMIN_HASH, hash,
  process.env.STATE_DIRECTORY && `${process.env.STATE_DIRECTORY}/invites.json`) : null
const parties = new Parties(lobby, {
  reserved: code => timingSafeEqual(createHash('sha256').update(code).digest(),hash) || invites?.isAdmin(code) || !!invites?.expires(code),
})
const ws = new WebSocketServer({ noServer: true, maxPayload: 1024,
  perMessageDeflate: { zlibDeflateOptions: { level: 2 } } })
const token = () => randomBytes(24).toString('hex')
function issue(until = Date.now()+86400000, account, inviteKey, maxUntil = until) {
  const key = token()
  const session = { until, tabs: new Map(), account, connections: new Set(), inviteKey, maxUntil }
  sessions.set(key, session)
  if (account) {
    let timer
    session.expire = () => {
      clearTimeout(timer)
      sessions.delete(key)
      session.until = 0
      for (const client of session.connections) client.close(4401)
    }
    session.setDeadline = deadline => {
      clearTimeout(timer)
      session.until = Math.min(deadline, maxUntil)
      timer = setTimeout(session.expire, Math.max(0, session.until - Date.now()))
    }
    session.setDeadline(until)
  }
  return key
}
function auth(req) {
  const key = req.headers.cookie?.match(/(?:^|; *)snow=([a-f0-9]{48})(?:;|$)/)?.[1]
  const session = sessions.get(key)
  if (session?.until > Date.now()) return session
}
function status() {
  const modes = [0, 0, 0, 0]
  for (const u of clients) if (u.room || lobby.queue.has(u)) modes[u.mode]++
  return { online: clients.size, modes }
}
const http = createServer(async (req, res) => {
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('X-Frame-Options','DENY')
  const end = (code, text = '') => res.writeHead(code).end(text)
  const file = path => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    const stream = createReadStream(path)
    stream.on('error', () => res.destroy()).pipe(res)
    res.on('close', () => stream.destroy())
  }
  if (req.url === '/healthz') return end(200,'ok')
  if (privateKey) return end(401)
  if (req.url === '/api/login' && req.method === 'POST') {
    if (req.headers.origin !== origin) return end(403)
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress
    if ((attempts.get(ip) ?? 0) >= 12 || sessions.size >= 2000) return end(429)
    attempts.set(ip, (attempts.get(ip) ?? 0) + 1)
    const digest = createHash('sha256')
    let size = 0
    try {
      for await (const chunk of req) {
        if ((size += chunk.length) > 400) return end(413)
        digest.update(chunk)
      }
    } catch { return res.destroy() }
    if (!size || !timingSafeEqual(digest.digest(),hash)) return end(401)
    attempts.delete(ip)
    const key = issue()
    res.setHeader('Set-Cookie', `snow=${key}; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400${local?'':'; Secure'}`)
    return end(204)
  }
  if (req.method !== 'GET') return end(405)
  if (req.url === '/favicon.ico') return end(204)
  if (req.url === '/') return file(auth(req) ? 'dist/index.html' : 'server/login.html')
  if (!auth(req)) return end(401)
  if (req.url === '/game') return file('dist/index.html')
  if (req.url === '/api/status') {
    res.setHeader('Content-Type','application/json')
    return end(200,JSON.stringify(status()))
  }
  end(404)
})
const upgrade = privateKey && sealed({privateKey, hash, attempts, sessions, issue, parties, invites})
http.on('upgrade', (req, socket, head) => {
  if (upgrade) return upgrade(req,socket,head)
  const session = auth(req)
  if (!session || !['/ws','/rooms'].includes(req.url) || req.headers.origin !== origin || ws.clients.size >= 160)
    return socket.destroy()
  ws.handleUpgrade(req, socket, head, conn => {
    if (req.url === '/rooms') return plainRoom(conn,parties,session.until)
    const handle = attach(conn,session,msg => conn.send(JSON.stringify(msg)))
    conn.on('message', data => {
      try { handle(JSON.parse(data)) } catch { conn.close(1003) }
    })
  })
})
function attach(conn,session,send) {
    let user, count = 0, since = Date.now()
    let expired = false
    async function expire() {
      if (expired) return
      expired = true
      if (user) lobby.leave(user)
      await send({type:'expired'})
      conn.close(1000)
    }
    const deadline = setTimeout(expire, Math.max(0, session.until - Date.now()))
    conn.alive = true
    conn.on('error', () => conn.terminate())
    conn.on('pong', () => { conn.alive = true })
    function handle(m) {
      if (expired || session.until <= Date.now()) return expire()
      if (Date.now()-since >= 1000) { since = Date.now(); count = 0 }
      if (++count > 120) return conn.close(1008)
      if (!user) {
        if (m?.type !== 'hello') return conn.close(1008)
        let u = session.tabs.get(m.tab)
        if (u?.conn) u = null
        if (!u && session.tabs.size >= 12) return conn.close(1008)
        user = u ?? { tab: token(), send(msg) {
          if (!this.conn || this.conn.readyState !== 1) return
          if (this.conn.bufferedAmount > 512000) return this.conn.terminate()
          this.deliver(msg)
        } }
        user.deliver = send
        user.conn = conn
        session.tabs.set(user.tab,user)
        clients.add(user)
        user.send({ type: 'hello', tab: user.tab, resumed: !!user.room, ...status() })
        if (user.room) lobby.resume(user)
        return
      }
      if (m?.type === 'ping') user.send({ type:'pong', at:m.at, ...status() })
      if (m?.type === 'join') lobby.join(user,m.mode,m.name)
      if (m?.type === 'leave') lobby.leave(user)
      if (m?.type === 'input') user.room?.sim?.input(user.id,m)
    }
    conn.on('close', () => {
      clearTimeout(deadline)
      if (!user) return
      clients.delete(user)
      user.conn = null
      lobby.leave(user,true)
      if (!user.room) session.tabs.delete(user.tab)
    })
    const timer = setInterval(() => {
      if (session.until <= Date.now()) return expire()
      if (!user || !conn.alive) return conn.terminate()
      conn.alive = false
      conn.ping()
    }, 10000)
    conn.once('close', () => clearInterval(timer))
    return handle
}
setInterval(() => {
  attempts.clear()
  for (const [key, s] of sessions) {
    if (s.until <= Date.now()) sessions.delete(key)
    for (const [t,u] of s.tabs) if (!u.conn && !u.room) s.tabs.delete(t)
  }
},60000)
let last = performance.now()
setInterval(() => {
  const now = performance.now()
  const dt = Math.min(0.25, (now-last)/1000)
  lobby.advance(dt)
  parties.advance(dt)
  last = now
}, 1000/60)
http.listen(3210,'127.0.0.1')
