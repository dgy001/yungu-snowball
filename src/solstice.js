// Offline starts use the same motion, ballistics, teams, referee and campus as the regular school game.
export const begins=[
  [127.5,-87.75],[131.7,-87.76],[129.93,-91.08],[132.7,-84.9],
  [127.21,-85.2],[133.3,-91.42],[129.94,-94.4],[130.02,-84.14],
]
export const winterDestination={name:'冬日教室',x:begins[0][0],z:begins[0][1],y:5.768}
export function arrive(game,visit=true){
  game.quiet=visit
  game.solstice=true
  game.pack={x:130.31,z:-87.79,y:5.768}
  if(visit)game.p=[game.me]
  for(const p of game.p){
    const [x,z]=begins[p.id]
    Object.assign(p,{x,z,y:5.768,theta:Math.atan2(game.pack.x-x,game.pack.z-z),guard:!p.id&&visit?0:p.guard})
  }
  const [x,z]=begins[0]
  return {x,z,y:5.768,start:[x,z,visit?-.593:-.15,visit?.113:.005],name:'冬日教室'}
}
export function welcome(I,B,unlocked=false){
  return '<section class="winter-title"><div class="ribbon">'+I('Snowflake',18)+' 云谷雪球大战</div>'+
    '<div class="winter-name">蔽日</div>'+
    '<div class="winter-paths">'+B('play','走进教室'+I('ArrowRight',19),'enter-winter')+
    B('fight','课间雪仗 <small>90 秒</small>','fight-winter')+'</div>'+
    (unlocked?B('canopy','巨树漫游 '+I('ArrowRight',16),'fir-walk'):'')+'</section>'+
    B('campus','全校比赛'+I('ChevronRight',16),'go-campus')
}

