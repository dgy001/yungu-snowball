import {hungVolumes,hungSpeakers} from './concertRig.js'
// Back wall of the stage, in the existing recess. Keep the open exits at
// both ends and the clear strip behind the downstage edge. No image from
// the film is projected into the game.
export const back=25.551, middle=-110.733, deck=-3.743
export const screenWidth=7.402,screenHeight=4.164
const side=4.68
export function stageVolumes(){
  const result=[]
  const panel=(x,z,x1,z1,y,h)=>result.push({type:'collider',min:[x,y,z],max:[x1,h,z1]})
  panel(25.396,middle-3.752,back+.11,middle+3.752,deck,3.01)
  for(const s of [-1,1]){
    const z=middle+s*side
    panel(25.99,z-.939,26.194,z+.939,deck,5.41)
    const wing=middle+s*3.789
    panel(back+.03,wing-.046,26.012,wing+.046,deck,3.096)
  }
  panel(25.458,middle-5.621,26.23,middle+5.621,2.98,5.411)
  panel(30.18,-116.83,30.65,-103.8,4.29,4.78)
  hungVolumes(panel)
  return result
}
export function theatre({origin,part,unit,tube,lit,satin}){
  hungSpeakers({origin,part,unit,tube,satin})
  origin(back,deck,middle)
  // Mask the plaster above the screen and its short returns to the side
  // curtains. The original two door openings stay fully outside the wings.
  part(unit,'#181c2a',.024,3.353,0,.108,6.699,7.506)
  part(unit,'#232631',-.01,2.845,0,.184,4.29,7.506)
  part(unit,'#f7f6ed',.092,2.845,0,.024,screenHeight,screenWidth,0,0,0,lit)
  for(const i of [-1,1]){
    const z=i*side
    part(unit,'#20293b',.248,3.389,3.789*i,.442,6.748,.082)
    part(unit,'#142134',.47,4.574,z,.052,9.144,1.868)
    for(let j=0;j<15;j++){
      const u=z+(j-7)*.121
      part(tube,['#234466','#213f5b','#23425f'][j%3],.531,4.606,u,.096,9.085,.079)
    }
    // Thin brass selvage on the leading edge of the navy velour.
    part(unit,'#a18a64',.627,4.6,z-i*.913,.009,9.087,.017,0,0,0,satin)
  }
  part(unit,'#151c28',.232,6.777,0,.469,.196,7.585)
  part(unit,'#1d344e',.456,7.955,0,.25,2.438,11.23)
  for(let i=-45;i<=45;i++)part(tube,i%3?'#1d3b5e':'#213b56',.57,7.948,i*.122,.098,2.443,.079)
  part(unit,'#b9a072',.663,6.766,0,.018,.026,11.188,0,0,0,satin)
  origin(30.409,4.571,-110.31)
  for(const s of [-1,1]){
    for(const h of [-.143,.143])part(tube,'#303035',s*.157,h,0,.033,13.024,.033,0,Math.PI/2,0,satin)
    for(let j=-12;j<=12;j++)part(unit,'#444346',s*.155,0,j*.51,.042,.585,.041,0,j%2?1.06:-1.06,0,satin)
  }
  for(let j=-4;j<=4;j++){
    const z=j*1.464, pitch=.25
    if(j%2===0)part(tube,'#1d232c',0,.602,z,.026,.876,.026)
    part(unit,'#272b33',0,0,z,.321,.041,.231)
    part(tube,'#22232b',.056,-.235,z,.186,.438,.186,0,0,pitch,satin)
    part(tube,'#484953',.112,-.456,z,.211,.047,.211,0,0,pitch,satin)
    part(tube,'#fff0c7',.12,-.488,z,.164,.021,.164,0,0,pitch,lit)
  }
}
