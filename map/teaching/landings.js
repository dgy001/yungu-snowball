import {printRoom} from '../grounds/printRoom.js'
import {stairPrints,dyes} from './flightArt.js'

// These wall intervals were sampled on the wall-facing side of the
// walking line at three heights. In particular the fourth floor of D
// has a recess. Its panel belongs on the back, not in the opening.
const levels=[0,5.8,10.1,14.4,18.7]
export const frames=[]
function frame(s,f,x,y,z,q,w,h,number,offset=0){
 frames.push({s,f,x,y,z,q,w,h,number,id:(f+s+offset)%4})
}
for(const [i,h]of levels.entries()){
  const deep=i===3
  frame(0,i,i?66.05:66.44,h+1.59,i?(deep?-97.754:-97.004):-96.853,0,i?1.02:.873,1.42,true)
  if(i)frame(2,i,i>3?127.85:127.69,h+1.54,i===1?-28.334:-28.234,2,1.02,1.45,true)
  if(i&&i<4)frame(4,i,61.45,h+1.54,-198.763,2,.93,1.39,true)
}
frame(1,0,-5.468,1.52,-158.33,1,.924,1.39,true)
for(const [i,y]of [2.61,8.02,12.32,16.62].entries())
 frame(0,i,59.173,y+1.517,-94.805,1,.76,1.14,false,2)
for(const [i,y]of [2.82,8.02,12.32].entries())
 frame(1,i,-5.034,y+1.492,-165.365,0,.653,1.038,false,1)
for(const [i,y]of [1.93,7.55,11.85].entries())
 frame(3,i,61.398,y+1.521,-164.859,0,.802,1.205,false)
for(const [i,y]of [7.71,12.01].entries())
 frame(4,i+1,67.751,y+1.515,-199.95,3,1.01,1.5,false,2)

export function stairGallery(kit,root){
 const paper=printRoom(2048,1280,.23)
 stairPrints(paper)
 const panel=paper.batch(root,'Stairwell prints')
 const {origin,part,unit,tube,lit,satin}=kit
 for(const {x,y,z,q,w,h,f,s,id,number} of frames){
   const angle=q*Math.PI*.5
   const u=Math.sin(angle),v=Math.cos(angle)
   origin(x,y,z,-angle)
   const border=.04
   part(unit,'#88633e',0,0,.006,w,h,.032)
   part(unit,'#f6ead3',0,0,.023,w-.029,h-.027,.012)
   for(const k of [-1,1]){
     part(unit,'#d7b687',k*(w-.019)*.5,0,.034,.019,h,.026)
     part(unit,'#cca172',0,k*(h-.019)*.5,.034,w-.037,.019,.026)
   }
   panel.face('view'+s+id,x+u*.031,y,z+v*.031,w-border*2,h-border*2,angle)
   if(number){
     // An enamel floor marker fixed to the same oak header.
     part(unit,dyes[s][0],0,.5*h+.145,.018,.295,.262,.04)
     panel.face('level'+(f+1),x+u*.04,y+.5*h+.145,z+v*.04,.237,.237,angle)
   }
 }
 for(const [i,y]of [-4.3,...levels].entries()){
   origin(7.19,y,-116.67,-Math.PI/2)
   const h=i===2||i===3?1.958:2.157
   // Repeated doors match the existing upper-floor jambs. Use the same
   // centre seam, brushed sill and landing indicator even on the two
   // levels whose split leaves were in the original model.
   part(unit,'#647078',0,h*.5,.006,.012,h,.009,0,0,0,satin)
   part(unit,'#919a9d',0,.016,.049,1.221,.024,.093,0,0,0,satin)
   part(unit,'#ddd4c6',.89,1.331,.122,.128,.539,.025,0,0,0,satin)
   part(unit,'#292a30',.89,1.467,.139,.099,.153,.016)
   panel.face('level'+i,7.34,y+1.467,-117.56,.097,.093,Math.PI/2)
   for(const sign of [-1,1]){
     const a=1.199+sign*.059
     part(tube,'#807d79',.89,a,.141,.036,.021,.036,0,Math.PI/2,0,satin)
     part(tube,'#ffe3b4',.89,a,.154,.027,.009,.027,0,Math.PI/2,0,lit)
     part(tube,'#aaa7a4',.89,a,.159,.02,.01,.02,0,Math.PI/2,0,satin)
   }
 }
 panel.finish()
}
