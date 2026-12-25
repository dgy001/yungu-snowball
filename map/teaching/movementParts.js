import * as T from 'three'
const rail=new T.CylinderGeometry(.5,.5,1,16).rotateX(Math.PI/2)
const slide=new T.PlaneGeometry(3.147,.603).rotateY(Math.PI/2)
const steel='#c0c3bc',black='#242732',rim='#34383c'
export const movementTypes=new Set(['vestibule','balletGlass','doubleBar','studioDisplay','stageAmp','trackCap','recess','scoreWall'])
export function movementParts(type,variant,{box,tube,part,rounded,detail}){
  if(type==='vestibule'){
    const d=variant?.864:.714,wood='#dba568',edge='#efc48c'
    box(wood,0,2.203,0,.222,.083,d*2+.157,1)
    for(const s of [-1,1]){
      const z=(d-.036)*s
      box(wood,0,1.084,(d+.036)*s,.218,2.168,.081,1)
      box(wood,d*.5,.489,z,d-.007,.946,.048,1)
      box(wood,d*.5,2.064,z,d-.007,.174,.048,1)
      for(const x of [.067,d-.075])box(wood,x,1.469,z,.137,1.029,.048,1)
      for(const h of [.96,1.977])box(edge,d*.5,h,z,d-.236,.023,.057,1)
      for(const x of [.132,d-.141])box(edge,x,1.469,z,.021,1.032,.06,1)
      for(const q of [-1,1]){
        const t=z+q*.029
        part(rail,steel,d-.088,1.008,t,.069,.069,.033,5)
        part(rail,steel,d-.088,1.008,z+q*.067,.022,.023,.086,5)
        box(steel,d-.132,1.008,z+q*.105,.112,.023,.024,5)
        box(steel,.143,2.045,z+q*.043,.218,.057,.048,5)
      }
      for(const h of [.246,1.26,1.937])tube(steel,.009,h,z,.021,.115,5)
    }
  }else if(type==='balletGlass'){
    box('#515956',.012,1.401,0,.023,2.764,1,5)
    box('#acb5ae',.032,1.414,0,.023,2.716,.997,45)
    box(steel,.027,2.786,0,.056,.023,1,5)
    box('#ead3b3',.029,.037,0,.057,.069,1,1)
  }else if(type==='doubleBar'){
    for(const h of [.789,1.057]){
      part(rail,'#c8823b',0,h,0,.052,.052,1.864,1)
      for(const z of [-.755,.755])part(rail,'#a86b32',0,h,z,.059,.059,.058,5)
    }
    for(const z of [-.755,.755]){
      tube(steel,0,.516,z,.048,1.015,5)
      tube('#ebece4',0,.295,z,.056,.565)
      tube('#888e8c',0,.605,z,.067,.065,5)
      part(rounded,'#dbdeda',0,.027,z,.336,.046,.069,5)
      detail(true)
      for(const x of [-.121,.121])tube('#6a7173',x,.052,z,.016,.012,5)
      detail(false)
    }
  }else if(type==='studioDisplay'){
    part(rounded,rim,0,1.447,0,.098,.862,1.445,5)
    box('#141820',.05,1.447,0,.017,.848,1.43)
    box('#222f38',.061,1.447,0,.009,.796,1.39,7)
    for(const z of [-.118,.118])box(black,-.041,.603,z,.102,1.013,.075,5)
    for(const z of [-.488,.488]){
      box(black,.014,.112,z,.712,.054,.065,5)
      for(const x of [-.274,.287])part(rail,'#353334',x,.049,z,.09,.092,.047)
    }
    box(black,0,.132,0,.135,.049,1.05)
    box(black,.077,.665,0,.361,.032,.592,5)
    box('#39414a',.104,.724,0,.228,.091,.434)
    box('#99dd93',.224,.73,-.121,.009,.009,.018,3)
    box('#aaaaa4',.064,1.033,0,.006,.009,.066)
  }else if(type==='stageAmp'){
    part(rounded,'#181616',0,.323,0,.427,.557,.589)
    box('#363737',.219,.321,0,.013,.474,.532,2)
    for(const z of [-.135,.135]){
      box(black,0,.035,z,.309,.07,.055)
      for(const h of [.11,.518])box('#a99e92',.231,h,z,.007,.018,.018,5)
    }
    for(let i=0;i<6;i++)tube(steel,.121,.603,-.182+i*.071,.032,.025,5)
  }else if(type==='trackCap'){
    box('#919595',0,-.014,0,.059,.03,1,5)
    for(const s of [-1,1])box('#e3dfdc',.028*s,-.053,0,.012,.082,1)
  }else if(type==='recess'){
    tube('#bdbebc',0,-.009,0,.199,.02,5)
    tube('#5f6265',0,-.019,0,.166,.017)
    tube('#fff8e6',0,-.028,0,.124,.014,3)
    detail(true)
    tube('#fff9eb',0,-.006,1.197,.098,.022)
    tube('#dddbd3',0,-.026,1.197,.078,.022)
  }else if(type==='scoreWall'){
    box('#abacac',0,1.511,0,.056,1.477,4.083,5)
    box('#e9edeb',.034,1.516,0,.024,1.421,4.032,7)
    part(slide,'#ffffff',.062,1.567,0,1,1,1,variant?57:58)
    box(steel,.067,.801,0,.147,.031,4.069,5)
    for(const s of [-1,1]){
      box('#989b9b',.005,2.584,2.194*s,.125,.381,.21,2)
      box('#c4c2bb',.048,1.504,1.456*s,.009,1.436,.018,5)
    }
    for(let i=0;i<3;i++)part(rail,['#c64438','#344c7b','#2d2d2d'][i],.105,.83,-.797+i*.147,.027,.024,.128)
  }
}
