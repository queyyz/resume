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
  hear: ["แตะเพื่อเปิดเสียง", "Tap for sound", "点击开启声音", "タップで音を出す"], soundOn: ["เปิดเสียง", "Sound on", "开启声音", "音を出す"], soundOff: ["ปิดเสียง", "Sound off", "关闭声音", "音を消す"], tour: ["เดินชมอัตโนมัติ", "Walk for me", "自动游览", "自動で歩く"], tourStop: ["หยุดเดิน", "Stop walking", "停止游览", "歩くのを止める"],
  copied: ["คัดลอกชื่อ Discord แล้ว", "Discord username copied", "已复制 Discord 用户名", "Discord のユーザー名をコピーしました"],
  quick: ["อ่านแบบเร็ว", "Quick read", "快速阅读", "シンプル表示"], full: ["กลับเข้าฉาก", "Back to the scene", "返回场景", "シーンに戻る"], menu: ["เมนู", "Menu", "菜单", "メニュー"], close: ["ปิด", "Close", "关闭", "閉じる"],
  main: ["Main Quest", "Main Quest", "主线任务", "メインクエスト"], side: ["Side Quest", "Side Quest", "支线任务", "サブクエスト"],
  path: ["โคมไฟบอกตำแหน่ง", "Lanterns: page sections", "灯笼：页面章节", "灯籠：ページの章"], allLit: ["จุดโคมครบทุกดวงแล้ว โคมลอยกำลังขึ้นฟ้า", "Every lantern is lit. Watch the sky lanterns rise.", "灯笼已全部点亮，天灯正在升起。", "すべての灯籠に火がともり、天灯が昇り始めました。"],
  big: ["ดูภาพใหญ่", "View larger", "查看大图", "拡大表示"], prev: ["ภาพก่อนหน้า", "Previous image", "上一张", "前の画像"], next: ["ภาพถัดไป", "Next image", "下一张", "次の画像"],
  hire: ["ชวนไปฝึกงานได้เลย", "Get in touch", "欢迎联系我", "お気軽にご連絡ください"], direct: ["ช่องทางอื่น", "Other ways to reach me", "其他联系方式", "その他の連絡方法"],
  fName: ["ชื่อผู้ติดต่อ", "Your name", "您的姓名", "お名前"], fEmail: ["อีเมลของคุณ", "Your email", "您的邮箱", "メールアドレス"], fSubject: ["หัวข้อ", "Subject", "主题", "件名"], fMessage: ["ข้อความ", "Message", "留言", "メッセージ"],
  send: ["เปิดแอปอีเมล", "Open email app", "打开邮件应用", "メールアプリを開く"],
  sendNow: ["ส่งข้อความ", "Send message", "发送留言", "送信する"],
  hintNow: ["ข้อความจะส่งเข้าอีเมลของฉันโดยตรงผ่านบริการ Web3Forms หรือจะส่งจากแอปอีเมลของคุณก็ได้", "Your message goes straight to my inbox through Web3Forms. You can also send it from your own email app.", "留言会通过 Web3Forms 直接发送到我的邮箱，您也可以用自己的邮件应用发送。", "メッセージは Web3Forms を通じて直接私のメールに届きます。ご自身のメールアプリからも送れます。"],
  sending: ["กำลังส่ง…", "Sending…", "正在发送…", "送信中…"],
  sent: ["ส่งข้อความแล้ว ขอบคุณที่ติดต่อมา", "Message sent. Thank you for getting in touch.", "留言已发送，感谢您的联系。", "送信しました。ご連絡ありがとうございます。"],
  unsent: ["ส่งไม่สำเร็จ ข้อความยังอยู่ครบ ลองอีกครั้ง หรือกดเปิดแอปอีเมล", "It was not sent. Your message is still here. Try again, or use your email app.", "发送失败，内容仍然保留。请重试，或使用邮件应用发送。", "送信できませんでした。入力内容は残っています。もう一度試すか、メールアプリをご利用ください。"],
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
// หน้าโหลด: คาตานะแทงทะลุพระจันทร์เลือด แล้วกิ่งซากุระสีเลือดงอกออกมา เป็นวิดีโอที่เรนเดอร์จากโมเดล 3 มิติใน src/loading
// ใช้วิดีโอเพราะเล่นลื่นแม้เครื่องกำลังสร้างฉากหลักอยู่ จอแนวตั้งใช้ภาพอีกชุดที่จัดวางสำหรับมือถือ
// ดอกฮิกันบานะ: กลีบม้วนออกสองข้าง เกสรยาวโค้งขึ้น ใช้ทั้งโลโก้และลายมุมจอ
const PETAL = "M-1 0C-5-4-4.500-10 3-14C-.5-9-.5-4-1 0Z", CURL = "M0-.5C5 1.500 8-5.500 12.500-4.500C16-3.500 15.500 1.500 12 1.200C14-.2 13.500-2.600 11.500-2.800C8-3 5 3 0 .9Z";
const bloom = [1, -1].map(k => `<g transform="scale(${k} 1)">${[32, 2, -28, -58].map(a => `<path d="${CURL}" transform="rotate(${a})"/>`).join("")}<path d="M0 0Q16-2 19-12M0 0Q11-8 13-18M0 0Q5-12 5.500-21" fill="none" stroke="currentColor" stroke-width=".9" stroke-linecap="round"/></g>`).join("");
const spread = (n, f) => Array.from({ length: n }, (_, i) => f(i, (i * .618 + .13) % 1)).join("");
const SHAPE = innerWidth / innerHeight < .55 ? "tall" : "wide", STILL = `<img class="film" src="img/loading/${SHAPE}-end.webp" alt="">`;
const NAME = ["M48.8 16L48.8 16Q48.7 17.6 47.4 18.3Q46 19.1 44.2 19.5L44.2 19.5Q41.8 20 39.2 20.5Q36.6 20.9 35.4 22.3L35.4 22.3Q38.3 24.5 38.8 27.8Q39.2 31.2 38.3 36.4L38.3 36.4Q39.6 36.9 41.4 37.5Q43.2 38.1 44.8 39.0Q46.4 40 47.2 41.6L47.2 41.6Q46.6 42.9 45 43.3Q43.4 43.7 41.6 43.8Q39.7 43.8 38.3 44.4L38.3 44.4Q38 45.1 38 46.3Q38 47.4 37.7 48.2L37.7 48.2Q39.2 50.5 41.3 52.6Q43.4 54.7 45.2 56.9Q47 59.1 47.5 62L47.5 62Q45.9 63.8 44.6 63.5Q43.2 63.3 41.9 62.3L41.9 62.3Q40.7 61.3 39.6 60.0Q38.4 58.8 37 58.2L37 58.2Q36.7 61.4 36.7 64.7Q36.7 67.9 36.8 71.1L36.8 71.1L36.8 71.3Q37 74.7 37.1 78.1Q37.1 81.5 37 84.8L37 84.8Q37.3 86 37.1 87.9Q36.9 89.8 36.1 91.5Q35.3 93.1 33.8 93.8L33.8 93.8Q30.7 93.2 28.7 91.4Q26.6 89.6 24.6 87.7L24.6 87.7Q23.2 86.2 21.6 84.8Q20 83.5 17.9 82.7L17.9 82.7Q17.9 82.4 18.4 82.5Q19 82.6 19.7 82.7L19.7 82.7Q20.3 82.9 20.9 83Q21.4 83.1 21.6 82.9L21.6 82.9Q21.4 82.5 20.4 82.3Q19.3 82.1 18.4 81.9Q17.4 81.7 17.2 81.5L17.2 81.5Q17.7 81.3 18.8 81.4Q19.9 81.5 21.3 81.7L21.3 81.7Q23.6 82 26.2 82.2Q28.7 82.3 30 81.3L30 81.3Q30.9 66.8 30.6 55.8L30.6 55.8Q28 58.3 25.7 61.0Q23.3 63.8 20.9 66.5L20.9 66.5Q17.8 70 14.2 73.1Q10.6 76.2 5.8 77.9L5.8 77.9Q4.5 77.4 3.1 76.8Q1.7 76.2 1 75.5L1 75.5Q5.1 72.5 8.7 69.0Q12.2 65.6 15.5 61.9L15.5 61.9Q18.8 58.2 21.9 54.3Q25 50.4 28.1 46.4L28.1 46.4Q25.9 46.1 24.1 46.6Q22.2 47.1 20.4 47.8L20.4 47.8Q18.3 48.5 16.2 48.9Q14.1 49.4 11.8 48.5L11.8 48.5Q11 46.7 9.8 45.3Q8.6 44 7.5 42.6Q6.4 41.2 5.8 39.2L5.8 39.2Q7.3 39 8.8 39.4Q10.2 39.8 11.6 40.4L11.6 40.4Q13 40.8 14.4 41.2Q15.7 41.6 17.2 41.6L17.2 41.6Q18.6 41.6 20.1 41.3Q21.5 40.9 22.9 40.4L22.9 40.4Q24.7 39.9 26.6 39.5Q28.4 39.1 30.3 39.2L30.3 39.2Q31.2 37.1 31.1 34.5Q30.9 32 30.3 29.6Q29.7 27.3 29 25.7L29 25.7Q25.3 27.4 21.9 27.9Q18.5 28.4 15.3 26.8L15.3 26.8Q15.4 25.4 17.1 24.9Q18.8 24.4 19.8 24L19.8 24Q23.6 22.3 27.6 19.8Q31.6 17.4 35.1 15.4L35.1 15.4Q35.1 14.4 34.6 14Q34.2 13.6 33.7 13.2Q33.2 12.8 33.2 11.9L33.2 11.9Q35.1 10.9 38.2 10.9Q41.3 10.9 44 11.7L44 11.7Q46.1 12.3 47.6 13.4Q49 14.5 48.8 16ZM97.6 85.1L97.6 85.1Q98.8 86.8 98.3 87.9Q97.7 89 96.9 89.8L96.9 89.8Q96.8 89.9 96.7 90L96.7 90Q95.1 91.3 92.4 91.4Q89.7 91.5 86.9 90.7Q84.1 89.9 81.9 88.6Q79.6 87.3 78.8 85.8L78.8 85.8Q77.5 83.5 76.5 80.4Q75.4 77.3 75 75.1L75 75.1Q73.1 71.6 71.0 67Q69 62.4 67.3 57.8L67.3 57.8Q66.4 59.7 65.6 62.1Q64.8 64.5 63.8 66.5Q62.8 68.4 61.3 69.2L61.3 69.2Q61.6 70.3 61.1 71.7Q60.6 73.1 59.8 74.2Q59 75.3 58.4 75.5L58.4 75.5Q57.9 76.7 56.5 78.5Q55.1 80.3 53.4 82.0Q51.6 83.8 50.1 85.1L50.1 85.1Q49.9 85.1 50 84.5L50 84.5Q50.1 83.9 49.8 84.1L49.8 84.1Q49.6 84.3 49.4 85.2L49.4 85.2Q49.4 85.7 49.3 86.0Q49.1 86.4 48.5 85.8L48.5 85.8Q48.7 85.5 48.7 85.2Q48.7 84.9 48.2 84.9L48.2 84.9Q46.9 86.9 45.4 87.2Q43.9 87.5 42.2 87.5L42.2 87.5Q41.8 87.5 41.5 87.5Q41.1 87.5 40.7 87.5L40.7 87.5Q40.8 87.2 41.5 87.0Q42.1 86.9 42.1 86.5L42.1 86.5Q41.5 86 40.9 86.2Q40.3 86.3 39.6 86.6L39.6 86.6Q38.9 86.8 38.6 86.9L38.6 86.9Q38.2 87 38.1 86.5Q38 86 38.3 85.8L38.3 85.8Q39.2 85.2 40.2 84.5Q41.1 83.9 42.4 83.7L42.4 83.7Q42.7 82.5 43.7 81.8Q44.7 81 45.6 80.3L45.6 80.3Q48.5 77.8 51.2 74.5Q53.8 71.2 56 67.2L56 67.2Q58.4 62.8 60.1 57.7Q61.7 52.6 62.2 47.1L62.2 47.1Q62.6 43 62.7 38.4Q62.7 33.9 62.3 29.4L62.3 29.4Q61.9 24.1 60.7 19.2Q59.5 14.3 57.4 10.5L57.4 10.5Q57.2 10.3 57.5 9.9L57.5 9.9Q57.8 9.7 57.8 9.5L57.8 9.5Q60.8 9.5 63.2 11.1Q65.5 12.8 67.5 15.3Q69.5 17.8 71.2 20.2L71.2 20.2Q70.9 20.9 70.7 21.7Q70.4 22.5 69.9 23L69.9 23Q70.1 27.5 69.9 32.5Q69.7 37.5 69.4 42.7L69.4 42.7Q69.2 44.9 69.1 47.1Q69 49.4 68.9 51.6L68.9 51.6Q71.5 57.3 75.2 61.8Q78.9 66.4 82.6 71L82.6 71Q87.7 73.3 91.3 77.2Q94.8 81 97.6 85.1ZM91.6 39.2L91.6 39.2Q90.1 42 88.2 44.3Q86.2 46.5 83.9 48.5L83.9 48.5Q83.2 47.9 82.4 48.5Q81.5 49.1 81 49.9L81 49.9Q80 49.2 79.2 49.4Q78.3 49.7 77.5 50.1L77.5 50.1Q76.9 50.4 76.3 50.6Q75.7 50.8 75 50.6L75 50.6Q75.2 50 74.9 50Q74.5 50 74.1 50.1L74.1 50.1Q73.1 50.4 72.9 50.1L72.9 50.1Q74.6 47.6 76.7 44.4Q78.8 41.3 79.8 38.8L79.8 38.8Q80.4 37.2 80.0 35.9Q79.5 34.7 78.8 33.5L78.8 33.5Q78.4 32.9 78.1 32.3Q77.7 31.6 77.5 30.9L77.5 30.9Q80.2 30.9 83.1 31.8Q85.9 32.8 88.2 34.6Q90.5 36.4 91.6 39.2ZM57.8 52L57.8 52Q57.5 52.6 56.9 52.6Q56.2 52.6 55.6 52.5L55.6 52.5Q55 52.4 54.5 52.4Q54 52.4 53.6 52.7L53.6 52.7Q52.3 51.1 51.3 49.2Q50.2 47.3 48.8 45.8L48.8 45.8Q49.4 43.2 48.5 41.3Q47.6 39.4 46.4 37.7L46.4 37.7Q46 37.1 45.7 36.5Q45.3 36 45 35.4L45 35.4Q46.6 34.8 48.9 35.9Q51.2 37.1 53.3 38.8Q55.4 40.6 56.2 42L56.2 42Q57.3 43.8 57.8 46.5Q58.3 49.3 57.8 52ZM54.3 72.1L54.3 72.1Q53.8 72.4 52.8 73.5Q51.7 74.7 50.8 76.0Q49.9 77.2 49.8 78L49.8 78Q50.4 77.7 51.6 76.5Q52.7 75.2 53.6 73.8Q54.5 72.5 54.3 72.1Z","M88.5 56L88.5 56Q87.8 57.9 87.4 59.8Q87 61.8 86.8 63.8L86.8 63.8Q86.6 65.8 86.6 67.9Q86.5 70 86.3 72L86.3 72Q86.1 76.1 85.4 80Q84.7 83.9 82.5 87.2L82.5 87.2Q79.3 87 77.9 84.8Q76.4 82.7 75 80.4L75 80.4Q71.5 80.9 67.5 81Q63.4 81.1 59 81.1L59 81.1Q57.2 81.1 55.3 81.2Q53.4 81.2 51.5 81.2L51.5 81.2Q45.2 81.3 39.3 82.2Q33.4 83 29.1 85.6L29.1 85.6Q28.2 86.1 27.3 86.0Q26.4 86 25.6 86.5L25.6 86.5Q24.6 87.2 24.1 88.2Q23.5 89.2 22.1 89.4L22.1 89.4Q20.6 89.6 19.4 89.0Q18.2 88.3 17 87.6L17 87.6Q16.5 87.2 16.0 86.9Q15.4 86.6 14.9 86.3L14.9 86.3Q14.4 86.1 13.9 86.0Q13.3 85.8 12.6 85.9L12.6 85.9Q11.9 84.4 11.4 83.1Q10.8 81.8 8.9 81.3L8.9 81.3Q10.3 80.9 12.0 80.8Q13.6 80.7 15.1 80.3Q16.6 80 17.5 78.8L17.5 78.8Q16.7 74.4 16.3 69.6Q15.9 64.8 15.5 60.2Q15.1 55.6 14.3 52.1L14.3 52.1Q13.1 50.1 12 47.8Q10.9 45.6 10.1 42.8L10.1 42.8Q12.7 43.1 15.6 44.2Q18.4 45.3 20.7 47.1Q23 48.9 23.8 51.3L23.8 51.3Q23.9 54.1 23.8 56.7Q23.6 59.3 23.4 61.8L23.4 61.8Q23.4 62.5 23.3 63.2Q23.2 63.9 23.2 64.6L23.2 64.6Q23 67.8 23 71Q23 74.2 23.7 77.5L23.7 77.5Q26.6 77.6 29.8 77.3Q32.9 77.1 36.1 76.7L36.1 76.7Q38.8 76.4 41.5 76.2Q44.2 75.9 46.7 75.9L46.7 75.9Q46.3 70.7 46.2 64.0Q46.1 57.2 45.9 50.1L45.9 50.1Q45.7 43 45.1 36.0Q44.5 29.1 43 23.6L43 23.6Q42.4 22.2 41.6 21.0Q40.7 19.7 39.9 18.4L39.9 18.4Q39 17 38.1 15.5Q37.3 13.9 36.8 12L36.8 12Q40.5 11.8 44.3 12.8Q48.1 13.9 51.2 16.2Q54.3 18.5 55.8 22.1L55.8 22.1Q54.5 25.4 54.2 29.1Q53.9 32.9 53.9 36.7L53.9 36.7Q53.9 37.1 53.9 37.8L53.9 37.8Q53.9 40.7 53.8 44.3Q53.7 47.8 53.2 50.2L53.2 50.2Q53.8 51 53.9 52Q53.9 53 53.8 54L53.8 54Q53.8 54.8 53.8 55.5Q53.8 56.2 54 56.9L54 56.9Q53.9 57.3 53.6 57.5Q53.2 57.7 52.9 58L52.9 58Q53.7 58.7 53.5 60.5Q53.2 62.3 52.8 63.9L52.8 63.9Q52.6 64.7 52.5 65.3Q52.4 65.9 52.4 66.2L52.4 66.2Q52.4 66.4 52.6 66.2L52.6 66.2Q53.1 66 53.1 66.5L53.1 66.5Q53.1 68.7 53 70.9Q52.9 73.1 52.4 75.3L52.4 75.3Q54.2 75.1 55.9 75.2Q57.6 75.2 59.2 75.2L59.2 75.2Q60 75.3 60.4 75.3L60.4 75.3Q60.7 75.3 61.4 75.3L61.4 75.3Q63.1 75.4 64.7 75.4Q66.3 75.4 67.8 75.1L67.8 75.1Q68.5 75 69.2 74.8Q69.8 74.5 70.4 74.2L70.4 74.2Q72 73.6 73.5 73.3Q75.1 73 76.7 74L76.7 74Q77.5 69.8 78.2 64.1Q78.8 58.4 78.6 52.8L78.6 52.8Q78.5 48.2 77.6 44.1Q76.7 40 74.7 37.2L74.7 37.2Q77.1 37.2 81.0 38.6Q84.8 40 87.6 42.6L87.6 42.6Q90 44.8 90.6 47.8Q91.2 50.7 88.2 53.9L88.2 53.9Q88.3 54.4 88.3 54.9Q88.3 55.5 88.5 56Z","M96.5 68L96.5 68Q96.7 71.4 94.7 72.8Q92.7 74.1 89.7 74L89.7 74Q87 73.9 83.9 73.0Q80.8 72 78.2 70.5Q75.6 68.9 74.2 67.2L74.2 67.2Q73.7 67.8 74.8 68.7Q75.9 69.5 76.6 69.8L76.6 69.8Q74.4 72.2 72.4 74.5Q70.4 76.8 68.2 78.7Q65.9 80.5 62.6 81.6L62.6 81.6Q62.5 81.1 62.2 81.1Q61.9 81.1 61.9 80.5L61.9 80.5Q61.4 80.4 61 80.9L61 80.9Q60.8 81.1 60.6 81.3Q60.3 81.4 59.8 81.2L59.8 81.2Q59.8 82.1 59.9 83.2Q59.9 84.3 60.1 85.5L60.1 85.5Q60.3 88.4 60.4 91.7Q60.4 94.9 58.8 97.7L58.8 97.7Q55.7 96.6 53.9 94Q52.1 91.4 52.3 88L52.3 88Q52.3 87.4 52.8 87.0Q53.2 86.5 53.3 85.9L53.3 85.9Q54.3 82.3 53.5 78.6Q52.6 74.9 50.6 72.6L50.6 72.6Q47.2 74.2 44.1 73.2Q41 72.1 39.3 69.4L39.3 69.4Q39.4 69.3 39.5 69.2L39.5 69.2Q39.8 69 40 68.7Q40.2 68.3 40 67.6L40 67.6Q41 67.4 42.3 67.0Q43.5 66.5 44.8 66.2L44.8 66.2Q47.5 65.6 51.7 65.7Q55.8 65.8 59.5 65.1L59.5 65.1Q59.9 65 60.3 64.8Q60.7 64.7 61.1 64.5L61.1 64.5Q62.1 64.1 63.3 63.8Q64.5 63.4 66.3 63.7L66.3 63.7Q67.2 63.8 68 64.2Q68.8 64.6 69.6 65.1L69.6 65.1Q70.5 65.6 71.3 66.0Q72.1 66.3 72.8 66.2L72.8 66.2Q70 62.5 66.9 58.4Q63.7 54.3 60.2 50.1L60.2 50.1Q57.3 51.2 54.3 53.3Q51.2 55.3 49.6 58.7L49.6 58.7Q50.5 58.8 51.1 58.5Q51.6 58.2 52 57.8L52 57.8Q52.4 57.5 52.8 57.3Q53.1 57 53.7 56.9L53.7 56.9Q56.1 57.7 58.2 58.8Q60.3 59.8 61.9 61.5L61.9 61.5Q60.1 62.8 57 63.2Q53.9 63.6 51.1 62.8Q48.3 62.1 47.2 60.1L47.2 60.1Q45.3 61.2 43.8 62.8Q42.2 64.3 40.6 65.5Q39 66.8 36.9 67.2L36.9 67.2Q37 67.3 37.2 67.5L37.2 67.5Q37.7 67.9 37.6 68.3L37.6 68.3Q34.5 69.9 31.8 72Q29.1 74.1 25.3 75.1L25.3 75.1Q26.8 78.2 26.2 81.3Q25.6 84.5 24.5 87.8L24.5 87.8Q24.1 88.8 23.8 89.8Q23.5 90.9 23.2 91.9L23.2 91.9Q19.9 92.4 17.7 91.3Q15.5 90.3 13.9 88.4Q12.2 86.5 10.8 84.4L10.8 84.4Q10.2 83.5 9.7 82.7Q9.1 81.9 8.5 81.2L8.5 81.2Q10.4 80.8 12.8 81.4Q15.1 82 17.1 83L17.1 83Q18.7 81.2 19.8 78.9Q20.8 76.6 21.9 74.4L21.9 74.4Q22.3 74.6 22 75.4L22 75.4Q21.9 75.7 21.8 76.1Q21.7 76.5 21.9 76.9L21.9 76.9Q22.7 76.7 22.7 75.8Q22.6 75 22.9 74.4L22.9 74.4Q22.6 73.8 22 74.0Q21.4 74.1 20.9 74.3L20.9 74.3Q20.1 74.7 20.1 74.4L20.1 74.4Q25.3 70 31 66.2Q36.7 62.3 42 58.0Q47.3 53.8 51.3 48.3L51.3 48.3Q50.8 47.3 50.5 46.1Q50.2 44.9 50.3 43.3L50.3 43.3Q50.6 43.3 50.9 43.3Q51.2 43.4 51.4 43.5L51.4 43.5Q51.7 43.6 52 43.6Q52.3 43.7 52.7 43.3L52.7 43.3Q51.9 42.4 51.8 41.4Q51.7 40.5 50.6 39.7L50.6 39.7Q51.7 38.8 52 36.8Q52.3 34.9 52.4 32.9Q52.5 30.9 52.7 29.7L52.7 29.7Q50.9 29.4 48.9 29.9Q46.9 30.4 45 31L45 31Q44.3 31.2 43.7 31.4Q43 31.6 42.4 31.8L42.4 31.8Q43.2 32.8 44.5 33.1Q45.8 33.5 46.8 34.3L46.8 34.3Q46.3 34.6 47.3 35.7L47.3 35.7Q48 36.4 48.6 37.4Q49.1 38.4 48.2 39.7L48.2 39.7Q46.2 40.4 44.2 39.6Q42.2 38.9 40.9 37.0Q39.6 35.2 39.3 32.9L39.3 32.9Q37.8 33.3 37.0 34.5Q36.1 35.8 35.6 37.6L35.6 37.6Q34.9 40.2 34.8 43.3Q34.7 46.5 34.7 49.1Q34.7 51.7 34.2 52.9L34.2 52.9Q32.3 53 30 52.1Q27.7 51.3 26.1 49.5Q24.5 47.8 24.6 45.4L24.6 45.4Q26.6 43.6 27.8 41.4Q29 39.3 29 36.1L29 36.1Q28.4 34.8 27.5 33.9Q26.5 33.1 26.3 31.5L26.3 31.5Q29.5 29 33.9 27.8Q38.3 26.6 43.2 26.1Q48.1 25.6 52.7 25.4L52.7 25.4Q52.8 22.7 52 20.7L52 20.7Q49.6 21.7 47.6 21.7L47.6 21.7Q45.4 21.7 43.8 20.6Q42.1 19.6 40.7 18Q39.2 16.4 37.6 15L37.6 15Q37.7 14.8 37.9 14.2L37.9 14.2Q38 13.6 38.2 13.1Q38.4 12.7 39 12.9L39 12.9Q43.7 14.1 50.1 13.7Q56.5 13.3 62.5 12.6L62.5 12.6Q63.2 12.5 63.6 12.5L63.6 12.5Q64.4 12.3 64.8 11.7Q65.1 11.1 65.7 10.7L65.7 10.7Q70 10.6 72.8 12.1Q75.5 13.7 78 15.6L78 15.6Q78.5 15.9 78.7 16.1L78.7 16.1Q77.4 18 75 18.5Q72.6 19 69.8 19L69.8 19Q69.3 19 68.8 19Q68.2 19 67.7 19L67.7 19Q65.2 18.9 62.8 19Q60.4 19.1 58.5 20L58.5 20Q58.6 20.5 58.7 20.8Q58.8 21.1 58.9 21.4L58.9 21.4Q59.1 22 59.2 22.5Q59.3 23.1 58.8 24.3L58.8 24.3Q60.3 24.9 62.3 24.8Q64.3 24.6 66.8 24.3L66.8 24.3Q69 24.1 71.5 23.9Q74 23.7 76.6 23.9L76.6 23.9Q77.4 23.1 78 23.1Q78.6 23.2 79.3 22.5L79.3 22.5Q82.8 22.9 86.2 23.7Q89.5 24.5 91.7 26.8L91.7 26.8Q91.3 28.1 91.9 29.1Q92.4 30.2 93.2 31.2L93.2 31.2Q94 32.3 94.7 33.5Q95.4 34.8 95.1 36.5L95.1 36.5Q94.8 38.3 93.3 39.5Q91.8 40.8 90.6 42.2L90.6 42.2Q86.3 42.9 82.9 41.7Q79.5 40.5 76.6 39L76.6 39Q76.6 37.9 77.3 37Q77.9 36.1 78.8 35.2L78.8 35.2Q79.7 34.3 80.5 33.3Q81.2 32.4 81.4 31.1L81.4 31.1Q80.3 29.3 78.8 28.6Q77.2 28 75.3 28L75.3 28Q73.8 27.9 71.3 28.1Q68.7 28.4 66.7 28.6Q64.7 28.8 64.7 28.8L64.7 28.8Q67.7 29.8 70 31.4Q72.3 33 72.2 36.5L72.2 36.5Q70.1 37.2 67.8 36.4Q65.5 35.7 63.9 33.8Q62.3 31.8 62.2 29L62.2 29Q61.6 28.9 61.1 28.9Q60.6 28.9 60.2 29L60.2 29Q59.5 29 59.2 29L59.2 29Q59.1 31.1 59.1 34Q59 36.9 59.2 39.8Q59.3 42.6 59.8 44.7L59.8 44.7Q63.5 47.7 67.5 50.5Q71.4 53.3 76.3 55.1L76.3 55.1L76.3 56.2Q82.3 58.3 87.0 61.1Q91.6 63.9 96.5 68ZM24.2 52.6L24.2 52.6Q24.2 53.3 23.9 53.6Q23.6 53.9 23.2 54.1L23.2 54.1Q22.8 54.2 22.6 54.4Q22.3 54.7 22.2 55.1L22.2 55.1Q18.1 53.6 13.9 51.3Q9.7 49 7.1 46.8L7.1 46.8Q7.6 44.6 7.1 43.3Q6.6 42 5.7 40.8L5.7 40.8Q5.3 40.2 4.9 39.5Q4.5 38.8 4.1 37.9L4.1 37.9Q8.5 38.5 12.7 39.9Q16.9 41.3 20 44.3Q23.1 47.2 24.2 52.6ZM26.6 20L26.6 20Q27 21.1 27.2 22.6Q27.3 24.1 26.8 25.3Q26.3 26.6 24.6 27.2L24.6 27.2Q22.4 25.9 19.9 24.9Q17.4 23.9 15.6 22.4Q13.7 20.9 13.3 18.2L13.3 18.2Q13.8 17.8 13.9 17.1Q13.9 16.5 14.3 16.1L14.3 16.1Q13.7 15.5 13.4 14.9Q13.1 14.3 13.3 13.6L13.3 13.6Q17.6 14.2 20.6 16.0Q23.5 17.7 26.6 20ZM72.8 46.1L72.8 46.1Q70.4 47 68 45.8Q65.6 44.6 64.3 42.1Q62.9 39.6 63.3 36.8L63.3 36.8Q65.5 37.7 67.7 38.6Q69.8 39.6 71.3 41.3Q72.8 42.9 72.8 46.1ZM48.5 45.8L48.5 45.8Q49 46.6 48.9 47.3Q48.7 47.9 48.4 48.4L48.4 48.4Q48.3 48.8 48.2 49L48.2 49Q45.7 49.4 43.4 48.3Q41 47.1 39.7 45.0Q38.4 43 39 40.8L39 40.8Q41.3 40.4 43.2 41.6Q45.1 42.9 46.8 44.4L46.8 44.4Q47.3 44.8 47.7 45.1Q48.1 45.5 48.5 45.8ZM64.6 69.8L64.6 69.8Q64.1 69.8 63.6 69.8Q63.1 69.8 62.5 69.8L62.5 69.8Q61.1 69.8 59.9 69.8Q58.6 69.9 57.8 70.5L57.8 70.5Q58.6 71.5 59.2 72.3Q59.7 73 59.8 74.4L59.8 74.4Q61 73.6 62.5 72.6Q64 71.6 64.6 69.8Z"]; // 秋山澪 (เส้นพู่กันจากฟอนต์ Yuji Syuku, OFL)
const LOAD = `<video class="film" muted playsinline preload="auto" poster="img/loading/${SHAPE}-start.webp"><source src="img/loading/${SHAPE}-av1.mp4" type='video/mp4; codecs="av01.0.08M.08"'><source src="img/loading/${SHAPE}.mp4" type="video/mp4"></video><s class="wave"></s>`
  + `<svg class="nook" viewBox="0 0 120 120"><path d="M4 116V30H30V4H116M14 116V40H40V14H116"/><g transform="translate(17 17) scale(.9)">${bloom}</g></svg>`.repeat(4)
  + spread(10, i => `<svg class="drift" style="left:${(i * 37 + 5) % 100}%;width:${12 + i * 5 % 13}px;--t:${-(i * 1.700 % 7)}s;--d:${6 + i % 4}s" viewBox="-7 -14.500 14 15"><path d="${PETAL}"/></svg>`)
  + `<div class="sign"><b role="img" aria-label="秋山澪">${NAME.map((d, i) => `<svg viewBox="0 0 100 100" style="--n:${Math.abs(i - 1)};--x:${(1 - i) * 34}px"><path d="${d}"/></svg>`).join("")}</b><i><svg viewBox="-15 -15 30 30">${bloom}<circle r="2.600"/></svg></i></div>`;
const stage = make("stage", '<img class="tree" src="img/scene/bush.webp" alt="">'), dimmer = make("dim"), grain = make("grain"), trail = make("trail", '<svg viewBox="-5 -5.500 10 11"><path d="M-1.200 5C-4.400 1.800-3.800-3 3.200-5C.4-2-.6 1.400-1.200 5Z"/></svg>'.repeat(36)), load = make("load " + SHAPE, LOAD);
for (const e of [grain, trail, load]) e.setAttribute("aria-hidden", "true");
document.body.prepend(stage, dimmer);
document.body.append(grain, trail);
// โคมไฟหนึ่งดวงต่อหนึ่งส่วน ลำดับต้องตรงกับหน้าเว็บ ช่องสุดท้ายคือตัวอักษรประดับแนวตั้ง
const PATH = [["about", "about", "自己紹介"], ["skills", "skills", "技芸"], ["work", D.vr.title, "防火"], ["flame", D.flame.title, "炎"], ["duel", D.vesper.title, "決闘"], ["more", "more", "余録"], ["edu", "edu", "学び"], ["contact", "contact", "ご縁"]];
// ภาพฉากหน้าของแต่ละช่วงระหว่างบท: [ภาพใน img/scene, คลาส, ท่าเคลื่อนไหวใน MOVES, จังหวะเหลื่อม, ตำแหน่ง]
const CUTS = {
  grove: [["bough", "bough l", "corner"], ["bush", "bush r", "corner"]],
  doors: [["door", "door l", "slide"], ["door", "door r", "slide"]],
  lamps: [[3, 15, 0.02], [17, 10, 0.09], [68, 9, 0.12], [80, 10, 0.05], [91.5, 8, 0]].map(([x, wide, lag], i) => ["chochin", `hang n${i}`, "drop", lag, `--x:${x}vw;--w:${wide}vw;--t:${-1.1 * i}s`]),
  shade: [["parasol", "parasol l", "roll"], ["parasol", "parasol small r", "roll"]],
  cranes: [[20, 66, 0], [12, 72, 0.13], [15, 48, -0.12], [8, 60, 0.2], [9, 64, -0.2], [6, 42, 0.08]].map(([wide, y, lag], i) => [i % 2 ? "crane2" : "crane", "crane", "fly", lag, `--w:${wide}vw;top:${y}vh`]),
  veil: [["veil", "veil l", "part"], ["veil", "veil r", "part"]],
  shrine: [["rope", "rope", "drop", 0], ["bell", "hang bell", "drop", 0.08, "--x:68.500vw;--w:10vw;--t:0s"]]
};
const lit = new Set();
let plain = keep.get("plain") === "1", scene = null, cuts = null, watch = null, rise = null;

// ไอคอนปุ่ม: กระดิ่งศาลเจ้า กลีบคู่แทนปุ่มหยุด และกลีบเดียวแทนปุ่มเล่น
const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const label = (id, d, k) => { document.getElementById(id).innerHTML = icon(d) + `<span>${t(k)}</span>`; };
const ICON = Object.entries({
  scroll: '<path d="M7 4H18.500V17.500M7 4C5 4 5 7.500 7 7.500H9M7 4C9 4 9 5 9 7.500V18C9 20.500 12 20.500 12 18V17.500H20.500C20.500 19 20 20 18.500 20H10.500M12 8.500H15.500M12 12H15.500"/>',
  folio: '<path d="M12 6.500C9.500 4.500 6 4.500 3 5V18.500C6 18 9.500 18 12 20C14.500 18 18 18 21 18.500V5C18 4.500 14.500 4.500 12 6.500ZM12 6.500V20"/>',
  code: '<path d="M8 6.500L2.500 12L8 17.500M16 6.500L21.500 12L16 17.500M13.500 4.500L10.500 19.500"/>',
  gate: '<path d="M2.500 4.500Q12 7 21.500 4.500M4.500 9.500H19.500M7 6V20.500M17 6V20.500M12 6V9.500"/>',
  play: '<path d="M6 3.500C9 8.500 15 11 21 12C15 13 9 15.500 6 20.500C5 15 5 9 6 3.500Z" fill="currentColor" stroke="none"/>',
  back: '<path d="M18 3.500C15 8.500 9 11 3 12C9 13 15 15.500 18 20.500C19 15 19 9 18 3.500Z" fill="currentColor" stroke="none"/>',
  close: '<path d="M5 5C9 9.500 14.500 15 19 19M19 5C15 9.500 9.500 15 5 19"/>'
}).reduce((o, [k, d]) => (o[k] = icon(d), o), {});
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
  const code = (u, n, s = t("code")) => `<a class="btn" href="${esc(u)}">${ICON.code}${s}<span class="sr"> ${esc(n)}</span></a>`;
  const discord = () => D.discord ? `<li><button type="button" class="id"><span aria-live="polite">Discord: ${esc(D.discord)}</span></button></li>` : "";
  const stack = s => `<p class="stack"><b>${t("built")}</b> ${esc(s)}</p>`;
  const file = k => `pdf/Tanapol-Treerattananupap-${k}${lang === "th" ? "-TH" : ""}.pdf`, pdf = file("Resume"), folio = file("Portfolio");
  const other = lang === "th" ? "en" : "th";
  const langs = head => ORDER.map(l => `<button type="button"${head ? ` id="lang-${l}"` : ""} data-lang="${l}" lang="${LANGS[l][1]}" aria-pressed="${l === lang}">${LANGS[l][0]}</button>`).join("");
  const links = `<a href="#about">${t("about")}</a><a href="#skills">${t("skills")}</a><a href="#work">${t("work")}</a><a href="#edu">${t("edu")}</a><a href="#contact">${t("contact")}</a>`;
  const shot = (s, i, all) => `<div class="shot">${pic(...s)}<p class="cap" aria-hidden="true"><span>${v(s[3])}</span><span>0${i + 1} / 0${all.length}</span></p></div>`;
  const pic = (f, w, h, a, clip) => `<figure class="tilt${clip?.frame ? " framed" : ""}"><button type="button" data-big="img/${f}"${clip ? ` data-clip="img/${clip.src}"` : ""} aria-label="${t("big")}: ${v(clip?.alt || a)}"><img src="img/${f}" width="${w}" height="${h}" alt="${v(clip?.alt || a)}">${clip ? `<video muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video>` : ""}</button></figure>`;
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
  <a class="brand" href="#top" aria-label="秋山澪 (Tanapol), ${t("home")}"><svg class="flower" viewBox="-20 -22 40 42" width="40" height="42" aria-hidden="true">${bloom}<path d="M0 0Q1.500 10-1 19.500" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round"/></svg><span aria-hidden="true">${NAME.map(d => `<svg viewBox="4 8 92 88" width="27" height="26"><path d="${d}"/></svg>`).join("")}</span></a>
  <div class="links">${links}</div>
  <button type="button" class="quick" id="quick" aria-pressed="${plain}">${plain ? ICON.gate : ICON.scroll}${t(plain ? "full" : "quick")}</button>
  <div class="lang" role="group" aria-label="${t("langs")}">${langs(true)}</div>
  <button type="button" class="burger" id="burger" aria-haspopup="dialog" aria-label="${t("menu")}"><i></i><i></i></button>
</nav></header>
<main id="main" tabindex="-1">
<section class="hero" id="top">
  <img class="twig" data-cut="twig" data-k="0.14" alt="" hidden>
  <p class="headline" lang="en"><small>Resume</small>${esc(W.position)}</p>
  <span class="kanji" lang="ja" aria-hidden="true">彼岸花</span>
  <div class="enter"><p>${t("scroll")}</p><ol>${["about", "skills", "work", "contact"].map((id, i) => `<li><a href="#${id}"><b>0${i + 1}</b>${t(id)}</a></li>`).join("")}</ol></div>
  <div class="toys" hidden><button type="button" id="tour" class="tour"><img data-cut="peek" alt="" hidden><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M6 3l15 9-15 9z" fill="currentColor"/></svg><span></span></button><button type="button" id="hanabi" class="launch"><svg viewBox="-20 -22 40 42" fill="currentColor" aria-hidden="true"><g class="burst">${bloom}</g><path class="rise-up" d="M0 4Q1.500 11-1 19.500" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/></svg><span>${t("hanabi")}</span></button><button type="button" id="sound"></button><button type="button" id="motion"></button></div>
</section>
${open("about", "me")}
    ${D.photo ? `<img class="photo" src="${esc(D.photo)}" alt="${v(D.name)}">` : ""}
    <h1 class="rise">${v(D.name)}</h1>
    <div class="rise"><p class="alt" lang="${other}">${esc(D.name[other])}</p>
    <p class="position" lang="en">${esc(W.position)}</p>
    <p class="sum">${v(W.summary)}</p><p class="avail">${v(W.period)}</p>
    <p class="acts"><a class="btn fill" href="#work">${ICON.gate}${t("seeWork")}</a><a class="btn" href="${pdf}">${ICON.scroll}${t("cv")}</a><a class="btn" href="${folio}">${ICON.folio}${t("folio")}</a></p>
    <ul class="reach"><li>${v(D.city)}</li><li><a href="mailto:${esc(D.email)}">${t("email")}</a></li><li><a href="https://${esc(D.github)}">GitHub</a></li><li><a href="https://www.${esc(D.linkedin)}">LinkedIn</a></li>${discord()}</ul></div>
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
  <div><p class="quest rise">${t("side")}</p>${h2(esc(D.flame.title))}<div class="rise"><p class="meta">${v(D.flame.meta)}</p><p class="lead">${v(W.flame.lead)}</p>${list(W.flame.points)}${stack(D.flame.stack)}<p class="acts"><a class="btn fill" href="${esc(D.flame.download)}">${ICON.play}${t("play")}</a>${code(D.flame.url, D.flame.title)}</p></div></div>
${cut("shade")}
${open("duel", "pair even")}<div><p class="quest rise" lang="en">Boss Quest</p>${h2(esc(D.vesper.title))}<div class="rise"><p class="meta">${v(D.vesper.meta)}</p><p class="lead">${v(W.vesper.lead)}</p>${list(W.vesper.points)}${D.vesper.team.map(([k, x]) => `<p class="stack"><b>${v(k)}</b> ${v(x)}</p>`).join("")}${stack(D.vesper.stack)}<p class="acts"><a class="btn fill" href="${v(D.vesper.download)}">${ICON.play}${t("play")}</a>${code(D.vesper.url, D.vesper.title, "GitHub")}</p></div></div>
  <div class="reel rise">${D.vesper.shots.filter(s => s[4]).map(s => pic(...s)).join("")}<p class="note">${v(D.vesper.credit)} ${(([a, b, c, d, e, f]) => `<a href="${b}">${esc(a)}</a> (<a href="${d}">${c}</a>, <a href="${f}">${e}</a>)`)(D.vesper.source)}</p></div>
${cut("cranes")}
${open("more")}${h2(t("more"))}<div class="cells rise">${D.more.map(p => `<article class="tilt"><h3>${esc(p.title)}</h3><p class="meta">${v(p.meta)}</p><p>${v(p.text)}</p>${stack(p.stack)}<p class="acts">${p.download ? `<a class="btn fill" href="${esc(p.download)}">${ICON.play}${t("play")}</a>` : ""}${code(p.url, p.title)}</p></article>`).join("")}</div>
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
    <p class="wide hint" id="f-hint">${t(D.formKey ? "hintNow" : "hint")}</p>
    <div class="wide send">${D.formKey ? `<input type="checkbox" name="botcheck" hidden tabindex="-1"><button class="btn fill" type="submit">${t("sendNow")}${ICON.play}</button>` : ""}<button class="btn${D.formKey ? "" : " fill"} go-mail" type="submit" data-app><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm-.5 1.500L12 13l8.500-6.500" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"/></svg>${t("send")}</button></div>
    <p class="wide status" role="status"></p>
  </form>
  <div class="other rise"><h3>${t("direct")}</h3><ul><li><a href="mailto:${esc(D.email)}">${esc(D.email)}</a></li><li><a href="https://${esc(D.github)}">${esc(D.github)}</a></li><li><a href="https://www.${esc(D.linkedin)}">LinkedIn</a></li>${discord()}<li><a href="${pdf}">${t("cv")}</a></li><li><a href="${folio}">${t("folio")}</a></li><li><a href="#top">${t("home")}</a></li></ul></div>
</div></section>
</main>
<nav class="path" aria-label="${t("path")}"><svg class="beam" viewBox="0 0 56 20" width="56" height="20" aria-hidden="true"><path d="M1 1Q28 8 55 1L53 7Q28 12 3 7Z" fill="#1a070a" stroke="#6e1f22" stroke-width=".6"/><path d="M4 7.500Q28 12.500 52 7.500L51 11Q28 15 5 11Z" fill="#c4121c"/><path d="M25 11h6v6h-6z" fill="#d8973f"/><radialGradient id="glow" cx=".5" cy=".58" r=".62"><stop stop-color="#fff3c9"/><stop offset=".38" stop-color="#ffb45e"/><stop offset="1" stop-color="#d8303f"/></radialGradient></svg>${PATH.map(([id, k]) => `<a href="#${id}" data-to="${id}"><svg viewBox="0 0 32 44" width="27" height="37" aria-hidden="true"><path class="paper" d="M10 9C2.500 13 2.500 27 10 31H22C29.500 27 29.500 13 22 9Z"/><path class="fire" d="M10 9C2.500 13 2.500 27 10 31H22C29.500 27 29.500 13 22 9Z" fill="url(#glow)"/><path class="ribs" d="M6.300 13.500Q16 16 25.700 13.500M4.700 18Q16 20.500 27.300 18M4.700 22.500Q16 25 27.300 22.500M6.300 27Q16 29.500 25.700 27"/><path class="caps" d="M10.500 6h11a1 1 0 0 1 1 1v2.200h-13V7a1 1 0 0 1 1-1ZM9.500 30.800h13V33a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1Z"/><path class="tassel" d="M16 34v2.500M14.600 36.500h2.800l.8 6.500h-4.400Z"/></svg><span>${T[k] ? t(k) : esc(k)}</span></a>`).join("")}</nav>
<p class="toast" role="status"></p>
<dialog id="menu" aria-label="${t("menu")}"><button type="button" class="x" data-close>${ICON.close}${t("close")}</button><svg class="defs" width="0" height="0" aria-hidden="true"><clipPath id="warp" clipPathUnits="objectBoundingBox"><path d="M.018 .012C.3 .03 .7 .024 .985 .004Q1 .006 .998 .03C.988 .3 .984 .7 .998 .965Q1 .992 .98 .99C.7 .975 .35 .978 .02 .998Q.002 .996 .004 .97C.014 .7 .018 .3 .004 .04Q.002 .014 .018 .012Z"/></clipPath></svg><div class="big">${links}</div><div class="lang" role="group" aria-label="${t("langs")}">${langs(false)}</div></dialog>
<dialog id="view" aria-label="${t("big")}"><img alt=""><video controls muted loop playsinline hidden></video><p></p><div><button type="button" class="btn" data-step="-1">${ICON.back}${t("prev")}</button><button type="button" class="btn" data-step="1">${t("next")}${ICON.play}</button><button type="button" class="btn fill" data-close>${ICON.close}${t("close")}</button></div></dialog>`;
  const form = document.getElementById("mail");
  for (const [n, x] of kept) form.elements[n].value = x;
  dress();
  toys();
  follow();
}

// ภาพฉากหน้าขึ้นเมื่อฉาก 3D พร้อม ภาพระหว่างบทโหลดตอนใกล้ถึง (ดู scrolled)
function wear(i) { i.src = cuts[i.dataset.cut] || `img/scene/${i.dataset.cut}.webp`; i.hidden = false; }
function dress() { if (cuts) document.querySelectorAll("[data-cut]:not(.cut)").forEach(wear); }
const BELL = '<path d="M12 2.500v2.500M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14ZM5.200 11.200H18.800M9 15.400H15"/>';
function toys() {
  if (!scene) return;
  document.querySelector(".toys").hidden = false;
  root.classList.toggle("still", !scene.playing);
  roll();
  label("motion", scene.playing ? '<path d="M9 3.500C5.500 8 5.500 16 9 20.500C10.600 16 10.600 8 9 3.500ZM16 3.500C12.500 8 12.500 16 16 20.500C17.600 16 17.600 8 16 3.500Z" fill="currentColor" stroke="none"/>' : '<path d="M6 3.500C9 8.500 15 11 21 12C15 13 9 15.500 6 20.500C5 15 5 9 6 3.500Z" fill="currentColor" stroke="none"/>', scene.playing ? "pause" : "resume");
  label("sound", BELL + (sound.on ? '<path d="M3 3L21 21"/>' : '<path d="M2 7.500Q.500 12 2 16.500M22 7.500Q23.500 12 22 16.500"/>'), sound.on ? "soundOff" : "soundOn");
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
  reel?.disconnect();
  near.clear();
  reel = new IntersectionObserver(list => { for (const e of list) near[e.isIntersecting ? "add" : "delete"](e.target); roll(); }, { threshold: 0.2 });
  document.querySelectorAll("[data-clip] video").forEach(m => reel.observe(m));
  mark();
  measure();
}
// คลิปเล่นเฉพาะตอนอยู่ในจอ และหยุดตามปุ่มหยุดภาพเคลื่อนไหว ถ้าไม่ได้เล่นจะเห็นภาพนิ่งแทน
const near = new Set();
let reel;
function roll() {
  const go = scene?.playing && !plain && !navigator.connection?.saveData && !document.getElementById("view")?.open;
  document.querySelectorAll("[data-clip] video").forEach(m => {
    if (!go || !near.has(m)) { m.pause(); return; }
    if (!m.src) { m.onplaying = () => m.classList.add("on"); m.src = m.parentNode.dataset.clip; }
    m.play().catch(() => {});
  });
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
  on: false, ctx: null, out: null, song: null, intro: null,
  open() {
    if (!sound.ctx) {
      const c = sound.ctx = new AudioContext(), n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = b.getChannelData(0), f = c.createBiquadFilter(), g = c.createGain(), slow = c.createOscillator(), depth = c.createGain();
      let x = 0;
      for (let i = 0; i < d.length; i++) { x = x * 0.985 + (Math.random() * 2 - 1) * 0.05; d[i] = x * Math.min(1, i / 9000, (d.length - i) / 9000); }
      n.buffer = b; n.loop = true;
      f.type = "lowpass"; f.frequency.value = 520; slow.frequency.value = 0.09; depth.gain.value = 260; g.gain.value = 0.14;
      sound.out = c.createGain(); sound.out.gain.value = 0;
      slow.connect(depth).connect(f.frequency); n.connect(f).connect(g).connect(sound.out).connect(c.destination);
      n.start(); slow.start();
    }
    return sound.ctx;
  },
  set(v) {
    if (v === sound.on) return;
    sound.on = v;
    if (v) sound.open().resume(); else sound.intro?.hush();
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
document.addEventListener("visibilitychange", () => { if (sound.on || sound.intro?.live) document.hidden ? sound.ctx.suspend() : sound.ctx.resume(); });

// กลีบฮิกันบานะร่วงตามทางที่ลากเมาส์ และการ์ดที่เอียงตามเมาส์
const spot = { x: NaN, y: 0, gone: 0, next: 0, tilt: null }, TINT = ["#ff3a30", "#d0121c", "#ff6a54"];
function shed(x, y, push) {
  const p = trail.children[spot.next++ % trail.children.length], some = (a, b) => a + Math.random() * (b - a);
  const drop = some(90, 190), sway = some(9, 24) * (Math.random() < 0.5 ? -1 : 1), turn = some(0, 360), spin = some(-200, 200), size = some(17, 28);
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
  const m = box.querySelector("video"), clip = album[shown].dataset.clip;
  box.querySelector("img").hidden = !!clip;
  m.hidden = !clip;
  if (clip) { m.poster = src.src; m.src = clip; m.setAttribute("aria-label", src.alt); if (!calm.matches) m.play().catch(() => {}); }
  else { m.pause(); m.removeAttribute("src"); m.load(); }
  box.onclose = () => { m.pause(); roll(); };
  if (!box.open) box.showModal();
  roll();
}
addEventListener("keydown", e => {
  const box = document.getElementById("view");
  if (box?.open && album.length > 1 && /^Arrow(Left|Right)$/.test(e.key)) show(shown + (e.key === "ArrowRight" ? 1 : -1));
});

// หน้าโหลด: รอฟอนต์ ฉาก และวิดีโอจบ ไม่เกิน 8 วินาที แล้วกล้องจึงลดตัวลงมาที่ประตู
// เปิดซ้ำในแท็บเดิม หรือเครื่องที่ตั้งลดการเคลื่อนไหวหรือประหยัดเน็ตไว้ เห็นภาพนิ่งตอนดอกบานแล้ว ไม่ต้องรอดูวิดีโอ
let entered = false;
function enter() {
  if (entered) return;
  entered = true;
  load.classList.add("done");
  setTimeout(() => load.remove(), 1100);
  sound.intro?.end();
  scene?.begin();
}
// เสียงหน้าโหลด (แต่งใน src/loading/sound.js) เล่นตามเวลาของวิดีโอ
// เบราว์เซอร์ส่วนใหญ่ห้ามเล่นเสียงก่อนผู้ชมแตะหน้าเว็บ จึงมีปุ่มให้แตะ แตะแล้ววิดีโอเริ่มใหม่พร้อมเสียง และเพลงเล่นต่อเมื่อเข้าหน้าเว็บ
// ถ้าเบราว์เซอร์ยอมให้เล่นเลยก็ได้ยินทันที เว้นแต่ครั้งก่อนผู้ชมกดปิดเสียงไว้
function overture(film, replay) {
  const c = sound.open(), out = c.createGain(), file = fetch("audio/loading.mp3").then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => c.decodeAudioData(b)).catch(() => null);
  let node = null, zero = 0, asked = false;
  out.gain.value = 0.62; out.connect(c.destination);
  const me = sound.intro = { live: keep.get("mute") !== "1", hush() { if (node) { const [n, g] = node; node = null; g.gain.setTargetAtTime(0, c.currentTime, 0.04); n.stop(c.currentTime + 0.3); } } };
  const voice = (b, from, len) => {
    me.hush();
    const n = c.createBufferSource(), g = c.createGain();
    n.buffer = b; n.connect(g).connect(out); n.start(0, from, len);
    node = [n, g]; zero = c.currentTime - from;
  };
  // วิดีโอสะดุดหรือเริ่มใหม่ เสียงจะตามไปที่เวลาเดียวกัน
  const sync = async () => {
    const b = await file, at = film ? film.currentTime + (c.outputLatency || 0) : 3;
    hint?.classList.toggle("off", !!b && c.state === "running");
    if (!b || !me.live || entered || document.hidden || c.state !== "running" || (film && (film.paused || film.ended || !film.isConnected))) return;
    if (!node || (film && Math.abs(c.currentTime - zero - at) > 0.08)) voice(b, at, 8.8 - at);
  };
  const hint = film && make("hear", `<button type="button" class="btn">${icon(BELL + '<path d="M2 7.500Q.500 12 2 16.500M22 7.500Q23.500 12 22 16.500"/>')}<span>${t("hear")}</span></button>`);
  const hear = () => {
    if (asked || entered || (me.live && c.state === "running")) return;
    asked = me.live = true;
    c.resume(); replay();
  };
  me.end = async () => {
    hint?.remove();
    if (me.live && c.state === "running") { const b = await file; if (b) { const n = c.createBufferSource(); n.buffer = b; n.connect(out); n.start(0, 9); } }
    if (asked) sound.set(true);
    setTimeout(() => { me.live = false; if (!sound.on) c.suspend(); }, 2600);
  };
  if (film) {
    document.body.append(hint);
    for (const e of [hint, load]) e.addEventListener("click", hear);
    for (const e of ["playing", "seeked"]) film.addEventListener(e, sync);
    film.addEventListener("waiting", me.hush);
  }
  document.addEventListener("visibilitychange", sync);
  c.addEventListener("statechange", sync);
  if (!me.live) c.suspend();
  sync();
}
// สร้างฉาก 3D กินเครื่องราว 2 วินาที จึงเริ่มหลังดาบแทงทะลุแล้ว ระหว่างนั้นวิดีโอยังเล่นต่อได้
const world = wait => new Promise(r => setTimeout(() => {
  const e = document.createElement("script");
  e.src = "sakura3d.js"; e.onload = e.onerror = r;
  document.body.append(e);
}, wait));
if (plain) world(0);
else {
  document.body.append(load);
  let limit = setTimeout(enter, 8000), encore;
  const page = new Promise(r => { document.readyState === "complete" ? r() : addEventListener("load", r, { once: true }); });
  let seen = true;
  try { seen = !!sessionStorage.seen; sessionStorage.seen = 1; } catch { /* เบราว์เซอร์ปิดที่เก็บข้อมูลไว้ */ }
  const film = load.querySelector("video"), rest = ms => new Promise(r => setTimeout(r, ms));
  let still = seen || calm.matches || !!navigator.connection?.saveData;
  load.classList.toggle("again", still);
  const freeze = () => { film.pause(); film.outerHTML = STILL; load.classList.add("go"); };
  const started = still ? Promise.resolve(freeze()) : new Promise(r => {
    const skip = () => { if (load.classList.contains("go") || (encore && film.readyState > 2)) return; still = true; freeze(); r(); };
    // วินาทีที่ .85 คือก่อนดาบถึงพระจันทร์พอดี ชื่อเริ่มนับจากตรงนี้ เน็ตช้าหรือวิดีโอสะดุดก็ยังตรงจังหวะ
    film.addEventListener("timeupdate", () => { if (still || film.currentTime < .85) return; load.classList.add("go"); r(); });
    film.querySelector("source:last-child").addEventListener("error", skip);
    film.muted = true;
    film.play().catch(skip);
    setTimeout(skip, 4000);
  });
  if (!navigator.connection?.saveData) overture(still ? null : film, () => {
    if (still) return;
    clearTimeout(limit); limit = setTimeout(enter, 9000);
    const sign = load.querySelector(".sign");
    load.classList.remove("go"); sign.replaceWith(sign.cloneNode(true));
    film.currentTime = 0; film.play().catch(() => {});
    encore = Promise.race([new Promise(r => film.addEventListener("ended", r, { once: true })), rest(6500)]);
  });
  const built = started.then(() => world(still ? 0 : 300));
  const shown = started.then(() => load.classList.contains("again") ? 0 : still ? rest(1600) : Promise.race([new Promise(r => film.addEventListener("ended", r, { once: true })), rest(4500)]));
  Promise.all([page, document.fonts?.ready, shown, built]).then(() => encore).then(enter, enter);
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

// ฟอร์มติดต่อ: ส่งผ่าน Web3Forms เมื่อมี formKey หรือเปิดแอปอีเมลของผู้ติดต่อพร้อมข้อความ
// Windows เปิดลิงก์ mailto ที่ยาวกว่าราว 2,000 ตัวอักษรไม่ได้ (อักษรไทย 1 ตัวนับเป็น 9)
const LIMIT = /Win/.test(navigator.platform) ? 1900 : 8000;
const say = s => { document.querySelector("#mail .status").textContent = s; };
const read = () => Object.fromEntries([...new FormData(document.getElementById("mail"))].map(([k, x]) => [k, x.trim()]));
const letter = f => `${f.message}\n\n${f.name}\n${f.email}`;
const mailto = (s, b) => `mailto:${D.email}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(b.replace(/\r?\n/g, "\r\n"))}`;
const copy = async s => {
  try { await navigator.clipboard.writeText(s); return true; } catch { return false; }
};
// Discord ไม่มีลิงก์จากชื่อผู้ใช้ จึงให้กดคัดลอกแทน
const copyId = async el => {
  if (el.dataset.busy) return;
  const s = el.firstElementChild, old = s.textContent;
  if (!await copy(D.discord)) { getSelection().selectAllChildren(s); return; }
  el.dataset.busy = 1; s.textContent = t("copied");
  setTimeout(() => { s.textContent = old; delete el.dataset.busy; }, 1800);
};
const openMail = u => { const a = document.createElement("a"); a.href = u; document.body.append(a); a.click(); a.remove(); };
// ช่องที่มีแต่เว้นวรรคถือว่ายังไม่ได้กรอก
function filled() {
  const form = document.getElementById("mail"), f = read(), blank = Object.keys(f).find(k => !f[k]);
  if (blank) form.elements[blank].value = "";
  return form.reportValidity();
}
let posting = false;
async function post(f, form) {
  if (posting) return;
  posting = true;
  say(t("sending"));
  let ok = false;
  try {
    const r = await fetch("https://api.web3forms.com/submit", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ access_key: D.formKey, ...f }), signal: AbortSignal.timeout(20000) });
    ok = r.ok && (await r.json()).success === true;
  } catch { ok = false; }
  posting = false;
  if (ok) form.reset();
  say(t(ok ? "sent" : "unsent"));
}
document.addEventListener("submit", async e => {
  if (e.target.id !== "mail") return;
  e.preventDefault();
  if (!filled()) return;
  const f = read();
  if (D.formKey && !e.submitter?.hasAttribute("data-app")) { post(f, e.target); return; }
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
  if (hit("#sound")) { sound.set(!sound.on); keep.set("mute", sound.on ? "0" : "1"); return; }
  if (hit("#tour")) { tour.on ? tour.stop() : tour.start(); return; }
  if (scene && hit("#hanabi")) { scene.show(); toys(); if (!aimed) { aimed = true; tell("aim"); } return; }
  // จุดพลุปุ่มแรกแล้ว แตะที่ว่างบนหน้าแรกเพื่อจุดเองได้
  if (scene && aimed && hit(".hero") && !hit("a, button")) { scene.spark((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); return; }
  if (scene && hit("#motion")) { scene.toggle(); if (!scene.playing) tour.stop(); toys(); return; }
  const id = hit(".id");
  if (id) { copyId(id); return; }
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
