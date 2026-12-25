// Each hang pivots toward the first row. The two drops terminate at the
// original roof, clear of both projecting screen faces and the side exits.
export const clusters=[[36.286,-116.042],[36.264,-104.574]]
export function hungSpeakers({origin,part,unit,tube,satin}){
  for(const [x,z] of clusters){
    origin(x,0,z)
    for(const s of [-1,1]){
      part(unit,'#2c3035',0,5.282,s*.32,.061,.638,.053,0,0,0,satin)
      part(unit,'#292c31',0,5.535,s*.32,.322,.108,.14,0,0,0,satin)
    }
    part(unit,'#151a20',0,5.013,0,.564,.112,.93)
    let a=0,h=4.835
    for(let k=0;k<6;k++){
      const tilt=-.057-k*k*.014
      part(unit,'#292b31',a,h,0,.487,.259,.881,0,0,tilt)
      part(unit,'#191b20',a+.243*Math.cos(tilt),h+.243*Math.sin(tilt),0,.036,.219,.839,0,0,tilt)
      for(const s of [-1,1]){
        part(unit,'#474a50',a-.16,h,s*.449,.043,.26,.021,0,0,tilt,satin)
        part(tube,'#777a78',a-.153,h+.054,s*.467,.013,.037,.013,0,Math.PI/2,0,satin)
      }
      if(k===2)part(unit,'#b29a6c',a+.269,h-.018,0,.019,.031,.081,0,0,tilt)
      h-=.297*Math.cos(tilt);a+=.312*Math.sin(tilt)
    }
  }
}
export function hungVolumes(panel){
  for(const [x,z] of clusters){
    panel(x-.288,z-.458,x+.284,z+.458,4.04,5.075)
    panel(x-.73,z-.463,x+.211,z+.463,3.165,4.111)
    for(const s of [-1,1])panel(x-.047,z+s*.32-.035,x+.047,z+s*.32+.035,5.072,5.6)
  }
}

