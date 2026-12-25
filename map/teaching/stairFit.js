import {cores,strips} from './stairStrip.js'
import {pointOf} from '../../src/patch.js'

// Shared by the club return and both narrow oblique dorm switchbacks.
// A 25 cm column can hit a wall and the middle of a tread at once.
// Each profile describes the occupied stair surface and certified free
// height above it, clipped at the real underside of the following flight.
function above(span,h,clearance){
  const result=[]
  function solid(low,high){
    if(low>high)return
    if(result.length&&low<=result.at(-1))result[result.length-1]=Math.max(result.at(-1),high)
    else result.push(low,high)
  }
  const underside=h-.105,head=h+clearance
  for(let i=0;i<span.length&&span[i]<=underside;i+=2)
    solid(span[i],Math.min(underside,span[i+1]))
  solid(underside,h)
  for(let i=0;i<span.length;i+=2)if(span[i+1]>=head)
    solid(Math.max(span[i],head),span[i+1])
  return result
}
export function fitStairCores(jambs,changed,read,protectedSpan){
  const bytes=atob(strips)
  let cursor=0
  const byte=()=>bytes.charCodeAt(cursor++)
  const word=()=>byte()+byte()*256
  const profiles=Array.from({length:word()},()=>
    Array.from({length:byte()},()=>[word()/1000,word()/1000]))
  for(const [west,north,east,south] of cores){
    const width=(east-west)*32,height=(south-north)*32
    const grid=new Uint16Array(width*height)
    for(let offset=0;offset<grid.length;){
      const n=byte(),id=word()
      if(!n||id>=profiles.length||offset+n>grid.length)throw Error('Invalid stairwell survey')
      grid.fill(id,offset,offset+n)
      offset+=n
    }
    for(let z=north*4;z<=south*4;z++)for(let x=west*4;x<=east*4;x++){
      const key=x+200+(z+1000)*1200
      if(jambs.has(key))continue
      const [u,v]=pointOf(key),span=read(u,v)
      const cx=(u-west)*32,cz=(v-north)*32
      const columns=new Map()
      // Resolve at load. The per-frame query performs a single lookup.
      for(let j=Math.max(0,cz-4);j<=Math.min(height-1,cz+4);j++)
        for(let i=Math.max(0,cx-4);i<=Math.min(width-1,cx+4);i++){
          const id=grid[i+j*width]
          if(!id||columns.has(id))continue
          let col=span
          for(const [h,space] of profiles[id]){
            if(protectedSpan(key,h-.105,h+space))continue
            // Preserve the existing edge contact for the wide club steps
            // where the tread already supports the player and is clear.
            // Only the column shared with the handrail needs a finer cut.
            if(north<0 && !col.some((v,i)=>!(i%2) && v<h+1.115 && col[i+1]>h+.32))continue
            col=above(col,h,space)
          }
          columns.set(id,col)
        }
      if(!columns.size)continue
      function at(x,z){
        const i=Math.round((x-west)*32),j=Math.round((z-north)*32)
        if(i<0||i>=width||j<0||j>=height)return span
        return columns.get(grid[i+j*width])??span
      }
      jambs.set(key,at)
      changed.set(key,at(u,v))
    }
  }
  if(cursor!==bytes.length)throw Error('Unread stairwell survey')
}
