import {readingCushions} from './readingCushions.js'
import {paperCloud} from './paperCloud.js'
import {folioShelves} from './folioShelves.js'
import {trackRails,bayLights} from './folioPlan.js'
import {cassette,lensFlare,softShadow} from './venueFabric.js'

export function readingBay(parts,group,fabric){
 const glows=[]
 const {part,unit,tube,lit,origin}=parts
 readingCushions(group,fabric)
 paperCloud(parts,group,glows)
 folioShelves(parts,group)
 origin(0,5.8,0)
 for(const [z,l,r]of trackRails){
   part(unit,'#494038',(l+r)/2,3.326,z,r-l,.06,.072)
   part(unit,'#83765f',(l+r)/2,3.793,z+.235,r-l,.311,.386)
   for(const sign of [-1,1])part(tube,'#967f65',(l+r)/2,3.746,z+sign*.114,.027,r-l,.027,0,0,Math.PI/2)
   const n=Math.round((r-l)/1.681)
   for(let j=0;j<n;j++){
     const x=l+(j+.5)*(r-l)/n
     part(tube,'#5f564e',x,3.717,z,.01,.768,.01)
     part(unit,'#756452',x,3.795,z+.236,.033,.335,.41)
     if(z>-115){
       if(bayLights.some(([f,u,v])=>v===z&&Math.abs(u-x)<.469))continue
     }
     part(tube,'#363636',x,3.216,z,.044,.168,.044)
     part(tube,'#f8dfb3',x,3.119,z,.038,.031,.038,0,0,0,lit)
     glows.push([x,3.098+5.8,z,.42])
   }
 }
 for(const [f,x,z,,h]of bayLights)glows.push([x,(f===1?5.8:10.1)+h-.118,z,.551])
 for(const x of [30.118,32.467,34.587]){
   origin(x,5.8,-111.985)
   part(unit,'#a4947a',0,3.826,.08,.22,.207,4.091)
   cassette(parts,3.486)
 }
 lensFlare(group,glows)
 softShadow(group,[[25.6,5.815,-114.955,1.761,1.625],[35.932,5.816,-116.287,2.794,.871],[33.274,5.817,-116.756,2.53,1.124]])
}

export function shelfBounce(group){
 const mats=new Set(group.children.filter(m=>m.isInstancedMesh&&m.material.isMeshStandardMaterial).map(m=>m.material))
 for(const mat of mats){
   mat.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 shelfPos;\n'+s.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\nshelfPos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;')
     s.fragmentShader='varying vec3 shelfPos;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float u=shelfPos.x,v=shelfPos.z,h=shelfPos.y-5.8;
      vec3 warm=vec3(1.,.726,.391);
      float bright=.28;
      float front=v<-115.9 ?v+116.989-(u-33.4)*.10716 : -v-108.676;
      if(h<3.101&&u>25.34&&(v< -115.86||v> -109.133)){
        float top=1.-smoothstep(.03,1.53,abs(h-2.95));
        float low=1.-smoothstep(.01,.283,h);
        float depth=smoothstep(.051,.368,front);
        float grain=u+.022*sin(u*9.+h*3.5)+.01*sin(h*7.2-u*11.7);
        float band=1.-smoothstep(.002,.019,fwidth(grain));
        float tint=.93+(.031*sin(grain*159.)+.034*sin(grain*343.+h*2.1))*band;
        float seam=abs(mod(h+.103,.415)-.2075);
        float ambient=mix(.67,1.,depth)*(.85+.15*smoothstep(.0,.104,seam));
        diffuseColor.rgb*=ambient*tint;
        bright=.44+.481*depth+.52*top+.717*low;
      }else if(h>4.31&&h<5.35)bright=.098;
      totalEmissiveRadiance+=warm*diffuseColor.rgb*bright;
     `)
   }
   mat.customProgramCacheKey=()=>'book-shelf-1'
 }
}
