// Visitor lounge, 0:05–0:09. Only the coffee furniture is fitted by eye.
// The top is 1.035 m and the three sided glass vitrine stays in place.
export const islands=[
  [22.53,-117.36,-.184],
  [22.92,-112.062,.146]
]
export const chairs=islands.flatMap(([x,z,a],i)=>[-1,1].map(sign=>[
  x-Math.sin(a)*sign*.783,z+Math.cos(a)*sign*.783,
  a+(sign>0?Math.PI:0),i
]))
export const appliances=[
  [15.587,-112.198,.663,.584,.398,.456],
  [17.638,-110.377,.83,.684,.428,.475],
  [18.191,-109.755,.867,.244,.306,.574],
]
export const fascia=[24.602,2.422,-108.626]
export const menu=[15.689,1.874,-109.179,.77]
// Leading edge of the bent laminated beam, before the pendant globes.
export const trim=[
  [13.564,-111.661],[13.869,-111.466],[14.165,-111.265],[14.461,-111.056],
  [14.745,-110.843],[15.03,-110.623],[15.307,-110.396],[15.576,-110.166],
  [15.846,-109.926],[16.108,-109.682],[16.361,-109.435],[16.612,-109.18],
  [16.858,-108.919],[17.10,-108.65],[17.333,-108.38],[17.562,-108.102],[17.783,-107.822]
]
// Midpoints between the two curved noses of the 60 cm worktop. The
// original finish left holes in the quarter-metre collision columns.
export const worktop=[
  [15.116,-112.548],[15.581,-112.209],[16.036,-111.857],[16.481,-111.489],
  [16.914,-111.108],[17.338,-110.712],[17.739,-110.312],[18.137,-109.893],
  [18.523,-109.443]
]
export function visitorSolids(){
  const out=[]
  function rect(x,z,y,w,d,h){
    out.push({type:'collider',min:[x-w*.5,y,z-d*.5],max:[x+w*.5,y+h,z+d*.5]})
  }
  for(const [x,z] of islands)rect(x,z,0,.55,.55,.57)
  for(const [x,z,a] of chairs){
    rect(x,z,.036,.548,.485,.417)
    rect(x+Math.sin(a)*.212,z-Math.cos(a)*.212,.348,.53,.099,.485)
  }
  // Slim strips track the rotated machine feet. They must not make an
  // invisible rectangular wall between the customer and the serving hatch.
  for(const [x,z,a,w,d,h] of appliances){
    for(let i=-w/2+.038;i<w/2;i+=.076)for(let j=-d/2+.037;j<d/2;j+=.074){
      rect(x+i*Math.cos(a)-j*Math.sin(a),z+i*Math.sin(a)+j*Math.cos(a),1.034,.075,.073,h)
    }
  }
  for(let j=1;j<worktop.length;j++){
    const [x,z]=worktop[j-1],[u,v]=worktop[j]
    for(let i=0;i<8;i++)rect(x+(u-x)*i/8,z+(v-z)*i/8,0,.366,.366,1.032)
  }
  rect(24.647,-108.626,2.113,.092,3.907,.632)
  for(let i=-6;i<=6;i++)rect(menu[0]+i*.065,menu[2]+i*.063,1.52,.101,.101,.719)
  return out
}
