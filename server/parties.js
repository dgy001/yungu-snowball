import { randomBytes, randomInt } from 'node:crypto'
import { Round } from '../src/round.js'
import { zones } from '../src/game.js'

const settings = (mode,zone) => [0,1,2,3].includes(mode) && Number.isInteger(zone) && !!zones[zone]
const countTeams = r => r.mode < 2 ? 4 : 2
const connected = p => p && !p.away
const grace = 30000

export class Parties {
  constructor(publicLobby, { clock = Date.now, seed, reserved, draw = () => randomInt(100000, 1000000) } = {}) {
    this.publicLobby = publicLobby
    this.clock = clock
    this.seed = seed
    this.reserved = reserved
    this.draw = draw
    this.rooms = new Map()
  }
  roster(r) {
    return r.seats.filter(connected).map(({id,name}) => ({id,name}))
  }
  update(r) {
    const members = r.seats.filter(Boolean).map(({id,name,away})=>({id,name,away:!!away}))
    const now = this.clock()
    r.round?.sync(this.roster(r))
    for (const p of r.seats) if (connected(p)) p.send({type:'roster',id:p.id,host:r.host,mode:r.mode,zone:r.zone,
      playing:!!r.round,code:r.code,until:r.until,now,members,fill:r.fill,round:r.number,resume:p.key})
  }
  allocateNumber() {
    for (let attempt = 0; attempt < 16; attempt++) {
      const number = String(this.draw())
      if (!this.rooms.has(number) && !this.reserved?.(number)) return number
    }
  }
  resume(p,m,r,now) {
    const prev = r.seats.find(s=>s?.key && s.key===m.resume)
    if (!prev || prev.name!==m.name || prev.account!==p.account || (prev.away && now>=prev.away)) return 'seat'
    // Rebind atomically. A half-open socket may report its close after its replacement has joined.
    Object.assign(p,{id:prev.id,name:prev.name,key:prev.key,room:r})
    r.seats[p.id]=p
    prev.room=null
    prev.kick?.()
    if (r.round && !prev.away) r.round.sim.control(p.id,true)
    this.update(r)
    if (r.round) p.send(r.round.start(p.id))
    else if (r.final && m.round===r.number) p.send(r.final)
  }
  enter(p, m) {
    const {name,mode = 0,zone = 0} = m
    if (p.room || (m.create && m.resume !== undefined)) return 'format'
    if (typeof name !== 'string' || !/^[\p{L}\p{N}_-]{1,10}$/u.test(name)) return 'name'
    const now = this.clock()
    let r
    if (m.create === true) {
      if (m.code !== undefined) return 'format'
      if (!settings(mode,zone)) return 'settings'
      for (const room of this.rooms.values()) if (now >= room.until) this.close(room)
      if (this.rooms.size >= 40) return 'capacity'
      const code = this.allocateNumber()
      if (!code) return 'duplicate'
      r = {code,mode,zone,until:now+3600000,host:null,seats:Array(8).fill(null),fill:true,number:0,modern:m.version===2}
      this.rooms.set(code,r)
    } else {
      if (typeof m.code !== 'string' || !/^[1-9]\d{5}$/.test(m.code)) return 'format'
      r = this.rooms.get(m.code)
      if (!r) return 'missing'
      if (now >= r.until) {
        this.close(r)
        return 'missing'
      }
      if (m.resume !== undefined) return this.resume(p,m,r,now)
    }
    // Fill the least populated team first, including seats reserved for reconnects.
    const teams = countTeams(r), size = Array(teams).fill(0)
    r.seats.forEach((s,i)=>{ if (s) size[i%teams]++ })
    const id = r.seats.findIndex((s,i)=>!s && size[i%teams]===Math.min(...size))
    if (id < 0) return 'full'
    if (r.seats.some(q => q?.name === name)) return 'duplicateName'
    Object.assign(p,{id,name,room:r,key:m.version===2 ? randomBytes(24).toString('hex') : undefined})
    r.seats[id] = p
    r.host ??= id
    this.update(r)
    if (r.round) p.send(r.round.start(id))
  }
  finish(r) {
    if (!r.round) return
    r.round = null
    this.publicLobby.capacity++
  }
  close(r) {
    this.rooms.delete(r.code)
    this.finish(r)
    for (const q of r.seats) if (q) {
      q.room = null
      if (!q.away) q.send({type:'disband',reason:'expired'})
    }
  }
  disconnect(p) {
    if (!p.key) return this.leave(p)
    if (!p.room) return
    p.away = this.clock()+grace
    p.send = () => {}
    p.kick = null
    this.update(p.room)
  }
  leave(p) {
    const r = p.room
    if (!r) return
    r.seats[p.id] = null
    p.room = null
    if (r.host === p.id) r.host = r.modern ? r.seats.find(connected)?.id ?? null : null
    if (!r.seats.some(Boolean)) {
      this.finish(r)
      r.final = null
    } else this.update(r)
  }
  handle(p,m) {
    const r = p.room
    if (!r || !m || p.away) return
    if (this.clock() >= r.until) return this.close(r)
    if (m.type === 'leave') return this.leave(p)
    if (m.type === 'ping' && Number.isFinite(m.at)) return p.send({type:'pong',at:m.at})
    if (m.type === 'input') return r.round?.sim.input(p.id,m)
    if (r.round) return
    if (m.type === 'claim' && r.host === null) {
      r.host = p.id
      return this.update(r)
    }
    if (m.type==='team') {
      const count = countTeams(r)
      if (m.team===p.id%count) return
      const slot = r.seats.findIndex((s,i)=>!s && i%count===m.team)
      if (slot<0) return p.send({type:'problem',error:'team'})
      if (r.host===p.id) r.host=slot
      r.seats[p.id]=null
      r.seats[slot]=p
      p.id=slot
      return this.update(r)
    }
    if (p.id !== r.host) return
    if (m.type === 'settings') {
      if (!settings(m.mode,m.zone)) return p.send({type:'problem',error:'settings'})
      r.mode = m.mode
      r.zone = m.zone
      if (typeof m.fill==='boolean') r.fill=m.fill
      return this.update(r)
    }
    if (m.type !== 'begin') return
    if (this.publicLobby.rooms.size >= this.publicLobby.capacity)
      return p.send({type:'problem',error:'capacity'})
    if (!r.fill && new Set(this.roster(r).map(s=>s.id%countTeams(r))).size<2)
      return p.send({type:'problem',error:'opponents'})
    r.final=null
    r.number++
    r.round = new Round(r.mode,this.roster(r), msg => {
      if (msg.state.done) r.final=msg
      for (const q of r.seats) if (connected(q)) q.send(msg)
    },this.seed?.(),r.zone,r.fill)
    this.publicLobby.capacity--
    this.update(r)
    for (const q of r.seats) if (connected(q)) q.send(r.round.start(q.id))
  }
  advance(dt) {
    const now = this.clock()
    for (const r of this.rooms.values()) {
      if (now >= r.until) { this.close(r); continue }
      for (const q of r.seats) if (q?.away && q.away<=now) this.leave(q)
      if (r.round?.advance(dt)) {
        this.finish(r)
        this.update(r)
      }
    }
  }
}
