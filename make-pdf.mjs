// สร้าง Resume (1 หน้า) และ Portfolio (8 หน้า) เป็น PDF ไทยและอังกฤษด้วย Microsoft Edge: node make-pdf.mjs
// ไฟล์เดิมจะถูกแทนที่ก็ต่อเมื่อสร้างสำเร็จครบทุกไฟล์ และจำนวนหน้าถูกต้อง
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url));
const edge = [process.env["ProgramFiles(x86)"], process.env.ProgramFiles].filter(Boolean)
  .map(p => join(p, "Microsoft/Edge/Application/msedge.exe")).find(existsSync);
if (!edge) throw new Error("ไม่พบ Microsoft Edge");
const tmp = mkdtempSync(join(tmpdir(), "resume-"));
const read = f => existsSync(f) ? readFileSync(f, "latin1") : "";
const whole = s => s.startsWith("%PDF-") && s.trimEnd().endsWith("%%EOF");
try {
  const done = [];
  for (const [kind, want, lang] of [["Resume", 1, "th"], ["Resume", 1, "en"], ["Portfolio", 8, "th"], ["Portfolio", 8, "en"]]) {
    const name = `Tanapol-Treerattananupap-${kind}${lang === "th" ? "-TH" : ""}.pdf`, part = join(tmp, name), url = pathToFileURL(join(dir, kind.toLowerCase() + ".html")).href + "?lang=" + lang;
    const run = spawnSync(edge, ["--headless=new", "--disable-gpu", "--user-data-dir=" + join(tmp, "profile"), "--no-pdf-header-footer", "--virtual-time-budget=10000", "--print-to-pdf=" + part, url], { timeout: 60000, encoding: "utf8" });
    if (run.error || run.status !== 0) throw new Error(`Edge สร้าง ${name} ไม่สำเร็จ: ${run.error?.message || run.stderr || run.status}`);
    for (let i = 0; i < 40 && !whole(read(part)); i++) await new Promise(r => setTimeout(r, 250));
    if (!whole(read(part))) throw new Error("ไฟล์ PDF ไม่สมบูรณ์: " + name);
    const pages = (read(part).match(/\/Type\s*\/Page\b/g) || []).length;
    if (pages !== want) throw new Error(`${name} ได้ ${pages} หน้า ต้องได้ ${want} หน้า ข้อมูลยาวเกิน ลองย่อข้อความใน data.js`);
    const fonts = ["Gelasio", ...(lang === "th" ? ["NotoSansThaiLooped", "NotoSerifThai"] : ["Sarabun"])], lost = fonts.filter(f => !read(part).includes("+" + f));
    if (lost.length) throw new Error(`${name} โหลดฟอนต์ไม่ครบ (${lost.join(", ")}) ตรวจอินเทอร์เน็ตแล้วลองใหม่`);
    done.push([part, name]);
  }
  mkdirSync(join(dir, "pdf"), { recursive: true });
  for (const [part, name] of done) { copyFileSync(part, join(dir, "pdf", name)); console.log("ok", name); }
} finally { rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); }
