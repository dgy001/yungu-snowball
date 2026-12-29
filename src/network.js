import { duration, inReveal } from './festival.js'
import { Game, physics, step, zones } from './game.js'
import { LocalThrows, launchFrame } from './throws.js'
import { hoops } from '../map/sports/hoops.js'
import { standalone } from '../transport/launch.js'

export const modes = ['四院淘汰赛', '四院占点赛', '年级淘汰赛', '年级占点赛']
export const hosted = standalone || globalThis.location?.protocol === 'https:' || globalThis.location?.origin === 'http://127.0.0.1:3210'
const axes = ['x', 'y', 'z']
const lerp = (a,b,t) => a + (b-a)*t
// A player cannot throw twice in one server tick. Array indices, unlike the
// launch tick, change whenever an earlier snowball hits something.
const ballKey = (s,b) => `${b.owner}:${launchFrame(s,b)}`

// The original renderer treats slot and team zero as local. Rotate only the
// presentation, and keep the wire IDs intact for input and reconciliation.
export class Match {
  constructor({ id, options, mode, state }) {
    this.id = id
    this.mode = mode
    this.seq = 0
    this.history = []
    this.buffer = []
    this.offset = {x:0,y:0,z:0}
    const g = this.game = new Game(options)
    g.online=true
    this.throws = new LocalThrows(g)
    const team = id % g.teamCount
    this.team = n => n < 0 ? n : (n + g.teamCount - team) % g.teamCount
    g.teams = g.teams.slice(team).concat(g.teams.slice(0, team))
    this.slot = n => (n + 8 - id) % 8
    this.apply(state, [], () => {}, true)
  }
  predict(cmd, target) {
    const a = this.game.me
    if (a.out) return
    for (const k of ['dash','boost']) a[k] = Math.max(0, a[k] - step)
    physics(a, cmd, step, () => {})
    this.throws.predict(cmd, target)
  }
  input(cmd, send) {
    const { visibleTarget, toss, ...control } = cmd
    const message = { type: 'input', seq: ++this.seq, ...control }
    const target = this.throws.aim(message, control.auto ? visibleTarget : toss)
    if (target) {
      if (target.hoop) message.rim = hoops.indexOf(target.hoop)
      else if (target.wire !== undefined) message.target = target.wire
      else {
        const a = this.game.me
        message.aim = [target.x-a.x, target.y-a.y, target.z-a.z]
      }
    }
    send(message)
    this.history.push(message)
    if (this.history.length > 24) this.history.shift()
    this.predict(message, target)
  }
  apply(s, events, emit, first = false) {
    const g = this.game
    const last = this.buffer.at(-1)
    if (last && s.frame <= last.frame) return
    const reset = first || s.done || s.frame - last.frame > 15
    if (reset) {
      this.buffer.length = 0
      this.cursor = s.frame - 5
      this.lastRender = performance.now()
    }
    this.buffer.push(s)
    if (this.buffer.length > 8) this.buffer.shift()
    const previous = {x:g.me.x, y:g.me.y, z:g.me.z, out:g.me.out}
    g.t = s.time
    g.firTime = s.firTime ?? -1
    g.zone = s.zone
    g.area = zones[s.zone]
    g.changeAt = s.changeAt
    g.progress = s.progress
    g.control = this.team(s.control)
    g.bells = s.bells
    for (const t of s.standings) g.teams[this.team(t.i)].score = t.score
    for (const p of s.players) {
      const id = this.slot(p.id), a = g.p[id]
      const team = this.team(p.team)
      Object.assign(a, p, { id, team, fir:g.firTime>=duration, wire:p.id, c:g.teams[team].color })
      if (id && !p.bot && Number.isFinite(p.look)) a.theta = Math.PI / 2 - p.look
    }
    const played = this.throws.sync(s, last)
    this.history = this.history.filter(m => m.seq > g.me.ack)
    if (!s.done && !inReveal(g)) for (const m of this.history) this.predict(m)
    // Keep corrections out of the physics state. Only the rendered pose eases
    // towards the prediction; teleports and respawns take effect immediately.
    const d = Math.hypot(previous.x-g.me.x, previous.y-g.me.y, previous.z-g.me.z)
    for (const k of axes) this.offset[k] = reset || previous.out || g.me.out || d > 1.2 ? 0 :
      Math.max(-0.65, Math.min(0.65, this.offset[k] + previous[k] - g.me[k]))
    for (const [k, x, y, c, d] of events) {
      const a = k === 'shift' ? g.area : k === 'basket' ? x :
        x && typeof x==='object' ? {...x,owner:x.owner===undefined ? undefined : g.p[this.slot(x.owner)]} :
        g.p[this.slot(x)]
      if (k === 'toss' && a === g.me && played) continue
      if (['heal','blizzard'].includes(k) && a !== g.me) continue
      emit(k, a, k === 'wave' ? y : y == null ? undefined : g.p[this.slot(y)], c, d)
    }
    // A near miss is audible only on the threatened player's own device.
    this.passed ??= new Set()
    const flying = new Set()
    for (const ball of s.balls) {
      const owner = g.p[this.slot(ball.owner)]
      if (!owner.team || g.me.out) continue
      const key=ballKey(s,ball)
      flying.add(key)
      if (!this.passed.has(key) && Math.hypot(ball.x-g.me.x,ball.y-g.me.y-.7,ball.z-g.me.z)<2.05) {
        this.passed.add(key)
        emit('whizz',{...ball,owner})
      }
    }
    for (const k of this.passed) if (!flying.has(k)) this.passed.delete(k)
    if (s.done && !g.done) g.finish()
  }
  interpolate(now) {
    const queue = this.buffer, latest = queue.at(-1)
    // Advance on the render clock rather than restarting a tween per packet.
    const dt = Math.max(0, now-this.lastRender) / (step*1000)
    this.lastRender = now
    if(!inReveal(this.game))this.throws.update(dt*step)
    const gap = latest.frame - this.cursor
    const speed = gap > 6 ? 1.08 : gap < 2 ? 0.92 : 1
    this.cursor = Math.min(latest.frame, Math.max(latest.frame-9, this.cursor + dt*speed))
    while (queue.length > 1 && queue[1].frame <= this.cursor) queue.shift()
    const from = queue[0], to = queue[1] ?? from
    const t = from === to ? 0 : Math.max(0,(this.cursor-from.frame)/(to.frame-from.frame))
    const g = this.game
    for (const p of from.players) {
      if (p.id === this.id) continue
      const q = to.players[p.id], a = g.p[this.slot(p.id)]
      if (a.out || p.out || q.out || Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)>4) continue
      for (const k of axes) a[k] = lerp(p[k],q[k],t)
      a.walk = lerp(p.walk,q.walk,t)
      a.cycle = p.cycle
      a.arm = p.toss === q.toss ? lerp(p.arm,q.arm,t) : Math.max(0,p.arm-(to.frame-from.frame)*step*t)
      const angle = b => !b.bot && Number.isFinite(b.look) ? Math.PI/2-b.look : b.theta
      const start = angle(p), delta = angle(q)-start
      a.theta = start + Math.atan2(Math.sin(delta),Math.cos(delta))*t
    }
    const next = new Map(to.balls.map(b => [ballKey(to,b), b]))
    g.balls = from.balls.filter(b => b.owner !== this.id).map(b => {
      const q = next.get(ballKey(from,b)) ?? b
      const ball = {...b, owner:g.p[this.slot(b.owner)], age:lerp(b.age,q.age,t)}
      for (const k of axes) ball[k] = lerp(b[k],q[k],t)
      return ball
    })
  }
  render(dt, draw) {
    const { me:a, balls } = this.game, {x,y,z,arm,cycle,toss} = a
    const remoteCount = balls.length
    this.throws.append(balls)
    Object.assign(a, this.throws.hand)
    const decay = Math.exp(-dt*17)
    for (const k of axes) {
      this.offset[k] *= decay
      a[k] += this.offset[k]
    }
    try { draw() } finally {
      balls.length = remoteCount
      Object.assign(a, {x,y,z,arm,cycle,toss})
    }
  }
}
