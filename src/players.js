import * as T from 'three'
import { make, ellip, group, matte, block, ring, canvas, batch } from './field.js'
import { fabric, woolen, evening } from './materials.js'
import { ground, clamp, tau, uniforms } from './game.js'
import a0 from './badge0.webp'
import a1 from './badge1.webp'
import a2 from './badge2.webp'
import a3 from './badge3.webp'
const { sin, cos } = Math
const logos = [a0, a1, a2, a3].map((url) => {
  const t = new T.TextureLoader().load(url)
  t.colorSpace = T.SRGBColorSpace
  return t
})
for (const txt of ['G11', 'G12'])
  logos.push(
    canvas(160, 160, (c) => {
      c.fillStyle = '#fff'
      c.fillRect(0, 0, 160, 160)
      c.textAlign = 'center'
      c.fillStyle = txt === 'G11' ? '#1d70dc' : '#cc2334'
      c.font = '800 68px Outfit, sans-serif'
      c.fillText(txt, 80, 104)
    }),
  )
const white = matte('#e3dfce'),
  black = matte('#111824'),
  metal = matte('#b7bac1', { metalness: 0.6, roughness: 0.36 })
let ice, baseBall
export function ball(parent, size = 0.105) {
  if (!ice) {
    ice = matte('#f4faff', {
      normalMap: fabric.ice,
      normalScale: new T.Vector2(0.53, 0.53),
      roughness: 0.89,
    })
    baseBall = new T.SphereGeometry(1, 24, 18)
    const v = baseBall.attributes.position
    for (let i = 0; i < v.count; i++) {
      const x = v.getX(i),
        y = v.getY(i),
        z = v.getZ(i)
      const f = 1 + 0.028 * sin(9 * x + 4 * z) * cos(6 * y) + 0.019 * sin(29 * x - 12 * y + 5 * z)
      v.setXYZ(i, x * f, y * f, z * f)
    }
    baseBall.computeVertexNormals()
  }
  const o = group(parent)
  const b = make(o, baseBall, ice)
  b.scale.setScalar(size)
  b.castShadow = true
  return o
}
// Sections are vertical position, front radius, lateral radius and forward offset.
export function cloth(parent, material, rows, segments = 22, rib = 0) {
  const p = [],
    uv = [],
    ids = []
  const low = rows[0][0],
    span = rows.at(-1)[0] - low
  for (let j = 0; j < rows.length; j++) {
    const [y, rx, rz = rx, oz = 0] = rows[j]
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments - 0.5) * tau
      const f = 1 + rib * (sin(12 * a + y * 14) + 0.54 * sin(a * 9 + 20 * y))
      p.push(sin(a) * rx * f, y, cos(a) * rz * f + oz)
      uv.push(i / segments, (y - low) / span)
      const k = j * (segments + 1) + i
      if (i && j) ids.push(k - segments - 2, k - segments - 1, k, k - segments - 2, k, k - 1)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(ids)
  geo.computeVertexNormals()
  return make(parent, geo, material)
}
function stripe(p, m, y, r, z, h = 0.013) {
  return cloth(
    p,
    m,
    [
      [y - h, r * 0.97, z * 0.97],
      [y - 0.8 * h, r, z],
      [y + h, r, z],
      [y + h * 1.05, r * 0.97, z * 0.97],
    ],
    28,
  )
}
function seam(p, m, pts, r = 0.003) {
  const curve = new T.CatmullRomCurve3(pts.map((pt) => new T.Vector3(...pt)))
  return make(p, new T.TubeGeometry(curve, Math.max(8, pts.length * 2), r, 5, false), m)
}
function visor(p, mat) {
  const xyz = [],
    uv = [],
    ix = []
  const n = 36
  for (let j = 0; j <= 10; j++)
    for (let i = 0; i <= n; i++) {
      const a = (i / n - 0.5) * 2.76,
        v = j / 10
      const edge = Math.abs(a / 1.38)
      const lower = -0.057 + 0.026 * Math.exp(-a * a * 25) + 0.029 * edge ** 7
      const upper = 0.059 - 0.034 * edge ** 7
      xyz.push(
        0.153 * sin(a),
        lower + (upper - lower) * v,
        0.159 * cos(a) + 0.012 - 0.009 * (2 * v - 1) ** 2,
      )
      uv.push(i / n, v)
      const k = j * (n + 1) + i
      if (i && j) ix.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(ix)
  geo.computeVertexNormals()
  make(p, geo, mat, 0, 0.006, 0)
  for (let y of [0, 10]) {
    const pts = []
    for (let i = 0; i <= n; i += 2) {
      let k = (i + y * (n + 1)) * 3
      pts.push([xyz[k], xyz[k + 1] + 0.006, xyz[k + 2]])
    }
    seam(p, black, pts, 0.006)
  }
}
export function player(root, id) {
  const jacket = woolen('coat', '#cf5623', 2.5, 1.4, 0.45),
    knit = woolen('wool', '#e8e5dd', 2, 1, 0.6)
  const accent = woolen('wool', '#c11d30', 2, 1, 0.8),
    navy = woolen('coat', '#38495f', 2, 1),
    boot = woolen('leather', '#51423c')
  // A snow bounce on the team colours and a grazing highlight along
  // the fibres keep silhouettes legible against a backlit sky.
  for (const clothing of [jacket,knit,accent,navy,boot]) {
    clothing.onBeforeCompile = shader => {
      shader.uniforms.twilight = evening
      shader.fragmentShader = 'uniform float twilight;\n' + shader.fragmentShader.replace(
        '#include <opaque_fragment>', `
          vec3 V = normalize(vViewPosition);
          float fuzz = pow(1.-clamp(dot(normal,V),0.,1.),3.2);
          vec3 rim = mix(vec3(1.,.752,.479),vec3(.535,.665,.869),twilight);
          float side = smoothstep(-.56,.69,dot(normal,normalize(vec3(-.7,.61,.17))));
          outgoingLight += diffuseColor.rgb*vec3(.52,.595,.75)*(.86+.39*max(0.,normal.y));
          outgoingLight += rim*fuzz*(.046+.36*side);
          #include <opaque_fragment>`,
      )
    }
  }
  const goggles = matte('#a7bcce', { roughness: 0.115, metalness: 0.95, envMapIntensity: 1.88 })
  goggles.onBeforeCompile = (s) => {
    s.uniforms.landscape = { value: fabric.probe }
    s.uniforms.twilight = evening
    s.fragmentShader =
      'uniform float twilight;uniform sampler2D landscape;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
     vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
     vec2 q=vec2(.5+.159155*atan(ray.z,ray.x),(.5+.31831*asin(clamp(ray.y,-1.,1.)))/3.);
     vec3 mirror=texture2D(landscape,q).rgb;
     float face=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
     outgoingLight=outgoingLight*vec3(.6,.84,1.18)+mirror*vec3(.49,.74,1.24)+vec3(.13,.04,.012)*smoothstep(.08,.7,face);
     float horizon=exp(-abs(ray.y-.04)*11.);
     outgoingLight+=horizon*mix(vec3(1.,.496,.128),vec3(.452,.607,.754),twilight)*.37;
     #include <opaque_fragment>`,
      )
  }
  const patch = matte('#fff', { roughness: 0.86, map: logos[0] })
  const body = group(root),
    upper = group(body, 0, 0.45, 0),
    head = group(upper, 0, 0.42, 0)
  const chest = group(upper),
    limbs = []
  const bib = group(chest)
  cloth(
    bib,
    jacket,
    [
      [-0.103, 0.121, 0.092],
      [-0.098, 0.166, 0.121],
      [-0.077, 0.175, 0.131],
      [-0.022, 0.172, 0.124],
      [-0.014, 0.159, 0.112],
      [0.005, 0.176, 0.128],
      [0.055, 0.172, 0.128],
      [0.066, 0.157, 0.117],
      [0.089, 0.163, 0.127],
      [0.137, 0.161, 0.127],
      [0.145, 0.155, 0.118],
      [0.17, 0.175, 0.126],
      [0.204, 0.177, 0.122],
      [0.236, 0.169, 0.11],
      [0.266, 0.126, 0.094],
      [0.273, 0, 0],
    ],
    32,
    0.012,
  )
  stripe(bib, navy, -0.096, 0.166, 0.123, 0.011)
  stripe(bib, knit, 0.173, 0.177, 0.129, 0.005)
  stripe(bib, knit, 0.191, 0.18, 0.127, 0.002)
  // Quilted placket, zipped pocket seams, drawcords and hood.
  block(bib, black, 0, 0.076, 0.131, 0.014, 0.337, 0.008)
  block(bib, metal, 0, 0.19, 0.139, 0.009, 0.038, 0.006)
  for (const j of [-1, 1]) {
    seam(
      bib,
      navy,
      [
        [0.12 * j, -0.058, 0.088],
        [0.102 * j, -0.004, 0.097],
        [0.073 * j, 0.055, 0.117],
      ],
      0.006,
    )
    seam(
      bib,
      knit,
      [
        [0.082 * j, 0.261, 0.074],
        [0.061 * j, 0.208, 0.125],
        [0.064 * j, 0.142, 0.126],
      ],
      0.0025,
    )
    block(bib, metal, 0.064 * j, 0.139, 0.128, 0.006, 0.014, 0.006)
  }
  ellip(bib, jacket, 0, 0.231, -0.072, 0.18, 0.102, 0.122)
  ellip(bib, navy, 0, 0.263, -0.069, 0.15, 0.089, 0.111)
  const logo = make(bib, new T.CircleGeometry(0.037, 28), patch, 0.084, 0.117, 0.114)
  logo.rotation.y = 0.435
  const back = make(bib, new T.CircleGeometry(0.075, 28), patch, 0, 0.052, -0.131)
  back.rotation.y = Math.PI
  cloth(
    bib,
    accent,
    [
      [0.224, 0.095, 0.088],
      [0.234, 0.149, 0.125],
      [0.265, 0.157, 0.138],
      [0.279, 0.145, 0.13],
      [0.284, 0.157, 0.136],
      [0.317, 0.136, 0.12],
      [0.32, 0.099, 0.09],
    ],
    36,
    0.02,
  )
  stripe(bib, knit, 0.253, 0.158, 0.14, 0.005)
  stripe(bib, navy, 0.271, 0.153, 0.137, 0.002)
  for (let i = 0; i < 24; i++) block(bib, metal, 0, 0.18 - i * 0.0112, 0.136, 0.005, 0.002, 0.002)
  batch(chest)
  const mask = group(head)
  ellip(mask, navy, 0, -0.01, 0, 0.135, 0.147, 0.134)
  cloth(
    mask,
    navy,
    [
      [-0.124, 0.063, 0.075],
      [-0.104, 0.123, 0.136],
      [-0.082, 0.131, 0.138],
      [-0.044, 0.14, 0.141],
      [-0.019, 0.118, 0.143],
    ],
    28,
    0.006,
  )
  for (const j of [-1, 1]) {
    ellip(mask, navy, 0.127 * j, 0, -0.012, 0.027, 0.056, 0.054)
    block(mask, black, 0.15 * j, 0.013, 0.016, 0.012, 0.05, 0.071, 0.005)
    block(mask, knit, 0.157 * j, 0.013, 0.016, 0.004, 0.036, 0.012)
  }
  // Facemask stitching and soft folds over the nose.
  seam(
    mask,
    black,
    [
      [0, -0.117, 0.118],
      [0, -0.086, 0.142],
      [0, -0.049, 0.146],
      [0, -0.018, 0.145],
    ],
    0.0017,
  )
  for (const j of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const h = -0.068 - i * 0.012
      seam(
        mask,
        black,
        [
          [j * 0.015, h, 0.141],
          [j * 0.042, h + 0.005, 0.135],
          [j * 0.07, h + 0.006, 0.122],
          [j * 0.098, h, 0.099],
        ],
        0.0025,
      )
    }
  visor(mask, goggles)
  // Soft drooping hat, fold-over welt, double stripe and bobble.
  cloth(
    mask,
    accent,
    [
      [0.047, 0.14, 0.14],
      [0.062, 0.148, 0.149],
      [0.101, 0.146, 0.142, -0.008],
      [0.139, 0.13, 0.13, -0.021],
      [0.171, 0.101, 0.105, -0.04],
      [0.192, 0.062, 0.072, -0.061],
      [0.201, 0.012, 0.019, -0.084],
    ],
    40,
    0.019,
  )
  cloth(
    mask,
    knit,
    [
      [0.046, 0.143, 0.14],
      [0.049, 0.154, 0.152],
      [0.063, 0.157, 0.155],
      [0.095, 0.155, 0.151],
      [0.104, 0.146, 0.143],
    ],
    54,
    0.01,
  )
  stripe(mask, accent, 0.07, 0.158, 0.156, 0.0065)
  stripe(mask, accent, 0.09, 0.157, 0.153, 0.0028)
  ellip(mask, knit, 0, 0.218, -0.08, 0.046, 0.046, 0.046)
  for (let i = 0; i < 23; i++) {
    const a = 2.4 * i,
      y = i / 12 - 1,
      r = 0.04 * Math.sqrt(1 - y * y)
    ellip(mask, knit, r * cos(a), 0.218 + y * 0.04, -0.08 + r * sin(a), 0.011, 0.011, 0.011)
  }
  batch(mask)
  const snowball = ball(root, 0.079)
  for (const j of [-1, 1]) {
    const thigh = group(body, j * 0.074, 0.393),
      calf = group(thigh, 0, -0.172, 0),
      leg = group(thigh)
    const arm = group(upper, 0.16 * j, 0.206, 0),
      sleeve = group(arm),
      forearm = group(arm, 0, -0.164, 0)
    cloth(
      leg,
      navy,
      [
        [-0.208, 0.04],
        [-0.19, 0.067],
        [-0.135, 0.069],
        [-0.036, 0.078],
        [0.042, 0.072],
        [0.059, 0.02],
      ],
      16,
      0.021,
    )
    batch(leg)
    cloth(
      calf,
      navy,
      [
        [-0.158, 0.062],
        [-0.129, 0.074],
        [-0.082, 0.068],
        [-0.064, 0.074],
        [-0.016, 0.066],
        [0.024, 0.068],
        [0.055, 0.01],
      ],
      16,
      0.025,
    )
    stripe(calf, jacket, -0.117, 0.074, 0.075, 0.009)
    block(calf, boot, 0, -0.156, 0.017, 0.141, 0.097, 0.199, 0.034)
    ellip(calf, boot, 0, -0.149, 0.063, 0.07, 0.052, 0.073)
    block(calf, boot, 0, -0.116, 0.007, 0.128, 0.091, 0.163, 0.032)
    block(calf, black, 0, -0.197, 0.025, 0.143, 0.044, 0.218, 0.014)
    block(calf, knit, 0, -0.184, 0.025, 0.144, 0.012, 0.219, 0.006)
    for (let i = 0; i < 3; i++)
      for (const j of [-1, 1]) {
        const y = -0.129 + 0.016 * i,
          z = 0.132 - i * 0.012
        seam(
          calf,
          knit,
          [
            [j * 0.043, y, z - 0.016],
            [0, y + 0.008, z],
            [-j * 0.043, y + 0.016, z - 0.021],
          ],
          0.0026,
        )
      }
    batch(calf)
    cloth(
      sleeve,
      jacket,
      [
        [-0.2, 0.034],
        [-0.171, 0.059],
        [-0.1, 0.066],
        [-0.09, 0.059],
        [-0.078, 0.07],
        [0, 0.067],
        [0.042, 0.054],
        [0.061, 0.005],
      ],
      18,
      0.018,
    )
    stripe(sleeve, knit, -0.056, 0.07, 0.07, 0.012)
    batch(sleeve)
    cloth(
      forearm,
      jacket,
      [
        [-0.13, 0.054],
        [-0.12, 0.061],
        [-0.089, 0.065],
        [-0.075, 0.058],
        [-0.066, 0.063],
        [-0.005, 0.061],
        [0.028, 0.05],
        [0.047, 0.02],
      ],
      18,
      0.018,
    )
    stripe(forearm, navy, -0.121, 0.059, 0.059, 0.019)
    ellip(forearm, boot, 0, -0.167, 0, 0.05, 0.067, 0.046)
    stripe(forearm, accent, -0.147, 0.052, 0.049, 0.016)
    stripe(forearm, knit, -0.143, 0.053, 0.05, 0.004)
    ellip(forearm, boot, -j * 0.034, -0.161, 0.021, 0.025, 0.039, 0.026)
    batch(forearm)
    if (j < 0) {
      forearm.add(snowball)
      snowball.position.set(0.011, -0.208, 0.093)
    }
    limbs.push({ j, thigh, calf, arm, forearm })
  }
  body.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
  const shadow = make(
    root,
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map: canvas(128, 128, (c) => {
        const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
        g.addColorStop(0, '#0e173fea')
        g.addColorStop(0.38, '#16294d83')
        g.addColorStop(1, '#28497700')
        c.fillStyle = g
        c.fillRect(0, 0, 128, 128)
      }),
      transparent: true,
      depthWrite: false,
    }),
  )
  shadow.rotation.x = -Math.PI / 2
  const guard = ring(
    root,
    new T.MeshBasicMaterial({ color: '#9efcf2', transparent: true, opacity: 0.56 }),
    0,
    0,
    0,
    0.48,
    0.013,
  )
  const screen = make(
    root,
    new T.SphereGeometry(0.67, 30, 20),
    new T.MeshBasicMaterial({
      color: '#80efff',
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      wireframe: true,
    }),
  )
  return (a, t, dt, hero) => {
    const air = clamp(a.y - ground(a), 0, 1)
    const v = hero ? 0 : Math.min(1, Math.hypot(a.vx, a.vz) / 3.2)
    const step = a.walk * 0.78,
      swing = sin(step) * v,
      breath = sin(t * 2.8 + id)
    const team = Math.max(0, uniforms.indexOf(a.c))
    patch.map = logos[team]
    jacket.color.set(a.c).multiplyScalar(1.25)
    if (team === 1) jacket.color.set('#29303a')
    accent.color.set(team === 1 ? '#272933' : a.c).multiplyScalar(0.91)
    jacket.emissive.setHex(0xa0d8ff).multiplyScalar(a.spark * 3)
    body.visible = !a.out
    body.position.set(a.x, a.y + 0.002 + a.spark * 0.24, a.z)
    const aim = a.theta
    body.rotation.y +=
      Math.atan2(sin(aim - body.rotation.y), cos(aim - body.rotation.y)) *
      (hero || !dt ? 1 : 1 - Math.exp(-20 * dt))
    body.rotation.z = hero ? -0.047 : -0.034 * swing
    upper.position.y = 0.45 + 0.004 * breath + Math.abs(swing) * 0.023
    upper.rotation.x = 0.11 * v + 0.14 * air - a.spark * 1.48
    upper.rotation.y = 0.19 * swing - (a.arm ? sin(a.arm * 9) * 0.32 : 0)
    head.rotation.y = hero ? 0.265 + 0.088 * sin(t * 0.69) : -0.16 * swing
    head.rotation.x = hero ? -0.09 + 0.034 * breath : -0.07 * v - (a.awe || 0)
    const swim = !hero && a.swimming
    if (swim) {
      upper.position.y += 0.024 * breath
      upper.rotation.x += 0.45 * v
      upper.rotation.y += 0.13 * sin(step * 0.55) * v
      head.rotation.x -= 0.35 * v
    }
    for (const { j, thigh, calf, arm, forearm } of limbs) {
      thigh.rotation.x = hero ? j * 0.13 : j * swing * 0.84 - 0.33 * v - 0.62 * air
      thigh.rotation.z = j * (hero ? 0.16 : 0.045)
      calf.rotation.x = hero ? 0.02 : (0.23 + 0.84 * Math.max(0, j * cos(step))) * v + air * 0.83
      arm.rotation.z = j * (hero ? 0.225 : 0.16 + air * 0.73 + 0.1 * v + a.spark * 2.27)
      arm.rotation.x = j * swing * 0.52 - 0.07
      forearm.rotation.x = -0.45 - 0.25 * v
      if (j < 0) {
        arm.rotation.x -= hero ? 0.36 : 0.175
        forearm.rotation.x = hero ? -1.485 + 0.05 * breath : -1.36
        if (a.wind) {
          arm.rotation.x += 0.8
          forearm.rotation.x = -2.14
        }
        if (a.arm) {
          const f = a.arm / (a.cycle || 0.35)
          arm.rotation.x -= f * 1.65
          forearm.rotation.x += f * 1.15
        }
      }
      if (swim && !a.arm && !a.wind) {
        const stroke = step * 0.55 + t * 1.4
        arm.rotation.z = j * (0.64 + 0.59 * cos(stroke))
        arm.rotation.x = -0.92 - 0.62 * sin(stroke)
        forearm.rotation.x = -0.39 - 0.28 * cos(stroke)
        thigh.rotation.x = 0.55 * v + j * 0.31 * swing
        calf.rotation.x = 0.26 + 0.22 * j * swing
      }
      if (a.grab) {
        arm.rotation.x = -1.32
        forearm.rotation.x = -0.33
      }
    }
    snowball.visible = (a.wind > 0 || a.cool < 0.22) && !a.grab
    shadow.position.set(a.x, ground(a) + (a.y < -0.09 ? 0.082 : 0.034), a.z)
    shadow.visible = !a.out && !swim
    shadow.material.opacity = 0.86 * (1 - air)
    guard.position.set(a.x, a.y + 0.044, a.z)
    guard.visible = !hero && !a.out && !!a.guard
    screen.visible = !!a.grab && !a.out
    screen.position.set(a.x, a.y + 0.51, a.z)
  }
}
