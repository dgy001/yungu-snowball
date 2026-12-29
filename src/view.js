import {rootEntry} from './festival.js'
import { festivalScene } from './festivalScene.js'
import {makeCabin} from '../map/residence/cabin.js'
import { waterRing } from './materials.js'
import { hoops } from '../map/sports/hoops.js'
import { feedback } from './feedback.js'
import { spray, splashes } from './spray.js'
import { winterPlay } from '../map/teaching/winterPlay.js'
import frozenTree from './frost.webp'
import { winterObjects } from '../map/teaching/winterObjects.js'
import { lens } from './lens.js'
import { radar } from './map.js'
import { mitten } from './mitten.js'
import * as T from 'three'
import { group, field, vec, make, glow, ring, canvas } from './field.js'
import { ball, player } from './players.js'
import { clamp, tau, clear, ground, blocked } from './game.js'
const { sin, cos } = Math
export async function view(sound) {
  const r = new T.WebGLRenderer({
    canvas: document.querySelector('#ice'),
    antialias: matchMedia('(pointer: coarse)').matches,
    powerPreference: 'high-performance',
  })
  r.shadowMap.enabled = true
  r.shadowMap.autoUpdate = false
  let shadowAt = -1, shadowDusk
  const shadowPos = vec()
  r.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(54, 1, 0.082, 690)
  const overlay = document.querySelector('#words'),
    ctx = overlay.getContext('2d')
  const gl=r.getContext()
  const { update: snow, surfaces, shelterMap, prepareWindow, sunDir, sunLight, garlands, turf } = await field(scene,gl.getParameter(gl.MAX_3D_TEXTURE_SIZE))
  // Generate and cache the two roughness probes before the main draw.
  // Generating a PMREM inside an active material draw consumes that draw's
  // texture units on the first change of sky.
  const pmrem = new T.PMREMGenerator(r)
  const environments = new Map()
  const objects=winterObjects(scene,null,frozenTree)
  const visit=winterPlay(objects.root,sound)
  const expose=lens(r,scene,{shelterMap,sunDir,sunLight,garlands,prepareWindow,bulbs:objects.lights})
  const festival=festivalScene(scene,turf,sound)
  const marks = splashes(scene, surfaces)
  const response = feedback(scene, sound)
  let candidate = null
  const actors = Array.from({ length: 8 }, () => group(scene))
  const men = actors.map((root, id) => player(root, id))
  const drawHand = await mitten(cam)
  let campusMap = false

  const balls = Array.from({ length: 46 }, () => ball(scene, 0.129))
  const dust = spray(scene)
  const dummy = new T.Object3D()
  const imprint = canvas(64, 100, (c) => {
    c.fillStyle = '#436284'
    c.shadowBlur = 8
    c.shadowColor = '#344e68'
    for (let j = 0; j < 5; j++) {
      c.beginPath()
      c.roundRect(12, 9 + j * 17, 40, 12, 5)
      c.fill()
    }
  })
  const tracks = new T.InstancedMesh(
    new T.PlaneGeometry(0.17, 0.28),
    new T.MeshBasicMaterial({ map: imprint, transparent: true, opacity: 0.43, depthWrite: false }),
    300,
  )
  tracks.frustumCulled = false
  scene.add(tracks)
  let stamp = 0,
    lastStamp = -1
  const feet = []
  const aim = ring(scene, glow('#f64238'), 0, 0.027, 0, 0.68, 0.042)
  let w,
    h,
    t = 0,
    momentum = 0,
    yaw = -0.19,
    pitch = -0.07,
    high = true,
    cx = 0,
    cz = 5,
    focus = null
  const renderScale = () => Math.min(devicePixelRatio, 1.24, 1740 / Math.max(w, h))
  let adapt = 1,
    samples = 0,
    elapsed = 0,
    recover = 0,
    focusLens = false,
    closeUp = 0
  function quality(dt) {
    if (!dt || dt > 0.081) return
    elapsed += dt
    if (++samples < 50) return
    const avg = elapsed / samples
    samples = elapsed = 0
    const was = adapt
    if (avg > 0.0206) {
      adapt = Math.max(.72, adapt - 0.14)
      recover = 0
    } else if (avg < 0.0174 && adapt < 1 && ++recover >= 22) {
      adapt = Math.min(1, adapt + 0.0525)
      recover = 0
    }
    if (was !== adapt) r.setPixelRatio(adapt * renderScale())
  }
  function resize() {
    w = innerWidth
    h = innerHeight
    const s = adapt * renderScale()
    r.setPixelRatio(s)
    r.setSize(w, h, false)
    cam.aspect = w / h
    overlay.width = w * Math.min(1.28, devicePixelRatio)
    overlay.height = h * Math.min(1.28, devicePixelRatio)
    ctx.setTransform(overlay.width / w, 0, 0, overlay.height / h, 0, 0)
  }
  resize()
  function project(x, y, z) {
    const p = vec(x, y, z).project(cam)
    return { x: (p.x + 1) * 0.5 * w, y: (1 - p.y) * 0.5 * h, d: p.z }
  }
  function event(type, b, a) {
    if (type === 'touch' && a && a.id === 0) hit = 0.21
    if (type === 'touch' && b.id === 0)
      incoming = { time: 0.44, angle: Math.atan2(a.z - b.z, a.x - b.x) }
    response.event(type, b, a)
    dust.event(type, b, a)
    if (type === 'splash') waterRing(b)
    if (type === 'powder' && !b.rim && !visit.glass.hit(b,cam)) marks.stamp(b)
  }
  let zoom = 1,
    hit = 0,
    incoming = null,
    altitude = 0,
    lookDist = 4.9
  // One projection for both the gold reticle and the manual throw. Auto-aim
  // continues to select opponents, including those playing on the courts.
  function rimAt(me, point) {
    if (me.x < 75 || me.x > 154 || me.z < -84 || me.z > 83 || me.y > 2 || me.y < -1.4) return null
    const dist = high || lookDist < 1.4 ? 0 : lookDist
    const lift = 2.04 * Math.min(1, dist / 5)
    const eye = me.y + (dist ? 1.04 : 0.84) + lift - dist * Math.tan(pitch)
    const slope = Math.atan(Math.tan(pitch) - lift / (11 + dist))
    const cp = cos(slope),
      sp = sin(slope),
      u = cos(yaw),
      v = sin(yaw)
    const tan = Math.tan((cam.fov * Math.PI) / 360)
    const px = point ? ((point.x - w / 2) * 2 * tan) / h : 0,
      py = point ? ((h / 2 - point.y) * 2 * tan) / h : 0
    let best = Infinity,
      target = null
    for (const hoop of hoops) {
      const dx = hoop.x - me.x,
        dz = hoop.z - me.z,
        dy = hoop.y - eye
      const d2 = dx * dx + dz * dz
      if (d2 < 6.25 || d2 > 225) continue
      const f = dx * u + dz * v + dist,
        depth = f * cp + dy * sp
      if (depth < 0.1) continue
      const err = Math.hypot((dz * u - dx * v) / depth - px, (dy * cp - f * sp) / depth - py)
      if (err >= best || err > Math.max(0.068 * tan, 0.38 / depth)) continue
      if (!clear(me, { x: hoop.x, y: hoop.y - 0.62, z: hoop.z })) continue
      best = err
      target = hoop
    }
    return target
  }
  let previousTree=false
  function frame(g, home, dt, pointer, snap = false) {
    if (w !== innerWidth || h !== innerHeight) resize()
    t += dt
    const a = g.me,
      sm = w / h < 0.98,
      aspect = w / h
    if(!home && a.fir && !previousTree && !g.online && !snap &&
       a.z===rootEntry.z && a.x===rootEntry.x){
      yaw=-Math.PI/2;pitch=.29;altitude=a.y
    }
    previousTree=!home && !!a.fir
    let hero = null
    if (home) {
      const heading = (sm ? -0.28 : -0.34) + 0.017 * Math.sin(t * 0.37)
      const d = sm ? 2.99 : 1.84
      cam.fov = sm ? 57 : 53
      const offset = sm ? 0 : 0.204 * aspect * d * Math.tan((cam.fov * Math.PI) / 360) * 2
      const hx = 8.95,
        hz = 10.57
      const x = hx - d * Math.cos(heading) + offset * Math.sin(heading),
        z = hz - d * Math.sin(heading) - offset * Math.cos(heading)
      cam.position.set(x, sm ? 0.62 : 0.567, z)
      cam.lookAt(
        x + Math.cos(heading),
        cam.position.y + (sm ? -0.025 : 0.035),
        z + Math.sin(heading),
      )
      hero = {
        ...a,
        x: hx,
        y: 0.044,
        z: hz,
        theta: -Math.PI * 0.5 - heading - 0.23,
        arm: 0,
        wind: 0,
        walk: 0,
        guard: 0,
        grab: 0,
        boost: 0,
        cool: 0,
        vx: 0,
        vz: 0,
        spark: 0,
        out: 0,
      }
    } else {
      const dx = cos(yaw),
        dz = sin(yaw)
      cx = a.x
      cz = a.z
      altitude +=
        (a.y - altitude) *
        (snap || a.vy || Math.abs(altitude - a.y) > 0.92 ? 1 : 1 - Math.exp(-dt * 15))
      if (high) {
        cam.position.set(
          a.x,
          altitude +
            0.84 +
            (a.swimming
              ? 0.015 * sin(t * 3.6) + 0.009 * sin(a.walk * 0.56)
              : 0.005 * Math.sin(a.walk) * Math.min(1, Math.hypot(a.vx, a.vz) / 5)),
          a.z,
        )
      } else {
        let dist = (sm ? 7.6 : 9.96) * zoom * Math.cos(pitch)
        for (let k = 0.47; k <= dist; k += 0.19) {
          const x = cx - dx * k,
            z = cz - dz * k
          if (
            blocked(x, altitude + 1.04 + 2.04 * Math.min(k / 5, 1) - k * Math.tan(pitch), z, 0.24, a.fir)
          ) {
            dist = k - 0.22
            break
          }
        }
        lookDist += (dist - lookDist) * (dist < lookDist || snap ? 1 : 1 - Math.exp(-dt * 11))
        cam.position.set(
          cx - dx * lookDist,
          altitude + 1.04 + 2.04 * Math.min(lookDist / 5, 1) - lookDist * Math.tan(pitch),
          cz - dz * lookDist,
        )
      }
      closeUp += ((focusLens ? 14 : 0) - closeUp) * (1 - Math.exp(-dt * 27))
      cam.fov = (high ? (g.quiet?74:78) : 62 + clamp((6.4 - lookDist) * 5.1, 0, 21)) + (sm ? 14 : 0) - closeUp
      momentum +=
        ((a.boost ? 5 : a.flying ? 3.5 : Math.hypot(a.vx, a.vz) > 9 ? 3 : 0) - momentum) *
        (1 - Math.exp(-dt * 14))
      cam.fov += momentum + response.advance(g, dt)
      cam.lookAt(
        cam.position.x + dx,
        cam.position.y +
          Math.tan(
            high || lookDist < 1.4
              ? pitch
              : Math.atan(Math.tan(pitch) - (2.04 * Math.min(1, lookDist / 5)) / (11 + lookDist)),
          ),
        cam.position.z + dz,
      )
    }
    if(home&&g.winterPreview){
      const sway=Math.sin(.19*t)
      cam.position.set(127.41+sway*.048,7.153,-87.29+sway*.101)
      cam.fov=sm?71:62
      cam.lookAt(131.7,7.019,-89.99+sway*.07)
    }
    if(!home&&festival.macro(r,cam,g)){
      ctx.clearRect(0,0,w,h)
      focus=candidate=null
      return
    }
    const shot=festival.update(g,home,cam,dt,t)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    const first = !home && !shot && (high || lookDist < 1.4)
    for (const b of g.p) {
      const p = home
        ? b.id
          ? { ...b, out: 0, guard: 0, cool: 0, vx: 0, vz: 0, walk: 0, spark: 0 }
          : hero
        : b
      actors[b.id].visible = home ? b.id === 0 : shot ? !b.absent && !b.out : !!b.id || !first
      if (actors[b.id].visible) men[b.id](shot ? festival.watcher(p,g.firTime) : p, t, snap ? 0 : dt, home && !b.id)
    }
    tracks.visible = !home && !shot
    if (!home && !shot) {
      for (const b of g.p) {
        if (b.out || b.y > ground(b) + 0.04) continue
        const last = feet[b.id]
        if (last && Math.hypot(last.x - b.x, last.z - b.z) < 0.76) continue
        const angle = Math.atan2(b.vx, b.vz),
          foot = last ? -last.side : 1
        feet[b.id] = { x: b.x, z: b.z, side: foot }
        if (visit.feet.print(b,angle,foot,!last)) continue
        if (b.swimming) {
          waterRing(b, 0.54)
          continue
        }
        dummy.position.set(
          b.x + cos(angle) * foot * 0.106,
          b.y + (b.y < -0.09 ? 0.076 : 0.015),
          b.z - sin(angle) * foot * 0.106,
        )
        dummy.rotation.set(-Math.PI / 2, angle, 0, 'YXZ')
        dummy.scale.setScalar(1)
        dummy.updateMatrix()
        tracks.setMatrixAt(stamp % 300, dummy.matrix)
        stamp++
      }
      dummy.rotation.set(0, 0, 0)
      tracks.count = Math.min(stamp, 300)
      if (stamp !== lastStamp) {
        tracks.instanceMatrix.needsUpdate = true
        lastStamp = stamp
      }
    }
    visit.frame(cam,dt,t,!home&&g.canMarkSeat&&!a.out&&high&&!campusMap&&!g.cleanView)
    marks.tick(dt)
    dust.frame(dt, home || shot ? [] : g.balls, balls, r.domElement.height, cam, first)
    objects.update(cam,t,r.domElement.height,g.dusk)
    snow(t, g, cam, r.domElement.height, home)
    if (!environments.has(scene.background)) {
      environments.set(scene.background,pmrem.fromEquirectangular(scene.background))
    }
    scene.environment = environments.get(scene.background).texture
    ctx.clearRect(0, 0, w, h)
    focus = null
    candidate = null
    aim.visible = false
    if(shot){
      r.shadowMap.needsUpdate = true
      expose(cam,false,t,g.dusk,festival)
      festival.overlay(ctx,w,h,g)
      return
    }
    if (!home) {
      const center = pointer || { x: w * 0.5, y: h * 0.5 }
      let best = Infinity,
        bestAuto = Infinity
      const visible = []
      for (const b of g.p) {
        if (a === b || b.out || Math.hypot(b.x - a.x, b.z - a.z) > 46) continue
        const s = project(b.x, b.y + 0.54, b.z)
        if (s.d < 0 || s.d > 1 || s.x < 0 || s.x > w || s.y < 0 || s.y > h) continue
        if (!clear(a, b)) continue
        const p = project(b.x, b.y + 1.09, b.z)
        if (b.team && !a.out) {
          b.seen = g.t + 0.58
          b.lastSeen = { x: b.x, z: b.z }
          const range = Math.hypot(a.x - b.x, a.z - b.z, a.y - b.y)
          const cost =
            range * 0.23 +
            (Math.hypot(s.x - w / 2, s.y - h / 2) * 16) / h -
            (b.left < g.limit ? 1.8 : 0)
          if (!b.guard && range < 36 && cost < bestAuto) {
            candidate = b
            bestAuto = cost
          }
        }
        visible.push({ p: b, ...p })
        const d = Math.hypot(s.x - center.x, s.y - center.y)
        if (
          b.team !== a.team &&
          d < best &&
          d < Math.max(45, h * 0.103, (h * 0.48) / Math.max(2, Math.hypot(a.x - b.x, a.z - b.z))) &&
          !b.guard &&
          Math.hypot(a.x - b.x, a.z - b.z) < 42
        ) {
          best = d
          focus = b
        }
      }
      if (!campusMap && dt > 0) response.listen(g, yaw)
      if (focus && !a.out && !g.cleanView) {
        aim.visible = true
        aim.position.set(focus.x, 0.023 + ground(focus), focus.z)
      }
      const bars = (g.cleanView ? [] : visible).sort((a, b) => a.y - b.y)
      const leader = Math.max(1, ...g.p.map((b) => b.score))
      const s = w < 720 || h < 550 ? 0.68 : 0.85
      const occupied = []
      for (const b of bars) {
        let { x, y, p, d } = b
        if (d > 1 || d < 0 || x < -40 || y < 0 || x > w + 40 || y > h) continue
        const human = p.wire !== undefined && !p.bot
        if (!human && p !== focus && Math.hypot(a.x - p.x, a.z - p.z) > 13.6) {
          ctx.beginPath()
          ctx.arc(x, y - 5, 4, 0, tau)
          ctx.fillStyle = p.team ? p.c : '#29dfb4'
          ctx.fill()
          ctx.strokeStyle = '#fff'
          ctx.stroke()
          continue
        }
        ctx.font = 'bold 12px "PingFang SC",sans-serif'
        const label = human ? p.name + (p.guard ? ' · 保护' : '') : p.guard ? '保护' : !p.team ? '队友' : p.name
        const width = Math.max(50, ctx.measureText(label).width + 28)
        while (occupied.some((q) => Math.abs(q.x - x) < ((width+q.width)/2+2) * s && Math.abs(q.y - y) < 35 * s))
          y -= 36 * s
        occupied.push({ x, y, width })
        ctx.save()
        ctx.translate(Math.round(x), Math.round(y))
        ctx.scale(s, s)
        ctx.fillStyle = p === focus ? '#ac293ce8' : p.team === 0 ? '#11685acc' : '#0b172bc4'
        ctx.beginPath()
        ctx.roundRect(-width/2, -27, width, 30, 5)
        ctx.fill()
        ctx.fillStyle = '#fff'
        ctx.textAlign = 'center'
        ctx.font = 'bold 12px "PingFang SC",sans-serif'
        ctx.beginPath()
        ctx.arc(8-width/2, -15, 4, 0, tau)
        ctx.fillStyle = p.c
        ctx.fill()
        ctx.strokeStyle = 'white'
        ctx.lineWidth = 1
        ctx.stroke()
        ctx.fillStyle = 'white'
        ctx.fillText(label, 5, -11)
        for (let i = 0; i < g.limit; i++) {
          ctx.fillStyle = i < p.left ? (p === a ? '#dbff6b' : '#ffffff') : '#ffffff46'
          ctx.beginPath()
          ctx.roundRect(-20 + (i * 41) / g.limit, -6, 41 / g.limit - 1.7, 5, 1.4)
          ctx.fill()
        }
        if (p.score === leader) {
          ctx.fillStyle = '#ffcc29'
          ctx.strokeStyle = '#173251'
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.moveTo(-7, -27)
          ctx.lineTo(-10, -37)
          ctx.lineTo(-4, -34)
          ctx.lineTo(0, -40)
          ctx.lineTo(4, -34)
          ctx.lineTo(10, -37)
          ctx.lineTo(7, -27)
          ctx.closePath()
          ctx.stroke()
          ctx.fill()
        }
        ctx.restore()
      }
    }

    if (!home && !a.out && !campusMap && !g.cleanView) {
      const q = pointer || { x: w / 2, y: h / 2 }
      ctx.save()
      ctx.translate(q.x, q.y)
      if(g.quiet)ctx.scale(.59,.59)
      ctx.lineCap = 'round'
      ctx.shadowColor = '#143956'
      ctx.shadowBlur = 3
      ctx.lineWidth = 2.3
      const hoop = rimAt(a, pointer)
      ctx.strokeStyle = hoop ? (a.basketWait ? '#c8eaf3' : '#ffbe3b') : focus ? '#ffce36' : 'white'
      if (hoop) {
        ctx.font = 'bold 13px "PingFang SC",sans-serif'
        ctx.textAlign = 'center'
        ctx.fillStyle = ctx.strokeStyle
        ctx.fillText(a.basketWait ? '冷却 ' + Math.ceil(a.basketWait) + 's' : '投篮', 0, -25)
      }
      ctx.beginPath()
      ctx.arc(0, 0, focus ? 12 : 8, 0, tau)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, 0, 2.2, 0, tau)
      ctx.fillStyle = 'white'
      ctx.fill()
      for (let j = 0; j < 4; j++) {
        ctx.rotate(Math.PI / 2)
        ctx.beginPath()
        ctx.moveTo(0, 8)
        ctx.lineTo(0, 15)
        ctx.stroke()
      }
      // Three ready throws and their continuous refill.
      if (a.burst < 3 || a.arm || a.blizzard || a.power) {
        for (let j = 0; j < 3; j++) {
          const left = (j - 1) * 11 - 4
          ctx.fillStyle = '#15234099'
          ctx.fillRect(left, 23, 8, 3)
          ctx.fillStyle = a.blizzard || a.power ? '#a3f2ff' : 'white'
          const n = a.blizzard || a.power || j < a.burst ? 1 : j === a.burst ? 1 - a.fill / 0.64 : 0
          ctx.fillRect(left, 23, 8 * n, 3)
        }
      }
      if (hit > 0) {
        ctx.rotate(Math.PI / 4)
        ctx.strokeStyle = '#ffda47'
        ctx.lineWidth = 4
        for (let i = 0; i < 4; i++) {
          ctx.rotate(Math.PI / 2)
          ctx.beginPath()
          ctx.moveTo(0, 16)
          ctx.lineTo(0, 23 + hit * 35)
          ctx.stroke()
        }
        hit -= dt
      }
      ctx.restore()
      if (incoming && incoming.time > 0) {
        ctx.save()
        ctx.translate(w / 2, h / 2)
        ctx.rotate(incoming.angle - yaw)
        ctx.beginPath()
        ctx.arc(0, 0, Math.min(w, h) * 0.24, -1.99, -1.15)
        ctx.lineWidth = 6
        ctx.strokeStyle = 'rgba(222,36,69,' + Math.min(1, incoming.time * 4) + ')'
        ctx.stroke()
        ctx.restore()
        incoming.time -= dt
      }
    }

    if (!home && !campusMap) response.draw(ctx, g, w, h, project, yaw)
    if (!home && ((!g.cleanView&&!g.quiet) || campusMap || (g.quiet&&g.pin&&!g.cleanView))) radar(ctx, g, yaw, w, h, campusMap)
    if (
      snap ||
      shadowDusk !== g.dusk ||
      t - shadowAt >= (home ? 0.19 : 1 / 29) ||
      shadowPos.distanceToSquared(cam.position) > .32**2
    ) {
      r.shadowMap.needsUpdate = true
      shadowDusk = g.dusk
      shadowAt = t
      shadowPos.copy(cam.position)
    }
    expose(cam, home&&!g.winterPreview,t,g.dusk,festival)
    festival.comeback(ctx,w,h)
    if (first && !a.out && !campusMap && !g.cleanView) drawHand(r, a, t, aspect, yaw, pitch, g.quiet)
  }
  let renderCar
  return {
    cabin(ride){(renderCar??=makeCabin(r))(ride)},
    quality, seat:visit.seat,
    focusLens(active) {
      focusLens = active
    },
    event,
    map() {
      return (campusMap = !campusMap)
    },
    closeMap() {
      campusMap = false
    },
    frame,
    zoom(d) {
      zoom = clamp(zoom + d, 0.61, 1.66)
    },
    turn(dx, dy = 0) {
      yaw += dx
      pitch = clamp(pitch - dy, -1.27, 0.92)
    },
    third() {
      return !high
    },
    follow(dt) {
      const b = focus || candidate
      if (!b || b.out || b.guard) return
      const dx = b.x - cam.position.x,
        dz = b.z - cam.position.z
      const a = Math.atan2(dz, dx) - yaw
      const gap = Math.atan2(sin(a), cos(a))
      if (Math.abs(gap) > 0.96) return
      const desired = Math.atan2(b.y + 0.6 - cam.position.y, Math.hypot(dx, dz)) + (high ? 0 : 0.14)
      const speed = 1 - Math.exp(-dt * 7.4)
      yaw += clamp(gap * speed, -dt * 2.75, dt * 2.75)
      pitch += clamp((desired - pitch) * speed, -dt * 1.64, dt * 1.64)
    },
    toggle() {
      high = !high
      return high
    },
    pitch() {
      return pitch
    },
    angle() {
      return yaw
    },
    // Use this frame's orientation, including motion since the last draw.
    aimAt(g, point, assist = false) {
      const me = g.me
      const hoop = !assist && rimAt(me, point)
      if (hoop) return { ...hoop, hoop }
      const fp = high || lookDist < 1.4,
        dist = fp ? 0 : lookDist
      const u = cos(yaw),
        v = sin(yaw),
        lift = 2.04 * Math.min(1, dist / 5)
      const eyeY = me.y + (fp ? 0.84 : 1.04) + lift - dist * Math.tan(pitch)
      const tan = Math.tan((cam.fov * Math.PI) / 360)
      const slope = Math.atan(Math.tan(pitch) - lift / (11 + dist))
      const cp = cos(slope),
        sp = sin(slope)
      const x = point ? ((point.x - w / 2) * 2 * tan) / h : 0,
        y = point ? ((h / 2 - point.y) * 2 * tan) / h : 0
      let picked = null,
        best = Infinity
      for (const b of g.p) {
        if (b.team === me.team || b.out || b.guard) continue
        const dx = b.x - me.x,
          dz = b.z - me.z,
          dy = b.y + 0.54 - eyeY
        const range = Math.hypot(dx, dz)
        if (range > (assist ? 36 : 42)) continue
        const forward = dx * u + dz * v + dist
        const depth = forward * cp + dy * sp
        if (depth < 0.1) continue
        const horizontal = (dz * u - dx * v) / depth,
          vertical = (dy * cp - forward * sp) / depth
        if (Math.abs(horizontal) > (tan * w) / h || Math.abs(vertical) > tan) continue
        const err = Math.hypot(horizontal - x, vertical - y)
        if (!assist && err > Math.max(0.177 * tan, 0.67 / depth)) continue
        const cost = assist ? range * 0.23 + (err * 8) / tan - (b.left < g.limit ? 1.8 : 0) : err
        if (cost < best && clear(me, b)) {
          best = cost
          picked = b
        }
      }
      if (assist || picked) return picked
      const far = 21 + dist,
        forward = (cp - y * sp) * far - dist
      return {
        x: me.x + forward * u - x * v * far,
        y: eyeY + (sp + y * cp) * far - 0.57,
        z: me.z + forward * v + x * u * far,
      }
    },
    back(a, area) {
      yaw = Math.atan2(area.z - a.z, area.x - a.x)
      pitch = -0.024
      if (area.start && Math.hypot(a.x - area.start[0], a.z - area.start[1]) < 0.2) {
        yaw = area.start[2]
        pitch = area.start[3]
      }
      cx = a.x
      cz = a.z
      altitude = a.y
      lookDist = 4.9
    },
    reset() {
      campusMap = false
      feet.length = 0
      visit.reset()
      for(const a of actors)a.visible=false
      stamp = 0
      response.reset()
      candidate = null
      marks.reset()
      dust.reset()
      momentum = closeUp = 0
      focusLens = false
      high = true
      focus = null
      incoming = null
      hit = 0
      yaw = -0.19
      pitch = -0.065
      altitude = 0
      lookDist = 4.9
    },
  }
}
