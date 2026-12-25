// Half-metre, X/Y/Z. The footprint encloses both courts and all the
// glazed wings. One unsigned byte per cell in eighths of a metre.
export const volume={origin:[-16,-1,-240],size:[512,56,640],cell:.5}

// WebGL2's minimum 3D dimension can be smaller than one campus wing.
// Downsample by the minimum, not the average: thin ceilings still occlude.
export function selectGrid(data,limit,layout=volume){
  const [w,h,d]=layout.size
  if(data.length!==w*h*d)throw Error('Reflection grid dimensions do not match campus')
  if(limit>=Math.max(w,h,d))return {data,size:layout.size}
  const factors=layout.size.map(n=>Math.ceil(n/limit))
  const [dx,dy,dz]=factors
  const size=layout.size.map((n,i)=>Math.ceil(n/factors[i]))
  const [W,H,D]=size
  const cells=new Uint8Array(W*H*D).fill(255)
  for(let z=0;z<d;z++){
    const base=Math.floor(z/dz)*H
    for(let y=0;y<h;y++){
      const row=(base+Math.floor(y/dy))*W
      let i=(z*h+y)*w
      for(let x=0;x<w;x++,i++){
        const k=row+Math.floor(x/dx)
        if(data[i]<cells[k])cells[k]=data[i]
      }
    }
  }
  return {data:cells,size}
}
