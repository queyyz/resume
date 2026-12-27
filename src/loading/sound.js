// เสียงหน้าโหลด สังเคราะห์ด้วยโค้ดนี้ทั้งหมด ไม่ได้ใช้ไฟล์เสียงของใคร ใช้เครื่องดนตรีชุดเดียวกับเพลงใน ../music.js
// อัดใหม่: โหลด music.js แล้วไฟล์นี้ในเบราว์เซอร์ เรียก await loadingBake() จะได้ WAV แล้วแปลงเป็น audio/loading.mp3
// เวลาตรงกับ katana3d.js: ดาบโผล่ .6 แทงทะลุ .92 กิ่งเริ่มงอก 1.16 ดอกบานเต็มราว 3.4 วิดีโอจบ 4.4
// วินาทีที่ 9 เป็นอีกเสียงหนึ่ง: ใบดาบฟันเปิดหน้าจอตอนโหลดเสร็จ
window.loadingScore = (ctx, out) => {
  const { koto, taiko, chime, send, hiss, rnd, hz } = sakuraMusic(ctx, out), HIT = .92, CUT = 9;
  const env = (t, pts) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, 0); pts.forEach(([at, v], i) => i ? g.gain.linearRampToValueAtTime(v, t + at) : g.gain.setValueAtTime(v, t + at)); return g; };
  const air = (t, len, type, q, sweep, pts, pan, space) => {
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = env(t, pts);
    n.buffer = hiss; n.loop = true; f.type = type; f.Q.value = q;
    sweep.forEach(([at, v], i) => i ? f.frequency.exponentialRampToValueAtTime(v, t + at) : f.frequency.setValueAtTime(v, t + at));
    n.connect(f).connect(g); send(g, pan, space); n.start(t, rnd()); n.stop(t + len);
  };
  const tone = (t, len, type, sweep, pts, pan, space) => {
    const o = ctx.createOscillator(), g = env(t, pts);
    o.type = type; sweep.forEach(([at, v], i) => i ? o.frequency.exponentialRampToValueAtTime(v, t + at) : o.frequency.setValueAtTime(v, t + at));
    o.connect(g); send(g, pan, space); o.start(t); o.stop(t + len);
  };
  // เนื้อเหล็ก: เสียงกังวานหลายความถี่ที่ไม่ลงตัวกัน สั่นตามใบดาบ
  const steel = (t, base, vol, len, wobble, pan) => [[1, .5], [1.51, .8], [2.32, 1], [3.17, .7], [4.43, .5], [5.92, .32], [7.6, .2]].forEach(([k, a], i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), w = ctx.createOscillator(), d = ctx.createGain(), life = len / (1 + i * .35);
    o.frequency.value = base * k; w.frequency.value = 7.3; d.gain.setValueAtTime(wobble, t); d.gain.linearRampToValueAtTime(0, t + life);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * a, t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + life);
    w.connect(d).connect(o.detune); o.connect(g); send(g, pan, .7); o.start(t); o.stop(t + life); w.start(t); w.stop(t + life);
  });

  // ความเงียบก่อนดาบมา: ลมเย็นกับเสียงต่ำที่ค่อยๆ ดันขึ้น
  air(0, 1, "bandpass", .8, [[0, 260], [.9, 900]], [[0, 0], [.35, .1], [.84, .2], [.9, 0]], 0, .5);
  tone(0, .95, "triangle", [[0, 49], [.9, 73.4]], [[0, 0], [.4, .13], [.86, .24], [.92, 0]], 0, .1);
  // ดาบพุ่งลงมา
  air(.56, .42, "bandpass", 1.6, [[0, 700], [.3, 5200], [.4, 1600]], [[0, 0], [.2, .16], [.33, .75], [.4, 0]], .15, .35);
  // แทงทะลุ: ตุ้มต่ำ เนื้อหินแตก เหล็กสั่น
  taiko(HIT, 1); taiko(HIT + .012, .5);
  tone(HIT, 1.7, "sine", [[0, 92], [.14, 44], [1.6, 34]], [[0, 0], [.006, .62], [.25, .3], [1.1, 0]], 0, .15);
  air(HIT, .5, "lowpass", .5, [[0, 5200], [.4, 260]], [[0, 0], [.003, .8], [.07, .34], [.48, 0]], 0, .45);
  steel(HIT + .004, 612, .13, 3, 38, .12);
  // หินกระเด็น รอยร้าวไล่ออกไป แล้วค่อยๆ ห่างลง
  for (let i = 0; i < 46; i++) { const u = rnd() ** 1.9, t = HIT + .03 + u * 1.5, v = (1 - u) ** 1.4; air(t, .06, "bandpass", 3, [[0, 700 + rnd() * 3400]], [[0, 0], [.002, .32 * v * (.4 + rnd())], [.02 + rnd() * .035, 0]], rnd() * 1.6 - .8, .4); }
  // กิ่งเลื้อย: เสียงไม้ลั่นเบาๆ
  for (let i = 0; i < 26; i++) { const t = 1.2 + rnd() * 1.7, f = 180 + rnd() * 320; tone(t, .06, "triangle", [[0, f], [.05, f * .6]], [[0, 0], [.003, .05 + rnd() * .05], [.05, 0]], rnd() * 1.4 - .7, .5); }
  air(1.1, 2.8, "bandpass", .7, [[0, 500], [1.2, 1500], [2.7, 700]], [[0, 0], [.7, .07], [1.6, .06], [2.7, 0]], -.2, .6);
  // ดอกบาน: โคโตะไล่ขึ้นตามกิ่ง โน้ตถี่ตามจำนวนดอก กระดิ่งแทนดอกที่เพิ่งบาน
  [62, 67, 69, 70, 74, 75, 79, 81, 82, 86].forEach((m, i) => koto(1.42 + i * .118 + (i ** 1.6) * .008, m, .62 + i * .03, (i % 2 ? 1 : -1) * (.15 + i * .045), false));
  [[1.95, 91], [2.2, 94], [2.42, 98], [2.68, 93], [2.95, 101], [3.3, 98]].forEach(([t, m], i) => chime(t, m, .045, i % 2 ? .65 : -.65));
  // บานเต็มต้น: คอร์ด Gm เปิดกว้าง ส่งเข้าเพลงของหน้าเว็บที่ขึ้นด้วยคอร์ดเดียวกัน
  taiko(3.02, .42); [43, 55, 62, 67, 74, 79].forEach((m, i) => koto(3.02 + i * .026, m, 1 - i * .07, i * .14 - .35, m === 79));
  [[43, .1], [55, .05], [62, .04], [67, .036], [70, .03]].forEach(([m, v], i) => { for (const c of i > 1 ? [-3, 0, 4] : [0]) tone(2.3, 5.4, i ? "triangle" : "sine", [[0, hz(m) * 2 ** (c / 1200)]], [[0, 0], [.8, v], [2.3, v * .8], [5.3, 0]], c / 6, .7); });
  chime(3.02, 74, .1, 0); chime(3.6, 86, .035, .4);

  // ฟันเปิดหน้าจอ
  air(CUT, .8, "bandpass", 1.3, [[0, 1300], [.2, 6800], [.7, 1500]], [[0, 0], [.13, .5], [.24, .3], [.75, 0]], 0, .5);
  steel(CUT + .1, 980, .035, 1.5, 14, 0); taiko(CUT + .14, .3);
};
window.loadingBake = async () => {
  const R = 44100, n = Math.round(R * 11.2), c = new OfflineAudioContext(2, n, R), bus = c.createGain(); bus.connect(c.destination);
  loadingScore(c, bus);
  const b = await c.startRendering(), ch = [b.getChannelData(0), b.getChannelData(1)], soft = x => Math.tanh(x * 1.15), out = new Int16Array(n * 2);
  let top = 0; for (const m of ch) for (const x of m) top = Math.max(top, Math.abs(soft(x)));
  // จางให้เงียบสนิทก่อนถึงเสียงฟัน และท้ายไฟล์
  const fade = t => t < 8.9 ? Math.min(1, Math.max(0, (8.6 - t) / 1.2)) : Math.min(1, (11.2 - t) / .5);
  for (let i = 0; i < n; i++) ch.forEach((m, k) => { out[i * 2 + k] = soft(m[i]) / top * .89 * fade(i / R) * 32767; });
  const head = new DataView(new ArrayBuffer(44)), text = (at, t) => [...t].forEach((k, i) => head.setUint8(at + i, k.charCodeAt(0)));
  text(0, "RIFF"); head.setUint32(4, 36 + n * 4, true); text(8, "WAVEfmt "); head.setUint32(16, 16, true); head.setUint16(20, 1, true); head.setUint16(22, 2, true); head.setUint32(24, R, true); head.setUint32(28, R * 4, true); head.setUint16(32, 4, true); head.setUint16(34, 16, true); text(36, "data"); head.setUint32(40, n * 4, true);
  return new Blob([head, out], { type: "audio/wav" });
};
