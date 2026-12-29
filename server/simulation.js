import { hoops } from '../map/sports/hoops.js'
import { clear } from '../src/game.js'
import { Game, step } from '../src/game.js'

const axis = (n) => Number.isFinite(n) ? Math.max(-1, Math.min(1, n)) : 0
const actions = ['jump', 'dash', 'catchBall', 'wave']

export class Simulation {
  constructor(options = {}) {
    this.game = new Game({ ...options, online: true })
    this.frame = 0
    this.pending = 0
    this.controls = new Map()
  }

  control(id, human) {
    if (!Number.isInteger(id) || !this.game.p[id]) throw new RangeError('Invalid seat')
    this.game.setHuman(id, human)
    if (human) this.controls.set(id, { seq: -1, ack: -1, cmd: {} })
    else this.controls.delete(id)
  }

  // The room supplies the seat. Only accept controls, never game objects.
  input(id, msg) {
    const slot = this.controls.get(id)
    if (!slot || !Number.isSafeInteger(msg?.seq) || msg.seq <= slot.seq) return false
    const cmd = {
      x: axis(msg.x), z: axis(msg.z),
      look: Number.isFinite(msg.look) ? msg.look % (2 * Math.PI) : this.game.p[id].look,
      sprint: msg.sprint === true, lift: msg.lift === true, auto: msg.auto === true,
    }
    for (const key of actions) cmd[key] = msg[key] === true || slot.cmd[key] === true
    const a = this.game.p[id]
    const target = Number.isInteger(msg.target) && this.game.p[msg.target]
    const rim = Number.isInteger(msg.rim) && hoops[msg.rim]
    if (target && a.team !== target.team && !target.out && !target.guard &&
        Math.hypot(target.x-a.x,target.z-a.z) <= (cmd.auto ? 36 : 42) && clear(a,target)) {
      if (cmd.auto) cmd.visibleTarget = target
      else cmd.toss = target
    } else if (cmd.auto) cmd.visibleTarget = null
    else if (rim && Math.hypot(rim.x-a.x,rim.z-a.z)<36 && clear(a,{...rim,y:rim.y-0.62})) {
      cmd.toss = { ...rim, hoop:rim }
    } else if (Array.isArray(msg.aim) && msg.aim.length === 3 && msg.aim.every(Number.isFinite)) {
      const [x,y,z] = msg.aim
      if (Math.hypot(x,z) >= 1 && Math.hypot(x,y,z) <= 80)
        cmd.toss = { x:a.x+x, y:a.y+y, z:a.z+z }
    }
    if (!cmd.auto) cmd.toss ??= slot.cmd.toss
    Object.assign(slot, { seq: msg.seq, cmd, expires: this.frame + 15 })
    return true
  }

  advance(seconds, publish) {
    if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Invalid interval')
    this.pending += seconds / step
    while (this.pending >= 1 - 1e-9 && !this.game.done) {
      this.pending--
      const inputs = new Map()
      for (const [id, slot] of this.controls) {
        if (this.frame >= slot.expires) slot.cmd = {}
        inputs.set(id, slot.cmd)
        slot.ack = slot.seq
      }
      for (const [id, cmd] of inputs) {
        const target = cmd.visibleTarget ?? cmd.toss
        if (target?.id !== undefined && !clear(this.game.p[id],target)) cmd.visibleTarget = cmd.toss = null
      }
      this.game.tick(inputs)
      for (const cmd of inputs.values()) cmd.toss = null
      for (const cmd of inputs.values()) for (const key of actions) cmd[key] = false
      this.frame++
      if (this.frame % 3 === 0 || this.game.done) publish?.(this.snapshot())
    }
  }

  snapshot() {
    const g = this.game
    return {
      frame: this.frame, time: g.t, firTime: g.firTime, zone: g.zone, control: g.control, progress: g.progress,
      changeAt: g.changeAt, bells: g.bells.map(b => ({ ...b })),
      done: g.done, standings: g.standings(),
      players: g.p.map((p) => ({
        id: p.id, team: p.team, bot: p.bot, absent: !!p.absent, ack: this.controls.get(p.id)?.ack,
        x: p.x, y: p.y, z: p.z, vx: p.vx, vy: p.vy, vz: p.vz, theta: p.theta, look: p.look,
        off:p.off, saves:p.saves, streak:p.streak, best:p.best, walk:p.walk, toss:p.toss,
        grab:p.grab, recover:p.recover, combo:p.combo, chain:p.chain, window:p.window, power:p.power,
        blizzard:p.blizzard, charged:p.charged, basketWait:p.basketWait, burst:p.burst, fill:p.fill,
        hold:p.hold, lifting:p.lifting, boost:p.boost, sx:p.sx, sz:p.sz, warning:p.warning,
        spark:p.spark, cycle:p.cycle, wind:p.wind, returnShot:p.returnShot,
        left: p.left, out: p.out, score: p.score, hits: p.hits, wave: p.wave, dash: p.dash,
        swimming: p.swimming, flying: p.flying, guard: p.guard, cool: p.cool, arm: p.arm,
      })),
      balls: g.balls.map(({ owner, ...ball }) => ({ ...ball, owner: owner.id })),
    }
  }
}
