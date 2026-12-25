// 02:08–02:17 of the school fly-through. Trays are laid in advance, four to
// a table. Keep the surveyed table tops and gap between the paired tables.
const cocoa='#4a443e',lip='#62584b',card='#efe9da'
export function placeSettings({part,unit,tray,tube,dot,satin},index,w,d) {
  for(const row of [-1,1])for(const side of [-1,1]){
    // One service per place. The old fifth tray in the middle could cover
    // the neighbouring chopsticks. Leave a strip for the centre dispenser.
    const x=row*w*.244,z=side*(d*.245)
    const meal=(index+row*5+side*2+16)%11===0
    const r=.012*Math.sin(index*3.7+side)
    part(tray,lip,x,0,z,1,1,1,r,0,0,satin)
    part(unit,cocoa,x,.011,z,.419,.004,.267,r)
    for(let i=-1;i<=1;i+=2)part(unit,'#c09f72',x+.184*side+i*.007,.017,z,.008,.007,.24,r)
    if(!meal){
      part(unit,card,x-.134*side,.014,z+.025*side,.133,.002,.158,r)
      part(unit,'#d3c5a7',x-.134*side,.016,z+.036*side,.133,.002,.002,r)
      continue
    }
    const a=x-.074*side
    part(tube,'#a5a69e',a,.021,z,.127,.016,.127,0,0,0,satin)
    part(tube,card,a,.052,z,.119,.058,.119)
    part(dot,'#eee0c2',a,.089,z,.109,.049,.109)
    const palette=['#d88a41','#486a26','#ddad52','#973e19','#b6bd56']
    for(let j=0;j<12;j++){
      const m=.075*Math.sqrt((j+1)/12)
      part(dot,palette[(index+j)%5],a+m*Math.cos(j*2.4),.132-m*.136,z+m*Math.sin(j*2.4),.021,.013,.023)
    }
    const u=x+side*.101
    part(tube,'#aabcad',u,.059,z,.047,.091,.047)
    part(tube,'#f3eddc',u,.105,z,.047,.008,.047)
    part(tube,'#885635',u,.11,z,.042,.003,.042)
  }
}
