import { destinations, pickPoint } from './map.js'
import { where } from '../map/grounds/where.js'
import { frame, mapState, mapRegion, magnify, pan } from '../map/grounds/atlasLayout.js'
import { findPlaces, placeDetail as detail } from '../map/grounds/destinations.js'

export function directory({close,choose,refresh}){
  const ui=document.createElement('div')
  ui.id='campus-guide'
  ui.innerHTML=`
    <div class="atlas-top">
      <strong>全校地图</strong><span id="atlas-here"></span>
      <div role="group" aria-label="地图范围" class="atlas-ranges">
        <button data-area="all">全校</button><button data-area="main">主校区</button><button data-area="south">幼儿园</button>
      </div>
      <button data-action="list" aria-expanded="false">找地点</button>
      <button data-action="close" aria-label="关闭地图">×</button>
    </div>
    <section class="atlas-index" aria-label="校园地点">
      <div class="atlas-heading"><b>地点导航</b><small></small></div>
      <input type="search" aria-label="查找地点" placeholder="搜索校门、场馆、D421…" autocomplete="off">
      <div class="atlas-group" hidden><span>请选择具体位置</span><button data-action="reset">全部地点</button></div>
      <div class="atlas-results"></div>
      <div class="atlas-note">幼儿园按公开总图模拟。室内陈设和路线仅供游戏使用。</div>
    </section>
    <div class="atlas-tools">
      <button data-action="plus" aria-label="放大地图">+</button>
      <button data-action="minus" aria-label="缩小地图">−</button>
      <button data-action="here" aria-label="回到我的位置">定位</button>
    </div>
    <div class="atlas-bottom">
      <span>▲ 自己</span><span>● 队友</span><span>● 目击</span><span>◆ 金铃</span>
      <em>点击地名导航　双圈可选地点</em><button data-action="cancel">取消导航</button>
    </div>`
  document.body.append(ui)
  const input=ui.querySelector('input'),items=ui.querySelector('.atlas-results')
  const cluster=ui.querySelector('.atlas-group'),badge=ui.querySelector('#atlas-here')
  let game,shown=[],matchOnly
  function update(){
    if(!game)return
    const title=where(game.me)
    if(badge.textContent!==title)badge.textContent=title
  }
  const pointers=new Map()
  const list=visible=>{
    ui.classList.toggle('expanded',visible)
    ui.querySelector('[data-action=list]').setAttribute('aria-expanded',String(visible))
  }
  function rows(nearby){
    cluster.hidden=!nearby
    shown=nearby??findPlaces(destinations,input.value)
    items.scrollTop=0
    items.replaceChildren()
    ui.querySelector('small').textContent=shown.length+' 处'
    if(!shown.length){
      const text=document.createElement('p')
      text.textContent='没有找到相关地点'
      items.append(text)
    }
    for(const p of shown){
      const b=document.createElement('button')
      b.dataset.place=String(destinations.indexOf(p))
      b.classList.toggle('active',p===game.pin)
      const name=document.createElement('b'),sub=document.createElement('span')
      name.textContent=p.name;sub.textContent=detail(p)
      b.append(name,sub);items.append(b)
    }
  }
  function preview(){
    matchOnly=input.value.trim()&&shown.length===1?shown[0]:null
    if(matchOnly){
      const f=frame(innerWidth,innerHeight)
      const [x,y]=f.project(matchOnly.x,matchOnly.z)
      if(x<f.left+35||x>f.right-35||y<f.top+35||y>f.bottom-35){
        const id=matchOnly.z< -252?'south':'main'
        mapRegion(id)
        markRange(id)
      }
    }
    mapState.highlight=matchOnly
    refresh()
  }
  function markRange(id){
    for(const b of ui.querySelectorAll('[data-area]'))b.setAttribute('aria-pressed',String(b.dataset.area===id))
  }
  function range(id){
    mapRegion(id)
    markRange(id)
    if(!cluster.hidden)rows()
    list(false);refresh()
  }
  function locate(){
    const p=game.me
    range(p.z< -252?'south':'main')
    mapState.zoom=1.75
    const f=frame(innerWidth,innerHeight),[x,y]=f.project(p.x,p.z)
    pan(innerWidth,innerHeight,f.x-x,f.y-y)
    refresh()
  }
  function finish(p){if(p)choose(p)}
  ui.addEventListener('pointerdown',e=>e.stopPropagation())
  ui.addEventListener('click',e=>{
    e.stopPropagation()
    const b=e.target.closest('button')
    if(!b)return
    if(b.dataset.area)return range(b.dataset.area)
    if(b.dataset.place!==undefined)return finish(destinations[Number(b.dataset.place)])
    switch(b.dataset.action){
      case 'close':return close()
      case 'reset':rows();preview();return
      case 'list':return list(!ui.classList.contains('expanded'))
      case 'plus':magnify(innerWidth,innerHeight,1.42);break
      case 'minus':magnify(innerWidth,innerHeight,1/1.42);break
      case 'here':return locate()
      case 'cancel':return choose(null)
    }
    refresh()
  })
  items.addEventListener('pointerover',e=>{
    const b=e.target.closest('button')
    if(!b)return
    mapState.highlight=destinations[Number(b.dataset.place)]
    refresh()
  })
  items.addEventListener('pointerleave',()=>{mapState.highlight=matchOnly;refresh()})
  input.addEventListener('input',()=>{rows();preview()})
  input.addEventListener('keydown',e=>{
    if(e.isComposing)return
    if(e.key==='Enter'&&shown.length){e.preventDefault();finish(shown[0])}
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();input.blur();list(false)}
  })
  document.addEventListener('wheel',e=>{
    if(!game||e.target.closest('#campus-guide')||e.ctrlKey)return
    e.preventDefault()
    magnify(innerWidth,innerHeight,Math.exp(-Math.max(-1,Math.min(1,e.deltaY*.0026))),e.clientX,e.clientY)
    refresh()
  },{passive:false})
  document.addEventListener('pointermove',e=>{
    const drag=pointers.get(e.pointerId)
    if(!drag)return
    const x=e.clientX,y=e.clientY
    if(!drag.used&&Math.hypot(x-drag.x,y-drag.y)<4)return
    if(pointers.size===2){
      const other=[...pointers.values()].find(p=>p!==drag)
      const d=Math.hypot(other.x-drag.x,other.y-drag.y)
      const next=Math.hypot(other.x-x,other.y-y)
      if(d>4&&next>4)magnify(innerWidth,innerHeight,next/d,(other.x+drag.x)/2,(other.y+drag.y)/2)
      pan(innerWidth,innerHeight,(x-drag.x)*.5,(y-drag.y)*.5)
    }else pan(innerWidth,innerHeight,x-drag.x,y-drag.y)
    Object.assign(drag,{used:true,x,y});refresh()
  })
  document.addEventListener('pointercancel',e=>pointers.delete(e.pointerId))
  document.addEventListener('pointerup',e=>{
    const drag=pointers.get(e.pointerId)
    if(!drag)return
    pointers.delete(e.pointerId)
    if(drag.used)return
    const choices=pickPoint(drag.x,drag.y,innerWidth,innerHeight,game.pin,game.me)
    if(choices.length>1){
      input.value=''
      input.blur()
      rows(choices)
      list(frame(innerWidth,innerHeight).small)
      matchOnly=mapState.highlight=choices[0]
      refresh()
    }else if(choices.length)finish(choices[0])
    else if(!cluster.hidden){rows();preview()}
  })
  return {
    open(g){
      game=g;input.value='';matchOnly=null
      update()
      ui.querySelector('[data-action=cancel]').hidden=!g.pin
      range('all')
      rows()
    },
    update,
    dismiss(){game=null;pointers.clear();input.blur();list(false)},
    start(e){
      if(ui.classList.contains('expanded')){list(false);return}
      if(pointers.size>=2||e.button!==0)return
      for(const p of pointers.values())p.used=true
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,used:pointers.size>0})
    },
  }
}
