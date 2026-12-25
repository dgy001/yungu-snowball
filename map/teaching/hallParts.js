// Game-made papers on the piers. No contact sheets or personal information.
export function hallParts(type,v,{box,detail,part,rounded}){
  if(type==='collection'){
    box('#39424a',.211,.037,0,.329,.074,1.026)
    for(let j=0;j<3;j++){
      const z=.368*(j-1),paint=['#325da1','#89b3bd','#666979'][j]
      box(paint,.217,.406,z,.416,.693,.363)
      box('#303c43',.218,.74,z,.429,.042,.366)
      box(paint,.222,.752,z,.423,.026,.364)
      part(rounded,'#292e35',.204,.765,z,.157,.006,.262)
      box('#f6eee4',.427,.533,z,.006,.111,.185,7)
      box(paint,.431,.543,z,.003,.062,.065)
      detail(true)
      box('#405160',.432,.493,z,.005,.008,.113)
      box('#cbd4d3',.433,.62,z,.009,.014,.09,5)
      box('#232f39',.427,.627,z,.004,.02,.104)
      detail(false)
    }
  }else{
    box('#454d56',.025,1.63,0,.045,2.982,.555,2)
    box('#515963',.051,1.886,0,.008,2.344,.534,2)
    // Pole-mounted work, texture index 110..117 of the project gallery.
    for(const [j,u,h,w,d,roll]of [[0,-.073,2.196,.316,.259,-.083],[1,.069,1.765,.377,.304,.142],[2,-.075,1.305,.295,.241,.018]]){
      const k=(v*3+j)%8
      box('#fbf5e7',.061,h,u,.009,w,d,7,roll)
      box('#fffefa',.067,h,u,.004,w*.904,d*.878,110+k,roll)
      box(['#e4bc63','#c96b5a','#919e8e'][k%3],.073,h+w*.498,u,.005,.032,.098,2,roll+.089)
    }
    detail(true)
    for(const s of [-1,1])box('#232b32',.055,1.631,s*.266,.021,2.966,.007,5)
  }
}
