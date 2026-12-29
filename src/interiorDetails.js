import { sharpenSigns } from '../map/residence/transoms.js'
import { aisleLights } from '../map/teaching/aisleSteps.js'
import * as T from 'three'
import { lights } from '../map/teaching/lights.js'
import fieldSigns from '../map/sports/prints.bin'
import fieldPrints from '../map/sports/prints.webp'
import campusSigns from '../map/grounds/signs.bin'
import campusPrints from '../map/grounds/signs.webp'
import labels from '../map/residence/labels.bin'
import url from '../map/residence/labels.webp'

// Decals retain the UVs and orientation of the photographed faces. The two
// transom signs are redrawn at reading resolution from the source stills.
export function labelsAndLighting(scene, kit) {
  const tex = new T.TextureLoader().load(url,map=>sharpenSigns(map,buffer.array))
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
  for (const [plaques,graphics] of [[campusSigns,campusPrints],[fieldSigns,fieldPrints]]) {
  const plates = new T.InterleavedBuffer(new Float32Array(plaques.slice().buffer), 5)
  const plateGeo = new T.BufferGeometry()
  plateGeo.setAttribute('position', new T.InterleavedBufferAttribute(plates,3,0))
  plateGeo.setAttribute('uv', new T.InterleavedBufferAttribute(plates,2,3))
  const atlas = new T.TextureLoader().load(graphics)
  atlas.colorSpace = T.SRGBColorSpace
  atlas.anisotropy = 4
  const notices = new T.Mesh(plateGeo, new T.MeshBasicMaterial({
    map: atlas, alphaTest: .45, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  }))
  notices.material.side = T.DoubleSide
  scene.add(notices)
  }
  const lower = new T.Group()
  const overhead = kit(lower)
  for (const [x, y, z] of lights) {
    overhead.origin(x, y, z)
    overhead.part(overhead.unit, '#3a4a53', 0, -0.056, 0, 2.23, 0.11, 0.219)
    overhead.part(overhead.unit, '#fff6e5', 0, -0.131, 0, 2.12, 0.056, 0.148, 0, 0, 0, overhead.lit)
  }
  overhead.finish()
  scene.add(lower)
  const room = new T.Group()
  scene.add(room)
  const { origin, part, tube, unit, finish, lit, satin } = kit(room)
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
      bulbs.push(1.32, 0.959, 0.596)
    }
  // Warm pin lights on the outer end of each real pair of half steps.
  for(const {x,y,z}of aisleLights){
    origin(x,y,z)
    part(unit,'#56493a',0,0,0,.09,.074,.186)
    part(unit,'#ffdf9c',-.048,0,0,.013,.052,.146,0,0,0,lit)
    rims.push(x-.056,y,z)
    bulbs.push(.955,.542,.246)
  }
  for(let i=0;i<36;i++){
    origin(31.86+i*.209,5.574,-110.317)
    part(unit,'#90623e',0,0,0,.059,.088,11.99)
  }
  for(let i=0;i<7;i++){
    const z=-110.32+(i-3)*2.47
    origin(59.12,5.268,z)
    part(tube,'#fff2ce',0,0,0,.107,.09,.107,0,0,0,lit)
    rims.push(59.12,5.214,z)
    bulbs.push(1,.734,.431)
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
        size: 3.42,
        transparent: true,
        opacity: 0.79,
        depthWrite: false,
        blending: T.AdditiveBlending,
        map: new T.CanvasTexture(glow),
      }),
    ),
  )
  return (p) => {
    lower.visible = p.y < 0.65
    signs.visible = p.y < 6
    room.visible = p.x > 20 && p.x < 68 && p.z > -123 && p.z < -97 && p.y < 5.6
  }
}
