import { clamp } from './game.js'
import * as T from 'three'
import { make, group } from './field.js'

export function feedback(scene, sound) {
  const ring = group(scene)
  const fronts = []
  for (let i = 0; i < 2; i++) {
    const m = make(
      ring,
      new T.TorusGeometry(1, 0.014 + i * 0.009, 6, 90),
      new T.MeshBasicMaterial({ color: i ? '#82ddff' : '#ffffff', transparent: true, depthWrite: false }),
    )
    m.rotation.x = Math.PI / 2
    fronts.push(m)
  }
  ring.visible = false
  let wave = 0,
    pulse = 0,
    beat = 0,
    impact = 0,
    fx = [],
    direction = [],
    latest = -10
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches
  function event(k, b, a) {
    if (k === 'wave') {
      ring.position.set(b.x, b.y + 0.26, b.z)
      wave = 0.49
      impact = 1
    }
    if (k === 'heal') pulse = 0.8
    if (k === 'toss' && !b.id) impact = Math.max(impact, 0.19)
    if (k === 'touch' && a.id === 0) {
      const final = b.left === 0
      impact = Math.max(impact, final ? 0.76 : 0.36)
      const prev = fx.find((p) => p.id === b.id && p.time < 0.13)
      if (prev) {
        prev.value++
        prev.final = final
        return
      }
      fx.push({
        id: b.id,
        x: b.x,
        y: b.y + 0.87,
        z: b.z,
        time: 0,
        final,
        value: 1,
        flip: fx.length % 2 ? 1 : -1,
      })
    }
  }
  function advance(g, dt) {
    wave = Math.max(0, wave - dt)
    impact = Math.max(0, impact - dt * 3.7)
    pulse = Math.max(0, pulse - dt)
    beat = Math.max(0, beat - dt)
    ring.visible = wave > 0
    if (wave > 0) {
      const f = 1 - wave / 0.49
      fronts.forEach((o, j) => {
        o.scale.setScalar(0.45 + (1 - (1 - f) ** 2) * (8.65 - j * 0.55))
        o.position.y = 0.27 * Math.sin(f * Math.PI) + 0.07 * j
        o.material.opacity = Math.min(1, wave * 3.3) * (j ? 0.47 : 0.83)
      })
    }
    for (const o of fx) o.time += dt
    fx = fx.filter((o) => o.time < 0.59)
    direction = direction.filter((o) => o.end > g.t)
    return quiet ? 0 : impact * Math.sin(impact * 5.5) * -2.45
  }
  function listen(g, yaw) {
    const p = g.me
    if (p.out || g.cleanView) return
    if (p.left === 1 && !beat && !p.guard) {
      beat = 0.74
      sound.play('beat')
    }
    for (const b of g.p) {
      if (!b.team || b.out) continue
      const dist = Math.hypot(b.x - p.x, b.z - p.z, b.y - p.y)
      if (dist > 18) continue
      const bearing = Math.atan2(b.z - p.z, b.x - p.x)
      const facing = Math.cos(bearing - yaw)
      const seen = b.seen >= g.t && b.seen > 0
      if (b.seen > g.t + 0.51 && dist < 10.4 && g.t > b.meetAt && g.t > latest + 2.8) {
        latest = g.t
        sound.spatial('meet', Math.sin(bearing - yaw), 0.73)
      }
      if (seen) b.meetAt = g.t + 3
      if (dist < 13 && g.t > b.stepSound && !b.flying && Math.hypot(b.vx, b.vz) > 2) {
        b.stepSound = g.t + 0.34 + 0.075 * Math.sin(g.t * 24 + b.id)
        const vol = clamp(1 - dist / 14, 0.08, 1)
        sound.spatial('feet', Math.sin(bearing - yaw), vol * (seen ? 0.57 : 1))
        if (!seen || facing < 0.4) {
          direction = direction.filter((o) => o.id !== b.id)
          direction.push({ id: b.id, bearing, end: g.t + 0.37, vol })
        }
      }
    }
  }
  function draw(ctx, g, w, h, project, yaw) {
    if (g.cleanView || g.me.out) return
    const scl = Math.min(1.22, Math.max(0.66, h / 820))
    for (const p of fx) {
      const at = project(p.x, p.y, p.z)
      if (at.d < 0 || at.d > 1) continue
      const f = p.time / 0.59
      ctx.save()
      ctx.translate(at.x + p.flip * (26 + f * 16) * scl, at.y - (8 + f * 57) * scl)
      const scale = scl * (1 + 0.35 * Math.sin(Math.min(1, f * 3) * Math.PI))
      ctx.scale(scale, scale)
      ctx.rotate(-0.13)
      ctx.globalAlpha = Math.min(1, (1 - f) * 3.7)
      ctx.font = '800 26px Outfit, sans-serif'
      ctx.lineJoin = 'round'
      ctx.lineWidth = 5
      ctx.textAlign = 'center'
      ctx.strokeStyle = '#182946db'
      ctx.fillStyle = p.final ? '#ffdc75' : '#effeff'
      ctx.strokeText('−' + p.value, 0, 0)
      ctx.fillText('−' + p.value, 0, 0)
      ctx.restore()
    }
    const rad = Math.min(w, h) * 0.208
    ctx.save()
    ctx.translate(w / 2, h / 2)
    const cue = (angle, vol, warn) => {
      ctx.save()
      ctx.rotate(angle - yaw)
      ctx.globalAlpha = clamp(vol, 0.05, 1)
      ctx.shadowColor = '#0d1f3e'
      ctx.shadowBlur = 4
      ctx.strokeStyle = warn ? '#ff914a' : '#e0fbff'
      ctx.lineWidth = warn ? 4 : 2.6
      ctx.lineCap = 'round'
      for (let i = 0; i < 2; i++) {
        ctx.beginPath()
        ctx.arc(0, 0, rad + i * 6, -1.69 + i * 0.04, -1.455 - i * 0.04)
        ctx.stroke()
      }
      ctx.restore()
    }
    for (const n of direction) cue(n.bearing, (n.end - g.t) * 2.6 * (0.59 + n.vol * 0.45), false)
    for (const b of g.p)
      if (b.team && b.warning && !b.out) {
        cue(Math.atan2(b.z - g.me.z, b.x - g.me.x), b.warning * 4, true)
      }
    if (pulse || wave || g.me.left === 1) {
      const glow = ctx.createRadialGradient(0, 0, h * 0.24, 0, 0, Math.hypot(h, w) * 0.53)
      glow.addColorStop(0, 'transparent')
      glow.addColorStop(1, wave ? '#a5efff' : pulse ? '#6fffd2' : '#cb2c55')
      ctx.globalAlpha = wave ? wave * 0.98 : pulse ? pulse * 0.37 : 0.105 + beat * 0.19
      ctx.fillStyle = glow
      ctx.fillRect(-w / 2, -h / 2, w, h)
    }
    ctx.restore()
  }
  return {
    event,
    advance,
    listen,
    draw,
    reset() {
      ring.visible = false
      fx = []
      direction = []
      latest = -10
      wave = impact = pulse = beat = 0
    },
  }
}
