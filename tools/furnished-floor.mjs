// Offline inspection only. Build the placements with the actual browser geometry
// constructors before camera-specific culling. Keep one mesh and a list of
// world transforms per type. Never add an inspection hook to the game build.
import { build } from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import { gzipSync } from 'node:zlib'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
const {chromium}=require(process.env.PLAYWRIGHT || process.env.HOME+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const target=path.resolve(process.env.TRI || '../inspection/Triad')
const js=await build({
 stdin:{resolveDir:process.cwd(),contents:`
 import * as T from 'three'
 import {loadCampus} from './src/world.js'
 import {inspectSeason} from './src/field.js'
 import {studios} from './map/teaching/studios.js'
 import {furnishings} from './src/dressing.js'
 import {residenceHeights} from './map/residence/floors.js'
 // Image content never controls mesh positions.
 T.TextureLoader.prototype.load=function(){return new T.Texture()}
 window.collect=async()=>{
  const scene=new T.Scene()
  const model=await loadCampus(scene)
  const before=new Set(scene.children)
  furnishings(scene)
  const suites=scene.children[[...before].length]
  const kit=scene.children.find(o=>o.name==='Residence pantry')
  studios(scene,{}, {value:0},model.scene,model.components)
  const season=new T.Group();season.name='Winter fixtures';scene.add(season)
  inspectSeason(season)
  scene.updateMatrixWorld(true)
  const data=[],buffers=[],seen=new Map()
  let off=0
  const push=a=>{buffers.push(a);const p=[off,a.length];off+=a.length;return p}
  scene.traverse(m=>{
    if(!m.isMesh||!m.geometry.attributes.position)return
    let label=m.name,room=m
    for(let a=m.parent;a&&a!==scene;a=a.parent){room=a;label=label||a.name}
    const geo=m.geometry,src=geo.attributes.position
    if(!seen.has(geo)){
     const ix=geo.index,n=ix?ix.count:src.count,xyz=new Float32Array(n*3)
     for(let i=0;i<n;i++){
       const j=ix?ix.getX(i):i
       xyz[3*i]=src.getX(j);xyz[3*i+1]=src.getY(j);xyz[3*i+2]=src.getZ(j)
     }
     seen.set(geo,push(xyz))
    }
    const instances=m.userData.allPlaced
    const length=instances?.length??(m.isInstancedMesh?m.count:1)
    if(!length)return
    const stages=room===suites||room===kit?residenceHeights.slice(1).map(y=>y-residenceHeights[1]):[0]
    const mt=new Float32Array(length*16),one=new T.Matrix4()
    for(let i=0;i<length;i++){
      if(instances)one.copy(instances[i])
      else if(m.isInstancedMesh)m.getMatrixAt(i,one)
      else one.identity()
      one.premultiply(m.matrixWorld).toArray(mt,i*16)
    }
    data.push([label||'Dressing',seen.get(geo),push(mt),stages])
  })
  const buf=new Float32Array(off)
  let i=0
  for(const a of buffers){buf.set(a,i);i+=a.length}
  window.data=buf
  return [data,buf.byteLength]
 }
 `},bundle:true,write:false,platform:'browser',format:'iife',
 define:{SERVER_PIN:'""',ENDPOINT:'""'},
 plugins:[{name:'placements',setup(b){
  // Run the actual winter constructors. Keep the near batch only;
  // a distant, simplified duplicate would overstate the volume. Animated
  // bells, snowfall and effects are deliberately not structural geometry.
  b.onLoad({filter:/[/\\]field[.]js$/},a=>{
   const source=fs.readFileSync(a.path,'utf8')
   const start=source.indexOf('  const barricades = group(scene)')
   const stop=source.indexOf('  wraps.push(...localBatch(barricades',start)
   if(start<0||stop<0||!source.includes('parent.add(full,far)'))throw Error('Field geometry changed')
   const fort=source.slice(start,stop)
   const code=source.replace('parent.add(full,far)','parent.add(full)')+
     '\nexport function inspectSeason(scene){\n'+
     'const diff=null,normal=null,tex={ice:null},grain=null;\n'+
     'needles=matte(0x718973);const {chimes}=holiday(scene);scene.remove(...chimes);\n'+
     fort+'\n}\n'
   return {contents:code}
  })
  b.onLoad({filter:/studios[.]js$/},a=>{
   const js=fs.readFileSync(a.path,'utf8')
   const mark="mesh.name='Teaching_'+type"
   if(!js.includes(mark))throw Error('Teaching placement hook is out of date')
   return {contents:js.replace(mark,mark+';mesh.userData.allPlaced=list')}
  })
  b.onLoad({filter:/[.](webp|jpg)$/},()=>({contents:'export default ""'}))
  b.onLoad({filter:/campusPaper[.]js$/},()=>({contents:'export async function loadPaper(){};export function applyPaper(){}'}))
  b.onLoad({filter:/[.]glb$/},a=>({contents:gzipSync(fs.readFileSync(a.path),{level:1}),loader:'binary'}))
 }}],loader:{'.bin':'binary'},minify:false})
const browser=await chromium.launch({channel:'chrome',headless:true})
try {
 const page=await browser.newPage()
 page.on('pageerror',e=>console.log(e.message.slice(0,320)))
 const file=path.join(target,'placements-stage.html'),code=path.join(target,'placements-stage.js')
 fs.writeFileSync(code,js.outputFiles[0].contents)
 fs.writeFileSync(file,'<!doctype html><script src="placements-stage.js"></script>')
 try{await page.goto(pathToFileURL(file).href,{timeout:90000})}finally{fs.unlinkSync(file);fs.unlinkSync(code)}
 const [info,size]=await page.evaluate(()=>window.collect())
 const bin=fs.openSync(path.join(target,'placed.part'),'w')
 for(let start=0;start<size;start+=1024*512){
  const b64=await page.evaluate(offset=>{
    const b=new Uint8Array(window.data.buffer,offset,Math.min(524288,window.data.byteLength-offset))
    let text=''
    for(let i=0;i<b.length;i+=32768)text+=String.fromCharCode(...b.subarray(i,i+32768))
    return btoa(text)
  },start)
  fs.writeSync(bin,Buffer.from(b64,'base64'))
 }
 fs.closeSync(bin)
 fs.renameSync(path.join(target,'placed.part'),path.join(target,'placed.bin'))
 fs.writeFileSync(path.join(target,'placed.json'),JSON.stringify(info))
 console.log(info.length,'batches,',info.reduce((n,[,,m,s])=>n+m[1]/16*s.length,0),'instances,',size,'bytes')
} finally {await browser.close()}
