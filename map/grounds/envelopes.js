import * as T from 'three'

// The index is relative to the surviving triangles, AFTER retiring obsolete
// linings. A later carve creates new geometry: it must never inherit an index
// into the previous uncut surface.
const packet = new WeakMap()
export function registerEnvelope(geometry, name, id) {
  if (name) packet.set(geometry, name + ':' + id)
}

export function readProfiles(buffer) {
  const data = new DataView(buffer)
  if (data.getUint32(0) !== 0x564f4c31) throw Error('Bad envelope table')
  const records = new Map()
  let p = 4
  while (p < buffer.byteLength) {
    const len = data.getUint8(p++)
    const name = String.fromCharCode(...new Uint8Array(buffer,p,len))
    p += len
    const key = name + ':' + data.getUint16(p,true)
    const count = data.getUint32(p+2,true)
    p += 6
    const mask = new Uint8Array(buffer,p,Math.ceil(count/8))
    if (!len || !count || records.has(key)) throw Error('Bad envelope record: ' + key)
    records.set(key,{count,mask})
    p += mask.length
  }
  return records
}

function shell(full, record) {
  const {count,mask} = record
  if (full.index || full.attributes.position.count !== count*3) throw Error('Envelope base changed: ' + packet.get(full))
  let size = 0
  for (let i=0; i<count; i++) if (mask[i>>3] & 1<<(i&7)) size+=3
  const indices = count*3 <= 65535 ? new Uint16Array(size) : new Uint32Array(size)
  let n = 0
  for (let i=0; i<count; i++) {
    if (!(mask[i>>3] & 1<<(i&7))) continue
    indices[n++] = 3*i
    indices[n++] = 3*i+1
    indices[n++] = 3*i+2
  }
  const g = new T.BufferGeometry()
  for (const [key,a] of Object.entries(full.attributes)) g.setAttribute(key,a)
  g.setIndex(new T.BufferAttribute(indices,1))
  g.boundingBox = full.boundingBox
  g.boundingSphere = full.boundingSphere
  return g
}

// Distant walls are an indexed view of actual surveyed faces. Never add
// the proxy to the impact set, shadow pass or glass pass. Storeys sharing
// a packet use one draw, even if different floors are in and out of range.
export function envelopes(root,chunks,profiles,farMaterial) {
  const groups = new Map()
  for (const m of chunks) {
    const full = m.geometry
    const record = profiles.get(packet.get(full))
    if (!record || m.material.transparent) continue
    if (!groups.has(full)) groups.set(full, {g:shell(full,record), members:[], last:-1})
    const batch = groups.get(full)
    if (batch.members.length>=31) throw Error('Too many storeys in one survey')
    m.userData.bay.hasEnvelope = true
    batch.members.push(m)
  }
  const draws = [...groups.values()]
  for (const group of draws) {
    const {members,g} = group, first = members[0]
    const repeated = members.length>1
    const mat = farMaterial || first.material
    const obj = repeated ? new T.InstancedMesh(g,mat,members.length) : new T.Mesh(g,mat)
    obj.name = 'DistantEnvelope'
    obj.frustumCulled = false // cull each translated box before batching
    obj.matrixAutoUpdate = obj.visible = false
    if (!repeated) obj.matrix.copy(first.matrix)
    obj.receiveShadow = first.receiveShadow
    root.add(obj)
    group.obj = obj
  }
  return function finish() {
    for (const group of draws) {
      const {obj,members} = group
      let bits=0
      for(let i=0;i<members.length;i++) if (members[i].userData.bay.showEnvelope) bits|=1<<i
      if (group.last === bits) continue
      group.last = bits
      obj.visible = !!bits
      if (!bits || members.length===1) continue
      obj.count = 0
      for (let i=0; i<members.length; i++)
        if (bits & 1<<i) obj.setMatrixAt(obj.count++,members[i].matrix)
      obj.instanceMatrix.needsUpdate = true
    }
  }
}
