import * as T from 'three'
import { lights } from '../map/teaching/lights.js'
import { patches } from '../.cache/patches.js'
import labels from '../map/residence/labels.bin'
import url from '../map/residence/labels.webp'

// Decals retain the UVs and orientation of the photographed faces. The two
// transom signs are redrawn at reading resolution from the source stills.
export function labelsAndLighting(scene, kit) {
  const tex = new T.TextureLoader().load(url)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 8
  const g = new T.BufferGeometry()
  const buffer = new T.InterleavedBuffer(new Float32Array(labels.slice().buffer), 5)
  g.setAttribute('position', new T.InterleavedBufferAttribute(buffer, 3, 0))
  g.setAttribute('uv', new T.InterleavedBufferAttribute(buffer, 2, 3))
  const signs = new T.Mesh(
    g,
    new T.MeshBasicMaterial({
      map: tex,
      alphaTest: 0.42,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  )
  scene.add(signs)
  const lower = new T.Group()
  const overhead = kit(lower)
  for (const [x, y, z] of lights) {
    overhead.origin(x, y, z)
    overhead.part(overhead.unit, '#3a4a53', 0, -0.056, 0, 2.23, 0.11, 0.219)
    overhead.part(overhead.unit, '#fff6e5', 0, -0.131, 0, 2.12, 0.056, 0.148, 0, 0, 0, overhead.lit)
  }
  overhead.finish()
  scene.add(lower)
  const rail = new T.Group(),
    metal = kit(rail)
  // Retain the head rail, jamb and recessed sill at the open sliding panels.
  for (const patch of patches)
    if (patch.file.endsWith('/shared-terraces.json')) {
      for (const { min, max } of patch.ops) {
        const [x, y, z] = min,
          [X, Y, Z] = max
        metal.origin((x + X) / 2, y, (z + Z) / 2)
        for (const side of [-1, 1]) {
          metal.part(
            metal.unit,
            '#334954',
            side * (X - x) * 0.5,
            (Y - y) * 0.5,
            0,
            0.047,
            Y - y,
            0.097,
            0,
            0,
            0,
            metal.satin,
          )
        }
        metal.part(
          metal.unit,
          '#2b404e',
          0,
          Y - y - 0.006,
          0,
          X - x + 0.05,
          0.081,
          0.117,
          0,
          0,
          0,
          metal.satin,
        )
        metal.part(metal.unit, '#829299', 0, 0.015, 0, X - x, 0.028, 0.102, 0, 0, 0, metal.satin)
        metal.part(
          metal.unit,
          '#374a52',
          0.5 * (X - x) - 0.048,
          1.03,
          0,
          0.038,
          0.39,
          0.125,
          0,
          0,
          0,
          metal.satin,
        )
      }
    }
  metal.finish()
  scene.add(rail)
  const room = new T.Group()
  scene.add(room)
  const { origin, part, tube, finish, lit, satin } = kit(room)
  // Warm recessed fittings on the acoustic ceiling. Keep the rig in a
  // separate batch so it costs nothing when outside the theatre.
  const rims = [],
    bulbs = []
  for (let j = 0; j < 9; j++)
    for (let k = -3; k <= 3; k++) {
      if (j < 3 && Math.abs(k) > 2) continue
      const x = 33.42 + 2.92 * j,
        z = -110.32 + k * 2.47,
        y = j < 3 ? 5.43 : 5.193
      origin(x, y, z)
      part(tube, '#443831', 0, 0, 0, 0.135, 0.13, 0.135, 0, 0, 0, satin)
      part(tube, '#fff6d9', 0, -0.071, 0, 0.108, 0.022, 0.108, 0, 0, 0, lit)
      rims.push(x, y - 0.09, z)
      bulbs.push(1, 0.827, 0.59)
    }
  finish()
  const glow = document.createElement('canvas')
  glow.width = glow.height = 128
  const ctx = glow.getContext('2d'),
    bloom = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [r, a] of [
    [0, 1],
    [0.12, 0.84],
    [0.22, 0.42],
    [0.41, 0.14],
    [0.74, 0.036],
    [1, 0],
  ])
    bloom.addColorStop(r, 'rgba(255,255,255,' + a + ')')
  ctx.fillStyle = bloom
  ctx.fillRect(0, 0, 128, 128)
  const halo = new T.BufferGeometry()
  halo.setAttribute('position', new T.Float32BufferAttribute(rims, 3))
  halo.setAttribute('color', new T.Float32BufferAttribute(bulbs, 3))
  room.add(
    new T.Points(
      halo,
      new T.PointsMaterial({
        vertexColors: true,
        size: 2.65,
        transparent: true,
        opacity: 0.79,
        depthWrite: false,
        blending: T.AdditiveBlending,
        map: new T.CanvasTexture(glow),
      }),
    ),
  )
  return (p) => {
    rail.visible = p.y > -1 && p.y < 21 && p.z < 3
    lower.visible = p.y < 0.65
    signs.visible = p.y < 6
    room.visible = p.x > 20 && p.x < 68 && p.z > -123 && p.z < -97 && p.y < 5.6
  }
}
