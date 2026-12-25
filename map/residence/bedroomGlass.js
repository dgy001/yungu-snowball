import {loungeGlass} from './loungeGlass.js'
// The residence bedroom leaves are modelled fully open. Their sills
// were baked, while the glass standing across the common room was not.
// Endpoints on the glass at eye height, X/Z in metres. The door passage
// is perpendicular to this panel. Never fill its original frame.
import {residenceHeights} from './floors.js'
import {pointOf,edits} from '../../src/patch.js'

export const bedroomGlass = [
  [166.5537,25.53,166.0266,25.8257],
  [168.6236,29.3905,168.1581,29.7974],
  [175.0792,37.9736,174.632,38.4097],
  [178.1278,40.9278,177.7741,41.4457],
  [182.364,44.241,181.9916,44.7479],
  [185.9255,46.4656,185.6555,47.0389],
  [189.2366,48.1518,188.9299,48.7067],
  [193.1308,49.7214,192.9414,50.323],
  [197.5698,51.0269,197.3522,51.621],
  [201.7333,51.8278,201.6357,52.4439],
  [213.225,52.0998,213.1694,52.7169],
  [217.5639,51.5052,217.6306,52.1003]
]
export function fitBedroomGlass(jambs,changed,read,reserved){
  fitPanels(bedroomGlass,residenceHeights.slice(1),2.1)
  fitPanels(loungeGlass,[.125],1.95)
  function fitPanels(panels,levels,height){
    for(const [ax,az,bx,bz] of panels){
      const length=Math.hypot(bx-ax,bz-az)
      const tx=(bx-ax)/length,tz=(bz-az)/length
      // One complete physics substep across the thin diagonal panel, and
      // only the actual stile at each end. Sub-cell cutoffs preserve the turn.
      const normal=.112*(Math.abs(tx)+Math.abs(tz))
      for(let i=Math.floor(4*(Math.min(ax,bx)-.4));i<=4*(Math.max(ax,bx)+.4);i++){
        for(let j=Math.floor(4*(Math.min(az,bz)-.4));j<=4*(Math.max(az,bz)+.4);j++){
          const key=i+200+(j+1000)*1200
          const [x,z]=pointOf(key)
          const along=(x-ax)*tx+(z-az)*tz
          if(along<-.26||along>length+.26||Math.abs((x-ax)*tz-(z-az)*tx)>normal+.18)continue
          const floors=levels.filter(h=>!reserved(key,h,h+height))
          const previous=jambs.get(key),base=read(x,z)
          const ops=floors.map(h=>({type:'collider',min:[x,h+.03,z],max:[x,h+height,z]}))
          const cache=new Map()
          function panel(u,v){
            const col=previous?previous(u,v):base
            const d=(u-ax)*tx+(v-az)*tz
            if(d<-.062||d>length+.062||Math.abs((u-ax)*tz-(v-az)*tx)>normal||!ops.length)return col
            if(!cache.has(col))cache.set(col,edits(ops,()=>col).get(key))
            return cache.get(col)
          }
          const centre=panel(x,z)
          if(centre!==base)changed.set(key,centre)
          jambs.set(key,panel)
        }
      }
    }
  }
}
