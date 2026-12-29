import {throwSpacing} from '../map/teaching/roofThresholds.js'
import { blocked, step } from './game.js'

// The wire format has no projectile ID. Age includes the launch tick.
export const launchFrame = (s, b) => s.frame - Math.round(b.age / step)

// Sample the fixed-step trajectory at visual age, not packet arrival time.
// Gravity is applied before displacement in Game.tick.
function advance(shot, dt) {
  const { ball, source } = shot
  if (shot.hidden) return
  const age = ball.age + dt, t = age - source.age
  if (t > 0.45 || t >= source.ttl) {
    shot.hidden = true
    return
  }
  const blend = 1 - Math.exp(-dt * 24)
  const dx = ball.vx * dt, dz = ball.vz * dt
  const dy = (ball.vy - 5.75 * (dt + step)) * dt
  const x = dx + (source.x + source.vx * t - ball.x - dx) * blend
  const z = dz + (source.z + source.vz * t - ball.z - dz) * blend
  const y = dy + (source.y + (source.vy - 5.75 * (t + step)) * t - ball.y - dy) * blend
  const parts = Math.ceil(Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) / throwSpacing(ball.x,ball.y,ball.z))
  for (let i = 1; i <= parts; i++) {
    const f = i / parts
    if (blocked(ball.x + x*f, ball.y + y*f, ball.z + z*f, 0.05, ball.owner?.fir)) {
      shot.hidden = true
      return
    }
  }
  ball.x += x
  ball.y += y
  ball.z += z
  ball.age = age
  ball.vx = source.vx
  ball.vy = source.vy - 11.5*t
  ball.vz = source.vz
  ball.charged = source.charged
}

export class LocalThrows {
  constructor(game) {
    this.game = game
    this.pending = new Map() // input sequence -> local preview
    this.active = new Map() // server launch frame -> confirmed preview
  }
  aim(cmd, target) {
    const shot = this.pending.get(this.retry)
    if (!shot) return target
    this.pending.delete(this.retry)
    this.retry = null
    if (cmd.auto || cmd.catchBall || shot.elapsed > 0.13) return target
    this.pending.set(cmd.seq, shot)
    return target || shot.manual
  }
  predict(cmd, target) {
    const g = this.game, a = g.me
    g.refill(a, step)
    a.cool = Math.max(0, a.cool - step)
    const prior = this.pending.get(cmd.seq)
    if (prior) {
      // Movement reconciliation replays inputs, never sounds or projectiles.
      Object.assign(a, prior.weapon)
      return
    }
    if (!target || target.out || a.cool || a.grab || (cmd.catchBall && !a.recover)) return
    const pose = { ...a, autoAim: !!cmd.auto, toss: a.toss + this.pending.size }
    const source = g.prepareThrow(pose, target, () => 0.5)
    const { cool, burst, fill, charged, arm, cycle, toss } = pose
    this.hand = { arm, cycle, toss }
    const weapon = { cool, burst, fill, charged }
    Object.assign(a, weapon)
    this.pending.set(cmd.seq, {
      source, ball: { ...source, owner:a }, weapon, manual: !cmd.auto && target, elapsed: 0,
    })
    g.emit('toss', a)
  }
  sync(state, last) {
    const a = this.game.me
    const old = last?.players[a.wire]
    const thrown = old && a.toss > old.toss
    let confirmed
    for (const [seq, shot] of this.pending) {
      if (seq > a.ack) break
      // A jittery uplink can deliver a tap one tick before cooldown ends.
      // Retry once, only after an explicit ack with no throw, within the tap window.
      if (!thrown && old?.cool && a.cool <= step && !a.grab && !a.out && shot.manual &&
          !shot.retried && shot.elapsed <= 0.13 && this.pending.size === 1) {
        shot.retried = true
        this.retry = seq
        break
      }
      if (thrown) confirmed = shot
      this.pending.delete(seq)
    }
    if (!old || (thrown && !confirmed && !this.pending.size)) {
      this.hand = { arm:a.arm, cycle:a.cycle, toss:a.toss }
    }
    const active = new Map()
    if (a.out || state.done) {
      this.pending.clear()
      this.hand.arm = 0
    } else {
      for (const source of state.balls) {
        if (source.owner !== a.wire) continue
        const key = launchFrame(state, source)
        let shot = this.active.get(key) ?? (last && key >= last.frame ? confirmed : null)
        if (shot?.hidden && source.age > shot.ball.age) shot = null
        if (shot) shot.source = source
        active.set(key, shot ?? { source, ball: { ...source, owner:a } })
      }
    }
    this.active = active
    return !!confirmed
  }
  update(dt) {
    this.hand.arm = Math.max(0, this.hand.arm - dt)
    for (const shot of this.active.values()) advance(shot, dt)
    for (const [seq, shot] of this.pending) {
      shot.elapsed += dt
      if (shot.elapsed > 1) this.pending.delete(seq)
      else advance(shot, dt)
    }
  }
  append(balls) {
    for (const shot of this.active.values()) if (!shot.hidden) balls.push(shot.ball)
    for (const shot of this.pending.values()) if (!shot.hidden) balls.push(shot.ball)
  }
}
