import fs from 'node:fs'
import { createHash } from 'node:crypto'

export async function compileEdges(files) {
  const name='.cache/edges.js', digest=createHash('sha256')
  for (const f of [
    ...files.filter(f=>/\.(?:js|mjs|json)$/.test(f)),
    ...['campus','core','land','motion','patch','paths','terrain'].map(f=>'src/'+f+'.js'),
    '.cache/patches.js',
  ]) digest.update(f).update(fs.readFileSync(f))
  const id='// '+digest.digest('hex')+'\n'
  if (fs.existsSync(name) && fs.readFileSync(name,'utf8').startsWith(id)) return
  const {grid,paths}=await import('../../src/paths.js')
  const {rebuild}=await import('./walkways.js')
  const original=grid.slice(), prev=paths.slice()
  rebuild(grid,paths)
  // A sparse, lossless delta keeps the shared base unchanged.
  const edits=[]
  for(let i=0;i<grid.length;i++){
    if(grid[i]!==original[i]||paths[i]!==prev[i]) {
      edits.push(i&255,(i>>8)&255,i>>16,grid[i]+paths[i]*16)
    }
  }
  const delta=Buffer.from(edits).toString('base64')
  const text=id+`import {grid as base,paths as foot} from '../src/paths.js'
export const grid=base.slice(),paths=foot.slice()
const bytes=atob('${delta}')
for(let p=0;p<bytes.length;p+=4) {
  const i=bytes.charCodeAt(p)+256*bytes.charCodeAt(p+1)+65536*bytes.charCodeAt(p+2)
  const bits=bytes.charCodeAt(p+3)
  grid[i]=bits&15;paths[i]=bits>>4
}
`
  const tmp=name+'.'+process.pid+'.tmp'
  fs.writeFileSync(tmp,text)
  fs.renameSync(tmp,name)
}
