// Draw the same voids in the actual riverbank mesh as the snow shader.
// Pixel centres correspond to the centres of the 10 cm atlas cells.
import {snowBoundary} from '../map/grounds/snowBoundary.js'
import {shoreline} from '../map/grounds/shore.js'
import {court} from '../map/sports/levels.js'
import * as T from 'three'
import fs from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
const {chromium}=require(process.env.PLAYWRIGHT||process.env.HOME+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const root=path.resolve(process.env.TRI||'../inspection/Triad')
const [,,x,z,u,v]=JSON.parse(fs.readFileSync(path.join(root,'layouts.json')))[0]
const verts=[[-650,-772],[-650,628],[750,628],[750,-772],...shoreline].map(([x,z])=>new T.Vector2(x,z))
const faces=T.ShapeUtils.triangulateShape(verts.slice(0,4),[verts.slice(4)]).flat()
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
 const p=await browser.newPage()
 const response=await p.evaluate(({boundary,vertices,indices,bytes,x,z,u,v})=>{
  const cvs=document.createElement('canvas')
  cvs.width=(u-x)*10;cvs.height=(v-z)*10
  const gl=cvs.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true})
  const program=gl.createProgram()
  function shader(type,source){
   const obj=gl.createShader(type);gl.shaderSource(obj,source);gl.compileShader(obj)
   if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(obj))
   gl.attachShader(program,obj)
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
   in vec2 location2D;
   void main(){gl_Position=vec4(2.*(location2D-vec2(${x}.,${z}.))/vec2(${u-x}.,${v-z}.)-1.,0.,1.);}`)
  shader(gl.FRAGMENT_SHADER,`#version 300 es
   precision highp float;
   uniform sampler2D courtMap;
   out vec4 rgba;
   #define texture2D texture
   void main(){
    vec4 finish=vec4(0.);
    vec3 wp=vec3(${x}.+gl_FragCoord.x*.1,-.148,${z}.+gl_FragCoord.y*.1);
    ${boundary}
    rgba=vec4(1.);
   }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const pos=gl.getAttribLocation(program,'location2D')
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW)
  gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(indices),gl.STATIC_DRAW)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  for(const t of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,t,gl.NEAREST)
  for(const t of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,t,gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,208,256,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array(bytes))
  gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_INT,0)
  if(gl.getError()!==0)throw Error('WebGL texture or geometry error')
  return cvs.toDataURL().split(',')[1]
 },{boundary:snowBoundary,vertices:verts.flatMap(p=>p.toArray()),indices:faces,bytes:[...court],x,z,u,v})
 fs.writeFileSync(path.join(root,'snow-inverse.png'),Buffer.from(response,'base64'))
 console.log('Snow cut',u-x,'×',v-z, 'm')
}finally{await browser.close()}
