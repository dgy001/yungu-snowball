// A room is also visible from the court below and from the wing opposite.
// Use actual slabs for occlusion (deckVisibility), never just the storey of
// the camera. Keep the suspended fittings and their supports in the same tier.
const structure = new Set([
  'gallery','plenum','batten','soffit','studioGrid','gymCoffering','windowFins',
  'linear','light','wire','air','track','spot','hatch','reveal','grille',
  'taskLight','panelLight','cable','cove','screenTop','hallHead','oakHead',
  'oakFrame','oakJamb','oakLeaf','folds','shade','artRail','sheet','journal',
  'writable','teachingWall','presentation','planningWall','researchRail','pin',
  'returnBay','returnUnit','upperSign','caseBack','pullDown',
])

export function roomSight(type,detail,atrium=false) {
  if (detail) return {max:15,local:true,cloth:false}
  if (structure.has(type))
    return {max:152,local:false,cloth:type==='folds'||type==='shade'}
  const close = type==='bowl' || type==='returnFrame' || type==='roll'
  return {max:close?32:71,local:!atrium,cloth:false}
}

// 0: hidden, 1: original survey, 2: distant pleats. A single decision
// drives both cloth draws; a curtain never doubles up or vanishes between tiers.
export function roomBand(rule,detail,p,center) {
  const d2=center.distanceToSquared(p)
  if (d2>rule.max*rule.max) return 0
  if (rule.local) {
    const dy=Math.abs(p.y-center.y)
    if (detail && dy>3.6) return 0
    if (dy>5.6 && d2>135 && p.x<143 && p.z< -8 && p.y<21 && p.y>0) return 0
  }
  return rule.cloth && d2>28*28 ? 2 : 1
}
