import { advanceReveal, duration, inReveal, gathering, rootEntry } from './festival.js'
import {elevator} from '../map/residence/lift.js'
import { Party, lanPage, inviteCode } from './party.js'
import { account, login, logout, standalone } from '../transport/launch.js'
import { Match, hosted, modes } from './network.js'
import sunnyURL from './sunny.webp'
import duskURL from './dusk.webp'
import {arrival} from '../map/grounds/arrival.js'
import { inspector, parseSpot } from './inspect.js'
import {cardEditor} from './postcard.js'
import winterCover from './winterScene.webp'
import {arrive,welcome} from './solstice.js'
import {indoors} from '../map/teaching/winterPlay.js'
const inspect = inspector()
let winterHome=!lanPage&&!hosted && (location.hash==='#winter' || (location.protocol==='file:' && !location.hash))
let lesson='quiet'
inspect.reset()
import { lookController } from './look.js'
import { directory } from './atlasPanel.js'
import logo0 from './badge0.webp'
import logo1 from './badge1.webp'
import logo2 from './badge2.webp'
import logo3 from './badge3.webp'
import { zones, houses, uniforms } from './game.js'
const logos = [logo0, logo1, logo2, logo3]
const badge = (i) =>
  i < 4
    ? '<img alt="" src="' + logos[i] + '">'
    : '<b style="background:' + uniforms[i] + '">' + houses[i] + '</b>'
const matchTitle = () => (opt.club < 4 ? '四院' : '年级') + (opt.rule ? '占点赛' : '淘汰赛')
import { Game, rank, step, clamp, updateTrail } from './game.js'
import { view } from './view.js'
import { synthesizer } from './sound.js'
import {
  Snowflake,
  CircleHelp,
  Bell,
  Sparkles,
  Wind,
  Volume1,
  Music,
  MousePointer2,
  Settings2,
  Maximize,
  Minimize,
  Volume2,
  VolumeX,
  Gamepad2,
  ArrowRight,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Shield,
  ArrowUp,
  ChevronsRight,
  Camera,
  X,
  House,
  Medal,
  Timer,
  MapPin,
  Users,
} from 'lucide'
const $ = (id) => document.getElementById(id)
const icons = {
  Snowflake,
  CircleHelp,
  Bell,
  Sparkles,
  Wind,
  Volume1,
  Music,
  MousePointer2,
  Settings2,
  Maximize,
  Minimize,
  Volume2,
  VolumeX,
  Gamepad2,
  ArrowRight,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Shield,
  ArrowUp,
  ChevronsRight,
  Camera,
  X,
  House,
  Medal,
  Timer,
  MapPin,
  Users,
}
const I = (icon, n = 20) =>
  '<svg viewBox="0 0 24 24" width="' +
  n +
  '" height="' +
  n +
  '" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linejoin="round" stroke-linecap="round">' +
  icons[icon]
    .map(
      ([t, a]) =>
        '<' +
        t +
        ' ' +
        Object.entries(a)
          .map(([k, v]) => k + '="' + v + '"')
          .join(' ') +
        '/>',
    )
    .join('') +
  '</svg>'
const B = (k, l, c = '', title = '') =>
  '<button class="' +
  c +
  '" data-key="' +
  k +
  '" ' +
  (title ? 'title="' + title + '" aria-label="' + title + '"' : '') +
  '>' +
  l +
  '</button>'
const icon = (k, n, l) => B(k, I(n), 'ic', l)
const opt = {
  zone: 0,
  sensitivity: 100,
  dusk: 0,
  rule: 0,
  club: 0,
  time: 180,
  level: 1,
  limit: 3,
  best: 0,
  sound: true,
  music: true,
}
const key = 'yungu-winter-world-26'
try {
  Object.assign(opt, JSON.parse(localStorage.getItem(key) || '{}'))
} catch {}
opt.sensitivity = clamp(Number(opt.sensitivity) || 100, 45, 180)
if (!zones[opt.zone]) opt.zone = 0
const look = lookController(opt)
const save = () => {
  try {
    localStorage.setItem(key, JSON.stringify(opt))
  } catch {}
}
const touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 1
const main = document.querySelector('main'),
  top = document.querySelector('header'),
  pop = $('popup'),
  ice = $('ice')
const sound = synthesizer(opt),
  levels = ['轻松', '标准', '挑战']
let mode = 'loading',
  dialog = '',
  g = new Game(),
  v,
  mouse = null,
  move = null,
  pan = null,
  fire = false,
  auto = false,
  lock = false,
  mapping = false,
  keys = new Set(),
  tab = false,
  acc = 0,
  then = 0
const brand =
  '<div class="brand">' +
  I('Snowflake', 39) +
  '<div>云谷学校<small>YUNGU SCHOOL</small></div></div>'
const music = () =>
  icon('sound', opt.sound ? 'Volume2' : 'VolumeX', opt.sound ? '静音' : '开启声音')
function header() {
  top.innerHTML =
    mode === 'home'
      ? brand +
        '<nav>' +
        icon('help', 'CircleHelp', '玩法说明') +
        music() +
        icon('screen', 'Maximize', '全屏') +
        '</nav>'
      : '<nav>' +
        icon('map', 'MapPin', '全校地图 M') +
        icon('view', 'Camera', '切换视角 V') +
        music() +
        icon('pause', 'Pause', '暂停 Esc') +
        '</nav>'
}
const guide=directory({
  refresh(){lastMap=-200},
  close(){act('map')},
  choose(pin){
    g.pin=pin===g.pin?null:pin
    g.way=null
    updateTrail(g)
    act('map')
  },
})
function clean() {
  guide.dismiss()
  keys.clear()
  look.reset()
  v?.focusLens(false)
  liftTouch = dashTouch = null
  mapping = false
  v?.closeMap()
  g.cleanView = false
  document.body.classList.remove('mapping', 'cinema')
  impulse.clear()
  tap = null
  previousPoint = null
  pendingUntil = 0
  pan = move = mouse = null
  auto = fire = tab = false
  if ($('stick')) $('stick').style.transform = ''
}
function set(modeName) {
  inspect.reset()
  mode = modeName
  if(mode!=='play'){sound.air(null);sound.cut()}
  document.body.className = mode + (touch ? ' touch' : '')+((mode==='play'||mode==='pause')&&g.quiet?' quiet':'')
  dialog = ''
  pop.innerHTML = ''
  clean()
  if (mode !== 'play' && document.pointerLockElement) document.exitPointerLock()
  header()
}
let party, match, networkLabel, countdown
const roomErrors = {
  team:'这个队伍已满，请换一队。', opponents:'仅真人对战需要至少两支队伍，朋友加入后可以自选队伍。',
  seat:'暂留的座位已失效，请重新加入。',
  auth:'请重新输入服务器口令。',
  format:'请输入房主分享的 6 位数字房间号。',
  name:'昵称限 1–10 位文字、数字、短横线或下划线。',
  duplicate:'暂时无法分配房间号，请重新创建。', duplicateName:'昵称已被使用，请换一个。',
  full:'房间已满。', missing:'房间号不存在或已过期，请确认与房主使用同一服务。',
  capacity:'服务已满，稍后再试。', limit:'操作过于频繁，稍后再试。',
  expired:'房间已满 1 小时，已自动解散。', lost:'房间连接中断，请检查服务后重新加入。',
  settings:'请选择有效玩法和地图。',
}
function roomPanel(title,content) {
  dialog = 'online'
  pop.innerHTML = `<div class="dialog"><article role="dialog" aria-label="${title}" class="lobby rooms">
    ${icon('close','X','关闭')}<h2>${title}</h2>${content}</article></div>`
}
function lobby() {
  roomPanel('联机对战',`<div class="paths">
    ${B('lanRoom',I('Users',24)+'<span>局域网<small>同一网络 · 无需互联网</small></span>'+I('ChevronRight'))}
    ${B('cloudRoom',I('Snowflake',24)+'<span>服务器<small>在线好友 · 跨网络对战</small></span>'+I('ChevronRight'))}
  </div>`)
}
function signIn(error = '') {
  roomPanel('进入服务器',`<form id="signIn" autocomplete="off">
    <label>你的昵称<input id="accountName" autocomplete="nickname" maxlength="10" required placeholder="输入 1–10 个字"></label>
    <label>服务器口令<input type="password" id="accessKey" autocomplete="off" autocorrect="off" autocapitalize="none"
      spellcheck="false" maxlength="128" required placeholder="输入或粘贴口令，支持中文"></label>
    <p id="wait" role="status"></p><button class="cta" data-key="submitLogin" type="submit">验证口令</button>
    </form><div class="links">${B('online','返回联机对战')}</div>`)
  const form = $('signIn'), status = $('wait'), name = $('accountName'), password = $('accessKey')
  const button = form.querySelector('button')
  status.textContent = error || '验证通过后，可创建房间或输入房间号加入。'
  name.value = sessionStorage.snowName || ''
  form.onsubmit = async e => {
    e.preventDefault()
    if (button.disabled) return
    const user = name.value.trim()
    if (!/^[\p{L}\p{N}_-]{1,10}$/u.test(user)) return status.textContent = roomErrors.name
    if (user.normalize('NFKC').toLowerCase() === 'admin') return status.textContent = '请使用其他昵称。'
    button.disabled = true
    status.textContent = '正在验证口令…'
    try {
      const pending = login(user, password.value, () => form.isConnected)
      password.value = ''
      await pending
      if (!form.isConnected) return
      sessionStorage.snowName = user
      roomMenu(false)
    } catch (e) {
      status.textContent = e.message
      button.disabled = false
    }
  }
}
function roomMenu(lan,create = false,error = '') {
  const name = $('nick')?.value ?? sessionStorage.snowName ?? ''
  const code = $('roomCode')?.value || (lan && inviteCode(location.hash))
  const redirect = lan && !lanPage
  const localOnly = !lan && lanPage
  const tabs = `<div class="roomNav">${B('enterRoom','输入房间号',create?'':'picked')}${B('openRoom','创建房间',create?'picked':'')}</div>`
  const back = `<div class="links">${lanPage?B('close','返回首页'):B('online','返回联机对战')}</div>`
  const title = lan ? '局域网' : '服务器'
  if (localOnly) return roomPanel(title,`<p>请联网后用浏览器直接打开随包的「云谷雪球大战-联机版.html」，选择服务器。</p>${back}`)
  const user = !lan && standalone && account()
  if (!lan && standalone && !user) return signIn(error)
  if (redirect) {
    roomPanel(title,`${tabs}<p id="wait">请先双击「启动局域网.command」。其他玩家请用浏览器打开启动窗口中的局域网地址。</p>
      ${B('localPage','打开本机服务','cta')}${back}`)
  } else {
    roomPanel(title,`${tabs}
      ${user ? `<div class="identity"><strong id="signedName"></strong>${B('logout','退出服务器')}</div>` :
        '<label>你的昵称<input id="nick" maxlength="10" placeholder="输入 1–10 个字" autocomplete="off"></label>'}
      ${create ? '' : '<label>房间号<input id="roomCode" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="输入 6 位数字房间号"></label>'}
      <p id="wait" role="status">${create?'系统将分配 6 位数字房间号，创建后 1 小时有效。':'请与房主使用同一服务，房间号自创建起 1 小时有效。'}</p>
      ${B(create?'createParty':'joinParty',create?'创建房间':'加入房间','cta')}${back}`)
    if (user) $('signedName').textContent = user.name
    else $('nick').value = name
    if (error) $('wait').textContent = error
    if (!create && code) $('roomCode').value = code
  }
  for (const field of pop.querySelectorAll('input')) field.onkeydown=e=>{
    if (e.key!=='Enter' || e.isComposing || e.keyCode===229) return
    e.preventDefault()
    if (field.id==='nick' && !create && !$('roomCode').value) $('roomCode').focus()
    else enterParty(create)
  }
  pop.querySelector('.roomNav').dataset.service = lan ? 'lan' : 'cloud'
}
function enterParty(create) {
  if (party) return
  const name = $('nick')?.value.trim() ?? account()?.name
  const code = $('roomCode')?.value.trim()
  if (!lanPage && standalone && !account()) return signIn(roomErrors.auth)
  if (!/^[\p{L}\p{N}_-]{1,10}$/u.test(name)) return $('wait').textContent = roomErrors.name
  if (!create && !/^[1-9]\d{5}$/.test(code)) return $('wait').textContent = roomErrors.format
  if ($('nick')) sessionStorage.snowName = name
  $('wait').textContent = '正在连接房间…'
  for (const el of pop.querySelectorAll('input,button:not(.ic)')) el.disabled = true
  party = new Party({type:'party',create,code,name,mode:0,zone:opt.zone},m=>{
    if (m.type === 'disband') {
      const joined = !!party.info
      exitParty()
      if (joined) home()
      const creating = !joined && create
      const fallback = joined ? '房间连接已结束。' : creating ? '创建房间失败。' : '加入房间失败。'
      const detail = typeof m.reason === 'string' ? `错误代码：${m.reason}` : ''
      roomMenu(lanPage,creating,Object.hasOwn(roomErrors,m.reason) ? roomErrors[m.reason] : fallback + detail)
      return
    }
    if (m.type==='reconnect') {
      const text='正在重连 · 第 '+m.attempt+' 次'
      netStatus(text)
      clean()
      if ($('wait')) {
        $('wait').textContent=text
        for (const el of pop.querySelectorAll('select,[data-key="beginParty"]')) el.disabled=true
      }
      return
    }
    if (m.type==='latency') return netStatus(networkLabel+' · '+m.ms+' ms')
    if (m.type==='problem' && $('myTeam')) $('myTeam').value=party.info.id%(party.info.mode<2?4:2)
    if (m.type === 'problem' && $('wait')) $('wait').textContent = roomErrors[m.error] ?? '请稍后再试。'
    if (m.type === 'roster') {
      networkLabel = `${lanPage?'局域网':'服务器'} · 真人 ${m.members.filter(p=>!p.away).length}/8`
      if ($('network')) $('network').textContent = networkLabel
      if (!match && !m.playing) waitingRoom()
      if (m.resumed && match && !m.playing && !g.done) netStatus('正在同步结算…')
    }
    if (m.type==='start') {
      clearInterval(countdown)
      const restore=match && match.round===party.info.round && !g.done
      const pin=restore && g.pin
      match=new Match(m)
      match.round=party.info.round
      if (restore) {
        g=match.game
        g.emit=emit
        g.pin=pin
        acc=0
        then=performance.now()
        notice('已重连 · 回到原座位',1.5)
      } else start()
    }
    if (m.type === 'state' && match && !g.done) match.apply(m.state,m.events,emit)
  })
}
let lanOrigins
async function shareAddresses(code) {
  const select=$('inviteAddress')
  if (!select) return
  try {
    const origins=location.hostname==='127.0.0.1' ? await (lanOrigins ??= fetch('/invite').then(r=>r.json())) : [location.origin]
    if (!origins.length) throw Error()
    for (const url of origins) {
      const link=url+'/lan#room='+code
      select.add(new Option(link,link))
    }
    select.disabled=origins.length===1
    select.parentElement.hidden=false
  } catch {
    lanOrigins=null
    if (select.isConnected) $('wait').textContent='暂无局域网地址。请检查 Wi-Fi，可使用房间号在本机测试。'
  }
}
function netStatus(text) {
  if ($('network')) $('network').textContent=text
  if ($('rtt')) $('rtt').textContent=text
}
function waitingRoom() {
  const {members,id,host,mode:pool,zone,fill=true,resume:key} = party.info
  const owner=id===host, n=pool<2?4:2, teams=houses.slice(n===4?0:4,n===4?4:6)
  const live=members.filter(p=>!p.away).length
  const options=(list,selected)=>list.map((s,i)=>`<option value="${i}" ${i===selected?'selected':''}>${s}</option>`).join('')
  roomPanel(lanPage?'局域网房间':'服务器房间',`
    <div class="codeLine"><span>房间号</span><strong id="shareCode"></strong>${B('copyRoom','复制房号')}</div>
    ${lanPage?'<div class="shareLAN" hidden><select aria-label="局域网邀请地址" id="inviteAddress"></select>'+B('copyLink','复制邀请链接')+'</div>':''}
    <div class="rosterLine"><span id="rtt">${networkLabel}</span><span>剩余 <time id="remaining"></time></span></div>
    <div class="members"></div>
    ${owner?`<div class="roomNav"><label>玩法<select id="roomMode">${options(modes,pool)}</select></label>
      <label>开局地图<select id="roomZone">${options(zones.map(z=>z.name),zone)}</select></label></div>`:
      `<b>${modes[pool]} · ${zones[zone].name} · ${fill?'AI 补位':'仅真人'}</b>`}
    ${key?`<div class="roomNav"><label>我的队伍<select id="myTeam">${options(teams,id%n)}</select></label>
      ${owner?`<label>空位<select id="fillMode">${options(['仅真人','AI 补位'],Number(fill))}</select></label>`:''}</div>`:''}
    <p id="wait" role="status">${owner?(fill?'3 分钟一局 · AI 补齐 '+(8-live)+' 个空位':'3 分钟一局 · 至少两队有真人才能开始'):host===null?'原房主已离开，你可以接任。':'等待房主开始比赛。'}</p>
    ${owner ? B('beginParty','开始比赛','cta') : host===null ? B('claim','接任房主','cta') : ''}
    <div class="links">${B('home','退出房间')}</div>`)
  $('shareCode').textContent=party.info.code
  shareAddresses(party.info.code)
  for (const p of members) {
    const el=document.createElement('div')
    const team=p.id%n
    el.style.setProperty('--side',uniforms[(n===4?0:4)+team])
    el.className=p.away?'away':p.id===host?'owner':''
    const role=document.createElement('small')
    role.textContent=[teams[team],p.id===host?'房主':'',p.id===id?'你':'',p.away?'重连中':''].filter(Boolean).join(' · ')
    el.append(p.name,role)
    pop.querySelector('.members').append(el)
  }
  if ($('myTeam')) $('myTeam').onchange=e=>party.send({type:'team',team:Number(e.target.value)})
  if (owner) for (const el of pop.querySelectorAll('#roomMode,#roomZone,#fillMode')) el.onchange=()=>
    party.send({type:'settings',mode:Number($('roomMode').value),zone:Number($('roomZone').value),fill:$('fillMode')?.value!=='0'})
  function tick() {
    const left = Math.max(0,Math.ceil((party.deadline-performance.now())/1000))
    $('remaining').textContent = `${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`
  }
  clearInterval(countdown)
  tick()
  countdown = setInterval(tick,1000)
}
async function copyRoom(link=false) {
  const text=link?$('inviteAddress').value:$('shareCode').textContent, status=$('wait')
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const input=document.createElement('textarea')
    input.value=text
    status.append(input)
    input.select()
    if (!document.execCommand('copy')) return
    input.remove()
  }
  status.textContent=link?'邀请链接已复制，同一网络的同学打开即可进房。':'房间号已复制'
}
function exitParty() {
  clearInterval(countdown)
  party?.end()
  party = null
}
addEventListener('pagehide',exitParty)
function home() {
  exitParty()
  match = null
  set('home')
  g = new Game({ club: opt.club, dusk: opt.dusk })
  v.reset()
  if(winterHome){
    g.winterPreview=true
    document.body.classList.add('solstice')
    main.innerHTML=welcome(I,B,opt.firVisit)
    v.frame(g,true,0,null,true)
    return
  }
  main.innerHTML = `
 <div class="poster" style="--team:${uniforms[opt.club]}">
   <div class="title">
    <div class="special"><span>${I('Snowflake', 17)} 圣诞限定</span><i></i> YUNGU &nbsp; / &nbsp; WINTER &nbsp; 2026</div>
    <h1>雪球大战</h1>
    <div class="byline">SNOWBALL FIGHT <i></i><b></b><b></b><b></b></div>
   </div>
   <div class="choose">
    ${hosted ? B('online', I('Users',21)+' 联机对战 <small>局域网 / 服务器</small>'+I('ChevronRight',18),'netplay') : ''}
    <div class="clubhead">选择队伍 <span></span> <em>${opt.club < 4 ? '四院赛' : '年级赛'}</em></div>
    <div class="clubs">${houses.map((h, i) => B('club' + i, badge(i) + '<span>' + (i < 4 ? h : '年级') + '</span>', 'club' + (i === opt.club ? ' active' : ''), '代表' + h)).join('')}</div>
    <div class="startrow">${B('play', (hosted ? '<span>单人训练</span>' : '<span>开始游戏</span>') + I('ChevronsRight', 26), 'cta')}
    ${B('options', I('Settings2', 21) + '<span>' + matchTitle() + '<small>' + zones[opt.zone].name + ' · ' + (opt.time ? opt.time / 60 + ' 分钟' : '不限时') + '</small></span>' + I('ChevronRight', 15), 'chosen', '比赛设置')}</div>
   </div>
 </div>
 <footer><div>${I('Trophy', 17)} 个人最佳 <strong>${opt.best}</strong> 淘汰</div><div>${I('Users', 17)} 7 名电脑选手 · ${opt.club < 4 ? '每院 2 人' : '每队 4 人'}</div></footer>`
  if(!hosted&&!lanPage) main.insertAdjacentHTML('beforeend',B('classroom','<img alt="" src="'+winterCover+'"><span>冬日教室<small>自由漫游　·　课间雪仗</small></span>'+I('ChevronRight',18),'return-winter','进入冬日教室'))
  v.frame(g, true, 0, null, true)
}
function panel(name) {
  dialog = name
  if (!name) {
    pop.innerHTML = ''
    return
  }
  const pick = (key, title, arr) =>
    '<section><p>' +
    title +
    '</p><div class="row">' +
    arr.map(([n, l]) => B(key + n, l, n === opt[key] ? 'picked' : '')).join('') +
    '</div></section>'
  const controller =
    '<div class="sensitivity"><label for="sense">转向灵敏度</label><input id="sense" type="range" min="45" max="180" step="5" value="' +
    opt.sensitivity +
    '"><output id="sensetxt">' +
    opt.sensitivity +
    '%</output></div>'
  const line = (l, r) => '<div class="how"><b>' + l + '</b><span>' + r + '</span></div>'
  let title = '',
    content = ''
  if (name === 'options') {
    title = '比赛设置'
    const area = zones[opt.zone]
    // Keep zone IDs stable for old saves while grouping the indoor choices first.
    const order = [
      16, 17, 11, 24, 15, 27, 26, 21, 28, 22, 18, 20, 25, 19, 29, 30, 12, 13, 14, 3, 1, 10, 5, 4, 0,
      8, 9, 7, 2, 23, 6,
    ]
    const others = zones.map((_, i) => i).filter((i) => !order.includes(i))
    const preview = opt.zone < 31 ? opt.zone : 0
    const xx = ((preview % 4) * 100) / 3,
      yy = (Math.floor(preview / 4) * 100) / 7
    const locations = [...order, ...others]
      .map((i) => B('zone' + i, zones[i].name, i === opt.zone ? 'picked' : ''))
      .join('')
    pop.style.setProperty('--views', 'url("' + (opt.dusk ? duskURL : sunnyURL) + '")')
    content =
      '<section class="venues"><div class="preview" style="background-position:' +
      xx +
      '% ' +
      yy +
      '%">' +
      '<b>' +
      I('MapPin', 14) +
      ' 开局地点</b><h3>' +
      area.name +
      '</h3>' +
      '<span>' +
      (opt.dusk ? '圣诞暮光' : '晴日雪景') +
      '</span></div>' +
      '<div class="row">' +
      locations +
      '</div></section><div class="matchOptions">' +
      pick('rule', '胜负规则', [
        [0, '淘汰赛'],
        [1, '占点赛'],
      ]) +
      '<p class="rule">' +
      (opt.rule
        ? '占点每 45 秒转移。圈内人数占优的队伍每秒得 1 分。'
        : '每淘汰一名对手，队伍得 1 分。队友间不会误伤。') +
      '</p>' +
      pick('dusk', '校园光线', [
        [1, '圣诞暮光'],
        [0, '晴日雪景'],
      ]) +
      pick('time', '每局时长', [
        [120, '2 分钟'],
        [180, '3 分钟'],
        [300, '5 分钟'],
        [600, '10 分钟'],
        [0, '不限时'],
      ]) +
      pick('limit', '累计命中几球出局', [
        [2, '2 球'],
        [3, '3 球'],
        [5, '5 球'],
      ]) +
      pick(
        'level',
        '电脑对手',
        levels.map((s, i) => [i, s]),
      ) +
      pick('music', '背景音乐', [
        [true, '开启'],
        [false, '关闭'],
      ]) +
      controller +
      B('close', '完成', 'cta') +
      '</div>'
  }
  if (name === 'help') {
    title = '怎么玩'
    content =
      '<p class="explain">' +
      matchTitle() +
      '，' +
      (opt.club < 4 ? '四院各 2 人' : 'G11 对 G12，各 4 人') +
      '。' +
      (opt.rule
        ? '每 45 秒换点，圈内人数占优的队伍每秒得 1 分，平手不计。'
        : '每淘汰一名对手，队伍得 1 分。') +
      '被砸中 ' +
      opt.limit +
      ' 次出局，约 2 秒后回场。队友之间不会误伤。</p>' +
      '<p class="explain travel">食堂、教学街和楼梯可以直接跑进去。长按' +
      (touch ? '跳跃' : '空格') +
      '升空，向前飞过屋檐，松开后滑翔落地。按' +
      (touch ? '定位图标' : ' M ') +
      '查看地图，点击地名标记方向。楼梯在小地图上标为金色。不限时对局可暂停结算。</p>' +
      (touch
        ? line('左侧滑动', '移动') +
          line('右侧滑动', '转动视角') +
          line('按住雪球', '自动瞄准视野内对手') +
          line('雪浪', '命中三次后点击释放') +
          line('轻点对手', '向指定对手投球')
        : line('W A S D', '移动') +
          line('触控板 / 鼠标', '单指滑动转头，双指也能转向') +
          line('R / 方向键', '快速回头 / 转向') +
          line('F 或左键 / J', '按住连投 / 自动追投视野内对手') +
          line('右键或 C', '按住拉近瞄准') +
          line('Q', '雪浪 · 震开身边的对手') +
          line('空格 / Shift / E', '跳跃 / 冲刺并快跑 / 反弹') +
          line('V / L / H', '视角 / 光线 / 隐藏界面') +
          line('Tab / Esc', '排行 / 暂停')) +
      '<p class="explain hint">' +
      I('Bell', 24) +
      ' 命中三次攒满雪浪，震开 9 米内无遮挡的对手，扣两格。每次间隔不超过 2.7 秒的三连击还能开启 5 秒暴雪连投，下一球会溅射。捡金铃也能加速。</p><p class="explain">浅蓝弧线提示脚步，橙色提示对手准备投球。3.5 秒没被击中就开始恢复，淘汰对手会刷新冲刺。</p>' +
      B('close', '知道了', 'cta')
  }
  if (name === 'pause' || name === 'end') {
    const end = name === 'end',
      place = g.standings().find((p) => !p.i).rank,
      tie = g.standings().filter((t) => t.rank === 1).length > 1
    title = end
      ? place === 1
        ? g.teams[0].name + (tie ? ' 并列第一' : ' 获胜！')
        : g.teams[0].name + ' 第 ' + place + ' 名'
      : match ? '联机比赛仍在进行' : '比赛暂停'
    content =
      table() +
      '<p class="result">命中 ' +
      g.me.hits +
      ' 次　·　连续淘汰 ' +
      g.me.best +
      ' 次　·　成功反弹 ' +
      g.me.saves +
      ' 次</p>' +
      (end ? '' : controller) +
      B(
        end ? 'play' : 'resume',
        I(end ? 'RotateCcw' : 'Play') + (end ? (party?'返回房间':'再来一局') : '继续比赛'),
        'cta',
      ) +
      (!match && !end && !opt.time && !g.solstice ? B('finish', '结束并结算', 'settle') : '') +
      '<div class="links">' +
      B('home', I('House', 17) + (party ? ' 退出房间' : ' 返回首页')) +
      (end || match
        ? ''
        : B('rescue', I('MapPin', 17) + ' 脱困') + B('restart', I('RotateCcw', 17) + ' 重开')) +
      B('help', I('CircleHelp', 17) + ' 玩法') +
      '</div>'
  }
  if(name==='pause'&&g.quiet){
    title=g.canopyVisit?'巨树漫游':'冬日教室'
    content='<p class="explain">'+(g.canopyVisit?
      (touch?'沿灯走，到树干向右上坡。长按跳跃可以飞上高枝，松手滑翔。':'沿灯走，到树干向右上坡。长按空格可以升空，松开滑翔。L 切换天色，N 拍明信片。') :
      touch?'左手移动，右手转向。轻点画面扔雪球，靠近课桌可以放下围巾。':'WASD 移动，左键或 F 投球。对准桌面按 G 放下红围巾，再按一次就收回。L 切换暮色，H 隐藏界面，N 拍明信片。')+'</p>'+controller+
      B('resume','继续逛逛','cta')+'<div class="links">'+B('photo','拍明信片')+(touch?B('sky',g.dusk?'晴日':'暮色'):'')+B('restart',g.canopyVisit?'回到树下':'回到后排')+B('fight','课间雪仗')+B('home','返回首页')+'</div>'
  }
  pop.innerHTML =
    '<div class="dialog"><article role="dialog" aria-modal="true" aria-label="' +
    title +
    '">' +
    (name === 'end' ? '' : icon(name === 'pause' ? 'resume' : 'close', 'X', '关闭')) +
    '<h2>' +
    title +
    '</h2>' +
    content +
    '</article></div>'
}
function table() {
  return (
    '<div class="teamTotals">' +
    g
      .standings()
      .map(
        (t) =>
          '<div class="' +
          (!t.i ? 'mine' : '') +
          '">' +
          badge(t.id) +
          '<div>' +
          t.name +
          '<strong>' +
          t.score +
          ' 分</strong></div></div>',
      )
      .join('') +
    '</div><div class="list"><div><span>排名</span><span>选手</span><span>淘汰</span><span>命中</span><span>出局</span></div>' +
    rank(g.p.filter(p=>!p.absent))
      .map(
        (p) =>
          '<div class="' +
          (p.id ? '' : 'self') +
          '"><span>' +
          p.rank +
          '</span><span><i style="background:' +
          p.c +
          '"></i>' +
          p.name +
          '</span><strong>' +
          p.score +
          '</strong><span>' +
          p.hits +
          '</span><span>' +
          p.off +
          '</span></div>',
      )
      .join('') +
    '</div>'
  )
}
let slow = 0,
  wasReady = false,
  messageUntil = 0,
  noticeUntil = 0
function notice(str, seconds = 1.15) {
  if (!$('notice')) return
  $('notice').innerHTML = str
  noticeUntil = g.t + seconds
}
function emit(k, a, b, rebound, splash) {
  v.event(k, a, b)
  const me = g.me
  if (k === 'end') {
    if(!g.solstice)opt.best = Math.max(opt.best, me.score)
    save()
    set('end')
    panel('end')
    sound.play(a.find((p) => !p.i).rank === 1 ? 'win' : 'loss')
  }
  if (k === 'shift') {
    g.pin = null
    notice('新占点 · ' + a.name, 2)
    sound.play('lead')
  }
  if (k === 'lift' && a === me) sound.play('dash')
  if (k === 'bell' && a === me) {
    sound.play('lead')
    notice('金铃连投！')
  }
  if (k === 'basket' && b === me) {
    sound.play('burst')
    notice('空心入筐 · 暴雪连投 5 秒', 1.5)
  }
  if (k === 'splash' && (a === me || Math.hypot(a.x - me.x, a.z - me.z) < 12)) sound.play('splash')
  if (k === 'heal') sound.play('heal')
  if (k === 'wave' && a === me) {
    sound.play('wave')
    notice(b ? '雪浪冲击　×' + b : '雪浪', 0.84)
  }
  if (k === 'warn' || k === 'whizz') {
    const origin = k === 'whizz' ? a.owner : a
    sound.spatial(k, Math.sin(Math.atan2(origin.z - me.z, origin.x - me.x) - v.angle()), 1)
  }
  if (k === 'blizzard') sound.play('burst')
  if (k === 'flurry') sound.play('flurry')
  if (k === 'powder' && a.owner === me && Math.hypot(a.x - me.x, a.z - me.z) < 13)
    sound.play('swish')
  if (k === 'toss' && a === me) sound.play('snow')
  if (k === 'dash' && a === me) sound.play('dash')
  if (k === 'reach' && a === me) sound.play('catch')
  if (k === 'touch') {
    if (a === me) {
      sound.play('powder')
      $('flash').animate([{ opacity: 0.87 }, { opacity: 0 }], { duration: 390 })
    }
    if (b === me) {
      if (!splash) sound.play('tag', me.combo)
      const c = $('combo')
      c.innerHTML = me.combo > 1 ? '<b>×' + me.combo + '</b> 连击' : ''
      c.animate(
        [
          { opacity: 0, transform: 'scale(1.35) rotate(-6deg)' },
          { opacity: 1, transform: 'scale(1) rotate(-6deg)', offset: 0.28 },
          { opacity: 1 },
        ],
        { duration: 390 },
      )
      if (!splash)
        notice(
          (rebound ? '反弹命中 ' : '命中 ') + a.name + '　' + (g.limit - a.left) + ' / ' + g.limit,
          0.65,
        )
    }
  }
  if (k === 'back' && a === me) {
    v.back(a, g.rule ? g.area : g.pack)
    notice('回场保护', 0.88)
  }
  if (k === 'save' || k === 'point') {
    if (a === me) {
      slow = 0.062
      const reward = $('reward')
      reward.innerHTML =
        '<b>' +
        (a.chain >= 2 ? a.chain + ' 连淘汰' : '淘汰') +
        '</b>　' +
        b.name +
        (g.rule ? '' : '　+1')
      reward.getAnimations().forEach((o) => o.cancel())
      reward.animate(
        [
          { opacity: 0, transform: 'translate(-50%,16px) scale(.72)' },
          { opacity: 1, transform: 'translate(-50%,0) scale(1.18)', offset: 0.11 },
          { opacity: 1, transform: 'translate(-50%,0) scale(1)', offset: 0.25 },
          { opacity: 1, offset: 0.76 },
          { opacity: 0, transform: 'translate(-50%,-14px)' },
        ],
        { duration: 1250 },
      )
      $('notice').innerHTML = ''
      sound.play('finish', a.chain)
    }
    if (b === me) sound.play('off')
    $('news').textContent = a.name + '　' + (k === 'save' ? '反弹淘汰' : '淘汰') + '　' + b.name
    messageUntil = g.t + 2.6
  }
}

function requestLock() {
  if (touch || document.pointerLockElement || !ice.requestPointerLock) return
  try {
    ice.requestPointerLock()?.catch(() => {})
  } catch {}
}
let liftUI
function toggleSky() {
  g.dusk = 1 - g.dusk
  opt.dusk = g.dusk
  save()
}
function start() {
  liftUI?.remove()
  set('play')
  v.reset()
  const special=winterHome&&!match&&!parseSpot(location.hash)
  const forest=special&&lesson==='tree'&&opt.firVisit
  const visit=lesson==='quiet'||forest
  g = match?.game ?? new Game({ ...opt, emit, cinematics:true,...(special?{time:visit?0:90,rule:0}:{}) })
  document.body.classList.toggle('quiet',special&&visit)
  g.emit = emit
  liftUI=match?null:elevator({g,view:v,touch,clean,sound})
  g.canMarkSeat=!match
  let place = special?arrive(g,visit):!match && parseSpot(location.hash)
  if(forest){
    g.firTime=duration
    g.canopyVisit=true
    Object.assign(g.me,rootEntry,{fir:true})
    place={...rootEntry,start:[rootEntry.x,rootEntry.z,-Math.PI/2,.37],name:'巨树漫游'}
  }
  if (place&&!special) {
    const here = arrival(place)
    if(here){
      Object.assign(g.me, here)
      place.start[0] = here.x
      place.start[1] = here.z
      inspect.toggle()
    }else place=null
  }
  v.back(g.me, place || g.area)
  requestLock()
  if(!g.quiet && !gathering(g))sound.play('start')
  acc = 0
  then = performance.now()
  messageUntil = noticeUntil = slow = 0
  wasReady = false
  main.innerHTML = `
 <div id="flash"></div>${match ? '<span class="latency" id="network">'+networkLabel+'</span>' : ''}
 <div class="teams">${g.teams.map((t, i) => (i === g.teamCount / 2 ? '<b id="time"></b>' : '') + '<div class="squad" style="--col:' + t.color + '">' + badge(t.id) + '<div><small>' + (i === 0 ? '我方 · ' : '') + t.name + '</small><strong id="pts' + i + '">0</strong></div></div>').join('')}</div>
 ${B('board', I('Trophy', 15) + '<span id="rule">' + (g.solstice?'课间雪仗':match ? modes[match.mode] : matchTitle()) + '</span>' + (touch ? '' : ' <kbd>Tab</kbd>'), 'board', '排行榜')}
 <div id="goal"></div>
 <div id="news"></div><div id="notice"></div><div id="out"></div>
 <div class="vitals">${I('Snowflake', 26)}<div><div id="health"></div><div id="status"></div></div></div>
 <div id="power"></div><div id="combo"></div><div id="reward"></div>
 ${B('wave', I('Snowflake', 22) + '<span>雪浪</span><b id="charge"></b>' + (touch ? '' : '<kbd>Q</kbd>'), 'wave', '雪浪 · 命中三次后，震开九米内的对手')}
 <div id="guide"><kbd>WASD</kbd> 移动　 单指转向　 <kbd>左键 / F</kbd> 连投　 <kbd>C</kbd> 拉近　 <kbd>J</kbd> 追投　 <kbd>R</kbd> 回头　 <kbd>长按空格</kbd> 升空　 <kbd>M</kbd> 地图</div>
 <div class="actions">${B('dash', I('Wind', 25) + '<span>冲刺</span><kbd>Shift</kbd>', 'skill')}${B('jump', I('ArrowUp', 25) + '<span>跳跃</span><kbd>空格</kbd>', 'skill')}${B('shield', I('Shield', 24) + '<span>反弹</span><kbd>E</kbd>', 'skill')}${touch ? B('auto', I('Snowflake', 36), 'skill auto', '连续投雪球') : ''}</div>
 ${touch ? '<div class="pad"><div id="stick"></div></div>' : ''}<div id="table"></div>`
  if(g.quiet) main.insertAdjacentHTML('beforeend','<div id="winterbar">'+
      (forest ? (touch?'沿灯走　到树干向右上坡　长按跳跃升空':'沿灯走到树干，再向右上坡　　长按空格升空　　L 切换天色　　N 拍明信片') :
      (touch?'左侧移动　右侧转向　轻点投球':'WASD 移动　　F 投球　　G 选座　　L 切换天色　　H 隐藏界面　　N 拍明信片'))+
      '</div>'+B('seat','', 'seat-button'))
  v.frame(g, false, 0, null, true)
  hud()
  const area = (place || g.area).name
  if(!match&&!g.quiet&&!g.solstice&&indoors(g.me)&&!touch)notice('冬日教室　G 选座　N 拍明信片',3.8)
  if (area === '室内篮球馆' || area === '风雨球场')
    notice(touch ? '轻点篮圈投篮 · 命中获暴雪连投' : '瞄准篮圈，准星变金后按 F 投篮', 3.2)
  if (area === '游泳馆')
    notice(touch ? '游向池边自动上岸 · 点跳跃出水' : '游向池边自动上岸 · 空格跃出水面', 3.2)
  then = performance.now()
}
function pause() {
  if(liftUI?.active)return
  if (mode !== 'play') return
  set('pause')
  $('table').innerHTML = ''
  panel('pause')
}
function resume() {
  if (mode !== 'pause') return
  set('play')
  then = performance.now()
  requestLock()
}
function photo(){
  if((!g.quiet&&(match||!indoors(g.me)||g.me.out))||mapping||!['play','pause'].includes(mode))return
  set('pause');dialog='card'
  g.cleanView=true
  v.frame(g,false,0,null)
  cardEditor(pop,ice,v.seat,B,icon,touch)
  g.cleanView=false
}
function chooseSeat(){
  if(!match&&(g.quiet||indoors(g.me))&&!g.me.out&&mode==='play'&&!mapping) {
    const text=v.seat.choose();notice(text+(v.seat.mine()!==-1&&v.seat.at()>=0?(touch?'　暂停可拍明信片':'　按 N 拍明信片'):''),2.2)
    if(v.seat.at()>=0)sound.play('catch')
    hud()
  }
}
function hud() {
  if(g.quiet){
    if(g.t>noticeUntil)$('notice').innerHTML=''
    const target=v.seat.at(),b=main.querySelector('.seat-button')
    b.hidden=target<0
    if(target>=0)b.textContent=(touch?'':'G　')+(target===v.seat.mine()?'取回红围巾':'把红围巾放在这里')
    $('winterbar').hidden=g.t>12||target>=0
    if(!g.pin){$('goal').textContent='';return}
  }
  const a = g.me,
    n = Math.ceil(g.time - g.t)
  $('time').textContent = !match && !g.solstice && !opt.time
    ? '∞'
    : String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0')
  $('time').style.color = n <= 10 ? '#ffc24c' : 'white'
  g.teams.forEach((t, i) => ($('pts' + i).textContent = t.score))
  updateTrail(g)
  if (g.pin) {
    const pos = g.pin
    const dist = Math.round(Math.hypot(a.x - pos.x, a.z - pos.z, a.y - pos.y))
    const path = g.way?.points
    const next = path?.[0] || pos
    const ang = Math.atan2(next.z - a.z, next.x - a.x) - v.angle()
    const dir = '↑↗→↘↓↙←↖'[((Math.round((ang * 4) / Math.PI) % 8) + 8) % 8]
    const flight=next.air==='rise' ? '↑ 长按'+(touch?'跳跃':'空格')+'升至 '+next.y+' m' :
      next.air==='cross' ? dir+' 保持升空，向前飞 '+Math.round(Math.hypot(next.x-a.x,next.z-a.z))+' m' :
      next.air==='land' ? '↓ 松开'+(touch?'跳跃':'空格')+'，落到标记处' : ''
    $('goal').textContent = flight ? pos.name+'　'+flight :
      dir +
      ' ' +
      pos.name +
      '　' +
      (path?.length > 1
        ? '沿路 ' +
          Math.round(
            path.reduce(
              (sum, q, i) =>
                sum + Math.hypot(q.x - (path[i - 1] || a).x, q.z - (path[i - 1] || a).z, q.y - (path[i - 1] || a).y),
              0,
            ),
          )
        : dist) +
      ' m' +
      (path?.length > 1 ? '' : pos.y > a.y + 4 ? '　↑ 长按升空' : pos.y < a.y - 4 ? '　↓ 下降' : '')
    if ((pos.landing ? dist<2 && Math.abs(a.y-pos.y)<.23 : dist<4) && (!path || path.length === 1) && !(next.air && a.flying)) {
      notice('到达 · ' + pos.name)
      g.pin = null
    }
  } else if (g.rule) {
    const team = g.teams[g.control]
    const dist = Math.round(Math.hypot(a.x - g.area.x, a.z - g.area.z, a.y - g.area.y))
    const ang = Math.atan2(g.area.z - a.z, g.area.x - a.x) - v.angle()
    const dir = '↑↗→↘↓↙←↖'[((Math.round((ang * 4) / Math.PI) % 8) + 8) % 8]
    const clock = g.changeAt < g.time ? ' · ' + Math.ceil(g.changeAt - g.t) + 's' : ''
    $('goal').textContent =
      (dist > 5 ? dir + ' ' + g.area.name + ' ' + dist + 'm' : g.area.name) +
      ' · ' +
      (team ? team.name + ' +1/s' : '争夺中') +
      clock
  } else if (a.flying && !a.out)
    $('goal').textContent = (a.lifting ? '乘风升空' : '滑翔中') + '　' + Math.round(a.y) + ' m'
  else if (touch && g.t < 5) $('goal').textContent = '长按跳跃升空，松开滑翔'
  else $('goal').textContent = ''

  $('out').innerHTML = a.out ? '被雪球砸中了！<br><b>' + Math.ceil(a.out) + ' 秒后回场</b>' : ''
  if (g.t > noticeUntil || a.out) $('notice').innerHTML = ''
  if (g.t > messageUntil) $('news').textContent = ''
  if ($('health').dataset.val !== String(a.left)) {
    $('health').dataset.val = a.left
    $('health').innerHTML =
      '<i></i>'.repeat(a.left) + '<i class="lost"></i>'.repeat(g.limit - a.left)
  }
  $('status').textContent = a.grab
    ? '反弹中'
    : a.guard
      ? '回场保护'
      : '命中 ' + a.hits + '　 淘汰 ' + a.score
  if (a.window < 1.4 || a.out) $('combo').innerHTML = ''
  const fast = a.blizzard || a.power
  $('power').textContent =
    fast && !a.out
      ? (a.blizzard ? (a.charged ? '暴雪连投 · 下一球溅射　' : '暴雪连投　') : '金铃连投　') +
        fast.toFixed(1) +
        's'
      : ''
  $('guide').style.opacity = g.t < 8 ? '1' : '0'
  const full = a.wave >= 3
  const waveButton = $('charge').parentElement
  waveButton.classList.toggle('full', full)
  $('charge').textContent = full ? '就绪' : a.wave + ' / 3'
  if (full && !wasReady) {
    sound.play('ready')
    notice(touch ? '点击雪浪 · 震开近处对手' : '按 Q 释放雪浪 · 震开近处对手', 1.2)
  }
  wasReady = full
  if (tab || $('table').firstChild) $('table').innerHTML = tab ? table() : ''
  for (const [name, t] of [
    ['dash', a.dash],
    ['shield', a.recover],
  ]) {
    const el = document.querySelector('[data-key="' + name + '"]')
    el.classList.toggle('cool', !!t)
    el.querySelector('span').textContent = t ? t.toFixed(1) : name === 'dash' ? '冲刺' : '反弹'
  }
}
function act(k) {
  if (k === 'submitLogin') return
  if (k === 'logout') {
    logout().catch(() => { if ($('signIn')) $('wait').textContent = '本机已退出，未能确认服务器注销。' })
    return signIn()
  }
  if (k === 'online') return lanPage ? roomMenu(true) : lobby()
  if (k === 'lanRoom' || k === 'cloudRoom') return roomMenu(k === 'lanRoom')
  if (k === 'openRoom' || k === 'enterRoom') return roomMenu(pop.querySelector('.roomNav').dataset.service === 'lan',k === 'openRoom')
  if (k === 'localPage') {
    location.href = 'http://127.0.0.1:3215/lan#' + pop.querySelector('.roomNav .picked').dataset.key
    return
  }
  if (k === 'createParty' || k === 'joinParty') return enterParty(k === 'createParty')
  if (k === 'beginParty') return party?.send({type:'begin'})
  if (k === 'claim') return party?.send({type:'claim'})
  if (k === 'copyRoom' || k==='copyLink') return copyRoom(k==='copyLink')
  if (party && k === 'play') {
    match = null
    set('home')
    g = new Game({ club: opt.club, dusk: opt.dusk })
    v.reset()
    main.innerHTML = ''
    return waitingRoom()
  }
  if (match && ['finish','restart','rescue'].includes(k)) return
  sound.enable()
  if(k==='campus'||k==='classroom'){winterHome=k==='classroom';if((winterHome&&parseSpot(location.hash))||(!winterHome&&location.hash==='#winter'))location.hash='';home();return}
  if(k==='canopy' && opt.firVisit && !match && mode==='home'){winterHome=true;lesson='tree';start();return}
  if(k==='seat'){chooseSeat();return}
  if(k==='photo'){photo();return}
  if(k==='sky'&&mode==='pause'&&g.quiet){toggleSky();resume();return}
  if(k==='fight'&&!match){lesson='fight';start();return}
  if (k.startsWith('club')) {
    opt.club = Number(k.at(-1))
    save()
    home()
    return
  }
  if (k === 'wave') return
  if (k === 'play' || k === 'restart') {
    if(mode==='home')lesson='quiet'
    start()
    return
  }
  sound.play('click')
  if (k === 'close') {
    if (mode === 'home') home()
    else panel(mode)
  } else if (k === 'options' || k === 'help') panel(k)
  else if (k === 'home') home()
  else if (k === 'rescue') {
    if (!g.me.out) {
      g.recover()
      v.back(g.me, g.area)
    }
    resume()
  } else if (k === 'resume') resume()
  else if (k === 'pause' || k === 'board') pause()
  else if (k === 'finish' && mode === 'pause' && !opt.time) {
    g.finish()
  } else if (k === 'map' && mode === 'play') {
    if (mapping) {
      clean()
      then = performance.now()
      requestLock()
    } else {
      clean()
      sound.air(null)
      mapping = v.map()
      lastMap = -200
      document.body.classList.add('mapping')
      guide.open(g)
      if (document.pointerLockElement) document.exitPointerLock()
    }
  } else if (k === 'view') notice(v.toggle() ? '第一人称' : '第三人称', 0.6)
  else if (k === 'sound') {
    opt.sound = !opt.sound
    sound.enable()
    header()
    save()
  } else if (k === 'screen') {
    if (document.fullscreenElement) document.exitFullscreen()
    else document.documentElement.requestFullscreen?.().catch(() => {})
  } else {
    const m = k.match(/^(time|level|limit|music|zone|rule|dusk)(.+)$/)
    if (m) {
      opt[m[1]] = m[1] === 'music' ? m[2] === 'true' : Number(m[2])
      save()
      sound.enable()
      g.dusk = opt.dusk
      const height = pop.querySelector('article')?.scrollTop || 0
      panel('options')
      pop.querySelector('article').scrollTop = height
    }
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (b?.dataset.key) act(b.dataset.key)
})
document.addEventListener('input', (e) => {
  if (e.target.id !== 'sense') return
  opt.sensitivity = Number(e.target.value)
  $('sensetxt').textContent = opt.sensitivity + '%'
  save()
})
document.addEventListener(
  'wheel',
  (e) => {
    if (mode !== 'play' || inReveal(g) || mapping || e.ctrlKey) return
    e.preventDefault()
    if (e.shiftKey || e.deltaMode === 1 || (!e.deltaX && v.third() && Math.abs(e.deltaY) >= 80))
      v.zoom(e.deltaY * (e.deltaMode === 1 ? 0.054 : 0.0016))
    else look.wheel(e.deltaX, e.deltaY)
  },
  { passive: false },
)
let previousPoint = null
document.addEventListener('pointerleave', () => {
  previousPoint = null
})

document.addEventListener('contextmenu', (e) => {
  if (!e.target.closest('input')) e.preventDefault()
})
document.addEventListener('pointerlockchange', () => {
  const was = lock
  lock = !!document.pointerLockElement
  previousPoint = null
  mouse = null
  if (was && !lock && mode === 'play' && !mapping) pause()
})
const special = { wave: 'KeyQ', dash: 'ShiftLeft', jump: 'Space', shield: 'KeyE' }
let liftTouch = null,
  dashTouch = null,
  impulse = new Set(),
  tap = null
document.addEventListener('pointerdown', (e) => {
  if(mode==='play' && inReveal(g)){
    if(!match && e.pointerType==='touch' && g.firTime>1 && e.clientY>innerHeight*.89 && e.clientX>innerWidth*.66)
      advanceReveal(g,duration)
    return
  }
  if (mode !== 'play'||liftUI?.active||e.target.closest('#resLift')) return
  let k = e.target.closest('button')?.dataset.key
  if (mapping && !k) {
    guide.start(e)
    return
  }
  if (k) {
    if (special[k]) impulse.add(special[k])
    if (k === 'wave' && g.me.wave < 3) notice('再命中 ' + (3 - g.me.wave) + ' 次可释放雪浪', 0.75)
    if (k === 'jump') liftTouch = e.pointerId
    if (k === 'dash') dashTouch = e.pointerId
    if (k === 'auto') auto = e.pointerId
    return
  }
  if (e.pointerType === 'touch') {
    const p = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, tr: 0 }
    if (e.clientX < innerWidth * 0.43) move = p
    else pan = p
  } else if (e.button === 2) {
    v.focusLens(true)
  } else if (e.button === 0) {
    if (!lock) requestLock()
    mouse = null
    fire = true
    tap = true
    pendingUntil = inputTime() + 0.13
  }
})
document.addEventListener('pointermove', (e) => {
  if(mode==='play' && inReveal(g))return
  if (mapping || mode !== 'play'||liftUI?.active) return
  if (e.pointerType === 'touch') {
    if (e.pointerId === move?.id) {
      move.dx = clamp((e.clientX - move.x) / 44, -1, 1)
      move.dy = clamp((e.clientY - move.y) / 44, -1, 1)
      $('stick').style.transform = 'translate(' + move.dx * 27 + 'px,' + move.dy * 27 + 'px)'
    } else if (e.pointerId === pan?.id) {
      const dx = e.clientX - pan.x,
        dy = e.clientY - pan.y
      pan.tr += Math.abs(dx) + Math.abs(dy)
      look.pointer(dx, dy, true)
      pan.x = e.clientX
      pan.y = e.clientY
    }
  } else {
    if (lock) look.pointer(e.movementX, e.movementY)
    else {
      if (previousPoint && e.timeStamp - previousPoint.t < 950) {
        look.pointer(e.clientX - previousPoint.x, e.clientY - previousPoint.y)
      } else if (Math.abs(e.movementX) + Math.abs(e.movementY) < 110)
        look.pointer(e.movementX, e.movementY)
      previousPoint = { x: e.clientX, y: e.clientY, t: e.timeStamp }
    }
    mouse = null
  }
})
function up(e) {
  if (e.pointerId === liftTouch) liftTouch = null
  if (e.pointerId === dashTouch) dashTouch = null
  if (auto === e.pointerId) auto = false
  if (e.pointerId === move?.id) {
    move = null
    if ($('stick')) $('stick').style.transform = ''
  }
  if (e.pointerId === pan?.id) {
    if (e.type !== 'pointercancel' && pan.tr < 10 && mode === 'play') {
      tap = { x: pan.x, y: pan.y }
      pendingUntil = inputTime() + 0.13
    }
    pan = null
  }
  if (e.button === 2) v?.focusLens(keys.has('KeyC'))
  if (e.button === 0) fire = false
}
document.addEventListener('pointerup', up)
document.addEventListener('pointercancel', up)
document.addEventListener('keydown', (e) => {
  const k = e.code
  if(mode==='play' && inReveal(g) && k!=='Escape' && k!=='KeyP'){
    if(!match && !e.repeat && k==='Space') advanceReveal(g,duration)
    e.preventDefault()
    return
  }
  if(mode==='play'&&!mapping&&liftUI&&(!e.repeat||liftUI.active||k==='KeyT')){
    if(e.repeat&&(liftUI.active||k==='KeyT'))return
    if(liftUI.key(k)){e.preventDefault();return}
  }
  if (e.target.closest('input,select') && (k !== 'Escape' || e.isComposing || e.keyCode === 229)) return
  if (mapping) {
    if (!e.repeat && (k === 'KeyM' || k === 'Escape')) act('map')
    return
  }
  if (k === 'Escape' || k === 'KeyP') {
    if (e.repeat) return
    if (dialog === 'online' || dialog === 'help' || dialog === 'options') act('close')
    else if (mode === 'play') pause()
    else if (mode === 'pause') resume()
    return
  }
  if (mode !== 'play') {
    if (k === 'Enter' && mode === 'home' && !dialog && !e.target.closest('button')) act('play')
    return
  }
  if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k))
    e.preventDefault()
  if (e.repeat) return
  keys.add(k)
  if(k==='KeyN'&&!match&&(g.quiet||indoors(g.me))){e.preventDefault();photo();return}
  if(k==='KeyG')chooseSeat()
  if (k === 'Tab') tab = true
  if (k === 'KeyF') {
    tap = true
    pendingUntil = inputTime() + 0.13
  }
  if (k === 'KeyC') v.focusLens(true)
  if (k === 'KeyQ' && g.me.wave < 3) notice('再命中 ' + (3 - g.me.wave) + ' 次可释放雪浪', 0.75)
  if (k === 'KeyB') inspect.toggle()
  if (k === 'KeyK') inspect.copy()
  if (k === 'KeyR') look.reverse()
  if (k === 'KeyV') act('view')
  if (k === 'KeyH') {
    g.cleanView = document.body.classList.toggle('cinema')
  }
  if (k === 'KeyL') {
    toggleSky()
    notice(g.dusk ? '圣诞暮光' : '晴日雪景', 0.85)
  }
  if (k === 'KeyM') act('map')
  if (['Space', 'KeyQ', 'KeyE', 'ShiftLeft', 'ShiftRight'].includes(k)) impulse.add(k)
})
document.addEventListener('keyup', (e) => {
  keys.delete(e.code)
  if (e.code === 'KeyC') v?.focusLens(false)
  if (e.code === 'Tab') tab = false
})
addEventListener('blur', pause)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
const down = (k) => Number(keys.has(k))
let lastHUD = 0,
  pendingUntil = 0
function inputTime() {
  return match ? match.seq * step : g.t
}
function tick() {
  const f = down('KeyW') - down('KeyS') - (move?.dy || 0),
    s = down('KeyD') - down('KeyA') + (move?.dx || 0)
  const a = v.angle(),
    c = Math.cos(a),
    d = Math.sin(a)
  const sent = g.me.toss
  if (pendingUntil && inputTime() > pendingUntil) {
    pendingUntil = 0
    tap = null
  }
  const stride=g.quiet?2.09:4.2
  const lastStep = Math.floor(g.me.walk / stride)
  const cmd = {
    x: c * f - d * s,
    z: d * f + c * s,
    jump: impulse.has('Space'),
    lift: keys.has('Space') || liftTouch !== null,
    sprint: keys.has('ShiftLeft') || keys.has('ShiftRight') || dashTouch !== null,
    dash: impulse.has('ShiftLeft') || impulse.has('ShiftRight'),
    catchBall: impulse.has('KeyE'),
    wave: impulse.has('KeyQ'),
    look: a,
    auto: !!auto || keys.has('KeyJ'),
    visibleTarget: (auto || keys.has('KeyJ')) && g.me.cool <= step ? v.aimAt(g, null, true) : null,
    toss:
      (tap || fire || keys.has('KeyF')) && !g.me.out && g.me.cool <= step
        ? v.aimAt(g, typeof tap === 'object' ? tap : null)
        : null,
  }
  if(g.quiet&&!g.canopyVisit&&!cmd.sprint&&!g.me.flying){
    const magnitude=Math.max(1,Math.hypot(cmd.x,cmd.z))
    cmd.x*=.396/magnitude;cmd.z*=.396/magnitude
  }
  if (match && party.retrying) return
  if (match) match.input(cmd,m=>party.send(m))
  else g.tick(cmd)
  if (match && cmd.toss) tap = null
  if (Math.floor(g.me.walk / stride) !== lastStep && !g.me.out)
    sound.play(g.me.swimming ? 'stroke' : indoors(g.me)?'tile':'step')
  impulse.clear()
  if (g.me.toss !== sent || g.me.out || g.me.grab) {
    tap = null
    pendingUntil = 0
  }
}
let lastMenu = 0,
  lastMap = 0,
  mapWidth = 0,
  mapHeight = 0
function frame(now) {
  match?.interpolate(now)
  if (mode === 'play') inspect.draw(!mapping, g.me, v)
  const dt = clamp((now - then) / 1000, 0, 0.083)
  then = now
  if(mode==='play' && inReveal(g)){
    if(!document.body.classList.contains('reveal')){
      clean()
      sound.air(null)
      acc=0
      document.body.classList.add('reveal')
    }
    if(!match)advanceReveal(g,dt)
    v.frame(g,false,dt,null)
    requestAnimationFrame(frame)
    return
  }
  if(document.body.classList.contains('reveal')){sound.cut();document.body.classList.remove('reveal')}
  if(mode==='play' && g.me.fir && !opt.firVisit){
    opt.firVisit=true
    save()
  }
  liftUI?.hint(mode==='play'&&!mapping)
  if(mode==='play'&&liftUI?.active){
    g.cleanView=true
    v.frame(g,false,dt,null,false)
    g.cleanView=false
    liftUI.update(dt)
    requestAnimationFrame(frame)
    return
  }
  if (mode === 'play' && !mapping) {
    v.quality(dt)
    look.update(
      dt,
      v,
      down('ArrowRight') - down('ArrowLeft'),
      down('ArrowDown') - down('ArrowUp'),
      !!auto || keys.has('KeyJ'),
    )
    if(!g.quiet && (g.t>0 || !gathering(g)))sound.music()
    sound.air(g.me)
    acc += match ? dt : dt - 0.4 * Math.min(dt, slow)
    slow = Math.max(0, slow - dt)
    while (acc >= step && mode === 'play' && !inReveal(g)) {
      tick()
      acc -= step
    }
    if (now - lastHUD > 72 || mode === 'end') {
      hud()
      lastHUD = now
    }
  }
  if (mode === 'play' && !mapping) {
    if (match) match.render(dt, () => v.frame(g, false, dt, mouse))
    else v.frame(g, false, dt, mouse)
  }
  else if (
    mode === 'play' &&
    mapping &&
    (now - lastMap > 120 || mapWidth !== innerWidth || mapHeight !== innerHeight)
  ) {
    guide.update()
    v.frame(g, false, 0, null)
    lastMap = now
    mapWidth = innerWidth
    mapHeight = innerHeight
  } else if (mode === 'home' && now - lastMenu >= 32) {
    v.frame(g, true, Math.min(0.08, (now - lastMenu) / 1000), null)
    lastMenu = now
  }
  requestAnimationFrame(frame)
}
view(sound)
  .then((result) => {
    v = result
    home()
    if (lanPage) {
      roomMenu(true,location.hash === '#openRoom')
      if (inviteCode(location.hash)) {
        $('wait').textContent='房间号已填好，输入昵称即可加入。'
        $('nick').focus()
      }
    }
    $('loading').remove()
    requestAnimationFrame(frame)
  })
  .catch((err) => {
    console.error(err)
    $('loading').innerText = '加载失败，请用支持 WebGL 2 的新版 Chrome 打开。'
  })
