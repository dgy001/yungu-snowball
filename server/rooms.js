import { Simulation } from './simulation.js'
import { zones, names } from '../src/game.js'
import { randomInt } from 'node:crypto'

export class Lobby {
  constructor({ capacity = 4, pick = randomInt, duration = 180 } = {}) {
    this.capacity = capacity
    this.duration = duration
    this.pick = pick
    this.rooms = new Set()
    this.queue = new Set()
    this.now = 0
  }
  join(user, mode, name) {
    if (user.room || this.queue.has(user) || ![0, 1, 2, 3].includes(mode)) return
    if (typeof name !== 'string' || !/^[\p{L}\p{N}_-]{1,10}$/u.test(name)) return
    Object.assign(user, { mode, name })
    this.queue.add(user)
    this.fill()
  }
  fill() {
    let position = 0
    for (const u of this.queue) {
      const candidates = [...this.rooms].filter(r => r.mode === u.mode && r.seats.includes(null))
      let room = candidates.find(r => r.sim && r.sim.game.time - r.sim.game.t > 60)
        ?? candidates.find(r => !r.sim)
      if (!room && this.rooms.size < this.capacity) {
        room = { mode: u.mode, seats: Array(8).fill(null), start: this.now + 10, events: [] }
        this.rooms.add(room)
      }
      if (!room) {
        if (++position !== u.position) u.send({ type: 'queue', position })
        u.position = position
        continue
      }
      const count = room.mode < 2 ? 4 : 2
      const sizes = Array(count).fill(0)
      room.seats.forEach((p, i) => { if (p) sizes[i % count]++ })
      const id = room.seats.findIndex((p, i) => !p && sizes[i % count] === Math.min(...sizes))
      room.seats[id] = u
      this.queue.delete(u)
      Object.assign(u, { room, id, position: 0, expires: Infinity })
      this.resume(u)
    }
  }
  resume(u) {
    const r = u.room
    if (!r) return
    u.expires = Infinity
    if (!r.sim) {
      for (const p of r.seats) if (p) this.countdown(r,p)
      return
    }
    r.sim.control(u.id, true)
    u.send({ type: 'start', id: u.id, options: r.options, mode: r.mode, state: this.state(r) })
  }
  countdown(r, u) {
    const members = r.seats.filter(Boolean).map(p => p.name)
    u.send({ type: 'waiting', seconds: Math.ceil(r.start - this.now), players: members.length, members })
  }
  leave(u, disconnected = false) {
    this.queue.delete(u)
    u.position = 0
    const r = u.room
    if (!r) return
    r.sim?.control(u.id, false)
    if (disconnected && r.sim) {
      u.expires = this.now + 30
      return
    }
    r.seats[u.id] = null
    u.room = null
    if (!r.seats.some(Boolean)) this.rooms.delete(r)
    else if (!r.sim) for (const p of r.seats) if (p) this.countdown(r,p)
  }
  state(r, state = r.sim.snapshot()) {
    state.players.forEach(p => {
      const seat = r.seats[p.id]
      p.name = (p.bot ? 'AI·' : '') + (seat?.name ?? (p.id ? names[p.id] : '雪松'))
    })
    return state
  }
  advance(dt) {
    this.now += dt
    for (const r of this.rooms) {
      for (const u of r.seats) if (u && u.expires <= this.now) this.leave(u)
      if (!this.rooms.has(r)) continue
      if (!r.sim) {
        if (this.now < r.start) {
          const seconds = Math.ceil(r.start - this.now)
          if (r.seconds !== seconds) for (const u of r.seats) if (u) this.countdown(r, u)
          r.seconds = seconds
          continue
        }
        r.options = { club: r.mode < 2 ? 0 : 4, rule: r.mode % 2, time: this.duration,
          zone: this.pick(zones.length), seed: this.pick(2 ** 32) }
        const emit = (k, a, b, c, d) => {
          if (['shift','touch','point','save','back','toss','dash','heal','lift','reach','wave','warn','blizzard','bell','reflect','basket'].includes(k))
            r.events.push([k, k === 'basket' ? a : a?.id, k === 'wave' ? b : b?.id, c, d])
        }
        r.sim = new Simulation({ ...r.options, emit, cinematics:true })
        for (const u of r.seats) if (u) r.sim.control(u.id, true)
        for (const u of r.seats) if (u) this.resume(u)
        continue
      }
      r.sim.advance(dt, snapshot => {
        const message = { type: 'state', state: this.state(r, snapshot), events: r.events.splice(0) }
        for (const u of r.seats) if (u && u.expires === Infinity) u.send(message)
      })
      if (r.sim.game.done) {
        for (const u of r.seats) if (u) u.room = null
        this.rooms.delete(r)
      }
    }
    if (this.queue.size) this.fill()
  }
}
