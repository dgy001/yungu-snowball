import {swingGroundDoors} from '../grounds/groundDoors.js'
import {registerEnvelope} from '../grounds/envelopes.js'
import {northStop} from '../teaching/northMesh.js'
import {towerCoordinates} from './treadSurface.js'
import {aisleCoordinates} from '../teaching/aisleSteps.js'
import {treadCoordinates} from '../teaching/treadFinish.js'
import roofReturn from '../teaching/roofReturn.bin'
import treads from '../teaching/treads.bin'
import forecourt from './forecourt.bin'
import arcade from '../grounds/arcade.bin'
import loungeDoors from './loungeDoors.bin'
import railings from '../grounds/railings.bin'
import bays from './bays.bin'
import linings from './linings.bin'
import {liningMask,recovered} from './linings.js'
import linen from './linen.bin'
import courtyard from './courtyard.bin'
import tunnel from '../sports/tunnel.bin'
import edges from '../grounds/edges.bin'
import { surveyStadium } from '../sports/stadium.js'
import stadium from '../sports/stadium.bin'
import returns from './returns.bin'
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
import courts from '../sports/rain.bin'
import {fitEntry} from '../grounds/bridgeEntry.js'
import { placeBoardwalk,oldApron } from '../grounds/footbridge.js'
import boardwalk from '../grounds/boardwalk.bin'
import finishes from '../grounds/finishes.bin'
import landscape from '../grounds/grounds.bin'
import fixtures from '../teaching/teaching.bin'
import entry from '../teaching/entrance.bin'
import rooms from './rooms.bin'
import { replaced } from './superseded.js'

const envelopeNames = new Map([
  [rooms,'rooms'],[linings,'linings'],[courts,'rain'],[gym,'indoor'],
  [landscape,'grounds'],[edges,'edges'],[finishes,'finishes'],
  [fixtures,'teaching'],[equipment,'fixtures'],
])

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
  await surveyStadium(root)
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
      stadium,
      bays,
      linings,
      loungeDoors,
      arcade,
      forecourt,
      linen,
      courtyard,
      edges,
      railings,
      tunnel,
      rooms,
      returns,
      hall,
      equipment,
      lower,
      // B1/ground transition, seven original treads in five groups. Kept
      // outside the underground-only distance tier for views from above.
      treads,
      roofReturn,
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
    const lining = bytes===rooms ? liningMask(i,count,floors.length) : null
    if(bytes===rooms && floors.length===5 && flags<=1){
      // The legacy shell copied the third storey up to floor seven.
      ptr+=25*count
      continue
    }
    const geometry = new T.BufferGeometry()
    const position = new Float32Array(count * 9),
      color = new Uint8Array(count * 9),
      surface = new Uint8Array(count * 12)
    for (let n = 0; n < position.length; n++) {
      position[n] = center[n % 3] + data.getInt16(ptr, true) * (flags & 16 ? 0.005 : 0.001)
      ptr += 2
    }
    if(bytes===stadium||bytes===rooms)swingGroundDoors(position,i,bytes===stadium)
    let kept=0,hasStair=false
    for (let n = 0; n < count; n++) {
      const r = byte(),
        g = byte(),
        b = byte(),
        finish = byte()
      if((bytes===lower && finish===15 && northStop(position,9*n)) ||
         (bytes===boardwalk && finish===12 && oldApron(position,9*n))){
        ptr+=3
        continue
      }
      if(lining?.[n] || (bytes===rooms && floors.length===6 && recovered.has(r*65536+g*256+b))){
        ptr+=3
        continue
      }
      // Floor repeats mix structural stair runs and room furniture.
      // Keep the flights in the shell tier even when looking through
      // a landing from the next floor. The small-prop tier stays local.
      if(bytes===rooms&&finish===16)hasStair=true
      if(kept!==n)position.copyWithin(kept*9,n*9,n*9+9)
      if (finish === 35) for (let k = 9 * kept + 1; k < 9 * kept + 9; k += 3) position[k] -= 0.16
      for (let j = kept * 3; j < kept * 3 + 3; j++) {
        color[j * 3] = r
        color[j * 3 + 1] = g
        color[j * 3 + 2] = b
        surface[j * 4] = finish
        surface[j * 4 + 1] = flags & 4 ? 0 : 231
        surface[j * 4 + 2] = byte()
        surface[j * 4 + 3] = flags & 8 ? 126 : 127
      }
      kept++
    }
    if(!kept)continue
    if((bytes===landscape&&i===45)||(bytes===finishes&&i===58)||
       (bytes===edges&&(i===35||i===36||i===41)))fitEntry(position,color,true)
    geometry.setAttribute('position', new T.BufferAttribute(position.subarray(0,kept*9), 3))
    geometry.setAttribute('color', new T.BufferAttribute(color.subarray(0,kept*9), 3, true))
    if(hasStair){
      const uv=towerCoordinates(position.subarray(0,kept*9),surface)
      if(uv)geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
    }
    if(bytes===lower||bytes===treads){
      const uv=treadCoordinates(position.subarray(0,kept*9),surface)
      if(uv)geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
    }
    if(bytes===hall){
      const uv=aisleCoordinates(position,surface)
      if(uv)geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
    }
    if(bytes===boardwalk)geometry.setAttribute('uv',new T.BufferAttribute(placeBoardwalk(position.subarray(0,kept*9),surface,color),2))
    geometry.setAttribute('_finish', new T.BufferAttribute(surface.subarray(0,kept*12), 4, true))
    geometry.computeBoundingBox()
    geometry.computeVertexNormals()
    registerEnvelope(geometry,envelopeNames.get(bytes),i)
    for (const lift of floors) {
      const mesh = new T.Mesh(geometry)
      mesh.name = flags & 1 ? 'GlassResidence' : flags & 8 ? 'CampusDetails' : 'CampusResidence'
      mesh.position.y = lift
      if (bytes===treads) mesh.userData.returnedTreads=true
      mesh.userData.paintLine = (bytes === gym || bytes === courts) && !!(flags & 64)
      const limit = (hasStair || bytes === arcade || bytes === forecourt) ? 260 : bytes === courtyard && (flags & 4) ? 31 : flags & 32 ? 108 : flags & 2 ? 22 : flags & 4 ? 56 : 260
      mesh.userData.bay = {
        orchard: bytes===stadium && !!(flags & 64),
        limit,
        trim: bytes === finishes && limit === 56,
        linen: bytes === linen,
        smallParts: (bytes===courtyard && !!(flags&4)) || (bytes===rooms && !!(flags&2)),
        repeated: bytes === linings || (bytes === rooms || bytes === returns || bytes === linen || bytes === courtyard) && floors.length > 1,
        underground: !!(flags & 32),
        details: !!(flags & 8),
        box: geometry.boundingBox.clone().translate(mesh.position),
      }
      root.add(mesh)
    }
  }
}
