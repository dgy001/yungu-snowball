// Version 2 snapshots are independently decodable. Keep the full-precision
// player state and only send the variable part of each bell and team.
const fields = ('id team bot absent ack x y z vx vy vz theta look off saves streak best walk toss grab recover combo chain window power blizzard charged basketWait burst fill hold lifting boost sx sz warning spark cycle wind returnShot left out score hits wave dash swimming flying guard cool arm name').split(' ')
const frames = new WeakMap()
export function packFrame(message) {
  if (message.type!=='state') return message
  let m = frames.get(message)
  if (m) return m
  const {players,bells,standings,...state} = message.state
  m = {type:'frame',events:message.events,state,
    p:players.map(p=>fields.map(k=>p[k])), b:bells.map(v=>v.wait),
    t:standings.map(t=>[t.i,t.score])}
  frames.set(message,m)
  return m
}

export function unpackFrame(m,bells) {
  return {type:'state',events:m.events,state:{...m.state,
    players:m.p.map(row=>{
      const p={}
      for(let i=0;i<fields.length;i++) p[fields[i]]=row[i] ?? undefined
      return p
    }),
    bells:m.b.map((wait,i)=>({...bells[i],wait})),
    standings:m.t.map(([i,score])=>({i,score})),
  }}
}
