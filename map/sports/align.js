// Reverse the baked displacement of the covered driveway. The parent GLB
// also holds the entire stadium, including the unshifted track and stands.
export function alignDrive(root) {
  root.getObjectByName('Field_Sign_143').position.x -= 4.8
  for (const name of ['Field_Structures','Lanes']) {
    const mesh=root.getObjectByName(name), g=mesh.geometry
    const p=g.getAttribute('position')
    const ix=g.index.array, keep=[], shift=new Float32Array(p.count)
    let gate=0,closure=0
    for(let n=0;n<ix.length;n+=3){
      const a=ix[n], b=ix[n+1], c=ix[n+2]
      const z0=Math.min(p.getZ(a),p.getZ(b),p.getZ(c)), z1=Math.max(p.getZ(a),p.getZ(b),p.getZ(c))
      if(z0>35.2 && z1<72.5) {
        const x0=Math.min(p.getX(a),p.getX(b),p.getX(c)), x1=Math.max(p.getX(a),p.getX(b),p.getX(c))
        const ramp=x0>47.6 && x1<55.811
        // The old solid end cap is completely inside the new passage.
        if(ramp && z0>35.35 && z1<35.56 && x0>48.3 && x1<55.5 &&
           Math.max(p.getY(a),p.getY(b),p.getY(c))<.7){
          closure++
          continue
        }
        if(name==='Field_Structures' && x0>43.38 && x1<47.5 && z0>36 && z1<70.5 &&
           Math.min(p.getY(a),p.getY(b),p.getY(c))>=-.06) {
          shift[a]=shift[b]=shift[c]=((x0+x1)*.5)-41.12
        }
        if(ramp || (x0>44.9 && x1<47.4 && z0>71.29)) {
          shift[a]=shift[b]=shift[c]=ramp?4.8:3.24
          if(ramp)gate++
        }
      }
      keep.push(a,b,c)
    }
    if(name==='Field_Structures' && (gate!==8314 || closure!==12))
      throw Error('Unexpected driveway geometry '+gate+' / '+closure)
    for(let j=0;j<shift.length;j++) if(shift[j]) p.setX(j,p.getX(j)-shift[j])
    if(closure)g.setIndex(keep)
    g.computeBoundingBox()
    g.computeBoundingSphere()
  }
}
