import * as T from 'three'
import { infill } from '../teaching/infill.js'
import fabric from '../teaching/fabric.bin'
import diningEntrances from '../dining/entrances.bin'
import { shifted } from '../sports/superseded.js'
import lower from '../teaching/lower.bin'
import leaves from '../teaching/leaves.bin'
import equipment from '../teaching/fixtures.bin'
import hall from '../teaching/auditorium.bin'
import { auditorium } from '../teaching/superseded.js'
import gym from '../sports/indoor.bin'
import courts from '../sports/courts.bin'
import boardwalk from '../grounds/boardwalk.bin'
import finishes from '../grounds/finishes.bin'
import landscape from '../grounds/grounds.bin'
import fixtures from '../teaching/teaching.bin'
import entry from '../teaching/entrance.bin'
import rooms from './rooms.bin'
import { replaced } from './superseded.js'

// Only discard triangles positively matched to the previous dormitory export.
// Meshes shared with roads or the sports grounds retain their other faces.
function retire(mesh, lists) {
  const length = mesh.geometry.attributes.position.count / 3
  const bits = lists.map((value) => atob(value))
  const g = mesh.geometry
  if (bits.some((b) => b.length !== Math.ceil(length / 8)))
    throw Error('Invalid mask for ' + mesh.name)
  const kept = []
  for (let n = 0; n < length; n++)
    if (!bits.some((b) => b.charCodeAt(n >> 3) & (1 << (n & 7)))) kept.push(n)
  if (!kept.length) {
    mesh.removeFromParent()
    return
  }
  for (const [key, a] of Object.entries(g.attributes)) {
    const stride = 3 * a.itemSize
    const result = new a.array.constructor(kept.length * stride)
    for (let n = 0; n < kept.length; n++) {
      const p = kept[n] * stride
      result.set(a.array.subarray(p, p + stride), n * stride)
    }
    g.setAttribute(key, new T.BufferAttribute(result, a.itemSize, a.normalized))
  }
  g.computeBoundingBox()
}
// Each bay has a local millimetre origin, flat triangles, surface colours,
// finish IDs and three independent baked visibility samples per triangle.
// Repeated storeys share GPU buffers. The stair and roof end pieces are unique.
export async function residence(root) {
  const original = [
    ...shifted,
    ...infill,
    ...auditorium,
    ...Object.entries(replaced).map(([name, [size, mask]]) => [name, size, mask]),
  ]
  const retired = new Map()
  root.traverse((m) => {
    if (!m.isMesh) return
    for (const [key, count, mask] of original)
      if (m.name === key && m.geometry.attributes.position.count === 3 * count) {
        if (!retired.has(m)) retired.set(m, [])
        retired.get(m).push(mask)
      }
  })
  if ([...retired.values()].flat().length !== original.length)
    throw Error('Incomplete restoration base')
  for (const [mesh, lists] of retired) retire(mesh, lists)
  await Promise.all(
    [
      rooms,
      hall,
      equipment,
      lower,
      gym,
      courts,
      boardwalk,
      landscape,
      fixtures,
      entry,
      finishes,
      diningEntrances,
      fabric,
    ].map((bytes) => unpack(root, bytes)),
  )
}
export function openedDoors(root) {
  return unpack(root, leaves)
}
async function unpack(root, bytes) {
  const source = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  const b = await new Response(source).arrayBuffer(),
    data = new DataView(b)
  let ptr = 0
  const byte = () => data.getUint8(ptr++)
  const uint = () => {
    ptr += 4
    return data.getUint32(ptr - 4, true)
  }
  const real = () => {
    ptr += 4
    return data.getFloat32(ptr - 4, true)
  }
  const size = uint()
  for (let i = 0; i < size; i++) {
    const count = uint(),
      center = [real(), real(), real()],
      flags = byte()
    const floors = Array.from({ length: byte() }, real)
    const geometry = new T.BufferGeometry()
    const position = new Float32Array(count * 9),
      color = new Uint8Array(count * 9),
      surface = new Uint8Array(count * 12)
    for (let n = 0; n < position.length; n++) {
      position[n] = center[n % 3] + data.getInt16(ptr, true) * (flags & 16 ? 0.005 : 0.001)
      ptr += 2
    }
    for (let n = 0; n < count; n++) {
      const r = byte(),
        g = byte(),
        b = byte(),
        finish = byte()
      if (finish === 35) for (let k = 9 * n + 1; k < 9 * n + 9; k += 3) position[k] -= 0.16
      for (let j = n * 3; j < n * 3 + 3; j++) {
        color[j * 3] = r
        color[j * 3 + 1] = g
        color[j * 3 + 2] = b
        surface[j * 4] = finish
        surface[j * 4 + 1] = flags & 4 ? 0 : 231
        surface[j * 4 + 2] = byte()
        surface[j * 4 + 3] = flags & 8 ? 126 : 127
      }
    }
    geometry.setAttribute('position', new T.BufferAttribute(position, 3))
    geometry.setAttribute('color', new T.BufferAttribute(color, 3, true))
    geometry.setAttribute('_finish', new T.BufferAttribute(surface, 4, true))
    geometry.computeBoundingBox()
    geometry.computeVertexNormals()
    for (const lift of floors) {
      const mesh = new T.Mesh(geometry)
      mesh.name = flags & 1 ? 'GlassResidence' : flags & 8 ? 'CampusDetails' : 'CampusResidence'
      mesh.position.y = lift
      mesh.userData.paintLine = bytes === gym && !!(flags & 64)
      const limit = flags & 32 ? 108 : flags & 2 ? 22 : flags & 4 ? 56 : 260
      mesh.userData.bay = {
        limit,
        trim: bytes === finishes && limit === 56,
        repeated: bytes === rooms && floors.length > 1,
        underground: !!(flags & 32),
        details: !!(flags & 8),
        box: geometry.boundingBox.clone().translate(mesh.position),
      }
      root.add(mesh)
    }
  }
}
