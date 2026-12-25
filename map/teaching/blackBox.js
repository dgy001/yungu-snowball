import * as T from 'three'
import blue from './seaCarpet.webp'
import {rigRows,rigStart,rigEnd,blackBoxItems} from './blackBoxPlan.js'
import {fabricRun,cassette,lensFlare} from './venueFabric.js'

const floorY=14.4,pi=Math.PI
const shell='#2c3034',metal='#495051',cloth='#22272e',truss='#353c3e',lens='#fffdea'
// The border follows the original north wall's two offsets, the corner
// by the NE pillar, and the side recess. Never paint outside a doorway.
function floor(group){
 const outline=[[50.89,-116.04],[51.521,-116.04],[51.521,-116.161],[53.921,-115.912],
 [55.813,-115.711],[58.793,-115.397],[58.793,-115.292],[59.61,-115.292],
 [59.61,-116.197],[67.275,-115.38],[67.275,-114.53],[67.77,-114.53],
 [67.77,-108.777],[66.662,-108.777],[66.662,-106.74],[67.177,-106.74],[67.177,-106.04],
 [67.76,-106.04],[67.76,-100.151],[66.835,-100.151],[66.835,-98.54],
 [66.835,-97.98],[50.891,-98.005]]
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(outline.flatMap(([x,z])=>[x,floorY+.009,z]),3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(outline.flatMap(([x,z])=>[(x-50.84)/17,1-(z+116.32)/18.4]),2))
 geometry.setIndex(T.ShapeUtils.triangulateShape(outline.map(v=>new T.Vector2(...v)),[]).flat())
 const map=new T.TextureLoader().load(blue)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide})
 mat.color.set('#e7e8e3')
 const m=new T.Mesh(geometry,mat)
 m.name='Tufted stage carpet'
 group.add(m)
}
export function blackBox(parts,group){
 const {part,origin,unit,round,tube,lit,satin,plant}=parts
 const glows=[]
 floor(group)
 // Deep-black wool over the windows, matching short wings framing the
 // return. The rest of the volume uses the shader on the existing walls.
 for(const [a,b] of [[[51.27,-98.109],[58.71,-98.102]],[[58.77,-98.71],[59.661,-98.71]],
   [[59.71,-98.08],[66.614,-98.063]],[[51.11,-116.01],[51.114,-112.055]],
   [[51.11,-101.11],[51.11,-98.537]],[[66.566,-108.755],[66.566,-106.771]],
   [[51.095,-116.017],[53.774,-115.816]],[[55.962,-115.602],[58.41,-115.345]],[[58.39,-115.241],[59.68,-115.241]],[[59.66,-115.241],[59.686,-116.111]]]){
   fabricRun(group,a,b,14.43,18.36,{tint:'#373843',depth:.059,pitch:.164,phase:a[0]})
 }
 function block(c,x,y,z,w,h,d,...rest){part(unit,c,x,y,z,w,h,d,...rest)}
 // Two acoustic side walls. The light wash has a low rail at the base,
 // a few vertical fabric joints and hanging side fills.
 for(const [x,a,b,q]of [[50.952,-110.84,-102.18,0],[67.679,-114.513,-108.85,2],[67.653,-105.99,-100.247,2]]){
   origin(x,floorY,(a+b)/2,q*pi/2)
   const d=b-a
   block('#c7c6b7',.017,.052,0,.061,.083,d,0,0,0,lit)
   block(truss,.015,3.81,0,.096,.129,d)
   for(let i=0;i<=6;i++)block('#373639',.015,1.927,(i/6-.5)*d,.031,3.626,.009)
 }
 for(const [k,x,z,q]of blackBoxItems){
   origin(x,floorY,z,q*pi/2)
   if(k==='plant')plant(0,0,.01,1.48)
   if(k==='pa'||k==='monitor'){
     const tall=k==='pa'
     const h=tall?1.86:.256,d=tall?.452:.779
     if(tall){
       part(tube,metal,0,.054,0,.26,.074,.26)
       part(tube,truss,0,.822,0,.028,1.525,.028)
     }
     const face=tall?.202:.293
     part(round,shell,0,h,0,face*2,tall?.79:.47,d)
     block('#141619',face,h,0,.014,tall?.725:.411,d-.062)
     for(let j=0;j<16;j++)block('#383a3c',face+.009,h,(j-7.5)*((d-.106)/15),.009,tall?.688:.381,.009)
     block('#aaa99e',face+.014,h-(tall?.30:.172),0,.012,.029,.049)
   }
   if(k==='case'){
     block('#24282c',0,.463,0,.578,.702,.731)
     for(const h of [.122,.633,.807])block('#91938e',0,h,0,.598,.024,.742)
     for(const t of [-1,1]){
       block('#969d9b',.296,.637,t*.213,.021,.112,.067)
       for(const s of [-1,1]){
         block(metal,t*.198,.07,s*.233,.078,.088,.108)
         block('#969d9b',t*.283,.477,s*.351,.024,.675,.024)
       }
     }
   }
   if(k==='mixer'){
     block('#c6bba4',0,.769,0,.681,.058,1.437)
     for(const s of [-1,1])for(const t of [-1,1])block('#bcb9ac',s*.282,.398,t*.654,.039,.757,.039)
     block(shell,0,.842,0,.563,.107,1.012)
     for(let i=0;i<18;i++){
       const z=(i-8.5)*.051
       block('#14161a',.104,.898,z,.219,.008,.016)
       block(i===0?'#db5551':'#b8c0be',.11+.088*Math.sin(i),.903,z,.044,.019,.03)
       for(let j=0;j<3;j++)part(tube,['#e3b15f',metal,'#7bacc2'][j],-.188+j*.065,.905,z,.013,.029,.013)
     }
   }
 }
 // Continuous cable trays, hangers, transverse webs, diffusers and an
 // independent backlight for each LED lens, with no scene point lights.
 for(const z of [-113.611,-110.286,-106.84,-103.315,-99.917]){
   origin(59.21,floorY,z)
   block('#596162',0,3.976,0,16.225,.231,.186)
   for(const s of [-1,1])part(tube,'#626b69',0,3.826,s*.241,.036,15.722,.036,0,0,pi/2)
 }
 for(const x of [53.556,62.303,64.927]){
   origin(x,floorY,-106.818)
   block('#485559',0,3.859,0,.497,.34,16.288)
   for(let i=0;i<=8;i++)block('#687572',0,3.859,i*1.94-7.76,.528,.368,.029)
   if(x<64)for(const z of [-112.134,-108.522,-104.768,-101.018]){
     origin(x,floorY,z)
     cassette(parts,3.595,true)
   }
 }
 for(const [r,x]of rigRows.entries()){
   origin(x,floorY,(rigEnd+rigStart)*.5)
   const span=rigEnd-rigStart
   for(const dx of [-.072,.072])part(tube,truss,dx,3.305,0,.019,span,.019,0,pi/2)
   part(tube,metal,0,3.191,0,.022,span,.022,0,pi/2)
   for(let i=0;i<48;i++){
     block(metal,0,3.251,span*((i+.5)/48-.5),.019,.018,.36,0,i%2?.336:-.336)
     if(i%8===0){
        const k=span*((i+.5)/48-.5)
        part(tube,metal,0,3.685,k,.015,.781,.015)
        block(shell,0,3.326,k,.256,.052,.049)
     }
   }
   for(let j=0;j<10;j++){
     const z=-114.27+1.638*j
     const theta=(r<3?1:-1)*(.61+.171*Math.sin(j*2.4+r))
     const sin=Math.sin(theta),cos=Math.cos(theta)
     origin(x,floorY,z)
     block(shell,0,3.141,0,.128,.135,.084)
     for(const s of [-1,1])block(metal,0,3.039,s*.134,.041,.25,.021)
     part(tube,shell,0,2.925,0,.122,.281,.122,0,0,theta,satin)
     part(tube,'#22282c',.125*sin,2.925-.125*cos,0,.133,.044,.133,0,0,theta)
     part(tube,'#787c74',.148*sin,2.925-.148*cos,0,.109,.019,.109,0,0,theta)
     const led=(u,v,t,c,rad)=>part(tube,c,sin*t+cos*u,2.925-t*cos+u*sin,v,rad,.011,rad,0,0,theta,lit)
     led(0,0,.161,lens,.028)
     for(let i=0;i<6;i++){
       const a=i*pi/3
       led(.065*Math.sin(a),.065*Math.cos(a),.161,i===1?'#caffed':i===4?'#ffe9c2':lens,.027)
     }
     glows.push([x+.17*sin,floorY+2.925-.17*cos,z,1.286+.218*Math.sin(r*5+j*.873)])
     if(j%2===1){
       part(tube,'#a5b0aa',.502,3.755,0,.012,.628,.012)
       part(tube,'#d5dad7',.502,3.421,0,.068,.14,.068)
       part(tube,lens,.502,3.347,0,.062,.016,.062,0,0,0,lit)
     }
   }
 }
 lensFlare(group,glows)
 // Warm linings, no imitation door leaves in either through-opening.
 for(const [x,z,a,w]of [[54.884,-115.78,.106,1.954],[66.839,-99.257,pi/2,1.364]]){
   origin(x,floorY,z,a)
   for(const s of [-1,1])block('#cb945c',s*(w*.5+.039),1.116,0,.095,2.232,.145)
   block('#dda969',0,2.234,0,w+.171,.101,.146)
   block('#20342e',0,2.422,0,.417,.171,.119)
   block('#7bd8a3',0,2.415,.06,.312,.036,.014,0,0,0,lit)
 }
}
