// Build the same campus graph as the game. Prints do not contribute to
// structure. The only stub is the browser's image decoding, not geometry.
import fs from 'node:fs'
import path from 'node:path'
import {build} from 'esbuild'
import {gzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
const out=process.env.TRI||path.resolve('../inspection/Triad')
const temp=path.join(out,'world.stage.mjs')
const sources=new Map()
await build({platform:'node',format:'esm',bundle:true,plugins:[{name:'mesh-sources',setup(b){
 b.onLoad({filter:/laneMarks[.]js$/},()=>({contents:"export function startNumbers(){}"}))
 b.onLoad({filter:/campusPaper\.js$/},()=>({contents:'export async function loadPaper(){};export function applyPaper(){}'}))
 b.onLoad({filter:/\.(glb|webp|jpg|bin)$/},args=>{
   let data=fs.readFileSync(args.path)
   if(args.path.endsWith('.glb'))data=gzipSync(data,{level:1})
   const k=sources.size;sources.set(k,data)
   return {contents:'export default globalThis.snowSurvey.get('+k+')'}
 })
}}],entryPoints:['src/world.js'],outfile:temp})
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1})
globalThis.snowSurvey=sources
let school
try{school=await import(temp)}finally{fs.unlinkSync(temp)}
const {scene}=await school.loadCampus()
scene.updateMatrixWorld(true)

const stream=fs.openSync(path.join(out,'stairTrue.bin'),'w')
let count=0
const groups=[]
scene.traverse(m=>{
 if(!m.isMesh||!m.geometry.attributes.position)return
 const geo=m.geometry,p=geo.attributes.position,ix=geo.index,tm=m.matrixWorld.elements
 const size=ix?ix.count:p.count
 if(!geo.attributes._finish&&!/^(Campus|Glass|Field_|StadiumPaint|Lanes|Apron|Turf|Track|Goals)/.test(m.name))return
 const chunks=[]
 const put=(j)=>{
  const k=ix?ix.getX(j):j,x=p.getX(k),y=p.getY(k),z=p.getZ(k)
  return [x*tm[0]+y*tm[4]+z*tm[8]+tm[12],x*tm[1]+y*tm[5]+z*tm[9]+tm[13],x*tm[2]+y*tm[6]+z*tm[10]+tm[14]]
 }
 const inBox=(x,z)=>(x> -8.1&&x< -3&&z> -166&&z< -159)||(x>4&&x<14&&z> -124&&z< -118)||(x>58.1&&x<74&&z> -166&&z< -158)||(x>22&&x<74&&z> -98&&z< -89)||(x>58&&x<74&&z> -73&&z< -70)||(x>126&&x<135&&z> -38&&z< -28)||(x>160&&x<166&&z>32&&z<39)||(x>208&&x<215&&z>58&&z<64)||(x>20&&x<52&&z> -124&&z< -116)
 for(let j=0;j<size;j+=3){
  const a=put(j)
  if(!inBox(a[0],a[2]))continue
  chunks.push(...a,...put(j+1),...put(j+2))
 }
 if(chunks.length){
  fs.writeSync(stream,new Float32Array(chunks))
  const length=chunks.length/9
  groups.push([m.name,count,length,!!m.userData.returnedTreads]);count+=length
 }
})
fs.closeSync(stream)
fs.writeFileSync(path.join(out,'stairTrue.json'),JSON.stringify(groups))
console.log(count,'full-precision triangles')
