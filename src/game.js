import { advanceReveal, duration, gathering, inReveal, insideFir, safeRadius } from './festival.js'
import {throwSpacing} from '../map/teaching/roofThresholds.js'
import {entryPoint} from '../map/grounds/starts.js'
import { inPool, waterY } from '../map/sports/levels.js'
import { lob, swish } from '../map/sports/hoops.js'
// Public entry point retained for the game UI, renderer and regression tests.
export * from './core.js'
export * from './campus.js'
export * from './motion.js'
export * from './navigation.js'
import { clamp, len, names, colors, houses, uniforms, step, tau, perimeter } from './core.js'
import { zones, nearest, obstacles, bells, route } from './campus.js'
import {
  surface,
  blocked,
  canStand,
  intersects,
  ground,
  clear,
  moveAxis,
  physics,
} from './motion.js'
import { residenceFloor } from '../map/residence/routes.js'
import { cellarLevel } from '../map/teaching/sublevel.js'
import { inTheatre } from '../map/teaching/theatre.js'
import { rooms, dormRoutes, routeGround, theatre, lowerRoutes } from './navigation.js'
import { wing } from './classrooms.js'
const [west, east, north, south] = perimeter
function roll(seed) {
  return () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296
}

export class Game {
  constructor({
    cinematics = false,
    online = false,
    club = 0,
    rule = 0,
    zone = 0,
    time = 180,
    limit = 3,
    level = 1,
    dusk = 0,
    seed = Date.now() >>> 0,
    emit = () => {},
  } = {}) {
    this.cinematics = cinematics
    this.firTime = -1
    this.online = online
    this.rand = roll(seed)
    this.zone = zone
    this.area = zones[zone]
    this.rule = rule
    this.dusk = dusk
    this.changeAt = 45
    this.pack = { ...this.area }
    this.teamCount = club < 4 ? 4 : 2
    this.teams = Array.from({ length: this.teamCount }, (_, i) => {
      const id = club < 4 ? (club + i) % 4 : 4 + ((club - 4 + i) % 2)
      return { id, name: houses[id], color: uniforms[id], score: 0 }
    })
    this.control = -1
    this.progress = 0
    this.emit = emit
    this.limit = limit
    this.t = 0
    this.time = time || Infinity
    this.level = level
    this.done = false
    this.balls = []
    this.bells = bells.map(([x, z]) => ({ x, z, wait: 0, y: surface(x, z) }))
    this.p = names.map((name, id) => ({
      name,
      bot: online || id !== 0,
      id,
      hits: 0,
      team: id % this.teamCount,

      c: this.teams[id % this.teamCount].color,
      score: 0,
      off: 0,
      saves: 0,
      streak: 0,
      best: 0,
      toss: 0,
      out: 0,
      walk: 0,
    }))
    this.me = this.p[0]
    this.hunters = new Set()
    this.nextPick = 0
    for (const a of this.p) this.enter(a, true)
  }

  finish() {
    if (this.done) return
    this.done = true
    this.emit('end', this.standings())
  }
  standings() {
    return this.teams
      .map((t, i) => ({ ...t, i, rank: 1 + this.teams.filter((b) => b.score > t.score).length }))
      .sort((a, b) => a.rank - b.rank)
  }
  // Score covered and mutually separated entrances around the last outdoor rally.
  // This only runs on entry, never moves a live opponent.
  entrance(a, first) {
    const me = this.me,
      base = me.out ? this.pack : me
    const row = wing(base)
    const initial = first && a.id === 1
    const range = initial
      ? 12.6
      : first
        ? a.id <= 3
          ? 17.8
          : 23 + (a.id % 3) * 4
        : 15 + this.rand() * 9
    const direction = first ? Math.atan2(this.area.z - me.z, this.area.x - me.x) : (me.look ?? 0)
    const sign = this.rand() < 0.5 ? -1 : 1
    const side = initial ? 0.46 : ((a.id * 1.81 + this.t * 0.03) % 3.35) - 1.65
    let best = Infinity,
      at = null
    for (let i = 0; i < 95; i++) {
      const phi = direction + sign * side + (this.rand() - 0.5) * (i < 54 ? 1.83 : 5)
      const d = range * (0.68 + this.rand() * 0.57)
      const x = base.x + d * cos(phi),
        z = base.z + d * sin(phi),
        y = surface(x, z, base.y + 1.47)
      if (
        Math.abs(y - base.y) > (this.area.level === undefined ? 1.42 : 0.64) ||
        !canStand(x, z, y, 0.055)
      )
        continue
      const spot = { x, y, z }
      if (row !== -1 && i < 75 && (wing(spot) !== row || Math.abs(y - base.y) > 0.37)) continue
      if (this.p.some((b) => a !== b && !b.out && len(b, spot) < 3.6)) continue
      const vis = clear(base, spot)
      // Prefer hiding behind local cover rather than inside an unrelated building.
      let separation = 0
      for (let k = 1; k < 10; k++) {
        const f = k * 0.1
        if (intersects(base.x + f * (x - base.x), base.z + f * (z - base.z), y + 0.25, y + 0.9))
          separation++
      }
      let penalty =
        separation * 7 +
        Math.abs(range - d) +
        Math.abs(phi - direction - sign * side) * 3 +
        (vis ? 38 : 0)
      if (row !== -1 && wing(spot) !== row) penalty += 52
      if (!first && vis && d < 19) penalty += 18
      if (!initial && !first) penalty += Math.max(0, cos(phi - direction)) * 3
      if (penalty < best) {
        best = penalty
        at = spot
      }
      if (best < 2) break
    }
    return at
  }
  // A changing pair presses close, other teams take their own fights.
  rotate() {
    if (this.t < this.nextPick) return
    this.nextPick = this.t + 1
    const want = this.t < 4 ? 1 : this.t % 17 > 13 ? 3 : 2
    const candidates = this.p.filter((b) => b.team && !b.out && this.t >= b.wait)
    const score = (b) =>
      len(b, this.me) + Math.abs(this.me.y - b.y) * 1.6 - (this.hunters.has(b.id) ? 7 : 0)
    candidates.sort((a, b) => score(a) - score(b))
    this.hunters = new Set(candidates.slice(0, want).map((b) => b.id))
  }
  enter(a, first = false) {
    const at = first || this.rule ? this.area : this.pack
    const { x: cx, z: cz, rx = 12, rz = 10 } = at
    const offset =
      (Math.floor(a.id / this.teamCount) - (8 / this.teamCount - 1) * 0.5) *
      (this.teamCount === 4 ? 4.5 : 3.15)
    const phi = (a.team * tau) / this.teamCount
    const baseX = cx - Math.cos(phi) * rx - Math.sin(phi) * offset,
      baseZ = cz + Math.sin(phi) * rz - Math.cos(phi) * offset
    let x = baseX,
      z = baseZ
    // Preserve the exact surface that passed the clearance test.
    let chosenHeight
    // Server decisions are constant-cost, even for upper floors. No path search in a tick.
    const fixed = this.online
    let found = fixed
    for (let j = 0; !fixed && j < 110; j++) {
      if (j || !first) {
        const r = 1 + this.rand() * 4,
          q = this.rand() * tau
        x = (j < 45 ? baseX : cx) + (j < 45 ? r : r * 2.1) * Math.cos(q)
        z = (j < 45 ? baseZ : cz) + (j < 45 ? r : r * 2.1) * Math.sin(q)
      }
      if (
        Math.abs(surface(x, z, at.y + 1.1) - at.y) > 1.12 ||
        !canStand(x, z, surface(x, z, at.y + 1.1), 0.04)
      )
        continue
      if (
        obstacles.some(
          (o) => Math.abs(o.base - at.y) < 1.5 && Math.hypot(x - o.x, z - o.z) < o.r + 1,
        )
      )
        continue
      if (!this.p.some((p) => p !== a && !p.out && Math.hypot(p.x - x, p.z - z) < 1.8)) {
        found = true
        break
      }
    }
    if (!found) {
      x = cx
      z = cz
    }
    if (fixed) {
      ;[x,z,chosenHeight] = entryPoint(this,a,baseX,baseZ,first)
    } else if (first && at.arrivals && a.id) {
      ;[x, z] = at.arrivals[a.id - 1]
    } else if (!this.online && !this.rule && a.team) {
      const spot = this.entrance(a, first)
      if (spot) ({ x, z, y: chosenHeight } = spot)
    }
    if (!a.id && first && at.start) {
      x = at.start[0]
      z = at.start[1]
    }
    // In practice games, AI can follow the player across the campus. Avoid
    // random tabletop starts at fixed landmarks, keeping travelling spawns free.
    if (!fixed && (first || this.rule) && !at.arrivals && at.level === 0 &&
        Math.abs((chosenHeight ?? surface(x,z,at.y+1.1))-at.y)>.36) {
      ;[x,z,chosenHeight]=entryPoint(this,a,baseX,baseZ,first)
    }
    Object.assign(a, {
      x,
      z,
      left: this.limit,
      spark: 0,
      power: 0,
      combo: 0,
      window: 0,
      blizzard: 0,
      charged: false,
      swimming: false,
      basketWait: 0,
      wait:
        !this.online && !this.rule && first && a.team
          ? a.id === 1
            ? 0.52
            : 1.25 + a.id * 0.59 + this.rand() * 0.65
          : 0,
      returnShot: false,
      wave: 0,
      regen: 0,
      burst: 3,
      fill: 0,
      chain: 0,
      chainTime: 0,
      seen: 0,
      stepSound: 0,
      knockX: 0,
      knockZ: 0,
      stagger: 0,
      spotted: false,
      meetAt: 0,
      react: 0,
      warning: 0,
      y: chosenHeight ?? surface(x, z, at.y + 1.1),
      hold: 0,
      flying: false,
      lifting: false,
      climb: false,
      stuck: 0,
      probe: null,
      route: null,
      pathFor: 0,
      schoolPath: null,
      refuge: null,
      vy: 0,
      vx: 0,
      vz: 0,
      theta: Math.atan2(cx - x, cz - z),
      cool: this.online ? (first ? 0 : 0.42) : first ? (a.id ? 1.9 + this.rand() * 1.15 : 0) : 0.42,
      guard: this.online ? (first ? 2.5 : 2.15) : first ? (a.id ? 0.28 : 2.5) : a.id ? 1.42 : 2.15,
      arm: 0,
      grab: 0,
      recover: 0,
      boost: 0,
      dash: 0,
      aiTime: 0,
      target: null,
      mark: null,
      wind: 0,
      dx: 0,
      dz: 0,
    })
    if(a.fir && insideFir(a.x,a.y,a.z,.35)){
      a.x=5.5+safeRadius*Math.cos(a.id*2.4)
      a.z=safeRadius*Math.sin(a.id*2.4)
    }
    if(a.fir && Math.abs(a.y-.044)<.06)a.y=ground(a)
    if (!first) this.emit('back', a)
  }
  recover() {
    const anchor = this.me.refuge || nearest(this.me)
    let goal = anchor
    if (len(anchor, this.me) < 3.5) goal = nearest(this.me)
    const p = this.me
    Object.assign(p, {
      x: goal.x,
      y: goal.y,
      z: goal.z,
      vx: 0,
      vy: 0,
      vz: 0,
      hold: 0,
      flying: false,
      lifting: false,
      boost: 0,
      guard: 1.1,
      wind: 0,
    })
    return goal
  }
  assist(a, toward = null) {
    let near = null,
      low = Infinity
    for (const b of this.p) {
      if (a.team === b.team || b.out || b.guard > 0.12) continue
      const d = len(a, b),
        k = toward ? len(b, toward) : 0
      if (d > 40 || Math.abs(a.y - b.y) > 24 || !clear(a, b)) continue
      if (d + 0.01 + k * 3 < low) {
        low = d + 0.01 + k * 3
        near = b
      }
    }
    return near
  }

  ai(a) {
    const r = this.rand
    if (this.t < a.wait) return {}
    const hunter = !this.online && !this.rule && this.hunters.has(a.id) && !this.me.out
    const goal = this.rule ? this.area : !this.online && !this.me.out && this.me.flying ? this.me : this.pack
    const reach = len(goal, a),
      gap = goal.y - a.y
    const closeRoute = (hunter || (!this.rule && reach > 14)) && reach < 26 && !clear(a, goal)
    const rally = reach > (this.rule ? 7 : hunter ? 10 : 25) || Math.abs(gap) > 4 || closeRoute
    if (a.aiTime <= 0 || !a.target || a.target.out) {
      a.aiTime = 0.48 + r() * 0.7
      const other = this.p.filter((p) => p.team !== a.team && !p.out)
      const near = this.assist(a)
      let b = near && r() < 0.56 ? near : other[Math.floor(r() * other.length)]
      if (!this.online) {
        if (this.me.team !== a.team && !this.me.out && len(this.me, a) < 23 && r() < 0.09) b = this.me
        if (b === this.me && near !== b && near && len(this.me, a) < 18 && r() < 0.6) b = near
        if (hunter) b = this.me
        else if (!this.rule && b === this.me && other.length > 1) b = other.find((p) => p !== this.me)
      }
      a.target = b
      if (b) {
        const d = len(a, b) || 1,
          u = (b.x - a.x) / d,
          v = (b.z - a.z) / d
        const side = r() > 0.5 ? 1 : -1,
          f = hunter
            ? d > 6.8
              ? 1
              : d < 3.2
                ? -0.92
                : 0.18
            : d > 14
              ? 1
              : d < 6
                ? -0.78
                : r() * 0.74 - 0.3
        a.dx = u * f - v * side * 0.68
        a.dz = v * f + u * side * 0.68

        const advance = this.rule ? reach > 3.65 || r() < 0.52 : reach > 16 || d > 21
        if (advance) {
          a.dx = (goal.x - a.x) / Math.max(1, reach) + (r() - 0.5) * 0.56
          a.dz = (goal.z - a.z) / Math.max(1, reach) + (r() - 0.5) * 0.56
        }
        for (const o of obstacles) {
          if (Math.abs(o.base - a.y) > 2) continue
          const m = (o.x - a.x) * a.dx + (o.z - a.z) * a.dz
          if (m > 0 && len(o, a) < o.r + 2.25) {
            const h = (o.x - a.x) * a.dz - (o.z - a.z) * a.dx > 0 ? 1 : -1
            a.dx = h * (a.z - o.z)
            a.dz = h * (o.x - a.x)
          }
        }
      }
    }
    const b = a.target
    const open =
      b &&
      !b.out &&
      len(a, b) < (!b.bot ? 19 : 25) &&
      Math.abs(b.y - a.y) < 14 &&
      clear(a, b)
    if (open && !b.bot) {
      if (!a.spotted) a.react = this.t + [0.75, 0.52, 0.31][this.level] + r() * 0.26
      a.spotted = true
    } else a.spotted = false
    const play = open && !b.guard && !a.cool && this.t >= a.react
    if (rally) {
      if (!a.probe || this.t - a.probe.time > 3) {
        if (a.probe && len(a, a.probe) < 1.1 && Math.abs(a.probe.y - a.y) < 1.1 && reach > 8) {
          // A bot trapped under an eave re-enters near its team. No player is moved.
          this.enter(a)
          return {}
        }
        a.probe = { x: a.x, z: a.z, y: a.y, time: this.t }
      }
      const d = Math.max(1, reach)
      let x = (goal.x - a.x) / d,
        z = (goal.z - a.z) / d
      const floor = residenceFloor(a)
      const venue = inTheatre(a) && inTheatre(goal)
      const garage = cellarLevel(a) && cellarLevel(goal)
      if ((venue || garage || (floor >= 0 && floor === residenceFloor(goal))) && reach > 1.2) {
        const room = venue ? 'theatre' : garage ? 'lower' : 'dorm',
          routes = venue ? theatre : garage ? lowerRoutes : dormRoutes
        const r = a.schoolPath
        if (!r || r.row !== room || r.until < this.t || len(r, goal) > 1.25) {
          a.schoolPath = {
            row: room,
            x: goal.x,
            z: goal.z,
            until: this.t + 0.65,
            points: routes.path(a, goal),
          }
        }
        const pts = a.schoolPath.points
        if (pts?.length) {
          const q = dormRoutes.next(a, pts),
            delta = Math.max(0.15, len(a, q))
          a.climb = false
          return {
            x: (q.x - a.x) / delta,
            z: (q.z - a.z) / delta,
            toss: play && b,
            sprint: reach > 13,
          }
        }
      }
      const row = wing(a)
      if (row !== -1 && row === wing(goal) && reach > 1.2) {
        const r = a.schoolPath
        if (!r || r.row !== row || r.until < this.t || len(r, goal) > 1.1) {
          a.schoolPath = {
            row,
            x: goal.x,
            z: goal.z,
            until: this.t + 0.48,
            points: rooms.path(a, { x: goal.x, z: goal.z, y: goal.y }, row),
          }
        }
        const points = a.schoolPath.points
        if (points?.length) {
          const q = rooms.next(a, points, goal.y)
          const delta = Math.max(0.2, len(a, q))
          a.climb = false
          return {
            x: (q.x - a.x) / delta,
            z: (q.z - a.z) / delta,
            toss: play && b,
            sprint: reach > 12,
          }
        }
      }
      const wall = !canStand(a.x + x * 0.9, a.z + z * 0.9, a.y)
      if (Math.hypot(a.vx, a.vz) < 1.1 && reach > 1.5) a.stuck += step
      else a.stuck = 0
      if (gap > 3 || a.stuck > 0.55 || (wall && a.y > 1.8) || (!a.flying && a.y > 2 && reach > 24))
        a.climb = true
      if (a.y > 29 || (reach < 1.8 && gap < 1)) a.climb = false
      if (a.y < 1.5 && goal.y < 1.5 && !a.flying && (wall || !clear(a, goal))) {
        if (!a.pathFor || this.t > a.pathFor) {
          a.route = routeGround(this, a, goal)
          a.pathFor = this.t + 0.095
        }
        if (a.route) {
          ;[x, z] = a.route
        } else if (wall) a.climb = true
      }
      if (a.climb && a.y < 28 && Math.abs(surface(a.x, a.z) - ground(a)) < 0.45) {
        x = 0
        z = 0
      }
      const lift =
        a.climb ||
        (a.flying && reach > 6 && a.y > goal.y + 4 && a.y < Math.min(28, goal.y + reach * 0.47))
      return {
        x,
        z,
        lift,
        jump: wall && !a.climb,
        sprint: reach > 24 || this.rule || a.flying,
        toss: play && b,
      }
    }
    a.climb = false
    a.probe = null
    const incoming = this.balls.find((b) => b.owner.team !== a.team && len(b, a) < 4)
    let catchBall = false
    if (incoming && incoming !== a.mark) {
      a.mark = incoming
      catchBall = r() < [0.015, 0.06, 0.12][this.level]
      if (!catchBall && r() < 0.4) {
        a.dx = incoming.vz * 0.05
        a.dz = -incoming.vx * 0.05
      }
    }
    return {
      x: a.dx,
      z: a.dz,
      toss: play && b,
      catchBall,
      dash: hunter && reach > 8 && !a.dash && this.t > a.react && r() < 0.008,
    }
  }
  launch(a, b) {
    this.balls.push(this.prepareThrow(a, b))
    this.emit('toss', a)
  }
  // Also used on a copy of the local player for online visual prediction.
  prepareThrow(a, b, r = this.rand) {
    const bot = a.bot
    let x = b.x - a.x,
      z = b.z - a.z
    const d = Math.max(0.32, Math.hypot(x, z)),
      speed = ((bot ? 20.5 : 34) * d) / Math.hypot(d, b.y - a.y),
      tt = d / speed
    const scatter = bot ? [0.245, 0.164, 0.092][this.level] : a.autoAim ? 0.036 : 0
    const lead = bot ? 0.54 : a.autoAim ? 0.82 : 0.96
    x += tt * (b.vx || 0) * lead + scatter * d * (r() - 0.5)
    z += tt * (b.vz || 0) * lead + scatter * d * (r() - 0.5)
    const dir = Math.atan2(x, z),
      t = Math.max(0.055, (Math.hypot(x, z) - 0.15) / speed)
    a.theta = dir
    // A nearby challenger occasionally makes two quick throws. The second throw
    // still has its own warning, visibility check and wind-up.
    const paired =
      bot && !b.bot && d < 12 && !a.returnShot && r() < [0.04, 0.36, 0.59][this.level]
    a.returnShot = paired
    const rapid = a.power || a.blizzard
    const quick = !bot && !a.autoAim && a.burst > 0
    if (quick && !rapid) {
      a.burst--
      if (!a.fill) a.fill = 0.64
    }
    a.arm = a.cycle = bot ? 0.35 : rapid ? 0.183 : quick ? 0.215 : 0.33
    a.guard = 0
    a.cool = bot
      ? paired
        ? 0.28
        : ([1.44, 1.12, 0.78][this.level] + r() * 0.77) * (a.power ? 0.52 : 1)
      : a.autoAim
        ? rapid
          ? 0.26
          : 0.47
        : rapid
          ? 0.163
          : quick
            ? 0.195
            : 0.34
    a.toss++
    let ball = {
      owner: a,
      bot,
      x: a.x + sin(dir) * 0.15,
      z: a.z + cos(dir) * 0.15,
      y: a.y + 0.73,
      vx: sin(dir) * speed,
      vz: cos(dir) * speed,
      vy: 5.75 * t + ((b.y || 0) - a.y - 0.16) / t + 0.095,
      age: 0,
      live: true,
      bounces: 0,
      ttl: 2.2,
    }
    if (!bot && !a.autoAim && b.hoop) lob(ball, b.hoop, step)
    ball.charged = a.charged
    a.charged = false
    return ball
  }
  // The charged snowball splashes only on a direct hit. Test visibility at the
  // original contact position, before an airborne player is sent to the ground.
  impact(ball, target) {
    const a = ball.owner
    if (!ball.charged) return this.point(a, target, false)
    const center = { x: target.x, y: target.y, z: target.z }
    const nearby = this.p.filter(
      (p) =>
        p !== target &&
        p.team !== a.team &&
        !p.grab &&
        !p.out &&
        !p.boost &&
        !p.guard &&
        Math.hypot(p.x - center.x, p.y - center.y, p.z - center.z) < 3.8 &&
        clear(center, p),
    )
    this.emit('flurry', center, a)
    this.point(a, target, false)
    for (const p of nearby) this.point(a, p, false, true)
  }
  point(a, b, save, splash = false) {
    if (a.team === b.team || a.out || b.out || b.guard > 0) return
    a.hits++
    if (!a.bot && !splash) {
      a.wave = Math.min(3, a.wave + 1)
      a.combo = a.window ? a.combo + 1 : 1
      a.window = 2.7
      if (a.combo % 3 === 0 && !a.blizzard) {
        a.blizzard = 5
        a.charged = true
        a.cool = Math.min(a.cool, 0.16)
        this.emit('blizzard', a)
      }
    }
    const distance = Math.max(0.01, len(a, b)),
      speed = b.bot ? (splash ? 8 : 4.9) : 0.93
    b.knockX = ((b.x - a.x) * speed) / distance
    b.knockZ = ((b.z - a.z) * speed) / distance
    if (b.bot && !a.bot) {
      b.stagger = 0.103
      b.aiTime = 0
    }
    b.left--
    if (!b.bot) b.regen = 3.5
    b.spark = 0.23
    this.emit('touch', b, a, save, splash)
    if (b.left > 0) return
    b.out = 1.95
    b.wave = b.warning = 0
    b.off++
    b.streak = b.window = b.combo = b.blizzard = 0
    b.charged = false
    b.grab = 0
    b.wind = 0
    b.y = ground(b)
    if (!a.bot) {
      a.dash = 0
      a.chain = a.chainTime ? a.chain + 1 : 1
      a.chainTime = 4
      a.burst = 3
      a.fill = 0
    }
    a.score++
    if (!this.rule) this.teams[a.team].score++
    a.streak++
    a.best = Math.max(a.best, a.streak)
    this.emit(save ? 'save' : 'point', a, b)
  }
  avalanche(a = this.me) {
    if (a.out || a.wave < 3) return
    a.wave = 0
    a.guard = 0
    const affected = this.p.filter(
      (p) =>
        p.team !== a.team &&
        !p.out &&
        !p.guard &&
        !p.boost &&
        Math.hypot(p.x - a.x, p.y - a.y, p.z - a.z) < 9 &&
        clear(a, p),
    )
    this.emit('wave', a, affected.length)
    for (const b of affected) {
      for (let i = 0; i < 2 && !b.out; i++) this.point(a, b, false, true)
      if (!b.out) {
        const d = Math.max(0.1, len(b, a))
        b.knockX = (21 * (b.x - a.x)) / d
        b.knockZ = (21 * (b.z - a.z)) / d
        b.vy = 5.4
        b.stagger = 0.38
      }
    }
  }
  setHuman(id, human) {
    const a = this.p[id]
    if (!this.online || !a || a.bot === !human) return
    a.bot = !human
    a.wind = a.warning = a.aiTime = a.hold = 0
    a.target = a.to = a.probe = null
    a.returnShot = false
  }
  preparePlayer(me, cmd, dt) {
    if (Number.isFinite(cmd.look)) me.look = cmd.look
    if (!this.online && !this.rule) this.rotate()
    if (cmd.wave) this.avalanche(me)
    if (!me.out && me.left < this.limit) {
      me.regen -= dt
      if (me.regen <= 0) {
        me.left++
        me.regen = 1.22
        this.emit('heal', me)
      }
    }
    this.refill(me, dt)
    if (!this.online && !this.rule && !me.out && me.y - ground(me) < 0.12 && canStand(me.x, me.z, me.y, 0.05)) {
      this.pack = { x: me.x, z: me.z, y: me.y }
    }
  }
  refill(me, dt) {
    if (me.fill > 0) {
      me.fill -= dt
      if (me.fill <= 0) {
        me.burst = Math.min(3, me.burst + 1)
        me.fill = me.burst < 3 ? 0.64 : 0
      }
    }
  }
  tick(cmd = this.online ? new Map() : {}, dt = step) {
    if (this.done) return
    if (inReveal(this)) return advanceReveal(this,dt)
    this.t += dt
    if (this.rule && this.t >= this.changeAt - 1e-7 && this.changeAt < this.time) {
      this.zone = route[(route.indexOf(this.zone) + 1) % route.length]
      this.area = zones[this.zone]
      this.changeAt += 45
      this.progress = 0
      this.control = -1
      this.emit('shift', this.area)
    }
    const me = this.me
    const input = (a) => this.online ? (cmd.get(a.id) ?? {}) : cmd
    for (const a of this.p) if (!a.bot) this.preparePlayer(a, input(a), dt)
    for (const bell of this.bells) {
      bell.wait = Math.max(0, bell.wait - dt)
      if (!bell.wait)
        for (const a of this.p)
          if (!a.out && Math.abs(bell.y - a.y) < 2.4 && len(a, bell) < 1.35) {
            bell.wait = 14
            a.power = 5
            this.emit('bell', a)
            break
          }
    }
    for (const a of this.p) {
      if (a.absent) continue
      if (a.out) {
        a.out = Math.max(0, a.out - dt)
        if (!a.out) this.enter(a)
        continue
      }
      for (const k of [
        'power',
        'window',
        'blizzard',
        'basketWait',
        'stagger',
        'chainTime',
        'warning',
        'spark',
        'guard',
        'cool',
        'grab',
        'arm',
        'boost',
        'dash',
        'recover',
        'aiTime',
      ])
        a[k] = Math.max(0, a[k] - dt)
      if (!a.window) a.combo = 0
      const m = a.bot ? (a.stagger ? {} : this.ai(a)) : input(a)
      physics(a, m, dt, this.emit)
      if (Math.abs(a.knockX) + Math.abs(a.knockZ) > 0.05) {
        const slices = Math.max(1, Math.ceil((Math.hypot(a.knockX, a.knockZ) * dt) / 0.135))
        for (let j = 0; j < slices; j++) {
          moveAxis(a, a.x + (a.knockX * dt) / slices, a.z)
          moveAxis(a, a.x, a.z + (a.knockZ * dt) / slices)
        }
        a.knockX *= Math.exp(-9 * dt)
        a.knockZ *= Math.exp(-9 * dt)
      }
      if (m.catchBall && !a.recover) {
        a.grab = 0.42
        a.recover = 2.25
        a.wind = 0
        this.emit('reach', a)
      }
      if (a.wind > 0) {
        a.wind = Math.max(0, a.wind - dt)
        if (!a.wind && !a.to.out && !a.grab && (a.to.id === undefined || clear(a, a.to)))
          this.launch(a, a.to)
      } else if (!a.grab && !a.cool) {
        const to = m.auto ? ('visibleTarget' in m ? m.visibleTarget : this.assist(a)) : m.toss
        if (to && to !== a && !to.out) {
          a.autoAim = !!m.auto
          a.to = to
          a.wind = a.bot ? 0.238 : 0
          if (!a.bot) this.launch(a, to)
          if (a.bot && !to.bot) {
            a.warning = 0.475
            this.emit('warn', a)
          }
          if (a.bot) a.theta = Math.atan2(to.x - a.x, to.z - a.z)
        }
      }
    }
    for (const a of this.p)
      if (!a.out) {
        for (const b of this.p)
          if (a.id < b.id && !b.out && Math.abs(a.y - b.y) < 0.9) {
            const d = len(a, b)
            if (d < 0.96) {
              let t = Math.atan2(a.x - b.x, a.z - b.z),
                f = (0.96 - d) * 0.5
              moveAxis(a, a.x + sin(t) * f, a.z + cos(t) * f)
              moveAxis(b, b.x - sin(t) * f, b.z - cos(t) * f)
            }
          }
      }
    for (const b of this.balls) {
      b.ttl -= dt
      b.age += dt
      b.vy -= 11.5 * dt
      // A fast throw travels 57 cm per tick. Check the segment in order so
      // it cannot skip a 25 cm window cell, and show the snow at first contact.
      const parts = Math.max(
        2,
        Math.ceil((Math.max(Math.abs(b.vx), Math.abs(b.vy), Math.abs(b.vz)) * dt) / throwSpacing(b.x,b.y,b.z)),
      )
      const x = b.x,
        y = b.y,
        z = b.z
      let hit = false
      for (let part = 1; part <= parts; part++) {
        const t = dt * (part / parts)
        b.x = x + t * b.vx
        b.y = y + t * b.vy
        b.z = z + t * b.vz
        if (blocked(b.x, b.y, b.z, part === parts ? 0.062 : 0.05, this.firTime >= duration)) {
          hit = true
          break
        }
      }
      if (hit) {
        b.ttl = -1
        this.emit('powder', b)
        continue
      }
      if (b.x < west - 2 || b.x > east + 2 || b.z < north - 2 || b.z > south + 2) {
        b.ttl = -1
        this.emit('powder', b)
        continue
      }
      if (!b.live || b.owner.out) continue
      if (b.y <= waterY && b.y > waterY - 0.65 && b.y - b.vy * dt > waterY && inPool(b.x, b.z)) {
        b.ttl = -1
        this.emit('splash', b)
        continue
      }
      if (swish(b, dt)) {
        b.ttl = -1
        const a = b.owner
        if (!a.basketWait) {
          a.blizzard = Math.max(a.blizzard, 5)
          a.basketWait = 8
          a.charged = true
          a.dash = a.fill = 0
          a.burst = 3
          this.emit('basket', b.rim, a)
        } else this.emit('powder', b)
        continue
      }
      if (
        !this.online &&
        !b.passed &&
        b.owner.team &&
        !me.out &&
        Math.hypot(b.x - me.x, b.y - me.y - 0.7, b.z - me.z) < 2.05
      ) {
        b.passed = true
        this.emit('whizz', b)
      }
      for (const p of this.p) {
        if (p.team === b.owner.team || p.out || p.guard > 0 || p.boost > 0) continue
        const d = len(p, b)
        if (
          d < (p.grab ? 1.14 : b.bot ? 0.64 : 0.71) &&
          b.y > p.y - 0.075 &&
          b.y < p.y + (p.grab ? 1.6 : 1.17)
        ) {
          if (p.grab) {
            p.saves++
            p.cool = 0
            this.emit('reflect', p, b.owner)
            this.point(p, b.owner, true)
          } else this.impact(b, p)
          b.ttl = -1
          break
        }
      }
    }
    this.balls = this.balls.filter((b) => b.ttl > 0 && !b.owner.out)
    if (this.rule) {
      const counts = this.teams.map(() => 0)
      for (const a of this.p)
        if (!a.out && len(a, this.area) <= 5 && Math.abs(a.y - this.area.y) < 1.15) counts[a.team]++
      const n = Math.max(...counts),
        winner = n && counts.indexOf(n) === counts.lastIndexOf(n) ? counts.indexOf(n) : -1
      if (winner !== this.control) {
        this.progress = 0
        this.control = winner
      }
      if (winner >= 0) {
        this.progress += dt
        if (this.progress >= 1 - 1e-7) {
          this.teams[winner].score++
          this.progress = 0
          this.emit('capture', winner)
        }
      }
    }
    if (this.cinematics && this.firTime < 0 && this.t < this.time - 1e-6 && gathering(this)) this.firTime = 0
    if (this.t >= this.time - 1e-6) {
      this.t = this.time
      this.finish()
    }
  }
}
const { sin, cos } = Math
