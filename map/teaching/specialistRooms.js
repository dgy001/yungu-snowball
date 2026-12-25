import {specialistRooms,instrumentSizes} from './specialistPlan.js'
import {local} from './washPlan.js'

export function setSpecialists(stage,contact){
  for(const {role,items,y,bounds:[l,t,r,b],soffit} of specialistRooms.values()){
    if(role==='blackBox')continue
    const x=(l+r)*.5,z=(t+b)*.5,w=r-l,d=b-t,top=y+soffit
    const dance=role==='movement',music=role==='ensemble'
    for(const [type,a,c,q,size]of items){
      if(contact){
        if(type in instrumentSizes){
          const u=type==='upright'||type==='portableKeys'?.325:type==='rehearsal'?-.184:0
          const [i,j]=local(a,c,q,u,0)
          contact(i,y,j,q,...instrumentSizes[type])
        }
      }else if(type==='vestibule'){
        stage(type,size>1.52?1:0,a,y,c,q)
      }else if(type==='drape'){
        stage('folds',2,a,y,c,q,soffit/3.22,1,size/.512)
        stage('trackCap',0,a,top,c,q,1,1,size*1.4)
      }else if(type==='balletGlass'){
        const n=Math.ceil(size/1.48)
        for(let j=0;j<n;j++){
          const [u,v]=local(a,c,q,0,size*((j+.5)/n-.5))
          stage(type,0,u,y,v,q,1,1,size/n)
        }
      }else stage(type,type==='scoreWall'&&music?1:0,a,y,c,q)
    }
    if(contact)continue
    stage('soffit',0,x,top,z,0,.143,w,d)
    // Suspended ceilings follow measured room dimensions. The fourth
    // storey here is 6 m high, so a standard short ceiling would cut the
    // upper pane of each north window. Use the full transom height.
    for(const s of [-1,1]){
      stage('reveal',0,x+s*(w*.5-.065),top,z,1,1,d-.13,1)
      stage('reveal',0,x,top,z+s*(d*.5-.065),0,1,w-.13,1)
    }
    const cols=dance?8:music?4:5,rows=dance?4:music?5:3
    for(let j=0;j<cols;j++){
      const u=x+(j+.5-cols/2)*w/cols
      for(let i=0;i<rows;i++){
        const v=z+(i+.5-rows/2)*d/rows
        if(dance){
          stage('recess',0,u,top,v,0)
        }else if(!music&&i===1&&j%2){
          stage('cassette',0,u,top,v,0)
        }else stage('panelLight',0,u,top,v,0,1,.5,1)
      }
    }
    if(dance||music){
      for(const i of [-1,1]){
        const u=x+i*w*(dance?.235:.253)
        for(const s of [-1,1]){
          const v=z+s*d*.25
          stage('cassette',0,u,top,v,0)
          stage('grille',0,u+.877,top,v,1,1,d*.19,1)
        }
      }
      const a=Math.round(w/.607),c=Math.round(d/.607)
      for(let i=1;i<a;i++)stage('reveal',0,l+i*w/a,top,z,1,1,d,.462)
      if(music)for(let i=1;i<c;i++)stage('reveal',0,x,top,t+i*d/c,0,1,w,.462)
    }else{
      for(const q of [-1,1])for(const s of [-1,1])stage('grille',0,x+s*2.77,top,z+q*1.32,0,1,1.25,1)
    }
  }
}

