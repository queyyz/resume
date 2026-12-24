// ฉากทางเดินศาลเจ้าซากุระกลางคืน (three.js) กล้องเดินไปตามการเลื่อนหน้า
// แก้ไฟล์นี้แล้วสร้าง sakura3d.js ใหม่ ในโฟลเดอร์ resume:
//   npm i --no-save three@0.188.0 esbuild
//   npx esbuild src/sakura3d.js --bundle --minify --format=iife --outfile=sakura3d.js
import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, Fog, Group, HalfFloatType, HemisphereLight,
  InstancedMesh, Mesh, MeshBasicMaterial, MeshLambertMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera, PlaneGeometry, PointLight, Points, PointsMaterial, RepeatWrapping, Scene, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget
} from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

const stage = window.sakuraStage;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const small = matchMedia("(max-width: 900px)");

// สุ่มแบบกำหนดเมล็ด ต้นไม้จึงหน้าตาเหมือนเดิมทุกครั้ง
let seed = 11;
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const span = (a, b) => a + (b - a) * rnd();
const bell = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;

// กิ่งทรงท่อที่เรียวลงปลาย
function limb(curve, r0, r1, out) {
  const rings = 10, sides = 8, frames = curve.computeFrenetFrames(rings), base = out.pos.length / 3;
  for (let i = 0; i <= rings; i++) {
    const u = i / rings, p = curve.getPointAt(u), r = r0 + (r1 - r0) * Math.pow(u, 0.8);
    for (let j = 0; j < sides; j++) {
      const a = (j / sides) * Math.PI * 2, n = frames.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[i], Math.sin(a));
      out.pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r);
      out.nor.push(n.x, n.y, n.z);
      if (i < rings) {
        const k = base + i * sides, q = (j + 1) % sides;
        out.idx.push(k + j, k + q, k + j + sides, k + q, k + q + sides, k + j + sides);
      }
    }
  }
}

// ลูกกลมปิดรอยต่อระหว่างกิ่ง
function knot(c, r, out) {
  const g = new SphereGeometry(r, 12, 8), base = out.pos.length / 3, p = g.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) out.pos.push(p[i] + c.x, p[i + 1] + c.y, p[i + 2] + c.z);
  out.nor.push(...g.attributes.normal.array);
  for (const i of g.index.array) out.idx.push(base + i);
}

function grow(from, dir, len, r, depth, out, clumps) {
  knot(from, r * 1.03, out);
  const end = from.clone().addScaledVector(dir, len);
  const mid = from.clone().lerp(end, 0.5).add(new Vector3(span(-1, 1), span(-0.3, 0.6), span(-1, 1)).multiplyScalar(len * 0.16));
  const curve = new CatmullRomCurve3([from, mid, end]);
  limb(curve, r, r * 0.55, out);
  if (depth <= 1) clumps.push([curve.getPointAt(0.6), 0.5]);
  if (depth === 0) { clumps.push([end, 0.62]); return; }
  const n = depth > 2 ? 4 : 3, turn = rnd() * 6.28;
  for (let i = 0; i < n; i++) {
    const a = turn + (i / n) * 6.28 + span(-0.35, 0.35), lean = span(0.65, 1.05);
    const side = new Vector3(Math.cos(a), 0, Math.sin(a));
    const next = dir.clone().multiplyScalar(Math.cos(lean)).addScaledVector(side, Math.sin(lean));
    next.y = Math.max(next.y, 0.08); next.normalize();
    grow(curve.getPointAt(i ? span(0.72, 1) : 1), next, len * span(0.66, 0.84), r * 0.56, depth - 1, out, clumps);
  }
}

// กลีบเดียว ปลายมีรอยหยักแบบซากุระ
const PETAL = [[0, 0], [0.3, 0.34], [0.36, 0.72], [0.16, 1], [0, 0.86], [-0.16, 1], [-0.36, 0.72], [-0.3, 0.34]];
const KITE = [[0, 0], [0.34, 0.6], [0, 0.95], [-0.34, 0.6]]; // กลีบแบบหยาบ สำหรับต้นที่อยู่ไกล
function flower(petals, size, shape = PETAL) {
  const pos = [], idx = [];
  for (let p = 0; p < petals; p++) {
    const a = (p / petals) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), b = pos.length / 3;
    for (const [x, y] of shape) pos.push((x * c - y * s) * size, (x * s + y * c) * size, y * y * size * 0.35);
    for (let i = 1; i < shape.length - 1; i++) idx.push(b, b + i, b + i + 1);
  }
  return geometry(pos, idx);
}
function geometry(pos, idx, nor) {
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  if (nor) g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3));
  g.setIndex(idx);
  return g;
}

function paint(w, h, fn) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  fn(c.getContext("2d"), w, h);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function start() {
  const few = small.matches;
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  const canvas = renderer.domElement, scene = new Scene(), camera = new PerspectiveCamera(45, 1, 0.1, 220);
  const o = new Object3D(), tint = new Color(), FOG = 0x35102a;
  scene.fog = new Fog(FOG, 16, 80);
  scene.background = paint(4, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#07030a"); g.addColorStop(0.3, "#1a0716"); g.addColorStop(0.56, "#4a1636"); g.addColorStop(0.7, "#35102a"); g.addColorStop(1, "#35102a");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  scene.add(new HemisphereLight(0xffc4dc, 0x32101f, 1.5));
  const key = new DirectionalLight(0xffd9e8, 2.2);
  key.position.set(4, 9, 8);
  scene.add(key);
  const mat = (color, more) => new MeshLambertMaterial({ color, ...more });
  const add = (parent, geo, material, x, y, z) => { const m = new Mesh(geo, material); m.position.set(x, y, z); parent.add(m); return m; };
  const glow = paint(128, 128, (c, w) => {
    const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,.42)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(0, 0, w, w);
  });
  const halo = (color, size, opacity) => { const s = new Sprite(new SpriteMaterial({ map: glow, color, opacity, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false })); s.scale.setScalar(size); return s; };

  // พระจันทร์และภูเขา เคลื่อนตามกล้องจึงดูไกลเสมอ
  const far = new Group(), moon = new Group();
  scene.add(far);
  far.add(moon);
  moon.position.set(3, 21, -110);
  moon.add(halo(0xff5f98, 74, 0.75));
  add(moon, new CircleGeometry(13, 64), new MeshBasicMaterial({ fog: false, map: paint(512, 512, (c, w) => {
    c.fillStyle = "#ffc3d8"; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 90; i++) {
      const x = rnd() * w, y = rnd() * w, r = span(12, 90), g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(214,92,140,${span(0.08, 0.3)})`); g.addColorStop(1, "rgba(214,92,140,0)");
      c.fillStyle = g; c.fillRect(0, 0, w, w);
    }
  }) }), 0, 0, 1);
  [[-118, 17, 0x35102a, 3], [-100, 10, 0x270a1e, 9]].forEach(([z, high, color, k]) => {
    const pos = [], idx = [], n = 80;
    for (let i = 0; i <= n; i++) {
      const x = -150 + (300 * i) / n, y = 3 + high * (0.45 + 0.3 * Math.sin(i * 0.21 + k) + 0.18 * Math.sin(i * 0.53 + k * 2) + 0.07 * rnd());
      pos.push(x, -12, z, x, y, z);
      if (i < n) { const b = i * 2; idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
    }
    far.add(new Mesh(geometry(pos, idx), new MeshBasicMaterial({ color, fog: false, side: DoubleSide })));
  });

  // ดาว
  const starPos = [];
  for (let i = 0; i < 260; i++) starPos.push(span(-120, 120), span(14, 90), -119);
  const starGeo = new BufferGeometry();
  starGeo.setAttribute("position", new BufferAttribute(new Float32Array(starPos), 3));
  far.add(new Points(starGeo, new PointsMaterial({ map: glow, color: 0xffd6e6, size: 1.1, transparent: true, opacity: 0.75, depthWrite: false, fog: false })));

  // เนินหญ้าสองข้างทางตรงหน้าแรก บังฐานของตัวอักษรใหญ่
  const hill = (x, z) => {
    const e = Math.min(1, Math.max(0, (Math.abs(x) - 1.8) / 2.4));
    return e * e * (3 - 2 * e) * Math.exp(-Math.pow((z - 7) / 2.3, 2)) * (x < 0 ? 1.6 : 1) * (0.82 + 0.18 * Math.sin(x * 1.1 + 1));
  };
  // พื้น ทางเดินหิน และกลีบที่ร่วงแล้ว
  const floor = add(scene, new PlaneGeometry(260, 200), mat(0x1d1219), 0, 0, -60);
  floor.rotation.x = -Math.PI / 2;
  const SLABS = 78, slabs = new InstancedMesh(new BoxGeometry(1, 0.12, 0.78), mat(0xffffff), SLABS * 2);
  for (let i = 0; i < SLABS * 2; i++) {
    const row = i >> 1, left = i % 2, cut = Math.sin(row * 2.4) * 0.3;
    const a = left ? -1.7 : cut + 0.03, b = left ? cut - 0.03 : 1.7;
    o.position.set((a + b) / 2, 0.03 + span(-0.015, 0.02), 13 - row * 0.85);
    o.rotation.set(0, span(-0.012, 0.012), 0);
    o.scale.set(b - a, 1, 1);
    o.updateMatrix();
    slabs.setMatrixAt(i, o.matrix);
    slabs.setColorAt(i, tint.setHex(0x6d5364).multiplyScalar(span(0.75, 1.1)));
  }
  scene.add(slabs);
  const one = flower(1, 0.13), petalMat = new MeshBasicMaterial({ side: DoubleSide }), LITTER = few ? 700 : 1700, litter = new InstancedMesh(one, petalMat, LITTER);
  const dark = new Color(0xb23c74), mid = new Color(0xf58fba), pale = new Color(0xffe3ee);
  for (let i = 0; i < LITTER; i++) {
    const x = bell() * 9;
    o.position.set(x, Math.abs(x) < 1.75 ? 0.12 : 0.03, span(-58, 12));
    o.rotation.set(-Math.PI / 2 + span(-0.25, 0.25), 0, rnd() * 6.28);
    o.scale.setScalar(span(0.5, 1));
    o.updateMatrix();
    litter.setMatrixAt(i, o.matrix);
    litter.setColorAt(i, tint.copy(mid).lerp(rnd() < 0.55 ? dark : pale, rnd() * 0.8));
  }
  scene.add(litter);
  const mound = new PlaneGeometry(36, 12, 90, 40), mp = mound.attributes.position;
  mound.rotateX(-Math.PI / 2);
  for (let i = 0; i < mp.count; i++) mp.setY(i, hill(mp.getX(i), mp.getZ(i) + 7) - 0.03);
  mound.computeVertexNormals();
  add(scene, mound, mat(0x232a1c), 0, 0, 7);
  // ใบหญ้าโคนเข้มปลายสว่าง
  const bladeGeo = geometry([-0.026, 0, 0, 0.026, 0, 0, -0.016, 0.55, 0.03, 0.016, 0.55, 0.03, 0.05, 1, 0.14], [0, 1, 2, 1, 3, 2, 2, 3, 4]);
  bladeGeo.setAttribute("color", new BufferAttribute(new Float32Array([0.22, 0.22, 0.22, 0.22, 0.22, 0.22, 0.7, 0.7, 0.7, 0.7, 0.7, 0.7, 1.25, 1.25, 1.1]), 3));
  const bladeMat = new MeshBasicMaterial({ side: DoubleSide, vertexColors: true }), moss = new Color(0x3d4a2c), straw = new Color(0x93a063), blush = new Color(0xb06f86);
  const HILL = few ? 5000 : 15000, turf = new InstancedMesh(bladeGeo, bladeMat, HILL);
  for (let i = 0; i < HILL; i++) {
    const side = rnd() < 0.5 ? -1 : 1, x = side * (1.95 + Math.pow(rnd(), 1.25) * 11), z = span(3.4, 10.6);
    o.position.set(x, hill(x, z) - 0.04, z);
    o.rotation.set(span(-0.3, 0.3), rnd() * 6.28, span(-0.4, 0.4));
    o.scale.set(0.8, span(0.16, 0.5), 1);
    o.updateMatrix();
    turf.setMatrixAt(i, o.matrix);
    turf.setColorAt(i, tint.copy(moss).lerp(rnd() < 0.86 ? straw : blush, rnd() * 0.7));
  }
  scene.add(turf);
  const BLADES = few ? 1500 : 4200, grass = new InstancedMesh(bladeGeo, bladeMat, BLADES);
  for (let i = 0; i < BLADES; i++) {
    const side = rnd() < 0.5 ? -1 : 1;
    o.position.set(side * (1.85 + Math.pow(rnd(), 1.7) * 11), 0, span(-54, 12.5));
    o.rotation.set(span(-0.25, 0.25), rnd() * 6.28, span(-0.3, 0.3));
    o.scale.set(1, span(0.22, 0.75), 1);
    o.updateMatrix();
    grass.setMatrixAt(i, o.matrix);
    grass.setColorAt(i, tint.copy(moss).lerp(rnd() < 0.7 ? straw : blush, rnd() * 0.5));
  }
  scene.add(grass);

  // เสาโทริอิ
  const red = mat(0xc92f4e), ink = mat(0x2a0f1c), gold = mat(0xe8b06a);
  const beam = (w, h, d, bend) => {
    const g = new BoxGeometry(w, h, d, 20, 1, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (w / 2); p.setY(i, p.getY(i) + u * u * bend); if (p.getY(i) > 0) p.setX(i, p.getX(i) * 1.03); }
    g.computeVertexNormals();
    return g;
  };
  const post = new CylinderGeometry(0.2, 0.25, 4.2, 14), foot = new CylinderGeometry(0.29, 0.33, 0.5, 14), nuki = new BoxGeometry(5.6, 0.3, 0.24), shimaki = beam(6.5, 0.26, 0.42, 0.24), kasagi = beam(7, 0.24, 0.6, 0.3), plaque = new BoxGeometry(0.55, 0.72, 0.14), face = new BoxGeometry(0.4, 0.56, 0.16);
  const torii = (z, s) => {
    const g = new Group();
    for (const x of [-2.25, 2.25]) { add(g, post, red, x, 2.1, 0).rotation.z = x > 0 ? 0.035 : -0.035; add(g, foot, ink, x * 1.03, 0.25, 0); }
    add(g, nuki, red, 0, 3.35, 0);
    add(g, shimaki, red, 0, 4.28, 0);
    add(g, kasagi, ink, 0, 4.52, 0);
    add(g, plaque, ink, 0, 3.82, 0.06);
    add(g, face, gold, 0, 3.82, 0.07);
    g.position.z = z;
    g.scale.setScalar(s);
    scene.add(g);
  };
  torii(0, 1.16);
  for (let i = 0; i < 6; i++) torii(-9 - i * 6.6, 1.06);

  // โคมหิน หนึ่งคู่ต่อหนึ่งบท ติดเมื่ออ่านถึง
  const stone = mat(0x8a6480), rock = stone, lamps = [], PAIRS = 8;
  const lantern = (fire, stone = rock) => {
    const g = new Group();
    add(g, new CylinderGeometry(0.34, 0.42, 0.22, 6), stone, 0, 0.11, 0);
    add(g, new CylinderGeometry(0.13, 0.17, 0.85, 8), stone, 0, 0.62, 0);
    add(g, new CylinderGeometry(0.36, 0.22, 0.16, 6), stone, 0, 1.1, 0);
    add(g, new BoxGeometry(0.36, 0.36, 0.36), fire, 0, 1.36, 0);
    for (const x of [-0.19, 0.19]) for (const z of [-0.19, 0.19]) add(g, new BoxGeometry(0.05, 0.38, 0.05), stone, x, 1.36, z);
    add(g, new CylinderGeometry(0.1, 0.52, 0.28, 6), stone, 0, 1.68, 0);
    add(g, new SphereGeometry(0.1, 10, 8), stone, 0, 1.87, 0);
    return g;
  };
  for (let i = 0; i < PAIRS; i++) {
    const fire = new MeshBasicMaterial({ color: 0x3a1626 }), lights = [];
    for (const x of [-2.75, 2.75]) {
      const g = lantern(fire);
      const h = halo(0xff9a52, 4.4, 0);
      h.position.y = 1.4;
      g.add(h);
      lights.push(h.material);
      g.position.set(x, hill(x, 4.6 - i * 6.3), 4.6 - i * 6.3);
      scene.add(g);
    }
    lamps.push({ fire, lights, on: 0, goal: i ? 0 : 1 }); // คู่แรกติดตั้งแต่เปิดหน้า
  }

  // ศาลเจ้าปลายทาง
  const shrine = new Group(), wall = mat(0x5a1f33), tiles = paint(64, 8, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "#2c1230"); g.addColorStop(0.45, "#8d5a86"); g.addColorStop(1, "#2c1230");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }), roofMat = mat(0xffffff, { side: DoubleSide, map: tiles }), paper = new MeshBasicMaterial({ color: 0xffb765, fog: false });
  const roof = (w, d, h, y) => {
    const g = new PlaneGeometry(2, 2, 28, 28), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getY(i), e = Math.max(Math.abs(x), Math.abs(z));
      uv.setXY(i, Math.abs(x) > Math.abs(z) ? z * d * 1.8 : x * w * 1.8, e);
      p.setXYZ(i, x * w, h * Math.pow(1 - e, 1.55) + 0.55 * Math.pow(Math.abs(x * z), 3), -z * d);
    }
    g.computeVertexNormals();
    add(shrine, g, roofMat, 0, y, 0);
    for (const s of [-1, 1]) { add(shrine, new BoxGeometry(w * 1.5, 0.12, 0.12), red, 0, y - 0.06, s * d * 0.93); add(shrine, new BoxGeometry(0.12, 0.12, d * 1.5), red, s * w * 0.93, y - 0.06, 0); }
  };
  add(shrine, new BoxGeometry(17, 0.9, 11), stone, 0, 0.45, 0);
  for (let i = 0; i < 5; i++) add(shrine, new BoxGeometry(5, 0.18, 0.5), stone, 0, 0.81 - i * 0.18, 5.7 + i * 0.45);
  const storey = (w, d, h, y, n) => {
    add(shrine, new BoxGeometry(w, h, d), wall, 0, y + h / 2, 0);
    for (let i = 0; i <= n; i++) add(shrine, new CylinderGeometry(0.17, 0.17, h, 10), red, -w / 2 + (w * i) / n, y + h / 2, d / 2 + 0.25);
    for (let i = 0; i < n; i++) {
      const cx = -w / 2 + (w * (i + 0.5)) / n, cw = w / n - 0.7;
      add(shrine, new BoxGeometry(cw, h * 0.62, 0.06), paper, cx, y + h * 0.46, d / 2 + 0.06);
      for (const k of [-0.25, 0, 0.25]) add(shrine, new BoxGeometry(0.06, h * 0.62, 0.05), wall, cx + cw * k, y + h * 0.46, d / 2 + 0.12);
      add(shrine, new BoxGeometry(cw, 0.06, 0.05), wall, cx, y + h * 0.5, d / 2 + 0.12);
    }
  };
  storey(11, 6.4, 3, 0.9, 5);
  roof(8.4, 5.8, 2.5, 3.95);
  storey(6.6, 3.8, 1.7, 5.2, 3);
  roof(5.6, 3.9, 2.6, 6.95);
  add(shrine, new CylinderGeometry(0.1, 0.24, 0.5, 10), gold, 0, 9.65, 0);
  add(shrine, new SphereGeometry(0.24, 14, 10), gold, 0, 10, 0);
  tiles.wrapS = tiles.wrapT = RepeatWrapping;
  const hearth = halo(0xff8a4a, 17, 0.4);
  hearth.position.set(0, 3, 5);
  shrine.add(hearth);
  shrine.position.z = -63;
  scene.add(shrine);

  // ต้นซากุระ ใช้รูปทรงร่วมกันทั้งสวน
  const wood = { pos: [], nor: [], idx: [] }, clumps = [];
  const trunk = new CatmullRomCurve3([new Vector3(0, -0.3, 0), new Vector3(0.22, 0.7, 0.05), new Vector3(-0.08, 1.5, 0), new Vector3(0.12, 2.1, 0)]);
  limb(trunk, 0.42, 0.25, wood);
  knot(trunk.getPointAt(1), 0.25, wood);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.57 + 0.5, dir = new Vector3(Math.cos(a) * 0.95, span(0.55, 0.95), Math.sin(a) * 0.95).normalize();
    grow(trunk.getPointAt(span(0.86, 1)), dir, span(1.15, 1.4), 0.19, 2, wood, clumps);
  }
  grow(trunk.getPointAt(1), new Vector3(0.08, 1, 0).normalize(), 1.1, 0.2, 2, wood, clumps);
  const woodGeo = geometry(wood.pos, wood.idx, wood.nor), woodMat = mat(0x6b3a4b), bloomMat = new MeshBasicMaterial({ side: DoubleSide }), light = new Vector3(0.35, 0.8, 0.5).normalize(), off = new Vector3();
  const bloom = (geo, each, size, clumps) => {
    const m = new InstancedMesh(geo, bloomMat, clumps.length * each);
    let n = 0;
    for (let i = 0; i < each; i++) for (const [c, r] of clumps) {
      off.set(bell(), bell() * 0.72, bell()).multiplyScalar(r * 1.25);
      o.position.copy(c).add(off);
      o.rotation.set(rnd() * 6.28, rnd() * 6.28, rnd() * 6.28);
      o.scale.setScalar(span(0.75, 1.35) * size);
      o.updateMatrix();
      m.setMatrixAt(n, o.matrix);
      const lit = 0.46 + (off.dot(light) / r) * 0.62 + (c.y - 3) * 0.1 + span(-0.12, 0.12);
      lit < 0.5 ? tint.copy(dark).lerp(mid, Math.max(0, lit * 2)) : tint.copy(mid).lerp(pale, Math.min(1, lit * 2 - 1));
      m.setColorAt(n++, tint);
    }
    return m;
  };
  const near = bloom(flower(5, 0.075), few ? 26 : 60, 1, clumps), rough = bloom(flower(5, 0.09, KITE), few ? 20 : 44, 1, clumps);
  const trees = [];
  [[-6.6, -2.5, 1.55, 0.4], [7.2, -4, 1.7, 2.4], [-6.4, -13, 1.4, 1.2], [6.6, -17, 1.45, 3.6], [-7, -24, 1.5, 5], [6.5, -29, 1.4, 0.9], [-6.5, -36, 1.45, 2.8], [7, -41, 1.5, 4.4], [-9.5, -51, 1.7, 0.2], [9.8, -53, 1.75, 3.1], [-15, -9, 1.7, 2], [15.5, -12, 1.8, 5.2]].forEach(([x, z, s, r], i) => {
    const g = new Group(), from = i < 2 ? near : rough, b = new InstancedMesh(from.geometry, bloomMat, from.count);
    b.instanceMatrix = from.instanceMatrix;
    b.instanceColor = from.instanceColor;
    g.add(new Mesh(woodGeo, woodMat), b);
    g.position.set(x, 0, z);
    g.rotation.y = r;
    g.scale.setScalar(s);
    scene.add(g);
    trees.push(g);
  });

  // ประกายไฟจากโคม หมอก และโคมลอยตอนจุดโคมครบ
  const SPARKS = few ? 40 : 90, sparkPos = new Float32Array(SPARKS * 3), sparks = [], sparkGeo = new BufferGeometry();
  for (let i = 0; i < SPARKS; i++) sparks.push({ home: i % PAIRS, x: 0, y: -9, z: 0, life: span(0, 4), t: span(0, 9) });
  sparkGeo.setAttribute("position", new BufferAttribute(sparkPos, 3));
  const sparkle = new Points(sparkGeo, new PointsMaterial({ map: glow, color: 0xffb060, size: 0.16, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }));
  sparkle.frustumCulled = false;
  scene.add(sparkle);
  const mist = [];
  for (let i = 0; i < (few ? 5 : 11); i++) {
    const m = new Sprite(new SpriteMaterial({ map: glow, color: 0xd987b0, opacity: 0.1, transparent: true, depthWrite: false }));
    m.position.set(span(-8, 8), span(0.4, 1.6), -2 - i * 5.4);
    m.scale.set(span(16, 26), span(2.6, 4.5), 1);
    scene.add(m);
    mist.push({ m, x: m.position.x, k: span(0.05, 0.13) });
  }
  const paperMap = paint(96, 128, (c, w, h) => {
    const g = c.createRadialGradient(48, 92, 4, 48, 70, 62);
    g.addColorStop(0, "#fff1c4"); g.addColorStop(0.4, "#ffb257"); g.addColorStop(1, "#c8452f");
    c.fillStyle = g;
    c.beginPath(); c.moveTo(24, 116); c.quadraticCurveTo(-2, 40, 26, 14); c.quadraticCurveTo(48, 2, 70, 14); c.quadraticCurveTo(98, 40, 72, 116); c.closePath(); c.fill();
    c.fillStyle = "#5a1c22"; c.fillRect(25, 113, 46, 5);
  });
  const wishes = [];
  for (let i = 0; i < (few ? 14 : 34); i++) {
    const m = new Sprite(new SpriteMaterial({ map: paperMap, opacity: 0, transparent: true, depthWrite: false, fog: false })), size = span(0.5, 1.15);
    m.scale.set(size * 0.75, size, 1);
    m.visible = false;
    scene.add(m);
    wishes.push({ m, x: span(-15, 15), z: span(-58, -46), y: span(-3, 13), v: span(0.35, 0.8), t: span(0, 9) });
  }

  // ภาพฉากหน้าที่วางซ้อนบนเนื้อหา: กิ่งซากุระกับโคมหิน และพุ่มไม้ ปั้นละเอียดแล้วถ่ายเป็นภาพครั้งเดียว
  const cutouts = () => {
    const set = new Scene(), eye = new PerspectiveCamera(28, 1, 0.1, 60), out = {}, K = few ? 0.55 : 1;
    const real = (color, rough, more) => new MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...more });
    const sun = new DirectionalLight(0xffe4ee, 2.6), rim = new DirectionalLight(0x9fb4ff, 2.8), ember = new PointLight(0xff8f45, 13, 5);
    sun.position.set(3, 6, 8); rim.position.set(5, 6, -5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.radius = 3; sun.shadow.bias = -0.002; sun.shadow.normalBias = 0.02;
    Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
    set.add(new HemisphereLight(0xc9c2ff, 0x3a1626, 1.1), sun, rim, ember);
    const shoot = (name, cw, ch, things) => {
      set.add(...things);
      eye.aspect = cw / ch;
      eye.position.set(0, 0, 10);
      eye.updateProjectionMatrix();
      for (const t of things) t.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; });
      renderer.setPixelRatio(1);
      renderer.setSize(cw * K, ch * K, false);
      renderer.setClearColor(0, 0);
      renderer.render(set, eye);
      const c = document.createElement("canvas");
      c.width = cw * K; c.height = ch * K;
      c.getContext("2d").drawImage(renderer.domElement, 0, 0);
      out[name] = c.toDataURL("image/webp", 0.9);
      set.remove(...things);
    };
    // เปลือกซากุระมีริ้วแนวขวาง
    const speck = (w, h, base, marks) => paint(w, h, c => { c.fillStyle = base; c.fillRect(0, 0, w, h); marks(c, w, h); });
    const bark = speck(256, 512, "#6b4a50", (c, w, h) => {
      for (let i = 0; i < 520; i++) { c.fillStyle = rnd() < 0.62 ? `rgba(26,12,18,${span(0.15, 0.6)})` : `rgba(205,160,160,${span(0.1, 0.45)})`; c.fillRect(rnd() * w, rnd() * h, span(10, 90), span(1, 5)); }
      for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(15,6,10,${span(0.2, 0.5)})`; c.fillRect(rnd() * w, rnd() * h, span(1, 4), span(12, 70)); }
    });
    bark.wrapS = bark.wrapT = RepeatWrapping;
    const barkMat = real(0xffffff, 0.55, { map: bark, bumpMap: bark, bumpScale: 5 });
    const bough = (curve, r0, r1) => {
      const N = 70, M = 14, pos = [], uv = [], idx = [], fr = curve.computeFrenetFrames(N), k = rnd() * 9, len = curve.getLength();
      for (let i = 0; i <= N; i++) {
        const u = i / N, p = curve.getPointAt(u), base = r0 + (r1 - r0) * Math.pow(u, 0.75);
        for (let j = 0; j <= M; j++) {
          const a = (j / M) * Math.PI * 2, rr = base * (1 + 0.13 * Math.sin(a * 3 + u * 14 + k) + 0.09 * Math.sin(u * len * 11 + k * 2 + Math.cos(a)));
          pos.push(p.x + (fr.normals[i].x * Math.cos(a) + fr.binormals[i].x * Math.sin(a)) * rr, p.y + (fr.normals[i].y * Math.cos(a) + fr.binormals[i].y * Math.sin(a)) * rr, p.z + (fr.normals[i].z * Math.cos(a) + fr.binormals[i].z * Math.sin(a)) * rr);
          uv.push(j / M, u * len * 0.6);
          if (i < N && j < M) { const b = i * (M + 1) + j; idx.push(b, b + 1, b + M + 1, b + 1, b + M + 2, b + M + 1); }
        }
      }
      const g = geometry(pos, idx);
      g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
      g.computeVertexNormals();
      return new Mesh(g, barkMat);
    };
    // ดอกซากุระ: กลีบโค้งมีเส้นกลีบ เกสร และกลีบเลี้ยง
    const petalMap = paint(256, 256, (c, w) => {
      c.beginPath(); c.moveTo(128, 254); c.bezierCurveTo(60, 220, -8, 96, 58, 30); c.quadraticCurveTo(88, 2, 112, 16); c.lineTo(128, 42); c.lineTo(144, 16); c.quadraticCurveTo(168, 2, 198, 30); c.bezierCurveTo(264, 96, 196, 220, 128, 254); c.closePath(); c.clip();
      const g = c.createLinearGradient(0, 256, 0, 0);
      g.addColorStop(0, "#c2316c"); g.addColorStop(0.16, "#ee85ae"); g.addColorStop(0.5, "#ffc9dc"); g.addColorStop(1, "#fff0f5");
      c.fillStyle = g; c.fillRect(0, 0, w, w);
      c.strokeStyle = "rgba(208,80,130,.32)"; c.lineWidth = 1.6;
      for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(128 + i * 2, 250); c.quadraticCurveTo(128 + i * 15, 150, 128 + i * 15, 24 + Math.abs(i) * 7); c.stroke(); }
    });
    const leafShape = (n, wide, long, cup, geoTurn) => {
      const pos = [], uv = [], idx = [];
      for (let p = 0; p < n; p++) {
        const a = (p / n) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), b = pos.length / 3;
        for (let i = 0; i <= 5; i++) for (let j = 0; j <= 4; j++) {
          const v = i / 5, u = j / 4, x = (u - 0.5) * wide, y = v * long + geoTurn, z = cup * (v * v * 0.9 + (u - 0.5) * (u - 0.5) * 1.1 - Math.pow(v, 5) * 0.55) * long + (p % 2) * 0.004;
          pos.push(x * c - y * q, x * q + y * c, z); uv.push(u, v);
          if (i < 5 && j < 4) { const k = b + i * 5 + j; idx.push(k, k + 1, k + 5, k + 1, k + 6, k + 5); }
        }
      }
      const g = geometry(pos, idx);
      g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
      g.computeVertexNormals();
      return g;
    };
    const petalReal = real(0xffffff, 0.6, { map: petalMap, alphaTest: 0.5, side: DoubleSide, emissive: 0x4a1028, emissiveIntensity: 0.45 });
    const blossomGeo = leafShape(5, 0.205, 0.2, 0.42, 0.006), looseGeo = leafShape(1, 0.15, 0.17, 0.7, -0.08);
    const st = { pos: [], idx: [] };
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, r = 0.028 + (i % 4) * 0.013, x = Math.cos(a) * r, y = Math.sin(a) * r, b = st.pos.length / 3, z = 0.085 + (i % 3) * 0.012;
      st.pos.push(x * 0.1 - 0.0016, y * 0.1, 0.005, x * 0.1 + 0.0016, y * 0.1, 0.005, x, y, z);
      st.idx.push(b, b + 1, b + 2);
      const d = 0.0075;
      st.pos.push(x - d, y, z, x + d, y, z, x, y + d, z, x, y - d, z, x, y, z + d);
      st.idx.push(b + 3, b + 6, b + 7, b + 6, b + 4, b + 7, b + 4, b + 5, b + 7, b + 5, b + 3, b + 7);
    }
    const stamenGeo = geometry(st.pos, st.idx), budGeo = new SphereGeometry(0.05, 10, 8), cupGeo = new CylinderGeometry(0.03, 0.012, 0.06, 8);
    stamenGeo.computeVertexNormals();
    budGeo.scale(0.8, 1.35, 0.8);
    cupGeo.translate(0, -0.075, 0);
    const leafMap = paint(128, 256, (c, w, h) => {
      c.beginPath(); c.moveTo(64, 254); c.bezierCurveTo(-14, 190, 2, 80, 64, 2); c.bezierCurveTo(126, 80, 142, 190, 64, 254); c.closePath(); c.clip();
      c.fillStyle = "#cfcfcf"; c.fillRect(0, 0, w, h);
      c.strokeStyle = "#ffffff"; c.lineWidth = 4; c.beginPath(); c.moveTo(64, 254); c.lineTo(64, 6); c.stroke();
      c.lineWidth = 1.5;
      for (let y = 230; y > 30; y -= 22) { c.beginPath(); c.moveTo(0, y - 46); c.lineTo(64, y); c.lineTo(128, y - 46); c.stroke(); }
    });
    const leafMat = real(0xffffff, 0.38, { map: leafMap, alphaTest: 0.5, side: DoubleSide }), leafGeo = leafShape(1, 0.13, 0.3, 0.5, 0);
    const many = (geo, material, list) => {
      const m = new InstancedMesh(geo, material, list.length);
      list.forEach(([p, rx, ry, rz, size, color], i) => {
        o.position.copy(p); o.rotation.set(rx, ry, rz); o.scale.setScalar(size); o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
        m.setColorAt(i, tint.setHex(color));
      });
      return m;
    };
    const near3 = (p, d) => new Vector3(p.x + span(-d, d), p.y + span(-d, d), p.z + span(0, d) + 0.05);
    const shade = [0xffffff, 0xffe6ef, 0xffd0e0, 0xffb9d2];
    const flowers = (tips, each) => {
      const open = [], buds = [], leaves = [];
      for (const p of tips) {
        for (let i = 0; i < each; i++) open.push([near3(p, 0.2), span(-0.85, 0.85), span(-0.85, 0.85), rnd() * 6.28, span(0.75, 1.15), shade[(rnd() * 4) | 0]]);
        if (rnd() < 0.8) buds.push([near3(p, 0.27), span(-0.5, 0.5), 0, span(-1.2, 1.2), span(0.8, 1.2), 0xe0447f]);
        if (rnd() < 0.55) leaves.push([near3(p, 0.1), span(-0.6, 0.6), span(-0.6, 0.6), rnd() * 6.28, span(0.7, 1.15), [0x9c4a3a, 0xb8443f, 0x7d5a35][(rnd() * 3) | 0]]);
      }
      const cups = buds.map(b => [...b.slice(0, 5), 0x7a2338]);
      return [many(blossomGeo, petalReal, open), many(stamenGeo, real(0xffffff, 0.6, { side: DoubleSide, emissive: 0x7a4a10 }), open.map(b => [...b.slice(0, 5), 0xffd27a])), many(budGeo, real(0xffffff, 0.45), buds), many(cupGeo, real(0xffffff, 0.6), cups), many(leafGeo, leafMat, leaves)];
    };
    const loose = (n, x0, x1, y0, y1) => many(looseGeo, petalReal, Array.from({ length: n }, () => [new Vector3(span(x0, x1), span(y0, y1), span(-0.5, 1.4)), rnd() * 6.28, rnd() * 6.28, rnd() * 6.28, span(0.6, 1.2), shade[(rnd() * 4) | 0]]));
    const V = (x, y, z) => new Vector3(x, y, z);
    // แตกกิ่งย่อยจากกิ่งหลัก
    const spray = (main, r0, r1, twigs) => {
      const parts = [bough(main, r0, r1)], tips = [main.getPointAt(1), main.getPointAt(0.93)];
      for (const [u, dx, dy, len] of twigs) {
        const a = main.getPointAt(u), dir = V(dx, dy, span(-0.1, 0.35)).normalize(), side = V(-dir.y, dir.x, 0), bend = span(-0.2, 0.2), thick = (r0 + (r1 - r0) * Math.pow(u, 0.75)) * 0.5;
        const c = new CatmullRomCurve3([a, a.clone().addScaledVector(dir, len * 0.4).addScaledVector(side, bend * len), a.clone().addScaledVector(dir, len * 0.75).addScaledVector(side, bend * 0.2), a.clone().addScaledVector(dir, len).addScaledVector(side, -bend * len * 0.6)]);
        parts.push(bough(c, thick, 0.018));
        tips.push(c.getPointAt(1), c.getPointAt(0.72));
        for (const k of [0.45, 0.68]) {
          const b = c.getPointAt(k), t = rnd() < 0.5 ? 1 : -1, e = b.clone().addScaledVector(dir, len * 0.24).addScaledVector(side, t * len * 0.3);
          parts.push(bough(new CatmullRomCurve3([b, b.clone().lerp(e, 0.5).add(V(0, 0.03, 0.05)), e]), thick * 0.5, 0.012));
          tips.push(e);
        }
      }
      return [parts, tips];
    };
    const was = renderer.shadowMap.enabled;
    renderer.shadowMap.enabled = true;
    const granite = speck(256, 256, "#a39a9c", (c, w, h) => { for (let i = 0; i < 2600; i++) { c.fillStyle = rnd() < 0.55 ? `rgba(30,22,30,${span(0.08, 0.4)})` : `rgba(235,225,225,${span(0.08, 0.35)})`; const d = span(1, 7); c.fillRect(rnd() * w, rnd() * h, d, d * span(0.5, 1)); } for (let i = 0; i < 26; i++) { c.fillStyle = "rgba(84,100,58,.22)"; c.beginPath(); c.arc(rnd() * w, rnd() * h, span(8, 30), 0, 7); c.fill(); } });
    const slate = real(0xb9adb4, 0.8, { map: granite, bumpMap: granite, bumpScale: 4 });
    const lamp = lantern(new MeshBasicMaterial({ color: 0xffc26e }), slate), shine = halo(0xff8a3a, 2.6, 0.5);
    for (const x of [-0.06, 0.06]) add(lamp, new BoxGeometry(0.018, 0.36, 0.012), slate, x, 1.36, 0.185);
    for (const y of [1.3, 1.42]) add(lamp, new BoxGeometry(0.36, 0.018, 0.012), slate, 0, y, 0.185);
    lamp.position.set(-1.95, -2.75, -0.7); lamp.scale.setScalar(1.5); lamp.rotation.y = 0.35;
    shine.position.set(-1.95, -0.7, -0.35);
    ember.position.set(-1.75, -0.75, 0.35);
    const [boughs, tips] = spray(new CatmullRomCurve3([V(-3.3, -2.9, 0.5), V(-1.9, -1.95, 0.7), V(-0.9, -1.5, 0.6), V(0, -0.75, 0.4), V(0.8, -0.35, 0.3), V(1.5, 0.75, 0.2), V(2.2, 1.35, 0.1)]), 0.25, 0.035,
      [[0.24, -0.1, 1, 1.35], [0.36, 1, -0.32, 1.7], [0.47, 0.1, 1, 1.5], [0.56, 1, -0.55, 1.25], [0.66, -0.35, 1, 1.35], [0.74, 1, 0.1, 1.2], [0.86, -0.3, 1, 0.8], [0.92, 1, -0.1, 0.65]]);
    shoot("bough", 1400, 1200, [lamp, shine, ...boughs, ...flowers(tips, 4), loose(16, 0, 2.8, -2.2, 2.2)]);
    ember.intensity = 0;
    // กิ่งห้อยจากมุมบนขวาของหน้าแรก
    const [hang, ends] = spray(new CatmullRomCurve3([V(3.2, 1.7, 0.3), V(2.1, 1.5, 0.4), V(1.1, 0.9, 0.3), V(0, 0.85, 0.2), V(-1.1, 0.2, 0.2), V(-2, -0.1, 0.1)]), 0.17, 0.025,
      [[0.18, -0.4, -1, 1.5], [0.32, -0.8, 0.6, 1.1], [0.42, -0.25, -1, 1.7], [0.58, -0.9, 0.5, 1.1], [0.68, -0.4, -1, 1.2], [0.84, -1, 0.35, 0.8], [0.9, -0.5, -1, 0.7]]);
    shoot("twig", 1400, 1000, [...hang, ...flowers(ends, 4), loose(8, -2.8, 1, -2, 0)]);
    // พุ่มไม้มุมขวาล่าง
    const bush = [], dots = [], buds = [];
    for (let i = 0; i < 2100; i++) {
      const a = rnd() * Math.PI, b = span(-0.2, 1.35), big = i % 3, cx = [1.5, 0.1, 2.6][big], R = [1.7, 1.15, 2][big], rr = R * span(0.72, 1.03);
      const p = V(cx + Math.cos(a) * Math.cos(b) * rr, -2.75 + Math.sin(a) * Math.cos(b) * rr * [1.15, 0.95, 1.25][big], Math.sin(b) * rr * 0.75);
      bush.push([p, span(-1.1, 0.5), span(-0.9, 0.9), -Math.cos(a) * 1.1 + span(-0.9, 0.9), span(0.55, 1.05), [0x2f4a4a, 0x3b5a45, 0x24383f, 0x4d6a4a, 0x6b3a4e][(rnd() * 5) | 0]]);
      if (i % 26 === 0 && p.z > 0.2) dots.push(p.clone().add(V(0, 0.05, 0.22)));
    }
    shoot("bush", 1200, 1000, [many(leafGeo, leafMat, bush), ...flowers(dots, 2), loose(15, -2.8, 1.6, -2.3, 1.8)]);
    renderer.shadowMap.enabled = was;
    // ภาพศาลเจ้าบนปุ่มเดินชม
    const keepAt = at, keepIn = enter;
    at = 8; enter = 1; w = 640; h = 400; camera.aspect = w / h;
    pose();
    renderer.setSize(w, h, false);
    renderer.render(scene, camera);
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    c.getContext("2d").drawImage(renderer.domElement, 0, 0);
    out.peek = c.toDataURL("image/webp", 0.85);
    at = keepAt; enter = keepIn;
    return out;
  };

  // ชื่อตัวใหญ่ตั้งอยู่ในฉากจริง ฐานจมหลังเนินหญ้า จอตั้งแบ่งเป็นสองแถว
  const title = new Mesh(new PlaneGeometry(1, 1).translate(0, 0.5, 0), new MeshBasicMaterial({ transparent: true, fog: false })), LETTERS_Z = 2.5;
  title.visible = false;
  scene.add(title);
  let tall = null, ready = false;
  const letter = () => {
    ready = true;
    tall = w / h < 0.8;
    const rows = tall ? ["TANA", "POL"] : ["TANAPOL"], W = 2048, probe = document.createElement("canvas").getContext("2d");
    const font = size => `700 ${size}px Gelasio, Georgia, serif`;
    probe.font = font(100);
    const size = Math.min(...rows.map(t => ((W - 16) / (probe.measureText(t).width + (t.length - 1) * 5)) * 100)), cap = size * 0.72, line = cap * 1.16;
    title.material.map?.dispose();
    title.material.map = paint(W, Math.ceil(line * rows.length), (c, cw, ch) => {
      c.font = font(size);
      rows.forEach((t, i) => {
        const base = line * (i + 1) - size * 0.02, sizes = [...t].map(k => c.measureText(k).width), gap = (W - 16 - sizes.reduce((a, b) => a + b)) / (t.length - 1), g = c.createLinearGradient(0, base - cap, 0, base);
        g.addColorStop(0, "#fff0f5"); g.addColorStop(0.55, "#fbd3e1"); g.addColorStop(1, "#d77fa3");
        c.fillStyle = g;
        let x = 8;
        [...t].forEach((k, n) => { c.fillText(k, x, base); x += sizes[n] + gap; });
      });
    });
    title.material.map.anisotropy = 4;
    title.material.needsUpdate = true;
    title.userData.ratio = (line * rows.length) / W;
    title.visible = true;
    wake();
  };
  (document.fonts ? document.fonts.load("700 100px Gelasio") : Promise.resolve()).then(letter, letter);

  // กลีบที่ลอยรอบกล้อง ลมจากเมาส์พัดได้
  const ALL = few ? 260 : 620, BASE = few ? 80 : 190, air = new InstancedMesh(one, petalMat, ALL), drift = [];
  air.frustumCulled = false;
  for (let i = 0; i < ALL; i++) {
    drift.push({ x: span(-11, 11), y: span(0, 8), z: span(-22, 1), v: span(0.35, 0.85), k: span(0.8, 2.2), t: span(0, 9), size: 0 });
    air.setColorAt(i, tint.copy(mid).lerp(pale, rnd()));
  }
  scene.add(air);

  const mouse = { x: 0, y: 0, sx: 0, sy: 0, wind: 0 };
  let time = 0, swing = 0, push = 0, gust = 0, finale = false, at = 0, goal = 0, enter = calm.matches ? 1 : 0, side = 0, sideGoal = 0, w = 1, h = 1, raf = 0, last = 0, dead = false, hidden = false, slow = 0, ratio = 1.5, moved = false, begun = false;
  const ray = new Vector3(), trail = { x: 0, y: 0, next: 0 };
  const api = {
    playing: !calm.matches,
    toggle() { api.playing = !api.playing; wake(); },
    shake() { api.playing = true; push = 2.4; gust = 1; wake(); },
    side(v) { sideGoal = v; wake(); },
    walk(u) { goal = u; if (!moved) { moved = true; at = u; } wake(); },
    begin() { begun = true; wake(); },
    light(i) { if (lamps[i]) lamps[i].goal = 1; wake(); },
    finale() { finale = true; gust = 1; wake(); },
    hide(v) { hidden = v; if (!v) { fit(); wake(); } }
  };
  function petals(dt) {
    const many = Math.min(ALL, BASE + (finale ? ALL * 0.4 : 0) + gust * ALL);
    const cx = camera.position.x, cz = camera.position.z, blow = 0.35 + gust * 3.2 + mouse.wind;
    drift.forEach((p, i) => {
      p.t += dt;
      p.y -= p.v * dt * (1 + gust * 0.6);
      p.x += (blow + Math.sin(p.t * p.k) * 0.5) * dt;
      p.z += Math.cos(p.t * p.k * 0.8) * 0.35 * dt;
      if (p.y < 0.05) p.y += 8;
      if (p.x > cx + 11) p.x -= 22; else if (p.x < cx - 11) p.x += 22;
      if (p.z > cz + 1) p.z -= 23; else if (p.z < cz - 22) p.z += 23;
      p.size += ((i < many ? 0.75 : 0) - p.size) * Math.min(1, dt * 1.6);
      o.position.set(p.x, p.y, p.z);
      o.rotation.set(p.t * p.k, p.t * 0.7, p.t * 1.1);
      o.scale.setScalar(p.size);
      o.updateMatrix();
      air.setMatrixAt(i, o.matrix);
    });
    air.instanceMatrix.needsUpdate = true;
  }
  // มุมกล้องของแต่ละบท: [บท, x, สูง, มอง x, มองสูง, มุมกว้าง]
  // บทที่ 2-3 กล้องลอยขึ้นเหนือเสา แล้วลงมาระหว่างเสาที่ 3 กับ 4
  const SHOTS = [
    [0, 0, 2.05, 0, 3.75, 45], [0.5, 0.35, 1.7, -0.3, 3.6, 47], [1, 0.7, 1.15, -0.9, 3.7, 54], [1.62, 0, 1.6, 0, 3.4, 48],
    [2.6, 0, 7.1, 0.6, 3.4, 50], [3.05, -0.8, 7.8, 1.4, 2.6, 46], [3.55, -0.4, 6.7, 0.4, 1.9, 50], [4.26, 0.4, 1.8, 0, 3, 50],
    [5, 1.1, 1, -1.6, 3.9, 58], [6, -0.8, 2.3, 0.8, 3.7, 44], [6.6, 0, 1.7, 0, 4.6, 46], [7, 0, 1.5, 0, 5.4, 50]
  ];
  const shot = u => {
    let i = 0;
    while (i < SHOTS.length - 2 && u > SHOTS[i + 1][0]) i++;
    const a = SHOTS[i], b = SHOTS[i + 1], k = Math.min(1, Math.max(0, (u - a[0]) / (b[0] - a[0]))), e = k * k * (3 - 2 * k);
    return a.map((x, n) => x + (b[n] - x) * e);
  };
  function pose() {
    // จอแคบถอยกล้องออก ให้เห็นเสาทั้งต้น
    // บทแรก (แนะนำตัว) กับบททักษะใช้ระยะเดินครึ่งเดียว
    const step = at < 2 ? at / 2 : at - 1, walk = step / 7, [, x, y, lx, ly, fov] = shot(step), start = 1 - enter;
    const back = Math.max(0, 1.25 - w / h) * 9, z = 13 + back * (1 - walk) - walk * 57 + start * 9;
    const f = Math.min(1, Math.max(0, (step - 0.3) / 0.35)), first = 1 - f * f * (3 - 2 * f);
    camera.fov = fov;
    camera.position.set(x + mouse.sx * 0.5, y - mouse.sy * 0.25 + start * 5.5, z);
    camera.lookAt(lx + mouse.sx * 0.9, ly - mouse.sy * 0.3 + start * 1.5, z - 13);
    camera.setViewOffset(w, h, -side * w, 0, w, h);
    far.position.set(camera.position.x, camera.position.y * 0.8 - 1.7, z - 13);
    const half = Math.tan((45 * Math.PI) / 360), broad = 2 * half * (w / h);
    moon.position.set(3 + walk * walk * 19 + first * Math.min(27, broad * 28), 21 + walk * walk * 9 + first * 19, -110);
    // หน้าแรกศาลเจ้าตั้งตระหง่านอยู่หลังชื่อ แล้วกลับเป็นขนาดจริงตอนฉากมืดลงหลังบทแนะนำตัว
    const loom = 1 + first * (Math.min(3.3, (broad * (76 + back) * 0.8) / 17) - 1);
    shrine.scale.setScalar(loom);
    shrine.position.y = -first * 1.5;
    hearth.material.opacity = 0.4 - first * 0.3;
    scene.fog.far = 80 + first * 85;
    if (title.visible) {
      if (tall !== w / h < 0.8) letter();
      const wide = broad * (13 + back - LETTERS_Z) * 0.965, high = wide * title.userData.ratio * (tall ? 1 : 1.16);
      title.scale.set(wide, high, 1);
      title.position.set(0, tall ? 1.75 : 0.95, LETTERS_Z);
      title.material.opacity = Math.max(0, Math.min(1, 1.25 - step * 5)) * Math.min(1, enter * 1.4);
    }
  }
  let composer = null, glowPass = null;
  if (!few) {
    composer = new EffectComposer(renderer, new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 }));
    glowPass = new UnrealBloomPass(new Vector2(256, 256), 0.2, 0.5, 0.92);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(glowPass);
    composer.addPass(new OutputPass());
  }
  const draw = () => { pose(); composer ? composer.render() : renderer.render(scene, camera); };
  function extras(dt) {
    sparks.forEach((p, i) => {
      p.life -= dt; p.t += dt;
      if (p.life < 0) {
        p.home = (Math.random() * PAIRS) | 0;
        p.life = 2 + Math.random() * 2.5;
        p.x = (Math.random() < 0.5 ? -2.75 : 2.75) + (Math.random() - 0.5) * 0.3; p.z = 4.6 - p.home * 6.3 + (Math.random() - 0.5) * 0.3; p.y = 1.5;
      }
      p.y += dt * 0.55; p.x += Math.sin(p.t * 3) * dt * 0.22;
      sparkPos[i * 3] = p.x; sparkPos[i * 3 + 1] = lamps[p.home].on > 0.5 ? p.y : -9; sparkPos[i * 3 + 2] = p.z;
    });
    sparkGeo.attributes.position.needsUpdate = true;
    mist.forEach((f, i) => { f.m.position.x = f.x + Math.sin(time * f.k + i) * 3.5; });
    if (finale) wishes.forEach(f => {
      f.t += dt; f.y += f.v * dt;
      if (f.y > 17) f.y = -2;
      f.m.visible = true;
      f.m.position.set(f.x + Math.sin(f.t * 0.5) * 0.6, f.y, f.z);
      f.m.material.opacity += (Math.min(1, Math.max(0, f.y / 2)) * Math.min(1, Math.max(0, (17 - f.y) / 4)) - f.m.material.opacity) * Math.min(1, dt * 2);
    });
  }
  function frame(now) {
    raf = 0;
    if (dead || hidden) return;
    const gap = last ? now - last : 16, dt = Math.min(0.05, gap / 1000), ease = Math.min(1, dt * 4);
    last = now;
    lamps.forEach(l => {
      l.on += (l.goal - l.on) * (api.playing ? Math.min(1, dt * 2.5) : 1);
      const f = l.on * (1 + Math.sin(time * 7 + l.lights[0].id) * 0.05);
      l.fire.color.setRGB(0.05 + 0.95 * f, 0.01 + 0.45 * f, 0.02 + 0.13 * f);
      for (const m of l.lights) m.opacity = 0.6 * f;
    });
    if (api.playing) {
      time += dt;
      if (begun) enter += (1 - enter) * Math.min(1, dt * 1.5);
      at += (goal - at) * ease * 0.7;
      extras(dt);
      side += (sideGoal - side) * ease * 0.6;
      mouse.sx += (mouse.x - mouse.sx) * ease * 0.6;
      mouse.sy += (mouse.y - mouse.sy) * ease * 0.6;
      mouse.wind *= Math.exp(-dt * 1.6);
      gust *= Math.exp(-dt * 0.55);
      push += (-swing * 260 - push * 5) * dt;
      swing += push * dt * 0.22;
      trees.forEach((t, i) => { t.rotation.z = Math.sin(time * 0.8 + i * 1.7) * 0.007 + swing; });
      petals(dt);
      // เครื่องช้า: ลดความละเอียดก่อน แล้วค่อยลดดอก
      slow = gap > 34 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 45) {
        slow = 0;
        if (composer) { composer.dispose(); composer = null; fit(); } else if (ratio > 0.8) { ratio *= 0.75; fit(); } else if (bloomCount > 0.4) { bloomCount *= 0.7; trees.forEach(t => { const b = t.children[1]; b.count = Math.floor(b.count * 0.7); }); }
      }
    }
    draw();
    if (api.playing && !document.hidden) raf = requestAnimationFrame(frame);
  }
  let bloomCount = 1;
  function wake() { if (!raf && !dead && !hidden) { last = 0; raf = requestAnimationFrame(frame); } }
  function fit() {
    w = stage.clientWidth; h = stage.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    renderer.setPixelRatio(Math.min(devicePixelRatio, ratio));
    renderer.setSize(w, h, false);
    if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); }
    draw();
  }

  canvas.setAttribute("aria-hidden", "true");
  stage.append(canvas);
  api.cuts = cutouts();
  new ResizeObserver(() => { if (!hidden && !dead) fit(); }).observe(stage);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) wake(); });
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    const x = (e.clientX / innerWidth) * 2 - 1;
    mouse.wind = Math.max(-5, Math.min(5, mouse.wind + (x - mouse.x) * 3));
    mouse.x = x;
    mouse.y = (e.clientY / innerHeight) * 2 - 1;
    // กลีบตามรอยเมาส์
    if (api.playing && !hidden && Math.hypot(e.clientX - trail.x, e.clientY - trail.y) > 46) {
      trail.x = e.clientX; trail.y = e.clientY;
      ray.set(mouse.x, -mouse.y, 0.5).unproject(camera).sub(camera.position).normalize();
      const p = drift[trail.next = (trail.next + 1) % Math.min(60, ALL)];
      p.x = camera.position.x + ray.x * 5; p.y = Math.max(0.2, camera.position.y + ray.y * 5); p.z = camera.position.z + ray.z * 5; p.size = 0.55;
    }
  }, { passive: true });
  calm.addEventListener("change", () => { if (dead) return; api.playing = !calm.matches; window.sakuraReady(api); wake(); });
  canvas.addEventListener("webglcontextlost", () => { dead = true; canvas.remove(); window.sakuraLost(); });
  petals(0.001);
  fit();
  window.sakuraReady(api);
  wake();
}
// เครื่องที่ไม่รองรับ WebGL จะเห็นท้องฟ้ากับภาพต้นไม้แทน
try { start(); } catch (e) { console.warn("3D scene unavailable:", e.message); }
