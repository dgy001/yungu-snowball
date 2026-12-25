export function synthesizer(settings) {
  let ac,
    master,
    tune,
    noise,
    beat = 0,
    next = 0
  function enable() {
    try {
      if (!ac) {
        ac = new AudioContext()
        master = ac.createGain()
        master.gain.value = 0.42
        const comp = ac.createDynamicsCompressor()
        master.connect(comp)
        comp.connect(ac.destination)
        tune = ac.createGain()
        tune.gain.value = 0.35
        tune.connect(master)
        noise = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.23), ac.sampleRate)
        const a = noise.getChannelData(0)
        for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
      }
      if (ac.state === 'suspended') ac.resume()
      master.gain.setTargetAtTime(settings.sound ? 0.42 : 0, ac.currentTime, 0.015)
      tune.gain.setTargetAtTime(settings.music ? 0.1 : 0, ac.currentTime, 0.04)
    } catch {}
  }
  let breeze=null, outside=-1, enabled=false
  function air(p){
    if(!ac)return
    const near=p&&p.x>119&&p.x<142&&p.z> -113&&p.z< -79&&p.y>4.25&&p.y<8.86
    if(!near&&!enabled)return
    if(!breeze){
      const b=ac.createBuffer(2,ac.sampleRate*6,ac.sampleRate)
      for(let channel=0;channel<2;channel++){
        let q=0
        const a=b.getChannelData(channel)
        for(let i=0;i<a.length;i++){
          q=.95*q+.18*(2*Math.random()-1)
          a[i]=q*(.69+.23*Math.sin(4*Math.PI*i/a.length+channel*.66)+.08*Math.sin(18*Math.PI*i/a.length))
        }
      }
      const src=ac.createBufferSource(),f=ac.createBiquadFilter(),gain=ac.createGain()
      f.type='lowpass';gain.gain.value=0
      src.buffer=b;src.loop=true;src.connect(f);f.connect(gain);gain.connect(master);src.start()
      breeze={f,gain}
    }
    const o=near?Math.max(0,Math.min(1,(-p.z-90.31)*.35)):0
    const gain=near?(.041+.116*o)*Math.max(0,Math.min(1,(p.z+113)*.15,(-p.z-79)*.25,(p.x-119)*.25,(142-p.x)*.25)):0
    if(!!near===enabled&&Math.abs(o-outside)<.012&&Math.abs(gain-breeze.lastGain)<.002)return
    enabled=!!near;outside=o;breeze.lastGain=gain
    breeze.f.frequency.setTargetAtTime(294+o*1650,ac.currentTime,.153)
    breeze.gain.gain.setTargetAtTime(gain,ac.currentTime,near?.135:.035)
  }
  function tone(f, end, dur, amp, delay = 0, type = 'sine', music = false) {
    if (!ac || !settings.sound) return
    const t = ac.currentTime + delay,
      s = ac.createOscillator(),
      v = ac.createGain()
    s.type = type
    s.frequency.setValueAtTime(f, t)
    s.frequency.exponentialRampToValueAtTime(end, t + dur)
    v.gain.setValueAtTime(0.0001, t)
    v.gain.exponentialRampToValueAtTime(amp, t + 0.005)
    v.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    s.connect(v)
    v.connect(music ? tune : master)
    s.start(t)
    s.stop(t + dur + 0.01)
  }
  function hiss(vol, dur, filter = 2200, delay = 0, music = false) {
    if (!ac || !settings.sound) return
    const t = ac.currentTime + delay,
      s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      v = ac.createGain()
    s.buffer = noise
    f.type = 'highpass'
    f.frequency.value = filter
    s.connect(f)
    f.connect(v)
    v.connect(music ? tune : master)
    v.gain.setValueAtTime(vol, t)
    v.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    s.start(t)
    s.stop(t + dur)
  }
  // Moving band-pass for the sweep of a sleeve and the two parts of a snow impact.
  function rush(from, to, volume, duration, delay = 0, attack = 0.009, pan = 0) {
    const t = ac.currentTime + delay,
      s = ac.createBufferSource(),
      b = ac.createBiquadFilter(),
      v = ac.createGain()
    s.buffer = noise
    s.loop = true
    s.playbackRate.value = 0.9 + Math.random() * 0.25
    b.type = 'bandpass'
    b.Q.value = 0.63
    b.frequency.setValueAtTime(from, t)
    b.frequency.exponentialRampToValueAtTime(to, t + duration)
    v.gain.setValueAtTime(0.0001, t)
    v.gain.linearRampToValueAtTime(volume, t + attack)
    v.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    s.connect(b)
    b.connect(v)
    if (pan && ac.createStereoPanner) {
      const p = ac.createStereoPanner()
      p.pan.value = pan
      v.connect(p)
      p.connect(master)
    } else v.connect(master)
    s.start(t, Math.random() * 0.07)
    s.stop(t + duration)
  }
  function spatial(k, pan, vol) {
    if (!ac || !settings.sound) return
    if (k === 'feet') {
      rush(620, 150, 0.31 * vol, 0.16, 0, 0.013, pan)
      rush(3640, 1200, 0.19 * vol, 0.18, 0.042, 0.018, pan)
    } else if (k === 'meet') {
      rush(134, 860, 0.46 * vol, 0.28, 0, 0.03, pan)
      tone(116, 42, 0.31, 0.28)
    } else if (k === 'whizz') {
      rush(520, 3810, 0.32 * vol, 0.146, 0, 0.036, pan)
      rush(1670, 280, 0.25 * vol, 0.206, 0.04, 0.012, pan)
    } else if (k === 'warn') rush(920, 2460, 0.164 * vol, 0.186, 0, 0.041, pan)
  }
  function play(k, combo = 0) {
    if (!ac || !settings.sound) return
    if (k === 'beat') {
      tone(90, 40, 0.143, 0.26)
      tone(80, 44, 0.133, 0.16, 0.168)
    }
    if (k === 'heal') {
      tone(647, 927, 0.19, 0.096)
      tone(987, 1426, 0.184, 0.072, 0.063)
    }
    if (k === 'wave') {
      rush(106, 2104, 0.91, 0.74, 0, 0.083)
      rush(2720, 180, 0.8, 0.82, 0.081, 0.015)
      tone(148, 33, 0.47, 0.65)
    }
    if (k === 'finish') {
      tone(161, 48, 0.31, 0.54)
      rush(1890, 390, 0.37, 0.49)
      const pitch = 1 + Math.min(0.68, (combo - 1) * 0.145)
      ;[587, 880, 1175].forEach((n, i) => tone(n * pitch, n * pitch, 0.49, 0.18, 0.04 + i * 0.073))
    }
    if (k === 'click') tone(660, 1220, 0.092, 0.15)
    if (k === 'snow') {
      rush(310, 3300, 0.32, 0.22, 0, 0.04)
      rush(940, 185, 0.29, 0.17, 0.024)
      hiss(0.036, 0.075, 5100, 0.06)
    }
    if (k === 'splash') {
      rush(320, 2300, 0.14, 0.21)
      rush(3100, 540, 0.42, 0.25, 0.065)
      tone(146, 322, 0.15, 0.087)
    }
    if (k === 'stroke') rush(1200, 340, 0.24, 0.074)
    if (k === 'pane') {
      // Glass and mullion resonance, then snow falling off the pane.
      tone(347,271,.23,.31*combo);tone(777,751,.31,.093*combo,.004)
      tone(1641,1627,.35,.057*combo,.007)
      rush(3210,385,.46*combo,.253,.007,.012)
      rush(2200,450,.132*combo,.34,.174,.032)
      tone(754,747,.19,.04*combo,.065)
      for(const d of [.47,.54,.67])rush(1200,211,.108*combo,.132,d)
    }
    if(k==='tile'){
      tone(149,55,.137,.2)
      rush(1850,414,.172,.119);rush(864,255,.092,.15,.071)
      tone(158,81,.092,.067,.057)
    }
    if (k === 'step') {
      rush(1320, 410, 0.116, 0.16)
      rush(4100, 2360, 0.052, 0.132, 0.046)
      tone(89, 38, 0.104, 0.087)
    }
    if (k === 'swish') rush(1800, 430, 0.12, 0.24, 0, 0.067)
    if (k === 'powder' || k === 'tag' || k === 'flurry') {
      const amp = k === 'flurry' ? 1.4 : k === 'powder' ? 0.92 : 0.72
      rush(1220, 115, 0.61 * amp, 0.216)
      tone(137, 52, 0.155, 0.38 * amp)
      rush(4800, 685, 0.28 * amp, 0.29, 0.013)
      for (let j = 0; j < 5; j++)
        hiss(0.055 * amp, 0.042, 3000 + j * 370, 0.012 + j * 0.014 + Math.random() * 0.011)
      if (k === 'flurry') rush(620, 4500, 0.64, 0.76, 0.035, 0.085)
      if (k === 'tag') {
        const note = [523, 659, 784, 988, 1175, 1319, 1568][Math.min(6, Math.max(0, combo - 1))]
        tone(note, note, 0.28, 0.158, 0.022)
        tone(note * 2.01, note * 2, 0.202, 0.074, 0.041)
      }
    }
    if (k === 'burst') {
      rush(290, 2112, 0.38, 0.69, 0, 0.075)
      ;[523, 784, 988, 1319, 1568].forEach((f, i) => tone(f, f, 0.55, 0.14, i * 0.05))
    }
    if (k === 'catch') {
      tone(1350, 1960, 0.26, 0.2)
      tone(750, 1050, 0.28, 0.18, 0.068)
    }
    if (k === 'dash') {
      rush(200, 1850, 0.73, 0.48, 0, 0.056)
      rush(1150, 140, 0.49, 0.45, 0.056, 0.038)
    }
    if (k === 'pulse') {
      tone(320, 35, 0.74, 0.64)
      tone(112, 1260, 0.35, 0.27, 0.04, 'triangle')
      hiss(0.23, 0.22, 990)
    }
    if (k === 'off') tone(450, 71, 0.61, 0.32, 0, 'triangle')
    if (k === 'ready') tone(793, 793, 0.19, 0.25)
    const ch = {
      start: [493, 659, 988],
      win: [392, 493, 587, 784, 987, 1174],
      loss: [392, 330, 293, 220],
      lead: [659, 988, 1318, 1661],
    }[k]
    if (ch) ch.forEach((f, i) => tone(f, f, 0.39, 0.18, i * 0.087, 'sine'))
  }
  // Chime arrangement of the traditional Jingle Bells refrain.
  const chimes = [
    4,
    4,
    4,
    null,
    4,
    4,
    4,
    null,
    4,
    7,
    0,
    2,
    4,
    null,
    null,
    null,
    5,
    5,
    5,
    5,
    5,
    4,
    4,
    4,
    4,
    2,
    2,
    4,
    2,
    null,
    7,
    null,
    4,
    4,
    4,
    null,
    4,
    4,
    4,
    null,
    4,
    7,
    0,
    2,
    4,
    null,
    null,
    null,
    5,
    5,
    5,
    5,
    5,
    4,
    4,
    4,
    7,
    7,
    5,
    2,
    0,
    null,
    null,
    null,
  ]
  function music() {
    if (!ac || !settings.sound || !settings.music) return
    const time = ac.currentTime
    if (next < time) next = time
    while (next < time + 0.115) {
      const i = beat % 64,
        d = next - time
      const base = [0, 0, 5, 7, 0, 0, 5, 7][i >> 3]
      if (i % 2 === 0) {
        const bass = 130.813 * 2 ** (((i > 59 ? 0 : base) + (i % 4 ? 7 : 0)) / 12)
        tone(bass, bass * 0.99, 0.31, 0.26, d, 'triangle', true)
        tone(118, 53, 0.136, 0.36, d, 'sine', true)
      } else hiss(0.069, 0.083, 6100, d, true)
      if (chimes[i] !== null) {
        let hz = 523.251 * 2 ** (chimes[i] / 12)
        if ((beat >> 6) % 2) hz *= 0.5
        tone(hz, hz, 0.57, 0.19, d, 'sine', true)
        tone(hz * 2.007, hz * 2, 0.26, 0.085, d + 0.007, 'sine', true)
        tone(hz * 3.016, hz * 3, 0.17, 0.024, d, 'sine', true)
      }
      beat++
      next += 60 / 130 / 2
    }
  }
  return { play, enable, music, spatial, air }
}
