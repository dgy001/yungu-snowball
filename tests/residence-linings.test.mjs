import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { Ray, Vector3 } from 'three'
import { liningMask } from '../map/residence/linings.js'

// Midpoints of the uninterrupted clear spans at 1.51 m in the Blender
// survey, expressed as signed metres along the 54 m arc. Used as a
// reference independent of both the baked interior and exterior packs.
const openings = [
  // L2 · 44 glass spans
  [
    -66.95,-66.4125,-64.575,-61.425,-60.9,-59.0625,-46.5875,-45.775,-44.9625,-43.1125,
    -40.1,-39.5875,-38.1,-37.2875,-36.4875,-34.825,-34.325,-32.5625,-29.6875,-28.8875,
    -28.0875,-26.275,-24.35,-23.8375,-21.0375,-19.2125,-18.4125,-17.6125,-15.8,-13.85,
    -13.3375,-10.7875,-9.975,-9.175,-7.5,-6.9875,-5.2,7.2125,8.0125,8.8125,
    10.6375,13.675,14.1875,15.975,
  ],
  // L3 · 54 glass spans
  [
    -66.95,-66.4125,-64.7375,-64.2,-61.425,-60.9,-59.2375,-58.7,-45.6875,-44.925,
    -44.1625,-42.7,-41.95,-41.1875,-38.6375,-38.175,-36.675,-36.2,-33.725,-33.2625,
    -31.775,-31.3,-29.8125,-29.3375,-27.9625,-27.2125,-26.475,-24.925,-24.4625,-23.075,
    -22.325,-21.5875,-19.0625,-18.5875,-17.2,-16.45,-15.7125,-13.1625,-12.7,-10.3125,
    -9.5625,-8.8,-6.35,-5.5875,-4.825,7.2125,8.0125,8.8125,10.4875,10.9875,
    13.675,14.1875,15.8125,16.325,
  ],
  // L4 · 48 glass spans
  [
    -66.9375,-64.0625,-63.5875,-61.9125,-60.175,-59.4125,-58.65,-45.725,-44.9875,-44.25,
    -41.7375,-41.275,-39.9125,-39.175,-38.4375,-37.0125,-36.275,-35.55,-32.9375,-31.1625,
    -30.7,-28.15,-26.375,-25.9125,-24.325,-22.65,-21.9125,-21.2,-18.575,-16.9,
    -16.175,-15.45,-13.0625,-12.325,-11.6,-10.0625,-9.6,-7.975,-6.1875,-5.725,
    7.2125,8.0125,8.8125,10.4875,10.9875,13.8375,15.8125,16.325,
  ],
  // L5 · 53 glass spans
  [
    -65.8375,-65.3,-63.625,-63.1,-61.425,-60.9,-59.2375,-58.7,-45.525,-45.025,
    -43.6,-42.825,-42.05,-40.45,-39.9625,-37.525,-36.7625,-36.0,-33.4125,-32.925,
    -31.4,-30.925,-28.5125,-27.7375,-26.9875,-25.5125,-24.75,-23.9875,-21.5125,-20.75,
    -19.9875,-18.4,-17.925,-16.4,-15.9125,-13.4875,-12.7125,-11.95,-10.3625,-9.8625,
    -7.325,-6.825,-5.2875,-4.7875,7.2125,8.0125,8.8125,11.55,12.05,13.675,
    14.1875,15.8125,16.325,
  ],
  // L6 · 52 glass spans
  [
    -67.0875,-66.6,-65.175,-64.4,-63.65,-62.0625,-61.575,-58.9125,-47.5625,-47.05,
    -45.575,-44.775,-43.9875,-42.4625,-41.6625,-40.8875,-38.2125,-37.7125,-35.125,-34.625,
    -33.1875,-32.4,-31.625,-30.0,-29.5,-27.95,-27.4625,-25.0,-24.2125,-23.4375,
    -21.8125,-21.325,-18.75,-18.25,-16.8,-16.0125,-15.2375,-13.6125,-13.1125,-11.55,
    -11.05,-8.55,-7.7625,-6.975,-5.325,-4.825,7.2,7.6625,10.25,13.0125,
    13.4875,15.1125,
  ],
  // L7 · 56 glass spans
  [
    -67.0875,-66.6,-64.0625,-63.5875,-62.0625,-61.575,-59.0625,-58.5875,-45.625,-44.85,
    -44.0875,-42.475,-41.9875,-40.45,-39.9625,-37.425,-36.9375,-35.4125,-34.925,-32.5125,
    -31.7375,-30.9875,-29.4,-28.925,-27.5125,-26.7375,-25.9875,-24.4,-23.925,-21.4125,
    -20.925,-19.4125,-18.925,-17.5125,-16.7375,-15.975,-14.3875,-13.9,-12.375,-11.8875,
    -10.3625,-9.8625,-8.4375,-7.6625,-6.9,-5.2875,-4.7875,7.2125,8.0125,8.8125,
    10.4875,10.9875,13.675,14.1875,15.8125,16.325,
  ],
]

function packets(name) {
  const data = gunzipSync(readFileSync(new URL('../map/residence/' + name + '.bin',import.meta.url)))
  let i=0
  function read(n) {
    const j=i
    i+=n
    return j
  }
  const u32=()=>data.readUInt32LE(read(4)), float=()=>data.readFloatLE(read(4))
  const packets=Array.from({length:u32()},(_,index)=>{
    const count=u32(), center=[float(),float(),float()], flags=data[read(1)]
    const levels=Array.from({length:data[read(1)]},float)
    const offset=read(count*18), colours=read(count*7)
    function vertex(n) {
      const component=k=>center[k]+data.readInt16LE(offset+6*n+2*k)*((flags & 16) ? .005 : .001)
      return new Vector3(component(0),component(1),component(2))
    }
    const finish=n=>data[colours+7*n+3]
    return {count,center,flags,levels,index,vertex,finish}
  })
  assert.equal(i,data.length)
  return packets
}
const rooms=packets('rooms'), bays=packets('bays'), walls=packets('linings')
function slice(packets, height) {
  const faces=[]
  for(const {levels,count,vertex} of packets)for(const h of levels) {
    for(let i=0;i<count;i++){
      const a=vertex(3*i), b=vertex(3*i+1), c=vertex(3*i+2)
      a.y+=h;b.y+=h;c.y+=h
      if(Math.min(a.y,b.y,c.y)<=height&&Math.max(a.y,b.y,c.y)>=height)faces.push([a,b,c])
    }
  }
  return faces
}
function depth(faces,s,height) {
  const d=new Vector3(Math.sin(s/54),0,Math.cos(s/54))
  const o=new Vector3(207.8,height,7.63).addScaledVector(d,53.2)
  const ray=new Ray(o,d), hit=new Vector3()
  let closest=Infinity
  for (const [a,b,c] of faces)
    if(ray.intersectTriangle(a,b,c,false,hit))closest=Math.min(closest,hit.distanceTo(o))
  return closest
}
test('Every storey retains its own exterior glass, clear apertures and solid sills',()=>{
  assert.equal(walls.length,12)
  assert.deepEqual(openings.map(row=>row.length),[44,54,48,53,52,56])
  for(const [i,spans] of openings.entries()){
    const base=5.16+i*3.36
    const glass=slice((i?bays:rooms).filter(p=>p.flags===1&&(i||p.levels.length===1)),base+1.51)
    // At the two tower returns the structural shell itself forms the sill.
    const exterior=(i?bays:rooms).filter(p=>p.flags===0&&(i||p.levels.length===1))
    const plaster=walls.slice(i*2,i*2+2).concat(exterior)
    const strip=slice(plaster,base+1.51), lower=slice(plaster,base+.93)
    for(const s of spans) {
      const note='L'+(i+2)+' arc '+s
      assert.ok(depth(glass,s,base+1.51)<1.12,'Missing exterior glass '+note)
      assert.ok(depth(strip,s,base+1.51)>1.12,'Blocked pane '+note)
      assert.ok(depth(lower,s,base+.93)<1.12,'Wall missing below sill '+note)
    }
  }
})
test('Retire only the old film and 14 fixtures; 84 complete sconces are based on solid plaster',()=>{
  let skipped=0,lights=0
  for(const {index,count,levels,finish} of rooms){
    const mask=liningMask(index,count,levels.length)
    if(!mask)continue
    for(let n=0;n<count;n++)if(mask[n]) {
      skipped++
      if(finish(n)===11)lights++
    }
  }
  assert.equal(skipped,3490+2941)
  assert.equal(lights,14*188)
  for(let i=0;i<6;i++){
    const storey=walls.slice(2*i,2*i+2), y=5.16+3.36*i+1.94
    const arcs=[]
    for(const p of storey)for(let k=0;k<p.count;k++){
      if(p.finish(k)!==11)continue
      const v=p.vertex(k*3)
      arcs.push(Math.atan2(v.x-207.8,v.z-7.63)*54)
    }
    arcs.sort((a,b)=>a-b)
    assert.equal(arcs.length,14*188)
    const strip=slice(storey,y-.12)
    for(let j=0;j<arcs.length;j+=188){
      const a=arcs[j], b=arcs[j+187]
      assert.ok(b-a<.21)
      for(const s of [a,(a+b)/2,b])assert.ok(depth(strip,s,y-.12)<.99,'Unsupported light '+[i+2,s])
    }
  }
})
