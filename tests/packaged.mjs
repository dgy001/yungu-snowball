// Opt in after npm run release. No internet, deployment configuration or campus secrets needed.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { spawn } from 'node:child_process'
import { on, once } from 'node:events'
import { setTimeout as wait } from 'node:timers/promises'
import { gunzipSync } from 'node:zlib'
import { WebSocket } from 'ws'
import { ephemeral, signing, verify } from '../transport/channel.js'

async function client(t, origin, pin) {
  const socket = new WebSocket(origin.replace('http:', 'ws:') + (pin ? '/connect' : '/rooms'),
    {origin:pin ? 'null' : origin})
  t.after(()=>socket.terminate())
  const messages = on(socket,'message',{signal:t.signal,close:['close']})
  const next = async () => {
    const {value} = await messages.next()
    assert.ok(value,'Unexpected disconnect')
    return value[0]
  }
  await once(socket,'open')
  let channel
  if (pin) {
    const local = await ephemeral()
    socket.send(local.pub)
    channel = await verify(local,await next(),pin)
  }
  return {
    async closed(code) {
      assert.equal((await messages.next()).done, true, 'Expected close without application data')
      assert.equal(socket._closeCode, code)
    },
    async response() {
      return JSON.parse(gunzipSync(await channel.open(await next())))
    },
    async send(m) {
      const text = JSON.stringify(m)
      socket.send(channel ? await channel.seal(Buffer.from(text)) : text)
    },
    async read(type) {
      for (;;) {
        const data = await next()
        const m = JSON.parse(channel ? gunzipSync(await channel.open(data)) : data)
        if (m.type === type) return m
        assert.notEqual(m.type,'problem',m.error)
      }
    },
  }
}

for (const cloud of [false,true]) test(`packaged ${cloud?'signed server':'LAN'}: two clients`,{timeout:15000},async t=>{
  const origin = `http://127.0.0.1:${cloud?3210:3215}`
  const env = {SNOW_LOOPBACK:'1'}
  let pin
  if (cloud) {
    const pair = await crypto.subtle.generateKey(signing,true,['sign','verify'])
    pin = await crypto.subtle.exportKey('raw',pair.publicKey)
    env.GAME_SIGNING_KEY = Buffer.from(await crypto.subtle.exportKey('pkcs8',pair.privateKey)).toString('base64')
    env.GAME_HASH = createHash('sha256').update('test-school').digest('hex')
    env.ADMIN_HASH = createHash('sha256').update('test-manager').digest('hex')
  }
  const server = spawn(process.execPath,[cloud?'server.cjs':'lan.cjs'],{
    cwd:cloud?'dist/service':'dist/lan',env,stdio:'inherit',
  })
  t.after(()=>server.kill())
  for (let i=0;i<100;i++) {
    assert.equal(server.exitCode,null)
    try {
      const res = await fetch(origin+(cloud?'/healthz':'/'),{redirect:'manual'})
      assert.equal(res.status,cloud?200:302)
      break
    } catch (e) {
      if (e.cause?.code !== 'ECONNREFUSED' || i === 99) throw e
      await wait(50)
    }
  }
  let first = {}, second = {}
  if (cloud) {
    for (const path of ['/','/game']) assert.equal((await fetch(origin+path)).status,401)
    const call = async message => {
      const conn = await client(t,origin,pin)
      await conn.send(message)
      return conn.response()
    }
    const deny = async (message,code = 4401) => {
      const conn = await client(t,origin,pin)
      await conn.send(message)
      await conn.closed(code)
    }
    const old = {type:'party',name:'A',code:'winter25',create:true}
    await deny(old)
    await deny({...old,create:false})
    await deny({type:'hello'})
    const admin = {type:'signin',name:'admin',password:'test-school'}
    assert.equal((await call(admin)).error,'invalid')
    const management = {type:'adminSignIn',password:'test-manager'}
    assert.equal((await call({...admin,password:management.password})).error,'invalid')
    assert.equal((await call({...admin,name:'ＡＤＭＩＮ'})).error,'invalid')
    assert.equal((await call({...management,password:admin.password})).error,'invalid')
    const manager = await call(management)
    await deny({type:'party',create:true,ticket:manager.ticket},4403)
    assert.equal(manager.admin,true)
    const invite = {type:'invite',code:'friend2026'}
    assert.equal((await call({...invite,code:admin.password,ticket:manager.ticket})).error,'reserved')
    const issued = await call({...invite,ticket:manager.ticket})
    assert.equal(issued.until-issued.now,3600000)
    assert.equal(manager.editableInvites,true)
    const permanent = {type:'invite',code:'长效口令2026',ticket:manager.ticket,minutes:'permanent'}
    assert.equal((await call(permanent)).until,null)
    const player = {type:'signin',name:'C',password:permanent.code}
    const active = await call(player)
    assert.equal(active.until-active.now,86400000)
    const update = {...permanent,type:'updateInvite'}
    await deny({...update,ticket:active.ticket},4403)
    const limited = await call({...update,minutes:15})
    assert.equal(limited.until-limited.now,900000)
    assert.equal((await call(player)).until,limited.until)
    assert.equal((await call(update)).until,null)
    const extended = await call(player)
    assert.equal(extended.until-extended.now,86400000)
    await call({type:'logout',ticket:manager.ticket})
    await deny({...old,ticket:manager.ticket})
    first.ticket = (await call({...admin,name:'A'})).ticket
    const guest = await call({type:'signin',name:'B',password:invite.code})
    second.ticket = guest.ticket
    assert.equal(guest.until,issued.until)
    await deny({...invite,...first},4403)
    const reserved = await client(t,origin,pin)
    await reserved.send({...old,...first,code:'test-school'})
    assert.equal((await reserved.read('problem')).error,'format')
  } else {
    const page = await fetch(origin+'/lan')
    assert.equal(page.status,200)
    assert.match(page.headers.get('content-type'),/^text\/html/)
    await page.body.cancel()
  }
  const a = await client(t,origin,pin), b = await client(t,origin,pin)
  const request = {type:'party'}
  await a.send({...request,...first,create:true,name:cloud?'admin':'A'})
  const {until,now,code} = await a.read('roster')
  assert.match(code,/^[1-9]\d{5}$/)
  assert.ok(until-now <= 3600000 && until-now > 3599000)
  await b.send({...request,...second,code,name:'B'})
  const roster = await b.read('roster')
  assert.equal(roster.code,code)
  assert.equal(roster.until,until)
  assert.deepEqual(roster.members.map(p=>p.name),['A','B'])
  assert.equal((await a.read('roster')).members.length,2)
  await a.send({type:'settings',mode:2,zone:16})
  await a.send({type:'begin'})
  const start = await b.read('start')
  assert.equal(start.options.zone,16)
  assert.equal(start.mode,2)
  assert.equal(start.state.players.filter(p=>p.bot).length,6)
  assert.deepEqual(start.state,(await a.read('start')).state)
  await b.send({type:'input',seq:7,look:1.2})
  for (const player of [a,b]) {
    let seat
    do { seat = (await player.read('state')).state.players[start.id] } while (seat.ack !== 7)
    assert.equal(seat.look,1.2)
  }
})
