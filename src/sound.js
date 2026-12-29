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
  // Cue the score on the same clock as the camera. The bus can fade
  // independently on a skip, a pause, or a return to the start screen.
  let movieBus
  function cut(){
    if(!movieBus)return
    movieBus.gain.setTargetAtTime(0,ac.currentTime,.048)
    movieBus=null
  }
  function score(previous,now){
    if(!ac || !settings.sound)return
    if(!movieBus){
      movieBus=ac.createGain()
      movieBus.connect(master)
      const room=ac.createConvolver()
      const tail=ac.createBuffer(2,Math.round(ac.sampleRate*2.3),ac.sampleRate)
      for(let i=0;i<2;i++){
        const a=tail.getChannelData(i)
        for(let j=0;j<a.length;j++)a[j]=(Math.random()*2-1)*Math.exp(-7.12*j/a.length)
      }
      room.buffer=tail
      const wet=ac.createGain()
      wet.gain.value=.217
      movieBus.connect(room);room.connect(wet);wet.connect(master)
    }
    const hit=t=>t>Math.max(previous,now-.32) && t<=now
    function voice(f,to,amp,len,attack,delay=0,type='sine',pan=0){
      const t=ac.currentTime+delay,g=ac.createGain()
      const source=type==='wind'?ac.createBufferSource():ac.createOscillator()
      const pitch=type==='wind'?ac.createBiquadFilter():source
      if(type==='wind'){
        source.buffer=noise
        source.loop=true
        source.playbackRate.value=.532+Math.random()*.64
        pitch.type='bandpass'
        pitch.Q.value=.89
        source.connect(pitch)
      }else source.type=type
      pitch.frequency.setValueAtTime(f,t)
      pitch.frequency.exponentialRampToValueAtTime(to,t+len)
      pitch.connect(g)
      g.gain.setValueAtTime(.00001,t)
      g.gain.linearRampToValueAtTime(amp,t+attack)
      g.gain.exponentialRampToValueAtTime(.00001,t+len)
      if(pan && ac.createStereoPanner){
        const p=ac.createStereoPanner()
        p.pan.value=pan
        g.connect(p);p.connect(movieBus)
      }else g.connect(movieBus)
      source.start(t)
      source.stop(t+len+.05)
    }
    const swell=(from,to,g,len,attack,pan=0)=>voice(from,to,g,len,attack,0,'wind',pan)
    if(hit(.04)){
      swell(1510,407,.039,5.65,1.78,-.57)
      swell(470,210,.082,5.15,.63,.71)
    }
    if(hit(1.78)){
      voice(71,38,.292,2.91,.146)
      swell(192,66,.83,2.56,.122)
      for(let i=0;i<14;i++)voice(4400,1730,.024,.16,.007,i*.049,'wind',.63-i*.07)
    }
    for(let i=0;i<7;i++){
      if(hit(2.64+i*.338))swell(1704,439,.092-i*.009,.316,.042,.46-i*.117)
    }
    if(hit(4.57))swell(227,1484,.112,1.81,.59)
    for(const [t,power] of [[5.18,.53],[5.78,.42],[6.47,.83],[7.44,1],[8.39,.84],[9.71,.79],[10.91,.48],[12.39,.57],[15.73,.41],[19.32,.23],[22.08,.78]]){
      if(!hit(t))continue
      swell(143,38,1.46*power,2.98,.091)
      voice(82,30,.67*power,2.34,.026)
      voice(51,27,.43*power,3.3,.067)
      if(t<12)for(let i=0;i<11;i++){
        const d=.059*i+.023*Math.sin(i*3.41)
        const pan=Math.cos(t*5+i*4)
        voice(890+98*i,137+47*i,power*(.236-i*.017),.37,.009,d,'wind',pan)
        voice(3789,1218,.055*power,.182,.005,d+.024,'wind',-.74*pan)
      }
    }
    for(const t of [5.95,7.31,8.92,10.17,12.43,14.36,15.49,18.92,22.4]){
      if(hit(t)){
        swell(180,1054,.208,3.41,1.31,Math.sin(t))
        swell(440,133,.43,2.51,.37,Math.cos(t))
      }
    }
    // A long bending groan precedes the snap. The first crack travels
    // past the listener; another one answers from the opposite stand.
    if(hit(4.99)){
      for(let i=0;i<23;i++){
        const f=i/22,d=.78*f+.026*Math.sin(i*3.15)
        voice(2830-1840*f,351,.106,.32,.006,d,'wind',-.9+1.7*f)
        voice(358+87*f,73,.092,.13,.004,d+.012,'triangle',.79-1.4*f)
      }
    }
    for(const start of [5.92,7.12,8.71,12.84]){
      if(!hit(start))continue
      const side=start>8?-.46:.61
      swell(72,168,.68,3.16,.61,side)
      for(const [tone,gain] of [[49,.19],[99.4,.056],[146.3,.047],[203,.024]])
        voice(tone*.83,tone*1.15,gain,2.71,.517,.14,'triangle',side)
      for(let i=0;i<17;i++){
        const d=.568+i*.032+i*i*.0011
        voice(1560-i*43,153,.113,.44,.007,d,'wind',side-i*.031)
      }
    }
    if(hit(19.51)){
      for(let i=0;i<3;i++)voice(1174.66*(1+i*.5),1173*(1+i*.5),.032,1.91,.013,i*.315,'sine',.47-i*.37)
    }
    if(hit(23.66)){
      swell(2612,270,.169,3.7,.11)
      for(const ratio of [1,2.004,2.987,4.115])voice(587.33*ratio,586.6*ratio, .171/ratio,4.84/ratio,.013)
    }
    // At the cut we hear the long brass overtone decay into air under
    // the branches. The clock and the bus are shared with skip and pause.
    if(hit(25.8)){
      swell(640,163,.152,5.14,.64,-.49)
      swell(161,280,.11,4.72,.42,.52)
      for(const ratio of [1.,2.004,2.991,4.04])
        voice(293.66*ratio,293.09*ratio,.087/ratio,5.69/Math.sqrt(ratio),.031,.025,'sine',.19)
    }
    if(!settings.music)return
    const hz=n=>146.832*2**(n/12)
    function string(n,dur,vol,offset){
      const v=ac.createGain(), t=ac.currentTime+offset
      const low=ac.createBiquadFilter()
      low.type='lowpass'
      low.frequency.setValueAtTime(341,t)
      low.frequency.linearRampToValueAtTime(n<0?712:1684,t+dur*.45)
      low.frequency.linearRampToValueAtTime(480,t+dur)
      v.gain.setValueAtTime(.0001,t)
      v.gain.linearRampToValueAtTime(vol,t+dur*.36)
      v.gain.setTargetAtTime(.0001,t+dur*.59,dur*.133)
      low.connect(v);v.connect(movieBus)
      for(const d of [-7,.3,5]){
        const s=ac.createOscillator()
        s.type=d===.3?'sine':'triangle'
        s.frequency.value=hz(n)
        s.detune.setValueAtTime(d-3,t)
        s.detune.linearRampToValueAtTime(d+1,t+.87)
        s.detune.linearRampToValueAtTime(d-2,t+dur)
        s.connect(low);s.start(t);s.stop(t+dur*1.36)
      }
    }
    const chords=[
      [.08,4.24,.19,[0,7,14,17,26]], [2.71,3.16,.29,[-5,0,9,16,21]],
      [5.28,3.48,.52,[-12,-5,0,2,15]], [7.23,4.46,.8,[-15,-8,-3,4,12,16]],
      [9.82,4.27,.89,[-17,-10,-5,2,7,14]], [12.37,4.66,.98,[-19,-12,-7,0,9,16,21]],
      [15.22,4.1,.91,[-17,-10,-5,2,9,14,19]], [17.56,2.39,.54,[-15,-8,0,4,16]],
      [19.22,4.79,1.15,[-12,-5,0,7,14,16,21,26]],[21.81,2.98,.94,[-17,-10,-3,2,7,14,19]],
      [23.58,3.45,1.09,[-12,-5,0,4,7,14,19,24]],
      [25.65,4.93,.692,[-24,-12,-5,0,7,14,16,24]],
    ]
    for(const [t,len,amp,notes] of chords)if(hit(t))
      notes.forEach((n,i)=>string(n,len,(i<2?.057:.024)*amp,i*.039))
    for(const [t,n] of [[.41,26],[2.69,21],[9.83,16],[12.48,19],[16.33,21],[18.36,19],[19.47,26],[20.9,28],[22.64,31],[23.72,36],[25.19,31],[26.78,26],[28.39,24]]){
      if(hit(t)){
        const f=hz(n)
        voice(f,f*.999,.05,3.9,.021)
        voice(f*2.002,f*2,.015,1.74,.029,.114)
      }
    }
  }
  return { play, enable, music, spatial, air, score, cut }
}
