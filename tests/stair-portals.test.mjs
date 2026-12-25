import {test} from 'node:test'
import assert from 'node:assert/strict'
import {canStand,blocked,surface,clear} from '../src/motion.js'
import {levelPixel} from '../src/patch.js'
import {stack} from '../src/terrain.js'
import {walk} from './walk.mjs'
import {trail} from '../src/navigation.js'

// World-space centres surveyed at the inner jamb faces, not route nodes.
// Include the two RF doors with their own stepped profiles.
const surveyed=[
  [23.3154, -98.3375, -4.3, 1.428, 1],
  [8.0055, -118.9674, -4.3, 1.128, 1],
  [5.9637, -123.1713, -4.3, 1.428, 1],
  [36.8726, -102.0322, -4.3, 1.428, 0],
  [35.2707, -101.0643, -4.3, 1.428, 1],
  [48.7146, -97.8882, -4.3, 0.928, 1],
  [48.9698, -100.5877, -4.3, 0.928, 1],
  [47.1172, -99.2413, -4.3, 1.128, 0],
  [36.9049, -118.6402, -4.3, 1.428, 0],
  [76.1181, -73.9348, -5.8, 1.098, 0],
  [74.6115, -70.5377, -5.8, 0.928, 1],
  [76.1142, -71.9348, -5.8, 0.928, 0],
  [71.5587, -94.8437, -4.3, 1.728, 1],
  [126.0322, -29.7377, -5.8, 1.728, 0],
  [126.0273, -27.1877, -5.8, 1.428, 0],
  [127.354, -66.6352, -5.8, 1.428, 1],
  [13.6111, -121.8565, 0.0, 1.728, 0],
  [12.2055, -118.9592, 0.0, 0.928, 1],
  [10.0645, -123.5634, 0.0, 1.728, 1],
  [-8.1178, -158.3988, 0.0, 1.728, 0],
  [58.9512, -90.9682, 0.0, 1.728, 0],
  [35.119, -100.1646, 0.0, 0.928, 1],
  [34.0674, -99.3666, 0.0, 1.128, 0],
  [61.2745, -102.9637, 0.0, 1.7, 0],
  [65.0745, -102.9563, 0.0, 1.7, 0],
  [61.303, -117.6137, 0.0, 1.728, 0],
  [65.103, -117.6063, 0.0, 1.728, 0],
  [81.3681, -22.5245, 0.0, 1.428, 1],
  [83.496, -165.4207, 0.0, 1.128, 1],
  [75.8889, -161.7854, 0.0, 1.428, 0],
  [134.8421, -34.8205, 0.0, 1.728, 0],
  [134.8317, -29.4705, 0.0, 1.428, 0],
  [134.835, -31.1705, 0.0, 1.428, 0],
  [125.3345, -30.889, 0.0, 0.928, 1],
  [118.2845, -30.9027, 0.0, 0.928, 1],
  [134.9061, -67.7205, 0.0, 1.728, 0],
  [134.91, -69.7205, 0.0, 1.728, 0],
  [127.3929, -60.9351, 0.0, 0.928, 1],
  [69.3854, -159.9866, 5.8, 0.805, 0],
  [128.4398, -33.633, 5.8, 1.098, 0],
  [124.8877, -32.5399, 5.8, 1.428, 1],
  [129.3992, -64.1812, 5.8, 0.928, 0],
  [13.6088, -120.6565, 10.1, 1.682, 0],
  [13.6119, -122.245, 10.1, 0.805, 0],
  [12.9166, -124.6578, 10.1, 1.428, 0],
  [69.3854, -159.9866, 10.1, 0.805, 0],
  [125.7008, -64.9884, 10.1, 1.39, 0],
  [14.0077, -120.0957, 14.4, 1.428, 0],
  [57.9959, -203.9703, 14.4, 1.58, 1],
  [59.1725, -204.768, 14.4, 0.928, 0],
  [69.3854, -159.9866, 14.4, 0.805, 0],
  [125.5008, -64.9888, 14.4, 1.39, 0],
  [125.7006, -64.8884, 18.7, 1.098, 0],
  [72.0392, -33.3757, 23.75, 1.428, 0],
  [126.106, -67.6876, 23.75, 1.428, 0],
]
function place([x,z,y,,q],t,s){
  const a=q?t:s,b=q?s:t
  x+=a-.0019446*b
  z+=b+.0019446*a
  return {x,z,y:surface(x,z,y+.22)}
}
test('stair landings use both sides of each real opening at walking and running speed',()=>{
  assert.equal(surveyed.length,55)
  for(const r of surveyed){
    const [,,y,w]=r
    for(const side of [-1,0,1]){
      const t=side*(w/2-.207)
      const a=place(r,t,-.445),b=place(r,t,.445)
      const id=JSON.stringify([r,side])
      assert.ok(clear(a,b)&&clear(b,a),id)
      for(const dir of [[a,b],[b,a]]){
        walk(dir,false)
        walk(dir,true)
        const way=trail(...dir)
        assert.equal(way?.at(-1),dir[1],id)
      }
      for(let j=-8;j<=8;j++){
        const p=place(r,t,j*.05)
        assert.ok(Math.abs(p.y-y)<.26 && canStand(p.x,p.z,p.y,.35),id)
        assert.ok(!blocked(p.x,p.y+.84,p.z,.06),id)
      }
    }
  }
})
test('centre and edges stop snowballs at the post and lintel, never in empty space',()=>{
  for(const r of surveyed){
    const [,,y,w]=r
    for(const side of [-1,1]){
      const post=place(r,side*(w/2+.016),0)
      const inside=place(r,side*(w/2-.026),0)
      assert.ok(blocked(post.x,y+.775,post.z,.014),JSON.stringify([r,post]))
      assert.ok(!blocked(inside.x,y+.775,inside.z,.014),JSON.stringify([r,inside]))
      assert.ok(blocked(inside.x,y+2.18,inside.z),JSON.stringify([r,inside]))
    }
  }
  for(const x of [83.149,83.493,83.842]){
    const y=surface(x,-165.42,.249)
    assert.ok(canStand(x,-165.42,y,.35))
    assert.notEqual(levelPixel(stack(x,-165.42),0),'#b7dde4e3')
  }
})

test('stage return has no hidden lip between adjacent navigation centres',()=>{
  const l={x:35.95,z:-101.5,y:-4.232},r={...l,x:36.62}
  for(const dir of [[l,r],[r,l]])for(const fast of [false,true])walk(dir,fast)
  for(let x=36.06;x<36.36;x+=.007)assert.ok(canStand(x,l.z,l.y,.35))
})
