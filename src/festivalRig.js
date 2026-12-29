import {overlook,duration,elevation} from './festival.js'
// Hermite knots: time, value and velocity. The lift is shared by the geometry and camera.
function curve(seq,t){
  for(let i=3;i<seq.length;i+=3){
    if(t>seq[i])continue
    const span=seq[i]-seq[i-3],s=Math.max(0,1+(t-seq[i])/span),v=1-s
    return seq[i-2]*v*v*(1+2*s)+seq[i+1]*s*s*(1+2*v)+span*s*v*(seq[i-1]*v-seq[i+2]*s)
  }
  return seq.at(-2)
}
const lift=[6.43,0,0,7.35,2.57,5.1,8.84,20.4,16,10.54,54,27,14,159,34,18,312,40,21.3,432,19,22.65,447,0]
export const rise=t=>curve(lift,t)-447
// Cuts use the same timebase as the game and score. In particular we
// never integrate a camera velocity from the last frame received online.
export const cut = Object.freeze({seam:4.8, fall:9.76, vault:11.6, sky:17.6, school:overlook})
const {sin,cos,exp} = Math
const unit=x=>Math.max(0,Math.min(1,x))
const smooth=x=>unit(x)**2*(3-2*unit(x))
const impulse=x=>smooth(x/.072)*exp(-Math.max(0,x)*3.12)

// A strip of turf pitches the lens back. Keep the first centimetres in
// focus and let the horizon slip away behind the advancing lip.
function seam(t,n){
  const s=unit((t-5.4)/(cut.fall-5.4)),u=unit((t-6.27)/(cut.fall-6.27))
  const d=19.96-3*s
  const sweep=unit((t-cut.seam)/2.54)
  const drift=1-smooth(sweep)
  const start=(1-sweep)**2
  const y=.276+.46*s+2.14*u*u+1.92*start*(1-sweep)
  const a=-1.342-.6*s*s
  const x=d*sin(a)+12.8*start,z=d*cos(a)-1.9*drift
  const pitch=-.125-.16*s+1.49*u*u*(2.-1.17*u)
  const look=a+.087-.08*s
  const shock=.004*impulse(t-5.34)+.018*impulse(t-6.21)+.063*impulse(t-7.12)+.13*impulse(t-8.21)
  const roll=(.04-.81*u*u-.79*drift)*(1-.39*n)+shock*.04*sin(t*28)
  return {x:x+shock*.5*sin(37*t),y:y+shock*sin(t*33),z,
    dx:-sin(look)*cos(pitch)-.18*drift,dy:sin(pitch)+.038*shock*cos(t*37)-.9*start,dz:-cos(look)*cos(pitch)-.3*drift,
    fov:47+26*s+15*n+19*drift,roll,near:.044}
}

// Match the diagonal of the trunk on the reverse angle. The tip carries
// the lens so the track (and not a zoom) measures the acceleration.
function fall(t,n){
  const u=(t-cut.fall)/(cut.vault-cut.fall)
  const x=-14-3.45*u,z=-4+4.35*u
  const y=447+rise(t)+2
  return {x,y,z,dx:-4+4.9*u-x,dy:-y,dz:-z,
    fov:73+18*n,roll:-.7+1.09*u,near:.21}
}

function vault(t,n){
  const u=(t-cut.vault)/(cut.sky-cut.vault)
  const x=-29,y=13+24*u,z=-30+41*u
  return {x,y,z,dx:-2-x,dy:51+69*u-y,dz:6-z,fov:82+11*n,roll:(.69-1.24*u)*(1-.35*n),near:.26}
}

// At altitude the tree passes between the sun and the camera. The
// horizon slowly rights itself as the star clears the last cloud deck.
function crest(t,n){
  const u=(t-cut.sky)/(overlook-cut.sky)
  const s=u*(1.48-.48*u)
  const x=-442-375*s,z=179-658*s,y=220+338*s
  const top=elevation(447+rise(t))
  const lead=(181-390*s)*(1-.83*n)
  return {x,y,z,dx:-x,dy:top*(.661+.05*n)-y,dz:lead-z,
    fov:54+17*n,roll:(-.33+.391*s)*(1-.8*n),near:.88}
}

export function campusView(t,n=0){
  const s=unit((t-overlook)/(duration-overlook)),k=s*(1.78-.78*s)
  const x=-35+34*k,y=130-14*k,z=-84+16*k
  const focus=(12+9*k)*(1-.92*n)
  return {x,y,z,dx:focus-x,dy:6-y,dz:-6-z,
    fov:60+23*n,roll:(.59+.68*k)*(1-.97*n),near:.73}
}
export function advanceCamera(time,previous,dt){
  // Predict at most one small network step. Crossing early can expose
  // the moving sod instead of the broken track on the reverse angle.
  const next=time<cut.fall?cut.fall:time<cut.vault?cut.vault:
    time<cut.sky?cut.sky:time<overlook?overlook:duration
  return Math.max(time,Math.min(next-1e-5,time+.049,previous+dt))
}

export function flight(t,narrow=0){
  if(t<cut.fall)return seam(t,narrow)
  if(t<cut.vault)return fall(t,narrow)
  if(t<cut.sky)return vault(t,narrow)
  if(t<overlook)return crest(t,narrow)
  return campusView(t,narrow)
}
