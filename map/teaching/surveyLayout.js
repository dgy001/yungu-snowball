// ygmodel baseline / published / L4-West-C01 ... C03. Convert the C10
// placement axes once. Desk orientation is +90° around GLTF Y, the
// chair backs point toward local -Z. Only C01 omits the SE chair.
export const westGroup=new Set([3049,3051,3053])
export function publishedGroup(id,existing){
 const row=(id-3049)/2
 const pieces=existing.filter(([k])=>['light','board','pin','clock','shade'].includes(k))
 for(const z of [-65.6715+row*8.5,-68.6915+row*8.5]){
   for(const x of [67.9695,68.6495,70.4895,71.1695])pieces.push(['c10Desk',x,z,3])
   for(const x of [69.3085,69.8305,71.8285])for(const side of [-1,1]){
     if(id===3049&&x===71.8285&&z> -66&&side===1)continue
     pieces.push(['c10Chair',x,z+side*.29,x===69.8305?3:1])
   }
 }
 // Keep the low storage under the pin wall, away from the shared glass.
 const [x,z,q]=[[69.85,-72.021,1],[69.52,-55.286,3],[70.01,-46.484,3]][row]
 pieces.push(['locker',x,z,q])
 return pieces
}
export function componentHits(kind,box){
 if(kind==='c10Desk'){
  box(0,0,1.18,.64,.707,.747)
  for(const s of [-1,1])for(const j of [-1,1])box(.506*s,.256*j,.057,.057,0,.715)
 }else{
  box(0,0,.416,.448,.36,.438)
  box(0,-.204,.416,.04,.419,.757)
  for(const s of [-1,1])for(const j of [-1,1])box(.174*s,.154*j,.031,.031,0,.382)
 }
}
// Preserve the indexed geometry, original enamel and steel. Feed the
// normal teaching renderer so room visibility, light and batching agree.
export function drawComponent(source,chair,part){
 source.traverse(m=>{
  if(!m.isMesh)return
  part(m.geometry,m.material.color,0,chair?.3789:.3735,0,1,1,1,m.material.metalness>.4?5:0)
 })
}
