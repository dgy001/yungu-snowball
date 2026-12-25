import test from 'node:test'
import assert from 'node:assert/strict'
import { Parties } from '../server/parties.js'
import { Lobby } from '../server/rooms.js'

const make = () => ({messages:[], send(m){this.messages.push(m)}})
const request = {create:true,name:'房主',mode:3}
const guest = {code:'450001',name:'同学'}
function fixture() {
  let next = 450001
  return new Parties(new Lobby(), {seed:()=>42, draw:()=>next++})
}

test('only the server picks a six-digit number, skipping active numbers and reserved passphrases',()=>{
  const draws = [450001,450001,450002,450003]
  const rooms = new Parties(new Lobby(),{seed:()=>42,draw:()=>draws.shift(),reserved:n=>n==='450002'})
  const a = make(), b = make()
  assert.equal(rooms.enter(a,{...request,code:guest.code}),'format')
  assert.equal(rooms.enter(a,request),undefined)
  assert.equal(rooms.enter(b,request),undefined)
  assert.equal(a.messages.at(-1).code,guest.code)
  assert.equal(b.messages.at(-1).code,'450003')
  for (const code of ['abc123','12345','1234567','012345',450001,undefined]) {
    assert.equal(rooms.enter(make(),{...guest,code}),'format')
  }
  assert.equal(rooms.enter(make(),{...guest,code:'450002'}),'missing')
  assert.equal(rooms.enter(make(),guest),undefined)
  assert.equal(a.messages.at(-1).members.length,2)
})

test('room numbers isolate the roster and game without a campus password; only the host sets up and starts',()=>{
  const rooms = fixture(), lobby = rooms.publicLobby
  const a = make(), b = make(), c = make()
  assert.equal(rooms.enter(a,request),undefined)
  assert.equal(rooms.enter(c,request),undefined)
  assert.notEqual(c.room.code,a.room.code)
  rooms.enter(b,guest)
  assert.deepEqual(a.messages.at(-1).members.map(p=>p.name),['房主','同学'])
  assert.equal(c.messages.at(-1).members.length,1)
  rooms.handle(b,{type:'settings',mode:0,zone:1})
  rooms.handle(b,{type:'begin'})
  assert.equal(a.messages.at(-1).playing,false)
  assert.equal(a.room.mode,3)
  rooms.handle(a,{type:'settings',mode:3,zone:-1})
  assert.equal(a.messages.at(-1).error,'settings')
  rooms.handle(a,{type:'settings',mode:3,zone:16})
  assert.equal(b.messages.at(-1).zone,16)
  rooms.handle(a,{type:'begin'})
  assert.equal(b.messages.at(-1).mode,3)
  assert.equal(b.messages.at(-1).options.zone,16)
  assert.equal(b.messages.at(-1).state.players[0].name,'房主')
  assert.equal(lobby.capacity,3)
  rooms.advance(0.05)
  assert.equal(b.messages.at(-1).state.frame,3)
  rooms.leave(a)
  assert.equal(lobby.capacity,3)
  assert.equal(b.room.host,null)
  rooms.advance(0.05)
  assert.ok(b.messages.at(-1).state.players[0].bot)
  const d = make()
  rooms.enter(d,{...guest,name:'新人'})
  assert.equal(d.room.host,d.id)
  assert.equal(d.messages.at(-1).state.frame,6)
  assert.equal(d.messages.at(-1).state.players[0].bot,false)
  rooms.leave(d)
  rooms.leave(b)
  assert.equal(lobby.capacity,4)
  assert.ok(c.room)
  assert.equal(c.messages.length,1)
})

test('LAN simulation needs no signaling; duplicate, re-entry and handoff do not extend the hour',()=>{
  let now = 1000
  const rooms = new Parties(new Lobby(),{clock:()=>now,seed:()=>42,draw:()=>450001}), a = make(), b = make()
  rooms.enter(a,{...request,lan:true})
  const until = 3601000
  assert.equal(a.room.until,until)
  now += 3500000
  assert.equal(rooms.enter(b,request),'duplicate')
  rooms.leave(a)
  rooms.enter(b,guest)
  assert.equal(b.room.host,b.id)
  assert.equal(b.room.until,until)
  rooms.enter(a,{...guest,name:'原房主'})
  rooms.handle(b,{type:'begin'})
  assert.equal(a.messages.at(-1).type,'start')
  assert.equal(a.room.round.options.seed,42)
  rooms.handle(a,{type:'input',seq:1,look:1.5})
  rooms.advance(0.05)
  assert.equal(b.messages.at(-1).state.players[a.id].look,1.5)
  now = until-1
  assert.equal(rooms.enter(make(),request),'duplicate')
  now++
  rooms.advance(0)
  assert.equal(a.room,null)
  assert.equal(b.messages.at(-1).reason,'expired')
  assert.equal(rooms.publicLobby.capacity,4)
  assert.equal(rooms.enter(a,guest),'missing')
  rooms.enter(a,request)
  assert.equal(a.room.until,now+3600000)
  now += 3600000
  assert.equal(rooms.enter(b,request),undefined)
  assert.equal(a.room,null)
})

test('claim survives seat zero reuse, eight humans maximum and AI fills freed slots',()=>{
  const rooms = fixture(), a = make(), b = make()
  rooms.enter(a,request)
  rooms.enter(b,guest)
  assert.equal(rooms.enter(make(),guest),'duplicateName')
  rooms.leave(a)
  rooms.handle(b,{type:'claim'})
  assert.equal(b.room.host,1)
  for (let i=0;i<7;i++) assert.equal(rooms.enter(make(),{...guest,name:`同学${i}`}),undefined)
  assert.equal(rooms.enter(a,{...guest,name:'第九人'}),'full')
  rooms.handle(b.room.seats[0],{type:'begin'})
  assert.equal(b.messages.at(-1).playing,false)
  rooms.handle(b,{type:'begin'})
  assert.equal(b.messages.at(-1).state.players.filter(p=>p.bot).length,0)
  rooms.leave(b.room.seats[0])
  rooms.advance(0.05)
  assert.equal(b.messages.at(-1).state.players.filter(p=>p.bot).length,1)
})

test('two full rounds publish identical final results to both clients and release capacity',()=>{
  const rooms = fixture(), a = make(), b = make()
  rooms.enter(a,request)
  rooms.enter(b,guest)
  const until = a.room.until
  for (const mode of [3,0]) {
    rooms.handle(a,{type:'settings',mode,zone:mode})
    rooms.handle(a,{type:'begin'})
    assert.equal(b.messages.at(-1).mode,mode)
    assert.equal(b.messages.at(-1).state.players.filter(p=>p.bot).length,6)
    for (let i=0;i<721 && a.room.round;i++) {
      a.messages.length = b.messages.length = 0
      rooms.advance(0.25)
    }
    assert.equal(a.messages.at(-2).state.done,true)
    assert.deepEqual(a.messages.at(-2).state,b.messages.at(-2).state)
    assert.equal(a.messages.at(-1).playing,false)
    assert.equal(a.messages.at(-1).until,until)
    assert.equal(rooms.publicLobby.capacity,4)
  }
})

test('public matchmaking sends the same roster immediately to both users',()=>{
  const lobby = new Lobby({pick:()=>0}), a = make(), b = make()
  lobby.join(a,0,'雪松')
  lobby.join(b,0,'桃子')
  assert.deepEqual(a.messages.at(-1),b.messages.at(-1))
  assert.equal(a.messages.at(-1).players,2)
  lobby.leave(b)
  assert.deepEqual(a.messages.at(-1).members,['雪松'])
})
