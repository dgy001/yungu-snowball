import {banks,nearLift,landing} from './liftPlan.js'
import {surface,canStand} from '../../src/motion.js'
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t)
// A local game uses the same simulation hold as the full-screen map.
// Time, projectiles and other players resume together outside the doors.
export function elevator({g,view,touch,clean,sound}){
 const root=document.createElement('div')
 root.id='resLift'
 document.body.append(root)
 root.innerHTML='<button id="liftCall" hidden></button><section role="dialog" aria-label="宿舍电梯" hidden><small></small><strong></strong><div></div><button class="exitLift">原层出梯</button></section>'
 const [call,panel]=root.children,[caption,title,buttons,cancel]=panel.children
 const ride={open:0,inside:0,turn:0}
 let source,phase='',elapsed=0,target,duration
 const showFloor=f=>{title.textContent=(phase==='travel'?(target>source.floor?'↑  ':'↓  '):'')+(f+1)+' F'}
 function position(f,inside){
   const {x,y,z}=landing(source.bank,f)
   const h=surface(x,z,y+.24)
   if(!Number.isFinite(h)||Math.abs(h-y)>.22||!canStand(x,z,h,.35))return false
   Object.assign(g.me,{x,z,y:h,vx:0,vz:0,vy:0,hold:0,flying:false})
   g.way=null
   view.back(g.me,{start:[x,z,banks[source.bank].angle+(inside?Math.PI:0),inside?.12:0]})
   return true
 }
 function go(state){phase=state;elapsed=0}
 function enter(){
   source=nearLift(g.me)
   if(!source||!position(source.floor,true))return
   clean()
   call.hidden=true
   document.body.classList.add('inLift')
   if(document.pointerLockElement)document.exitPointerLock()
   caption.textContent='宿舍 · '+banks[source.bank].name
   buttons.innerHTML=Array.from({length:7},(_,i)=>'<button aria-label="'+(i+1)+' 楼" '+(i===source.floor?'disabled':'')+'>'+(i+1)+'</button>').join('')
   showFloor(source.floor)
   go('board')
 }
 function choose(to){
   if(phase!=='select'||to===source.floor||to<0||to>6)return
   target=to
   duration=.68+.41*Math.abs(target-source.floor)
   buttons.hidden=cancel.hidden=true
   caption.textContent=banks[source.bank].name+'  ·  前往 '+(to+1)+' 楼'
   go('close')
   sound.play('catch')
 }
 function exit(){
   if(phase!=='select'&&phase!=='board')return
   position(source.floor,false)
   target=source.floor
   buttons.hidden=cancel.hidden=true
   if(phase==='board'){finish();return}
   go('exit')
 }
 function finish(){
   go('')
   panel.hidden=true
   clean()
   document.body.classList.remove('inLift')
 }
 function update(dt){
   if(!phase)return
   elapsed+=dt
   const t=elapsed
   switch(phase){
     case 'board':
       ride.open=ease(t/.42)
       ride.inside=ease((t-.23)/.68)
       ride.turn=ease((t-.84)/.55)
       if(t>=1.39){
         go('select')
         caption.textContent=banks[source.bank].name+'  ·  选择楼层'
         panel.hidden=buttons.hidden=cancel.hidden=false
       }
       break
     case 'close':
       ride.open=1-ease(t/.42)
       if(t>=.42)go('travel')
       break
     case 'travel':
       showFloor(Math.round(source.floor+(target-source.floor)*ease(t/duration)))
       if(t>=duration){
         if(!position(target,false)){target=source.floor;position(target,false)}
         go('exit')
         showFloor(target)
         caption.textContent=banks[source.bank].name+'  ·  已到达'
         sound.play('catch')
       }
       break
     case 'exit':
       ride.open=ease(t/.39)
       ride.inside=1-ease((t-.19)/.68)
       if(t>=.87)finish()
   }
   if(phase)view.cabin(ride)
 }
 function hint(play){
   const p=play&&!phase&&nearLift(g.me)
   call.hidden=!p
   if(p){
     const s=banks[p.bank].name+'  ·  '+(p.floor+1)+'F　'+(touch?'':'T  ')+'呼梯'
     if(call.textContent!==s)call.textContent=s
   }
 }
 root.addEventListener('click',e=>{
   e.stopPropagation()
   if(e.target===call)enter()
   else if(e.target===cancel)exit()
   else if(e.target.parentElement===buttons)choose(+e.target.textContent-1)
 })
 return {get active(){return !!phase},update,hint,remove:()=>root.remove(),
   key(k){
     if(!phase){if(k!=='KeyT'||call.hidden)return false;enter()}
     else if(k==='Escape'||k==='KeyT')exit()
     else if(/^(Digit|Numpad)[1-7]$/.test(k))choose(+k.at(-1)-1)
     return true
   }}
}
