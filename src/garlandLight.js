import * as T from 'three'

// Bake the low-frequency bounce of the actual string and tree bulbs once.
// Two metres per cell, because the smallest pool of light spans four metres.
// Keep the roof garden separate from the lower courtyard.
export function garlandLight(points, sizes) {
  const width = 150, height = 18, depth = 170
  const light = new Float32Array(width*height*depth)
  for (let i=0; i<sizes.length; i++) {
    const x = (points[i*3]+50)/2-.5
    const y = (points[i*3+1]+4)/2-.5
    const z = (points[i*3+2]+250)/2-.5
    const flux = Math.min(1.6,sizes[i])*.021
    for(let k=Math.max(0,Math.ceil(z-5)); k<=Math.min(z+5,depth-1); k++) {
      for(let j=Math.max(0,Math.ceil(y-5)); j<=Math.min(y+5,height-1); j++) {
        const yz = (k-z)**2+(j-y)**2
        for(let u=Math.max(0,Math.ceil(x-5)); u<=Math.min(x+5,width-1); u++) {
          const d = yz+(u-x)**2
          if(d<25) light[(k*height+j)*width+u] += flux*(1-d/25)**2/(1+.35*d)
        }
      }
    }
  }
  const bytes = Uint8Array.from(light, x=>Math.round(255*x/(.84+x)))
  const texture = new T.Data3DTexture(bytes,width,height,depth)
  texture.format = T.RedFormat
  texture.minFilter = texture.magFilter = T.LinearFilter
  texture.needsUpdate = true
  return texture
}
