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
const stream=fs.openSync(path.join(out,'play.part'),'w')
let count=0
const groups=[]
scene.traverse(m=>{
 if(!m.isMesh||!m.geometry.attributes.position)return
 const geo=m.geometry,p=geo.attributes.position,ix=geo.index,tm=m.matrixWorld.elements
 let size=ix?ix.count:p.count
 if(!geo.attributes._finish&&!/^(Campus|Glass|Field_|StadiumPaint|Lanes|Apron|Turf|Track|Goals)/.test(m.name))return
 const dst=new Int16Array(size*3)
 for(let j=0;j<size;j++){
   const k=ix?ix.getX(j):j,x=p.getX(k),y=p.getY(k),z=p.getZ(k)
   dst[j*3]=Math.round((x*tm[0]+y*tm[4]+z*tm[8]+tm[12]-100)*180)
   dst[j*3+1]=Math.round((x*tm[1]+y*tm[5]+z*tm[9]+tm[13])*500)
   dst[j*3+2]=Math.round((x*tm[2]+y*tm[6]+z*tm[10]+tm[14]+80)*180)
 }
 fs.writeSync(stream,dst)
 groups.push([m.name,count,size/3]);count+=size/3
})
fs.closeSync(stream)
fs.renameSync(path.join(out,'play.part'),path.join(out,'play.bin'))
fs.writeFileSync(path.join(out,'play.json'),JSON.stringify(groups))
console.log('Live scene:',count,'triangles in',groups.length,'layers')
