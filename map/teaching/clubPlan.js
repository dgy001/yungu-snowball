// Public flight 04:10–04:20. The cut does not show a room number. Use
// the measured open bay, existing window and switchback, without moving
// any wall, sill, door or stair. Coordinates refer to the finished floor.
import {volume} from './storage.js'
export const clubLevel=5.8
export const clubBays=[
  [15.42,-111.268,22.265,-101.824],
  [19.012,-101.824,22.304,-98.056],
  [13.719,-108.508,15.42,-104.254],
  [19.05,-115.364,22.33,-111.268],
]
export const inClub=(x,z)=>clubBays.some(([l,t,r,b])=>x>=l&&x<=r&&z>=t&&z<=b)
// A book cover, legs and the padding on each seat are defined in local
// coordinates, with +X pointing out from the wall. The 2 m clear route
// across the front of the staircase belongs to the whole learning centre.
export const clubItems=[
 ['wall',22.267,-104.967,2,5.015],
 ['display',21.826,-102.093,2],
 ['blossom',21.826,-101.64,2],
 ['sunseat',21.744,-106.73,2],
 ['chair',21.794,-104.686,2,1],
 ['bench',19.434,-99.935,0,1.974],
 ['cube',22.252,-98.714,3,0],
 ['cube',22.941,-98.714,3,1],
 ['sash',22.079,-98.423,3,6.174],
 ['water',19.288,-101.186,0],
 ['rack',17.161,-107.153,3],
 ['mural',18.987,-113.407,0,3.36],
 ['table',17.654,-110.876,1],
 ['chair',16.435,-110.438,1,0],
 ['chair',18.697,-110.418,1,1],
 ['clubBoard',13.696,-106.342,0,3.938],
 ['bench',14.22,-106.392,0,2.246],
 ['bean',15.589,-109.113,1,0],
 ['bean',16.101,-104.102,3,1],
 ['bean',17.836,-104.491,2,2],
 ['bean',18.254,-108.345,2,3],
 ['chair',17.155,-108.741,1,0],
 ['stack',14.208,-107.947,0],
 ['chair',18.63,-106.109,2,0],
 // Tucked under the upper landing, behind the clear cross passage.
 ['sideDesk',24.554,-109.791,3],
 ['chair',24.496,-110.405,3,1],
]
for(let i=0;i<7;i++){
  const a=-.79+i*.25
  clubItems.push(['pad',15.887+.336*Math.cos(a),-106.531+2.646*Math.sin(a),0,i])
}
export const clubTracks=[
 [20.251,-105.02,1,13.194], [21.592,-105.02,1,13.194],
 [15.395,-106.421,1,8.906], [18.526,-106.5,1,8.911]
]
export function clubSolids(){
 const out=[]
 for(const [k,x,z,q,n] of clubItems){
   const box=(...args)=>volume(out,x,clubLevel,z,q,...args)
   if(k==='wall'||k==='mural'||k==='clubBoard')box(.039,0,.076,n,.845,2.335)
   if(k==='rack')box(0,0,.43,.842,.034,1.871)
   if(k==='stack')box(0,0,.472,.472,.013,.847)
   if(k==='water')box(0,0,.351,.349,0,1.268)
   if(k==='sash')box(0,0,.036,3.518,2.568,3.318)
   if(k==='display'||k==='sideDesk'||k==='table'){
     const d=k==='display'?1.688:k==='sideDesk'?1.316:1.449
     box(0,0,.669,d,.682,.767)
     for(const j of [-1,1])for(const s of [-1,1])box(j*.261,s*(d*.5-.063),.053,.053,.021,.713)
     if(k==='display')box(.264,0,.043,d,.334,.716)
   }
   if(k==='blossom')box(0,0,.16,.144,.751,1.20)
   if(k==='bean')box(0,0,.804,.851,.01,.368)
   if(k==='cube')box(0,0,.628,.662,.018,.469)
   if(k==='bench'){
     box(0,0,.794,n,.014,.48)
     box(-.311,0,.165,n,.475,.851)
   }
   if(k==='chair'||k==='sunseat'){
     const w=k==='chair'?.432:.605
     box(-w*.391,0,.078,w,.029,.858)
     box(.016,0,w,w,.402,.47)
     if(k==='sunseat')for(const s of [-1,1])box(.006,s*.245,.482,.10,.023,.668)
     else for(const s of [-1,1])box(.162,s*.178,.059,.06,0,.439)
   }
 }
 for(const [x,z,q,d]of clubTracks)volume(out,x,clubLevel,z,q,0,0,d,.096,3.401,3.462)
 for(const [x,z]of clubCassettes)volume(out,x,clubLevel,z,0,0,0,.961,.961,3.524,4.092)
 return out
}
export const clubCassettes=[[20.934,-100.038],[20.934,-107.28],[16.892,-104.471],[16.892,-109.573]]
