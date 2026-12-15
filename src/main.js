import sunnyURL from './sunny.webp'
import duskURL from './dusk.webp'
import { inspector, parseSpot } from './inspect.js'
const inspect = inspector()
inspect.reset()
import { lookController } from './look.js'
import { pickPoint } from './map.js'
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
  zone: 16,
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
function clean() {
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
  document.body.className = mode + (touch ? ' touch' : '')
  dialog = ''
  pop.innerHTML = ''
  clean()
  if (mode !== 'play' && document.pointerLockElement) document.exitPointerLock()
  header()
}
function home() {
  set('home')
  g = new Game({ club: opt.club, dusk: opt.dusk })
  v.reset()
  main.innerHTML = `
 <div class="poster" style="--team:${uniforms[opt.club]}">
   <div class="title">
    <div class="special"><span>${I('Snowflake', 17)} 圣诞限定</span><i></i> YUNGU &nbsp; / &nbsp; WINTER &nbsp; 2026</div>
    <h1>雪球大战</h1>
    <div class="byline">SNOWBALL FIGHT <i></i><b></b><b></b><b></b></div>
   </div>
   <div class="choose">
    <div class="clubhead">选择队伍 <span></span> <em>${opt.club < 4 ? '四院赛' : '年级赛'}</em></div>
    <div class="clubs">${houses.map((h, i) => B('club' + i, badge(i) + '<span>' + (i < 4 ? h : '年级') + '</span>', 'club' + (i === opt.club ? ' active' : ''), '代表' + h)).join('')}</div>
    <div class="startrow">${B('play', '<span>开始游戏</span>' + I('ChevronsRight', 26), 'cta')}
    ${B('options', I('Settings2', 21) + '<span>' + matchTitle() + '<small>' + zones[opt.zone].name + ' · ' + (opt.time ? opt.time / 60 + ' 分钟' : '不限时') + '</small></span>' + I('ChevronRight', 15), 'chosen', '比赛设置')}</div>
   </div>
 </div>
 <footer><div>${I('Trophy', 17)} 个人最佳 <strong>${opt.best}</strong> 淘汰</div><div>${I('Users', 17)} 7 名电脑选手 · ${opt.club < 4 ? '每院 2 人' : '每队 4 人'}</div></footer>`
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
      : '比赛暂停'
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
        I(end ? 'RotateCcw' : 'Play') + (end ? '再来一局' : '继续比赛'),
        'cta',
      ) +
      (!end && !opt.time ? B('finish', '结束并结算', 'settle') : '') +
      '<div class="links">' +
      B('home', I('House', 17) + ' 返回首页') +
      (end
        ? ''
        : B('rescue', I('MapPin', 17) + ' 脱困') + B('restart', I('RotateCcw', 17) + ' 重开')) +
      B('help', I('CircleHelp', 17) + ' 玩法') +
      '</div>'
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
    rank(g.p)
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
    opt.best = Math.max(opt.best, me.score)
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
  if (k === 'wave') {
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
function start() {
  set('play')
  v.reset()
  g = new Game({ ...opt, emit })
  const place = parseSpot(location.hash)
  if (place) {
    Object.assign(g.me, { x: place.x, y: place.y, z: place.z })
    inspect.toggle()
  }
  v.back(g.me, place || g.area)
  requestLock()
  sound.play('start')
  acc = 0
  then = performance.now()
  messageUntil = noticeUntil = slow = 0
  wasReady = false
  main.innerHTML = `
 <div id="flash"></div>
 <div class="teams">${g.teams.map((t, i) => (i === g.teamCount / 2 ? '<b id="time"></b>' : '') + '<div class="squad" style="--col:' + t.color + '">' + badge(t.id) + '<div><small>' + (i === 0 ? '我方 · ' : '') + t.name + '</small><strong id="pts' + i + '">0</strong></div></div>').join('')}</div>
 ${B('board', I('Trophy', 15) + '<span id="rule">' + matchTitle() + '</span>' + (touch ? '' : ' <kbd>Tab</kbd>'), 'board', '排行榜')}
 <div id="goal"></div>
 <div id="news"></div><div id="notice"></div><div id="out"></div>
 <div class="vitals">${I('Snowflake', 26)}<div><div id="health"></div><div id="status"></div></div></div>
 <div id="power"></div><div id="combo"></div><div id="reward"></div>
 ${B('wave', I('Snowflake', 22) + '<span>雪浪</span><b id="charge"></b>' + (touch ? '' : '<kbd>Q</kbd>'), 'wave', '雪浪 · 命中三次后，震开九米内的对手')}
 <div id="guide"><kbd>WASD</kbd> 移动　 单指转向　 <kbd>左键 / F</kbd> 连投　 <kbd>C</kbd> 拉近　 <kbd>J</kbd> 追投　 <kbd>R</kbd> 回头　 <kbd>长按空格</kbd> 升空　 <kbd>M</kbd> 地图</div>
 <div class="actions">${B('dash', I('Wind', 25) + '<span>冲刺</span><kbd>Shift</kbd>', 'skill')}${B('jump', I('ArrowUp', 25) + '<span>跳跃</span><kbd>空格</kbd>', 'skill')}${B('shield', I('Shield', 24) + '<span>反弹</span><kbd>E</kbd>', 'skill')}${touch ? B('auto', I('Snowflake', 36), 'skill auto', '连续投雪球') : ''}</div>
 ${touch ? '<div class="pad"><div id="stick"></div></div>' : ''}<div id="table"></div>`
  v.frame(g, false, 0, null, true)
  hud()
  const area = (place || g.area).name
  if (area === '室内篮球馆' || area === '风雨球场')
    notice(touch ? '轻点篮圈投篮 · 命中获暴雪连投' : '瞄准篮圈，准星变金后按 F 投篮', 3.2)
  if (area === '游泳馆')
    notice(touch ? '游向池边自动上岸 · 点跳跃出水' : '游向池边自动上岸 · 空格跃出水面', 3.2)
  then = performance.now()
}
function pause() {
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
function hud() {
  const a = g.me,
    n = Math.ceil(g.time - g.t)
  $('time').textContent = !opt.time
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
    $('goal').textContent =
      dir +
      ' ' +
      pos.name +
      '　' +
      (path?.length > 1
        ? '沿路 ' +
          Math.round(
            path.reduce(
              (sum, q, i) =>
                sum + Math.hypot(q.x - (path[i - 1] || a).x, q.z - (path[i - 1] || a).z),
              0,
            ),
          )
        : dist) +
      ' m' +
      (path?.length > 1 ? '' : pos.y > a.y + 4 ? '　↑ 长按升空' : pos.y < a.y - 4 ? '　↓ 下降' : '')
    if (dist < 4 && (!path || path.length === 1)) {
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
  sound.enable()
  if (k.startsWith('club')) {
    opt.club = Number(k.at(-1))
    save()
    home()
    return
  }
  if (k === 'wave') return
  if (k === 'play' || k === 'restart') {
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
      mapping = v.map()
      lastMap = -200
      document.body.classList.add('mapping')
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
  if (b) act(b.dataset.key)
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
    if (mode !== 'play' || mapping || e.ctrlKey) return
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

document.addEventListener('contextmenu', (e) => e.preventDefault())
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
  if (mode !== 'play') return
  let k = e.target.closest('button')?.dataset.key
  if (mapping && !k) {
    const pin = pickPoint(e.clientX, e.clientY, innerWidth, innerHeight)
    g.pin = pin === g.pin ? null : pin
    g.way = null
    updateTrail(g)
    act('map')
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
    pendingUntil = g.t + 0.13
  }
})
document.addEventListener('pointermove', (e) => {
  if (mapping || mode !== 'play') return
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
      pendingUntil = g.t + 0.13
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
  if (mapping) {
    if (!e.repeat && (k === 'KeyM' || k === 'Escape')) act('map')
    return
  }
  if (k === 'Escape' || k === 'KeyP') {
    if (e.repeat) return
    if (dialog === 'help' || dialog === 'options') act('close')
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
  if (k === 'Tab') tab = true
  if (k === 'KeyF') {
    tap = true
    pendingUntil = g.t + 0.13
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
    g.dusk = opt.dusk = 1 - opt.dusk
    save()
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
function tick() {
  const f = down('KeyW') - down('KeyS') - (move?.dy || 0),
    s = down('KeyD') - down('KeyA') + (move?.dx || 0)
  const a = v.angle(),
    c = Math.cos(a),
    d = Math.sin(a)
  const sent = g.me.toss
  if (pendingUntil && g.t > pendingUntil) {
    pendingUntil = 0
    tap = null
  }
  const lastStep = Math.floor(g.me.walk / 4.2)
  g.tick({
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
  })
  if (Math.floor(g.me.walk / 4.2) !== lastStep && !g.me.out)
    sound.play(g.me.swimming ? 'stroke' : 'step')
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
  if (mode === 'play') inspect.draw(!mapping, g.me, v)
  const dt = clamp((now - then) / 1000, 0, 0.083)
  then = now
  if (mode === 'play' && !mapping) {
    v.quality(dt)
    look.update(
      dt,
      v,
      down('ArrowRight') - down('ArrowLeft'),
      down('ArrowDown') - down('ArrowUp'),
      !!auto || keys.has('KeyJ'),
    )
    sound.music()
    acc += dt - 0.4 * Math.min(dt, slow)
    slow = Math.max(0, slow - dt)
    while (acc >= step && mode === 'play') {
      tick()
      acc -= step
    }
    if (now - lastHUD > 72 || mode === 'end') {
      hud()
      lastHUD = now
    }
  }
  if (mode === 'play' && !mapping) v.frame(g, false, dt, mouse)
  else if (
    mode === 'play' &&
    mapping &&
    (now - lastMap > 120 || mapWidth !== innerWidth || mapHeight !== innerHeight)
  ) {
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
    $('loading').remove()
    requestAnimationFrame(frame)
  })
  .catch((err) => {
    console.error(err)
    $('loading').innerText = '加载失败，请用支持 WebGL 2 的新版 Chrome 打开。'
  })
