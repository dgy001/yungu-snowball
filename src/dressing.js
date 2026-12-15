import { labelsAndLighting } from './interiorDetails.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { desks, covers, doors, billiards } from '../map/residence/places.js'
import { tables } from '../map/dining/places.js'
import { residenceFloor } from '../map/residence/routes.js'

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
      .items.push([mat.multiplyMatrices(anchor.matrix, instance.matrix).clone(), new T.Color(color)])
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
  const { part, origin, finish, plant, books, cup, unit, round, tube, dot, shade, satin, lit } =
    kit(root)
  for (const [i, [x, y, z, w, d, r]] of desks.entries()) {
    origin(x, y + 0.005, z, r)
    const side = i % 2 ? 1 : -1
    books(side * 0.46, 0.17, 0, i)
    if (i % 3 !== 2) plant(side * 0.54, -0.21, 0, 0.68)
    else cup(side * 0.48, 0, -0.21, '#477876')
    part(round, '#2b353d', -0.07, 0.012, 0, 0.38, 0.021, 0.24, -0.07)
    part(unit, '#e6d8bf', -0.07, 0.024, 0, 0.353, 0.006, 0.218, -0.07)
    for (let j = 0; j < 9; j++)
      part(unit, '#bba98c', -0.16, 0.028, -0.08 + 0.018 * j, 0.123, 0.001, 0.0018, -0.07)
    part(unit, '#294757', 0.055, 0.034, 0.025, 0.159, 0.008, 0.01, 0.88)
    if (i % 2) {
      part(tube, '#52605d', -0.51, 0.017, -0.23, 0.088, 0.034, 0.088, 0, 0, 0, satin)
      part(tube, '#b68a46', -0.51, 0.186, -0.23, 0.009, 0.343, 0.009, 0, 0, 0, satin)
      part(shade, '#b68a46', -0.49, 0.375, -0.216, 0.094, 0.091, 0.094, 0, -0.4, 0.23, satin)
      part(dot, '#fff4bd', -0.48, 0.335, -0.2, 0.056, 0.033, 0.05, 0, 0, 0, lit)
    }
  }
  for (const [i, [x, y, z, w, d, r]] of covers.entries()) {
    origin(x, y, z, r)
    const col = ['#64878a', '#527896', '#b39b76', '#7e9494'][i % 4]
    const sign = i % 2 ? 1 : -1
    part(round, col, sign * w * 0.27, 0.027, 0, 0.33, 0.055, 0.751, 0.02)
    for (const dx of [-0.135, 0.135])
      part(unit, cream, sign * w * 0.27 + dx, 0.0555, 0, 0.012, 0.002, 0.736, 0.02)
  }
  for (const [i, [x, z]] of doors.entries()) {
    const angle = Math.atan2(207.784 - x, z - 7.63)
    origin(x, 5.155, z, angle)
    for (const sign of [-1, 1]) {
      part(unit, wood, sign * 0.611, 1.058, 0.003, 0.066, 2.116, 0.243)
      part(unit, '#825d42', sign * 0.587, 1.058, 0.14, 0.021, 2.116, 0.044)
    }
    part(unit, wood, 0, 2.094, 0.003, 1.28, 0.072, 0.246)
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
  const { part, origin, finish, plant, cup, round, unit, tube, dot, satin } = kit(root)
  for (const [i, [x, y, z, w, d, r]] of tables.entries()) {
    if (i % 8 === 1) continue
    origin(x, y + 0.001, z, r)
    if (i % 5 === 0) plant(-0.52, 0, 0, 0.61)
    if (i % 4 === 0) {
      part(round, '#b0936c', 0.53, 0.052, 0.04, 0.18, 0.104, 0.115)
      part(round, cream, 0.53, 0.11, 0.04, 0.158, 0.024, 0.092)
      part(unit, '#fffcf0', 0.53, 0.145, 0.044, 0.086, 0.062, 0.004, 0, -0.2)
    }
    if (i % 3 === 1 || i % 4 === 2) {
      part(round, '#5f8583', 0.01, 0.014, 0.082, 0.43, 0.026, 0.304, 0.04)
      part(tube, cream, -0.061, 0.05, 0.088, 0.104, 0.048, 0.104, 0, 0, 0, satin)
      part(dot, '#eedec1', -0.061, 0.071, 0.088, 0.094, 0.036, 0.094)
      for (let j = 0; j < 9; j++)
        part(
          dot,
          ['#ce7c36', '#586f34', '#d79b54'][j % 3],
          -0.064 + 0.055 * cos(j * 2.4),
          0.102,
          0.092 + 0.05 * sin(j * 2.4),
          0.022,
          0.012,
          0.02,
        )
      cup(0.116, 0.026, 0.03, cream)
      for (let k = 0; k < 2; k++)
        part(unit, '#623722', 0, 0.034, 0.202 + k * 0.014, 0.245, 0.008, 0.007, 0.036)
    }
  }
  for (let j = 0; j < 25; j++) {
    const x = 85.6 + 1.62 * j
    origin(x, 0.968, -77.15 + 0.002 * (x - 85))
    if (j % 4 === 0) plant(0, 0, 0, 0.98)
    else
      for (let i = 0; i < 6; i++)
        part(tube, '#ece8db', 0, 0.017 + i * 0.021, 0, 0.127, 0.024, 0.127, 0, 0, 0, satin)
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
  suites(floor)
  meals(dining)
  lounge(hall)
  return (p) => {
    detail(p)
    const h = residenceFloor(p)
    floor.visible = h > 0
    if (floor.visible) floor.position.y = (h - 1) * 3.36
    hall.visible = p.x > 137 && p.z > 0 && p.y < 6
    dining.visible = p.x > 47 && p.x < 169 && p.z > -135 && p.z < -43 && p.y < 7
  }
}
