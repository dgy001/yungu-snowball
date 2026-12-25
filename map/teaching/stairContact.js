import {measuredRuns} from './measuredRuns.js'
import {pointOf} from '../../src/patch.js'

// Stair profiles in the two local survey axes, as in treadPlan. In one
// 25 cm column the two ends of a shoe can lie on different steps. Keep
// the supporting slab, its soffit, and every other storey independent.
const skew = .0019446
const pad = .125 * (1 + skew)

function align(col, height) {
  // Only move a walkable top already within the height of two risers
  // plus the vertical rounding in the old grid. Do not cut through walls, guardrails or a lintel.
  let i = col.length - 1
  while (i >= 1 && col[i - 1] > height + 1.04) i -= 2
  if (i < 1 || Math.abs(col[i] - height) > .411) return col
  if (i >= 3 && col[i - 2] >= height - .001) return col
  const next = col.slice()
  next[i - 1] = Math.min(next[i - 1], height)
  next[i] = height
  return next
}

export function fitMainStairs(jambs, changed, read, protectedSpan, index) {
  const cells = new Map()
  for (const [axis, left, right, start, end, foot, head, count] of measuredRuns) {
    const low = Math.min(start,end), high = Math.max(start,end)
    const run = {axis, left:left+.1, right:right-.1, start, low, high,
      scale:count/(end-start), foot, rise:(head-foot)/(count-1), count}
    const a = axis ? left : low, b = axis ? right : high
    const c = axis ? low : left, d = axis ? high : right
    // Account for the rotation before rounding to the base grid.
    for (let x=Math.floor(4*(a-skew*d)); x<=Math.ceil(4*(b-skew*c)); x++) {
      for (let z=Math.floor(4*(c+skew*a)); z<=Math.ceil(4*(d+skew*b)); z++) {
        const k=index(x/4,z/4)
        if (jambs.has(k) || protectedSpan(k,foot-.28,head+1.04)) continue
        const u=(x+skew*z)/4, v=(z-skew*x)/4
        const along=axis?v:u, across=axis?u:v
        if (along<low-pad || along>high+pad || across<run.left-pad || across>run.right+pad) continue
        if (!cells.has(k)) cells.set(k,[])
        cells.get(k).push(run)
      }
    }
  }
  for (const [k,runs] of cells) {
    const [x,z] = pointOf(k)
    const base = read(x,z)
    const cache = new Map([[0,base]])
    // Several floors can have runs above the same position. Memoise just
    // the combinations reached, without allocating in a repeated query.
    function column(x,z) {
      const u=x+skew*z, v=z-skew*x
      let code=0
      for (const r of runs) {
        const s=r.axis?v:u, t=r.axis?u:v
        code*=32
        if (s<r.low || s>=r.high || t<r.left || t>r.right) continue
        code+=1+Math.min(r.count-1,Math.floor((s-r.start)*r.scale))
      }
      if (cache.has(code)) return cache.get(code)
      let col=base, rest=code
      for (let j=runs.length-1;rest>0;j--) {
        const i=rest%32, r=runs[j]
        if (i) col=align(col,r.foot+(i-1)*r.rise)
        rest=Math.floor(rest/32)
      }
      cache.set(code,col)
      return col
    }
    jambs.set(k,column)
    changed.set(k,column(x,z))
  }
}

// The learning centre has two rail layouts that cannot be represented
// by the rectangular main strips. Follow .028/.042/.037 up the angled
// shelving and .023/.022 around the adjacent folding stair.
function galleryLevel(x,z){
  const u=x+skew*z,v=z-skew*x
  if(v< -117.07){
    if(v< -123.035 || z> -117.50+.10716*(x-50)||u>50.27425||u<21.8742)return
    if(u>38.7942){
      const n=u>41.8742?Math.min(17,Math.ceil((50.2742-u)/.28)):17+Math.ceil((41.8742-u)/.28)
      return 5.8+4.3*n/29
    }
    const n=u>25.7742?Math.max(0,Math.min(15,Math.ceil((34.0742-u)/.28))):
      Math.min(29,15+Math.ceil((25.7742-u)/.28))
    return 10.1+4.3*n/30
  }
  if(u<22.25||u>24.90||v> -109.29||v< -115.383)return
  if(u<=23.45)return 5.8+4.3/29*Math.min(17,Math.ceil((v+115.383)/.28))
  if(u>=23.70 && v>=-114.543)return 5.8+4.3/29*(17+Math.max(0,Math.ceil((-111.463-v)/.28)))
}
export function fitGalleryStairs(jambs,changed,read,protect,index){
  for(let i=88;i<=203;i++)for(let j=-493;j<=-436;j++){
    const x=i*.25,z=j*.25
    if(z>-117&&x>25.3)continue
    const k=index(x,z),base=read(x,z),exact=jambs.get(k)
    const cache=new WeakMap()
    function column(px,pz){
      const orig=exact?exact(px,pz):base
      const h=galleryLevel(px,pz)
      if(h===undefined||protect(k,h-.19,h+1.05))return orig
      // The painted edge of a shelf and the rails are not stairs.
      // Fit only the existing support. Keep solid spans in front of it.
      let variants=cache.get(orig)
      if(!variants)cache.set(orig,variants=new Map())
      if(!variants.has(h)){
        let j=orig.length-1
        while(j>0&&orig[j-1]>h+.29)j-=2
        let result=orig
        if(j>0&&Math.abs(orig[j]-h)<.29&&
           (j<3||orig[j-2]<h)&&(j+1>=orig.length||orig[j+1]>h)){
          result=orig.slice()
          result[j-1]=Math.min(result[j-1],h)
          result[j]=h
        }
        variants.set(h,result)
      }
      return variants.get(h)
    }
    if(![[x,z],[x-.125,z-.125],[x+.125,z-.125],[x-.125,z+.125],[x+.125,z+.125]]
      .some(([x,z])=>galleryLevel(x,z)!==undefined))continue
    jambs.set(k,column)
    changed.set(k,column(x,z))
  }
}
