// เพลงบรรเลงแนวญี่ปุ่นแฟนตาซี แต่งขึ้นใหม่สำหรับหน้านี้ ไม่ได้ใช้ทำนองหรือไฟล์เสียงของใคร
// ทุกเสียงสังเคราะห์ด้วยโค้ดนี้: โคโตะ ขลุ่ยไม้ไผ่ เครื่องสาย กลองไทโกะ และกระดิ่ง
// หน้าเว็บเล่น audio/sakura.mp3 ที่อัดจากไฟล์นี้ แก้เพลงแล้วอัดใหม่:
//   โหลดไฟล์นี้ในเบราว์เซอร์ เรียก await sakuraBake() จะได้ไฟล์ WAV แล้วแปลงเป็น MP3
//   ต้นไฟล์และท้ายไฟล์มีเพลงซ้อนกัน 1 วินาที เพื่อให้วนได้ไม่สะดุด (จุดวนอยู่ใน main.js)
// โน้ตเขียนเป็นเลข MIDI: [จังหวะที่เริ่ม, โน้ต, ความยาว] หนึ่งห้องมี 4 จังหวะ ทั้งเพลง 24 ห้องแล้ววนต่อ
window.sakuraMusic = (ctx, out) => {
  // สุ่มแบบกำหนดเมล็ด อัดกี่ครั้งก็ได้เสียงห้องก้องเดียวกัน
  let seed = 7;
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const BEAT = 60 / 72, BAR = BEAT * 4;
  // คอร์ดของแต่ละห้อง: เสียงต่ำสุดเป็นเบส ที่เหลือเป็นเครื่องสายและโน้ตไล่ของโคโตะ
  const Gm = [43, 58, 62, 67], Eb = [39, 58, 63, 67], Ds = [38, 57, 62, 67], Cm = [36, 60, 63, 67], F = [41, 57, 60, 65], Bb = [46, 58, 62, 65], Dm = [38, 57, 62, 65];
  const CHORDS = [Gm, Gm, Eb, Ds, Gm, Eb, Cm, Ds, Eb, F, Gm, Bb, Eb, F, Dm, Gm, Cm, Gm, Eb, Bb, Cm, Dm, Eb, Ds];
  const KOTO = {
    0: [[0, 74, 1.5], [1.5, 75, 0.5], [2, 74, 2]], 1: [[0, 70, 1], [1, 69, 1], [2, 67, 2]], 2: [[0.5, 67, 0.5], [1, 70, 1], [2, 75, 1.5], [3.5, 74, 0.5]], 3: [[0, 69, 3]],
    4: [[0, 79, 1.5], [1.5, 75, 0.5], [2, 74, 1], [3, 70, 1]], 5: [[0, 75, 1], [1, 74, 0.5], [1.5, 70, 0.5], [2, 67, 2]], 6: [[0, 72, 1], [1, 74, 1], [2, 75, 1], [3, 79, 1]], 7: [[0, 74, 2], [2.5, 62, 0.2], [2.75, 63, 0.2], [3, 67, 0.2], [3.25, 69, 0.2], [3.5, 70, 0.2], [3.75, 74, 0.2]],
    16: [[0, 79, 1], [1, 75, 1]], 17: [[0, 74, 1], [1, 70, 1]], 18: [[0, 75, 1], [1, 79, 1]], 19: [[0, 77, 1.5], [1.5, 74, 0.5]],
    20: [[0, 72, 1], [1, 75, 1]], 21: [[0, 74, 1], [1, 69, 1]], 22: [[0, 70, 1], [1, 75, 0.5], [1.5, 74, 0.5], [2, 70, 2]], 23: [[0, 69, 2], [2.5, 74, 0.2], [2.75, 70, 0.2], [3, 69, 0.2], [3.25, 67, 0.2], [3.5, 63, 0.2], [3.75, 62, 0.2]]
  };
  const FLUTE = {
    8: [[0, 70, 1], [1, 75, 1], [2, 79, 2]], 9: [[0, 77, 1.5], [1.5, 79, 0.5], [2, 81, 2]], 10: [[0, 82, 2], [2, 81, 0.5], [2.5, 79, 1.5]], 11: [[0, 77, 1], [1, 74, 2.8]],
    12: [[0, 79, 1.5], [1.5, 77, 0.5], [2, 75, 1], [3, 74, 1]], 13: [[0, 72, 1], [1, 74, 0.5], [1.5, 77, 0.5], [2, 81, 2]], 14: [[0, 77, 1], [1, 74, 1], [2, 69, 1], [3, 72, 1]], 15: [[0, 74, 3.4]],
    16: [[2, 75, 1], [3, 74, 1]], 17: [[2, 67, 1.8]], 18: [[2, 82, 1], [3, 79, 1]], 19: [[2, 77, 1.8]], 20: [[2, 79, 1], [3, 75, 1]], 21: [[2, 77, 1.8]], 22: [[2, 79, 1.5], [3.5, 75, 0.5]], 23: [[0, 74, 2.4]]
  };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12), rate = ctx.sampleRate;

  // ห้องก้องกว้างแบบลานศาลเจ้า
  const dry = ctx.createGain(), wet = ctx.createGain(), room = ctx.createConvolver();
  wet.gain.value = 0.5;
  const echo = ctx.createBuffer(2, rate * 3, rate);
  for (let c = 0; c < 2; c++) {
    const d = echo.getChannelData(c);
    let soft = 0;
    for (let i = 0; i < d.length; i++) { const u = i / d.length; soft += (rnd() * 2 - 1 - soft) * (0.55 - 0.42 * u); d[i] = soft * Math.pow(1 - u, 3.2) * Math.min(1, i / 500); }
  }
  room.buffer = echo;
  dry.connect(out); wet.connect(room).connect(out);
  const send = (node, pan, space) => {
    const p = ctx.createStereoPanner(), s = ctx.createGain();
    p.pan.value = pan; s.gain.value = space;
    node.connect(p); p.connect(dry); p.connect(s).connect(wet);
  };
  const hiss = ctx.createBuffer(1, rate * 2, rate), noise = hiss.getChannelData(0);
  for (let i = 0; i < noise.length; i++) noise[i] = rnd() * 2 - 1;

  // สายโคโตะ (Karplus-Strong): เสียงดีดวนในสายแล้วค่อย ๆ นุ่มลง
  const strings = {};
  const string = m => strings[m] ??= (() => {
    const n = Math.round(rate / hz(m) - 0.5), len = Math.floor(rate * 3), b = ctx.createBuffer(1, len, rate), d = b.getChannelData(0), pick = Math.max(1, Math.round(n * 0.14)), raw = new Float32Array(n);
    let soft = 0, top = 0, mean = 0;
    for (let i = 0; i < n; i++) { soft += (rnd() * 2 - 1 - soft) * 0.6; raw[i] = soft; }
    for (let i = 0; i < n; i++) { d[i] = raw[i] - raw[(i + n - pick) % n]; mean += d[i] / n; }
    for (let i = 0; i < n; i++) d[i] -= mean;
    const keep = Math.pow(0.001, 1 / (hz(m) * 4.2));
    for (let i = n; i < len; i++) d[i] = keep * 0.5 * (d[i - n] + (i > n ? d[i - n - 1] : 0));
    for (let i = 0; i < len; i++) top = Math.max(top, Math.abs(d[i]));
    for (let i = 0; i < len; i++) d[i] *= Math.min(1, (len - i) / 4000) / top;
    return { b, tune: (hz(m) * (n + 0.5)) / rate };
  })();
  function koto(t, m, vol, pan, press) {
    const { b, tune } = string(m), s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = b;
    s.playbackRate.setValueAtTime(tune, t);
    // กดสายหลังดีด ให้เสียงโค้งขึ้นแล้วกลับ
    if (press) { s.playbackRate.setValueAtTime(tune, t + 0.3); s.playbackRate.linearRampToValueAtTime(tune * 1.022, t + 0.42); s.playbackRate.linearRampToValueAtTime(tune, t + 0.62); }
    g.gain.value = vol;
    s.connect(g); send(g, pan, 0.55);
    s.start(t); s.stop(t + 3);
  }
  function flute(t, m, len) {
    const g = ctx.createGain(), f = hz(m), end = t + len, bend = ctx.createOscillator(), depth = ctx.createGain(), air = ctx.createBufferSource(), band = ctx.createBiquadFilter(), blow = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.15, t + 0.09); g.gain.linearRampToValueAtTime(0.125, t + Math.max(0.12, len * 0.7)); g.gain.linearRampToValueAtTime(0, end + 0.16);
    bend.frequency.value = 5.1;
    depth.gain.setValueAtTime(0, t); depth.gain.setValueAtTime(0, t + 0.3); depth.gain.linearRampToValueAtTime(16, t + 1.1);
    bend.connect(depth);
    for (const [k, a] of [[1, 1], [2, 0.2], [3, 0.09]]) {
      const o = ctx.createOscillator(), v = ctx.createGain();
      o.frequency.value = f * k; v.gain.value = a;
      o.detune.setValueAtTime(-45, t); o.detune.linearRampToValueAtTime(0, t + 0.11);
      depth.connect(o.detune);
      o.connect(v).connect(g); o.start(t); o.stop(end + 0.2);
    }
    air.buffer = hiss; air.loop = true;
    band.type = "bandpass"; band.frequency.value = f * 2; band.Q.value = 2.5; blow.gain.value = 0.16;
    air.connect(band).connect(blow).connect(g);
    send(g, 0.18, 0.85);
    air.start(t, rnd()); air.stop(end + 0.2); bend.start(t); bend.stop(end + 0.2);
  }
  function pad(t, notes, vol) {
    const g = ctx.createGain(), low = ctx.createBiquadFilter(), end = t + BAR;
    low.type = "lowpass"; low.Q.value = 0.4;
    low.frequency.setValueAtTime(520, t); low.frequency.linearRampToValueAtTime(980, t + BAR * 0.5); low.frequency.linearRampToValueAtTime(520, end + 0.9);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.9); g.gain.setValueAtTime(vol, end - 0.2); g.gain.linearRampToValueAtTime(0, end + 0.9);
    for (const m of notes) for (const cents of [-7, 7]) {
      const o = ctx.createOscillator();
      o.type = "sawtooth"; o.frequency.value = hz(m); o.detune.value = cents;
      o.connect(low); o.start(t); o.stop(end + 1);
    }
    low.connect(g); send(g, -0.1, 0.6);
  }
  function bass(t, m) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.value = hz(m);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.11, t + 0.05); g.gain.linearRampToValueAtTime(0.055, t + BAR * 0.6); g.gain.linearRampToValueAtTime(0, t + BAR);
    o.connect(g); send(g, 0, 0.1);
    o.start(t); o.stop(t + BAR);
  }
  function taiko(t, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain(), skin = ctx.createBufferSource(), low = ctx.createBiquadFilter(), hit = ctx.createGain(), all = ctx.createGain();
    o.frequency.setValueAtTime(118, t); o.frequency.exponentialRampToValueAtTime(58, t + 0.16);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.004); g.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
    skin.buffer = hiss; low.type = "lowpass"; low.frequency.value = 750;
    hit.gain.setValueAtTime(0.5, t); hit.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    all.gain.value = vol;
    o.connect(g).connect(all); skin.connect(low).connect(hit).connect(all); send(all, 0, 0.45);
    o.start(t); o.stop(t + 0.9); skin.start(t, rnd()); skin.stop(t + 0.1);
  }
  function chime(t, m, vol, pan) {
    for (const [k, a, len] of [[1, 1, 3.4], [2.76, 0.35, 1.7], [5.4, 0.14, 0.7]]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = hz(m) * k;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * a, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); send(g, pan, 0.8); o.start(t); o.stop(t + len);
    }
  }

  // วางโน้ตทั้งห้องที่ n ลงบนเวลา t
  function bar(n, t) {
    n %= CHORDS.length;
    const chord = CHORDS[n], [root, ...upper] = chord, part = n >> 3, at = b => t + b * BEAT;
    const human = () => rnd() * 0.012;
    pad(t, upper, part === 1 ? 0.042 : 0.032);
    bass(t, root);
    for (const [b, m, len] of KOTO[n] || []) koto(at(b) + human(), m, len < 0.3 ? 0.38 : 0.62, -0.22, len >= 2);
    for (const [b, m, len] of FLUTE[n] || []) flute(at(b), m, len * BEAT);
    // โคโตะไล่คอร์ด ท่อนกลางถี่ขึ้นและสูงขึ้น
    const run = part === 0 ? [[0, 0], [1, 1], [2, 2], [3, 1]] : [[0, 0], [0.5, 1], [1, 2], [1.5, 0], [2, 1], [2.5, 2], [3, 0], [3.5, 1]];
    for (const [b, i] of run) koto(at(b) + human(), upper[i] + (part === 1 && b % 2 === 1.5 ? 12 : 0), part === 0 ? 0.21 : 0.22, 0.38);
    if (part === 0) { if (n % 4 === 0) taiko(t, 0.26); } else {
      taiko(t, 0.38); taiko(at(2.5), 0.17); taiko(at(3), 0.27);
      if (n % 4 === 3) for (const [b, v] of [[3.25, 0.16], [3.5, 0.22], [3.75, 0.28]]) taiko(at(b), v);
    }
    if (n % 2 === 0) chime(at(n % 4 ? 3 : 0), upper[2] + 24, 0.035, n % 4 ? 0.6 : -0.6);
  }
  return { bar, BAR, BARS: CHORDS.length, koto, taiko, chime, send, hiss, rnd, hz };
};

// อัดทั้งเพลงทีละ 4 ห้อง หางเสียงท้ายเพลงวนไปทับต้นเพลง
window.sakuraBake = async () => {
  const R = 44100, BAR = (60 / 72) * 4, total = Math.round(BAR * 24 * R), mix = [new Float32Array(total), new Float32Array(total)];
  await Promise.all([0, 4, 8, 12, 16, 20].map(async from => {
    const c = new OfflineAudioContext(2, Math.ceil((BAR * 4 + 6) * R), R), song = sakuraMusic(c, c.destination), start = Math.round(from * BAR * R);
    for (let i = 0; i < 4; i++) song.bar(from + i, i * BAR);
    const b = await c.startRendering();
    mix.forEach((m, ch) => b.getChannelData(ch).forEach((x, i) => { m[(start + i) % total] += x; }));
  }));
  let top = 0;
  for (const m of mix) for (const x of m) top = Math.max(top, Math.abs(x));
  const extra = R, n = total + extra, wav = new DataView(new ArrayBuffer(44 + n * 4)), text = (at, t) => [...t].forEach((k, i) => wav.setUint8(at + i, k.charCodeAt(0)));
  text(0, "RIFF"); wav.setUint32(4, 36 + n * 4, true); text(8, "WAVEfmt "); wav.setUint32(16, 16, true); wav.setUint16(20, 1, true); wav.setUint16(22, 2, true); wav.setUint32(24, R, true); wav.setUint32(28, R * 4, true); wav.setUint16(32, 4, true); wav.setUint16(34, 16, true); text(36, "data"); wav.setUint32(40, n * 4, true);
  // บีบยอดเสียงนุ่ม ๆ ให้เบาดังใกล้กันขึ้น
  for (let i = 0; i < n; i++) mix.forEach((m, ch) => wav.setInt16(44 + i * 4 + ch * 2, (Math.tanh((m[i % total] / top) * 1.5) / Math.tanh(1.5)) * 0.84 * 32767, true));
  return new Blob([wav], { type: "audio/wav" });
};
