import { request } from './launch.js'

const $ = selector => document.querySelector(selector)
const status = $('output')
const errors = {
  format: '请用 6–32 位中文、字母、数字、短横线或下划线。',
  reserved: '请使用其他口令。',
  duplicate: '该口令仍然有效，请换一个口令。',
  duration: '请输入 1 分钟至 365 天的整数时长，或选择永久。',
  missing: '口令不存在或已过期，请核对后重试或创建新口令。',
  limit: '已达创建上限，请稍后重试。',
}
const submit = $('#issue button[type=submit]')
const unit = $('#unit'), amount = $('#amount')
let ticket, expiry, countdown, editing = false
let editableInvites = false

function refreshDuration() {
  if (!editableInvites) {
    $('#hint').textContent = '当前服务器仅支持 1 小时口令。升级到 r7.1 后可修改有效期或选择永久。'
    return
  }
  const permanent = unit.value === 'permanent'
  amount.hidden = amount.disabled = permanent
  if (!permanent) amount.max = 365 * 1440 / Number(unit.value)
  $('#hint').textContent = permanent
    ? '口令长期有效，之后仍可改回限时。房间有效期为 1 小时。'
    : editing ? '有效期从保存时重新计算，同时适用于已在线的玩家。' : '从创建时开始计时。口令到期时，使用它的玩家会断开连接。'
}

function selectMode(update) {
  editing = update && editableInvites
  $('#create').setAttribute('aria-pressed', String(!editing))
  $('#edit').setAttribute('aria-pressed', String(editing))
  $('#random').hidden = editing
  $('#code').placeholder = editing ? '输入已发放的口令' : '自定义 6–32 位口令'
  if (editing && !$('#code').value) $('#code').value = $('strong').textContent
  submit.textContent = editing ? '保存有效期' : '创建口令'
  status.value = ''
  refreshDuration()
}

$('#create').onclick = () => selectMode(false)
$('#edit').onclick = () => selectMode(true)
unit.onchange = refreshDuration

function reset(message = '') {
  clearTimeout(expiry)
  clearInterval(countdown)
  ticket = undefined
  $('#issue').reset()
  $('#issue').hidden = $('#logout').hidden = $('section').hidden = true
  $('strong').textContent = ''
  $('#login').hidden = false
  status.value = message
}

$('#logout').onclick = async () => {
  const previous = ticket
  reset()
  try {
    await request({type:'logout', ticket:previous})
  } catch {
    if (!ticket) status.value = '本机已退出，未能确认服务器注销。'
  }
}

async function signInManager(password) {
  try {
    return await request({type:'adminSignIn', password})
  } catch (error) {
    // r6 treats the new login message as an operation requiring an existing ticket.
    if (error.code !== 4401) throw error
    return request({type:'signin', name:'admin', password})
  }
}

$('#login').onsubmit = async event => {
  event.preventDefault()
  const button = $('#login button')
  if (button.disabled) return
  button.disabled = true
  status.value = '正在验证管理密钥…'
  try {
    const pending = signInManager($('#admin').value)
    $('#admin').value = ''
    const result = await pending
    if (!result.admin || !result.ticket) {
      status.value = result.error === 'limit' ? '请稍后重试。' : '管理密钥错误或未启用管理端。'
      return
    }
    editableInvites = result.editableInvites === true
    $('.modes').hidden = !editableInvites
    $('#duration').hidden = !editableInvites
    ticket = result.ticket
    selectMode(false)
    expiry = setTimeout(() => reset('管理登录已到期，请重新验证。'), result.until-result.now)
    $('#login').hidden = true
    $('#issue').hidden = $('#logout').hidden = false
    status.value = ''
    $('#code').focus()
  } catch (error) {
    status.value = error.code === 4401 ? '服务器未接受管理登录，请确认已部署 r7.1 服务器更新包。' : error.message
  } finally {
    button.disabled = false
  }
}

$('#random').onclick = () => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  $('#code').value = Array.from(crypto.getRandomValues(new Uint8Array(10)), n => alphabet[n%32]).join('')
  status.value = ''
}

function showCode(code, result) {
  clearInterval(countdown)
  $('section').hidden = false
  $('#saved').textContent = editing ? '已更新' : '已创建'
  $('strong').textContent = code
  $('#copy').disabled = false
  $('#copy').textContent = '复制口令'
  if (result.until === null) {
    $('time').textContent = '永久有效'
    return
  }
  const deadline = Date.now() + result.until - result.now
  const end = new Date(deadline).toLocaleString('zh-CN',{hour12:false})
  function tick() {
    const left = Math.ceil((deadline-Date.now())/1000)
    const days = Math.floor(left/86400)
    const clock = [Math.floor(left/3600)%24, Math.floor(left/60)%60, left%60]
      .map(n => String(n).padStart(2,'0')).join(':')
    const remaining = days ? `${days} 天 ${clock}` : clock
    $('time').textContent = left > 0 ? `${end} 到期 · 剩余 ${remaining}` : '已过期'
    if (left <= 0) {
      clearInterval(countdown)
      $('#copy').disabled = true
    }
  }
  countdown = setInterval(tick,1000)
  tick()
}

$('#issue').onsubmit = async event => {
  event.preventDefault()
  if (submit.disabled || !ticket) return
  const code = $('#code').value.trim()
  if (!/^[\p{L}\p{N}_-]{6,32}$/u.test(code)) return status.value = errors.format
  const current = ticket
  const minutes = unit.value === 'permanent' ? 'permanent' : amount.valueAsNumber * Number(unit.value)
  const type = editing ? 'updateInvite' : 'invite'
  const controls = $('#issue').querySelectorAll('input, select, button')
  for (const control of controls) control.disabled = true
  status.value = '正在保存…'
  try {
    const result = await request({type, ticket, code, minutes:editableInvites ? minutes : undefined})
    if (ticket !== current) return
    if (result.until === undefined) return status.value = errors[result.error] || '未能保存口令。'
    status.value = ''
    if (!editing) $('#code').value = ''
    showCode(code, result)
  } catch (error) {
    if (ticket !== current) return
    if (error.code === 4401) reset(error.message)
    else status.value = error.message
  } finally {
    for (const control of controls) control.disabled = false
    refreshDuration()
  }
}

$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('strong').textContent)
    $('#copy').textContent = '已复制'
  } catch { status.value = '请手动选中下方口令复制。' }
}
