import {fillStand} from '../map/sports/standBase.js'
import {fitGroundDoors} from '../map/grounds/groundDoors.js'
import {roofPlantSolids} from '../map/grounds/roofPlantPlan.js'
import { entranceSolids } from '../map/grounds/perimeterPlan.js'
import {southColumn} from '../map/grounds/southContact.js'
import {gearVolumes} from '../map/grounds/equipmentPlan.js'
import {fitStairPortals} from '../map/teaching/stairPortals.js'
import {fitNorthWell} from '../map/teaching/northWell.js'
import {fitRoofDoors} from '../map/teaching/roofThresholds.js'
import {fitMainStairs,fitGalleryStairs} from '../map/teaching/stairContact.js'
import {fitLowSteps,fitBoothBase} from '../map/teaching/lowSteps.js'
import {fitStairCores} from '../map/teaching/stairFit.js'
import {fitTreads} from '../map/teaching/treadPlan.js'
import {fitArcade} from '../map/grounds/arcade.js'
import {blackoutCurtains} from '../map/teaching/curtains.js'
import {matchCourtWalls} from '../map/sports/wallBases.js'
import {boundarySolids} from '../map/grounds/stonework.js'
import {fitBedroomGlass} from '../map/residence/bedroomGlass.js'
import {fitPaving} from '../map/residence/paving.js'
import {inGallery} from '../map/sports/recesses.js'
import {previousBoard,teachingBoardParts} from '../map/teaching/modelClass.js'
import {boardSolids,boardCuts} from '../map/dining/displayAisle.js'
import {servingSolids,servingCuts} from '../map/dining/servingPlan.js'
import {poolGallery} from '../map/sports/poolGallery.js'
import {fitComponents} from '../map/teaching/componentClearance.js'
import {swungColumns} from '../map/teaching/surveyDoors.js'
import {fitReveals} from '../map/teaching/reveals.js'
import {fitDining} from '../map/dining/thresholds.js'
import {shiftDiningColumns} from '../map/dining/entryClearance.js'
import {restoreRain,rainGrade,fitRainSteps} from '../map/sports/rainFloor.js'
import {sidelineVolumes} from '../map/sports/sidelinePlan.js'
import {walkVolumes} from '../map/teaching/walkPlan.js'
import {landmarkVolumes} from '../map/grounds/landmarkPlan.js'
import {playSolids} from '../map/grounds/playLawn.js'
import {structureVolumes} from '../map/grounds/garageShell.js'
import { vehicleVolumes } from '../map/grounds/parkingPlan.js'
import { fitVanityWalls } from '../map/residence/vanityPlan.js'
import {fitAngledNooks} from '../map/teaching/angledNooks.js'
import { hallVolumes,cabinetCuts } from '../map/dining/hallPlan.js'
import { stageVolumes } from '../map/teaching/stage.js'
import { pantryVolumes } from '../map/residence/pantry.js'
import { swimVolumes,startingVolumes } from '../map/sports/swimHall.js'
import { fitThresholds } from '../map/teaching/stallClearance.js'
import {entryColumn,fitEntryGrid} from '../map/grounds/bridgeEntry.js'
import { releaseOldDeck, deckColumn } from '../map/grounds/deckContact.js'
import { netting } from '../map/sports/netting.js'
import { airGaps } from '../map/teaching/thresholds.js'
import { surveyTrack } from '../map/sports/footprint.js'
import { layoutSolids } from '../map/teaching/fitOut.js'
import { addIce } from '../map/grounds/banks.js'
import { addDrive } from '../map/sports/ramp.js'
import { windowColumns } from '../map/residence/windowColumns.js'
import { gardenWalls } from '../map/grounds/gardenWalls.js'
import { fixtures } from '../map/grounds/fixtures.js'
import { returns } from '../map/residence/returns.js'
import { sportsFloor } from '../map/sports/levels.js'
import { formerWalls } from '../map/teaching/openings.js'
import { fabric } from '../map/teaching/fabric.js'
import { service } from '../map/teaching/fixtures.js'
import { lower } from '../map/teaching/lower.js'
import { tiers } from '../map/teaching/auditorium.js'
import { additions } from '../map/grounds/additions.js'
import { loadResidence } from '../map/residence/floors.js'
import { stack as survey } from './land.js'
import { patches } from '../.cache/patches.js'
import { edits, pointOf } from './patch.js'
export const ops = patches.flatMap((p) => p.ops)
// Carve the original first and add new geometry afterwards. This matches rendering order.
const precise=[]
const updated = loadResidence()
surveyTrack(updated,survey)
for (const [key, span] of edits([...formerWalls,...cabinetCuts], survey)) updated.set(key, span)
// Furniture, benches and court markings can sit beneath the existing roof.
for (const patch of [
  returns,
  loadResidence(fixtures),
  loadResidence(gardenWalls),
  loadResidence(windowColumns),
  loadResidence(fabric),
  loadResidence(service),
  loadResidence(additions),
  loadResidence(tiers, -6),
  // Merge furniture with the existing columns before the pool, court and
  // basement are resolved. Do not re-quantize any underlying floor heights.
  edits(layoutSolids(precise), () => []),
  edits([...hallVolumes(), ...pantryVolumes(), ...stageVolumes(), ...swimVolumes(), ...startingVolumes()], () => []),
  edits([...netting,...boundarySolids,...blackoutCurtains], () => []),
  edits([...entranceSolids(), ...roofPlantSolids(), ...playSolids(), ...landmarkVolumes(), ...walkVolumes()], () => []),
])
  for (const [key, extra] of patch) {
    const [x, z] = pointOf(key)
    const source = updated.get(key) ?? survey(x, z)
    if (!source.length) {
      updated.set(key, extra)
      continue
    }
    const merged = []
    for (let j = 0, k = 0; j < source.length || k < extra.length; ) {
      const first = k >= extra.length || (j < source.length && source[j] <= extra[k])
      const a = first ? source[j++] : extra[k++]
      const b = first ? source[j++] : extra[k++]
      if (merged.length && a <= merged.at(-1) + 0.125)
        merged[merged.length - 1] = Math.max(b, merged.at(-1))
      else merged.push(a, b)
    }
    if (merged.length !== source.length || merged.some((v, i) => v !== source[i]))
      updated.set(key, merged)
  }
// Replace both the baked winter plane and its copies in the detail layers.
// The benches belong on the surveyed material, below the old plane.
restoreRain(updated,survey)
shiftDiningColumns(updated,survey)
for(const [key,col] of edits(sidelineVolumes(),(x,z)=>updated.get(Math.round((x+50)*4)+1200*Math.round((z+250)*4))??survey(x,z)))updated.set(key,col)
// Keep basement-only edits out of the ground navigation and roof caches.
// Many adjacent cells share the same upper and lower span records.
const cellKey = (x, z) => Math.round((x + 50) * 4) + Math.round((z + 250) * 4) * 1200
export const subfloor = new Map()
function loadLower() {
  const cache = new Map()
  for (const [key, neg] of loadResidence(lower, -8)) {
    const [x, z] = pointOf(key)
    const prev = updated.get(key) ?? survey(x, z)
    if (!prev.length) {
      subfloor.set(key, neg)
      continue
    }
    if (!cache.has(neg)) cache.set(neg, new Map())
    const pairs = cache.get(neg)
    if (!pairs.has(prev)) pairs.set(prev, neg.concat(prev))
    subfloor.set(key, pairs.get(prev))
  }
}
loadLower()
poolGallery((x,z,wall)=>{
  const key=cellKey(x,z)
  const base=subfloor.get(key)??updated.get(key)??survey(x,z)
  if(base.length&&base[0]<-1.1)throw Error('Unexpected lower floor overlap at '+[x,z])
  subfloor.set(key,[-6,-6,-5.75,wall?-.25:-5.75,...base])
})
releaseOldDeck(updated,survey,cellKey)
fitEntryGrid(updated,survey,cellKey)
addIce((x,z)=>updated.get(cellKey(x,z)) ?? survey(x,z), (x,z,c)=>updated.set(cellKey(x,z),c))
addDrive(
  (x,z) => subfloor.get(cellKey(x,z)) ?? updated.get(cellKey(x,z)) ?? survey(x,z),
  (x,z,col) => {
    const k=cellKey(x,z)
    subfloor.delete(k)
    updated.set(k,col)
  },
)
sportsFloor((x, z, top, prop) => {
  const key = cellKey(x, z)
  const source = subfloor.get(key) ?? updated.get(key) ?? survey(x, z)
  const col = []
  let floor = top
  if (prop && prop[0] <= top + 0.22) floor = Math.max(top, prop[1])
  for (let i = 0; i < source.length; i += 2) {
    const lo = source[i],
      hi = source[i + 1]
    if (hi < -1.07 || (lo < -1.06 && hi < -0.05) || hi > 2.22) col.push([lo, hi])
  }
  col.push([top, floor])
  if (prop && prop[0] > top + 0.22) col.push(prop)
  col.sort((a, b) => a[0] - b[0])
  const merged = []
  for (const [lo, hi] of col) {
    if (merged.length && lo <= merged.at(-1))
      merged[merged.length - 1] = Math.max(hi, merged.at(-1))
    else merged.push(lo, hi)
  }
  updated.set(key, merged)
  subfloor.delete(key)
})
matchCourtWalls(
  (x,z)=>subfloor.get(cellKey(x,z))??updated.get(cellKey(x,z))??survey(x,z),
  (x,z,col)=>{
    const k=cellKey(x,z)
    updated.set(k,col)
    subfloor.delete(k)
  },
)
// Register unchanged stair sections with navigation and minimap. Never
// replace an east gallery column with a plain sports-floor sample.
for(let z=-58; z<=-8.25; z+=.25)for(let x=114.5;x<=135.25;x+=.25){
  if(!inGallery(x,z))continue
  const key=cellKey(x,z)
  let col=subfloor.get(key)??updated.get(key)??survey(x,z)
  // The garage and main surveys terminate at -.25 and 0 respectively.
  // A continuous wall must also stop an eye-level throw at -0.142.
  for(let i=1;i+2<col.length;i+=2){
    if(col[i]===-.25&&col[i+1]===0&&col[i-1]<=-.875&&col[i+2]>=1){
      col=[...col.slice(0,i),...col.slice(i+2)]
      break
    }
  }
  updated.set(key,col)
  subfloor.delete(key)
}
// Cars stay below the sports slab. Merge into the resolved basement
// after loadLower and sportsFloor, preserving negative floor depths.
// Respect the slab above each garage. An overhead member does not
// change the reference floor for the minimap or any parked car.
for(const [key,col] of edits(structureVolumes(),
  (x,z)=>subfloor.get(cellKey(x,z))??updated.get(cellKey(x,z))??survey(x,z)))subfloor.set(key,col)
export const parkingLevels=new Map()
for(const [key,parts] of edits([...vehicleVolumes(),...gearVolumes()],()=>[])){
  parkingLevels.set(key,parts[0])
  const [x,z]=pointOf(key)
  const prev=subfloor.get(key)??updated.get(key)??survey(x,z)
  const col=prev.slice()
  for(let i=0;i<parts.length;i+=2){
    let a=0,b=0,lo=parts[i],hi=parts[i+1]
    while(a<col.length&&col[a+1]<lo-.125)a+=2
    b=a
    while(b<col.length&&col[b]<=hi+.125){
      lo=Math.min(lo,col[b])
      hi=Math.max(hi,col[b+1])
      b+=2
    }
    col.splice(a,b-a,lo,hi)
  }
  subfloor.set(key,col)
}
// A sliding pane stays solid on its parallel track, in front of the fixed pane.
const movedGlass = ops
  .filter((o) => o.type === 'slide')
  .map(({ min, max, offset }) => {
    const z = (min[2] + max[2]) / 2 + 0.068
    return {
      type: 'collider',
      min: [min[0] + offset, min[1], z - 0.013],
      max: [max[0] + offset, max[1], z + 0.013],
    }
  })
const isOpening = (o) => o.type === 'cut' || o.type === 'slide'
// A below-grade repair and an upstairs door can share the very same X/Z.
// Store disjoint spans in the same 1/8 m units that edits actually writes.
const patched = new Map()
function markPatch(key,low,high) {
  let spans = patched.get(key)
  if (!spans) patched.set(key, spans = [])
  spans.push(low,high)
}
function overlapsPatch(key,low,high) {
  const spans = patched.get(key)
  if (!spans) return false
  for (let i=0;i<spans.length;i+=2)
    if (spans[i]<=high && spans[i+1]>=low) return true
  return false
}
// The old easels are part of the bake. Remove those first, so a rounded
// cut is never treated as a solid frame beside the glazed panels.
const prior = (x,z) => subfloor.get(cellKey(x,z)) ?? updated.get(cellKey(x,z)) ?? survey(x,z)
for (const [key,span] of edits([...boardCuts,...previousBoard],prior)) {
  updated.set(key,span)
  subfloor.delete(key)
}
export const changed = edits(
  [...servingCuts,...servingSolids,...swungColumns,...airGaps, ...ops.filter(isOpening), ...movedGlass, ...ops.filter((o) => !isOpening(o))],
  prior,
  markPatch,
)
// Restrict sub-cell corrections only where they intersect an authored edit.
export const hasPatch = (x, z, low=-Infinity, high=Infinity) => overlapsPatch(cellKey(x,z),low,high)
for (const [key, col] of updated) if (!changed.has(key)) changed.set(key, subfloor.get(key) ?? col)
// The tall eastern portico is under the 9.625 m slab, above the old
// 8 m roof cut used by the baked plan. Repaint its original floor only.
for (let z=-131; z<=-116; z+=.25) for(let x=73; x<=89; x+=.25) {
  const key=cellKey(x,z),col=stackBase(x,z)
  if(col.includes(9.625)&&col.includes(0)&&!changed.has(key))changed.set(key,col)
}
fitPaving(changed,stackBase,overlapsPatch)
fitArcade(changed,stackBase,overlapsPatch)
fitTreads(changed,stackBase,overlapsPatch,cellKey)
const jambs = fitThresholds(changed,stackBase,overlapsPatch)
fitAngledNooks(jambs,changed,stackBase,overlapsPatch)
fitVanityWalls(jambs,changed,stackBase,overlapsPatch)
fitDining(jambs,changed,stackBase,overlapsPatch)
fitReveals(jambs,changed,stackBase,overlapsPatch)
fitBedroomGlass(jambs,changed,stackBase,overlapsPatch)
fitComponents([...precise,...boardSolids,...teachingBoardParts],jambs,changed,stackBase,overlapsPatch)
// Only the newly occupied cells should take precedence over the old
// dining contact lookup. Keep exact component footprints in stack().
edits(boardSolids,()=>[],markPatch)
fitStairCores(jambs,changed,stackBase,overlapsPatch)
fitBoothBase(changed,stackBase,overlapsPatch,cellKey)
fillStand(changed,stackBase,overlapsPatch,cellKey)
fitLowSteps(jambs,changed,stackBase,overlapsPatch,cellKey)
fitRoofDoors(jambs,changed,stackBase,overlapsPatch,cellKey)
fitMainStairs(jambs,changed,stackBase,overlapsPatch,cellKey)
fitGalleryStairs(jambs,changed,stackBase,overlapsPatch,cellKey)
fitNorthWell(jambs,changed,stackBase,overlapsPatch,cellKey)
fitRainSteps(jambs,changed,stackBase,overlapsPatch,cellKey)
fitStairPortals(jambs,changed,stackBase,overlapsPatch,cellKey)
fitGroundDoors(jambs,changed,stackBase,overlapsPatch,cellKey)
function stackBase(x, z) {
  const key = cellKey(x, z)
  return changed.get(key) ?? subfloor.get(key) ?? survey(x, z)
}
export function stack(x, z) {
  if(z < -236 && x>61 && x<94) {
    const deck=deckColumn(x,z)
    if(deck)return deck
  }
  if(z < -233.26 && z > -239.45 && x>87.38 && x<93.4){
    const ramp=entryColumn(x,z)
    if(ramp)return ramp
  }
  if(z < -249.87)return southColumn(x,z)
  const key = cellKey(x, z)
  const exact = jambs.get(key)
  return exact ? exact(x, z) : changed.get(key) ?? subfloor.get(key) ?? survey(x, z)
}
export function updateRoof(texture) {
  if (!changed.size) return
  const image = texture.image,
    c = document.createElement('canvas')
  c.width = image.width
  c.height = image.height
  const ctx = c.getContext('2d')
  ctx.drawImage(image, 0, 0)
  const pixels = ctx.getImageData(0, 0, c.width, c.height)
  for (const [k, span] of changed) {
    const h = Math.max(0, Math.min(255, Math.round((span.at(-1) ?? -0.125) * 8) + 1))
    const i = k * 4
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = h
    pixels.data[i + 3] = 255
  }
  ctx.putImageData(pixels, 0, 0)
  texture.image = c
  texture.needsUpdate = true
}
// The ground navigation cache also includes cells next to an edit.
export function refreshEdges(grid, paths, stand, straight, waypoint, extraEdges) {
  const dirty = new Set()
  const touched = new Set()
  for (const k of changed.keys()) {
    const [x, z] = pointOf(k)
    const cell = Math.round(x) + Math.round(z) * 300
    if (touched.has(cell)) continue
    touched.add(cell)
    for (let i = Math.round(x) - 2; i <= Math.round(x) + 2; i++)
      for (let j = Math.round(z) - 2; j <= Math.round(z) + 2; j++)
        if (i >= -46 && i <= 245 && j >= -245 && j <= 86) dirty.add(i + 50 + (j + 250) * 300)
  }
  extraEdges((x, z) => dirty.add(x + 50 + (z + 250) * 300))
  for (const i of dirty) {
    grid[i] = paths[i] = 0
    const col = (i % 300) - 50, row = Math.floor(i / 300) - 250
    const a=waypoint(col,row), {x,z}=a
    if (!stand(x, z, 0)) continue
    for (const [u, v, bit] of [
      [1, 0, 1],
      [0, 1, 2],
      [-1, 0, 4],
      [0, -1, 8],
    ]) {
      const b=waypoint(col+u,row+v)
      if (!stand(b.x, b.z, 0) || !stand((x+b.x)/2, (z+b.z)/2, 0)) continue
      const direct=straight(a,b) && straight(b,a)
      if (direct || (rainGrade(x,z)===undefined && rainGrade(b.x,b.z)===undefined)) grid[i] |= bit
      if (direct) paths[i] |= bit
    }
  }
}
