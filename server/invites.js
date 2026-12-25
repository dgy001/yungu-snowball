import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'

const maxMinutes = 365 * 24 * 60
const digest = s => createHash('sha256').update(s).digest()

export class Invites {
  constructor(adminHash, schoolHash, file) {
    this.admin = Buffer.from(adminHash, 'hex')
    if (this.admin.length !== 32) throw Error('Invalid admin configuration')
    if (timingSafeEqual(this.admin, schoolHash)) throw Error('Use a separate admin secret')
    this.school = schoolHash
    this.file = file
    this.codes = new Map(file && existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [])
  }
  key(code) {
    return createHmac('sha256', this.admin).update(code).digest('hex')
  }
  isAdmin(password) {
    return timingSafeEqual(digest(password), this.admin)
  }
  create(password, code, now = Date.now()) {
    if (!this.isAdmin(password)) return { error: 'admin' }
    return this.issue(code, now)
  }
  issue(code, now = Date.now(), minutes = 60, update = false) {
    if (minutes !== 'permanent' && (!Number.isInteger(minutes) || minutes < 1 || minutes > maxMinutes))
      return { error: 'duration' }
    if (typeof code !== 'string' || !/^[\p{L}\p{N}_-]{6,32}$/u.test(code)) return { error: 'format' }
    if (timingSafeEqual(digest(code), this.school) || timingSafeEqual(digest(code), this.admin))
      return { error: 'reserved' }
    const key = this.key(code)
    // Earlier files contain numeric deadlines. Only an explicit null means permanent.
    const codes = new Map([...this.codes].filter(([, until]) => until === null || until > now))
    if (update && !codes.has(key)) return { error: 'missing' }
    if (!update && codes.has(key)) return { error: 'duplicate' }
    if (!update && codes.size >= 100) return { error: 'limit' }
    const until = minutes === 'permanent' ? null : now + minutes * 60000
    codes.set(key, until)
    if (this.file) {
      writeFileSync(this.file + '.tmp', JSON.stringify([...codes]), { mode: 0o600 })
      renameSync(this.file + '.tmp', this.file)
    }
    this.codes = codes
    return { until, now }
  }
  expires(password, now = Date.now()) {
    const until = this.codes.get(this.key(password))
    if (until === null) return Infinity
    return until > now ? until : 0
  }
}
