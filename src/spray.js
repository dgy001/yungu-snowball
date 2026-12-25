import {shadeLayer} from '../map/teaching/deckVisibility.js'
import { waterY } from '../map/sports/levels.js'
import * as T from 'three'
import { tau } from './game.js'

// One dynamic buffer for drifting powder, tumbling chips and short wakes.
export function spray(scene) {
  const capacity = 1700,
    geo = new T.BufferGeometry()
  const attr = (key, n) => {
    const a = new T.BufferAttribute(new Float32Array(capacity * n), n).setUsage(T.DynamicDrawUsage)
    geo.setAttribute(key, a)
    return a
  }
  const pos = attr('position', 3),
    details = attr('details', 4)
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { scale: { value: 1 } },
    vertexShader: `
   attribute vec4 details;
   uniform float scale;
   varying vec3 data;
   void main(){
     vec4 pt=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*pt;
     gl_PointSize=clamp(details.x*scale*projectionMatrix[1][1]/max(.02,-pt.z),1.,210.);
     data=details.yzw;
     data.x*=smoothstep(.27,.85,-pt.z);
   }`,
    fragmentShader: `
   varying vec3 data;
   void main(){
     vec2 q=gl_PointCoord-.5;
     float d=length(q)*2.;
     float noise=.09*sin(q.y*29.+data.z)*sin(q.x*34.)+.061*cos(q.y*55.+q.x*63.);
     float mist=1.-smoothstep(.0,1.,d+noise);
     float chip=1.-smoothstep(.69,.99,d+noise);
     bool puff=data.y<.5;
     vec3 tint=data.y>2.5?vec3(1.,.60,.075):data.y>1.5?vec3(.39,.91,1.):vec3(.88,.935,1.);
     gl_FragColor=vec4(tint*(.92-.15*q.y+noise),data.x*(puff?mist*mist:chip));
     #include <colorspace_fragment>
   }`,
  })
  const points = new T.Points(geo, material)
  points.frustumCulled = false
  points.renderOrder = 3
  scene.add(points)
  const pool = []
  let count = 0
  function add(x, y, z, r, a, type, seed = 0) {
    if (count >= capacity) return
    pos.setXYZ(count, x, y, z)
    details.setXYZW(count++, r, a, type, seed)
  }
  function event(k, b, a) {
    if (k === 'splash' || k === 'basket') {
      const water = k === 'splash',
        n = water ? 36 : 115
      for (let i = 0; i < n; i++) {
        const angle = (tau * i) / n,
          dx = Math.cos(angle),
          dz = Math.sin(angle)
        const speed = water ? 0.6 + Math.random() * 1.6 : 2.8 + Math.random() * 3.1
        pool.push({
          x: b.x + 0.22 * dx,
          z: b.z + 0.22 * dz,
          y: water ? waterY + 0.01 : b.y,
          dx: dx * speed,
          dz: dz * speed,
          dy: Math.random() * (water ? 2.1 : 4.8) + 0.5,
          life: water ? 0.32 + 0.11 * Math.random() : 0.56 + 0.36 * Math.random(),
          age: 0,
          size: 0.026 + Math.random() * (water ? 0.044 : 0.07),
          seed: i,
          type: i % 3 ? (water ? 2 : 3) : 1,
        })
      }
      return
    }
    if (k === 'wave') {
      for (let i = 0; i < 235; i++) {
        const a = (i * tau) / 235,
          v = 13 + Math.random() * 11
        const mist = i % 4 === 0
        pool.push({
          x: b.x + 2.2 * Math.cos(a),
          y: b.y + 0.16,
          z: b.z + 2.2 * Math.sin(a),
          dx: Math.cos(a) * v,
          dz: Math.sin(a) * v,
          dy: Math.random() * (mist ? 1.3 : 3.65),
          age: 0,
          life: 0.266 + 0.27 * Math.random(),
          seed: i,
          mist,
          size: mist ? 0.72 : 0.052,
          type: mist ? 0 : i % 3 ? 1 : 2,
        })
      }
      return
    }
    const big = k === 'flurry',
      end = k === 'point' || k === 'save',
      ground = k === 'powder' || k === 'dash'
    if (!big && !end && !ground && !['toss', 'touch', 'reflect', 'back'].includes(k)) return
    if (k === 'toss' && !b.id) return
    const p = end ? a : b
    const n = big ? 125 : end ? 65 : k === 'toss' ? 5 : ground ? 19 : 32
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * tau,
        mist = i % 4 === 0
      const v =
        (0.34 + Math.random() * 0.76) * (big ? 9 : end ? 4 : ground ? 2 : 2.68) * (mist ? 0.58 : 1)
      pool.push({
        x: p.x,
        z: p.z,
        y: p.y + (ground ? 0.07 : k === 'toss' ? 0.73 : 0.61),
        dx: v * Math.cos(angle),
        dz: v * Math.sin(angle),
        dy: (Math.random() - 0.16) * (mist ? 1.4 : end ? 5 : 3.18),
        life:
          (0.32 + Math.random() * 0.38) *
          (mist ? 1.16 : 1) *
          (big ? 1.38 : k === 'toss' ? 0.36 : 1),
        seed: Math.random() * 30,
        age: 0,
        mist,
        size: mist ? (big ? 1.2 : end ? 0.72 : 0.39) : 0.015 + 0.041 * Math.random(),
        type: mist ? 0 : big || k === 'reflect' ? 2 : 1,
      })
    }
  }
  function frame(dt, balls, models, h, cam, first) {
    count = 0
    for (let j = 0; j < models.length; j++) {
      const ball = balls[j],
        model = models[j]
      model.visible = !!ball
      if (!ball) continue
      const adjust = first && !ball.owner.id ? Math.max(0, 1 - ball.age / 0.115) ** 2 : 0
      const pos = model.position.set(ball.x, ball.y, ball.z)
      if (adjust)
        pos.addScaledVector(
          new T.Vector3(0.231, -0.115, -0.11).applyQuaternion(cam.quaternion),
          adjust,
        )
      model.rotation.x = ball.age * 7
      model.scale.setScalar((ball.charged ? 1.57 : 1) * (1 - 0.37 * adjust))
      for (let i = 0; i < 7; i++) {
        const s = (i + 1) * 0.007
        if (s >= ball.age) break
        add(
          pos.x - s * ball.vx,
          pos.y - s * ball.vy,
          pos.z - s * ball.vz,
          (ball.charged ? 0.26 : 0.138) + i * 0.014,
          0.62 - i * 0.082,
          0,
          i,
        )
      }
      if (ball.charged)
        for (let i = 0; i < 9; i++) {
          const t = i * 2.4 + ball.age * 19
          add(
            pos.x + Math.cos(t) * 0.21,
            pos.y + Math.sin(t) * 0.21,
            pos.z + Math.sin(t * 1.3) * 0.19,
            0.046,
            0.88,
            2,
            i,
          )
        }
    }
    for (let i = pool.length - 1; i >= 0; i--) {
      const p = pool[i]
      p.age += dt
      if (p.age > p.life) {
        pool[i] = pool[pool.length - 1]
        pool.pop()
        continue
      }
      const f = p.age / p.life
      p.x += p.dx * dt
      p.z += p.dz * dt
      p.dy -= (p.mist ? 1.26 : 12) * dt
      p.y += p.dy * dt
      add(
        p.x,
        p.y,
        p.z,
        p.size * (p.mist ? 0.54 + 1.51 * f : 1.12 - 0.45 * f),
        (1 - f * f) * (p.mist ? 0.69 : 0.91),
        p.type,
        p.seed,
      )
    }
    geo.setDrawRange(0, count)
    pos.needsUpdate = details.needsUpdate = true
    material.uniforms.scale.value = h
  }
  return {
    event,
    frame,
    reset() {
      pool.length = 0
      geo.setDrawRange(0, 0)
    },
  }
}

// Project a compact patch of broken snow onto the actual visible mesh.
// Keep a fixed pool and cast a short ray only for local throws.
export function splashes(scene, surfaces) {
  const atlas = document.createElement('canvas')
  atlas.width = atlas.height = 256
  const c = atlas.getContext('2d')
  let seed = 723
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  c.translate(128, 128)
  const drop = (x, y, r) => {
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    c.fill()
  }
  c.fillStyle = '#526885a4'
  c.shadowColor = '#18345aa8'
  c.shadowBlur = 10
  drop(1, 4, 57)
  c.shadowBlur = 0
  for (let i = 0; i < 540; i++) {
    const a = random() * tau,
      d = 99 * Math.pow(random(), 1.9),
      r = (3 + random() * 22) * Math.max(0.11, 1 - d / 101)
    c.fillStyle = ['#acbdd6', '#e1ecfe', '#eff6ff', '#ffffff'][Math.floor(random() * 4)]
    drop(Math.cos(a) * d, Math.sin(a) * d, r)
  }
  for (let i = 0; i < 1100; i++) {
    c.fillStyle = i % 3 ? '#e5effc87' : '#637da653'
    const d = random() * 59,
      a = random() * tau
    drop(Math.cos(a) * d, Math.sin(a) * d, random() * 1.6)
  }
  const tex = new T.CanvasTexture(atlas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  const geo = new T.PlaneGeometry(0.62, 0.62)
  const pool = Array.from({ length: 20 }, () => {
    const m = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetUnits: -3,
        polygonOffsetFactor: -1,
      }),
    )
    m.visible = false
    scene.add(m)
    return m
  })
  const v = new T.Vector3(),
    pos = new T.Vector3(),
    ray = new T.Raycaster()
  ray.layers.enable(shadeLayer)
  const axis = new T.Vector3(0, 0, 1)
  let current = 0
  return {
    stamp(b) {
      if (b.owner.id) return
      v.set(b.vx, b.vy, b.vz).normalize()
      pos.set(b.x, b.y, b.z).addScaledVector(v, -0.85)
      ray.set(pos, v)
      ray.far = 1.74
      const hit = ray.intersectObjects(surfaces, false)[0]
      if (!hit) return
      const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld)
      if (n.dot(v) > 0) n.negate()
      const m = pool[current++ % pool.length]
      m.quaternion.setFromUnitVectors(axis, n)
      m.rotateZ(random() * tau)
      m.position.copy(hit.point).addScaledVector(n, 0.006)
      const size = (b.charged ? 1.68 : 1) * (0.86 + 0.4 * random())
      m.scale.set(size, size * (1.03 + 0.11 * random()), size)
      m.userData.life = 9
      m.visible = true
    },
    tick(dt) {
      for (const m of pool)
        if (m.visible) {
          m.userData.life -= dt
          m.visible = m.userData.life > 0
          m.material.opacity = 0.91 * Math.min(1, Math.max(0, m.userData.life))
        }
    },
    reset() {
      for (const m of pool) m.visible = false
    },
  }
}
