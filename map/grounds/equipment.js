import * as T from 'three'
import {softShadow} from '../teaching/venueFabric.js'
import {gearSize,racks,taskLights} from './equipmentPlan.js'
import {printRoom,text,line} from './printRoom.js'

const {PI,cos,sin}=Math
const ink='#202c37', silver='#b0bab8', dark='#394953', white='#e3e6df'
const gold='#ed9c28', teal='#228881', navy='#273f56'
const suits=['#345071','#607380','#258881','#c09564','#bac7c8','#ba6943']
function artwork(sheet){
  for(const [tag,label,sub,c] of [
    ['cases','云谷剧场','YUNGU   /   STAGE',gold],
    ['court','云谷体育','YUNGU   /   SPORTS','#49c8ba'],
  ])sheet.ink(tag,310,115,g=>{
    g.fillStyle=ink;g.fillRect(0,0,310,115)
    g.fillStyle=c;g.fillRect(8,9,17,97)
    text(g,label,41,64,53,'#faf8f4',700)
    text(g,sub,42,96,21,c,800)
    for(let i=0;i<3;i++)line(g,c,5,271,21+i*23,283,35+i*23,271,49+i*23)
  })
  sheet.ink('vent',234,198,g=>{
    g.fillStyle='#47525a';g.fillRect(0,0,234,198)
    for(let y=7;y<194;y+=12){
      g.fillStyle='#899395';g.fillRect(6,y,222,7)
      g.fillStyle='#a6b0b1';g.fillRect(6,y,222,2)
    }
  })
  sheet.ink('ticket',268,104,g=>{
    g.fillStyle='#f4f0e4';g.fillRect(0,0,268,104)
    g.fillStyle=teal;g.fillRect(0,0,268,22)
    text(g,'YUNGU',14,54,25,navy,800)
    for(let x=14;x<244;x+=5)line(g,'#1a283a',1+x%4,x,63,x,90)
    for(let x=130;x<240;x+=39)g.fillRect(x,36,30,11)
  })
}

const hide=new T.MeshStandardMaterial({roughness:.83})
hide.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 leather;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n leather=position;')
  s.fragmentShader='varying vec3 leather;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 p=normalize(leather);
    vec2 seam=abs(p.xy);
    float arc=abs(abs(p.z)-.49-.29*p.y*p.y+.13*p.x*p.x);
    float v=min(min(seam.x,seam.y),arc);
    float ink=smoothstep(.013,.03+fwidth(v),v);
    diffuseColor.rgb*=mix(.085,1.,ink)*(.97+.03*sin(p.z*320.)*cos(p.y*300.));
  `)
}
function unitAt(kit,marks,shadows,[key,x,y,z,q,id],i){
  const {part,unit,round,tube,dot,origin,lit,satin}=kit
  const turn=q*PI/2
  const [w,h,d]=gearSize[key],pick=j=>suits[(i+id+j)%suits.length]
  origin(x,y,z,turn)
  const box=(c,u,v,a,b,e,f,m)=>part(unit,c,u,v,a,b,e,f,0,0,0,m)
  const pad=(c,u,v,a,b,e,f)=>part(round,c,u,v,a,b,e,f)
  const axle=(c,u,v,a,r,len,angle=0,roll=0,m=satin)=>part(tube,c,u,v,a,r,len,r,0,angle,roll,m)
  const face=(tag,u,v,a,b,e)=>marks.face(tag,x+u*cos(turn)-a*sin(turn),y+v,z+u*sin(turn)+a*cos(turn),b,e,-turn)
  const sticker=id>40?'court':'cases'
  const sides=[-1,1]
  shadows.push([x,y+.009,z,w*1.49,d*2.26,turn],[x,y+.014,z,w*1.22,d*1.62,turn])
  function wheels(){
    for(const a of sides)for(const b of sides){
      const u=a*(w/2-.128),v=b*(d/2-.103)
      axle(ink,u,.071,v,.071,.046,PI/2)
      axle(silver,u,.071,v,.032,.051,PI/2)
      box(dark,u,.125,v,.091,.077,.066,satin)
    }
    box(dark,0,.178,0,w-.022,.068,d-.02,satin)
  }
  if(key==='shelf'){
    for(const a of sides)for(const b of sides){
      box(navy,1.144*a,1.02,.29*b,.067,2.04,.073,satin)
      box(dark,1.144*a,.025,.29*b,.091,.05,.091)
    }
    for(let j=0;j<5;j++){
      const y=.155+j*.464
      box(silver,0,y,0,w-.07,.049,.568,satin)
      box(j===4?teal:'#d89943',0,y,.302,w-.026,.073,.045,satin)
      if(j===4)break
      const n=2+((id+i+j)%2),pitch=2.145/n
      for(let t=0;t<n;t++){
        if(j===3&&t===0&&id%2===0)continue
        const cx=pitch*(t-(n-1)/2),H=.272+((t+j+i)%3)*.043
        const c=pick(j+t)
        box(c,cx,y+.025+H/2,0,pitch-.078,H,.501)
        box(dark,cx,y+H+.026,0,pitch-.045,.037,.522,satin)
        box(ink,cx,y+H-.053,.254,.189,.034,.018)
        if(t===0||j===1)face('ticket',cx,y+.112,.253,.232,.09)
      }
    }
    box(ink,.678,1.98,.317,.531,.2,.027)
    face(sticker,.678,1.98,.333,.515,.19)
  }else if(key==='trunk'||key==='lights'){
    wheels()
    const top=key==='trunk'?h:.864
    box(key==='trunk'?navy:'#212931',0,(.183+top)/2,0,w-.044,top-.214,d-.044)
    for(const a of sides){
      for(const b of sides)box(silver,a*(w/2-.021),(top+.18)/2,b*(d/2-.021),.043,top-.18,.042,satin)
      for(const v of [.218,top-.206,top-.022]){
        box(silver,0,v,(d/2-.018)*a,w,.039,.031,satin)
        box(silver,(w/2-.018)*a,v,0,.031,.039,d,satin)
      }
      box(ink,a*w*.31,top-.208,d/2-.009,.11,.176,.026)
      box(silver,a*w*.31,top-.216,d/2+.006,.064,.136,.019,satin)
      for(const b of sides)box(dark,a*(w/2-.005),.507,b*.096,.018,.118,.046,satin)
      box(silver,a*(w/2-.003),.462,0,.024,.032,.238,satin)
    }
    face(sticker,0,.451,d/2-.019,.503,.183)
    if(key==='lights')for(const a of sides){
      const u=.39*a
      pad(ink,u,top+.071,0,.596,.142,.474)
      for(const b of sides)box(dark,u+b*.247,top+.392,0,.088,.565,.202,satin)
      axle('#1b262e',u,top+.585,-.023,.215,.429,PI/2+.21)
      axle(dark,u,top+.538,.188,.194,.064,PI/2+.21)
      axle('#637887',u,top+.53,.223,.158,.014,PI/2+.21)
      axle('#b2c5cb',u-.049,top+.569,.223,.049,.018,PI/2+.21)
    }
  }else if(key==='cabinet'){
    box(ink,0,h/2,0,w,h,d-.081)
    box(silver,0,h-.039,0,w,.078,d,satin)
    for(let j=0;j<3;j++){
      const u=(j-1)*w/3
      box(j===1?'#92a4ab':'#afbbbc',u,h/2,.01,w/3-.017,h-.154,d-.072,satin)
      for(const v of [.419,1.82])face('vent',u,v,d/2-.023,.402,.261)
      box(dark,u+.218,1.106,d/2-.019,.049,.278,.031,satin)
      box(ink,u,1.419,d/2-.019,.301,.112,.024)
      for(const a of sides)box(a<0?teal:'#deb757',u+.089*a,1.419,d/2-.002,.034,.031,.018,lit)
      box(teal,u,.765,d/2-.023,w/3-.017,.039,.018)
    }
  }else if(key==='mats'){
    wheels()
    for(let j=0;j<7;j++){
      const v=.299+j*.174
      pad(j<3?'#2d617a':j<5?'#318c94':'#2874a6',0,v,0,w-.052,.169,d-.055)
      box('#1e455d',0,v,d/2-.027,.266,.04,.012)
    }
    for(const u of [-.68,.68]){
      for(const a of sides)box(ink,u,.823,(d/2-.024)*a,.055,1.222,.015)
      box(ink,u,h-.013,0,.055,.026,d-.02)
      box(silver,u,.674,d/2-.013,.084,.129,.021,satin)
    }
    face('court',0,.661,d/2-.018,.254,.094)
  }else if(key==='rolls'){
    wheels()
    for(const a of sides){
      box(ink,a*(w/2-.033),.914,0,.065,1.598,d,satin)
      box(teal,0,1.66,a*(d/2-.018),w,.081,.033)
    }
    for(let j=0;j<6;j++){
      const u=(j-2.5)*.292,hh=1.21+(j+i)%3*.137
      axle(pick(j%3),u,.21+hh/2,.138,.142,hh,0,0,undefined)
      axle(ink,u,.21+hh,.138,.047,.011)
      axle(navy,u,.21+hh*.61,.138,.146,.052)
    }
    for(const v of [.328,.775,1.245])box(silver,0,v,.326,w,.051,.054,satin)
    box(ink,.59,1.246,.351,.517,.19,.035)
    face(sticker,.59,1.246,.371,.5,.186)
  }else if(key==='balls'){
    wheels()
    for(const a of sides)for(const b of sides)
      axle(silver,a*.878,.738,b*.273,.028,1.17)
    for(let j=0;j<3;j++){
      const v=.252+.364*j
      for(const a of sides){
        axle(teal,0,v,a*.213,.023,w-.012,0,PI/2)
        axle(silver,a*.874,v+.139,0,.027,.583,PI/2)
      }
      for(let t=0;t<6;t++){
        if(j===2&&t===i%5)continue
        part(dot,(j+t)%3===0?'#c4562b':'#df773a',(t-2.5)*.282,v+.132,.075,
          .136,.136,.136,i+.5*j,-.44*t,j+.86*t,hide)
      }
    }
    box(navy,0,.264,.263,w-.02,.148,.022)
    face('court',0,.263,.278,.377,.141)
  }else{
    for(const a of sides)box(dark,.706*a,.218,0,.069,.435,d-.04,satin)
    for(let j=-2;j<=2;j++)pad('#af7c4f',0,h-.035,j*.105,w,.07,.098)
  }
}

export function equipment(fixtures){
  const sheet=printRoom(768,384,.235)
  artwork(sheet)
  const area=id=>id<40?0:id>=95?2:1
  const groups=[0,1,2].map(j=>fixtures('B1 · moveable kit '+j,(kit,group)=>{
    const marks=sheet.batch(group,'B1 · equipment tags'),shadows=[]
    racks.forEach((r,i)=>{if(area(r[5])===j)unitAt(kit,marks,shadows,r,i)})
    softShadow(group,shadows)
    marks.finish()
  }))
  return p=>{
    groups[0].visible=p.y<.5&&p.z< -84&&p.x<113
    groups[1].visible=p.y<.4&&p.z> -103&&p.z<2&&p.x>33
    groups[2].visible=p.y<.4&&p.z> -55&&p.z<8&&p.x>34
  }
}
export function taskLighting({part,unit,origin,lit},north){
  for(const [x,z,q,h,left=h,right=h] of taskLights){
    if((z< -90)!==north)continue
    const y=h-.207
    origin(x,y,z,q*PI/2)
    for(const s of [-1,1]){
      const rod=(s<0?left:right)-y+.015
      part(unit,dark,s*.75,rod/2,0,.024,rod,.032)
    }
    part(unit,dark,0,0,0,2.008,.093,.197)
    part(unit,'#fff9e8',0,-.071,0,1.921,.056,.145,0,0,0,lit)
  }
}
