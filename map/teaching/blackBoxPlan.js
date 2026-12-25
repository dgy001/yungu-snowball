// Film 03:03–03:20. No fixed seats or stage. Both real openings, the
// shallow diagonal wall and the south glazing are kept. Blackout cloth
// sits just inside the glazing rather than replacing it with a solid wall.
export const blackBoxBounds=[50.902,-115.329,67.74,-98.015]
export const rigRows=[52.302,54.988,57.882,60.85,63.71,66.068]
export const rigStart=-114.88,rigEnd=-98.795
export const blackBoxItems=[
 ['plant',63.88,-98.75,2],
 ['monitor',51.51,-104.408,0],
 ['monitor',51.51,-110.577,0],
 ['monitor',66.73,-112.508,2],
 ['monitor',66.73,-102.593,2],
 ['mixer',63.31,-115.098,1],
 ['case',64.532,-115.033,1],
 ['case',61.95,-115.302,1],
 ['pa',52.028,-115.202,1],
 ['pa',52.025,-98.738,3],
 ['blackout',54.901,-98.101,3,7.16],
]
export function blackBoxVolumes(k,n,box){
 if(k==='plant')box(0,0,.38,.38,0,.593)
 if(k==='monitor')box(0,0,.574,.784,.016,.466)
 if(k==='pa'){
    box(0,0,.46,.46,.012,.124)
    box(0,0,.047,.047,.124,1.688)
    box(0,0,.42,.474,1.481,2.244)
 }
 if(k==='blackout')box(0,0,.135,n,.037,3.759)
 if(k==='case')box(0,0,.588,.726,.081,.825)
 if(k==='mixer'){
    box(0,0,.69,1.449,.738,.897)
    for(const s of [-1,1])box(0,s*.637,.461,.06,.04,.746)
 }
}
