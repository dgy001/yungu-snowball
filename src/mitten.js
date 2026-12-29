import * as T from 'three'
import { make, matte, group, canvas } from './field.js'
import { cloth } from './players.js'
import { woolen, fabric, evening } from './materials.js'
import { clamp } from './game.js'
import snowURL from './snowNormal.jpg'
import microURL from './grain.jpg'

// A knitted Fair Isle repeat. Each stitch has two threads and a little gap.
function snowflakeBand() {
  const repeat = [
    '00000000000000000',
    '01000000100000010',
    '00110001110001100',
    '00111010101011100',
    '00011001110011000',
    '00000100100100000',
    '00010010101001000',
    '00101001110010100',
    '01111111111111110',
    '00101001110010100',
    '00010010101001000',
    '00000100100100000',
    '00011001110011000',
    '00111010101011100',
    '00110001110001100',
    '01000000100000010',
    '00000000000000000',
  ]
  const tex = canvas(204, 252, (c) => {
    c.fillStyle = '#111'
    c.fillRect(0, 0, 204, 252)
    c.lineCap = 'round'
    c.lineWidth = 5.8
    for (let j = 0; j < 21; j++)
      for (let i = 0; i < 17; i++) {
        const ink = j === 1 || j === 19 || repeat[j - 2]?.[i] === '1'
        c.strokeStyle = ink ? '#fbf8ee' : '#151515'
        c.beginPath()
        c.moveTo(i * 12 + 2, j * 12 + 2)
        c.lineTo(i * 12 + 6, j * 12 + 10)
        c.lineTo(i * 12 + 10, j * 12 + 2)
        c.stroke()
      }
  })
  tex.wrapS = T.RepeatWrapping
  return tex
}
export async function mitten() {
  const loader = new T.TextureLoader()
  const [normal, grain] = await Promise.all([snowURL, microURL].map((s) => loader.loadAsync(s)))
  for (const tex of [normal, grain]) {
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.anisotropy = 8
  }
  normal.repeat.set(2.8, 1.4)
  grain.repeat.set(2, 1)
  const colored = woolen('wool', '#b1401b', 2.6, 1.4, 0.8)
  const pattern = woolen('wool', '#b1401b', 2.9, 0.8, 0.72)
  const band = snowflakeBand()
  pattern.onBeforeCompile = (s) => {
    s.uniforms.band = { value: band }
    s.fragmentShader =
      'uniform sampler2D band;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
    #include <map_fragment>
    float thread=texture2D(band,vec2(vMapUv.x*5./2.9,vMapUv.y/.8)).r;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.89,.72)*sampledDiffuseColor.rgb,thread);`,
      )
  }
  const leather = woolen('leather', '#40302a', 2, 1, 0.5)
  const piping = woolen('wool', '#ece6d1', 3, 0.7, 0.65)
  const sleeve = woolen('coat', '#25354d', 3, 2, 0.5)
  const layer = new T.Scene(),
    pov = group(layer)
  const palm = group(pov, 0.015, -0.08, 0.022)
  palm.rotation.set(-1.18, 0.2, -0.08)
  // Cross sections of the cupped hand, with a padded leather palm and a rolled seam.
  cloth(
    palm,
    colored,
    [
      [-0.066, 0.04, 0.032],
      [-0.04, 0.057, 0.046],
      [0.002, 0.069, 0.043],
      [0.042, 0.067, 0.037, 0.008],
      [0.074, 0.058, 0.034, 0.022],
      [0.101, 0.046, 0.029, 0.047],
      [0.116, 0.031, 0.019, 0.062],
      [0.119, 0, 0, 0.063],
    ],
    56,
    0.012,
  )
  const pad = cloth(
    palm,
    leather,
    [
      [-0.026, 0.038, 0.013, 0.027],
      [0.005, 0.065, 0.018, 0.03],
      [0.056, 0.063, 0.018, 0.04],
      [0.09, 0.052, 0.021, 0.064],
      [0.109, 0.036, 0.02, 0.07],
      [0.115, 0, 0, 0.069],
    ],
    36,
  )
  pad.rotation.y = -0.1
  pad.scale.x = 0.87
  const thumb = group(palm, -0.074, -0.024, 0.006)
  thumb.rotation.set(1.11, -0.06, 0.105)
  cloth(
    thumb,
    colored,
    [
      [-0.033, 0.005],
      [-0.026, 0.023, 0.021],
      [-0.011, 0.032, 0.03],
      [-0.004, 0.035, 0.031],
      [0.019, 0.034, 0.032],
      [0.057, 0.026, 0.028],
      [0.083, 0.024, 0.026, -0.003],
      [0.094, 0.018, 0.018, -0.007],
      [0.101, 0.009, 0.009, -0.009],
      [0.103, 0, 0, -0.009],
    ],
    40,
    0.01,
  )
  cloth(
    thumb,
    leather,
    [
      [0.059, 0.026, 0.029],
      [0.068, 0.027, 0.029],
      [0.082, 0.025, 0.028, -0.003],
      [0.096, 0.02, 0.02, -0.007],
      [0.101, 0.012, 0.013, -0.008],
      [0.105, 0, 0, -0.008],
    ],
    40,
  )
  cloth(
    thumb,
    piping,
    [
      [0.051, 0.027, 0.029],
      [0.054, 0.027, 0.029],
    ],
    36,
  )
  const cuff = group(palm, 0, -0.024, 0)
  cuff.rotation.x = 0.32
  cloth(
    cuff,
    sleeve,
    [
      [-0.82, 0, 0],
      [-0.8, 0.104, 0.095],
      [-0.32, 0.093, 0.085],
      [-0.184, 0.083, 0.076],
      [-0.174, 0.073, 0.071],
      [-0.165, 0.086, 0.079],
      [-0.107, 0.082, 0.074],
      [-0.095, 0.068, 0.063],
      [-0.076, 0.064, 0.06],
    ],
    54,
    0.025,
  )
  cloth(
    cuff,
    pattern,
    [
      [-0.11, 0.057, 0.052],
      [-0.106, 0.074, 0.063],
      [-0.09, 0.077, 0.067],
      [-0.045, 0.073, 0.063],
      [-0.018, 0.071, 0.06],
      [-0.008, 0.066, 0.054],
      [0, 0.055, 0.047],
    ],
    72,
    0.009,
  )
  for (const h of [-0.103, -0.015])
    cloth(
      cuff,
      piping,
      [
        [h - 0.002, 0.073, 0.062],
        [h, 0.075, 0.064],
        [h + 0.004, 0.074, 0.063],
      ],
      56,
    )
  const geo = new T.SphereGeometry(0.071, 128, 88),
    v = geo.attributes.position
  const ao = []
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      y = v.getY(i),
      z = v.getZ(i)
    const f =
      1 +
      0.033 * Math.sin(61 * x + 45 * z) * Math.cos(27 * y - 12 * x) +
      0.018 * Math.sin(y * 163 + x * 91) * Math.cos(78 * z) +
      0.009 * Math.sin(x * 708 + 253 * y) * Math.cos(z * 452)
    v.setXYZ(i, x * f, y * f * 0.966, z * f)
    const light = 0.51 + 0.49 * clamp((y + 0.07) * 14, 0, 1)
    ao.push(light * 0.92, light * 0.96, light)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(ao, 3))
  geo.computeVertexNormals()
  const ice = matte('#f6faff', {
    vertexColors: true,
    normalMap: normal,
    normalScale: new T.Vector2(0.87, 0.87),
    map: grain,
    roughness: 0.91,
  })
  ice.onBeforeCompile = (s) => {
    s.uniforms.ice = { value: fabric.ice }
    s.fragmentShader =
      'uniform sampler2D ice;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
    #include <map_fragment>
    diffuseColor.rgb*=.52+.85*texture2D(ice,vMapUv*2.).b;`,
      )
  }
  const ball = make(pov, geo, ice)
  ball.position.set(-0.001, 0.014, -0.005)
  const localCam = new T.PerspectiveCamera(69, 1, 0.015, 2)
  const sun = new T.DirectionalLight('#ffd5a9', 1.76),
    hemi = new T.HemisphereLight('#dfebff', '#99b1d7', 2.02)
  const rim = new T.DirectionalLight('#bad7ff', 1.3)
  rim.position.set(-1, 1, -0.76)
  layer.add(sun, hemi, rim)
  const S = (a, b, x) => T.MathUtils.smoothstep(x, a, b)
  let lastThrow = -2
  return (r, a, t, aspect, yaw, pitch, quiet) => {
    localCam.aspect = aspect
    localCam.updateProjectionMatrix()
    const u = 1 - clamp(a.arm / (a.cycle || 0.35), 0, 1)
    const reach = S(0, 0.22, u) * (1 - S(0.25, 0.65, u)),
      dip = S(0.22, 0.55, u) * (1 - S(0.58, 1, u))
    const walk = Math.min(1, Math.hypot(a.vx, a.vz) * 0.13),
      stride = Math.sin(a.walk * 0.5) * walk
    const bob = Math.sin(t * 2.53) * 0.004 + Math.sin(a.walk) * 0.006 * walk
    const x = Math.min(0.36, 0.171 * aspect),
      guard = a.grab ? Math.sin((a.grab / 0.42) * Math.PI) : 0
    // Lower the resting hand during the empty-classroom walk.
    if (a.arm || a.grab) lastThrow = t
    const rest = quiet ? S(.36,1.02,t-lastThrow) : 0
    if (rest===1) return
    pov.scale.setScalar(Math.min(1, 0.57 + aspect * 0.36))
    pov.position.set(
      x * (1 - 0.55 * reach - 0.39 * guard) + 0.009 * stride,
      -0.161 - .341 * rest + bob + 0.089 * reach - 0.245 * dip + 0.096 * guard - (a.flying ? 0.043 : 0),
      -0.521 - 0.192 * reach + 0.044 * dip,
    )
    cuff.rotation.x = 0.32 + 0.31 * reach
    pov.rotation.set(
      0.09 - 0.53 * reach + 0.34 * dip + guard * 0.91,
      -0.12 * reach,
      0.28 + 0.034 * stride - 0.63 * reach,
    )
    colored.color.set(a.c).multiplyScalar(0.97)
    pattern.color.copy(colored.color)
    ball.visible = u > 0.54 && !a.grab
    ball.rotation.y = a.toss * 0.78
    ice.emissive.setHex(a.charged ? 0x1c5875 : 0)
    sun.intensity = evening.value ? .86 : 1.76
    sun.color.set(evening.value ? '#d5866d' : '#ffddae')
    hemi.color.set(evening.value ? '#818aab' : '#ccd8eb')
    hemi.groundColor.set(evening.value ? '#545f78' : '#a2b2c8')
    rim.color.set(evening.value ? '#c48577' : '#f3ce9b')
    rim.intensity = evening.value ? .56 : 1.14
    hemi.intensity = evening.value ? .92 : 1.91
    sun.position.set(Math.sin(yaw + 0.53), 1 + pitch * 0.19, Math.cos(yaw + 0.53))
    r.autoClear = false
    r.clearDepth()
    r.render(layer, localCam)
    r.autoClear = true
  }
}
