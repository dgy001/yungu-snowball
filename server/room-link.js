import { packFrame } from '../src/wire.js'
// Both transports bind the socket to one seat. A room code never issues a campus session.
export function joinRoom(conn, parties, request, send, account) {
  const player = {send:request.version===2 ? m=>send(packFrame(m)) : send,account,kick:()=>conn.close(4001)}
  const error = parties.enter(player,request)
  if (error) return {error}
  let alive = true, count = 0, since = Date.now()
  const heartbeat = setInterval(() => {
    if (!alive || !player.room) return conn.terminate()
    alive = false
    conn.ping()
  },5000)
  conn.on('pong',()=>{ alive = true })
  conn.once('close',code=>{
    clearInterval(heartbeat)
    if ([4000,4001,4401,4403,1008].includes(code)) parties.leave(player)
    else parties.disconnect(player)
  })
  return {handle(msg) {
    if (Date.now()-since >= 1000) { since = Date.now(); count = 0 }
    if (++count > 120) return conn.close(1008)
    parties.handle(player,msg)
  }}
}

export function plainRoom(conn, parties, until) {
  let handle
  const timer = setTimeout(()=>conn.terminate(),15000)
  const expiry = until && setTimeout(()=>conn.close(1008),Math.max(0,until-Date.now()))
  conn.once('close',()=>{clearTimeout(timer); clearTimeout(expiry)})
  conn.on('error',()=>conn.terminate())
  const send = msg => {
    if (conn.readyState !== 1) return
    if (conn.bufferedAmount > 512000) return conn.terminate()
    conn.send(JSON.stringify(msg))
  }
  conn.on('message',(bytes,binary)=>{
    if (binary || conn.readyState !== 1) return conn.close(1003)
    let m
    try { m = JSON.parse(bytes) } catch { return conn.close(1003) }
    if (handle) return handle(m)
    if (m?.type !== 'party') return conn.close(1008)
    clearTimeout(timer)
    const result = joinRoom(conn,parties,m,send)
    if (result.error) {
      send({type:'problem',error:result.error})
      return conn.close()
    }
    handle = result.handle
  })
}
