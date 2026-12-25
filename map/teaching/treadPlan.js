// CampusScene, material 52. Coordinates follow the skew of the teaching
// block. Each bank lists its cross span, the foot of the first restored
// face and the right edge / height of each horizontal surface, in metres.
// Store both sides of each seam so a player never stands on a false bridge
// or a slab several metres below the visible step.
export const thresholds = [
  [0,-123.083,-121.133,7.914, 8.194,-.445, 8.474,-.297, 8.754,-.148],
  [0,-72.683,-70.783,58.674, 58.815,-.15, 59.095,-.295, 59.375,-.44],
  [0,-97.883,-95.983,34.214, 34.494,-.436, 34.774,-.293],
  [0,-97.883,-95.983,38.044, 38.324,-.293, 38.604,-.436],
  [1,58.975,60.873,-95.363, -95.083,-.445, -94.803,-.297, -94.523,-.148],
  [0,-165.083,-163.183,71.034, 71.314,-.445, 71.594,-.297, 71.874,-.148],
  [0,-37.283,-32.783,131.574, 131.874,-.429, 132.174,-.286, 132.474,-.143],
]
export function fitTreads(changed,read,protectedSpan,index) {
  // Keep the original sidewalls, glass, railings and independent garage.
  // All raised threshold cells are inside solid walls or separate edits.
  for(const [axis,a,b,start,...rise] of thresholds){
    const end=rise.at(-2)
    for(let q=Math.floor(start*4)-2;q<=Math.ceil(end*4)+2;q++)
      for(let r=Math.floor(a*4)-2;r<=Math.ceil(b*4)+2;r++){
        const x=(axis?r:q)/4,z=(axis?q:r)/4
        const u=x+.0019446*z,v=z-.0019446*x
        const cross=axis?u:v,s=axis?v:u
        if(cross<a+.04||cross>b-.04||s<start||s>=end)continue
        const k=index(x,z)
        let j=0
        while(s>=rise[j])j+=2
        const h=rise[j+1],col=read(x,z)
        // The west stair already has a cut at -0.125..0. Preserve
        // the cut and change only the lower, unedited stair underneath.
        if(protectedSpan(k,-.65,h+.002))continue
        let i=0
        while(i<col.length&&col[i+1]<-.65)i+=2
        let last=i
        while(last<col.length&&col[last]<=.02&&col[last+1]<=.022)last+=2
        if(last===i||col[last]<=.07)continue
        // At the west and north entries the first risers rest on the
        // end wall of the tunnel. Retain its full depth, including B1.
        if(col[i]<-1.1 && !(col[i+1]===-.25&&((x===59&&h===-.295)||(x===72&&h===-.148))))continue
        changed.set(k,[...col.slice(0,i),Math.min(col[i],h),h,...col.slice(last)])
      }
  }
}
