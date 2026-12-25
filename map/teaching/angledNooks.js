// CampusRestore103/104: the four frames are at +/-45 degrees, with a
// measured 0.727 m clear span and a 2.164 m head. On the quarter-metre
// grid the centre was an island. A straight walk worked but a sprint or
// a route from anywhere off axis could not get through.
import {edits,pointOf} from '../../src/patch.js'
export const nookDoors=[[16.030,-112.518,1],[16.007,-100.586,-1]]
export function fitAngledNooks(jambs,changed,baseColumn,reserved){
 for(const [x,z,s] of nookDoors){
   for(let i=Math.ceil((x-.61)*4);i<=(x+.61)*4;i++)
    for(let j=Math.ceil((z-.61)*4);j<=(z+.61)*4;j++){
      const key=i+200+(j+1000)*1200
      if(jambs.has(key))continue
      const floors=[5.75,10.125].filter(y=>!reserved(key,y,y+2.125))
      if(!floors.length)continue
      const [a,b]=pointOf(key),base=baseColumn(a,b)
      const modify=(type)=>edits(floors.map(y=>({type,min:[a,y,b],max:[a,y+2.124,b]})),()=>base).get(key)
      let open,trim
      function at(u,v){
        const side=Math.abs(u-x+s*(v-z))*Math.SQRT1_2
        const depth=Math.abs(u-x-s*(v-z))*Math.SQRT1_2
        if(side<.362&&depth<.398)return open??=modify('cut')
        if(side>=.362&&side<=.476&&depth<.128)return trim??=modify('collider')
        return base
      }
      const col=at(a,b)
      if(col!==base)changed.set(key,col)
      jambs.set(key,at)
    }
 }
}
