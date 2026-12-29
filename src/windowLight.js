import * as T from 'three'
import { clouds, drapes } from '../map/teaching/surveyFittings.js'
import { sun as classroomSun } from '../map/teaching/winterLight.js'
import { residenceHeights } from '../map/residence/floors.js'
import { shadeLayer } from '../map/teaching/deckVisibility.js'

// Each source starts at a row of glass, looking into the building. A
// sheared orthographic frustum clips away overhangs *outside* the opening,
// but keeps the frames, walls and furniture between the window and floor.
// normal points outwards. Slope is (sideways, rise) per metre into the room.
function windowRow(x, sill, z, nx, nz, width, height, reach, sideways, rise, pitch, floor = sill) {
  const centre = new T.Vector3(x, sill + height / 2, z)
  const normal = new T.Vector3(nx, 0, nz).normalize()
  const right = new T.Vector3(normal.z, 0, -normal.x)
  const direction = normal.clone().addScaledVector(right, sideways)
  direction.y = rise
  const camera = new T.OrthographicCamera(-width/2, width/2, height/2, -height/2, .01, reach)
  camera.position.copy(centre)
  camera.lookAt(centre.clone().sub(normal))
  camera.updateMatrixWorld()
  camera.projectionMatrix.elements[8] = -2 * sideways / width
  camera.projectionMatrix.elements[9] = -2 * rise / height
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  camera.layers.enable(shadeLayer)
  const matrix = new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  return { camera, matrix, sideways, rise, centre, right, normal, width, height, reach, floor, pitch, direction: direction.normalize() }
}

export const rows = [
  // Curved dormitory facade, from the sliding doors on each balcony.
  ...residenceHeights.slice(1).map(y => windowRow(207.82,y+.067,52.46, 0,-1, 3.06,2.19,8.1, -.67,.325,.93,y)),
  windowRow(180.2,.16,58.99, -.49,.87, 21,2.86,14, .26,.238,.67,.08),
  // North dining terrace, fabrication workshop, entrance hall and library.
  windowRow(105.37,.04,-98.29, .002,-1, 46.5,3.53,22, -.39,.19,1.22,0),
  windowRow(60.07,.06,-228.54, 0,-1, 22,4.06,10, .51,.47,1.234,0),
  windowRow(19.54,.08,-120.73, 0,-1, 11.56,4.1,18, -.27,.29,1.22,0),
  windowRow(16.63,.94,-165.52, 0,-1, 30,3.8,12, -.65,.47,1.77,0),
  // Basketball receives a steep shaft from the high side gallery. The
  // badminton hall next door has two rows of much lower windows.
  windowRow(80.1,2.15,-55.10, -1,0, 32.4,5.84,41, .52,.745,2.10,-1),
  windowRow(101.17,.94,-9.89, -.107,.994, 37.5,7.6,24, -.37,.292,1.2,-1),
  // The pool receives sun through the north clerestory, above eye
  // level and below the ceiling trusses. Water is 15 cm below the deck.
  Object.assign(windowRow(143.02,5.94,-28.07, 0,-1, 31.8,2.54,20.9, -.354,.574,1.20,-.28),{pool:true}),
  windowRow(76.25,.04,-85.02, 1,0, 14,5.42,16, .32,.49,1.24,0),
  windowRow(61.42,2.10,-110.25, -1,0, 4.2,1.82,13, .095,.562,1.03,0),
]
for (const h of [5.8,10.1,14.4,18.7]) {
  const shift = h === 5.8 ? 0 : 5.4
  rows.push(windowRow(109.71,h+.94,-83.65+shift, 0,-1, 50.1,1.82,5.65, -.72,.586,1,h))
  rows.push(windowRow(21.32,h+.94,-159.48+shift, 0,-1, 39.8,1.82,6.13, .53,.541,1,h))
}

// Every surveyed classroom is lit even when seen from the corridor or
// through a second window. The openings sit just outside the mullions.
for (const [f,i,x,y,z,,w,d] of clouds) {
  if (w >= 8.55 || d >= 9 || !drapes.some(([l,n,,,t]) => l === f && n === i && t < z - 3.8)) continue
  const row = windowRow(x, y+.016, z-d/2-.115, 0,-1, w-.56,2.828,d+.04, -classroomSun[0],classroomSun[1],1.235,y-.032)
  row.classroom = true
  rows.push(row)
}

// Conservative spatial index. Each 2 × 1 × 2 m cell contains every opening
// that could illuminate any part of it, including the soft sill and jambs.
// The exact projection and occlusion are evaluated at the sample itself.
export function windowGrid() {
  const width = 150, height = 36, depth = 170
  const ids = new Uint8Array(width*height*depth*4)
  rows.forEach(({centre:c, normal:n, right:r, floor, width:w, height:h, reach, sideways}, i) => {
    const radius = w/2 + reach*(1+Math.abs(sideways)) + 4
    const cell = (v,offset) => Math.max(0,Math.floor((v+offset)/2))
    for (let z=cell(c.z-radius,250); z<=Math.min(depth-1,cell(c.z+radius,250)); z++)
      for (let x=cell(c.x-radius,50); x<=Math.min(width-1,cell(c.x+radius,50)); x++) {
        const dx=x*2-49-c.x, dz=z*2-249-c.z
        const d = -dx*n.x-dz*n.z, s = dx*r.x+dz*r.z
        if (d < -1.5 || d > reach+1.5 || Math.abs(s+d*sideways) > w/2+2.6) continue
        for (let y=Math.max(0,Math.floor(floor+3.88)); y<=Math.min(height-1,Math.floor(c.y+h/2+4.43)); y++) {
          let index = 4*((z*height+y)*width+x)
          while (ids[index]) {
            if (index%4 === 3) throw Error('Too many overlapping windows')
            index++
          }
          ids[index]=i+1
        }
      }
  })
  const grid=new T.Data3DTexture(ids,width,height,depth)
  grid.needsUpdate = true
  return grid
}

// Pack static casters once, before view culling and before players are added.
// One depth texture serves surfaces, the air and suspended dust.
export function windowLight(compact) {
  const unit = compact ? 128 : 256
  const tiles = []
  let x=0, y=0
  const columns=16
  for (const row of rows) {
    const span = row.width>14 ? 4 : row.width>5 ? 2 : 1
    if (x+span>columns) { x=0; y++ }
    tiles.push([x,y,span])
    x+=span
  }
  const lines=y+1
  const width=columns*unit, height=lines*unit
  const depth = new T.DepthTexture(width,height,T.UnsignedIntType)
  depth.compareFunction = T.LessEqualCompare
  depth.minFilter = depth.magFilter = T.LinearFilter
  const target = new T.WebGLRenderTarget(width,height,{format:T.RedFormat,depthTexture:depth})
  const matte = new T.MeshDepthMaterial({side:T.DoubleSide, colorWrite:false})
  const data = new Float32Array(rows.length*16)
  rows.forEach((row,i)=>{
    const {centre:c,normal:n,sideways,rise,width:w,height:h,reach,pitch,floor,classroom} = row
    const [x,y,span] = tiles[i]
    data.set([c.x,c.y,c.z,floor, n.x,n.z,sideways,rise, w,h,reach,classroom?-pitch:pitch,
      x/columns,y/lines,span/columns,1/lines],16*i)
  })
  const table = new T.DataTexture(data,4,rows.length,T.RGBAFormat,T.FloatType)
  table.needsUpdate=true
  const uniforms = {
    paneMap: {value:depth},
    paneData: {value:table},
    paneGrid: {value:windowGrid()},
  }
  function bake(r,scene,prepareWindow) {
    const bg=scene.background, override=scene.overrideMaterial
    const previous=r.getRenderTarget(), auto=r.autoClear, shadows=r.shadowMap.enabled
    const update=scene.matrixWorldAutoUpdate, hidden=[]
    try {
      scene.updateMatrixWorld(true)
      scene.matrixWorldAutoUpdate=false
      scene.traverseVisible(o => {
        if (o.isPoints || o.isLine || o.isSprite || (o.isMesh &&
            (o.material.userData?.groundSheet || o.material.transparent || !o.material.depthWrite || o.material.alphaTest > 0))) {
          o.visible=false
          hidden.push(o)
        }
      })
      scene.background=null
      scene.overrideMaterial=matte
      r.autoClear=false
      r.shadowMap.enabled=false
      target.viewport.set(0,0,width,height)
      r.setRenderTarget(target)
      r.clear()
      const frustum=new T.Frustum()
      rows.forEach(({camera,centre,matrix},i)=>{
        // At startup the teaching wing uses empty instance matrices.
        // Populate them from the light frustum before rendering the tile.
        if (prepareWindow) {
          prepareWindow(centre,frustum.setFromProjectionMatrix(matrix))
          for (const o of hidden) o.visible=false
        }
        const [x,y,span] = tiles[i]
        target.viewport.set(x*unit,y*unit,span*unit,unit)
        r.setRenderTarget(target)
        r.render(scene,camera)
      })
    } finally {
      scene.background=bg
      scene.overrideMaterial=override
      scene.matrixWorldAutoUpdate=update
      r.autoClear=auto
      r.shadowMap.enabled=shadows
      r.setRenderTarget(previous)
      for (const o of hidden) o.visible=true
    }
  }
  return { uniforms, bake }
}

export const paneGLSL = /* glsl */`
  uniform highp sampler2DShadow paneMap;
  uniform highp sampler3D paneGrid;
  uniform highp sampler2D paneData;

  // Reconstruct a sheared orthographic projection in metres. Keep the
  // two sides of a cell face identical, including at overlapping openings.
  ivec4 windowsAt(vec3 q) {
    vec3 uvw = (q+vec3(50.,4.,250.))/vec3(300.,36.,340.);
    return ivec4(textureLod(paneGrid,uvw,0.)*255.+.5);
  }
  struct Opening {
    vec3 st, L, local;
    vec2 normal;
    vec4 shape, tile;
    float trim;
    bool pool;
  };
  Opening projectPane(int id, vec3 q) {
    vec4 a = texelFetch(paneData,ivec2(0,id),0);
    vec4 b = texelFetch(paneData,ivec2(1,id),0);
    vec4 shape = texelFetch(paneData,ivec2(2,id),0);
    vec4 tile = texelFetch(paneData,ivec2(3,id),0);
    vec3 v = q-a.xyz;
    vec2 right = vec2(b.y,-b.x);
    float d = -dot(v.xz,b.xy), s = dot(v.xz,right);
    vec2 xy = (vec2(s,v.y)+d*b.zw)/shape.xy+.5;
    vec2 toward = b.xy+right*b.z;
    vec3 dir = normalize(vec3(toward.x,b.w,toward.y));
    float trim = smoothstep(-.064,.0,q.y-a.w);
    if (shape.w<0.) trim *= 1.-smoothstep(.19,.35,abs(s)-shape.x*.5);
    trim *= smoothstep(.0,.11,d)*(1.-smoothstep(.85,1.,d/shape.z));
    return Opening(vec3(xy,(d-.01)/(shape.z-.01)),dir,vec3(s,v.y,d),b.xy,shape,tile,trim,id==${rows.findIndex(r=>r.pool)});
  }
  // Two banks of high panes. A pier, its reveal and a short
  // run of clear panes leave alternating sun and shade across the lanes.
  float highGlass(float x,float y,float d) {
    // Positions measured from the pier at x = 143.02. West of the
    // short window and east of the long window the wall is solid.
    float edge=.048+.012*d;
    float a=1.-smoothstep(.371-edge,.371+edge,abs(x-1.193));
    float b=1.-smoothstep(.414-edge,.414+edge,abs(x-3.01));
    float c=1.-smoothstep(.453-edge,.453+edge,abs(x+1.24));
    float e=1.-smoothstep(.578-edge,.578+edge,abs(x+4.72));
    float f=1.-smoothstep(.31-edge,.31+edge,abs(x+6.13));
    float bank=max(max(.69*a,b),max(.54*c,max(e,.68*f)));
    float transom=smoothstep(.27,.46+edge,y)*(1.-smoothstep(1.967-edge,2.195,y));
    float head=smoothstep(.039,.209+edge,abs(.81-y+.128*x));
    return bank*transom*(.12+.88*head);
  }
  float windowMask(Opening w) {
    vec3 p = w.st;
    vec2 edge = (.5-abs(p.xy-.5))*w.shape.xy;
    if (min(edge.x,edge.y)<=0. || w.trim<=0.) return 0.;
    float x = (p.x-.5)*w.shape.x;
    float pitch = abs(w.shape.w);
    if(w.pool) {
      float d=w.local.z;
      float mullion=abs(mod(x,pitch)-pitch*.5);
      float bar=smoothstep(.025,.065+.013*d,mullion);
      float cutoff=smoothstep(.015,.15+.023*d,min(edge.x,edge.y));
      return w.trim*highGlass(x,p.y*w.shape.y,d)*(.023+.977*bar)*cutoff;
    }
    float softness = .008+.033*p.z;
    float post = abs(fract(x/pitch+.5)-.5)*pitch;
    float rail = abs(p.y-.742)*w.shape.y;
    float frame = smoothstep(.025,.048+softness,w.shape.w<0.?post:min(post,rail));
    // Broad winter light. The aperture, its mullions and the real
    // depth of the furniture cut the shadows across the floor.
    float pass = 1.;
    if(w.shape.w>0.) {
      float shade = .5+.5*cos(1.9*x/pitch+.982);
      float bay = abs(fract(x/(4.*pitch)+.28)-.5)*4.;
      float reveal = smoothstep(.32,.52+softness,bay);
      float wide = smoothstep(4.,8.,w.shape.x);
      pass = mix(.66+.34*shade,(.42+.58*shade)*(.31+.69*reveal),wide);
    }
    return w.trim*frame*pass*smoothstep(.0,softness*2.,min(edge.x,edge.y));
  }
  float paneDepth(Opening w, vec2 offset, float bias) {
    vec2 bound=.55/(vec2(textureSize(paneMap,0))*w.tile.zw);
    vec2 st=clamp(w.st.xy+offset/w.shape.xy,bound,1.-bound);
    return texture(paneMap,vec3(w.tile.xy+w.tile.zw*st,w.st.z-bias/w.shape.z));
  }
  vec2 dustLight(vec3 q,vec3 D) {
    ivec4 ids=windowsAt(q);
    vec2 result=vec2(0.);
    for (int i=0; i<4; i++) {
      if(ids[i]==0) break;
      Opening w=projectPane(ids[i]-1,q);
      float mask=windowMask(w);
      if (mask<=0.) continue;
      float phase=max(0.,dot(D,w.L));
      float path = w.st.z*w.shape.z;
      float strength=w.shape.w<0.?2.52:1.44*smoothstep(.09,.94,path);
      if(w.pool) strength=7.12*(.59+.41*smoothstep(.03,3.9,q.y));
      if(!w.pool) {
        float x = (w.st.x-.5)*w.shape.x/abs(w.shape.w);
        float top = smoothstep(.42,.75,w.st.y);
        strength *= .131+1.51*top;
        if(w.shape.w<0.) {
          // Thin breaks in the upper strip make the top of the beam
          // legible in profile. Ground shadows still use the full pane.
          float band=w.st.y-.072*x;
          float fringe=.5+.5*cos(27.*band+.65*sin(x*2.13));
          strength*=.279+1.15*fringe*fringe;
        }
        float clear = .5+.5*cos(x*2.53+.91);
        strength *= (.048+1.61*clear*clear*clear*clear)*mix(1.,.38,smoothstep(.38,.97,w.st.z));
      }
      strength *= .69+.48*pow(phase,5.);
      float lit=paneDepth(w,vec2(0.),.004);
      if(w.shape.w<0.) {
        vec2 spread=vec2(.018,.011)*path;
        lit=.58*lit+.21*(paneDepth(w,spread,.004)+paneDepth(w,-spread,.004));
      }
      float light=strength*mask*lit;
      // A high gallery receives more diffuse light than clear glass.
      if(light>result.x) result=vec2(light,phase*(w.shape.w<0.?1.:.923));
    }
    return result;
  }
  // Intersect a reflected ray with the actual aperture. A brushed
  // tabletop sees a wider, softer version of the same strip of sky.
  vec3 windowReflection(Opening w, vec3 R) {
    float nd=dot(w.normal,R.xz);
    if(nd<.01 || R.y<.0) return vec3(0.);
    float t=w.local.z/nd;
    vec2 hit=w.local.xy+t*vec2(dot(R.xz,vec2(w.normal.y,-w.normal.x)),R.y);
    vec2 blur=vec2(.22,.055)+vec2(.562,.103)*t;
    vec2 cover=1.-smoothstep(.5*w.shape.xy-blur,.5*w.shape.xy+blur,abs(hit));
    float rough = cover.x*cover.y*smoothstep(.01,.43,nd)*exp(-.138*t);
    float h=clamp(R.y,.0,1.);
    float warm=exp(-pow(abs(h-.119)*5.7,2.));
    return rough*mix(vec3(.65,.78,1.),vec3(1.,.81,.56),warm)*smoothstep(.005,.064,h);
  }
  void windowLightAt(vec3 q,vec3 N,vec3 D,out float pane,out float skylight,out vec3 paneLight,out vec3 reflection,out vec3 indirect) {
    ivec4 ids=windowsAt(q);
    indirect=vec3(0.); pane=0.; skylight=0.; paneLight=vec3(0.); reflection=vec3(0.);
    for (int i=0; i<4; i++) {
      if(ids[i]==0) break;
      Opening w=projectPane(ids[i]-1,q+N*.011);
      vec2 edge=(.5-abs(w.st.xy-.5))*w.shape.xy;
      float side=smoothstep(-.38,.17,w.shape.x*.5-abs(w.local.x))*smoothstep(-1.02,-.34,edge.x);
      float top=min(w.shape.y*.5-w.local.y,w.local.y+w.shape.y*.5-w.L.y*.15);
      float sky=w.trim*side*smoothstep(-.37,.18,top)*exp(-.282*w.local.z);
      if(N.y>.75 && sky>.001)
        reflection=max(reflection,sky*windowReflection(w,reflect(D,N)));
      // Diffuse light returned by the strip where the beam meets the
      // floor. The footprint and the angle of incidence come from the same
      // projection as the shadows, so turning cannot change the bounce.
      if(w.trim>.0 && N.y<.985 && side>0.) {
        vec4 centre=texelFetch(paneData,ivec2(0,ids[i]-1),0);
        float slope=w.L.y/max(.05,dot(w.L.xz,w.normal));
        float floorHeight=max(0.,centre.y-centre.w);
        float gap=w.local.z*slope-floorHeight;
        float halfWidth=w.shape.y*.5;
        float dy=max(.0,q.y-centre.w);
        float ry=max(.0,abs(gap)-halfWidth);
        float spread=1./(1.+.42*ry*ry+.246*dy*dy);
        float cosine=dot(N,normalize(vec3(w.normal.x*gap,-.56-dy,w.normal.y*gap)));
        float falloff=spread*max(0.,.31+.69*cosine)*w.trim*side;
        falloff*=1.-smoothstep(.83,.985,N.y);
        falloff*=1.-smoothstep(-.1,.32,w.local.y-halfWidth);
        // Diffuse return integrates a broad patch, never an image of
        // individual shadow texels reflected onto the ceiling.
        float sweep=(w.st.x-.5)*w.shape.x;
        float fade=1.-smoothstep(w.shape.x*.28,w.shape.x*.5,abs(sweep));
        if(w.pool) fade*=1.-smoothstep(2.8,7.7,abs(sweep+1.7));
        vec3 hue=w.pool?vec3(.087,.598,.61):vec3(.537,.215,.073);
        indirect=max(indirect,hue*falloff*fade*(.42+.22*slope));
      }
      float mask=windowMask(w);
      float hit=0.;
      if(mask>.0) {
        // At shallow incidence, allow for the receiver's change in
        // depth over a texel. A fixed bias stripes long, flat floors.
        float incidence=max(.13,abs(dot(w.L,N)));
        float slope=length(w.shape.xy/(vec2(textureSize(paneMap,0))*w.tile.zw));
        float r=.005+.022*w.st.z;
        float bias=.012+(slope*.79+r*.83)/incidence;
        vec2 a=vec2(.88,.43)*r,b=vec2(-.43,.88)*r;
        float vis=paneDepth(w,a,bias)+paneDepth(w,-a,bias)+paneDepth(w,b,bias)+paneDepth(w,-b,bias);
        hit=.25*mask*vis*(w.shape.w<0.?1.:w.pool?1.16:mix(.84,.54,smoothstep(3.6,5.8,w.shape.y)));
      }
      if(hit>pane || (pane==0. && sky>skylight)) paneLight=w.L;
      pane=max(pane,hit);
      skylight=max(skylight,sky);
    }
  }
`
