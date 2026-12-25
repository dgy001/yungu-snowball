// Local mesh ids, not school numbers. These are short side rooms on floors
// with narrow pairs of shared work bays. There is no evidence for a pupil
// lectern or a class timetable here. The assignment is provisional.
export const smallSuites=new Set([2062,3013,3029])
export function sharedLayout(f,i,role,items) {
  if(!smallSuites.has(f*1000+i))return [role,items]
  const glazed=i===62||i===13||i===29
  return ['team',items.flatMap(([k,x,z,...args])=>{
    if(glazed){
      // The doorway is at the west end. A tall filing unit against
      // these south panes would close off the turn into the shared aisle.
      if(k==='locker'&&x>79)return []
      if(k==='study'){
        z-=i===13?.24:.265
        if(i===13 && x<76)x-=.274
      }
      if((k==='locker'||k==='shelf')&&x<76)x+=.395
      if(k==='shelf')k='locker'
    }
    return [[k==='study'?'island':k==='locker'?'console':k==='shelf'?'library':k,x,z,...args]]
  })]
}
// Keep the survey item (including its extent and front orientation).
// Resolve to an actual furniture type before building any mesh or collider.
export function sharedPiece(role,type){
  if(role==='read'||role==='hall'||role==='talk'||role==='team'){
    const reading=role==='read'
    if(type==='board')return reading?'folioWall':'planningWall'
    if(type==='study'||type==='group')return reading?'oakTable':'forumTable'
    if(type==='lectern')return reading?'bookTrolley':'mediaUnit'
  }
  return type
}
