import {onVerge} from '../map/grounds/outerRoads.js'
import {siteVisibility} from '../map/grounds/siteMesh.js'
import {roofPlant} from '../map/grounds/roofPlant.js'
import { teachingDetails } from '../map/teaching/galleryDetails.js'
import { neighbourhood } from '../map/grounds/neighbourhood.js'
import { entrances } from '../map/grounds/entrances.js'
import { southCover, deckCover } from '../map/grounds/snowCover.js'
import { southGround } from '../map/grounds/southGround.js'
import { inReveal, overlook } from './festival.js'
import { garlandLight } from './garlandLight.js'
import {loadSkyField} from '../map/grounds/glazing.js'
import envelopeData from '../map/grounds/envelopes.bin'
import {readProfiles,envelopes} from '../map/grounds/envelopes.js'
import {wellView} from '../map/teaching/wellView.js'
import {landingSigns} from '../map/residence/cabin.js'
import {deckVisibility,shadeLayer} from '../map/teaching/deckVisibility.js'
import {ops} from './terrain.js'
import { horizon } from '../map/grounds/horizon.js'
import { skyAtlas } from '../map/grounds/skylight.js'
import { gardens } from '../map/grounds/gardens.js'
import { studios } from '../map/teaching/studios.js'
import { groves, floodplain } from '../map/grounds/riverside.js'
import { channel } from '../map/grounds/banks.js'
import { court, waterY, inPool } from '../map/sports/levels.js'
import { textures, finishes, evening, fabric, waterClock } from './materials.js'
import * as T from 'three'
import { tau } from './game.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export const vec = (...x) => new T.Vector3(...x)
export function canvas(w, h, paint) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d'), w, h)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}
export function make(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, mat)
  parent.add(m)
  m.position.set(x, y, z)
  return m
}
export function matte(color, extra = {}) {
  return new T.MeshStandardMaterial({ color, roughness: 0.71, ...extra })
}
export const glow = (color) => new T.MeshBasicMaterial({ color })
export function block(p, m, x, y, z, w, h, d, r = 0) {
  return make(p, r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d), m, x, y, z)
}
export function ellip(p, m, x, y, z, a, b, c) {
  const s = make(
    p,
    Math.max(a, b, c) < 0.03 ? tiny : Math.max(a, b, c) < 0.139 ? small : sphere,
    m,
    x,
    y,
    z,
  )
  s.scale.set(a, b, c)
  return s
}
const sphere = new T.SphereGeometry(1, 22, 15),
  small = new T.SphereGeometry(1, 12, 8),
  tiny = new T.SphereGeometry(1, 7, 5)
export function ring(p, m, x, y, z, r, t) {
  const o = make(p, new T.TorusGeometry(r, t, 7, 28), m, x, y, z)
  o.rotation.x = Math.PI / 2
  return o
}
export const group = (p, x = 0, y = 0, z = 0) => {
  const o = new T.Group()
  p.add(o)
  o.position.set(x, y, z)
  return o
}
export function flake(c, x, y, s, color) {
  c.save()
  c.translate(x, y)
  c.strokeStyle = color
  c.lineCap = 'round'
  c.lineWidth = s * 0.115
  for (let n = 0; n < 6; n++) {
    c.rotate(tau / 6)
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(0, s)
    c.moveTo(-s * 0.23, s * 0.58)
    c.lineTo(0, s * 0.77)
    c.lineTo(s * 0.23, s * 0.58)
    c.stroke()
  }
  c.restore()
}
import { furnishings } from './dressing.js'
import { loadCampus } from './world.js'
import { updateRoof } from './terrain.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

import panesURL from './panes.jpg'
import firURL from './bough.webp'
import normalURL from './snowNormal.jpg'
import diffURL from './snow.jpg'
import roughURL from './snowRough.jpg'
import ambientURL from '../map/teaching/occlusion.webp'
import skyURL from './sky.jpg'
import noiseURL from './grain.jpg'
import treesURL from './frost.webp'
import { forts, firs, parcels, bells, surface } from './game.js'
const { sin, cos, PI } = Math
let seed = 241222
const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const sun = vec(1, .86, -.52).normalize()
export function batch(parent, cast = true) {
  const sets = new Map()
  parent.updateWorldMatrix(true, true)
  const inv = parent.matrixWorld.clone().invert()
  parent.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    if (!o.material.map) g.deleteAttribute('uv')
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))
    if (!sets.has(o.material)) sets.set(o.material, [])
    sets.get(o.material).push(g)
  })
  parent.clear()
  for (const [mat, geos] of sets) {
    const m = make(parent, mergeGeometries(geos), mat)
    m.castShadow = cast && !mat.isMeshBasicMaterial
    m.receiveShadow = true
  }
}
// Keep full silhouette, transforms and impact surfaces near the viewer.
// Whole-campus batches defeated both view-frustum and shadow culling.
function localBatch(parent, edge=36) {
  const cells=new Map()
  const liteBall=new T.SphereGeometry(1,7,5), cube=new T.BoxGeometry()
  parent.updateWorldMatrix(true,true)
  const v=new T.Vector3(), mat=new T.Matrix4()
  parent.traverse(o=>{
    if(!o.isMesh)return
    v.setFromMatrixPosition(o.matrixWorld)
    const key=Math.floor(v.x/edge)+','+Math.floor(v.z/edge)
    if(!cells.has(key))cells.set(key,[new T.Group(),new T.Group()])
    const [full,far]=cells.get(key)
    mat.copy(o.matrixWorld)
    const original=o.geometry
    const ball=original.type==='SphereGeometry'
    const box=original.type==='RoundedBoxGeometry'
    for(const [where,geometry] of [[full,original],[far,ball?liteBall:box?cube:original]]){
      const m=make(where,geometry,o.material)
      m.applyMatrix4(mat)
      if(geometry===cube&&box){
        original.computeBoundingBox()
        m.scale.multiply(original.boundingBox.getSize(v))
      }
    }
  })
  parent.clear()
  const list=[]
  for(const [full,far] of cells.values()){
    batch(full)
    batch(far,false)
    const bounds=new T.Box3().setFromObject(full)
    parent.add(full,far)
    list.push({full,far,bounds})
  }
  parent.userData.update=p=>{
    for(const {full,far,bounds} of list){
      const d=bounds.distanceToPoint(p)
      full.visible=d<31
      far.visible=!full.visible
    }
  }
  return list.flatMap(({full})=>full.children)
}
function sky(scene, tex) {
  tex.colorSpace = T.SRGBColorSpace
  tex.mapping = T.EquirectangularReflectionMapping
  scene.background = tex
  scene.backgroundRotation.y = 0.26
  scene.environment = tex
  scene.environmentIntensity = 0.24
}
function vegetation(scene, tree, positions) {
  const g = group(scene),
    mat = new T.MeshBasicMaterial({
      map: tree,
      color: '#829886',
      side: T.DoubleSide,
      alphaTest: 0.42,
    })
  function maple(x, z, h) {
    if(!onVerge(x,z) || channel(x,z)!==undefined || (x>42.6 && x<56 && z>35 && z<72.5)) return
    for (let j = 0; j < 2; j++) {
      const geo = new T.PlaneGeometry(h, h),
        uv = geo.attributes.uv
      for (let k = 0; k < uv.count; k++) uv.setX(k, (j + uv.getX(k)) * 0.5)
      make(g, geo, mat, x, h * 0.5 - 0.13, z).rotation.y = 0.37 + (j * PI) / 2 + sin(x) * 0.35
    }
  }
  for (const [x, , z] of positions) {
    const inRow = x > 43.2 && x < 47 && z > 35 && z < 71
    maple(inRow ? 41.12 : x, z, inRow ? 5.6+rnd() : 6+rnd()*4.8)
  }
  // No billboards across the driveway, footpaths, canal or traffic lanes.
  for (let j = 0; j < 155; j++) {
    maple(-92 - rnd()*21, -296 + j*2.72, 6 + rnd()*12)
    if(j<105) maple(-84.7 + rnd()*1.2, -286+j*3.78, 6+rnd()*5)
    maple(-116+rnd()*48, -317-rnd()*191, 8+rnd()*16)
    maple(36 + rnd()*332, -556-rnd()*23, 6+rnd()*11)
    const z = -229+2.63*j
    if(z> -152) maple(315+z*.144+rnd()*17, z, 7+rnd()*10)
    maple(-111+3*j, 175+rnd()*25, 7+rnd()*10)
  }
  batch(g, false)
}
const gold = matte('#e7af40', { roughness: 0.26, metalness: 0.15 }),
  red = matte('#b4192b'),
  ever = matte('#08614e'),
  snow = matte('#f4faff'),
  ink = matte('#153e4b'),
  whiteHot = glow('#fff7be'),
  bulbYellow = glow('#ffca45')
const glowPoints = [],
  glowColor = [],
  glowSizes = []
let lightOffset = 0,
  needles
function light(p, r = 1, color = '#ffb325') {
  glowPoints.push(p.x, p.y + lightOffset, p.z)
  glowSizes.push(r)
  glowColor.push(...new T.Color(color).toArray())
}
function glowField(scene) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(glowPoints, 3))
  g.setAttribute('tint', new T.Float32BufferAttribute(glowColor, 3))
  g.setAttribute('r', new T.Float32BufferAttribute(glowSizes, 1))
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { t: { value: 0 }, s: { value: 900 } },
    vertexShader: `
 uniform float t;uniform float s;attribute vec3 tint;attribute float r;varying vec3 c;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(s*r/-p.z,3.,180.);c=tint*(.76+.24*cos(t*3.+position.x*17.));}`,
    fragmentShader: `varying vec3 c;void main(){float a=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c,pow(max(0.,1.-a),3.)*.85);}`,
  })
  scene.add(new T.Points(g, m))
  return m.uniforms
}
function string(g, fn, n, radius = 0.06) {
  const pts = Array.from({ length: n + 1 }, (_, i) => fn(i / n))
  const curve = new T.CatmullRomCurve3(pts)
  make(g, new T.TubeGeometry(curve, n * 2, radius * 0.2, 4, false), ink)
  pts.forEach((p, i) => {
    const m = i % 4 === 1 ? bulbYellow : whiteHot
    make(g, tiny, m, p.x, p.y - 0.052, p.z).scale.set(radius, radius * 1.25, radius)
    light(p, radius * 12)
  })
}
function star(g, x, y, z, r) {
  const shape = new T.Shape()
  for (let i = 0; i <= 10; i++) {
    const a = (i * PI) / 5,
      l = i % 2 ? r * 0.5 : r
    shape[i ? 'lineTo' : 'moveTo'](l * sin(a), l * cos(a))
  }
  const o = make(
    g,
    new T.ExtrudeGeometry(shape, {
      depth: r * 0.18,
      bevelSize: r * 0.05,
      bevelThickness: r * 0.045,
      bevelSegments: 2,
    }),
    bulbYellow,
    x,
    y,
    z,
  )
  o.rotation.y = -1.8
  light(vec(x - 0.16, y, z), 2)
}
const wrap = canvas(512, 512, (c, w, h) => {
  c.fillStyle = '#fff'
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 6; j++) {
      const x = ((i + 0.25 + (j % 2) * 0.5) * w) / 6,
        y = ((j + 0.5) * h) / 6
      flake(c, x, y, 19, '#c0bcb5')
      c.beginPath()
      c.arc(x + 31, y + 29, 3.5, 0, tau)
      c.fillStyle = '#b6b6b3'
      c.fill()
    }
})
const palette = ['#c11f32', '#0a6855', '#21557f', '#ad2228'].map((color) =>
  matte(color, { map: wrap, bumpMap: wrap, bumpScale: 0.0017, roughness: 0.67 }),
)
function gift(g, x, y, z, w, h, j) {
  const paper = palette[j % 4],
    ribbon = j % 2 ? gold : snow
  const a = group(g, x, y, z)
  a.rotation.y = rnd() * 0.4 - 0.2
  block(a, paper, 0, h * 0.5, 0, w, h, w, 0.032)
  block(a, paper, 0, h - 0.09, 0, w + 0.05, 0.16, w + 0.05, 0.025)
  block(a, ribbon, 0, h * 0.5, 0, 0.155 * w, h + 0.02, w + 0.064, 0.008)
  block(a, ribbon, 0, h * 0.5, 0, w + 0.064, h + 0.024, 0.155 * w, 0.008)
  block(a, snow, 0, h + 0.03, 0, w + 0.052, 0.074, w + 0.06, 0.036)
  for (let k of [-1, 1]) {
    const o = make(
      a,
      new T.TorusGeometry(0.132 * w, 0.034 * w, 5, 16),
      gold,
      k * w * 0.126,
      h + w * 0.13,
      0,
    )
    o.rotation.z = k * 0.41
    o.scale.set(1.21, 0.61, 1)
  }
}
function fir(g, x, z, h) {
  const sprig = group(g, x, 0, z)
  sprig.scale.setScalar(h)
  make(sprig, new T.CylinderGeometry(0.015, 0.034, 0.55, 10), ink, 0, 0.28)

  // Curved, individually angled evergreen boughs in overlapping whorls.
  const pos = [],
    uv = [],
    idx = []
  for (let i = 0; i < 19; i++) {
    const s = i / 19,
      y = 0.19 + 0.805 * s
    const n = Math.ceil(10 + 8 * (1 - s))
    for (let j = 0; j < n; j++) {
      const a = (j * tau) / n + i * 2.4 + rnd() * 0.16,
        L = (0.259 * (1 - s) + 0.022) * (0.8 + 0.3 * rnd())
      const drop = L * (0.48 - rnd() * 0.44) - s * 0.046,
        tilt = rnd() * 0.7 - 0.35
      const base = pos.length / 3
      for (let u = 0; u <= 4; u++)
        for (let v = 0; v <= 2; v++) {
          const t = u / 4,
            d = (v - 1) * L * 0.428,
            R = L * t
          pos.push(
            sin(a) * R + cos(a) * d,
            y - drop * t - 0.028 * sin(t * PI) + d * tilt - Math.abs(d) * 0.32,
            cos(a) * R - sin(a) * d,
          )
          uv.push(v / 2, t)
          if (u && v) {
            const k = base + u * 3 + v
            idx.push(k - 4, k - 3, k, k - 4, k, k - 1)
          }
        }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  make(sprig, geo, needles)
  for (let i = 0; i < 6; i++) {
    const y = h * (0.156 + i * 0.134),
      r = (1 - i / 6) * h * 0.232
    string(
      g,
      (u) => vec(x + r * sin(u * tau), y + 0.027 * h * cos(u * tau * 5 + i), z + r * cos(u * tau)),
      Math.floor(10 + 14 * r),
      h * 0.0058,
    )
    for (let j = 0; j < 12; j++) {
      const a = (j * tau) / 12 + i
      make(g, small, j % 2 ? red : gold, x + r * sin(a), y - 0.041 * h, z + r * cos(a)).scale.set(
        h * 0.014,
        h * 0.017,
        h * 0.014,
      )
    }
  }
  star(g, x, h * 1.035, z, h * 0.078)
  for (let j = 0; j < 7; j++) {
    const a = (j * tau) / 7 + 0.2,
      r = h * 0.192
    gift(
      g,
      x + r * sin(a),
      0.04,
      z + r * cos(a),
      h * (0.07 + rnd() * 0.05),
      h * (0.059 + rnd() * 0.054),
      j,
    )
  }
}
function holiday(scene) {
  const g = group(scene)
  for (const z of [-200.7, -176.5]) {
    for (let k = 0; k < 6; k++)
      string(g, (u) => vec(3 + (k + u) * 8, 5.63 - 0.8 * sin(PI * u), z), 20, 0.075)
  }
  for (let k = 0; k < 8; k++) {
    const x = 6 + 9 * k
    for (const z of [-124.2, -99.8]) {
      block(g, ink, x, 24.7, z, 0.06, 2.8, 0.06)
      if (k < 7) string(g, (u) => vec(x + u * 9, 26 - 0.65 * sin(PI * u), z), 19, 0.075)
    }
  }
  for (const p of firs) {
    const tree = group(scene)
    lightOffset = surface(p[0], p[1])
    fir(tree, ...p)
    lightOffset = 0
    batch(tree)
    tree.position.y = surface(p[0], p[1])
  }
  parcels.forEach(([x, z, h], i) => {
    gift(g, x, surface(x, z), z, h * 0.88, h * 0.91, i)
    gift(g, x - 0.34, surface(x, z), z + h * 0.55, h * 0.46, h * 0.47, i + 1)
    gift(g, x + 0.42, surface(x, z), z - h * 0.51, h * 0.45, h * 0.61, i + 2)
  })
  for (let j = 0; j < 10; j++) {
    const z = -23 + j * 4.6
    string(g, (u) => vec(48.56, 3.82 - 0.41 * sin(u * PI), z + 4.6 * u), 15, 0.067)
  }
  for (let k of [-1, 1]) {
    const z = k * 32
    const t = canvas(1024, 576, (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, w, h)
      grad.addColorStop(0, '#0e384c')
      grad.addColorStop(0.54, '#006761')
      grad.addColorStop(1, '#052e45')
      c.fillStyle = grad
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 60; i++) flake(c, rnd() * w, rnd() * h, 5 + 19 * rnd(), '#fff4')
      c.textAlign = 'center'
      c.font = 'italic 800 65px Outfit, sans-serif'
      c.fillStyle = '#ffe080'
      c.fillText('MERRY CHRISTMAS', 512, 170)
      c.font = '900 135px "PingFang SC",sans-serif'
      c.fillStyle = 'white'
      c.fillText('云谷学校', 512, 345)
      c.font = '800 44px Outfit,sans-serif'
      c.fillStyle = '#ffedcc'
      c.fillText('YUNGU     ✳     SNOWBALL     ✳     2026', 512, 458)
    })
    make(
      scene,
      new T.PlaneGeometry(8.47, 4.74),
      new T.MeshBasicMaterial({ map: t }),
      k>0 ? 41.928 : 43.13,
      4.17,
      z,
    ).rotation.y = -PI / 2
    for (let i = 0; i < 4; i++) {
      const z0 = k * (7 + i * 3)
      string(g, (u) => vec(42.03, 3.16 - 0.48 * sin(u * PI), z0 + k * 3 * u), 10, 0.063)
      if (!i) continue
    }
    for (let i = 0; i < 5; i++) block(g, ink, 42.06, 1.57, k * (7 + i * 3), 0.037, 3.18, 0.037)
  }
  for (let i = 0; i < 7; i++) {
    const z = -40 + i * 12
    string(g, (u) => vec(-39.48, 5 - 1.2 * sin(u * PI), z + 12 * u), 19, 0.11)
    block(g, ink, -39.48, 2.5, z, 0.09, 5, 0.09)
  }
  block(g, ink, -39.48, 2.5, 44, 0.09, 5, 0.09)
  const nearGifts=localBatch(g)
  const chimes = bells.map(([x, z]) => {
    const o = group(scene, x, 0.93, z)
    o.scale.setScalar(0.5)
    make(o, new T.CylinderGeometry(0.23, 0.38, 0.41, 24), gold, 0, 0.04)
    ellip(o, gold, 0, 0.226, 0, 0.23, 0.21, 0.23)
    ring(o, gold, 0, -0.14, 0, 0.38, 0.055)
    ellip(o, red, 0, -0.203, 0, 0.11, 0.11, 0.11)
    for (const k of [-1, 1]) {
      const bow = ellip(o, red, k * 0.122, 0.431, 0, 0.16, 0.088, 0.08)
      bow.rotation.z = k * 0.41
    }
    ring(o, whiteHot, 0, -0.51, 0, 0.53, 0.018)
    return o
  })
  return {
    chimes,
    glows: glowField(scene),
    updateGifts:g.userData.update, festive:g,
    wraps: nearGifts.filter((m) => palette.includes(m.material)),
  }
}
function snowfall(scene, shelter) {
  const n = 8400,
    pts = [],
    rs = []
  for (let i = 0; i < n; i++) {
    pts.push(rnd() * 54, rnd() * 26, rnd() * 54)
    rs.push(rnd())
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  g.setAttribute('rnd', new T.Float32BufferAttribute(rs, 1))
  const m = new T.ShaderMaterial({
    uniforms: { t: { value: 0 }, s: { value: 900 }, shelter: { value: shelter }, southShelter:{ value:southCover() } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
 uniform sampler2D shelter, southShelter;uniform float t; uniform float s;attribute float rnd;varying float fade;
 void main(){
 vec3 p=position+vec3(t*.47+sin(t+rnd*53.)*.47,-t*(.79+rnd*1.28),t*.21);
 p=mod(p-cameraPosition+vec3(27.,13.,27.),vec3(54.,26.,54.))-vec3(27.,13.,27.);
 vec4 v=viewMatrix*vec4(p+cameraPosition,1.);
 gl_Position=projectionMatrix*v;
 gl_PointSize=clamp(s*(.009+.044*rnd)/-v.z,1.3,26.);
 p+=cameraPosition;vec2 coord=vec2((p.x+50.)/300.,1.-(p.z+250.)/340.);
 float roof=p.z < -250. ? texture2D(southShelter,vec2(coord.x,1.-(p.z+500.)/250.)).r : texture2D(shelter,coord).r;
 float ht=roof*31.875-.125;
 fade=smoothstep(ht,ht+.46,p.y)*smoothstep(.32,2.,-v.z)*(1.-smoothstep(16.,28.,distance(p,cameraPosition)));
 }`,
    fragmentShader: `varying float fade;
 void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.95,.972,1.,(1.-smoothstep(.056,.5,r))*fade*.85);}`,
  })
  const p = new T.Points(g, m)
  p.frustumCulled = false
  scene.add(p)
  return m.uniforms
}
export async function field(scene,volumeLimit=256) {
  const skyline=loadSkyField(volumeLimit)
  const loader = new T.TextureLoader()
  const [model, grain, tree, skymap, firTex, normal, diff, rough, occlusion, panes, tex] =
    await Promise.all([
      loadCampus(scene),
      loader.loadAsync(noiseURL),
      loader.loadAsync(treesURL),
      loader.loadAsync(skyURL),
      ...[firURL, normalURL, diffURL, roughURL, ambientURL, panesURL].map((u) =>
        loader.loadAsync(u),
      ),
      textures(loader),
    ])
  panes.colorSpace = T.SRGBColorSpace
  fabric.probe = panes
  firTex.colorSpace = T.SRGBColorSpace
  needles = new T.MeshLambertMaterial({
    map: firTex,
    alphaTest: 0.37,
    side: T.DoubleSide,
    alphaToCoverage: true,
  })
  for (const tex of [normal, diff, rough]) {
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.anisotropy = 8
  }
  updateRoof(tex.shelter)
  const cover=tex.shelter.image.getContext('2d')
  cover.save()
  cover.scale(4,4)
  cover.translate(50,250)
  deckCover(cover)
  cover.restore()
  const illumination=skyAtlas(tex.shelter)
  const items = furnishings(scene)
  const garden=await gardens(scene)
  const study = studios(scene,tex,evening,model.scene,model.components)
  const campus = model.scene
  scene.add(campus)
  landingSigns(scene)
  scene.background = new T.Color('#c2d7e7')
  scene.fog = new T.FogExp2('#d8e4ef', 0.0057)
  tree.colorSpace = T.SRGBColorSpace
  grain.wrapS = grain.wrapT = T.RepeatWrapping
  grain.anisotropy = 8
  sky(scene, skymap)
  const sunLight = new T.DirectionalLight('#ffe2ba', 2.46)
  sunLight.position.copy(sun).multiplyScalar(92)
  sunLight.castShadow = true
  Object.assign(sunLight.shadow.camera, {
    left: -18,
    right: 18,
    top: 18,
    bottom: -18,
    near: 1,
    far: 176,
  })
  sunLight.shadow.camera.layers.enable(shadeLayer)
  sunLight.shadow.camera.updateProjectionMatrix()
  sunLight.shadow.mapSize.set(2048, 2048)
  sunLight.shadow.normalBias = 0.024
  sunLight.shadow.bias = -0.00014
  sunLight.shadow.radius = 1.8
  scene.add(sunLight, sunLight.target)
  const lamp = new T.DirectionalLight('#deeeff', 0.55)
  lamp.position.set(5, 3, -6)
  scene.add(lamp)

  const courtMap = new T.DataTexture(court, 208, 256, T.RedFormat)
  courtMap.needsUpdate = true
  const shelterMap = await illumination
  const { design, farDesign, glass, mat, extSnow } = finishes({
    courtMap,
    artMap: tex.art,
    meadowMap: tex.turf,
    campusSkySpace: await skyline,
    clearSky: skymap,
    eveningSky: tex.sunset,
    bounceMap: tex.bounce,
    daylightMap: tex.daylight,
    cladding: tex.clad,
    reliefMap: tex.relief,
    schoolMap: tex.school,
    sportsMap: tex.track,
    shelterMap,
    iceMap: tex.ice,
    driftMap: tex.drifts,
    grainTex: grain,
    snowTex: diff,
    snowSlope: normal,
    ambientMap: occlusion,
  })
  // These ground sheets cut holes over the sunken halls in their colour
  // shader. The window depth override would otherwise seal those openings.
  mat.userData.groundSheet = extSnow.userData.groundSheet = true
  const hemi = new T.HemisphereLight()
  scene.add(hemi)
  let mode = -1
  function lighting(isDusk) {
    if (isDusk === mode) return
    mode = isDusk
    evening.value = mode ? 1 : 0
    scene.background = mode ? tex.sunset : skymap
    scene.backgroundIntensity = mode ? 0.94 : 1
    scene.backgroundRotation.y = mode ? 2.14 : 0.26
    scene.environment = scene.background
    scene.environmentIntensity = mode ? .28 : .205
    scene.fog.color.set(mode ? '#c1b7bb' : '#d4e1e5')
    sun.set(1,mode?.46:.86,mode?.39:-.52).normalize()
    sunLight.position.copy(sun).multiplyScalar(92).add(target)
    sunLight.shadow.needsUpdate=true
    sunLight.color.set(mode ? '#ffaa60' : '#ffd9a8')
    sunLight.intensity = mode ? 3.35 : 3.45
    hemi.color.set(mode ? '#8ca6dc' : '#b4d4ff')
    hemi.groundColor.set(mode ? '#cbbdae' : '#dfd4c4')
    hemi.intensity = mode ? 0.72 : 0.88
    lamp.color.set(mode ? '#b4cbff' : '#d6ebff')
    lamp.intensity = mode ? 0.14 : 0.22
    mat.needsUpdate = true
  }
  // Lines share the field's shader but get a small depth bias. Applying
  // the same offset to the track under the paint would cancel the bias.
  function painted(surface) {
    const m = surface.clone()
    m.onBeforeCompile = surface.onBeforeCompile
    m.customProgramCacheKey = surface.customProgramCacheKey
    m.polygonOffset = true
    m.polygonOffsetFactor = -1
    m.polygonOffsetUnits = -2
    return m
  }
  const stripes = painted(design), markings = painted(mat)
  const chunks = []
  campus.traverse((o) => {
    if (!o.isMesh) return
    if ((o.name.startsWith('Campus') && o.name !== 'CampusArt') || o.name.startsWith('Glass')) {
      o.castShadow = true
      o.material = o.name.startsWith('Glass') ? glass : design
      if (o.material === design) {
        if (o.userData.paintLine) o.material = stripes
        if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals()
        o.receiveShadow = true
      }
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere()
      chunks.push(o)
    } else if(o.name.startsWith('StadiumPaint')){
      o.material=/^StadiumPaint[578]$/.test(o.name) ? markings : mat
    } else if (['Turf', 'Apron', 'Track', 'Lanes', 'Lawn', 'PitchLines'].includes(o.name)) {
      o.geometry.computeVertexNormals()
      const kind = { Apron: 1, Turf: 2, Lawn: 3, Track: 4, Lanes: 5, PitchLines: 5 }[o.name]
      o.geometry.setAttribute(
        'sport',
        new T.Uint8BufferAttribute(
          new Uint8Array(o.geometry.attributes.position.count).fill(kind),
          1,
        ),
      )
      o.material = kind === 5 ? markings : mat
      o.receiveShadow = true
    } else if (o.name === 'Field_Stand' || o.name === 'Goals') o.castShadow = true
  })
  const ext = floodplain(scene,extSnow)
  const site=group(scene)
  teachingDetails(site,grain,evening)
  roofPlant(site,grain,evening)
  neighbourhood(site,grain,evening)
  entrances(site,grain,evening)
  southGround(site,grain,evening)
  groves(site)
  const updateSite=siteVisibility(site,shadeLayer)
  vegetation(scene, tree, campus.userData.trees)
  const { chimes, glows, wraps, updateGifts, festive } = holiday(scene)
  const barricades = group(scene)
  // Packed snow, slightly uneven seams, a rolled cap and banks of loose snow at the base.
  const packedSnow = matte('#e3ecf9', {
    map: diff,
    normalMap: normal,
    normalScale: new T.Vector2(0.47, 0.47),
    roughness: 0.88,
  })
  const snowCap = matte('#f4f9ff', {
    map: grain,
    normalMap: tex.ice,
    normalScale: new T.Vector2(0.39, 0.39),
    roughness: 0.92,
  })
  for (const [x, z, h] of forts) {
    const wall = group(barricades, x, surface(x, z), z)
    wall.rotation.y = x * 0.7
    for (let l = 0; l < 4; l++) {
      const n = 9,
        rad = 1.122 - l * 0.041
      for (let i = 0; i < n; i++) {
        const theta = ((i + l * 0.5) * tau) / n,
          y = ((l + 0.5) * h) / 4
        const brick = block(
          wall,
          packedSnow,
          rad * sin(theta),
          y - 0.069,
          rad * cos(theta),
          rad * 0.852,
          h / 4 + 0.017,
          0.59,
          0.063,
        )
        brick.rotation.set(0.043 * sin(i * 12), theta, 0.041 * sin(9 * l + i), 'YXZ')
      }
    }
    for (let i = 0; i < 12; i++) {
      const a = (tau * i) / 12
      ellip(
        wall,
        snowCap,
        1.19 * sin(a),
        -0.055,
        1.19 * cos(a),
        0.54,
        0.19 + 0.15 * sin(i * 2.4) ** 2,
        0.52,
      )
    }
    ellip(wall, snowCap, 0, h - 0.108, 0, 1.369, 0.166, 1.36)
    for (let k = 0; k < 10; k++) {
      const a = k * 0.628
      ellip(
        wall,
        snowCap,
        1.08 * sin(a),
        h - 0.062,
        1.08 * cos(a),
        0.335,
        0.076 + 0.109 * rnd(),
        0.353,
      )
    }
    make(wall, new T.CylinderGeometry(1.18, 1.21, 0.12, 32), packedSnow, 0, h - 0.131)
  }
  wraps.push(...localBatch(barricades,22))
  await horizon(scene,grain,evening)
  const shade = canvas(128, 128, (c) => {
    const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    grad.addColorStop(0, '#102536d0')
    grad.addColorStop(0.42, '#1d324f98')
    grad.addColorStop(0.68, '#3349704a')
    grad.addColorStop(1, '#33497000')
    c.fillStyle = grad
    c.fillRect(0, 0, 128, 128)
  })
  const ao = new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false })
  const contacts = group(scene)
  for (const [x, z, h] of [...firs, ...parcels, ...forts]) {
    const w = h > 4 ? h * 0.79 : h * 2.4
    const pad = make(
      contacts,
      new T.PlaneGeometry(w, w),
      ao,
      x,
      surface(x, z) + (surface(x, z) < -0.09 ? 0.084 : 0.035),
      z,
    )
    pad.rotation.x = -PI / 2
  }
  batch(contacts, false)
  const flakes = snowfall(scene, tex.shelter)
  const point = group(scene)
  const edge = ring(point, glow('#ffbd25'), 0, 0.07, 0, 5, 0.07)
  const disk = make(
    point,
    new T.CircleGeometry(5, 96),
    new T.MeshBasicMaterial({
      color: '#ffbd25',
      opacity: 0.23,
      transparent: true,
      depthWrite: false,
    }),
  )
  disk.rotation.x = -PI / 2
  const flag = make(point, new T.OctahedronGeometry(0.41), glow('#ffffaf'), 0, 3.6)

  const holidayTrees = scene.children.filter(
    (o) => o.isGroup && o.children.some((m) => m.material === needles),
  )
  for (let i = 0; i < holidayTrees.length; i++) holidayTrees[i].userData.site = firs[i]
  const target = sunLight.target.position
  const shadowX=vec(), shadowY=vec()
  const texel=36/sunLight.shadow.mapSize.x
  // Cull architecture in the light's frustum. This camera must remain
  // independent of the last rendered matrix when a shadow update is skipped.
  const casterCamera = sunLight.shadow.camera.clone()
  const casterVolume = new T.Frustum()
  function followSun(p) {
    // Stabilise the projection on a fixed light-space texel grid. A small
    // step through a doorway cannot shift the shadow map by five metres.
    shadowX.set(sun.z,0,-sun.x).normalize()
    shadowY.crossVectors(sun,shadowX)
    target.copy(sun).multiplyScalar(Math.round(sun.dot(p)/texel)*texel)
    target.addScaledVector(shadowX,Math.round(p.dot(shadowX)/texel)*texel)
    target.addScaledVector(shadowY,Math.round(p.dot(shadowY)/texel)*texel)
    sunLight.position.copy(sun).multiplyScalar(92).add(target)
    casterCamera.position.copy(sunLight.position)
    casterCamera.lookAt(target)
    casterCamera.updateMatrixWorld()
    casterVolume.setFromProjectionMatrix(
      projection.multiplyMatrices(casterCamera.projectionMatrix, casterCamera.matrixWorldInverse),
    )
  }
  const surfaces = [...ext, ...wraps]
  campus.traverse((o) => {
    if (o.isMesh && o.name !== 'CampusDining' && [mat, markings, design, glass].includes(o.material)) {
      o.geometry.computeBoundingBox()
      surfaces.push(o)
    }
  })
  // A shadow can enter through a window even if the casting mesh is
  // outside the eye frustum. Keep the full caster set for the sun pass.
  // Main slabs and bays do not animate. Cache bounds in world space.
  campus.updateWorldMatrix(true,true)
  for(const m of chunks){
    if(!m.geometry.boundingBox)m.geometry.computeBoundingBox()
    m.userData.eyeBounds=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)
  }
  const stream = new Blob([envelopeData]).stream().pipeThrough(new DecompressionStream('gzip'))
  const finishEnvelopes = envelopes(campus,chunks,readProfiles(await new Response(stream).arrayBuffer()),farDesign)
  const decks=deckVisibility(ops),wells=wellView()
  const viewVolume = new T.Frustum()
  const projection = new T.Matrix4()
  // Keep nearby instanced chairs and desks casting even with the player
  // looking away. The room's normal floor and distance rules still apply.
  const furnitureVolume = {
    intersectsSphere(s) {
      return viewVolume.intersectsSphere(s) ||
        (s.center.distanceToSquared(target) < (12 + s.radius)**2 && casterVolume.intersectsSphere(s))
    },
  }
  const pitchTarget=vec(5.5,5,0)
  function update(t, g, cam, size, home = false) {
    waterClock.value = t
    items(cam.position)
    barricades.userData.update(cam.position)
    updateGifts(cam.position)
    festive.visible=barricades.visible=!inReveal(g)
    lighting(g.dusk ?? true)
    scene.fog.density = inReveal(g) && g.firTime>=overlook ? .00036 : mode ? .0025 : .00183
    followSun(inReveal(g) ? pitchTarget : cam.position)
    point.position.set(
      g.area.x,
      inPool(g.area.x, g.area.z) && g.area.y > -1 && g.area.y < 0 ? waterY + 0.08 : g.area.y + 0.09,
      g.area.z,
    )
    for (const o of holidayTrees) {
      const [x, z] = o.userData.site
      o.visible = !inReveal(g) && (x - cam.position.x) ** 2 + (z - cam.position.z) ** 2 < 145 ** 2
    }
    point.visible = !home && !!g.rule && !inReveal(g)
    flag.rotation.y = t * 2
    flag.position.y = 3 + 0.23 * sin(t * 2.2)
    for (const obj of [disk, flag, edge])
      obj.material.color.set(g.teams[g.control]?.color || '#ffbf26')
    viewVolume.setFromProjectionMatrix(
      projection.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
    )
    garden(cam.position,viewVolume)
    const hidden=decks.setEye(cam.position,viewVolume)?decks.hiddenStatic:null
    updateSite(cam.position,viewVolume,casterVolume,hidden)
    wells.update(cam.position,viewVolume,hidden)
    study(cam.position,furnitureVolume,hidden)
    const inTower =
      cam.position.y > 5 &&
      cam.position.y < 24.6 &&
      cam.position.x > 155 &&
      cam.position.x < 229 &&
      cam.position.z > 14 &&
      Math.abs(Math.hypot(cam.position.x - 207.784, cam.position.z - 7.63) - 48) < 5.3
    for (const m of chunks) {
      const bay = m.userData.bay
      if (bay) {
        const d = bay.box.distanceToPoint(cam.position)
        const h = Math.max(0, bay.box.min.y - cam.position.y, cam.position.y - bay.box.max.y)
        // The sphere of a wide, flat storey also overlaps the floors above
        // and below. Use the actual translated box, including for trim.
        const nearby =
          d < (bay.linen ? 14 : bay.trim ? 37 : bay.limit) &&
          (!bay.underground || wells.visible(bay.box)) &&
          (bay.limit > 60 || bay.details || h < (bay.limit < 30 ? 2.35 : 8.5)) &&
          !(inTower && bay.repeated && bay.limit <= 56 && h > 2.4)
        const box=m.userData.eyeBounds
        m.castShadow =
          m.material !== glass &&
          !bay.trim && !bay.linen && !bay.smallParts && !bay.underground &&
          casterVolume.intersectsBox(box)
        const far = !nearby && (d < 164 || inReveal(g)) && bay.hasEnvelope
        const inView = (nearby || far) && viewVolume.intersectsBox(box) && !(hidden && hidden(box))
        if (bay.hasEnvelope) bay.showEnvelope = far && inView
        const seen = nearby && inView
        m.visible=seen||m.castShadow
        m.layers.set(seen?0:shadeLayer)
        if (seen && m.material !== glass) m.renderOrder = m.material === stripes ? 1 : -1
        continue
      }
      const b = m.geometry.boundingSphere
      const dist = b.center.distanceTo(cam.position) - b.radius
      const local = m.name.includes('Wing')
      m.visible = (inReveal(g) && !local) || dist < (local ? 75 : m.name === 'CampusDining' ? 82 : 425)
      const box=m.userData.eyeBounds
      m.castShadow = m.material !== glass && m.name !== 'CampusDining' && casterVolume.intersectsBox(box)
      const seen=m.visible&&viewVolume.intersectsBox(box)&&!(hidden&&hidden(box))
      m.visible=seen||m.castShadow
      m.layers.set(seen?0:shadeLayer)
    }
    finishEnvelopes()
    flakes.t.value = glows.t.value = t
    flakes.s.value = size
    glows.s.value = size * (mode ? 0.79 : 0.43)
    chimes.forEach((m, i) => {
      const b = g.bells[i]
      m.visible =
        !home && b.wait <= 0 && Math.hypot(cam.position.x - b.x, cam.position.z - b.z) < 59
      m.rotation.y = t * 2 + i
      m.position.y = b.y + 0.83 + 0.115 * sin(t * 3 + i)
    })
  }
  return { update, surfaces, turf:mat, shelterMap, prepareWindow: study, sunDir: sun, sunLight, garlands: garlandLight(glowPoints,glowSizes) }
}
