import {alignEntry} from '../map/grounds/bridgeEntry.js'
import {alignTeachingBoard} from '../map/teaching/modelClass.js'
import {connectNorthWell} from '../map/teaching/northMesh.js'
import desk from './ygmodel/c10-classroom-desk.glb'
import chair from './ygmodel/c10-classroom-chair.glb'
import {swingSchoolDoors} from '../map/teaching/surveyDoors.js'
import servery from './ygmodel/l1-servery.glb'
import {installServery} from '../map/dining/replaceServery.js'
import {alignDiningSets} from '../map/dining/entryClearance.js'
import {applyPaper,loadPaper} from '../map/grounds/campusPaper.js'
import { alignReturnUnits } from '../map/dining/cabinetMeshes.js'
import {separateBoards} from '../map/dining/displayAisle.js'
import { residence, openedDoors } from '../map/residence/model.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { base, props } from '../.cache/assets.js'
import { patches } from '../.cache/patches.js'
import { ops } from './terrain.js'
import { applyGeometry } from './architecture.js'

async function decode(packed) {
  const stream = new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))
  return (await new GLTFLoader().parseAsync(await new Response(stream).arrayBuffer(), '')).scene
}
export async function loadCampus(scene) {
  const [sheet,c10Desk,c10Chair,l1Servery,campus,...layers] = await Promise.all([loadPaper(),decode(desk),decode(chair),decode(servery),...base.map(decode)])
  campus.add(...layers)
  alignEntry(campus)
  await residence(campus)
  swingSchoolDoors(campus)
  separateBoards(campus)
  alignReturnUnits(campus)
  alignDiningSets(campus)
  installServery(campus,l1Servery)
  applyGeometry(campus, ops)
  connectNorthWell(campus)
  alignTeachingBoard(campus)
  applyPaper(campus,sheet)
  await openedDoors(campus)
  const custom = new Map()
  for (const patch of patches)
    for (const prop of patch.props ?? []) {
      if (!custom.has(prop.model)) custom.set(prop.model, await decode(props[prop.model]))
      const group = custom.get(prop.model).clone(true)
      group.position.set(...prop.at)
      group.rotation.y = ((prop.yaw ?? 0) * Math.PI) / 180
      group.scale.setScalar(prop.scale ?? 1)
      group.traverse((m) => {
        if (m.isMesh) m.castShadow = m.receiveShadow = true
      })
      scene.add(group)
    }
  return { scene: campus, components:{c10Desk,c10Chair} }
}
