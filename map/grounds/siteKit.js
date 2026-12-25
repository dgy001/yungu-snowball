import * as T from 'three'
import {position} from './landmarkPlan.js'
import {seed,beam,stake,cedar} from './gardenCraft.js'

export const navy='#234353',teal='#007976',yellow='#e7ac34',ink='#252c34',white='#f8f3e8',red='#d04d36',grey='#b3c3c8',green='#71904a',orange='#ee7929',blue='#166ba3',snow='#e6eef3'
const {PI,cos,sin}=Math
const tube=new T.CylinderGeometry(1,1,1,24)
const tire=new T.TorusGeometry(.934,.066,7,36)
const fan=new T.TorusGeometry(.867,.133,6,22)
const wood=cedar()
// Offset, orientation, small shadows and painted faces all use the same frame.
export function siteKit(k,s,marks,shade){
  const {part,origin,unit,round,dot,satin}=k
  origin(s.x,s.y,s.z,s.q*PI/2)
  const rng=seed(Math.round(s.x*181+450*s.z+17))
  const box=(c,x,y,z,w,h,d,rz=0,ry=0,rx=0,m)=>part(unit,c,x,y,z,w,h,d,ry,rx,rz,m)
  const pad=(c,x,y,z,w,h,d,rz=0,ry=0,rx=0,m)=>part(round,c,x,y,z,w,h,d,ry,rx,rz,m)
  const rod=(c,a,b,r,m)=>stake(k,c,a,b,r,m)
  const bar=(c,a,b,w,d,m)=>beam(k,c,a,b,w,d,m)
  const cyl=(c,x,y,z,r,h,rx=0,rz=0,m=satin)=>part(tube,c,x,y,z,r,h,r,0,rx,rz,m)
  const hoop=(c,x,y,z,r,ry=0,rx=0,chunky=false)=>part(chunky?fan:tire,c,x,y,z,r,r,r,ry,rx,0,satin)
  const ball=(c,x,y,z,r,h=r,d=r,m)=>part(dot,c,x,y,z,r,h,d,0,0,0,m)
  function print(key,x,y,z,w,h,q=0,roll=0,pitch=0,fold=0){
    marks.face(key,...position(s,x,y,z),w,h,q-s.q*PI/2,roll,pitch,fold)
  }
  function contact(w,d,u=0,v=0,dy=.022){
    shade.push([...position(s,u,dy,v),w,d,s.q*PI/2])
  }
  function castors(w,d,r=.072){
    for(const a of [-1,1])for(const b of [-1,1]){
      const x=w*.5*a,z=d*.5*b
      cyl(ink,x,r,z,r,r*.54,PI/2)
      cyl(grey,x,r,z,r*.41,r*.63,PI/2)
      box('#77878c',x,r*1.71,z,.043,r*1.22,.043)
    }
  }
  function plank(c,x,y,z,w,h,d,angle=0){box(c,x,y,z,w,h,d,0,angle,0,wood)}
  return {k,s,part,origin,unit,round,dot,wood,satin,box,pad,bar,rod,cyl,ball,hoop,print,contact,castors,plank,rng}
}
