import * as T from 'three'

// Draw each original print once. Geometry is in world metres, including
// folding, roll and pitch. A shared sheet stays below one draw per display
// group. No film frames, names or photographs are bundled in the game.
export function printRoom(w=2048,h=2048,glow=.22) {
  const sheet=document.createElement('canvas')
  sheet.width=w; sheet.height=h
  const g=sheet.getContext('2d'), rects=new Map()
  let left=0,top=0,line=0
  function ink(key,width,height,paint) {
    if(rects.has(key))return key
    if(left+width>w){left=0;top+=line;line=0}
    if(width>w||top+height>h)throw Error('Print sheet full: '+key)
    rects.set(key,[left,top,width,height])
    g.save()
    g.translate(left,top)
    g.beginPath();g.rect(0,0,width,height);g.clip()
    g.lineJoin='round';g.lineCap='round'
    paint(g,width,height)
    g.restore()
    left+=width;line=Math.max(line,height)
    return key
  }
  const map=new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mat=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,
    emissiveIntensity:glow,roughness:.79,alphaTest:.39})
  function batch(root,name) {
    const pts=[],tex=[],idx=[],m=new T.Object3D(),v=new T.Vector3()
    function face(key,x,y,z,width,height,yaw=0,roll=0,pitch=0,fold=0) {
      const [a,b,c,d]=rects.get(key)
      m.position.set(x,y,z);m.rotation.set(pitch,yaw,roll,'YXZ');m.updateMatrix()
      const segments=fold?32:1
      for(let j=0;j<=segments;j++){
        const u=j/segments, at=pts.length/3
        for(let k=0;k<2;k++){
          const sag=fold*(.77*Math.sin(u*23.19+k*.35)+.26*Math.sin(u*38.17))
          v.set(width*(u-.5),height*(k-.5)-fold*Math.sin(Math.PI*u),sag*(1-.5*k)).applyMatrix4(m.matrix)
          pts.push(v.x,v.y,v.z);tex.push((a+2+(c-4)*u)/w,1-(b+2+(d-4)*(1-k))/h)
        }
        if(j)idx.push(at-2,at,at-1,at-1,at,at+1)
      }
    }
    function finish() {
      if(!idx.length)return
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
      geo.setIndex(idx);geo.computeVertexNormals()
      const mesh=new T.Mesh(geo,mat)
      mesh.name=name;mesh.receiveShadow=true
      root.add(mesh)
    }
    return {face,finish}
  }
  return {ink,batch}
}
export function text(g,s,x,y,size,colour,weight=600,align='left',width=2000) {
  g.font=weight+' '+size+'px "Helvetica Neue","PingFang SC","Microsoft YaHei",sans-serif'
  g.fillStyle=colour;g.textAlign=align;g.fillText(s,x,y,width)
}
export function disc(g,x,y,r,c){
  g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
}
export function line(g,c,d,...pts) {
  g.strokeStyle=c;g.lineWidth=d;g.beginPath()
  for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
  g.stroke()
}
export function path(g,c,data) {
  g.fillStyle=c;g.fill(new Path2D(data))
}
