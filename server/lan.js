import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { networkInterfaces } from 'node:os'
import { WebSocketServer } from 'ws'
import { Lobby } from './rooms.js'
import { Parties } from './parties.js'
import { plainRoom } from './room-link.js'

const local = ip => /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(ip)
export function addresses() {
  return Object.values(networkInterfaces()).flat()
    .filter(n => n.family === 'IPv4' && !n.internal && local(n.address)).map(n => n.address)
}

export function lanServer(html, parties = new Parties(new Lobby())) {
  const ws = new WebSocketServer({noServer:true,maxPayload:1024})
  function allowed(req) {
    const {localAddress,remoteAddress,localPort} = req.socket
    return local(remoteAddress) && local(localAddress) && req.headers.host === `${localAddress}:${localPort}`
  }
  const http = createServer((req,res)=>{
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Frame-Options','DENY')
    if (!allowed(req)) return res.writeHead(403).end()
    if (req.url==='/favicon.ico') return res.writeHead(204).end()
    if (req.url==='/invite' && req.method==='GET' && req.socket.remoteAddress==='127.0.0.1') {
      const ips=addresses().filter(ip=>!ip.startsWith('169.254.'))
      res.setHeader('Content-Type','application/json')
      return res.end(JSON.stringify([...new Set(ips)].map(ip=>'http://'+ip+':'+req.socket.localPort)))
    }
    if (req.url === '/') return res.writeHead(302,{Location:'/lan'}).end()
    if (req.method !== 'GET' || req.url !== '/lan') return res.writeHead(404).end()
    res.setHeader('Content-Type','text/html; charset=utf-8')
    const stream = createReadStream(html)
    stream.on('error',()=>res.destroy()).pipe(res)
    res.on('close',()=>stream.destroy())
  })
  http.on('upgrade',(req,socket,head)=>{
    if (!allowed(req) || req.url !== '/rooms' || req.headers.origin !== `http://${req.headers.host}` || ws.clients.size >= 160)
      return socket.destroy()
    ws.handleUpgrade(req,socket,head,conn=>plainRoom(conn,parties))
  })
  http.once('listening',()=>{
    let last = performance.now()
    const timer = setInterval(()=>{
      const now = performance.now()
      parties.advance((now-last)/1000)
      last = now
    },1000/60)
    http.once('close',()=>clearInterval(timer))
  })
  return http
}
