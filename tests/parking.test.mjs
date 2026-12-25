import test from 'node:test'
import assert from 'node:assert/strict'
import {fleet,profiles,northFloor,gymFloor} from '../map/grounds/parkingPlan.js'
import {surface,blocked,canStand,clear,physics} from '../src/motion.js'
import {stack,parkingLevels} from '../src/terrain.js'
import {levelPixel} from '../src/patch.js'
import {walk} from './walk.mjs'
import {trail} from '../src/navigation.js'
import {approaches} from '../map/grounds/starts.js'

test('the two vehicle silhouettes fill their own stalls and stop a torso-height shot',()=>{
  assert.equal(fleet.length,26)
  for(const {x,y,z,model,dir}of fleet){
    const roof=profiles[model].at(-1)[0]
    for(const dx of [-.55,0,.55]){
      assert.ok(blocked(x+dx,y+.84,z+1.53*dir,.05),[x,y,z].join())
      assert.ok(blocked(x+dx,y+roof-.12,z))
      assert.ok(!blocked(x+dx,y+roof+.155,z),model)
      assert.ok(!blocked(x+dx,y+1.32,z+dir*(model==='car'?1.65:2.18)))
    }
    const mapLevel=parkingLevels.get(Math.round(x*4)+200+(Math.round(z*4)+1000)*1200)
    assert.ok(Math.abs(mapLevel-y)<.064)
    assert.equal(levelPixel(stack(x,z),mapLevel),'#b7dde4e3')
    for(const k of [-1,1]){
      const a=x+k*1.61
      if(fleet.some(car=>car.z===z&&Math.abs(a-car.x)<1.67))continue
      const start=surface(a,z,y+.21)
      if(!canStand(a,z,start,.338))continue
      const p={x:a,y:start,z,vy:0,walk:0,hold:0}
      for(let i=0;i<25;i++)physics(p,{x:-k,z:0,sprint:true},1/60,()=>{})
      assert.ok((p.x-x)*k>.864&&Math.abs(p.y-y)<.14,model+' '+x)
    }
  }
})
test('all 36 underground starts stay clear, garage driving lanes carry players and shots both ways',()=>{
  for(const i of [29,30])for(const [x,z,y] of approaches[i]){
    assert.ok(canStand(x,z,y,.338)&&!blocked(x,y+.84,z))
    for(const car of fleet)assert.ok(Math.abs(car.x-x)>1.62||Math.abs(car.z-z)>3.2)
  }
  for(const [h,x,X,z]of [[northFloor,5,23,-153.72],[northFloor,29,48,-153.4],
    [gymFloor,75,112,-60.25],[gymFloor,80,105,-42.02]]){
    const a={x,z,y:surface(x,z,h+.23)},b={x:X,z,y:surface(X,z,h+.23)}
    for(const [p,q]of [[a,b],[b,a]]){
      assert.ok(clear(p,q),JSON.stringify([p,q]))
      assert.equal(trail(p,q)?.at(-1),q)
      for(const speed of [false,true])walk([p,q],speed)
    }
  }
})
