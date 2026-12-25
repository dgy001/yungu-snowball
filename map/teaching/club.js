import {fabricRun,lensFlare,softShadow,cassette} from './venueFabric.js'
import {clubItems,clubLevel,clubCassettes,clubTracks} from './clubPlan.js'
import {clubFurniture} from './clubFurniture.js'
import {clubArt} from './clubArt.js'
const shadow={
  sunseat:[.86,.88],chair:[.706,.691],display:[1.264,2.336],table:[1.029,1.98],
  water:[.72,.672],rack:[.774,1.152],bean:[1.274,1.24],pad:[.679,.677],stack:[.855,.853],
  sideDesk:[1.136,1.526],cube:[.974,.946]
}
export function club(parts,group){
 const {unit,origin,part,tube,lit}=parts
 const casts=[],lights=[]
 const h=clubLevel,pi=Math.PI
 for(const [k,x,z,q,n] of clubItems){
   origin(x,h,z,q*pi/2)
   clubFurniture(parts,k,n)
   const dims=k==='bench'?[1.361,n+.774]:shadow[k]
   if(dims)casts.push([x,h+.009,z,...dims,q*pi/2])
 }
 softShadow(group,casts)
 clubArt(group)
 // Divide the voile at an actual frame and leave openings at each end.
 origin(22.053,h,-98.238)
 part(unit,'#4c4945',0,3.571,0,6.229,.06,.097)
 for(const [a,b]of [[19.002,21.182],[21.727,23.742],[23.905,25.19]]){
   fabricRun(group,[a,-98.241],[b,-98.239],h+.059,h+3.562,{tint:'#f1f4f4',sheer:true,depth:.071,pitch:.186,phase:a})
 }
 for(const [x,z] of clubCassettes){
   origin(x,h,z)
   cassette(parts,3.581)
 }
 // Open plenum, track heads and square ceiling returns, as seen from
 // either end of the banner. Nothing crosses the void over the stair.
 for(const [z,l,r]of [[-111.126,13.886,22.307],[-107.49,13.883,22.288],[-103.04,14.12,22.27],[-101.627,19.03,22.275],[-98.597,19,22.263]]){
   origin((l+r)*.5,h,z)
   part(unit,'#857b6d',0,3.922,0,r-l,.355,.186)
   for(const v of [-.114,.114])part(tube,'#b1a999',0,3.811,v,.023,r-l,.023,0,0,pi/2)
 }
 for(const [x,z,q,d]of clubTracks){
   origin(x,h,z,q*pi/2)
   part(unit,'#6c635a',0,3.434,0,d,.051,.064)
   for(const dz of [-.114,.114])part(tube,'#b6ab9e',0,3.816,dz,.023,d,.023,0,0,pi/2)
   const n=Math.round(d/1.843)
   for(let i=0;i<n;i++){
     const u=d*((i+.5)/n-.5)
     part(tube,'#746a5c',u,3.762,0,.009,.684,.009)
     part(tube,'#494543',u,3.314,0,.012,.229,.012)
     part(tube,'#dedbd3',u,3.162,0,.072,.128,.072)
     part(tube,'#ffeac9',u,3.094,0,.067,.012,.067,0,0,0,lit)
     lights.push([x,h+3.088,z+u,.664])
   }
 }
 lensFlare(group,lights)
}

// A soft return from the cream walls, with local shadow under the bottom
// of the seats. Only geometry on this room's instance batches is affected.
export function clubBounce(group){
 const mats=new Set(group.children.filter(o=>o.isInstancedMesh&&o.material.isMeshStandardMaterial).map(o=>o.material))
 for(const mat of mats){
   mat.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 foyerPosition;\n'+s.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\nfoyerPosition=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;')
     s.fragmentShader='varying vec3 foyerPosition;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 fp=foyerPosition;
       float above=fp.y-5.8;
       float contact=.47+.53*smoothstep(.01,.46,above);
       float windowLight=exp(-.36*abs(fp.z+98.));
       float returnLight=1.-smoothstep(2.66,3.73,above);
       float lift=(.396+.267*windowLight)*returnLight+.061;
       diffuseColor.rgb*=contact;
       totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.16,.964,.754)*lift;
     `)
   }
   mat.customProgramCacheKey=()=>'club-bounce-1'
 }
}
