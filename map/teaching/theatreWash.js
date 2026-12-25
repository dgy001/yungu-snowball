// Returns measured from the teaching mesh at the theatre stairs.
// Auxiliary basins and fixtures are estimates. Keep the original curved
// mosaic, plumbing spine and window openings; no new through-doors.
export const basins=[
 [1,66.26,-87.59,1],
 [2,66.43,-87.59,1],[3,66.43,-87.59,1]
]
export const endWalls=[2,3].map(f=>[f,60.04,-73.986,3])
export const wallBowls=endWalls.flatMap(([f,x,z,q])=>[-.345,.345].map(s=>[f,x+s,z-.397,q]))
export function placeTheatreWash(stage,stories){
 for(const [f,x,z,q]of basins)stage('recessBasin',0,x,stories[f],z,q)
 for(const [f,x,z,q]of endWalls)stage('wetReturn',0,x,stories[f],z,q)
 for(const [f,x,z,q]of wallBowls)stage('china',0,x,stories[f],z,q)
 // Public side of structural returns, never the door leaf.
 for(const f of [1,4]){
   stage('washEntry',1,65.952,stories[f],-82.99,.036)
   stage('washEntry',0,67.943,stories[f],-78.15,0)
 }
 for(const f of [2,3]){
   stage('washEntry',1,65.86,stories[f],-84.636,0)
   stage('washEntry',0,65.343,stories[f],-76.637,0)
 }
}
export function theatreWashSolids(put,stories){
 for(const [f,x,z,q]of basins){
   put(x,stories[f],z,q,.245,0,.49,1.54,.065,.89)
   put(x,stories[f],z,q,.046,0,.092,1.53,.89,2.47)
 }
 for(const [f,x,z,q]of wallBowls){
   put(x,stories[f],z,q,-.13,0,.49,.432,.29,.82)
   put(x,stories[f],z,q,-.28,0,.178,.39,.82,1.11)
 }
 for(const [f,x,z,q]of endWalls){
   put(x,stories[f],z,q,.286,0,.551,.032,.227,1.39)
   put(x,stories[f],z,q,.048,0,.096,1.37,0,1.55)
 }
}
export function wetMillwork(type,id,{part,tube,rounded,box,detail},marker){
 const white='#faf9f1',oak='#cfac82',edge='#887460',steel='#a9b3b7',dark='#435156'
 if(type==='washEntry'){
   const ink=id?'#b6757a':'#52798d'
   box(ink,.011,1.36,0,.022,2.72,.497,6)
   box('#fcf5da',.024,2.65,0,.015,.026,.496,3)
   box(steel,.027,.059,0,.02,.118,.495,5)
   marker(id,{box:(c,x,y,z,...a)=>box(c,x+.029,y+1.52,z,...a),
     part:(g,c,x,y,z,...a)=>part(g,c,x+.029,y+1.52,z,...a)})
   return
 }
 if(type==='wetReturn'){
   box('#9baeb1',.031,.786,0,.061,1.57,1.374,7)
   for(let j=-2.5;j<=2.5;j++)box(Math.floor(j)%2?'#b4c7c6':'#c3d1d1',.064,.803,j*.227,.012,1.466,.223,7)
   box('#f7f6ee',.054,1.578,0,.112,.043,1.374,7)
    { 
     part(rounded,'#ecede8',.283,.836,0,.554,1.14,.035,7)
     box(steel,.076,.799,0,.042,.957,.053,5)
     box(steel,.552,.84,0,.02,1.091,.042,5)
   }
   box('#a6a4a1',.175,.056,0,.352,.011,1.374,5)
   for(let j=-8;j<=8;j++)box(dark,.19,.064,j*.074,.231,.006,.016)
   box('#eee9db',.215,2.544,0,.436,.116,1.374,7)
   box('#fff1c7',.37,2.479,0,.085,.024,1.284,3)
   return
 }
 box('#e6e0d5',.021,1.217,0,.042,2.42,1.534,7)
 box(edge,.246,.416,0,.429,.706,1.51,1)
 box(dark,.254,.061,0,.392,.12,1.46)
 for(let i=-1;i<=1;i++)box(oak,.457,.413,i*.5,.013,.568,.496,1)
 box(white,.252,.745,0,.486,.071,1.54,7)
 for(const x of [.105,.461])box(white,x,.806,0,x<.2?.19:.073,.109,1.54,7)
 for(const s of [-1,1])box(white,.309,.806,s*.741,.348,.109,.058,7)
 box('#c3d0cf',.308,.781,0,.237,.008,1.418,7)
 for(const s of [-1,1]){
   const z=s*.369
   // Satin privacy glass. Never sample a mirror belonging to a different room.
   part(rounded,edge,.055,1.554,z,.057,.998,.672,5)
   part(rounded,'#adbec1',.086,1.554,z,.017,.956,.636,5)
   tube(steel,.142,.953,z,.042,.196,5)
   part(rounded,steel,.221,1.037,z,.203,.038,.044,5)
   tube(dark,.307,.795,z,.054,.011,5)
   box('#fff1d2',.092,1.574,z+s*.34,.019,.83,.019,3)
 }
 box('#f7f2ea',.224,2.346,0,.471,.108,1.553,7)
 box('#fff5cc',.388,2.285,0,.061,.024,1.421,3)
 part(rounded,white,.122,1.23,0,.117,.23,.102,7)
 box(dark,.183,1.226,0,.006,.099,.019,5)
 detail(true)
 for(let n=0;n<3;n++)box(edge,.474,.663,(n-1)*.5,.022,.018,.123,5)
}
