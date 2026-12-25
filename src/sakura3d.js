// ฉากทางเดินศาลเจ้ากลางทุ่งดอกฮิกันบานะใต้พระจันทร์สีเลือด (three.js) กล้องเดินไปตามการเลื่อนหน้า
// แก้ไฟล์นี้แล้วสร้าง sakura3d.js ใหม่ ในโฟลเดอร์ resume:
//   npm i --no-save three@0.188.0 esbuild
//   npx esbuild src/sakura3d.js --bundle --minify --format=iife --outfile=sakura3d.js
import { TorusGeometry, EquirectangularReflectionMapping,
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide, Fog, Group, HalfFloatType, HemisphereLight,
  InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera, PlaneGeometry, PointLight, Points, PointsMaterial, PCFShadowMap, RepeatWrapping, Scene, ShaderMaterial, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, TubeGeometry, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget
} from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const stage = window.sakuraStage;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const small = matchMedia("(max-width: 900px)");

// สุ่มแบบกำหนดเมล็ด ต้นไม้จึงหน้าตาเหมือนเดิมทุกครั้ง
let seed = 11;
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const span = (a, b) => a + (b - a) * rnd();
const bell = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;

// กิ่งทรงท่อที่เรียวลงปลาย ผิวเป็นลอนเล็กน้อย root คือโคนที่บานออกเป็นราก
function limb(curve, r0, r1, out, root = 0) {
  const rings = root ? 26 : 9, sides = root ? 20 : 9, frames = curve.computeFrenetFrames(rings), base = out.pos.length / 3, k = rnd() * 9, len = curve.getLength();
  for (let i = 0; i <= rings; i++) {
    const u = i / rings, p = curve.getPointAt(u), r = r0 + (r1 - r0) * Math.pow(u, 0.8);
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * Math.PI * 2, n = frames.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[i], Math.sin(a));
      const q = r * (1 + 0.07 * Math.sin(a * 3 + u * 5 + k) + 0.04 * Math.sin(a * 2 - u * 9 + k) + root * Math.pow(1 - u, 5) * (0.75 + 0.5 * Math.sin(a * 5 + k)));
      out.pos.push(p.x + n.x * q, p.y + n.y * q, p.z + n.z * q);
      out.nor.push(n.x, n.y + root * Math.pow(1 - u, 4) * 0.6, n.z);
      out.uv.push((j / sides) * (root ? 3 : 1), u * len * 0.9);
      if (i < rings && j < sides) {
        const b = base + i * (sides + 1) + j, t = b + sides + 1;
        out.idx.push(b, b + 1, t, b + 1, t + 1, t);
      }
    }
  }
}

// ลูกกลมปิดรอยต่อระหว่างกิ่ง
function knot(c, r, out) {
  const g = new SphereGeometry(r, 12, 8), base = out.pos.length / 3, p = g.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) out.pos.push(p[i] + c.x, p[i + 1] + c.y, p[i + 2] + c.z);
  out.nor.push(...g.attributes.normal.array);
  out.uv.push(...g.attributes.uv.array);
  for (const i of g.index.array) out.idx.push(base + i);
}

function grow(from, dir, len, r, depth, out, clumps) {
  knot(from, r * 1.03, out);
  const end = from.clone().addScaledVector(dir, len), side = new Vector3(-dir.z, 0, dir.x).normalize(), bend = (rnd() < 0.5 ? -1 : 1) * span(0.1, 0.2) * len;
  // กิ่งคดเป็นรูปตัว S อ่อน ๆ แล้วเชิดปลาย
  const curve = new CatmullRomCurve3([from, from.clone().lerp(end, 0.35).addScaledVector(side, bend).add(new Vector3(0, -0.05 * len, 0)), from.clone().lerp(end, 0.7).addScaledVector(side, -bend * 0.5).add(new Vector3(0, 0.02 * len, 0)), end.add(new Vector3(0, 0.07 * len, 0))]);
  limb(curve, r, r * 0.55, out);
  if (depth <= 1) clumps.push([curve.getPointAt(0.6), 0.5]);
  if (depth === 1) clumps.push([curve.getPointAt(0.95), 0.46]);
  if (depth === 0) { knot(end, r * 0.56, out); clumps.push([end, 0.62]); return; }
  const n = depth > 2 ? 4 : 3, turn = rnd() * 6.28;
  for (let i = 0; i < n; i++) {
    const a = turn + (i / n) * 6.28 + span(-0.35, 0.35), lean = span(0.65, 1.05);
    const out2 = new Vector3(Math.cos(a), 0, Math.sin(a));
    const next = dir.clone().multiplyScalar(Math.cos(lean)).addScaledVector(out2, Math.sin(lean));
    next.y = Math.max(next.y, 0.08); next.normalize();
    grow(curve.getPointAt(i ? span(0.72, 1) : 1), next, len * span(0.66, 0.84), r * 0.56, depth - 1, out, clumps);
  }
}

// กลีบใบเล็กของต้นไม้แดง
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
function geometry(pos, idx, nor, uv) {
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  if (nor) g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3));
  if (uv) g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(idx);
  return g;
}

// ฮิกันบานะหนึ่งช่อ: ดอกย่อยแผ่ออกรอบก้าน กลีบแคบม้วนกลับหลัง เกสรยาวโค้งขึ้น
// cols > 1 ให้กลีบมีร่องกลางและขอบหยิกเป็นคลื่น สำหรับดอกที่เห็นใกล้
const DEEP = new Color(0x7a0510), BLOOD = new Color(0xe0111a), LIT = new Color(0xff5a46), POLLEN = new Color(0xffc070), UP = new Vector3(0, 1, 0);
function lily(out, M, { florets = 8, petals = 6, segs = 4, cols = 1, whiskers = 5, wsegs = 3, R = 0.3, thin = 0.011 }) {
  const P = new Vector3(), d = new Vector3(), u = new Vector3(), v = new Vector3(), e = new Vector3(), b = new Vector3(), n = new Vector3(), c = new Color(), dir = new Vector3(), q = new Vector3();
  const put = (x, y, z, k) => { P.set(x, y, z).applyMatrix4(M); out.pos.push(P.x, P.y, P.z); out.col.push(k.r, k.g, k.b); return out.pos.length / 3 - 1; };
  const turn = rnd() * 6.28;
  for (let f = 0; f < florets; f++) {
    const a = turn + (f / florets) * 6.283 + span(-0.12, 0.12), lift = 0.02 + 0.5 * (f % 2) + span(-0.1, 0.1);
    d.set(Math.cos(a) * Math.cos(lift), Math.sin(lift), Math.sin(a) * Math.cos(lift));
    u.crossVectors(d, UP).normalize(); v.crossVectors(d, u);
    const twist = rnd() * 6.28;
    for (let p = 0; p < petals; p++) {
      const w = twist + (p / petals) * 6.283 + span(-0.1, 0.1), L = R * span(1.2, 1.45), curl = span(2.2, 3.1), k0 = rnd() * 9;
      e.copy(u).multiplyScalar(Math.cos(w)).addScaledVector(v, Math.sin(w)); b.crossVectors(d, e);
      q.copy(d).multiplyScalar(R * 0.2);
      let row = 0;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs, th = 0.42 + Math.pow(t, 1.9) * curl, wide = R * 0.068 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, 0.16 + 0.84 * t))), 0.7);
        n.copy(e).multiplyScalar(Math.cos(th)).addScaledVector(d, -Math.sin(th));
        for (let j = 0; j <= cols; j++) {
          const s = (j / cols) * 2 - 1, off = cols > 1 ? R * (0.03 * s * s + 0.022 * Math.abs(s) * Math.sin(t * 24 + k0 + s)) : 0;
          t < 0.45 ? c.copy(DEEP).lerp(BLOOD, t / 0.45) : c.copy(BLOOD).lerp(LIT, (t - 0.45) * 1.1);
          if (cols > 1) c.lerp(LIT, 0.3 * s * s).multiplyScalar(0.82 + 0.18 * Math.abs(s));
          const at = put(q.x + b.x * s * wide + n.x * off, q.y + b.y * s * wide + n.y * off, q.z + b.z * s * wide + n.z * off, c);
          if (!j) row = at;
        }
        if (i < segs) { for (let j = 0; j < cols; j++) { const k = row + j, m = k + cols + 1; out.idx.push(k, k + 1, m, k + 1, m + 1, m); } }
        q.addScaledVector(d, Math.cos(th) * L / segs).addScaledVector(e, Math.sin(th) * L / segs);
      }
    }
    for (let p = 0; p < whiskers; p++) {
      const w = twist + ((p + 0.5) / whiskers) * 6.283, L = R * span(1.7, 2.2), half = R * thin;
      e.copy(u).multiplyScalar(Math.cos(w)).addScaledVector(v, Math.sin(w));
      q.copy(d).multiplyScalar(R * 0.2);
      let last = 0;
      for (let i = 0; i <= wsegs; i++) {
        const t = i / wsegs;
        dir.copy(d).multiplyScalar(1 - 0.35 * t).addScaledVector(e, 0.3).addScaledVector(UP, t * t * 1.5).normalize();
        b.crossVectors(dir, i % 2 && cols > 1 ? d : e).normalize();
        c.copy(BLOOD).lerp(LIT, t);
        const k = put(q.x - b.x * half, q.y - b.y * half, q.z - b.z * half, c); put(q.x + b.x * half, q.y + b.y * half, q.z + b.z * half, c);
        if (i) out.idx.push(last, last + 1, k, last + 1, k + 1, k);
        last = k;
        if (i < wsegs) q.addScaledVector(dir, L / wsegs);
      }
      const z = R * 0.034, k = put(q.x - z, q.y, q.z, POLLEN); put(q.x + z, q.y, q.z, POLLEN); put(q.x, q.y + z * 0.8, q.z + z, POLLEN); put(q.x, q.y - z * 0.5, q.z - z, POLLEN);
      out.idx.push(k, k + 1, k + 2, k, k + 3, k + 1);
    }
  }
}
// ทั้งต้นสูงหนึ่งหน่วยสำหรับทุ่งดอก
function plant(opt) {
  const out = { pos: [], col: [], idx: [] }, low = new Color(0x0c120b), high = new Color(0x3d3a1c);
  for (const [x, z] of [[1, 0], [0, 1]]) for (let i = 0; i <= 3; i++) {
    const t = i / 3, w = 0.014 - 0.004 * t, bend = 0.05 * Math.sin(t * 3.14), c = low.clone().lerp(high, t), b = out.pos.length / 3;
    out.pos.push(bend - x * w, t, -z * w, bend + x * w, t, z * w); out.col.push(c.r, c.g, c.b, c.r, c.g, c.b);
    if (i < 3) out.idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
  }
  lily(out, new Matrix4().makeTranslation(0, 1, 0), opt);
  const g = geometry(out.pos, out.idx);
  g.setAttribute("color", new BufferAttribute(new Float32Array(out.col), 3));
  return g;
}
// กลีบที่หลุดลอย: แคบ ยาว ม้วนงอ
function ribbon(long, wide) {
  const pos = [], idx = [];
  for (let i = 0; i <= 5; i++) { const t = i / 5, a = t * 2.4, w = wide * Math.pow(Math.sin(Math.PI * Math.min(1, 0.1 + 0.9 * t)), 0.7); pos.push(-w, Math.sin(a) * long * 0.42, (1 - Math.cos(a)) * long * 0.42, w, Math.sin(a) * long * 0.42, (1 - Math.cos(a)) * long * 0.42); if (i < 5) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
  return geometry(pos, idx);
}

// คานขอบมนที่แอ่นได้: กวาดหน้าตัดไปตามแกน x มุมของหน้าตัดถูกลบให้มนสองรอบ
function rail(shape, wide, lift, flare = 0) {
  for (let k = 0; k < 2; k++) shape = shape.flatMap((a, i) => { const b = shape[(i + 1) % shape.length]; return [[a[0] * 0.8 + b[0] * 0.2, a[1] * 0.8 + b[1] * 0.2], [a[0] * 0.2 + b[0] * 0.8, a[1] * 0.2 + b[1] * 0.8]]; });
  const N = 36, M = shape.length, pos = [], uv = [], idx = [], top = Math.max(...shape.map(p => p[0]));
  const at = (u, [y, z]) => [u * (wide / 2) * (1 + (flare * y) / top), y + lift * Math.pow(Math.abs(u), 2.4), z * (1 + 0.06 * u * u)];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    pos.push(...at((i / N) * 2 - 1, shape[j % M])); uv.push(j / M, (i / N) * wide * 0.25);
    if (i < N && j < M) { const b = i * (M + 1) + j, t = b + M + 1; idx.push(b, b + 1, t, b + 1, t + 1, t); }
  }
  for (const u of [-1, 1]) {
    const b = pos.length / 3;
    for (const p of shape) { pos.push(...at(u, p)); uv.push(0.5, 0.5); }
    for (let j = 1; j < M - 1; j++) u < 0 ? idx.push(b, b + j + 1, b + j) : idx.push(b, b + j, b + j + 1);
  }
  const g = geometry(pos, idx, null, uv);
  g.computeVertexNormals();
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
  const o = new Object3D(), tint = new Color(), FOG = 0x1d0407;
  scene.fog = new Fog(FOG, 16, 80);
  scene.background = paint(4, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#030102"); g.addColorStop(0.3, "#0d0204"); g.addColorStop(0.56, "#47060b"); g.addColorStop(0.7, "#1d0407"); g.addColorStop(1, "#1d0407");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  const sky = new HemisphereLight(0xffa79a, 0x1c0507, 1.35);
  scene.add(sky);
  const key = new DirectionalLight(0xffc2b0, 2.1);
  key.position.set(4, 9, 8);
  scene.add(key);
  // เงาคำนวณครั้งเดียวเพราะของในฉากไม่ขยับ จอเล็กใช้เฉพาะเงาวาดใต้ฐาน
  const shade = !few;
  if (shade) {
    renderer.shadowMap.type = PCFShadowMap;
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.radius = 4; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.05; key.shadow.intensity = 0.75;
    key.position.set(6, 13, 3); key.target.position.set(0, 0, -5);
    scene.add(key.target);
    Object.assign(key.shadow.camera, { left: -17, right: 17, top: 17, bottom: -13, near: 1, far: 45 });
  }
  // ผิวนุ่ม: ขอบวัตถุรับแสงจันทร์สีเลือด และโคนที่ติดพื้นค่อย ๆ มืดลง
  const wind = { now: { value: 0 }, blow: { value: 0 } };
  const mat = (color, { rim = 0.32, ground = 0, ...more } = {}) => {
    const m = new MeshLambertMaterial({ color, ...more });
    m.onBeforeCompile = sh => {
      sh.uniforms.rim = { value: rim }; sh.uniforms.ground = { value: ground };
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float tallness;").replace("#include <project_vertex>", `#include <project_vertex>
        vec4 onEarth = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          onEarth = instanceMatrix * onEarth;
        #endif
        tallness = (modelMatrix * onEarth).y;`);
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float tallness;\nuniform float rim, ground;").replace("#include <opaque_fragment>", `
        float edge = pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.6);
        outgoingLight += vec3(1., .16, .1) * edge * rim;
        if (ground > 0.) outgoingLight *= mix(.34, 1., smoothstep(-.1, ground, tallness));
        #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => "soft";
    return m;
  };
  // ลมพัด: power คือระยะไหว tip = ไหวเฉพาะปลาย (ใบหญ้า)
  const sway = (m, power, tip, puffy) => {
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, wind);
      sh.vertexShader = "uniform float now, blow;\n" + sh.vertexShader.replace("#include <project_vertex>", `
        vec4 mvPosition = instanceMatrix * vec4(transformed, 1.);
        vec3 spot = (modelMatrix * instanceMatrix[3]).xyz;
        float wave = sin(now * 1.15 + spot.x * .55 + spot.z * .4) + .45 * sin(now * 2.7 + spot.x * 1.9 + spot.y * 2.3);
        mvPosition.xyz += vec3(wave + blow * 2.5, wave * -.25, wave * .4) * ${power.toFixed(3)} * ${tip ? "position.y * position.y" : "1."};
        ${puffy ? `
        // ช่อดอกหันหาผู้ชมเสมอ ด้านบนรับแสงจันทร์ ด้านล่างอยู่ในเงา จึงดูเป็นก้อนกลม
        float big = length(instanceMatrix[0].xyz) * length(modelMatrix[0].xyz), roll = instanceMatrix[3].x * 43. + instanceMatrix[3].z * 17. + wave * .05;
        vec2 leaf = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * transformed.xy;
        mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz + (mvPosition.xyz - (instanceMatrix * vec4(transformed, 1.)).xyz), 1.) + vec4(leaf, transformed.z, 0.) * big;
        vColor.rgb *= mix(.8, 1.1, smoothstep(-.42, .42, leaf.y));` : "mvPosition = modelViewMatrix * mvPosition;"}
        gl_Position = projectionMatrix * mvPosition;`);
    };
    m.customProgramCacheKey = () => "sway" + power + !!tip + !!puffy;
    return m;
  };
  const tile = (t, x = 1, y = 1) => { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(x, y); t.anisotropy = 4; return t; };
  // ผิววัสดุ: หินมีตะไคร่ ไม้ลงรัก เปลือกไม้
  const stoneMap = tile(paint(256, 256, (c, w) => {
    c.fillStyle = "#dcd6da"; c.fillRect(0, 0, w, w);
    const blot = (n, a, b, rgb, k) => { for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * w, r = span(a, b); for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) { const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); g.addColorStop(0, `rgba(${rgb},${k})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); } } };
    blot(22, 24, 70, "92,74,78", 0.4); blot(20, 20, 60, "255,250,252", 0.4); blot(14, 10, 34, "104,124,88", 0.42);
    for (let i = 0; i < 2600; i++) { c.fillStyle = rnd() < 0.5 ? `rgba(70,50,72,${span(0.05, 0.28)})` : `rgba(255,250,255,${span(0.05, 0.3)})`; const d = span(0.6, 2.4); c.fillRect(rnd() * w, rnd() * w, d, d); }
  }));
  const lacquer = tile(paint(256, 256, (c, w) => {
    c.fillStyle = "#f4eeee"; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 150; i++) { const x = rnd() * w, d = span(2, 16); c.fillStyle = rnd() < 0.6 ? `rgba(110,20,50,${span(0.02, 0.1)})` : `rgba(255,255,255,${span(0.03, 0.14)})`; c.fillRect(x, 0, d, w); }
    for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(80,10,30,${span(0.05, 0.2)})`; c.fillRect(rnd() * w, rnd() * w, 1, span(10, 60)); }
  }));
  const barkMap = tile(paint(256, 256, (c, w) => {
    c.fillStyle = "#b8a6a4"; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 420; i++) { c.fillStyle = rnd() < 0.6 ? `rgba(56,24,40,${span(0.04, 0.2)})` : `rgba(255,226,230,${span(0.06, 0.24)})`; c.beginPath(); c.ellipse(rnd() * w, rnd() * w, span(4, 20), span(1, 4), span(-0.2, 0.2), 0, 7); c.fill(); }
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(40,14,28,${span(0.1, 0.3)})`; c.fillRect(rnd() * w, rnd() * w, span(1, 3), span(16, 70)); }
  }));
  // รวมชิ้นส่วนเป็นรูปเดียว: [รูปทรง, x, y, z, หมุน x, y, z]
  const join = list => mergeGeometries(list.map(([g, x = 0, y = 0, z = 0, a = 0, b = 0, c = 0]) => {
    const k = g.index ? g.toNonIndexed() : g.clone();
    for (const n in k.attributes) if (!["position", "normal", "uv"].includes(n)) k.deleteAttribute(n);
    o.position.set(x, y, z); o.rotation.set(a, b, c); o.scale.setScalar(1); o.updateMatrix();
    return k.applyMatrix4(o.matrix);
  }));
  const slab = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, r > 0.03 ? 2 : 1, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
  const turned = (points, sides = 28) => new LatheGeometry(new CatmullRomCurve3(points.map(([r, y]) => new Vector3(r, y, 0)), false, "catmullrom", 0.35).getPoints(points.length * 4).map(p => new Vector2(Math.max(0, p.x), p.y)), sides);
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
  const aura = halo(0xff1c12, 104, 0.8);
  aura.position.z = -18;
  moon.add(aura);
  add(moon, new CircleGeometry(15.5, 72), new MeshBasicMaterial({ fog: false, map: paint(512, 512, (c, w) => {
    c.fillStyle = "#e01f1a"; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 90; i++) {
      const x = rnd() * w, y = rnd() * w, r = span(12, 90), g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${i % 4 ? "96,4,10" : "255,84,60"},${span(0.08, 0.32)})`); g.addColorStop(1, `rgba(${i % 4 ? "96,4,10" : "255,84,60"},0)`);
      c.fillStyle = g; c.fillRect(0, 0, w, w);
    }
  }) }), 0, 0, 1);
  [[-118, 17, 0x240508, 3], [-100, 10, 0x120305, 9]].forEach(([z, high, color, k]) => {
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
  far.add(new Points(starGeo, new PointsMaterial({ map: glow, color: 0xffb8a4, size: 1.1, transparent: true, opacity: 0.75, depthWrite: false, fog: false })));

  // เนินหญ้าสองข้างทางตรงหน้าแรก บังฐานของตัวอักษรใหญ่
  const hill = (x, z) => {
    const e = Math.min(1, Math.max(0, (Math.abs(x) - 1.8) / 2.4));
    return e * e * (3 - 2 * e) * Math.exp(-Math.pow((z - 7) / 2.3, 2)) * (x < 0 ? 1.6 : 1) * (0.82 + 0.18 * Math.sin(x * 1.1 + 1));
  };
  // พื้น ทางเดินหิน และกลีบที่ร่วงแล้ว
  const floor = add(scene, new PlaneGeometry(260, 200), mat(0x120708, { rim: 0 }), 0, 0, -60);
  floor.rotation.x = -Math.PI / 2;
  const paving = stoneMap.clone();
  paving.repeat.set(1.5, 0.5);
  const SLABS = 78, slabs = new InstancedMesh(slab(1, 0.16, 0.79, 0.055), mat(0xffffff, { rim: 0.12, map: paving, bumpMap: paving, bumpScale: 0.9 }), SLABS * 2);
  for (let i = 0; i < SLABS * 2; i++) {
    const row = i >> 1, left = i % 2, cut = Math.sin(row * 2.4) * 0.3;
    const a = left ? -1.7 : cut + 0.03, b = left ? cut - 0.03 : 1.7;
    o.position.set((a + b) / 2, 0.01 + span(-0.02, 0.02), 13 - row * 0.85);
    o.rotation.set(span(-0.012, 0.012), span(-0.022, 0.022), span(-0.012, 0.012));
    o.scale.set(b - a, 1, 1);
    o.updateMatrix();
    slabs.setMatrixAt(i, o.matrix);
    slabs.setColorAt(i, tint.setHex(0x6f5f60).multiplyScalar(span(0.78, 1.12)));
  }
  scene.add(slabs);
  const one = ribbon(0.3, 0.024), petalMat = new MeshBasicMaterial({ side: DoubleSide }), LITTER = few ? 700 : 1700, litter = new InstancedMesh(one, petalMat, LITTER);
  const dark = new Color(0x4a0308), mid = new Color(0xa50a14), pale = new Color(0xf0342a);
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
  add(scene, mound, mat(0x0f0c09, { rim: 0 }), 0, 0, 7);
  // ใบหญ้าโคนเข้มปลายสว่าง
  const BLADE = [[0, 0.021, 0, 0.2], [0.36, 0.019, 0.035, 0.52], [0.7, 0.012, 0.14, 0.92]], bp = [], bc = [];
  for (const [y, half, z, lum] of BLADE) for (const k of [-1, 1]) { bp.push(half * k, y, z); bc.push(lum, lum, lum); }
  bp.push(0, 1, 0.3); bc.push(1.5, 1.42, 1.4);
  const bladeGeo = geometry(bp, [0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6]);
  bladeGeo.setAttribute("color", new BufferAttribute(new Float32Array(bc), 3));
  const bladeMat = sway(new MeshBasicMaterial({ side: DoubleSide, vertexColors: true }), 0.075, true), moss = new Color(0x161a14), straw = new Color(0x3d4028), blush = new Color(0x7a1a18), warm = new Color(0xb8622e);
  const HILL = few ? 5000 : 13500, turf = new InstancedMesh(bladeGeo, bladeMat, HILL);
  for (let i = 0; i < HILL; i++) {
    const side = rnd() < 0.5 ? -1 : 1, x = side * (1.95 + Math.pow(rnd(), 1.25) * 11), z = span(3.4, 10.6);
    o.position.set(x, hill(x, z) - 0.04, z);
    o.rotation.set(span(-0.3, 0.3), rnd() * 6.28, span(-0.4, 0.4));
    const tuft = 0.8 + 0.3 * Math.sin(x * 2.3 + z * 1.7) * Math.sin(x * 0.9 - z * 2.1);
    o.scale.set(1, span(0.2, 0.52) * tuft, 0.8);
    o.updateMatrix();
    turf.setMatrixAt(i, o.matrix);
    tint.copy(moss).lerp(rnd() < 0.84 ? straw : blush, rnd() * 0.7);
    // แสงโคมคู่แรกอาบหญ้ารอบ ๆ
    turf.setColorAt(i, tint.lerp(warm, 0.5 * Math.exp(-((Math.abs(x) - 2.75) ** 2 + (z - 4.6) ** 2) / 1.9)));
  }
  scene.add(turf);
  const BLADES = few ? 2000 : 5600, grass = new InstancedMesh(bladeGeo, bladeMat, BLADES);
  for (let i = 0; i < BLADES; i++) {
    const side = rnd() < 0.5 ? -1 : 1;
    o.position.set(side * (1.85 + Math.pow(rnd(), 1.7) * 11), 0, span(-54, 12.5));
    o.rotation.set(span(-0.25, 0.25), rnd() * 6.28, span(-0.3, 0.3));
    o.scale.set(1.15, span(0.22, 0.7), 0.7);
    o.updateMatrix();
    grass.setMatrixAt(i, o.matrix);
    grass.setColorAt(i, tint.copy(moss).lerp(rnd() < 0.7 ? straw : blush, rnd() * 0.5));
  }
  scene.add(grass);
  // ทุ่งฮิกันบานะ: ริมทางใช้ดอกละเอียด ไกลออกไปใช้ดอกหยาบ แบ่งเป็นช่วงตามทางเดิน ช่วงที่เดินผ่านแล้วไม่ต้องวาด
  const lilyMat = sway(new MeshBasicMaterial({ side: DoubleSide, vertexColors: true }), 0.06, true), fields = [];
  const taken = (x, z) => { for (let i = 0; i < 8; i++) if (Math.hypot(Math.abs(x) - 2.75, z - 4.6 + i * 6.3) < 0.62) return true; return Math.hypot(Math.abs(x) - 2.6, z) < 0.6 || [0, 1, 2, 3, 4, 5].some(i => Math.hypot(Math.abs(x) - 2.47, z + 9 + i * 6.6) < 0.5); };
  const sow = (geo, many, z0, z1, x0, x1, pow, s0, s1) => {
    const n = Math.round(many), m = new InstancedMesh(geo, lilyMat, n);
    for (let i = 0; i < n; i++) {
      let x, z, t = 0;
      do { x = (rnd() < 0.5 ? -1 : 1) * (x0 + Math.pow(rnd(), pow) * (x1 - x0)); z = span(z0, z1); } while (t++ < 12 && (taken(x, z) || Math.sin(x * 1.3 + z * 0.9) + Math.sin(x * 0.6 - z * 1.4) + span(-1.1, 1.1) < -0.35));
      const s = span(s0, s1);
      o.position.set(x, hill(x, z) - 0.04, z);
      o.rotation.set(span(-0.16, 0.16), rnd() * 6.28, span(-0.16, 0.16));
      o.scale.setScalar(s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      tint.setScalar(span(0.5, 1.05) * (1 - 0.35 * Math.min(1, Math.max(0, (Math.abs(x) - 4) / 9))));
      const lampGlow = Math.exp(-((Math.abs(x) - 2.75) ** 2 + (z - 4.6) ** 2) / 1.6);
      m.setColorAt(i, tint.lerp(warm.clone().setRGB(1.3, 0.8, 0.6), 0.6 * lampGlow));
    }
    scene.add(m);
    fields.push(m);
  };
  const fine = [0, 1, 2].map(() => plant({ florets: 7, petals: 6, segs: few ? 4 : 6, whiskers: 5, wsegs: 3, R: 0.24 })), coarse = plant({ florets: 6, petals: 5, segs: 3, whiskers: 2, wsegs: 2, R: 0.26, thin: 0.02 }), K = few ? 0.36 : 1;
  sow(fine[0], 150 * K, 5.6, 10.4, 2, 7.5, 1.1, 0.5, 0.8);
  sow(fine[1], 190 * K, 2.6, 6, 1.95, 9, 1.2, 0.55, 0.9);
  for (let i = 0; i < 4; i++) sow(fine[i % 3], 90 * K, 1.5 - (i + 1) * 14, 1.5 - i * 14, 1.9, 4.6, 1.3, 0.6, 1);
  for (let i = 0; i < 4; i++) sow(coarse, 620 * K, 3 - (i + 1) * 15, 3 - i * 15, 2.6, i ? 17 : 14, 1.1, 0.6, 1.05);

  const stone = mat(0x7f6f70, { map: stoneMap, bumpMap: stoneMap, bumpScale: 1.4, ground: 0.5 }), rock = stone, blots = [];
  // เสาโทริอิ
  const red = mat(0xc4141c, { map: lacquer }), ink = mat(0x170a0c), gold = mat(0xe8a95a), post3 = mat(0xc4141c, { map: lacquer, ground: 1.3 });
  const post = turned([[0.262, 0], [0.262, 0.6], [0.256, 1.6], [0.242, 2.8], [0.214, 3.9], [0.206, 4.2]]);
  const foot = turned([[0.31, -0.1], [0.325, 0.02], [0.315, 0.3], [0.3, 0.52], [0.268, 0.58], [0.25, 0.585]]), base = turned([[0.5, -0.1], [0.5, 0.02], [0.45, 0.1], [0.32, 0.135], [0, 0.14]]);
  const collar = turned([[0.2, 0], [0.275, 0.015], [0.29, 0.06], [0.275, 0.105], [0.2, 0.12]]);
  const nuki = rail([[-0.15, -0.12], [0.15, -0.12], [0.15, 0.12], [-0.15, 0.12]], 5.7, 0);
  const shimaki = rail([[-0.14, -0.19], [0.14, -0.22], [0.14, 0.22], [-0.14, 0.19]], 6.5, 0.3, 0.025);
  const kasagi = rail([[-0.12, -0.27], [0.06, -0.34], [0.2, 0], [0.06, 0.34], [-0.12, 0.27]], 7.1, 0.38, 0.03);
  const sign = paint(160, 224, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#2a0a0d"); g.addColorStop(0.5, "#16060a"); g.addColorStop(1, "#0b0305");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#d8973f"; c.lineWidth = 4; c.strokeRect(13, 13, w - 26, h - 26);
    c.fillStyle = "#ff4a3a"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = '700 84px "Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif';
    c.fillText("彼", w / 2, 72); c.fillText("岸", w / 2, 156);
  });
  const face = new PlaneGeometry(0.42, 0.58), faceMat = mat(0xffffff, { map: sign, rim: 0.1 });
  const inkParts = join([[foot, -2.32, 0, 0], [foot, 2.32, 0, 0], [kasagi, 0, 4.56, 0], [slab(0.58, 0.76, 0.12, 0.05), 0, 3.82, 0.1, 0.1]]);
  const redParts = join([[nuki, 0, 3.35, 0], [shimaki, 0, 4.3, 0], [collar, -2.18, 4.1, 0], [collar, 2.18, 4.1, 0], [slab(0.24, 0.66, 0.16), 0, 3.82, 0], ...[-2.52, -1.9, 1.9, 2.52].map(x => [slab(0.15, 0.1, 0.32, 0.03), x, 3.54, 0])]);
  const postParts = join([[post, -2.33, 0, 0, 0, 0, -0.035], [post, 2.33, 0, 0, 0, 0, 0.035]]), baseParts = join([[base, -2.33, 0, 0], [base, 2.33, 0, 0]]);
  const torii = (z, s) => {
    const g = new Group();
    add(g, postParts, post3, 0, 0, 0);
    add(g, redParts, red, 0, 0, 0);
    add(g, inkParts, ink, 0, 0, 0);
    add(g, baseParts, stone, 0, 0, 0);
    add(g, face, faceMat, 0, 3.82, 0.168).rotation.x = 0.1;
    g.position.z = z;
    g.scale.setScalar(s);
    scene.add(g);
    for (const x of [-2.33, 2.33]) blots.push([x * s, 0.13, z, 1.7]);
  };
  torii(0, 1.16);
  for (let i = 0; i < 6; i++) torii(-9 - i * 6.6, 1.06);

  // โคมหิน หนึ่งคู่ต่อหนึ่งบท ติดเมื่ออ่านถึง
  const lamps = [], PAIRS = 8;
  // หลังคาหกมุมโค้งแอ่น ปลายมุมเชิดม้วนขึ้น
  const cap = (() => {
    const A = 48, R = 9, pos = [], uv = [], idx = [];
    for (const under of [0, 1]) {
      const b0 = pos.length / 3;
      for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++) {
        const t = i / R, a = (j / A) * Math.PI * 2, corner = Math.pow(Math.abs(Math.cos(a * 3)), 5), r = 0.07 + t * (0.45 + 0.11 * corner * t), y = 0.3 * Math.pow(1 - t, 1.7) + 0.13 * corner * Math.pow(t, 4) - under * 0.065 * Math.min(1, t * 1.4);
        pos.push(Math.cos(a) * r, y, Math.sin(a) * r); uv.push(j / A * 3, t);
        if (i < R && j < A) { const b = b0 + i * (A + 1) + j, q = b + A + 1; under ? idx.push(b, q, b + 1, b + 1, q, q + 1) : idx.push(b, b + 1, q, b + 1, q + 1, q); }
      }
    }
    const row = R * (A + 1), low = (R + 1) * (A + 1);
    for (let j = 0; j < A; j++) idx.push(row + j, row + j + 1, low + row + j, row + j + 1, low + row + j + 1, low + row + j);
    const g = geometry(pos, idx, null, uv);
    g.computeVertexNormals();
    return g;
  })();
  const hex = (r, y, h) => { const g = new CylinderGeometry(r, r, h, 6, 1); return [g, 0, y, 0]; };
  const lampStone = join([
    [turned([[0.46, -0.3], [0.47, 0], [0.45, 0.07], [0.37, 0.12], [0.35, 0.17], [0.27, 0.22], [0.19, 0.27], [0.155, 0.34]])],
    [turned([[0.152, 0.3], [0.142, 0.48], [0.138, 0.62], [0.19, 0.65], [0.192, 0.7], [0.138, 0.73], [0.14, 0.88], [0.16, 1.02]])],
    [turned([[0.15, 0.98], [0.2, 1.02], [0.31, 1.09], [0.385, 1.13], [0.39, 1.165], [0.33, 1.185], [0, 1.19]])],
    ...[0, 1, 2, 3, 4, 5].map(i => [slab(0.05, 0.38, 0.05, 0.02), Math.cos(i * 1.0472) * 0.235, 1.36, Math.sin(i * 1.0472) * 0.235, 0, -i * 1.0472]),
    hex(0.26, 1.2, 0.05), hex(0.27, 1.53, 0.06), [cap, 0, 1.56, 0],
    [turned([[0.1, 1.82], [0.125, 1.86], [0.075, 1.9], [0.1, 1.94], [0.122, 1.99], [0.1, 2.05], [0.04, 2.1], [0, 2.135]], 20)]
  ]), lampFire = new CylinderGeometry(0.215, 0.215, 0.32, 6, 1, true);
  const shoji = paint(128, 128, (c, w) => {
    const g = c.createRadialGradient(64, 78, 6, 64, 70, 84);
    g.addColorStop(0, "#fffdf4"); g.addColorStop(0.45, "#ffdca8"); g.addColorStop(1, "#a8542c");
    c.fillStyle = g; c.fillRect(0, 0, w, w);
    c.fillStyle = "rgba(60,16,18,.8)"; for (const x of [40, 84]) c.fillRect(x, 0, 5, w); for (const y of [38, 86]) c.fillRect(0, y, w, 5);
  });
  tile(shoji, 6, 1);
  const lantern = (fire, stone = rock) => {
    const g = new Group();
    add(g, lampStone, stone, 0, 0, 0);
    add(g, lampFire, fire, 0, 1.36, 0);
    return g;
  };
  for (let i = 0; i < PAIRS; i++) {
    const fire = new MeshBasicMaterial({ color: 0x2a0a0c, map: shoji }), lights = [], pools = [];
    for (const x of [-2.75, 2.75]) {
      const g = lantern(fire);
      const h = halo(0xff6434, 4, 0);
      h.position.y = 1.4;
      g.add(h);
      lights.push(h.material);
      g.position.set(x, hill(x, 4.6 - i * 6.3), 4.6 - i * 6.3);
      g.rotation.y = x * 0.1;
      scene.add(g);
      blots.push([x, g.position.y + 0.05, g.position.z, 1.9]);
      // แสงอุ่นที่ตกบนพื้นทางเดิน
      const pool = add(scene, new PlaneGeometry(5.4, 5.4), new MeshBasicMaterial({ map: glow, color: 0xff4a24, opacity: 0, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }), x * 0.8, 0.15, g.position.z + 0.3);
      pool.rotation.x = -Math.PI / 2;
      pools.push(pool.material);
    }
    lamps.push({ fire, lights, pools, on: 0, goal: i ? 0 : 1 }); // คู่แรกติดตั้งแต่เปิดหน้า
  }

  // ศาลเจ้าปลายทาง
  // กระเบื้องลอนซ้อนเป็นชั้น เงาใต้ขอบแต่ละแผ่น
  const shrine = new Group(), wall = mat(0x3d0d12, { map: lacquer }), tiles = paint(64, 64, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "#100608"); g.addColorStop(0.2, "#2c1518"); g.addColorStop(0.46, "#6a3a3c"); g.addColorStop(0.74, "#2c1518"); g.addColorStop(1, "#100608");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    const d = c.createLinearGradient(0, 0, 0, h);
    d.addColorStop(0, "rgba(255,150,130,.2)"); d.addColorStop(0.3, "rgba(255,150,130,0)"); d.addColorStop(0.72, "rgba(20,6,22,0)"); d.addColorStop(1, "rgba(20,6,22,.62)");
    c.fillStyle = d; c.fillRect(0, 0, w, h);
  }), roofMat = mat(0xffffff, { side: DoubleSide, map: tiles, rim: 0.4 }), ridge = mat(0x2b1518, { rim: 0.45 });
  const lamplit = paint(128, 128, (c, w) => { const g = c.createRadialGradient(64, 82, 6, 64, 74, 92); g.addColorStop(0, "#fff6dc"); g.addColorStop(0.5, "#ffcf94"); g.addColorStop(1, "#b5633c"); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const paper = new MeshBasicMaterial({ color: 0xffd9a8, map: lamplit, fog: false }), redBits = [], wallBits = [], ridgeBits = [], stoneBits = [];
  const roof = (w, d, h, y) => {
    const top = (x, z) => { const e = Math.max(Math.abs(x), Math.abs(z)); return new Vector3(x * w, y + h * Math.pow(1 - e, 1.55) + 0.75 * Math.pow(Math.abs(x * z), 3.4), z * d); };
    const g = new PlaneGeometry(2, 2, 44, 44), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getY(i), v = top(x, -z);
      uv.setXY(i, Math.abs(x) > Math.abs(z) ? z * d * 1.8 : x * w * 1.8, Math.max(Math.abs(x), Math.abs(z)) * -11);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    add(shrine, g, roofMat, 0, 0, 0);
    // ใต้ชายคา ขอบชายคาโค้งตามหลังคา และสันมุมทั้งสี่
    add(shrine, g, wall, 0, -0.26, 0).scale.set(0.97, 1, 0.97);
    const tube = (pts, r, list, closed) => list.push([new TubeGeometry(new CatmullRomCurve3(pts, closed), closed ? 120 : 20, r, 7, closed)]);
    const rim = q => { const out = [], n = 14; for (let i = 0; i < n; i++) out.push(top(-q + (2 * q * i) / n, q)); for (let i = 0; i < n; i++) out.push(top(q, q - (2 * q * i) / n)); for (let i = 0; i < n; i++) out.push(top(q - (2 * q * i) / n, -q)); for (let i = 0; i < n; i++) out.push(top(-q, -q + (2 * q * i) / n)); return out; };
    tube(rim(1), 0.085, ridgeBits, true);
    tube(rim(0.975).map(v => (v.y -= 0.17, v)), 0.1, redBits, true);
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) tube(Array.from({ length: 10 }, (_, i) => { const t = 0.05 + (i / 9) * 0.97, v = top(Math.min(1, t) * a, Math.min(1, t) * b); v.y += 0.07 + (i === 9 ? 0.09 : 0); return v; }), 0.115, ridgeBits);
    // จันทันเรียงใต้ชายคาด้านหน้า
    for (let i = 0, n = Math.round(w * 3); i <= n; i++) { const v = top((i / n) * 1.84 - 0.92, 0.9); redBits.push([slab(0.09, 0.1, d * 0.34, 0.03), v.x, v.y - 0.3, v.z - d * 0.12, 0.16]); }
  };
  stoneBits.push([slab(17, 0.9, 11, 0.14), 0, 0.45, 0]);
  for (let i = 0; i < 5; i++) stoneBits.push([slab(5, 0.2, 0.52, 0.06), 0, 0.8 - i * 0.18, 5.7 + i * 0.45]);
  const storey = (w, d, h, y, n) => {
    wallBits.push([slab(w, h, d, 0.06), 0, y + h / 2, 0]);
    const z = d / 2 + 0.25, column = turned([[0.23, 0], [0.235, 0.1], [0.175, 0.16], [0.18, h * 0.5], [0.165, h - 0.24], [0.24, h - 0.16], [0.25, h]], 18);
    for (let i = 0; i <= n; i++) redBits.push([column, -w / 2 + (w * i) / n, y, z]);
    redBits.push([rail([[-0.09, -0.08], [0.09, -0.08], [0.09, 0.08], [-0.09, 0.08]], w + 0.7, 0), 0, y + h * 0.86, z]);
    // ระเบียงเตี้ยหน้าห้อง เว้นช่องกลาง
    for (const s of [-1, 1]) { const long = w / 2 - w / n / 2 + 0.6, x = s * (w / n / 2 + long / 2); for (const k of [0.24, 0.5]) redBits.push([slab(long, 0.07, 0.07, 0.03), x, y + k, z + 0.62]); for (let i = 0; i <= 4; i++) redBits.push([slab(0.08, 0.56, 0.08, 0.03), x + (i / 4 - 0.5) * (long - 0.1), y + 0.28, z + 0.62]); }
    for (let i = 0; i < n; i++) {
      const cx = -w / 2 + (w * (i + 0.5)) / n, cw = w / n - 0.7;
      add(shrine, new PlaneGeometry(cw, h * 0.62), paper, cx, y + h * 0.46, d / 2 + 0.07);
      for (const k of [-0.25, 0, 0.25]) wallBits.push([slab(0.05, h * 0.62, 0.05, 0.02), cx + cw * k, y + h * 0.46, d / 2 + 0.12]);
      for (const k of [0.3, 0.46, 0.62]) wallBits.push([slab(cw, 0.05, 0.05, 0.02), cx, y + h * k, d / 2 + 0.12]);
    }
  };
  storey(11, 6.4, 3, 0.9, 5);
  roof(8.4, 5.8, 2.5, 3.95);
  storey(6.6, 3.8, 1.7, 5.2, 3);
  roof(5.6, 3.9, 2.6, 6.95);
  add(shrine, turned([[0.34, 9.3], [0.3, 9.5], [0.16, 9.6], [0.13, 9.72], [0.22, 9.8], [0.12, 9.88], [0.24, 10.02], [0.27, 10.16], [0.2, 10.34], [0.07, 10.48], [0, 10.62]], 24), gold, 0, 0, 0);
  add(shrine, join(redBits), red, 0, 0, 0);
  add(shrine, join(wallBits), wall, 0, 0, 0);
  add(shrine, join(ridgeBits), ridge, 0, 0, 0);
  add(shrine, join(stoneBits), mat(0x6f5f61, { map: stoneMap }), 0, 0, 0);
  tiles.wrapS = tiles.wrapT = RepeatWrapping;
  const hearth = halo(0xff4a2a, 17, 0.4);
  hearth.position.set(0, 3, 5);
  shrine.add(hearth);
  shrine.position.z = -63;
  scene.add(shrine);

  // ต้นไม้ดำใบแดงเลือด ใช้รูปทรงร่วมกันทั้งสวน
  const wood = { pos: [], nor: [], idx: [], uv: [] }, clumps = [];
  const trunk = new CatmullRomCurve3([new Vector3(0, -0.3, 0), new Vector3(0.22, 0.7, 0.05), new Vector3(-0.08, 1.5, 0), new Vector3(0.12, 2.1, 0)]);
  limb(trunk, 0.4, 0.25, wood, 0.95);
  knot(trunk.getPointAt(1), 0.25, wood);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.57 + 0.5, dir = new Vector3(Math.cos(a) * 0.95, span(0.55, 0.95), Math.sin(a) * 0.95).normalize();
    grow(trunk.getPointAt(span(0.86, 1)), dir, span(1.15, 1.4), 0.19, 2, wood, clumps);
  }
  grow(trunk.getPointAt(1), new Vector3(0.08, 1, 0).normalize(), 1.1, 0.2, 2, wood, clumps);
  const woodGeo = geometry(wood.pos, wood.idx, wood.nor, wood.uv), woodMat = mat(0x4a3536, { map: barkMap, bumpMap: barkMap, bumpScale: 0.9, ground: 1.6, rim: 0.4 }), light = new Vector3(0.35, 0.8, 0.5).normalize(), off = new Vector3();
  // พวงใบเมเปิลแดง: วาดใบซ้อนกัน หนึ่งแผ่นแทนใบหลายสิบใบ
  const puff = paint(512, 512, (c, w) => {
    const blossom = (x, y, r, deep) => {
      c.save(); c.translate(x, y); c.rotate(rnd() * 6.28); c.scale(1, span(0.66, 1));
      for (const [turn, long] of [[-2.3, 0.6], [2.3, 0.6], [-1.5, 0.82], [1.5, 0.82], [-0.72, 0.96], [0.72, 0.96], [0, 1.08]]) {
        c.save(); c.rotate(turn); c.scale(long, long);
        const g = c.createRadialGradient(0, 0, r * 0.1, 0, 0, r), k = Math.round(255 - deep * 60);
        g.addColorStop(0, `rgb(${k - 70},${k - 90},${k - 90})`); g.addColorStop(0.35, `rgb(${k - 20},${k - 34},${k - 34})`); g.addColorStop(1, `rgb(${k},${k - 6},${k - 10})`);
        c.fillStyle = g;
        c.beginPath(); c.moveTo(-r * 0.1, r * 0.06); c.bezierCurveTo(-r * 0.26, -r * 0.36, -r * 0.2, -r * 0.62, 0, -r); c.bezierCurveTo(r * 0.2, -r * 0.62, r * 0.26, -r * 0.36, r * 0.1, r * 0.06); c.fill(); c.restore();
      }
      c.restore();
    };
    // เงาบาง ๆ ใต้ดอกแต่ละดอก ขอบช่อเว้าแหว่งไม่กลมดิก
    c.shadowColor = "rgba(20,0,2,.7)"; c.shadowBlur = 16; c.shadowOffsetY = 5;
    for (let i = 0; i < 74; i++) { const u = i / 74, a = i * 2.4, edge = 0.8 + 0.2 * Math.cos(a * 3 + 1) + 0.1 * Math.cos(a * 5), d = Math.sqrt(rnd()) * (212 - u * 50) * edge; blossom(w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d, span(44, 68), Math.max(0, 0.9 - u * 1.3)); }
  });
  puff.anisotropy = 4;
  const puffGeo = new PlaneGeometry(1, 1, 2, 2), pp = puffGeo.attributes.position;
  for (let i = 0; i < pp.count; i++) pp.setZ(i, -0.42 * (pp.getX(i) ** 2 + pp.getY(i) ** 2));
  const bloomMat = sway(new MeshBasicMaterial({ side: DoubleSide, map: puff, alphaTest: 0.45, alphaToCoverage: !few }), 0.02, false, true), petalled = sway(new MeshBasicMaterial({ side: DoubleSide }), 0.028);
  const bloom = (geo, material, each, size, wide, clumps) => {
    const m = new InstancedMesh(geo, material, clumps.length * each), c0 = new Vector3(0, 2.9, 0), away = new Vector3();
    let n = 0;
    for (let i = 0; i < each; i++) for (const [c, r] of clumps) {
      // จุดบนผิวก้อนกลม หันออกด้านนอก ทรงพุ่มจึงฟูเป็นก้อนเมฆ
      off.set(bell(), bell() * 0.75, bell()).multiplyScalar(r * wide);
      o.position.copy(c).add(off);
      away.copy(o.position).sub(c0).normalize().multiplyScalar(0.7).addScaledVector(off, 1.1 / r).add(ray0.set(span(-0.8, 0.8), span(-0.4, 0.9), span(-0.8, 0.8)));
      o.up.set(0, 1, 0);
      o.lookAt(o.position.x + away.x, o.position.y + away.y, o.position.z + away.z);
      o.rotateZ(rnd() * 6.28);
      o.scale.setScalar(span(0.75, 1.3) * size);
      o.updateMatrix();
      m.setMatrixAt(n, o.matrix);
      const lit = 0.3 + (off.dot(light) / r) * 0.44 + (c.y - 3) * 0.2 + 0.05 + span(-0.05, 0.05);
      lit < 0.5 ? tint.copy(dark).lerp(mid, Math.max(0, lit * 2)) : tint.copy(mid).lerp(pale, Math.min(1, lit * 2 - 1));
      m.setColorAt(n++, tint);
    }
    return m;
  };
  const ray0 = new Vector3();
  const near = bloom(puffGeo, bloomMat, few ? 6 : 9, 0.62, 1.05, clumps), rough = bloom(puffGeo, bloomMat, few ? 5 : 7, 0.68, 1.05, clumps), loose = bloom(flower(5, 0.07, KITE), petalled, few ? 4 : 10, 1, 1.6, clumps);
  const trees = [];
  [[-6.6, -2.5, 1.55, 0.4], [7.2, -4, 1.7, 2.4], [-6.4, -13, 1.4, 1.2], [6.6, -17, 1.45, 3.6], [-7, -24, 1.5, 5], [6.5, -29, 1.4, 0.9], [-6.5, -36, 1.45, 2.8], [7, -41, 1.5, 4.4], [-9.5, -51, 1.7, 0.2], [9.8, -53, 1.75, 3.1], [-15, -9, 1.7, 2], [15.5, -12, 1.8, 5.2]].forEach(([x, z, s, r], i) => {
    const g = new Group();
    g.add(new Mesh(woodGeo, woodMat));
    for (const from of i < 2 ? [near, loose] : [rough]) {
      const b = new InstancedMesh(from.geometry, from.material, from.count);
      b.instanceMatrix = from.instanceMatrix;
      b.instanceColor = from.instanceColor;
      g.add(b);
    }
    blots.push([x, 0.02, z, 5.2 * s]);
    g.position.set(x, 0, z);
    g.rotation.y = r;
    g.scale.setScalar(s);
    scene.add(g);
    trees.push(g);
  });
  // เงานุ่มใต้ฐาน ของทุกชิ้นจึงดูวางอยู่บนพื้นจริง
  const blot = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: glow, color: 0x0b0308, transparent: true, opacity: 0.95, depthWrite: false }), blots.length);
  blots.forEach(([x, y, z, size], i) => { o.position.set(x, y, z); o.rotation.set(0, 0, 0); o.scale.setScalar(size); o.updateMatrix(); blot.setMatrixAt(i, o.matrix); });
  scene.add(blot);

  // ประกายไฟจากโคม หมอก และโคมลอยตอนจุดโคมครบ
  const SPARKS = few ? 40 : 90, sparkPos = new Float32Array(SPARKS * 3), sparks = [], sparkGeo = new BufferGeometry();
  for (let i = 0; i < SPARKS; i++) sparks.push({ home: i % PAIRS, x: 0, y: -9, z: 0, life: span(0, 4), t: span(0, 9) });
  sparkGeo.setAttribute("position", new BufferAttribute(sparkPos, 3));
  const sparkle = new Points(sparkGeo, new PointsMaterial({ map: glow, color: 0xffb060, size: 0.16, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }));
  sparkle.frustumCulled = false;
  scene.add(sparkle);
  const mist = [];
  for (let i = 0; i < (few ? 5 : 11); i++) {
    const m = new Sprite(new SpriteMaterial({ map: glow, color: 0xa81a1c, opacity: 0.12, transparent: true, depthWrite: false }));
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

  // ภาพฉากหน้าที่วางซ้อนบนเนื้อหา แต่ละช่วงระหว่างบทใช้ไม่ซ้ำกัน ปั้นละเอียดแล้วถ่ายเป็นภาพครั้งเดียว
  const cutouts = all => {
    const out = {};
    if (all) model(out);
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
  const model = out => {
    const set = new Scene(), eye = new PerspectiveCamera(28, 1, 0.1, 60), K = 1;
    const real = (color, rough, more) => new MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...more });
    const sun = new DirectionalLight(0xffe2d4, 2.5), rim = new DirectionalLight(0xff6a50, 2.6), ember = new PointLight(0xff8f45, 13, 5);
    sun.position.set(3, 6, 8); rim.position.set(5, 6, -5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.radius = 3; sun.shadow.bias = -0.002; sun.shadow.normalBias = 0.02;
    Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
    set.add(new HemisphereLight(0xffcfc0, 0x2a080c, 0.95), sun, rim, ember);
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
    const speck = (w, h, base, marks) => paint(w, h, c => { c.fillStyle = base; c.fillRect(0, 0, w, h); marks(c, w, h); });
    const petalReal = real(0xffffff, 0.5, { side: DoubleSide, emissive: 0x4a0408, emissiveIntensity: 0.7 }), looseGeo = ribbon(0.34, 0.026);
    const many = (geo, material, list) => {
      const m = new InstancedMesh(geo, material, list.length);
      list.forEach(([p, rx, ry, rz, size, color], i) => {
        o.position.copy(p); o.rotation.set(rx, ry, rz); o.scale.setScalar(size); o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
        m.setColorAt(i, tint.setHex(color));
      });
      return m;
    };
    const shade = [0xe0141c, 0xb80a14, 0xff3a2c, 0x8a0610];
    const loose = (n, x0, x1, y0, y1) => many(looseGeo, petalReal, Array.from({ length: n }, () => [new Vector3(span(x0, x1), span(y0, y1), span(-0.5, 1.4)), rnd() * 6.28, rnd() * 6.28, rnd() * 6.28, span(0.6, 1.2), shade[(rnd() * 4) | 0]]));
    const V = (x, y, z) => new Vector3(x, y, z);
    // ช่อฮิกันบานะแบบละเอียด: [ตำแหน่งดอก, ขนาด, แกนที่ดอกหัน, โคนก้าน]
    const redMat = real(0xffffff, 0.42, { vertexColors: true, side: DoubleSide, emissive: 0x6a0206, emissiveIntensity: 0.6 }), stalk = real(0x3a4a22, 0.6), thorn = real(0x5a1218, 0.6);
    const blooms = list => list.flatMap(([at3, size, axis, root]) => {
      const out = { pos: [], col: [], idx: [] }, up = (axis || V(span(-0.25, 0.25), 1, span(0.05, 0.45))).clone().normalize(), m = new Matrix4();
      o.position.copy(at3); o.quaternion.setFromUnitVectors(UP, up); o.scale.setScalar(1); o.updateMatrix(); m.copy(o.matrix);
      lily(out, m, { florets: 7, petals: 6, segs: 18, cols: 4, whiskers: 6, wsegs: 9, R: size, thin: 0.0085 });
      const g = geometry(out.pos, out.idx);
      g.setAttribute("color", new BufferAttribute(new Float32Array(out.col), 3)); g.computeVertexNormals();
      const all = [new Mesh(g, redMat), add(new Group(), new SphereGeometry(size * 0.11, 14, 10), thorn, at3.x, at3.y, at3.z)];
      if (root) { const low = at3.clone().addScaledVector(up, -0.5 * size); all.push(new Mesh(new TubeGeometry(new CatmullRomCurve3([root, root.clone().lerp(low, 0.5).add(V(span(-0.12, 0.12), 0, 0)), low, at3]), 40, 0.02 + size * 0.026, 9), stalk)); }
      return all;
    });
    // ใบเรียวยาวเข้มที่โคนกอ
    const reeds = (n, x0, x1, y, high) => {
      const pos = [], idx = [];
      for (let i = 0; i < n; i++) {
        const x = span(x0, x1), z = span(-0.8, 0.9), h = high * span(0.5, 1.1), lean = span(-0.55, 0.55) * h, w = span(0.025, 0.055), b = pos.length / 3;
        for (let k = 0; k <= 8; k++) { const t = k / 8, ww = w * (1 - t * t * 0.96); pos.push(x + lean * t * t - ww, y + h * (t - 0.22 * t * t * t), z + 0.1 * t, x + lean * t * t + ww, y + h * (t - 0.22 * t * t * t), z + 0.1 * t + ww * 0.7); if (k < 8) { const q = b + k * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
      }
      const g = geometry(pos, idx); g.computeVertexNormals();
      return new Mesh(g, real(0x1d2a1c, 0.5, { side: DoubleSide }));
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
    const front = blooms([[V(-0.55, 0.62, 0.3), 0.74, null, V(-0.95, -3, 0.3)], [V(0.85, -0.25, 0.5), 0.8, V(0.3, 1, 0.4), V(0.2, -3, 0.5)], [V(-0.95, -0.95, 1), 0.7, V(-0.15, 1, 0.5), V(-0.8, -3, 0.9)], [V(2.05, -1.15, 0.2), 0.66, V(0.45, 1, 0.3), V(1.1, -3, 0.2)], [V(0.35, -1.5, 1.1), 0.62, V(0.1, 1, 0.6), V(0.2, -3, 1)], [V(-2.75, -1.35, 0.9), 0.62, V(-0.3, 1, 0.5), V(-2.4, -3, 0.8)], [V(1.35, -2.1, 0.9), 0.5, null, V(1.2, -3, 0.8)]]);
    shoot("bough", 1400, 1200, [lamp, shine, ...front, reeds(46, -3.1, 1.9, -3.05, 1.7), loose(14, 0, 2.8, -1.6, 2.2)]);
    ember.intensity = 0;
    // กอดอกสูงมุมขวาของหน้าแรก
    shoot("twig", 1400, 1300, [...blooms([[V(1.75, 1.35, 0.2), 0.8, V(-0.15, 1, 0.4), V(2.35, -3.4, 0.1)], [V(-0.15, 0.55, 0.5), 0.72, V(-0.35, 1, 0.35), V(1.5, -3.4, 0.4)], [V(2.55, 0.05, 0.6), 0.62, V(0.25, 1, 0.5), V(2.6, -3.4, 0.5)], [V(1.05, -0.55, 0.9), 0.66, V(-0.1, 1, 0.55), V(1.7, -3.4, 0.7)], [V(-1.35, -0.85, 0.3), 0.55, V(-0.45, 1, 0.3), V(0.6, -3.4, 0.3)]]), loose(9, -2.9, 0.6, -0.6, 2.4)]);
    // ทุ่งดอกมุมขวาล่าง
    const patch = [];
    for (let i = 0; i < 15; i++) { const x = -1.7 + ((i * 0.618) % 1) * 4.6, high = -2.05 + (x + 1.7) * 0.42 + (i % 4) * 0.36, z = 0.9 - (i % 4) * 0.45; patch.push([V(x, high, z), span(0.44, 0.62), null, V(x + span(-0.2, 0.2), -3, z)]); }
    shoot("bush", 1200, 1000, [...blooms(patch), reeds(80, -1.8, 3.1, -2.75, 1.9), loose(12, -2.8, 1.6, -1.8, 1.8)]);
    // บานประตูโชจิ เงาฮิกันบานะทาบบนกระดาษ
    const lacquer = real(0x1c0a0d, 0.42, { map: speck(256, 256, "#ffffff", (c, w, h) => { for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(20,4,10,${span(0.05, 0.3)})`; c.fillRect(rnd() * w, 0, span(1, 3), h); } }) });
    // ลายฮิกันบานะ: กลีบม้วนออกสองข้าง เกสรโค้งขึ้น
    const crest = (c, x, y, size, fill) => {
      c.save(); c.translate(x, y); c.fillStyle = c.strokeStyle = fill; c.lineCap = "round"; c.lineWidth = Math.max(1, size * 0.045);
      for (const side of [1, -1]) {
        c.save(); c.scale(side, 1);
        for (let i = 0; i < 5; i++) { const k = size * (0.94 - (i === 4 ? 0.2 : 0)); c.save(); c.rotate(0.5 - i * 0.42); c.beginPath(); c.moveTo(0, -k * 0.03); c.bezierCurveTo(k * 0.3, k * 0.1, k * 0.62, -k * 0.34, k * 0.9, -k * 0.2); c.bezierCurveTo(k * 1.06, -k * 0.1, k * 0.98, k * 0.1, k * 0.84, k * 0.06); c.bezierCurveTo(k * 0.98, -k * 0.02, k * 0.92, -k * 0.12, k * 0.8, -k * 0.13); c.bezierCurveTo(k * 0.6, -k * 0.14, k * 0.36, k * 0.22, 0, k * 0.05); c.fill(); c.restore(); }
        for (let i = 0; i < 4; i++) { const e = size * (1.34 - i * 0.34), t = -size * (0.5 + i * 0.3); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(e * 0.9, t * 0.25, e, t); c.stroke(); c.beginPath(); c.arc(e, t, size * 0.05, 0, 7); c.fill(); }
        c.restore();
      }
      c.restore();
    };
    const screen = paint(700, 800, (c, w, h) => {
      const g = c.createRadialGradient(w * 0.7, h * 0.62, 40, w * 0.6, h * 0.55, 640);
      g.addColorStop(0, "#ffb08a"); g.addColorStop(0.4, "#d8362a"); g.addColorStop(1, "#4a060c");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 700; i++) { c.strokeStyle = `rgba(255,240,220,${span(0.03, 0.14)})`; c.lineWidth = span(0.6, 1.6); const x = rnd() * w, y = rnd() * h; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + span(-20, 20), y + span(-20, 20), x + span(-46, 46), y + span(-46, 46)); c.stroke(); }
      c.filter = "blur(3px)"; c.lineCap = "round";
      for (const [x, y, size, lean] of [[190, 300, 122, 40], [430, 190, 140, -30], [600, 420, 112, 26], [330, 520, 96, -44], [80, 560, 92, 20], [520, 640, 84, -16]]) { c.strokeStyle = "rgba(28,2,8,.72)"; c.lineWidth = 9; c.beginPath(); c.moveTo(x + lean, h + 10); c.quadraticCurveTo(x + lean, (y + h) / 2, x, y); c.stroke(); crest(c, x, y, size, "rgba(28,2,8,.74)"); }
    });
    const door = [add(new Group(), new PlaneGeometry(3.1, 3.55), new MeshBasicMaterial({ map: screen }), 0, 0.6, 0)];
    const bar = (w, h, d, x, y, z) => { door.push(add(new Group(), new BoxGeometry(w, h, d), lacquer, x, y, z)); };
    for (const x of [-1.62, 1.62]) bar(0.22, 4.98, 0.2, x, 0, 0.05);
    for (const y of [2.38, -1.2, -2.38]) bar(3.1, 0.22, 0.2, 0, y, 0.05);
    bar(3.1, 1.1, 0.06, 0, -1.8, 0);
    for (let i = 1; i < 4; i++) bar(0.05, 3.5, 0.07, -1.55 + i * 0.775, 0.6, 0.05);
    for (let i = 1; i < 6; i++) bar(3.1, 0.05, 0.06, 0, -1.1 + i * 0.57, 0.05);
    door.push(add(new Group(), new PlaneGeometry(2.7, 0.76), real(0xffffff, 0.5, { map: paint(710, 200, (c, w, h) => { c.fillStyle = "#140508"; c.fillRect(0, 0, w, h); c.strokeStyle = "#a8292a"; c.lineWidth = 4; c.strokeRect(6, 6, w - 12, h - 12); for (let i = 0; i < 9; i++) crest(c, 50 + i * 76 + span(-10, 10), span(50, 150), span(18, 38), i % 3 ? "#d4161f" : "#ff6a54"); }) }), 0, -1.8, 0.04));
    shoot("door", 700, 1000, door);

    // โคมกระดาษแดงแขวนยาว
    const spin = [];
    for (let i = 0; i <= 90; i++) { const u = i / 90, a = u * Math.PI; spin.push(new Vector2(0.34 + 0.62 * Math.pow(Math.sin(a), 0.62) + 0.022 * Math.abs(Math.sin(u * Math.PI * 13)), -0.98 + u * 1.96)); }
    const silk = paint(1024, 512, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#5a060e"); g.addColorStop(0.34, "#d01a1c"); g.addColorStop(0.62, "#ff5a34"); g.addColorStop(1, "#8a0c14");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 13; i++) { c.fillStyle = "rgba(70,6,18,.5)"; c.fillRect(0, (i / 13) * h - 2, w, 4); }
      for (const x of [0, 0.5, 1]) { c.save(); c.translate(x * w, h * 0.5); c.scale(0.62, 1); crest(c, 0, 26, 132, "#1a0508"); c.restore(); }
    });
    const lampRed = new Mesh(new LatheGeometry(spin, 60), real(0xffffff, 0.6, { map: silk, emissive: 0xffffff, emissiveMap: silk, emissiveIntensity: 0.62 })), black = real(0x241015, 0.35), brass = real(0xe0a04c, 0.32, { emissive: 0x5a2c08 }), crimson = real(0xc3283f, 0.7, { emissive: 0x3a0610 });
    lampRed.position.y = -0.85; lampRed.rotation.y = Math.PI;
    const chochin = [lampRed], put = (geo, m, x, y, z = 0) => { const k = add(new Group(), geo, m, x, y, z); chochin.push(k); return k; };
    for (const [y, r] of [[0.18, 0.4], [-1.88, 0.4]]) { put(new CylinderGeometry(r, r, 0.14, 36), black, 0, y); put(new CylinderGeometry(r + 0.012, r + 0.012, 0.03, 36), brass, 0, y); }
    put(new CylinderGeometry(0.028, 0.028, 2.6, 8), black, 0, 1.5);
    for (let i = 0; i < 15; i++) { const a = i * 2.4, k = put(new CylinderGeometry(0.013, 0.018, 0.42, 5), crimson, Math.cos(a) * 0.06, -2.24, Math.sin(a) * 0.06); k.rotation.z = Math.cos(a) * 0.08; }
    put(new SphereGeometry(0.09, 14, 10), brass, 0, -2.01);
    const flame = halo(0xff6a34, 3.4, 0.36);
    flame.position.set(0, -0.85, -0.9);
    shoot("chochin", 500, 1100, [flame, ...chochin]);

    // ร่มญี่ปุ่นมองจากด้านบน หมุนในหน้าเว็บ
    const RIBS = 40, cone = new ConeGeometry(2.38, 0.95, RIBS * 2, 1, true).rotateX(Math.PI / 2).toNonIndexed(), cp = cone.attributes.position, cuv = cone.attributes.uv;
    for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i), step = Math.round((Math.atan2(y, x) / (Math.PI * 2)) * RIBS * 2); if (Math.abs(step) % 2) cp.setXYZ(i, x * 0.975, y * 0.975, cp.getZ(i) - 0.07 * Math.hypot(x, y) / 2.38); cuv.setXY(i, 0.5 + x / 4.8, 0.5 + y / 4.8); }
    cone.computeVertexNormals();
    const oil = paint(1024, 1024, (c, w) => {
      const m = w / 2, ring = (r, color) => { c.fillStyle = color; c.beginPath(); c.arc(m, m, r * w, 0, 7); c.fill(); };
      ring(0.5, "#7a0a12"); ring(0.468, "#14060a"); ring(0.36, "#c4141c"); ring(0.2, "#14060a"); ring(0.12, "#a80f18"); ring(0.075, "#e8a95a");
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, d = i % 2 ? 0.318 : 0.305; crest(c, m + Math.cos(a) * d * w, m + Math.sin(a) * d * w, i % 2 ? 34 : 52, "#14060a"); }
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2; crest(c, m + Math.cos(a) * 0.415 * w, m + Math.sin(a) * 0.415 * w, 30, "#e0202a"); }
    });
    const parasol = [new Mesh(cone, real(0xffffff, 0.55, { map: oil, side: DoubleSide, emissive: 0xffffff, emissiveMap: oil, emissiveIntensity: 0.22 }))];
    for (let i = 0; i < RIBS; i++) { const a = (i / RIBS) * Math.PI * 2, k = new Mesh(new CylinderGeometry(0.009, 0.013, 2.56, 5), black), arm = new Group(); k.rotation.z = Math.PI / 2; k.rotation.y = 0; k.position.set(1.19, 0, 0.012); const lean = new Group(); lean.add(k); lean.rotation.y = 0.38; lean.position.z = 0.475; k.position.x = 1.28; arm.add(lean); arm.rotation.z = a; parasol.push(arm); }
    parasol.push(add(new Group(), new CylinderGeometry(0.13, 0.2, 0.3, 24).rotateX(Math.PI / 2), black, 0, 0, 0.56), add(new Group(), new SphereGeometry(0.1, 18, 12), brass, 0, 0, 0.74));
    shoot("parasol", 1000, 1000, parasol);

    // นกกระเรียนกระดาษ สองสี
    const washi = (base, ink) => paint(256, 256, (c, w) => { c.fillStyle = base; c.fillRect(0, 0, w, w); for (let i = 0; i < 16; i++) crest(c, (i % 4) * 64 + 32, ((i / 4) | 0) * 64 + 32, i % 2 ? 24 : 15, ink); });
    const crane = (base, inkColor, lift) => {
      const pos = [], uv = [], tri = (...p) => { for (const q of p) { pos.push(...q); uv.push(q[0] * 0.42 + 0.5, (q[1] + q[2]) * 0.42 + 0.5); } };
      const F = [0.5, -0.02, 0], B = [-0.5, -0.02, 0], K = [0, -0.5, 0], N = [1.3, 0.92, 0], T = [-1.45, 0.78, 0];
      for (const z of [1, -1]) {
        const S = [0, 0.1, 0.2 * z], W = [-0.15, lift, 1.75 * z], M = [0.12, 0.12 + lift * 0.42, 0.85 * z];
        tri(F, S, K); tri(S, B, K);
        tri([0.44, 0.02, 0.1 * z], M, [-0.44, 0.02, 0.1 * z]); tri([0.44, 0.02, 0.1 * z], W, M); tri(M, W, [-0.44, 0.02, 0.1 * z]);
        tri(F, [0.36, -0.28, 0.07 * z], N); tri(F, [0.3, 0.05, 0.07 * z], N);
        tri(B, [-0.34, -0.28, 0.07 * z], T); tri(B, [-0.28, 0.05, 0.07 * z], T);
        tri(N, [1.17, 0.7, 0.05 * z], [1.68, 0.62, 0]);
      }
      const g = new BufferGeometry();
      g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
      g.computeVertexNormals();
      const m = new Mesh(g, real(0xffffff, 0.62, { map: washi(base, inkColor), side: DoubleSide, emissive: 0x6a1814, emissiveIntensity: 0.6 }));
      m.rotation.set(0.95, -0.5, 0.12); m.scale.setScalar(1.36); m.position.y = -0.1;
      return m;
    };
    shoot("crane", 760, 640, [crane("#ffe9e0", "#c4101a", 0.8)]);
    shoot("crane2", 760, 640, [crane("#c4101a", "#1a0508", 0.25)]);

    // ม่านด้ายแดงร้อยดอก ปลายห้อยกระดิ่งทองกับพู่ ริมนอกยาว ด้านในสั้น
    const veil = [], drops = [], threadMat = real(0xc0101a, 0.7, { emissive: 0x3a0408 });
    for (let i = 0; i < 10; i++) {
      const x = -3.2 + i * 0.66 + span(-0.06, 0.06), len = 4.5 * Math.pow(1 - i / 11.5, 0.7) * (i % 2 ? 0.7 : 1.02), z = (i % 3) * 0.35 - 0.4, size = 0.36 - i * 0.012;
      veil.push(new Mesh(new TubeGeometry(new CatmullRomCurve3([V(x, 2.8, z), V(x + 0.03, 2.8 - len * 0.5, z), V(x, 2.7 - len, z)]), 30, 0.013, 6), threadMat));
      for (let y = 0.3 + (i % 3) * 0.24; y < len - 0.3; y += 0.8) drops.push([V(x, 2.7 - y, z + 0.06), size * span(0.9, 1.1), V(span(-0.5, 0.5), span(-0.2, 0.5), 1), null]);
      veil.push(add(new Group(), new SphereGeometry(0.075, 18, 12), brass, x, 2.66 - len, z), add(new Group(), new ConeGeometry(0.06, 0.34, 12), crimson, x, 2.44 - len, z));
    }
    shoot("veil", 1400, 1000, [...veil, ...blooms(drops), loose(10, -2.8, 2.8, -2.2, 0)]);

    // ชุดเชือกศาลเจ้า: เชือกฟางสามเกลียว กระดาษชิเดะคู่ขอบแดงผูกด้วยเชือกมิซึฮิกิ พู่ฟาง และกระดิ่งทอง
    const lines = (w, h, base, n, inks, long, thick, drift) => { const t = speck(w, h, base, c => { c.lineCap = "round"; for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, l = span(...long), d = span(-drift, drift); c.strokeStyle = inks[(rnd() * inks.length) | 0]; c.globalAlpha = span(0.25, 0.85); c.lineWidth = span(...thick); for (const [a, b] of [[0, 0], [0, -h], [w, 0], [-w, 0]]) { c.beginPath(); c.moveTo(x + a, y + b); c.quadraticCurveTo(x + a + d, y + b + l / 2, x + a + d * 0.4, y + b + l); c.stroke(); } } c.globalAlpha = 1; }); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t; };
    const straw = lines(512, 1024, "#bf9048", 2600, ["#4e2f10", "#7d5422", "#c99a50", "#e8c680", "#fff0c4", "#d9ad62"], [180, 620], [1, 3.4], 9);
    const strawMat = real(0xffffff, 0.82, { map: straw, bumpMap: straw, bumpScale: 5, vertexColors: true, side: DoubleSide });
    const sag = x => 1.62 - 0.98 * (1 - (x * x) / 46), girth = x => 1.1 - Math.abs(x) * 0.07;
    const cord = (curve, r) => {
      const N = 420, M = 14, pos = [], uv = [], idx = [], fr = curve.computeFrenetFrames(N), len = curve.getLength();
      for (let i = 0; i <= N; i++) { const p = curve.getPointAt(i / N), rr = r(i / N); for (let j = 0; j <= M; j++) { const a = (j / M) * Math.PI * 2, n = fr.normals[i], b = fr.binormals[i]; pos.push(p.x + (n.x * Math.cos(a) + b.x * Math.sin(a)) * rr, p.y + (n.y * Math.cos(a) + b.y * Math.sin(a)) * rr, p.z + (n.z * Math.cos(a) + b.z * Math.sin(a)) * rr); uv.push(j / M, (i / N) * len * 0.35); if (i < N && j < M) { const q = i * (M + 1) + j; idx.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); } } }
      const g = geometry(pos, idx, null, uv); g.computeVertexNormals();
      return new Mesh(g);
    };
    // ร่องระหว่างเกลียวเข้มลง ตามระยะจากแกนเชือก
    const twist = (n, path, out, thick, turns, material, deep) => Array.from({ length: n }, (_, k) => {
      const pts = Array.from({ length: 181 }, (_, i) => { const u = i / 180, [p, q, r] = path(u), a = u * turns * Math.PI * 2 + (k / n) * Math.PI * 2; return q ? V(p.x, p.y + Math.cos(a) * out * r, p.z + Math.sin(a) * out * r) : V(p.x + Math.cos(a) * out * r, p.y, p.z + Math.sin(a) * out * r); });
      const m = cord(new CatmullRomCurve3(pts), u => thick * path(u)[2]), p = m.geometry.attributes.position, col = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { const t = Math.min(1, Math.max(0, (deep(p.getX(i), p.getY(i), p.getZ(i)) - 0.5) / 0.42)), s = 0.2 + 0.95 * t * t; col[i * 3] = s; col[i * 3 + 1] = s * (0.8 + 0.2 * t); col[i * 3 + 2] = s * (0.66 + 0.34 * t); }
      m.geometry.setAttribute("color", new BufferAttribute(col, 3));
      m.material = Array.isArray(material) ? material[k % material.length] : material;
      return m;
    });
    const ROLL = 0.43, tube = (pts, r, material, seg = 40) => new Mesh(new TubeGeometry(new CatmullRomCurve3(pts), seg, r, 8), material);
    const rope = twist(3, u => { const x = -7.2 + u * 14.4; return [V(x, sag(x), 0), true, girth(x)]; }, 0.205, 0.232, 11, strawMat, (x, y, z) => Math.hypot(y - sag(x), z) / (ROLL * girth(x)));
    // เส้นฟางแตกปลาย
    const wisp = [0xf0d090, 0xc79a52, 0x9a6c30].map(c => real(c, 0.8));
    for (let i = 0; i < 520; i++) {
      const x = span(-6.8, 6.8), a = span(-1.5, 1.9), R = ROLL * girth(x) * 0.98, l = span(0.18, 0.55), lift = span(0.02, 0.13), at = (d, k) => { const b = a - d * 1.1, r = R + k; return V(x + d, sag(x + d) + Math.sin(b) * r, Math.cos(b) * r); };
      rope.push(tube([at(0, -0.02), at(l * 0.5, 0.01), at(l, lift)], span(0.0035, 0.0075), wisp[i % 3], 6));
    }
    // กระดาษหนึ่งพับ มีลายเส้นใย ขอบแดง และแผ่นล่างสุดพิมพ์ดอกฮิกันบานะ
    const washiMap = mark => paint(384, 400, (c, w, h) => {
      c.fillStyle = "#fffdf8"; c.fillRect(0, 0, w, h); c.lineCap = "round";
      for (let i = 0; i < 420; i++) { const x = rnd() * w, y = rnd() * h; c.strokeStyle = rnd() < 0.45 ? `rgba(190,166,146,${span(0.08, 0.26)})` : `rgba(255,255,255,${span(0.3, 0.9)})`; c.lineWidth = span(0.5, 1.5); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + span(-22, 22), y + span(-22, 22), x + span(-46, 46), y + span(-46, 46)); c.stroke(); }
      c.fillStyle = "#c4121c"; c.fillRect(0, 0, 15, h); c.fillRect(w - 15, 0, 15, h); c.fillStyle = "#e2a24c"; c.fillRect(20, 0, 4, h); c.fillRect(w - 24, 0, 4, h);
      if (mark) { c.fillStyle = "#c4121c"; c.fillRect(0, h - 15, w, 15); c.fillStyle = "#e2a24c"; c.fillRect(20, h - 24, w - 40, 4); crest(c, w / 2, h * 0.7, 100, "#c4121c"); }
    });
    const [plainPaper, lastPaper] = [false, true].map(mark => { const map = washiMap(mark); map.anisotropy = 8; return real(0xf0faff, 0.9, { map, vertexColors: true, side: DoubleSide, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.13 }); });
    const sheet = (nx, ny, at, dim, material) => {
      const pos = [], uv = [], col = [], idx = [];
      for (let b = 0; b <= ny; b++) for (let a = 0; a <= nx; a++) { const u = a / nx, v = b / ny, k = dim(u, v); pos.push(...at(u, v)); uv.push(u, 1 - v); col.push(k, k * (0.88 + 0.12 * k), k * (0.84 + 0.16 * k)); if (a < nx && b < ny) { const q = b * (nx + 1) + a; idx.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2); } }
      const g = geometry(pos, idx, null, uv); g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3)); g.computeVertexNormals();
      return new Mesh(g, material);
    };
    const silkRed = real(0xc8101c, 0.42, { emissive: 0x3a0206 }), bead = real(0xe8a94e, 0.3, { emissive: 0x4a2606 });
    // ปมโบ: เชือกแดงพันรอบเชือกฟาง หูสองข้าง ชายสองเส้นปลายลูกปัด
    const bow = (x, y0, R, size) => {
      const z = R + 0.12, y = y0 - R * 0.35, all = [];
      for (const d of [-0.075, 0, 0.075]) all.push(tube(Array.from({ length: 22 }, (_, i) => { const a = 1.9 - i * 0.19; return V(x + d, y0 + Math.sin(a) * (R + 0.035), Math.cos(a) * (R + 0.035)); }), 0.036, silkRed));
      for (const s of [-1, 1]) for (const k of [0, 0.05]) {
        all.push(tube([V(x, y, z), V(x + s * 0.2 * size, y + (0.16 + k) * size, z + 0.05), V(x + s * (0.42 + k) * size, y + (0.12 + k) * size, z + 0.02), V(x + s * (0.4 + k) * size, y - (0.08 + k) * size, z), V(x + s * 0.18 * size, y - 0.06 * size, z + 0.04), V(x, y, z + 0.03)], 0.026, silkRed));
        if (!k) { const e = V(x + s * 0.2 * size, y - 0.78 * size, z + 0.12); all.push(tube([V(x, y, z), V(x + s * 0.09 * size, y - 0.2 * size, z + 0.12), V(x + s * 0.22 * size, y - 0.48 * size, z + 0.14), e], 0.024, silkRed), add(new Group(), new SphereGeometry(0.052, 16, 12), bead, e.x, e.y, e.z)); }
      }
      const knot = add(new Group(), new SphereGeometry(0.085, 20, 14), silkRed, x, y, z + 0.04); knot.scale.set(1.25, 0.95, 0.9); all.push(knot);
      return all;
    };
    for (const x of [-4.35, -1.45, 1.45, 4.35]) {
      const R = ROLL * girth(x), y0 = sag(x), wide = 0.43, high = 0.45, step = 0.33;
      // สองสายแยกซ้ายขวาจากปมเดียวกัน พับบนทิ้งเงาใส่พับล่าง
      for (const side of [-1, 1]) for (let n = 0; n < 5; n++) {
        const top = y0 - R * 0.62 - n * step, left = -0.12 + n * 0.125, z0 = 0.5 - n * 0.075 + (side > 0 ? 0.05 : 0);
        rope.push(sheet(10, 12, (u, v) => {
          const px = left + u * wide;
          return [x + side * px, top - v * high - u * 0.15, z0 + (u - 0.5) * (n % 2 ? -0.05 : 0.05) + v * 0.05 + 0.03 * Math.sin(u * 3.14) + (n === 4 ? 0.1 * v * v : 0)];
        }, (u, v) => (n ? 1 - 0.6 * Math.exp(-v * 5) : 0.96) * (n % 2 ? 0.8 : 1), n === 4 ? lastPaper : plainPaper));
      }
      rope.push(...bow(x, y0, R, 0.92));
    }
    // พู่ฟาง มัดคอด้วยเชือกแดง ช่องขวาเว้นไว้ให้กระดิ่ง
    for (const x of [-2.9, 0]) {
      const y0 = sag(x) - ROLL * girth(x) + 0.08;
      for (let i = 0; i < 170; i++) {
        const a = i * 2.4, r = Math.sqrt(i / 170), c = Math.cos(a) * r, s = Math.sin(a) * r, l = span(1.02, 1.2);
        rope.push(tube([V(x + c * 0.12, y0, s * 0.12), V(x + c * 0.09, y0 - 0.2, s * 0.09), V(x + c * 0.19, y0 - 0.55, s * 0.19), V(x + c * 0.27 + span(-0.02, 0.02), y0 - l, s * 0.27)], span(0.01, 0.017), wisp[(rnd() * 3) | 0], 10));
      }
      for (const d of [0, 0.05, 0.1]) { const k = add(new Group(), new TorusGeometry(0.118, 0.03, 10, 32), silkRed, x, y0 - 0.15 - d, 0); k.rotation.x = Math.PI / 2; rope.push(k); }
    }
    const wideSun = [sun.shadow.camera.left, sun.shadow.camera.right];
    sun.shadow.camera.left = -8; sun.shadow.camera.right = 8; sun.shadow.camera.updateProjectionMatrix();
    shoot("rope", 2200, 854, rope);
    [sun.shadow.camera.left, sun.shadow.camera.right] = wideSun; sun.shadow.camera.updateProjectionMatrix();
    // กระดิ่ง: ทองเหลืองขัดสะท้อนห้องมืดกับโคมไฟ ผ่าร่องด้านล่าง
    const room = paint(512, 256, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#6a3a22"); g.addColorStop(0.44, "#4a2014"); g.addColorStop(0.54, "#2a0e0a"); g.addColorStop(1, "#6e3018"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (const [x, y, rx, ry, k] of [[128, 60, 70, 26, "255,236,205"], [40, 96, 18, 40, "255,150,80"], [214, 100, 14, 44, "255,170,100"], [330, 90, 60, 30, "255,60,40"], [128, 178, 80, 12, "240,120,60"]]) { c.save(); c.translate(x, y); c.scale(rx, ry); const q = c.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${k},1)`); q.addColorStop(0.55, `rgba(${k},.8)`); q.addColorStop(1, `rgba(${k},0)`); c.fillStyle = q; c.fillRect(-1, -1, 2, 2); c.restore(); }
    });
    room.mapping = EquirectangularReflectionMapping;
    const etched = paint(1024, 512, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) crest(c, (i / 8) * w + w / 16 + 64, h * 0.3, 46, "#7a4a20"); });
    const metal = (more = {}) => new MeshStandardMaterial({ color: 0xffc862, metalness: 1, roughness: 0.25, envMap: room, envMapIntensity: 3.1, ...more }), gilt = metal(), pit = real(0x0a0304, 0.9);
    const braid = [[0xc8101c, 0x2a0206], [0xf6ede4, 0x3a302a]].map(([c, e]) => real(c, 0.6, { emissive: e, vertexColors: true, bumpMap: straw, bumpScale: 1.6 }));
    const gong = twist(4, u => [V(0, 2.8 - u * 3.4, 0), false, 1], 0.1, 0.108, 3.6, braid, (x, y, z) => Math.hypot(x, z) / 0.2);
    const Y = -1.32, orb = new Mesh(new SphereGeometry(0.74, 96, 64), metal({ map: etched, bumpMap: etched, bumpScale: 2 }));
    orb.position.y = Y; gong.push(orb);
    for (const [d, r] of [[0.075, 0.03], [0, 0.046], [-0.075, 0.03]]) { const k = add(new Group(), new TorusGeometry(Math.sqrt(0.74 * 0.74 - d * d) + 0.008, r, 14, 96), gilt, 0, Y + d, 0); k.rotation.x = Math.PI / 2; gong.push(k); }
    // ร่องโค้งตามผิว ปลายสองข้างเป็นรูกลม
    const skin = (a, b, r) => V(Math.sin(a) * Math.cos(b) * r, Y + Math.sin(b) * r, Math.cos(a) * Math.cos(b) * r), slit = Array.from({ length: 21 }, (_, i) => -0.62 + (i / 20) * 1.24);
    gong.push(tube(slit.map(a => skin(a, -0.56, 0.722)), 0.046, gilt, 60), tube(slit.map(a => skin(a, -0.56, 0.742)), 0.036, pit, 60));
    for (const a of [-0.62, 0.62]) { const p = skin(a, -0.56, 0.735), ring = add(new Group(), new TorusGeometry(0.098, 0.018, 12, 36), gilt, p.x, p.y, p.z), hole = add(new Group(), new SphereGeometry(0.094, 20, 14), pit, p.x, p.y, p.z); ring.lookAt(p.clone().multiplyScalar(2).sub(V(0, Y, 0))); hole.scale.setScalar(0.97); gong.push(ring, hole); }
    for (const [y, r0, r1, l] of [[-0.6, 0.15, 0.25, 0.1], [-0.52, 0.17, 0.15, 0.08]]) gong.push(add(new Group(), new CylinderGeometry(r0, r1, l, 40), gilt, 0, y, 0));
    gong.push(add(new Group(), new TorusGeometry(0.13, 0.04, 12, 36), gilt, 0, -0.42, 0));
    for (let i = 0; i < 3; i++) { const k = add(new Group(), new TorusGeometry(0.2, 0.04, 10, 32), silkRed, 0, -0.3 + i * 0.07, 0); k.rotation.x = Math.PI / 2; gong.push(k); }
    shoot("bell", 460, 1100, gong);
    renderer.shadowMap.enabled = was;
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
        g.addColorStop(0, "#ffd9cc"); g.addColorStop(0.26, "#ff5a48"); g.addColorStop(0.62, "#d4101c"); g.addColorStop(1, "#4a0409");
        c.fillStyle = g; c.shadowColor = "rgba(6,0,2,.95)"; c.shadowBlur = 26;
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

  // พลุ (花火): ทุกดวงคำนวณในการ์ดจอจากเวลาที่เกิด ฝั่ง JS จึงทำงานเฉพาะตอนจุด
  const STARS = few ? 12600 : 18000, TAIL = few ? 3 : 4, shell = { position: 3, speed: 3, tone: 3, life: 4, fall: 1 }, fire = new BufferGeometry();
  for (const k in shell) fire.setAttribute(k, new BufferAttribute(new Float32Array(STARS * shell[k]).fill(k === "life" ? -99 : 0), shell[k]));
  const hanabi = new Points(fire, new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { now: { value: 0 }, scale: { value: 1 } },
    vertexShader: `
      attribute vec3 speed, tone; attribute vec4 life; attribute float fall;
      uniform float now, scale; varying vec3 ink;
      void main() {
        // life = เวลาเกิด, อายุ, ขนาด, ระยะที่หางตามหลังหัว
        float age = now - life.x, a = age / life.y, t = max(0., age - life.w), k = 1.9;
        if (age < life.w || a < 0. || a > 1.) { gl_Position = vec4(0., 0., 2., 1.); gl_PointSize = 0.; ink = vec3(0.); return; }
        vec3 p = position + speed * (1. - exp(-k * t)) / k;
        p.y -= fall * (t / k - (1. - exp(-k * t)) / (k * k));
        vec4 v = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * v;
        gl_PointSize = max(1.5, life.z * scale / -v.z * (1. - a * .45));
        float flick = a > .5 ? .55 + .45 * sin(now * 34. + position.x * 7. + speed.x * 91.) : 1.;
        ink = (life.z > 9. ? tone : mix(vec3(1.5), tone, smoothstep(0., .16, a))) * pow(1. - a, 1.3) * flick * (1. - life.w * 3.2);
      }`,
    fragmentShader: `
      varying vec3 ink;
      void main() {
        float d = length(gl_PointCoord - .5) * 2.;
        if (d > 1.) discard;
        gl_FragColor = vec4(ink * (exp(-d * d * 5.) - .0067) * (1. - d), 1.);
        #include <colorspace_fragment>
      }`
  }));
  hanabi.frustumCulled = false;
  scene.add(hanabi);
  const SKY = [[0xff2a22, 0xffd0a8], [0xffa53a, 0xfff0c0], [0xff5426, 0xffc46b], [0xffe6d6, 0xff3026], [0xd80f1c, 0xff8a4a]], shells = [];
  let nextStar = 0, flash = 0, kindAt = 0, combo = 0, comboAt = -99;
  const star = (p, v, color, birth, life, size, fall, tails, light = 1.3) => {
    tint.setHex(color);
    for (let i = 0; i < tails; i++) {
      const n = nextStar, g = fire.attributes;
      nextStar = (nextStar + 1) % STARS;
      g.position.setXYZ(n, p.x, p.y, p.z); g.speed.setXYZ(n, v[0], v[1], v[2]);
      g.tone.setXYZ(n, tint.r * light, tint.g * light, tint.b * light);
      g.life.setXYZW(n, birth, life, size, i * 0.05); g.fall.setX(n, fall);
    }
  };
  const any = a => a[(Math.random() * a.length) | 0], rand = (a, b) => a + (b - a) * Math.random();
  // ทิศของดาวแต่ละดวงในพลุหนึ่งลูก: ทรงกลม วงแหวน ดอกฮิกันบานะ หัวใจ หลิวทอง
  const ball = n => Array.from({ length: n }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996; return [q * Math.cos(a), y, q * Math.sin(a)]; });
  const FORMS = {
    peony: () => [...ball(84).map(v => [v, 0]), ...ball(30).map(v => [v.map(x => x * 0.45), 1])],
    ring: () => { const c = rand(-0.9, 0.9), q = rand(0.35, 0.9); return [...Array.from({ length: 52 }, (_, i) => { const a = (i / 52) * 6.283, x = Math.cos(a), y = Math.sin(a) * q; return [[x * Math.cos(c) - y * Math.sin(c), x * Math.sin(c) + y * Math.cos(c), Math.sin(a) * 0.5], 0]; }), ...ball(34).map(v => [v.map(x => x * 0.5), 1])]; },
    higan: () => { // กลีบม้วนออกสองข้าง เกสรยาวโค้งขึ้นปลายทอง
      const out = [];
      for (let p = 0; p < 10; p++) { const a = -0.55 + (p / 9) * 4.24, side = Math.cos(a) < 0 ? 1 : -1; for (let i = 1; i <= 9; i++) { const u = i / 9, t = a + side * 1.5 * Math.pow(Math.max(0, u - 0.35), 1.5), r = 0.78 * Math.sin(u * 1.9); out.push([[Math.cos(t) * r, Math.sin(t) * r, 0], 0]); } }
      for (let p = 0; p < 9; p++) { const a = 0.15 + (p / 8) * 2.84; for (let i = 5; i <= 9; i++) { const u = i / 9; out.push([[Math.cos(a) * u * 1.05, Math.sin(a) * u * 0.9 + u * u * 0.35, 0], i > 7 ? 1 : 0]); } }
      return out;
    },
    heart: () => Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * 6.283; return [[Math.pow(Math.sin(a), 3) * 0.95, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17, 0], i % 3 ? 0 : 1]; }),
    willow: () => ball(76).map(v => [[v[0], v[1] * 0.7 + 0.35, v[2]], 0])
  };
  // จุดหนึ่งลูกที่ตำแหน่งบนจอ (-1 ถึง 1) พลุอยู่หน้าศาลเจ้า หลังเสาต้นแรก
  function launch(nx, ny, wait, form, big = 1) {
    camera.updateMatrixWorld();
    const depth = 53, p = ray.set(nx, ny, 0.5).unproject(camera).sub(camera.position), aim = p.multiplyScalar(-depth / p.z).add(camera.position).clone();
    aim.y = Math.max(aim.y, 5);
    const birth = time + wait, rise = 0.75 + aim.y * 0.018, lean = rand(-2.5, 2.5), [main, core] = form === "willow" ? [0xffbe5c, 0xffe2a0] : form === "higan" ? [0xff1c1c, 0xffc46b] : form === "heart" ? [0xff2434, 0xff9a80] : any(SKY);
    const R = (form === "willow" ? 7.5 : 6.6) * big * Math.min(1, 0.5 + camera.aspect * 0.42);
    for (let i = 0; i < 34; i++) { const u = i / 34, q = u * (2 - u); star(off.set(aim.x + lean * (1 - q), aim.y * q, aim.z), [rand(-0.4, 0.4), rand(-1.2, 0), 0], 0xffb070, birth + u * rise, 0.45, 0.42, 1, 1, 0.9); }
    const t = birth + rise, hold = form === "willow" ? 3.1 : 1.9;
    star(aim, [0, 0, 0], main, t, 0.75, 17 * big, 0, 1, 0.34);
    for (const [v, c] of FORMS[form]()) { const k = 1.9 * R * (form === "peony" || form === "willow" ? rand(0.88, 1.06) : 1); star(aim, [v[0] * k, v[1] * k, v[2] * k], c ? core : main, t, hold * rand(0.85, 1.1), form === "willow" ? 0.5 : 0.62, form === "willow" ? 5 : form === "peony" ? 3 : 1.6, TAIL); }
    for (const k in shell) fire.attributes[k].needsUpdate = true;
    shells.push({ t, form, big, pan: Math.max(-1, Math.min(1, nx)) });
  }
  const DECK = ["higan", "peony", "ring", "willow", "heart"];
  // กดซ้ำเร็ว ๆ พลุจะเยอะขึ้นเรื่อย ๆ ครั้งที่ห้าเป็นชุดใหญ่
  function show() {
    combo = time - comboAt < 7 ? combo + 1 : 1;
    comboAt = time;
    // กันกดรัวไม่หยุด ที่เก็บประกายรับได้ราว 36 ลูกพร้อมกัน
    if (shells.length > 19) return;
    const wide = camera.aspect < 0.8 ? 0.62 : 0.8;
    if (combo >= 5) {
      combo = 0;
      for (let i = 0; i < 5; i++) launch((i - 2) * wide * 0.48, 0.42 + 0.14 * (2 - Math.abs(i - 2)), Math.abs(i - 2) * 0.28, "higan", i === 2 ? 1.35 : 0.85);
      for (let i = 0; i < 8; i++) launch(rand(-wide, wide), rand(0.46, 0.84), 1.5 + i * 0.22, DECK[1 + (i % 4)]);
      for (const x of [-0.7, 0, 0.7]) launch(x * wide, 0.72, 3.7, "willow", 1.3);
      return;
    }
    for (let i = 0; i < 2 + combo; i++) launch((i % 2 ? 1 : -1) * rand(0.12, 1) * wide, rand(0.5, 0.84), i * 0.3, DECK[kindAt++ % DECK.length]);
  }

  const mouse = { x: 0, y: 0, sx: 0, sy: 0, wind: 0 };
  let time = 0, swing = 0, push = 0, gust = 0, finale = false, at = 0, goal = 0, enter = calm.matches ? 1 : 0, side = 0, sideGoal = 0, w = 1, h = 1, raf = 0, last = 0, dead = false, hidden = false, slow = 0, ratio = 1.5, moved = false, begun = false;
  const ray = new Vector3(), trail = { x: 0, y: 0, next: 0 };
  const api = {
    playing: !calm.matches,
    toggle() { api.playing = !api.playing; wake(); },
    // boom(ทรง, ขนาด, ซ้ายขวา) ถูกเรียกตอนพลุแตก หน้าเว็บเอาไปทำเสียง
    boom: null,
    show() { api.playing = true; wake(); show(); },
    // แตะต่ำกว่ายอดไม้ก็ให้ขึ้นไปแตกบนฟ้าตรงแนวนั้น
    spark(x, y) { if (!api.playing || shells.length > 24) return; launch(x, Math.max(y, 0.5), 0, DECK[kindAt++ % DECK.length]); },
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
    hanabi.material.uniforms.scale.value = canvas.height / (2 * Math.tan((fov * Math.PI) / 360));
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
  function embers(dt) {
    hanabi.material.uniforms.now.value = time;
    for (let i = shells.length - 1; i >= 0; i--) {
      const s = shells[i];
      if (time < s.t) continue;
      shells.splice(i, 1);
      flash = Math.min(1, flash + 0.45 * s.big);
      gust = Math.max(gust, 0.22); push += (s.pan > 0 ? -1 : 1) * 0.25 * s.big;
      api.boom?.(s.form, s.big, s.pan);
    }
    flash *= Math.exp(-dt * 2.6);
    sky.intensity = 1.5 + flash * 1.1;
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
      for (const m of l.lights) m.opacity = 0.5 * f;
      for (const m of l.pools) m.opacity = 0.34 * f;
    });
    if (api.playing) {
      time += dt;
      if (begun) enter += (1 - enter) * Math.min(1, dt * 1.5);
      at += (goal - at) * ease * 0.7;
      extras(dt);
      embers(dt);
      side += (sideGoal - side) * ease * 0.6;
      mouse.sx += (mouse.x - mouse.sx) * ease * 0.6;
      mouse.sy += (mouse.y - mouse.sy) * ease * 0.6;
      mouse.wind *= Math.exp(-dt * 1.6);
      gust *= Math.exp(-dt * 0.55);
      push += (-swing * 260 - push * 5) * dt;
      swing += push * dt * 0.22;
      trees.forEach((t, i) => { t.rotation.z = Math.sin(time * 0.8 + i * 1.7) * 0.007 + swing; });
      wind.now.value = time;
      wind.blow.value = gust + Math.abs(mouse.wind) * 0.12;
      petals(dt);
      // เครื่องช้า: ลดความละเอียดก่อน แล้วค่อยลดดอก
      slow = gap > 34 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 45) {
        slow = 0;
        if (composer) { composer.dispose(); composer = null; fit(); } else if (ratio > 0.8) { ratio *= 0.75; fit(); } else if (bloomCount > 0.4) { bloomCount *= 0.7; trees.forEach(t => { for (const b of t.children.slice(1)) b.count = Math.floor(b.count * 0.7); }); for (const f of fields) f.count = Math.floor(f.count * 0.7); }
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
  // ภาพฉากหน้าบันทึกไว้ใน img/scene แล้ว เปิดหน้าเว็บด้วย ?bake เพื่อปั้นใหม่ แล้วเอาภาพจาก window.sakuraCuts ไปบันทึกทับ
  const bake = new URLSearchParams(location.search).has("bake");
  // ภาพบนปุ่มเดินชมก็บันทึกไว้แล้ว (peek.webp) ไม่ต้องถ่ายใหม่ทุกครั้งที่เปิดหน้า
  api.cuts = bake ? cutouts(true) : {};
  if (bake) window.sakuraCuts = api.cuts;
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
  if (shade) {
    scene.traverse(m => {
      if (!m.isMesh || m === title || m === air || m === litter || m === blot || m === turf || m === grass) return;
      const lambert = m.material.isMeshLambertMaterial;
      m.receiveShadow = lambert && m.parent !== shrine;
      m.castShadow = m.parent !== shrine && m !== floor && m !== slabs && (lambert || m.material === bloomMat);
    });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
  }
  petals(0.001);
  fit();
  window.sakuraReady(api);
  wake();
}
// เครื่องที่ไม่รองรับ WebGL จะเห็นท้องฟ้ากับภาพต้นไม้แทน
try { start(); } catch (e) { console.warn("3D scene unavailable:", e.message); }
