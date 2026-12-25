{
const D = window.DATA, W = D.web, root = document.documentElement;
const LANGS = { th: ["ไทย", "th"], en: ["EN", "en"], zh: ["中文", "zh-Hans"], ja: ["日本語", "ja"] }, ORDER = Object.keys(LANGS);
// ลำดับ: ไทย อังกฤษ จีน ญี่ปุ่น
const T = {
  skip: ["ข้ามไปที่เนื้อหา", "Skip to content", "跳到正文", "本文へ移動"], nav: ["เมนูหลัก", "Main", "主菜单", "メインメニュー"], langs: ["ภาษา", "Language", "语言", "言語"],
  about: ["แนะนำตัว", "About me", "自我介绍", "自己紹介"], scroll: ["เลื่อนลงเพื่อเดินเข้าสวน", "Scroll to enter", "向下滚动进入", "スクロールして進む"],
  work: ["ผลงาน", "Work", "作品", "作品"], skills: ["ทักษะ", "Skills", "技能", "スキル"], edu: ["การศึกษา", "Education", "教育背景", "学歴"], contact: ["ติดต่อ", "Contact", "联系", "連絡先"], email: ["อีเมล", "Email", "邮箱", "メール"],
  seeWork: ["ดูผลงาน", "See my work", "查看作品", "作品を見る"], cv: ["ดาวน์โหลด Resume (PDF)", "Download resume (PDF)", "下载英文简历 (PDF)", "英語版履歴書 (PDF)"], folio: ["Portfolio (PDF)", "Portfolio (PDF)", "英文作品集 (PDF)", "英語版ポートフォリオ (PDF)"], code: ["ดูโค้ด", "View code", "查看代码", "コードを見る"],
  more: ["ผลงานอื่น", "More work", "其他作品", "その他の作品"], certs: ["ใบรับรอง", "Certifications", "证书", "資格"], spoken: ["ภาษา", "Languages", "语言能力", "語学"], play: ["ดาวน์โหลดเกม", "Download the game", "下载游戏", "ゲームをダウンロード"],
  built: ["สร้างด้วย", "Built with", "使用技术", "使用技術"], gpa: ["เกรดเฉลี่ย (GPA)", "GPA", "GPA", "GPA"], home: ["กลับไปด้านบน", "Back to top", "回到顶部", "ページの先頭へ"],
  hanabi: ["จุดพลุ", "Fireworks", "放烟花", "花火"], aim: ["แตะบนท้องฟ้าเพื่อจุดพลุเอง", "Tap the sky to launch your own", "点击夜空，亲手放烟花", "夜空をタップして花火を打ち上げよう"], pause: ["หยุดภาพเคลื่อนไหว", "Pause motion", "暂停动画", "動きを止める"], resume: ["เล่นภาพเคลื่อนไหว", "Play motion", "播放动画", "動きを再生"],
  soundOn: ["เปิดเสียง", "Sound on", "开启声音", "音を出す"], soundOff: ["ปิดเสียง", "Sound off", "关闭声音", "音を消す"], tour: ["เดินชมอัตโนมัติ", "Walk for me", "自动游览", "自動で歩く"], tourStop: ["หยุดเดิน", "Stop walking", "停止游览", "歩くのを止める"],
  quick: ["อ่านแบบเร็ว", "Quick read", "快速阅读", "シンプル表示"], full: ["กลับเข้าฉาก", "Back to the scene", "返回场景", "シーンに戻る"], menu: ["เมนู", "Menu", "菜单", "メニュー"], close: ["ปิด", "Close", "关闭", "閉じる"],
  main: ["Main Quest", "Main Quest", "主线任务", "メインクエスト"], side: ["Side Quest", "Side Quest", "支线任务", "サブクエスト"],
  path: ["โคมไฟบอกตำแหน่ง", "Lanterns: page sections", "灯笼：页面章节", "灯籠：ページの章"], allLit: ["จุดโคมครบทุกดวงแล้ว โคมลอยกำลังขึ้นฟ้า", "Every lantern is lit. Watch the sky lanterns rise.", "灯笼已全部点亮，天灯正在升起。", "すべての灯籠に火がともり、天灯が昇り始めました。"],
  big: ["ดูภาพใหญ่", "View larger", "查看大图", "拡大表示"], prev: ["ภาพก่อนหน้า", "Previous image", "上一张", "前の画像"], next: ["ภาพถัดไป", "Next image", "下一张", "次の画像"],
  hire: ["ชวนไปฝึกงานได้เลย", "Get in touch", "欢迎联系我", "お気軽にご連絡ください"], direct: ["ช่องทางอื่น", "Other ways to reach me", "其他联系方式", "その他の連絡方法"],
  fName: ["ชื่อผู้ติดต่อ", "Your name", "您的姓名", "お名前"], fEmail: ["อีเมลของคุณ", "Your email", "您的邮箱", "メールアドレス"], fSubject: ["หัวข้อ", "Subject", "主题", "件名"], fMessage: ["ข้อความ", "Message", "留言", "メッセージ"],
  send: ["เปิดแอปอีเมล", "Open email app", "打开邮件应用", "メールアプリを開く"],
  hint: ["ปุ่มนี้จะเปิดแอปอีเมลพร้อมข้อความที่พิมพ์ไว้ แล้วกดส่งจากแอปได้เลย", "This opens your email app with the message filled in. Send it from there.", "此按钮会打开您的邮件应用并填好内容，请在应用中发送。", "入力内容が入った状態でメールアプリが開きます。送信はアプリから行ってください。"],
  opened: ["ถ้าแอปอีเมลไม่เปิด ให้คัดลอกข้อความแล้วส่งมาที่ ", "If your email app did not open, copy the message and send it to ", "如果邮件应用没有打开，请复制留言并发送至 ", "メールアプリが開かない場合は、メッセージをコピーして次の宛先へお送りください: "],
  long: ["ข้อความยาวเกินกว่าจะส่งเข้าแอปอีเมลได้ เราคัดลอกไว้ให้แล้ว วางในอีเมลที่เปิดขึ้นมาได้เลย", "The message is too long to pass to your email app, so it has been copied. Paste it into the email that opens.", "留言过长，无法直接传入邮件应用，已为您复制。请粘贴到打开的邮件中。", "メッセージが長いため、メールアプリへ直接渡せません。コピーしましたので、開いたメールに貼り付けてください。"],
  longFail: ["ข้อความยาวเกินกว่าจะส่งเข้าแอปอีเมลได้ กรุณาคัดลอกข้อความแล้วส่งมาที่ ", "The message is too long to pass to your email app. Please copy it and send it to ", "留言过长，无法传入邮件应用。请复制后发送至 ", "メッセージが長いため、メールアプリへ渡せません。コピーして次の宛先へお送りください: "],
  paste: ["[วางข้อความที่คัดลอกไว้ตรงนี้]", "[Paste the copied message here]", "[请在此粘贴已复制的留言]", "[コピーしたメッセージをここに貼り付けてください]"]
};
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const keep = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const asked = new URLSearchParams(location.search).get("lang");
let lang = [asked, keep.get("lang")].find(l => ORDER.includes(l)) || "th";
const t = k => T[k][ORDER.indexOf(lang)] ?? T[k][1];
const pick = o => o[lang] ?? o.en;
const calm = matchMedia("(prefers-reduced-motion: reduce)"), narrow = matchMedia("(max-width: 900px)");

// ฉาก 3D อยู่หลังเนื้อหาทั้งหน้า และอยู่นอก #app เปลี่ยนภาษาแล้วจึงไม่ต้องโหลดใหม่
const make = (c, html = "") => { const e = document.createElement("div"); e.className = c; e.innerHTML = html; return e; };
// หน้าโหลด: คาตานะพุ่งลงมาปักหินใต้พระจันทร์แดง ทั้งหมดเป็นเส้นวาด ไม่ต้องรอโหลดรูป (ฉาก 1000 x 1000 จุดปักอยู่ที่ 500,656)
const PETAL = "M0 0C-7-4-6.500-12-2-14L0-11.500 2-14C6.500-12 7-4 0 0Z", FIVE = [0, 72, 144, 216, 288];
const bloom = FIVE.map(a => `<path d="${PETAL}" transform="rotate(${a})"/>`).join("");
const stops = c => c.split(",").map((s, i, a) => { const [k, p] = s.split(" "); return `<stop offset="${p || (i ? "100%" : "0%")}" stop-color="${k}"/>`; }).join("");
const spread = (n, f) => Array.from({ length: n }, (_, i) => f(i, (i * .618 + .13) % 1)).join("");
const HAMON = "M488 262" + spread(26, i => `Q${(i % 2 ? 489 : 497) - Math.sin((i + .5) / 26 * Math.PI) * 9} ${270 + i * 16} ${488 - Math.sin((i + 1) / 26 * Math.PI) * 9} ${278 + i * 16}`);
const ROCK = "M60 1000 110 915 180 880 222 800 318 768 366 706 440 688 470 664 500 656 540 666 566 690 640 706 690 764 782 796 826 876 892 912 940 1000Z";
const KATANA = `<g class="sword"><path d="M517 236C506 400 503 540 510 676Q504 706 483 728C474 550 475 400 485 236Z" fill="url(#lk-steel)"/><path d="M503 236C492 400 490 540 497 684Q493 712 483 728C474 550 475 400 485 236Z" fill="url(#lk-edge)"/><path d="${HAMON}" fill="none" stroke="#fff" stroke-width="2" opacity=".85"/><path d="M503 240C492 400 490 540 497 684L510 676" fill="none" stroke="#5d4a6c" stroke-width="1.600"/><path d="M516 240C505 400 502 540 509 674" fill="none" stroke="#ff8fa8" stroke-width="1.800"/><path class="shine" d="M517 236C506 400 503 540 510 676Q504 706 483 728C474 550 475 400 485 236Z" fill="url(#lk-shine)"/>
<path d="M482 232H520L517 262H485Z" fill="url(#lk-gold)"/><path d="M484 240H518M485 248H517" stroke="#8a4f1c" stroke-width="1.500"/>
<path d="M484 78H518L520 222H482Z" fill="#f5e3d6"/>${spread(9, i => `<path d="M481 ${76 + i * 16}L501 ${90 + i * 16} 521 ${76 + i * 16}V${84 + i * 16}L501 ${98 + i * 16} 481 ${84 + i * 16}ZM481 ${92 + i * 16}L501 ${78 + i * 16} 521 ${92 + i * 16}V${100 + i * 16}L501 ${86 + i * 16} 481 ${100 + i * 16}Z" fill="${i % 2 ? "#a3163a" : "#bd1f45"}" stroke="#4c0719" stroke-width="1"/>`)}<path d="M481 76H521V230H481Z" fill="url(#lk-round)"/>
<path d="M479 82V68C479 54 523 54 523 68V82ZM480 214H522V226H480Z" fill="url(#lk-gold)"/><path d="M448 224C448 216 554 216 554 224V231C554 240 448 240 448 231Z" fill="url(#lk-gold)"/><path d="M448 225C448 233 554 233 554 225" fill="none" stroke="#fff0c0" stroke-width="1.500"/><path d="M466 231v4M484 233v4M501 234v4M518 233v4M536 231v4" stroke="#8a4f1c" stroke-width="2"/>
<g class="sash"><path d="M516 206C560 196 590 226 634 208 668 194 690 210 716 196 700 222 676 226 640 232 592 242 560 222 516 218Z" fill="#c21d42"/><path d="M516 206C560 196 590 226 634 208 668 194 690 210 716 196 690 214 664 206 636 220 596 238 562 212 516 212Z" fill="#ef4a66"/></g><g class="sash b"><path d="M516 212C546 226 560 262 600 262 628 262 640 282 662 284 634 298 616 282 592 280 556 276 544 238 514 222Z" fill="#96132f"/></g><path d="M480 200H523V218H480Z" fill="#c21d42"/><path d="M480 206H523" stroke="#ef4a66" stroke-width="2"/></g>`;
const LOAD = '<s class="hemp"></s><div class="shake"><svg class="duel" viewBox="0 0 1000 1000"><defs>'
  + [["steel", "x2=\"1\"", "#e9e3f2,#8f7fa3 45%,#4b3a5c 70%,#a893b8"], ["edge", "x2=\"1\"", "#ffffff,#e6dcef 60%,#c3b4d2"], ["gold", "x2=\"1\"", "#8a4f1c,#ffe2a0 38%,#e2a14c 62%,#7a4217"], ["round", "x2=\"1\"", "#1d0610c0,#1d061000 35%,#1d061000 60%,#1d0610c0"], ["shine", "x2=\"0\" y2=\"1\"", "#ffffff00 35%,#ffffff 50%,#ffffff00 65%"], ["rock", "x2=\"0\" y2=\"1\"", "#4a1a36,#240c1d 32%,#0d0509"]].map(([n, d, c]) => `<linearGradient id="lk-${n}" x1="0" y1="0" ${d.includes("y2") ? d : d + ' y2="0"'}>${stops(c)}</linearGradient>`).join("")
  + [["moon", "#ffb79a,#f0465a 48%,#b3163f 82%,#8a0f35"], ["glow", "#ff3d5e80,#ff2d5633 55%,#ff2d5600"], ["burst", "#ffffff,#ffc2a0cc 22%,#ff4d6a55 50%,#ff4d6a00"]].map(([n, c]) => `<radialGradient id="lk-${n}">${stops(c)}</radialGradient>`).join("")
  + '</defs><circle class="halo" cx="500" cy="360" r="440" fill="url(#lk-glow)"/><g class="moon"><circle cx="500" cy="360" r="262" fill="url(#lk-moon)"/><g fill="#7a0c30" opacity=".3"><circle cx="400" cy="270" r="46"/><circle cx="600" cy="440" r="62"/><circle cx="430" cy="470" r="30"/><circle cx="640" cy="280" r="24"/><circle cx="350" cy="390" r="20"/></g></g><g class="turn"><circle cx="500" cy="360" r="296"/><circle cx="500" cy="360" r="280" stroke-dasharray="4 25.300" stroke-width="10"/>'
  + FIVE.map(a => `<path d="${PETAL}" transform="rotate(${a} 500 360) translate(500 76) scale(1.900)"/>`).join("") + "</g>"
  + '<g class="haze"><path d="M-1600 300H200a16 16 0 0 1 0 32H90a14 14 0 0 0 0 28H290a16 16 0 0 1 0 32H-1600Z"/><path d="M2600 440H790a16 16 0 0 0 0 32H900a14 14 0 0 1 0 28H700a16 16 0 0 0 0 32H2600Z"/></g>'
  + `<path class="ray" d="M590 0 501 640"/><path d="M426 694 452 652 500 636 552 648 580 694 500 720Z" fill="#7a3152"/><path d="M452 652 500 636 552 648 500 668Z" fill="#b0567a"/>${KATANA}<path d="${ROCK}" fill="url(#lk-rock)"/><path d="M440 688 500 656 520 760 430 800ZM318 768 366 706 440 688 430 800 340 850ZM690 764 640 706 566 690 520 760 610 830ZM222 800 318 768 340 850 250 930ZM782 796 690 764 610 830 740 900Z" fill="#ff9fc6" fill-opacity=".045" stroke="#ff9fc6" stroke-opacity=".09"/><path d="M110 915 180 880 222 800 318 768 366 706 440 688 470 664 500 656 540 666 566 690 640 706 690 764 782 796 826 876 892 912" fill="none" stroke="#ff7d98" stroke-width="2.400" stroke-linejoin="round" opacity=".75"/>`
  + '<g class="crack"><path pathLength="1" d="M500 658 488 684 498 704 476 730 484 752"/><path pathLength="1" d="M492 684 456 698 436 726 398 734 372 762"/><path pathLength="1" d="M502 664 528 694 522 716 560 736 580 730 618 762"/><path pathLength="1" d="M456 698 424 694 400 704"/><path pathLength="1" d="M560 736 566 764 592 782"/></g>'
  + '<ellipse class="ring" cx="500" cy="664" rx="300" ry="46"/><ellipse class="ring b" cx="500" cy="664" rx="300" ry="46"/><circle class="burst" cx="500" cy="650" r="250" fill="url(#lk-burst)"/>'
  + spread(14, (i, r) => `<path class="chip" style="--x:${Math.round((i / 13 - .5) * 620)}px;--y:${-Math.round(90 + r * 260)}px;--r:${Math.round(r * 700 - 350)}deg;--s:${(.7 + r).toFixed(2)}" d="M492 650 504 640 512 654 498 662Z"/>`)
  + spread(18, (i, r) => `<g class="fly" style="--x:${Math.round((i / 17 - .5) * 1100)}px;--y:${-Math.round(60 + r * 420)}px;--r:${Math.round(r * 900 - 300)}deg"><path d="${PETAL}" transform="translate(500 656) scale(${(1 + r).toFixed(2)})"/></g>`)
  + '</svg></div><s class="wave"></s>'
  + `<svg class="nook" viewBox="0 0 120 120"><path d="M4 116V30H30V4H116M14 116V40H40V14H116"/><g transform="translate(17 17) scale(.9)">${bloom}</g></svg>`.repeat(4)
  + spread(14, i => `<svg class="drift" style="left:${(i * 37 + 5) % 100}%;width:${12 + i * 5 % 13}px;--t:${-(i * 1.700 % 7)}s;--d:${6 + i % 4}s" viewBox="-7 -14.500 14 15"><path d="${PETAL}"/></svg>`)
  + `<div class="sign"><b>${[..."TANAPOL"].map((c, i) => `<span style="--n:${Math.abs(i - 3)};--x:${(3 - i) * 14}px">${c}</span>`).join("")}</b><i><svg viewBox="-15 -15 30 30">${bloom}<circle r="2.600"/></svg></i><em>桜の道</em></div>`;
const stage = make("stage", '<img class="tree" src="img/sakura-tree.svg" alt="">'), dimmer = make("dim"), grain = make("grain"), trail = make("trail", '<svg viewBox="-5 -5.500 10 11"><path d="M0 5C-4.600 2-4.200-3-1.300-5L0-3.300 1.300-5C4.200-3 4.600 2 0 5Z"/><path d="M0 4V0"/></svg>'.repeat(36)), load = make("load", LOAD);
for (const e of [grain, trail, load]) e.setAttribute("aria-hidden", "true");
document.body.prepend(stage, dimmer);
document.body.append(grain, trail);
// โคมไฟหนึ่งดวงต่อหนึ่งส่วน ลำดับต้องตรงกับหน้าเว็บ ช่องสุดท้ายคือตัวอักษรประดับแนวตั้ง
const PATH = [["about", "about", "自己紹介"], ["skills", "skills", "技芸"], ["work", D.vr.title, "防火"], ["flame", D.flame.title, "炎"], ["fire", D.fire.title, "救難"], ["more", "more", "余録"], ["edu", "edu", "学び"], ["contact", "contact", "ご縁"]];
// ภาพฉากหน้าของแต่ละช่วงระหว่างบท: [ภาพใน img/scene, คลาส, ท่าเคลื่อนไหวใน MOVES, จังหวะเหลื่อม, ตำแหน่ง]
const CUTS = {
  grove: [["bough", "bough l", "corner"], ["bush", "bush r", "corner"]],
  doors: [["door", "door l", "slide"], ["door", "door r", "slide"]],
  lamps: [[3, 15, 0.02], [17, 10, 0.09], [68, 9, 0.12], [80, 10, 0.05], [91.5, 8, 0]].map(([x, wide, lag], i) => ["chochin", `hang n${i}`, "drop", lag, `--x:${x}vw;--w:${wide}vw;--t:${-1.1 * i}s`]),
  shade: [["parasol", "parasol l", "roll"], ["parasol", "parasol small r", "roll"]],
  cranes: [[20, 66, 0], [12, 72, 0.13], [15, 48, -0.12], [8, 60, 0.2], [9, 64, -0.2], [6, 42, 0.08]].map(([wide, y, lag], i) => [i % 2 ? "crane2" : "crane", "crane", "fly", lag, `--w:${wide}vw;top:${y}vh`]),
  veil: [["veil", "veil l", "part"], ["veil", "veil r", "part"]],
  shrine: [["rope", "rope", "drop", 0], ["bell", "hang bell", "drop", 0.08, "--x:66vw;--w:10vw;--t:0s"]]
};
const lit = new Set();
let plain = keep.get("plain") === "1", scene = null, cuts = null, watch = null, rise = null;

function fonts() {
  const f = { zh: "Noto+Sans+SC:wght@400;600;700&family=Noto+Serif+SC:wght@700", ja: "Noto+Sans+JP:wght@400;600;700&family=Noto+Serif+JP:wght@700" }[lang];
  if (!f || document.getElementById("font-" + lang)) return;
  const l = document.createElement("link");
  l.id = "font-" + lang; l.rel = "stylesheet"; l.href = `https://fonts.googleapis.com/css2?family=${f}&display=swap`;
  document.head.append(l);
}

function render() {
  const kept = [...document.querySelectorAll("#mail [name]")].map(f => [f.name, f.value]);
  const v = o => esc(pick(o));
  const list = a => `<ul class="points">${pick(a).map(p => `<li>${esc(p)}</li>`).join("")}</ul>`;
  const code = (u, n) => `<a class="btn" href="${esc(u)}">${t("code")}<span class="sr"> ${esc(n)}</span></a>`;
  const stack = s => `<p class="stack"><b>${t("built")}</b> ${esc(s)}</p>`;
  const file = k => `pdf/Tanapol-Treerattananupap-${k}${lang === "th" ? "-TH" : ""}.pdf`, pdf = file("Resume"), folio = file("Portfolio");
  const other = lang === "th" ? "en" : "th";
  const langs = head => ORDER.map(l => `<button type="button"${head ? ` id="lang-${l}"` : ""} data-lang="${l}" lang="${LANGS[l][1]}" aria-pressed="${l === lang}">${LANGS[l][0]}</button>`).join("");
  const links = `<a href="#about">${t("about")}</a><a href="#skills">${t("skills")}</a><a href="#work">${t("work")}</a><a href="#edu">${t("edu")}</a><a href="#contact">${t("contact")}</a>`;
  const shot = (s, i, all) => `<div class="shot">${pic(...s)}<p class="cap" aria-hidden="true"><span>${v(s[3])}</span><span>0${i + 1} / 0${all.length}</span></p></div>`;
  const pic = (f, w, h, a, c = "") => `<figure class="tilt ${c}"><button type="button" data-big="img/${f}" aria-label="${t("big")}: ${v(a)}"><img src="img/${f}" width="${w}" height="${h}" alt="${v(a)}"></button></figure>`;
  const open = (id, cls = "") => {
    const n = PATH.findIndex(p => p[0] === id);
    return `<section class="ch" data-id="${id}"><div id="${id}" class="pane ${cls}"><span class="kanji rise" lang="ja" aria-hidden="true">${PATH[n][2]}</span>`;
  };
  const cut = k => `</div>${CUTS[k].map(([img, cls, move, lag = 0, css = ""]) => `<img class="cut ${cls}" data-cut="${img}" data-move="${move}" data-lag="${lag}" style="${css}" alt="" hidden>`).join("")}</section>`;
  const h2 = s => `<h2 class="rise">${s}</h2>`;
  root.lang = LANGS[lang][1];
  document.title = `${pick(D.name)} | Resume`;
  fonts();
  document.getElementById("app").innerHTML = `
<a class="skip" href="#main">${t("skip")}</a>
<header><nav aria-label="${t("nav")}">
  <a class="brand" href="#top" aria-label="ゆう (Tanapol), ${t("home")}"><svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><circle cx="16" cy="17" r="8" fill="#ff7fb0"/><path d="M3 8c8 2 18 2 26 0M6 14h20M9 9v18M23 9v18" fill="none" stroke="#fff0f6" stroke-width="2.200" stroke-linecap="round"/></svg><span lang="ja">ゆう</span></a>
  <div class="links">${links}</div>
  <button type="button" class="quick" id="quick" aria-pressed="${plain}">${t(plain ? "full" : "quick")}</button>
  <div class="lang" role="group" aria-label="${t("langs")}">${langs(true)}</div>
  <button type="button" class="burger" id="burger" aria-haspopup="dialog" aria-label="${t("menu")}"><i></i><i></i></button>
</nav></header>
<main id="main" tabindex="-1">
<section class="hero" id="top">
  <img class="twig" data-cut="twig" data-k="0.14" alt="" hidden>
  <p class="headline" lang="en"><small>Resume</small>${esc(W.position)}</p>
  <span class="kanji" lang="ja" aria-hidden="true">桜の道</span>
  <div class="enter"><p>${t("scroll")}</p><ol>${["about", "skills", "work", "contact"].map((id, i) => `<li><a href="#${id}"><b>0${i + 1}</b>${t(id)}</a></li>`).join("")}</ol></div>
  <div class="toys" hidden><button type="button" id="tour" class="tour"><img data-cut="peek" alt="" hidden><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M6 3l15 9-15 9z" fill="currentColor"/></svg><span></span></button><button type="button" id="hanabi">${t("hanabi")}</button><button type="button" id="sound"></button><button type="button" id="motion"></button></div>
</section>
${open("about", "me")}
    ${D.photo ? `<img class="photo" src="${esc(D.photo)}" alt="${v(D.name)}">` : ""}
    <h1 class="rise">${v(D.name)}</h1>
    <div class="rise"><p class="alt" lang="${other}">${esc(D.name[other])}</p>
    <p class="position" lang="en">${esc(W.position)}</p>
    <p class="sum">${v(W.summary)}</p><p class="avail">${v(W.period)}</p>
    <p class="acts"><a class="btn fill" href="#work">${t("seeWork")}</a><a class="btn" href="${pdf}">${t("cv")}</a><a class="btn" href="${folio}">${t("folio")}</a></p>
    <ul class="reach"><li>${v(D.city)}</li><li><a href="mailto:${esc(D.email)}">${t("email")}</a></li><li><a href="https://${esc(D.github)}">GitHub</a></li><li><a href="https://www.${esc(D.linkedin)}">LinkedIn</a></li></ul></div>
${cut("grove")}
${open("skills")}${h2(t("skills"))}
  <dl class="stats rise">${W.stats.map(([n, l]) => `<div><dt>${v(l)}</dt><dd data-n="${n}">${n}</dd></div>`).join("")}</dl>
  ${W.skills.map(([k, note, items]) => `<div class="kit rise"><div><h3>${v(k)}</h3><p>${v(note)}</p></div><ul>${items.map(([f, n]) => `<li class="tilt"><img src="img/skills/${f}.svg" width="36" height="36" alt="">${esc(n)}</li>`).join("")}</ul></div>`).join("")}
${cut("doors")}
${open("work")}<p class="quest rise">${t("main")}</p>${h2(esc(D.vr.title))}
  <div class="two rise"><div><p class="meta">${v(D.vr.meta)}</p><p class="lead">${v(W.vr.lead)}</p></div><div>${stack(D.vr.stack)}<p class="acts">${code(D.vr.url, D.vr.title)}</p></div></div>
  <div class="shots rise">${D.vr.shots.map(shot).join("")}</div>
  <ol class="steps rise">${D.vr.steps.map(s => `<li><b lang="en">${s.k}</b><span>${v(s)}</span></li>`).join("")}</ol>
  <div class="rise">${list(W.vr.points)}</div>
${cut("lamps")}
${open("flame", "pair")}<div class="rise">${pic(D.flame.img[0], 1280, 720, D.flame.img[1])}</div>
  <div><p class="quest rise">${t("side")}</p>${h2(esc(D.flame.title))}<div class="rise"><p class="meta">${v(D.flame.meta)}</p><p class="lead">${v(W.flame.lead)}</p>${list(W.flame.points)}${stack(D.flame.stack)}<p class="acts"><a class="btn fill" href="${esc(D.flame.download)}">${t("play")}</a>${code(D.flame.url, D.flame.title)}</p></div></div>
${cut("shade")}
${open("fire", "pair even")}<div><p class="quest rise">${t("side")}</p>${h2(esc(D.fire.title))}<div class="rise"><p class="meta">${v(D.fire.meta)}</p><p class="lead">${v(W.fire.lead)}</p>${stack(D.fire.stack)}<p class="note">${v(D.fire.note)}</p><p class="acts">${code(D.fire.url, D.fire.title)}</p></div></div>
  <div class="phones rise">${D.fire.shots.map(([f, a]) => pic(f, 515, 1145, a)).join("")}</div>
${cut("cranes")}
${open("more")}${h2(t("more"))}<div class="cells rise">${D.more.map(p => `<article class="tilt"><h3>${esc(p.title)}</h3><p class="meta">${v(p.meta)}</p><p>${v(p.text)}</p>${stack(p.stack)}<p class="acts">${code(p.url, p.title)}</p></article>`).join("")}</div>
${cut("veil")}
${open("edu", "cells-wrap")}<div class="cells rise"><div class="cell"><h2>${t("edu")}</h2><h3>${v(D.edu.degree)}</h3><p>${v(D.edu.school)}</p><p>${[v(D.edu.year), D.studyStart[lang] && v(D.studyStart), v(D.edu.end), D.gpa && `${t("gpa")} ${esc(D.gpa)}`].filter(Boolean).join({ zh: "，", ja: "、" }[lang] || ", ")}</p>
    <h2 class="next">${t("spoken")}</h2><dl class="spoken">${D.spoken.map(([n, b]) => `<div><dt>${v(n)}</dt><dd>${v(b)}</dd></div>`).join("")}</dl></div>
  <div class="cell"><h2>${t("certs")}</h2>${D.certs.map(([n, b, img]) => `<div class="cert">${img ? pic(...img, { en: n }) : ""}<div><h3>${esc(n)}</h3><p>${v(b)}</p></div></div>`).join("")}</div></div>
${cut("shrine")}
${open("contact", "talk")}${h2(t("hire"))}<p class="lead rise">${esc(W.position)}</p><div class="rise"><p class="avail">${v(W.period)}</p></div>
  <form id="mail" class="rise">
    <p><label for="f-name">${t("fName")}</label><input id="f-name" name="name" autocomplete="name" maxlength="100" required></p>
    <p><label for="f-email">${t("fEmail")}</label><input id="f-email" name="email" type="email" autocomplete="email" maxlength="200" required></p>
    <p class="wide"><label for="f-subject">${t("fSubject")}</label><input id="f-subject" name="subject" maxlength="150" required></p>
    <p class="wide"><label for="f-message">${t("fMessage")}</label><textarea id="f-message" name="message" rows="6" aria-describedby="f-hint" required></textarea></p>
    <p class="wide hint" id="f-hint">${t("hint")}</p>
    <div class="wide send"><button class="btn go-mail" type="submit"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm-.5 1.500L12 13l8.500-6.500" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"/></svg>${t("send")}</button></div>
    <p class="wide status" role="status"></p>
  </form>
  <div class="other rise"><h3>${t("direct")}</h3><ul><li><a href="mailto:${esc(D.email)}">${esc(D.email)}</a></li><li><a href="https://${esc(D.github)}">${esc(D.github)}</a></li><li><a href="https://www.${esc(D.linkedin)}">LinkedIn</a></li><li><a href="${pdf}">${t("cv")}</a></li><li><a href="${folio}">${t("folio")}</a></li><li><a href="#top">${t("home")}</a></li></ul></div>
</div></section>
</main>
<nav class="path" aria-label="${t("path")}"><svg class="beam" viewBox="0 0 56 20" width="56" height="20" aria-hidden="true"><path d="M1 1Q28 8 55 1L53 7Q28 12 3 7Z" fill="#2a0f1c" stroke="#7a3d59" stroke-width=".6"/><path d="M4 7.500Q28 12.500 52 7.500L51 11Q28 15 5 11Z" fill="#c92f4e"/><path d="M25 11h6v6h-6z" fill="#e8b06a"/><radialGradient id="glow" cx=".5" cy=".58" r=".62"><stop stop-color="#fff3c9"/><stop offset=".38" stop-color="#ffb45e"/><stop offset="1" stop-color="#d8303f"/></radialGradient></svg>${PATH.map(([id, k]) => `<a href="#${id}" data-to="${id}"><svg viewBox="0 0 32 44" width="27" height="37" aria-hidden="true"><path class="paper" d="M10 9C2.500 13 2.500 27 10 31H22C29.500 27 29.500 13 22 9Z"/><path class="fire" d="M10 9C2.500 13 2.500 27 10 31H22C29.500 27 29.500 13 22 9Z" fill="url(#glow)"/><path class="ribs" d="M6.300 13.500Q16 16 25.700 13.500M4.700 18Q16 20.500 27.300 18M4.700 22.500Q16 25 27.300 22.500M6.300 27Q16 29.500 25.700 27"/><path class="caps" d="M10.500 6h11a1 1 0 0 1 1 1v2.200h-13V7a1 1 0 0 1 1-1ZM9.500 30.800h13V33a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1Z"/><path class="tassel" d="M16 34v2.500M14.600 36.500h2.800l.8 6.500h-4.400Z"/></svg><span>${T[k] ? t(k) : esc(k)}</span></a>`).join("")}</nav>
<p class="toast" role="status"></p>
<dialog id="menu" aria-label="${t("menu")}"><button type="button" class="x" data-close>${t("close")}</button><svg class="defs" width="0" height="0" aria-hidden="true"><clipPath id="warp" clipPathUnits="objectBoundingBox"><path d="M.018 .012C.3 .03 .7 .024 .985 .004Q1 .006 .998 .03C.988 .3 .984 .7 .998 .965Q1 .992 .98 .99C.7 .975 .35 .978 .02 .998Q.002 .996 .004 .97C.014 .7 .018 .3 .004 .04Q.002 .014 .018 .012Z"/></clipPath></svg><div class="big">${links}</div><div class="lang" role="group" aria-label="${t("langs")}">${langs(false)}</div></dialog>
<dialog id="view" aria-label="${t("big")}"><img alt=""><p></p><div><button type="button" class="btn" data-step="-1">${t("prev")}</button><button type="button" class="btn" data-step="1">${t("next")}</button><button type="button" class="btn fill" data-close>${t("close")}</button></div></dialog>`;
  const form = document.getElementById("mail");
  for (const [n, x] of kept) form.elements[n].value = x;
  dress();
  toys();
  follow();
}

// ภาพฉากหน้าขึ้นเมื่อฉาก 3D พร้อม ภาพระหว่างบทโหลดตอนใกล้ถึง (ดู scrolled)
function wear(i) { i.src = cuts[i.dataset.cut] || `img/scene/${i.dataset.cut}.webp`; i.hidden = false; }
function dress() { if (cuts) document.querySelectorAll("[data-cut]:not(.cut)").forEach(wear); }
function toys() {
  if (!scene) return;
  document.querySelector(".toys").hidden = false;
  root.classList.toggle("still", !scene.playing);
  document.getElementById("motion").textContent = t(scene.playing ? "pause" : "resume");
  document.getElementById("sound").textContent = t(sound.on ? "soundOff" : "soundOn");
  document.querySelector("#tour span").textContent = t(tour.on ? "tourStop" : "tour");
}

// ส่วนไหนอยู่กลางจอ โคมของส่วนนั้นจะติด
function follow() {
  watch?.disconnect();
  rise?.disconnect();
  const mark = () => document.querySelectorAll(".path a").forEach(a => a.classList.toggle("lit", lit.has(a.dataset.to)));
  watch = new IntersectionObserver(list => {
    for (const e of list) {
      const id = e.target.dataset.id, n = PATH.findIndex(p => p[0] === id), link = document.querySelector(`.path [data-to="${id}"]`);
      if (!e.isIntersecting) { link?.removeAttribute("aria-current"); continue; }
      link?.setAttribute("aria-current", "true");
      if (n >= 0) link.parentNode.style.setProperty("--at", n);
      scene?.side(narrow.matches ? 0 : id === "about" ? 0.2 : id === "contact" ? 0.25 : 0);
      if (n < 0 || lit.has(id)) continue;
      lit.add(id);
      scene?.light(n);
      sound.bell(n);
      mark();
      if (lit.size === PATH.length) {
        scene?.finale();
        if (scene && !plain) { tell("allLit"); }
      }
    }
  }, { rootMargin: "-42% 0px -42% 0px" });
  document.querySelectorAll(".hero, .pane").forEach(s => { if (s.id !== "top") s.dataset.id = s.id; watch.observe(s); });
  rise = new IntersectionObserver(list => {
    for (const e of list) if (e.isIntersecting) { e.target.classList.add("on"); rise.unobserve(e.target); if (e.target.matches(".stats")) count(e.target); }
  }, { rootMargin: "0px 0px -9% 0px" });
  document.querySelectorAll(".rise").forEach(e => rise.observe(e));
  mark();
  measure();
}
let hush = 0;
function tell(k) {
  const el = document.querySelector(".toast");
  el.textContent = t(k);
  clearTimeout(hush);
  hush = setTimeout(() => { document.querySelector(".toast").textContent = ""; }, 6000);
}
let counted = false;
function count(box) {
  if (counted || !scene?.playing || plain) return;
  counted = true;
  const from = performance.now(), all = [...box.querySelectorAll("[data-n]")];
  const step = now => {
    const k = Math.min(1, (now - from) / 1400), e = 1 - Math.pow(1 - k, 3);
    for (const d of all) d.textContent = Math.round(d.dataset.n * e);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ตำแหน่งเลื่อน -> บทที่กล้องอยู่ ความมืดของฉาก และการเลื่อนของภาพฉากหน้า
let panes = [], layers = [], queued = false;
function measure() {
  panes = PATH.map(([id]) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY]; });
  // กิ่งไม้เลื่อนไปกับหน้า ส่วนโคมกับกำแพงโผล่จากขอบล่างของจอตอนอยู่ระหว่างบท
  layers = [...document.querySelectorAll(".cut, .twig")].map(el => { const r = el.parentNode.getBoundingClientRect(), hang = el.matches(".twig"); return { el, hang, side: el.classList.contains("r") ? 1 : -1, at: r.bottom + scrollY + (hang ? 0 : innerHeight * 0.44), k: +el.dataset.k, move: MOVES[el.dataset.move], lag: +el.dataset.lag }; });
  scrolled();
}
const unit = x => Math.min(1, Math.max(0, x));
// ท่าเข้าออกของภาพฉากหน้า d คือระยะจากกลางช่วง (บวก = ยังไม่ถึง ลบ = ผ่านแล้ว) คืน [เลื่อน, หมุน] หรือ null เมื่ออยู่นอกจอ
const pct = (x, y) => `${x.toFixed(1)}% ${y.toFixed(1)}%`;
const ease = (v, a, b) => { const k = unit((v - a) / (b - a)); return k * k; };
const MOVES = {
  corner(d, s) { const e = ease(Math.abs(d), 0.16, 0.62); return e < 1 ? [pct(s * e * 45, e * 105)] : null; },
  slide(d, s) { const e = d > 0 ? ease(d, 0.06, 0.42) : ease(-d, 0.02, 0.32); return e < 1 ? [pct(s * e * 102, 0)] : null; },
  drop(d, s, lag) { const e = d > 0 ? ease(d, 0.04 + lag, 0.34 + lag) : ease(-d, 0.24 - lag, 0.52 - lag); return e < 1 ? [pct(0, -e * 104)] : null; },
  roll(d, s) { const e = d > 0 ? ease(d, 0.08, 0.46) : ease(-d, 0.02, 0.34); return e < 1 ? [pct(s * e * 115, e * 30), s * d * 300] : null; },
  fly(d, s, lag) { const k = 0.5 - (d + lag) / 1.05; return k > 0 && k < 1 ? [`${(k * 150 - 30).toFixed(1)}vw ${(-26 * k - 9 * Math.sin(k * 7 + lag * 20)).toFixed(1)}vh`, Math.cos(k * 7 + lag * 20) * -9] : null; },
  part(d, s) { const e = ease(Math.abs(d), 0.12, 0.5); return e < 1 ? [pct(s * e * 60, -e * 100)] : null; }
};
function scrolled() {
  queued = false;
  if (plain) return;
  const y = scrollY, h = innerHeight;
  let u = 0, dark = 0, from = 0, was = 0;
  panes.forEach(([top, bottom], i) => {
    const n = i + 1, a = Math.max(from + 1, top - h * 0.45), b = Math.max(a + 1, bottom - h * 0.7), hi = n === PATH.length ? n : n + 0.12;
    if (y >= a) u = n - 0.12 + (hi - n + 0.12) * unit((y - a) / (b - a)); else if (y > from) u = was + (n - 0.12 - was) * unit((y - from) / (a - from));
    from = b; was = hi;
    dark = Math.max(dark, unit((h * 0.92 - (top - y)) / (h * 0.42)) * unit((bottom - y - h * 0.12) / (h * 0.32)));
  });
  scene?.walk(u);
  root.classList.toggle("start", y < h * 0.5);
  dimmer.style.opacity = dark;
  for (const l of layers) {
    const d = (l.at - y - h / 2) / h;
    if (l.hang) { if (scene?.playing && Math.abs(d) < 1.6) l.el.style.translate = `0 ${(d * h * l.k).toFixed(1)}px`; continue; }
    if (l.el.hidden && cuts && Math.abs(d) < 3.5) wear(l.el);
    const at = l.move(d, l.side, l.lag);
    l.el.style.visibility = at ? "visible" : "hidden";
    if (!at) continue;
    l.el.style.translate = at[0];
    if (at[1] !== undefined) l.el.style.rotate = at[1].toFixed(1) + "deg";
  }
}
addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(scrolled); } }, { passive: true });
new ResizeObserver(measure).observe(document.getElementById("app"));

function setPlain(v) {
  plain = v;
  if (v) { tour.stop(); sound.set(false); }
  root.classList.toggle("plain", v);
  scene?.hide(v);
  keep.set("plain", v ? "1" : "0");
}
function setLang(l) {
  lang = l;
  keep.set("lang", lang);
  const u = new URL(location.href);
  u.searchParams.set("lang", lang);
  try { history.replaceState(null, "", u); } catch {}
  // อยู่บทไหนก็กลับมาบทเดิม เพราะความยาวข้อความแต่ละภาษาไม่เท่ากัน
  const here = [...document.querySelectorAll(".pane")].reverse().find(p => p.getBoundingClientRect().top < innerHeight * 0.6), off = here?.getBoundingClientRect().top;
  render();
  if (here) scrollBy({ top: document.getElementById(here.id).getBoundingClientRect().top - Math.max(off, -200), behavior: "instant" });
  const b = document.getElementById("lang-" + lang);
  (b.offsetParent ? b : document.getElementById("burger")).focus({ preventScroll: true });
}

// เดินชมอัตโนมัติ หยุดเมื่อผู้ใช้เลื่อน แตะ หรือกดปุ่ม
const tour = {
  on: false,
  start() {
    if (!scene) return;
    if (!scene.playing) scene.toggle();
    tour.on = true;
    let last = performance.now(), pos = scrollY;
    const step = now => {
      if (!tour.on) return;
      const text = +dimmer.style.opacity > 0.6;
      pos += ((now - last) / 1000) * innerHeight * (text ? 0.16 : 0.34);
      last = now;
      scrollTo({ top: pos, behavior: "instant" });
      if (pos >= root.scrollHeight - innerHeight) tour.stop(); else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    toys();
  },
  stop() { if (tour.on) { tour.on = false; toys(); } }
};
for (const e of ["wheel", "touchstart", "keydown", "pointerdown"]) addEventListener(e, x => { if (!x.target.closest?.("#tour")) tour.stop(); }, { passive: true });

// เพลงบรรเลงที่แต่งเอง (โน้ตอยู่ใน src/music.js) กับเสียงลม ปิดไว้ก่อนเสมอ เพลงโหลดเมื่อกดเปิดครั้งแรก
const sound = {
  on: false, ctx: null, out: null, song: null,
  set(v) {
    if (v === sound.on) return;
    sound.on = v;
    if (v && !sound.ctx) {
      const c = sound.ctx = new AudioContext(), n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = b.getChannelData(0), f = c.createBiquadFilter(), g = c.createGain(), slow = c.createOscillator(), depth = c.createGain();
      let x = 0;
      for (let i = 0; i < d.length; i++) { x = x * 0.985 + (Math.random() * 2 - 1) * 0.05; d[i] = x * Math.min(1, i / 9000, (d.length - i) / 9000); }
      n.buffer = b; n.loop = true;
      f.type = "lowpass"; f.frequency.value = 520; slow.frequency.value = 0.09; depth.gain.value = 260; g.gain.value = 0.14;
      sound.out = c.createGain(); sound.out.gain.value = 0;
      slow.connect(depth).connect(f.frequency); n.connect(f).connect(g).connect(sound.out).connect(c.destination);
      n.start(); slow.start();
    }
    if (v) sound.ctx.resume();
    sound.out?.gain.setTargetAtTime(v ? 0.55 : 0, sound.ctx.currentTime, 0.4);
    if (v) { sound.play(); sound.bell(0); } else setTimeout(() => { if (!sound.on) sound.ctx?.suspend(); }, 2000);
    toys();
  },
  // วนช่วง 80 วินาทีตรงกลางไฟล์ หัวกับท้ายซ้อนกันจึงไม่สะดุด โหลดไม่ได้ก็เหลือเสียงลม กดเปิดใหม่จะลองอีกครั้ง
  async play() {
    if (sound.song) return;
    const s = sound.song = sound.ctx.createBufferSource();
    try {
      const r = await fetch("audio/sakura.mp3");
      if (!r.ok) throw r.status;
      s.buffer = await sound.ctx.decodeAudioData(await r.arrayBuffer());
      s.loop = true; s.loopStart = 0.5; s.loopEnd = 80.5;
      s.connect(sound.out); s.start();
    } catch { sound.song = null; }
  },
  // เสียงพลุแตก: ตุ้มต่ำ ลมอัด แล้วเสียงแตกพรายของพลุหลิว
  boom(form, big, pan) {
    if (!sound.on) return;
    const c = sound.ctx, now = c.currentTime, p = c.createStereoPanner(), low = c.createOscillator(), g = c.createGain();
    if (!sound.hiss) { sound.hiss = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = sound.hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    p.pan.value = pan * 0.6; p.connect(sound.out);
    low.frequency.setValueAtTime(95, now); low.frequency.exponentialRampToValueAtTime(38, now + 0.35);
    g.gain.setValueAtTime(0.34 * big, now); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
    low.connect(g).connect(p); low.start(now); low.stop(now + 0.8);
    const puff = (at, len, type, hz, vol) => {
      const n = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain();
      n.buffer = sound.hiss; n.loop = true; f.type = type; f.frequency.value = hz;
      v.gain.setValueAtTime(vol, at); v.gain.exponentialRampToValueAtTime(0.0001, at + len);
      n.connect(f).connect(v).connect(p); n.start(at, Math.random()); n.stop(at + len);
    };
    puff(now, 0.7, "lowpass", 620, 0.3 * big);
    if (form === "willow") for (let i = 0; i < 22; i++) puff(now + 0.5 + Math.random() * 1.6, 0.03, "highpass", 3200, 0.05);
  },
  // ระฆังใช้โน้ตในบันไดเสียงเดียวกับเพลง หนึ่งโน้ตต่อหนึ่งบท
  bell(i) {
    if (!sound.on) return;
    const c = sound.ctx, now = c.currentTime, base = [392, 466.16, 587.33, 783.99, 932.33, 1174.66, 1567.98, 1864.66][i];
    [[1, 0.11, 3.6], [2.76, 0.04, 1.8], [5.4, 0.015, 0.8]].forEach(([k, a, len]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.frequency.value = base * k;
      g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(a, now + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, now + len);
      o.connect(g).connect(sound.out); o.start(now); o.stop(now + len);
    });
  }
};
document.addEventListener("visibilitychange", () => { if (sound.on) document.hidden ? sound.ctx.suspend() : sound.ctx.resume(); });

// กลีบซากุระร่วงตามทางที่ลากเมาส์ และการ์ดที่เอียงตามเมาส์
const spot = { x: NaN, y: 0, gone: 0, next: 0, tilt: null }, TINT = ["#ffc3da", "#ffe3ee", "#ff9fc6"];
function shed(x, y, push) {
  const p = trail.children[spot.next++ % trail.children.length], some = (a, b) => a + Math.random() * (b - a);
  const drop = some(90, 190), sway = some(9, 24) * (Math.random() < 0.5 ? -1 : 1), turn = some(0, 360), spin = some(-200, 200), size = some(13, 21);
  p.style.width = size + "px"; p.style.fill = TINT[Math.floor(Math.random() * 3)];
  p.getAnimations().forEach(a => a.cancel());
  // ร่วงช้าก่อนแล้วค่อยเร็วขึ้น ส่ายซ้ายขวา พลิกตัว แล้วจางหาย
  p.animate(Array.from({ length: 9 }, (_, i) => {
    const t = i / 8;
    return { opacity: t < 0.1 ? 0.5 : t < 0.7 ? 1 : (1 - t) * 3.3,
      transform: `translate(${x + push * t * (2 - t) + Math.sin(t * 7) * sway}px,${y + drop * (0.35 * t + 0.65 * t * t)}px) rotate(${turn + spin * t}deg) rotateY(${Math.sin(t * 6) * 60}deg)` };
  }), { duration: some(1700, 2900) });
}
const flat = c => { if (c) for (const p of ["--rx", "--ry"]) c.style.setProperty(p, "0deg"); };
addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse" || plain || calm.matches) return;
  const dx = e.clientX - spot.x, dy = e.clientY - spot.y, far = Math.hypot(dx, dy);
  if (far && !root.classList.contains("still")) {
    // หนึ่งกลีบต่อระยะราว 45px ลากเร็วก็กระจายตามเส้นทาง
    spot.gone += far;
    const n = Math.min(4, Math.floor(spot.gone / 45));
    if (n) spot.gone = 0;
    for (let i = 1; i <= n; i++) shed(spot.x + dx * i / n + 20 + Math.random() * 14, spot.y + dy * i / n + 24, Math.max(-40, Math.min(40, dx * 0.7)));
  }
  spot.x = e.clientX; spot.y = e.clientY;
  const c = e.target.closest?.(".tilt");
  if (c !== spot.tilt) { flat(spot.tilt); spot.tilt = c; }
  if (!c) return;
  const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  c.style.setProperty("--ry", ((x - 0.5) * 9).toFixed(2) + "deg"); c.style.setProperty("--rx", ((0.5 - y) * 9).toFixed(2) + "deg");
  c.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); c.style.setProperty("--my", (y * 100).toFixed(1) + "%");
}, { passive: true });
root.addEventListener("mouseleave", () => { spot.x = NaN; spot.gone = 0; });

// ภาพใหญ่ เลื่อนดูภาพในส่วนเดียวกันได้
let album = [], shown = 0;
function show(i) {
  shown = (i + album.length) % album.length;
  const box = document.getElementById("view"), src = album[shown].querySelector("img");
  box.querySelector("img").src = src.src; box.querySelector("img").alt = src.alt; box.querySelector("p").textContent = src.alt;
  box.querySelectorAll("[data-step]").forEach(b => { b.hidden = album.length < 2; });
  if (!box.open) box.showModal();
}
addEventListener("keydown", e => {
  const box = document.getElementById("view");
  if (box?.open && album.length > 1 && /^Arrow(Left|Right)$/.test(e.key)) show(shown + (e.key === "ArrowRight" ? 1 : -1));
});

// หน้าโหลด: รอฟอนต์กับฉาก ไม่เกิน 6 วินาที แล้วกล้องจึงลดตัวลงมาที่ประตู
// เปิดครั้งแรกค้างไว้อย่างน้อย 3 วินาทีให้ดาบปักและชื่อขึ้นครบ เปิดซ้ำในแท็บเดิมไม่ต้องรอ ดาบปักอยู่แล้ว
let entered = false;
function enter() {
  if (entered) return;
  entered = true;
  load.classList.add("done");
  setTimeout(() => load.remove(), 1100);
  scene?.begin();
}
// สร้างฉาก 3D กินเครื่องราว 2 วินาทีจนภาพค้าง จึงรอให้ดาบปักและชื่อขึ้นครบก่อนค่อยเริ่ม
const world = wait => new Promise(r => setTimeout(() => {
  const e = document.createElement("script");
  e.src = "sakura3d.js"; e.onload = e.onerror = r;
  document.body.append(e);
}, wait));
if (plain) world(0);
else {
  document.body.append(load);
  setTimeout(enter, 6000);
  const page = new Promise(r => { document.readyState === "complete" ? r() : addEventListener("load", r, { once: true }); });
  let seen = true;
  try { seen = !!sessionStorage.seen; sessionStorage.seen = 1; } catch { /* เบราว์เซอร์ปิดที่เก็บข้อมูลไว้ */ }
  load.classList.toggle("again", seen);
  const built = world(seen || calm.matches ? 0 : 2050);
  const struck = new Promise(r => setTimeout(r, seen || calm.matches ? 0 : 3000));
  Promise.all([page, document.fonts?.ready, struck, built]).then(enter, enter);
}

window.sakuraStage = stage;
// sakura3d.js เรียกเมื่อฉากพร้อม
window.sakuraReady = s => {
  scene = s;
  cuts = s.cuts || cuts;
  s.boom = sound.boom;
  root.classList.add("live");
  PATH.forEach(([id], i) => { if (lit.has(id)) s.light(i); });
  if (entered || plain) s.begin();
  if (plain) s.hide(true);
  dress();
  toys();
  follow();
};
window.sakuraLost = () => { tour.stop(); scene = null; root.classList.remove("live"); document.querySelector(".toys").hidden = true; };

// ฟอร์มติดต่อ: ไม่มีเซิร์ฟเวอร์ เปิดแอปอีเมลของผู้ติดต่อพร้อมข้อความ
// Windows เปิดลิงก์ mailto ที่ยาวกว่าราว 2,000 ตัวอักษรไม่ได้ (อักษรไทย 1 ตัวนับเป็น 9)
const LIMIT = /Win/.test(navigator.platform) ? 1900 : 8000;
const say = s => { document.querySelector("#mail .status").textContent = s; };
const read = () => Object.fromEntries([...new FormData(document.getElementById("mail"))].map(([k, x]) => [k, x.trim()]));
const letter = f => `${f.message}\n\n${f.name}\n${f.email}`;
const mailto = (s, b) => `mailto:${D.email}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(b.replace(/\r?\n/g, "\r\n"))}`;
const copy = async s => {
  try { await navigator.clipboard.writeText(s); return true; } catch { return false; }
};
const openMail = u => { const a = document.createElement("a"); a.href = u; document.body.append(a); a.click(); a.remove(); };
// ช่องที่มีแต่เว้นวรรคถือว่ายังไม่ได้กรอก
function filled() {
  const form = document.getElementById("mail"), f = read(), blank = Object.keys(f).find(k => !f[k]);
  if (blank) form.elements[blank].value = "";
  return form.reportValidity();
}
document.addEventListener("submit", async e => {
  if (e.target.id !== "mail") return;
  e.preventDefault();
  if (!filled()) return;
  const f = read();
  const full = mailto(f.subject, letter(f));
  if (full.length <= LIMIT) { openMail(full); say(t("opened") + D.email); return; }
  const ok = await copy(letter(f));
  say(ok ? t("long") : t("longFail") + D.email);
  if (ok) openMail(mailto(f.subject, t("paste")));
});
let aimed = false;
setPlain(plain);
render();
document.addEventListener("click", e => {
  const hit = s => e.target.closest(s);
  if (hit("#quick")) { setPlain(!plain); render(); if (scene && !plain) scene.begin(); document.getElementById("quick").focus({ preventScroll: true }); scrollTo({ top: 0, behavior: "instant" }); return; }
  if (hit("#burger")) { document.getElementById("menu").showModal(); return; }
  if (hit("#sound")) { sound.set(!sound.on); return; }
  if (hit("#tour")) { tour.on ? tour.stop() : tour.start(); return; }
  if (scene && hit("#hanabi")) { scene.show(); toys(); if (!aimed) { aimed = true; tell("aim"); } return; }
  // จุดพลุปุ่มแรกแล้ว แตะที่ว่างบนหน้าแรกเพื่อจุดเองได้
  if (scene && aimed && hit(".hero") && !hit("a, button")) { scene.spark((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); return; }
  if (scene && hit("#motion")) { scene.toggle(); if (!scene.playing) tour.stop(); toys(); return; }
  const big = hit("[data-big]");
  if (big) { album = [...big.closest(".pane").querySelectorAll("[data-big]")]; show(album.indexOf(big)); return; }
  const step = hit("[data-step]");
  if (step) { show(shown + +step.dataset.step); return; }
  // ปิดหน้าต่างเมื่อกดปุ่มปิด ลิงก์ในเมนู หรือพื้นที่ว่าง
  const box = hit("dialog");
  if (box && (e.target === box || hit("[data-close], .big a"))) box.close();
  const b = hit("[data-lang]");
  if (b && b.dataset.lang !== lang) setLang(b.dataset.lang); else if (b) box?.close();
});
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
