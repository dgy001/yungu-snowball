import * as T from 'three'
import {cantilever} from './seating.js'
const sheet=new T.PlaneGeometry()
const wood='#dab38a',edge='#f4d3a9',dark='#384048',stone='#f3eee3'
const paper=['#bc6a4f','#e8c494','#295f77','#678679','#eee7c6','#565773','#d49c57','#c3c5b4']
export const sharedTypes=new Set(['folioWall','planningWall','bookTrolley','mediaUnit','forumTable','oakTable'])
export function sharedParts(k,v,kit){
  const {part,rounded,tube,box,detail}=kit
  if(k==='planningWall'||k==='folioWall'){
    const book=k==='folioWall'
    box(wood,-.026,1.505,0,.061,1.415,3.184,1)
    box(['#879697','#9c8c79','#788687'][v],-.061,1.505,0,.019,1.352,3.131,2)
    // Fabric and sliding dry-wipe panels share a shallow track. No teaching
    // slide or classroom loudspeaker is mounted over an office desk.
    for(const s of [-1,1])box('#c4b294',-.076,1.507+s*.686,0,.014,.021,3.169,5)
    if(!book){
      const m=v%2?1:-1
      box('#585e61',-.074,1.506,.53*m,.029,1.326,1.982,5)
      box('#ebeeea',-.091,1.506,.53*m,.011,1.282,1.936,7)
      for(let j=0;j<3;j++){
        const z=.53*m+(j-1)*.585
        box('#8f9b99',-.099,1.971,z,.004,.009,.451)
        for(let r=0;r<5;r++){
          if((j*5+r+v)%4===0)continue
          const a=-.12*Math.cos(3.7*r+2*j+v),h=1.837-.173*r
          const w=z+.113*Math.sin(21*r+j)
          box('#b6aba0',-.101,h-.008,w+.006,.003,.14,.142,0,a)
          box(['#eabaa4','#f4d794','#a0cabe','#8cadc8'][(j+r+v)%4],-.105,h,w,.004,.141,.143,0,a)
          detail(true)
          for(let t=0;t<3;t++)box('#7a7166',-.109,h+.031-t*.024,w,.002,.005,t===2?.059:.088,0,a)
          detail(false)
        }
      }
      for(let j=0;j<2;j++){
        const h=1.208+j*.604,z=-.99*m
        box('#fffbee',-.078,h,z,.014,.54,.8)
        part(sheet,'white',-.091,h,z,.766,.495,1,86+(j+v*4)%16,0,-Math.PI/2)
      }
      return
    }
    for(let j=0;j<4;j++){
      const z=(j-1.5)*.73,a=.047*Math.sin(j*8+v)
      box('#4c4d4b',-.073,1.521,z+.011,.006,.99,.662,0,a)
      box('#fff9ec',-.083,1.54,z,.01,.99,.65,0,a)
      part(sheet,'#fff',-.092,1.655,z,.575,.655,1,86+(5*v+3*j)%16,0,-Math.PI/2,a)
      box('#383832',-.103,2.02,z,.026,.051,.164,5)
      for(let m=0;m<3;m++)box('#b2ad9e',-.097,1.26-m*.057,z-(m===2?.096:0),.005,.018,m===2?.31:.507)
    }
    return
  }
  if(k==='mediaUnit'||k==='bookTrolley'){
    // Both sides are finished because the centre of a room is visible from either side.
    const books=k==='bookTrolley'
    for(const s of [-1,1]){
      box(wood,0,.524,s*.525,.488,.807,.035,1)
      for(const u of [-1,1])box(dark,.176*u,.067,s*.476,.083,.127,.097,5)
    }
    const levels=books?[.139,.538,.936]:[.139,.936]
    for(const h of levels)box(wood,0,h,0,.491,.039,1.082,1)
    if(books){
      for(let t=0;t<2;t++){
        const y=levels[t]+.019
        box('#877257',0,y+.183,0,.018,.365,1.044,1)
        for(const s of [-1,1]){
          for(let j=0;j<14;j++){
            const h=.185+((j+v+3*t)*11%9)*.017
            box(paper[(j*3+t+v)%8],s*.125,y+h/2,(j-6.5)*.068,.202,h,.064)
          }
          box('#696967',s*.238,y+.095,0,.018,.026,1.037,5)
        }
      }
    }else{
      box('#6b6964',0,.531,0,.457,.77,1.03)
      for(const u of [-1,1])for(const s of [-1,1]){
        box(stone,s*.229,.538,u*.253,.023,.717,.49,7)
        box(dark,s*.244,.801,u*.108,.012,.033,.089)
      }
    }
    box(edge,0,.965,0,.549,.043,1.146,1)
    for(let j=0;j<3;j++)box(paper[v+j],-.002,.998+j*.026,-.247,.314,.026,.222,0,0,.14*j)
    return
  }
  const reading=k==='oakTable',w=reading?1.08:1.1,d=reading?1.706:1.399,h=reading?.744:.735
  const dz=reading?.404:.347
  part(rounded,wood,0,h-.028,0,w,.056,d,1)
  box(reading?'#ebcba3':'#e6e7e1',0,h,0,w-.021,.009,d-.028,reading?1:7)
  for(const side of [-1,1]){
    const x=(w*.5-.068)*side
    box(dark,x,h-.064,0,.045,.067,d-.13,5)
    for(const m of [-1,1]){
      box(dark,x,.34,m*(d*.5-.082),.043,.68,.043,5)
      cantilever(kit,side*(w*.5+.138),dz*m,side,h-.735,['#7d8b86','#6a7d8a','#9c886c'][v],false)
    }
  }
  if(reading){
    for(const sign of [-1,1])tube('#947552',0,h+.197,sign*.462,.023,.393,5)
    part(rounded,'#365657',0,h+.407,0,.143,.076,1.125,5)
    box('#ffeec8',0,h+.366,0,.116,.009,1.077,3)
  }else{
    box('#5a6260',0,h+.007,0,.092,.017,.374,5)
    box('#a4aaa5',0,h+.017,0,.062,.013,.347,5)
  }
  detail(true)
  for(const s of [-1,1]){
    const a=.123*s
    for(let j=0;j<=v;j++)box(paper[(v*2+j+(s+1)*2)%8],s*.284,h+.018+.025*j,-s*dz,.272,.024,.196,0,0,.069*j)
    box('#fefcf1',s*.246,h+.011,s*dz,.214,.006,.311,0,0,a)
    box('#c9c5b7',s*.246,h+.016,s*dz,.202,.004,.006,0,0,a)
    for(let j=0;j<6;j++)box('#a9b3b6',s*(.183+.021*j),h+.016,s*dz+.068,.004,.004,.111)
  }
}

// One seam per joined tabletop. Power spine, fabric cantilever seats and
// a recessed cable hatch carry through the full length of the table.
export function meetingSection(v,kit){
 const {box,part,rounded,detail,tube}=kit
 box('#aa7753',0,.723,0,1.16,.058,1.615,1)
 box('#d8b288',0,.755,0,1.162,.012,1.615,1)
 box('#484847',0,.765,0,.087,.01,1.61,5)
 box('#1f2a30',0,.772,0,.052,.007,.241,5)
 box('#555a5a',0,.346,0,.769,.69,.083,5)
 box('#303639',0,.033,0,.914,.045,.255,5)
 for(const s of [-1,1])for(const t of [-1,1]){
   const x=s*.718,z=t*.404,cloth=(s*t===1?'#517076':'#a19582')
   part(rounded,cloth,x,.439,z,.439,.084,.434,6)
   part(rounded,cloth,s*.91,.68,z,.061,.47,.425,6,0,0,-s*.075)
   for(const u of [-1,1]){
     box(dark,x,.034,z+u*.182,.42,.034,.032,5)
     box(dark,s*.552,.22,z+u*.182,.033,.402,.032,5)
     box(dark,x,.39,z+u*.182,.422,.032,.033,5)
   }
   detail(true)
   if(s*t>0){
     box(paper[(v+2)%7],.326*s,.775,z,.247,.022,.201,0,0,.082*s)
     box('#fcf6e2',.326*s,.787,z,.223,.009,.179,0,0,.082*s)
     box(dark,.35*s,.796,z,.012,.012,.12,0,0,.44)
   }else{
     tube('#d6ded8',.228*s,.817,z,.076,.111,7)
     tube('#744b36',.228*s,.874,z,.064,.002)
   }
   detail(false)
 }
}
