import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { Invites } from '../server/invites.js'

const hash = text => createHash('sha256').update(text).digest()
test('only the manager can create a shared code; use and duplicate creation do not extend it', () => {
  const codes = new Invites(hash('manager').toString('hex'), hash('school'))
  const code = '雪球派对123', now = 50000, end = now + 3600000
  assert.equal(codes.create('school',code,now).error,'admin')
  assert.equal(codes.expires(code,now),0)
  assert.equal(codes.create('manager',code,now).until,end)
  assert.equal(codes.expires(code,now),end)
  assert.equal(codes.create('manager',code,end-1).error,'duplicate')
  assert.equal(codes.expires(code,end-1),end)
  assert.equal(codes.expires(code,end),0)
  assert.equal(codes.create('manager',code,end).until,end+3600000)
})

test('existing deadlines and permanent passes survive saving, expiry changes and restart', t => {
  const dir = mkdtempSync('.cache/invites-')
  t.after(() => rmSync(dir, {recursive:true}))
  const file = dir + '/invites.json'
  const load = () => new Invites(hash('manager').toString('hex'), hash('school'), file)
  const now = 60000, day = 86400000, code = '永久口令2026', old = '原口令2026'
  writeFileSync(file, JSON.stringify([[load().key(old), now+3600000]]))
  const codes = load()
  assert.equal(codes.issue(code,now,'permanent').until,null)
  assert.equal(codes.issue(code,now,30).error,'duplicate')
  assert.equal(readFileSync(file,'utf8').includes(code),false)
  const restored = load()
  assert.equal(restored.expires(old,now),now+3600000)
  assert.equal(restored.expires(code,now+900*day),Infinity)
  assert.equal(restored.issue(old,now+1,'permanent',true).until,null)
  assert.equal(restored.issue(code,now+2,15,true).until,now+2+900000)
  const changed = load()
  assert.equal(changed.expires(old,now+900*day),Infinity)
  assert.equal(changed.expires(code,now+900001),now+900002)
  assert.equal(changed.expires(code,now+900002),0)
  assert.equal(changed.issue(code,now+900002,'permanent',true).error,'missing')
})

test('invalid durations and missing updates cannot change other deadlines', () => {
  const codes = new Invites(hash('manager').toString('hex'), hash('school'))
  const now = 30000, code = '固定有效期123'
  assert.equal(codes.issue(code,now,1).until,now+60000)
  for (const minutes of [0,-1,1.2,525601,NaN,Infinity,null,true,'60']) {
    assert.equal(codes.issue(code,now+1,minutes,true).error,'duration')
  }
  assert.equal(codes.expires(code,now+1),now+60000)
  assert.equal(codes.issue(code,now+2,525600,true).until,now+2+365*86400000)
})
