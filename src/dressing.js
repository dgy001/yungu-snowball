import {builtInRooms} from '../map/teaching/builtins.js'
import {teamGear} from '../map/sports/sideline.js'
import {walkGallery} from '../map/teaching/walkGallery.js'
import {houseRun} from '../map/sports/houseRun.js'
import {landmarks} from '../map/grounds/landmarks.js'
import {playGarden} from '../map/grounds/playHouse.js'
import {bedside} from '../map/residence/locker.js'
import {vanities} from '../map/residence/vanities.js'
import {parking} from '../map/grounds/parking.js'
import {galleryWorks} from '../map/teaching/galleryWorks.js'
import {stairGallery} from '../map/teaching/landings.js'
import {readingBay,shelfBounce} from '../map/teaching/folio.js'
import {club,clubBounce} from '../map/teaching/club.js'
import {blackBox} from '../map/teaching/blackBox.js'
import {fabric} from './materials.js'
import {shopGlass} from '../map/teaching/shopParts.js'
import {throwsAndLights} from '../map/residence/bedroom.js'
import {counterArt} from '../map/dining/counterArt.js'
import { natatorium } from '../map/sports/swimHall.js'
import {visitorLounge} from '../map/teaching/visitorParts.js'
import {installExhibition} from '../map/teaching/visitorArt.js'
import {projectConcert} from '../map/teaching/projection.js'
import { theatre } from '../map/teaching/stage.js'
import { pantry,suiteOffset } from '../map/residence/pantry.js'
import { makeTray,serveHall } from '../map/dining/furniture.js'
import { placeSettings } from '../map/dining/servery.js'
import { labelsAndLighting } from './interiorDetails.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { desks, doors, billiards } from '../map/residence/places.js'
import { tables } from '../map/dining/places.js'

const { cos, sin, PI } = Math
const inks = ['#a73e30', '#2a5065', '#1f745f', '#be8139', '#b86b63', '#879e9b', '#38474c']
const cream = '#f3e7cf'
const wood = '#b38a5f'

// Small items placed on measured surfaces are decorative. Batch each shape and
// finish across the entire floor, then draw just the floor nearest the camera.
function kit(parent) {
  const unit = new T.BoxGeometry(),
    round = new RoundedBoxGeometry(1, 1, 1, 2, 0.084)
  const dot = new T.SphereGeometry(1, 10, 7),
    tube = new T.CylinderGeometry(1, 1, 1, 12)
  const pot = new T.CylinderGeometry(1, 0.77, 1, 14),
    shade = new T.CylinderGeometry(0.55, 1, 1, 14)
  const soft = new T.MeshStandardMaterial({ roughness: 0.71 })
  const satin = new T.MeshStandardMaterial({ roughness: 0.35, metalness: 0.21 })
  const lit = new T.MeshBasicMaterial()
  const sets = new Map()
  const anchor = new T.Object3D(),
    instance = new T.Object3D(),
    mat = new T.Matrix4()
  function origin(x, y, z, angle = 0) {
    anchor.position.set(x, y, z)
    anchor.rotation.y = -angle
    anchor.updateMatrix()
  }
  function part(kind, color, x, y, z, a, b, c, ry = 0, rx = 0, rz = 0, material = soft) {
    const key = kind.id + ':' + material.id
    if (!sets.has(key)) sets.set(key, { kind, material, items: [] })
    instance.position.set(x, y, z)
    instance.scale.set(a, b, c)
    instance.rotation.set(rx, ry, rz, 'YXZ')
    instance.updateMatrix()
    sets
      .get(key)
      .items.push([
        mat.multiplyMatrices(anchor.matrix, instance.matrix).clone(),
        new T.Color(color),
      ])
  }
  function finish() {
    for (const { kind, material, items } of sets.values()) {
      const m = new T.InstancedMesh(kind, material, items.length)
      for (let i = 0; i < items.length; i++) {
        m.setMatrixAt(i, items[i][0])
        m.setColorAt(i, items[i][1])
      }
      m.castShadow = material !== lit
      m.receiveShadow = true
      m.computeBoundingSphere()
      parent.add(m)
    }
  }
  function books(x, z, y, i) {
    for (let k = 0; k < 2 + (i % 3); k++) {
      const w = 0.2 + 0.014 * (k % 2),
        d = 0.139 + k * 0.011,
        r = 0.32 * sin(i + k * 4)
      part(unit, inks[(i + 3 * k) % 7], x, y + 0.009, z, w, 0.018, d, r)
      part(unit, cream, x + 0.002, y + 0.009, z, w - 0.005, 0.013, d + 0.001, r)
      y += 0.019
    }
  }
  function plant(x, z, y, s = 1) {
    part(pot, '#c77952', x, y + 0.084 * s, z, 0.113 * s, 0.17 * s, 0.113 * s)
    part(tube, '#4d3025', x, y + 0.17 * s, z, 0.104 * s, 0.009 * s, 0.104 * s)
    for (let j = 0; j < 17; j++) {
      const r = j * 2.4,
        a = 0.04 + j * 0.004
      part(
        dot,
        ['#5f8840', '#47704f', '#739751', '#245538'][j % 4],
        x + cos(r) * a * s,
        y + (0.39 - j * 0.008) * s,
        z + sin(r) * a * s,
        0.036 * s,
        0.121 * s,
        0.014 * s,
        -r,
        0.1,
        -0.14 - j * 0.061,
      )
    }
  }
  function cup(x, y, z, c) {
    part(pot, c, x, y + 0.06, z, 0.046, 0.118, 0.046, 0, 0, 0, satin)
    part(tube, '#e1d4bf', x, y + 0.12, z, 0.046, 0.004, 0.046)
    part(tube, '#503221', x, y + 0.123, z, 0.041, 0.003, 0.041)
  }
  return { part, origin, finish, plant, books, cup, unit, round, tube, dot, shade, satin, lit }
}
function suites(root) {
  const kitParts=kit(root)
  const {part,origin,finish,plant,books,unit,round,tube,satin,lit}=kitParts
  bedside(kitParts)
  vanities(root,kitParts)
  // The shared study balconies have a continuous clear writing surface.
  // Keep a couple of books on two far ends. No identical lamps and
  // planted pots in every pair of study rooms.
  for(const i of [1,6]){
    const [x,y,z,w,,r]=desks[i]
    origin(x,y+.002,z,r)
    books((i===1?1:-1)*(w*.5-.24),.205,0,i)
  }
  const cover=new T.MeshStandardMaterial({
    map:fabric.wool,normalMap:fabric.woolN,normalScale:new T.Vector2(.22,.22),
    color:new T.Color(1.27,1.21,1.14),roughness:.92
  })
  throwsAndLights({origin,part,unit,round,tube,lit,satin,cover})
  for (const [i, [x, z]] of doors.entries()) {
    const angle = Math.atan2(207.784 - x, z - 7.63)
    origin(x, 5.155, z, angle)
    part(unit, '#494d49', 0.771, 1.41, 0.154, 0.22, 0.17, 0.027)
    part(unit, inks[(i + 1) % 7], 0.771, 1.41, 0.171, 0.196, 0.148, 0.012)
    part(unit, cream, 0.77, 1.424, 0.179, 0.119, 0.016, 0.008)
    part(unit, cream, 0.736, 1.384, 0.179, 0.061, 0.009, 0.008)
    part(unit, '#fff5da', 0, 2.21, 0.165, 0.48, 0.036, 0.078, 0, 0, 0, lit)
  }
  for (const [x, z, a] of [
    [204.9, 52.99, 0],
    [208.74, 58.31, 1.58],
    [170.48, 34.03, 0.7],
  ]) {
    origin(x, 5.16, z, a)
    plant(0, 0, 0, 1.65)
  }
  for (const [x, y, z] of [
    [207.825, 5.557, 54.716],
    [169.16, 5.557, 34.578],
  ]) {
    origin(x, y, z)
    books(0, 0, 0.001, 2)
  }
  finish()
}
function meals(root) {
  const fittings=kit(root)
  const { part, origin, finish, plant, round, unit } = fittings
  fittings.tray=makeTray()
  // Reuse a fabric map already loaded for clothing, including its normals.
  fittings.linen=new T.MeshStandardMaterial({
    map:fabric.wool,normalMap:fabric.woolN,normalScale:new T.Vector2(.24,.24),
    color:new T.Color(1.31,1.27,1.24),roughness:.854
  })
  serveHall(fittings)
  counterArt(root)
  for (const [i, [x, y, z, w, d, r]] of tables.entries()) {
    origin(x, y + 0.001, z, r)
    placeSettings(fittings,i,w,d)
    if (i % 5 === 0) plant(-0.039, -.103, 0, 0.57)
    else if (i % 4 === 0) {
      part(round, '#b0936c', 0.008, 0.052, 0.023, 0.153, 0.104, 0.115)
      part(round, cream, 0.008, 0.11, 0.023, 0.128, 0.024, 0.092)
      part(unit, '#fffcf0', 0.008, 0.145, 0.024, 0.086, 0.062, 0.004, 0, -0.2)
    }
  }
  finish()
}
function lounge(root) {
  const { part, origin, finish, plant, books, round, unit, dot, satin } = kit(root)
  for (const [x, y, z, w, d, r] of billiards) {
    origin(x, y, z, r)
    let n = 0
    for (let i = 0; i < 4; i++)
      for (let j = 0; j <= i; j++)
        part(
          dot,
          ['#efbd29', '#28467e', '#cc6040', '#772928', '#315a49', '#2e2927'][n++ % 6],
          0.3 + i * 0.055,
          0.033,
          (j - 0.5 * i) * 0.063,
          0.032,
          0.032,
          0.032,
          0,
          0,
          0,
          satin,
        )
    part(dot, cream, -0.5, 0.033, -0.07, 0.032, 0.032, 0.032, 0, 0, 0, satin)
  }
  for (const [x, z] of [
    [178.35, 45.9],
    [197.18, 63.45],
    [209.95, 52.2],
    [166.57, 40.84],
    [161.33, 28.46],
  ]) {
    origin(x, 0.12, z)
    plant(0, 0, 0, 2.2)
  }
  finish()
}
export function furnishings(scene) {
  const floor = new T.Group(),
    hall = new T.Group(),
    dining = new T.Group()
  scene.add(floor, hall, dining)
  const detail = labelsAndLighting(scene, kit)
  function fixtures(name,build){
    const group=new T.Group()
    group.name=name
    const parts=kit(group)
    build(parts,group)
    parts.finish()
    scene.add(group)
    return group
  }
  const displays=galleryWorks(fixtures)
  const rooms=builtInRooms(fixtures)
  const street=walkGallery(fixtures)
  const sideline=teamGear(fixtures)
  const garden=fixtures('Play lawn · shelter and swing',playGarden)
  const outdoors=landmarks(fixtures)
  const colours=fixtures('Sports gallery · pennants',houseRun)
  const garages=parking(fixtures)
  const stairArt=fixtures('Stairwell printmaking',stairGallery)
  const arch=fixtures('Learning centre · stair opening',(parts,group)=>readingBay(parts,group,fabric))
  shelfBounce(arch)
  const academy=fixtures('Yanggu House',club)
  clubBounce(academy)
  const boxRoom=fixtures('Black box rig and masking',blackBox)
  const shop=shopGlass(scene)
  const stage=fixtures('Stage fittings',theatre)
  projectConcert(stage)
  const lobby=fixtures('Yungu visitor lounge',visitorLounge)
  installExhibition(lobby)
  const pool=fixtures('Swim hall',natatorium)
  const kitchen=fixtures('Residence pantry',parts=>{
    parts.wood=new T.MeshStandardMaterial({roughness:.49})
    parts.wood.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 panel;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n panel=(instanceMatrix*vec4(position,1.)).xyz;')
      s.fragmentShader='varying vec3 panel;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 n=abs(normalize(cross(dFdx(panel),dFdy(panel))));
        vec2 p=n.y>.68?panel.xz:n.z>.68?panel.xy:panel.zy;
        float grain=p.x+.013*sin(p.y*2.6+p.x*7.)+.012*sin(4.8*p.y+.7*p.x);
        float fade=1.-smoothstep(.003,.024,fwidth(grain));
        float wood=.931+.043*sin(grain*98.)+.027*sin(grain*223.+sin(p.y*8.));
        float contact=smoothstep(5.15,5.52,panel.y);
        diffuseColor.rgb*=mix(.945,wood,fade)*(.74+.26*contact);
      `)
    }
    pantry(parts)
  })
  suites(floor)
  meals(dining)
  lounge(hall)
  return (p) => {
    detail(p)
    displays(p)
    rooms(p)
    street(p)
    sideline(p)
    outdoors(p)
    colours.visible=p.y<7 && (p.x-72)**2+(p.z+84)**2<96**2
    garages(p)
    garden.visible=p.x>30&&p.x<174&&p.z> -118&&p.z<18&&p.y>5.27
    stairArt.visible=p.x<165&&p.z<1&&p.z> -235
    arch.visible=p.x> -3&&p.x<71&&p.z> -136&&p.z< -74&&p.y>2.64&&p.y<15.38
    academy.visible=p.x> -8&&p.x<58&&p.z> -145&&p.z< -51&&p.y>-.7&&p.y<14.95
    boxRoom.visible=p.x>24&&p.x<91&&p.z> -142&&p.z< -54&&p.y>9.4&&p.y<20.3
    shop.visible=p.x> -34&&p.x<49&&p.z> -135&&p.z< -54&&p.y<7&&p.y> -3
    lobby.visible=p.x> -7&&p.x<45&&p.z> -139&&p.z< -61&&p.y<9&&p.y> -1.65
    stage.visible=p.x>14&&p.x<74&&p.z> -133&&p.z< -90&&p.y<7
    pool.visible=p.x>88&&p.x<197&&p.z> -65&&p.z<21&&p.y> -3&&p.y<14
    const dy=suiteOffset(p)
    floor.visible=dy!==null
    kitchen.visible=floor.visible&&p.x>175&&p.z>19
    if(floor.visible)floor.position.y=kitchen.position.y=dy
    hall.visible = p.x > 137 && p.z > 0 && p.y < 6
    dining.visible = p.x > 47 && p.x < 169 && p.z > -135 && p.z < -43 && p.y < 7
  }
}
