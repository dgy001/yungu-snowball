import { roomLink, standalone } from '../transport/launch.js'
import { unpackFrame } from './wire.js'

export const lanPage = globalThis.location?.protocol === 'http:' && location.pathname === '/lan'
export const inviteCode = hash => /^#room=([1-9]\d{5})$/.exec(hash)?.[1]

export class Party {
  constructor(request, notify) {
    this.request = {...request,version:2}
    this.notify = notify
    this.attempt = 0
    this.generation = 0
    this.send = () => {}
    this.open()
  }
  open() {
    const id = ++this.generation
    const active = () => !this.closed && id===this.generation
    const lost = code => {
      if (!active()) return
      ++this.generation
      this.clear()
      this.socket?.close()
      if (code===4401 || code===4403) return this.end('auth')
      if (code===4001 || code===1008) return this.end('seat')
      if (!this.info?.resume) return this.end('lost')
      if (!this.retrying) {
        this.retrying=true
        this.until=performance.now()+29000
      }
      const left=Math.min(this.until,this.deadline)-performance.now()
      if (left<=0) return this.end(performance.now()>=this.deadline ? 'expired':'lost')
      const delay=Math.min(left,300 * 2**Math.min(3,this.attempt++))
      this.notify({type:'reconnect',attempt:this.attempt})
      this.retry=setTimeout(()=>this.open(),delay)
    }
    const ready = send => {
      if (!active()) return
      this.send = m => { if (active() && (!this.retrying || m.type==='leave')) send(m) }
      const r=this.info
      send(r ? {type:'party',version:2,name:this.request.name,code:r.code,resume:r.resume,round:r.round} : this.request)
    }
    const receive = m => {
      if (!active()) return
      this.last=performance.now()
      if (m.type==='pong') {
        const dt=Math.round(this.last-m.at)
        if (dt>=0 && dt<10000) this.notify({type:'latency',ms:dt})
        return
      }
      if (m.type==='disband') return this.end(m.reason)
      if (m.type==='problem' && (!this.info || this.retrying)) return this.end(m.error)
      if (m.type==='roster') {
        clearTimeout(this.timeout)
        this.info=m
        this.deadline=this.last+m.until-m.now
        m.resumed=!!this.retrying
        this.retrying=false
        this.attempt=0
        if (!this.watch && m.resume) {
          const ping=()=>this.send({type:'ping',at:performance.now()})
          ping()
          this.watch=setInterval(()=>{
            if (performance.now()-this.last>6500) return lost()
            ping()
          },2000)
        }
      }
      if (m.type==='start') this.bells=m.state.bells
      this.notify(m.type==='frame' ? unpackFrame(m,this.bells) : m)
    }
    this.timeout=setTimeout(lost,this.retrying ? Math.min(5500,Math.max(0,this.until-performance.now())) : 18000)
    try {
      if (standalone && !lanPage) this.socket=roomLink(ready,receive,lost)
      else {
        const socket = this.socket = new WebSocket('/rooms')
        socket.onopen = () => ready(m => {
          if (socket.readyState === 1) socket.send(JSON.stringify(m))
        })
        socket.onmessage = e => receive(JSON.parse(e.data))
        socket.onclose = e => lost(e.code)
      }
    } catch { queueMicrotask(lost) }
  }
  clear() {
    clearTimeout(this.retry)
    clearTimeout(this.timeout)
    clearInterval(this.watch)
    this.watch=null
    this.send=()=>{}
  }
  end(reason) {
    if (this.closed) return
    this.closed=true
    this.clear()
    // Code 4000 is a deliberate exit. A transport failure reserves the seat.
    this.socket?.close(4000)
    if (reason) this.notify({type:'disband',reason})
  }
}
