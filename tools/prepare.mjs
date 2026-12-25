// A sorted, generated manifest lets independent changes merge without editing an index.
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { strict as assert } from 'node:assert'
import { validate } from '../src/patch.js'
const all = fs
  .readdirSync('map', { recursive: true, withFileTypes: true })
  .map((d) => {
    if (d.isSymbolicLink()) throw Error('Symlinks are not map sources')
    return d.isFile() ? (d.parentPath + '/' + d.name).replaceAll('\\', '/') : null
  })
  .filter(Boolean)
  .sort()
const base = JSON.parse(fs.readFileSync('tools/base.json', 'utf8'))
const layers = []
for (const [path, digest] of Object.entries(base)) {
  const bytes = fs.readFileSync(path)
  assert.equal(
    createHash('sha256').update(bytes).digest('hex'),
    digest,
    path + ' is a shared baseline. Use a map patch or a separate prop.',
  )
  layers.push(path)
}
const patches = []
for (const file of all) {
  if (!file.endsWith('.json')) continue
  const patch = JSON.parse(fs.readFileSync(file, 'utf8'))
  validate(patch, file)
  patches.push({ ...patch, file })
}
function overlaps(a, b) {
  return [0, 1, 2].every((k) => a.min[k] < b.max[k] && a.max[k] > b.min[k])
}
for (let i = 0; i < patches.length; i++)
  for (let j = 0; j < i; j++) {
    const a = patches[i],
      b = patches[j]
    for (const x of a.ops)
      for (const y of b.ops)
        if (overlaps(x, y))
          throw Error(
            'Overlapping edits: ' +
              a.file +
              ' and ' +
              b.file +
              ' — coordinate the shared volume in one patch.',
          )
  }
const models = new Set()
for (const { file, props = [] } of patches)
  for (const prop of props) {
    const p = file.slice(0, file.lastIndexOf('/') + 1) + prop.model
    assert(all.includes(p) && !base[p], p + ' must be a local GLB next to the patch')
    const buf = fs.readFileSync(p)
    assert(
      buf.length <= 10 * 1024 * 1024 &&
        buf.toString('ascii', 0, 4) === 'glTF' &&
        buf.readUInt32LE(4) === 2 &&
        buf.readUInt32LE(8) === buf.length,
      p + ' must be a GLB 2 file within 10 MiB',
    )
    const meta = JSON.parse(buf.subarray(20, 20 + buf.readUInt32LE(12)))
    assert(
      ![...meta.buffers, ...(meta.images || [])].some((v) => v.uri),
      p + ' must embed its images and buffer',
    )
    assert(
      !(meta.extensionsRequired || []).some((x) =>
        ['KHR_draco_mesh_compression', 'EXT_meshopt_compression', 'KHR_texture_basisu'].includes(x),
      ),
      p + ' requires an external decoder',
    )
    prop.model = p
    models.add(p)
  }
for (const file of all)
  if (file.endsWith('.glb') && !base[file] && !models.has(file))
    throw Error('Unreferenced model: ' + file)
const paths = [...layers, ...models]
const files = paths.map((p, i) => 'import part' + i + ' from ' + JSON.stringify('../' + p))
const output = (path, t) => {
  if (!fs.existsSync(path) || fs.readFileSync(path, 'utf8') !== t) fs.writeFileSync(path, t)
}
fs.mkdirSync('.cache', { recursive: true })
output(
  '.cache/assets.js',
  files.join('\n') +
    '\nexport const base=[' +
    layers.map((_, i) => 'part' + i) +
    ']\nexport const props={' +
    [...models].map((p, i) => JSON.stringify(p) + ':part' + (i + layers.length)) +
    '}\n',
)
output('.cache/patches.js', 'export const patches=' + JSON.stringify(patches) + '\n')
console.log(
  'Campus · ' +
    layers.length +
    ' base modules, ' +
    patches.length +
    ' patches, ' +
    models.size +
    ' custom models',
)

// Ground movement is deterministic. Resolve the 25 cm clearance tests once
// per map edit rather than blocking the browser on every visit.
const { compileEdges }=await import('../map/grounds/compile-edges.mjs')
await compileEdges(all)
