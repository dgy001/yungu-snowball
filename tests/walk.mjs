import assert from 'node:assert/strict'
import { physics, surface } from '../src/motion.js'
import { trail } from '../src/navigation.js'
import { guidedRoute } from '../map/grounds/roofs.js'

export function walk(pts, sprint) {
  const [a] = pts
  const p = { x: a.x, z: a.z, y: surface(a.x, a.z, a.y + 0.24), hold: 0, walk: 0, vy: 0 }
  assert.ok(Math.abs(p.y - a.y) < 0.23, 'start ' + JSON.stringify(a))
  const step = (sprint ? 11.8 : 6.35) / 60
  for (const q of pts.slice(1)) {
    const limit = Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) / step) + 85
    for (let t = 0; t < limit; t++) {
      const dx = q.x - p.x,
        dz = q.z - p.z,
        d = Math.hypot(dx, dz)
      if (d < 0.038) break
      const scale = Math.max(d, step)
      physics(p, { x: dx / scale, z: dz / scale, sprint }, 1 / 60, () => {})
      assert.ok(p.y > -6.3, 'fell through a floor')
    }
    assert.ok(
      Math.hypot(q.x - p.x, q.z - p.z) < 0.045,
      'blocked at ' + [p.x, p.y, p.z] + ' toward ' + [q.x, q.y, q.z],
    )
  }
  assert.ok(Math.abs(p.y - pts.at(-1).y) < 0.24, 'elevation ' + p.y + ' at ' + [p.x, p.z])
}

export function travel(a,b,sprint) {
 const path=guidedRoute(a,b,trail)
 assert.ok(path?.length,a.name+' to '+b.name)
 const start=path.findIndex(v=>v.air==='rise')
 if (start<0) return walk([a,...path],sprint)
 const pts=[a,...path.slice(0,start)]
 walk(pts,sprint)
 const p={...pts.at(-1),vy:0,walk:0,hold:0}
 for (const q of path.slice(start,start+3)) {
  for (let i=0;i<800;i++){
   const dx=q.x-p.x, dz=q.z-p.z, d=Math.hypot(dx,dz)
   const lift=q.air!=='land'
   if (q.air==='rise'?p.y>=q.y:q.air==='cross'?d<.01:!p.flying) break
   const scale=Math.max(.3,d)
   physics(p,{lift,x:dx/scale,z:dz/scale},1/60,()=>{})
  }
  assert.ok(Math.hypot(q.x-p.x,q.z-p.z)<.05 && (q.air==='land'?Math.abs(p.y-q.y)<.12:p.y>=q.y-.3),q.air+JSON.stringify([q,p.x,p.z,p.y]))
 }
 walk([p,...path.slice(start+3)],sprint)
}
