import { Simulation } from '../server/simulation.js'
import { zones, names } from './game.js'

// The same fixed-step game runs on the cloud or on the local service.
export class Round {
  constructor(mode, members, publish, seed = crypto.getRandomValues(new Uint32Array(1))[0], zone = seed % zones.length, fill = true) {
    this.mode = mode
    this.publish = publish
    this.events = []
    this.members = new Map()
    this.options = { club:mode < 2 ? 0 : 4, rule:mode % 2, zone, seed, time:180, fill }
    const emit = (k,a,b,c,d) => {
      if (['powder','flurry','splash'].includes(k)) {
        // Never send a live actor or projectile reference (its owner can have a cyclic target).
        if (a.id !== undefined) this.events.push([k,a.id])
        else {
          const {x,y,z,vx,vy,vz,rim,charged} = a
          this.events.push([k,{x,y,z,vx,vy,vz,rim,charged,owner:a.owner?.id},b?.id])
        }
        return
      }
      if (['shift','touch','point','save','back','toss','dash','heal','lift','reach','wave','warn','blizzard','bell','reflect','basket'].includes(k))
        this.events.push([k,k === 'basket' ? a : a?.id,k === 'wave' ? b : b?.id,c,d])
    }
    this.sim = new Simulation({...this.options,emit,cinematics:true})
    this.sync(members)
  }
  sync(members) {
    const next = new Map(members.map(p => [p.id,p.name]))
    for (const id of this.members.keys()) if (!next.has(id)) this.sim.control(id,false)
    for (const id of next.keys()) if (!this.members.has(id)) this.sim.control(id,true)
    if (!this.options.fill) {
      for (const p of this.sim.game.p) {
        if (!next.has(p.id) && !p.absent) {
          p.savedOut=p.out
          p.absent=true
          p.out=1
        } else if (next.has(p.id) && p.absent) {
          p.absent=false
          p.out=p.savedOut
        }
      }
    }
    this.members = next
  }
  state(s) {
    for (const p of s.players) p.name = this.members.get(p.id) ?? 'AI·'+(p.id ? names[p.id] : '雪松')
    return s
  }
  start(id) {
    return {type:'start',id,mode:this.mode,options:this.options,state:this.state(this.sim.snapshot())}
  }
  advance(dt) {
    this.sim.advance(Math.min(dt,0.25), s => this.publish({type:'state',state:this.state(s),events:this.events.splice(0)}))
    return this.sim.game.done
  }
}
