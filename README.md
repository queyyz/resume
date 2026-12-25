# Resume | Tanapol Treerattananupap

เว็บ Resume ธีมทุ่งฮิกันบานะสีแดงดำ 4 ภาษา (ไทย อังกฤษ จีน ญี่ปุ่น): https://queyyz.github.io/resume/

- แก้ข้อมูลที่ `data.js` ไฟล์เดียว ใช้ทั้งบนเว็บและใน PDF
- สร้าง PDF ใหม่ทั้ง Resume และ Portfolio: `node make-pdf.mjs` (Windows, ใช้ Microsoft Edge) แม่แบบคือ `resume.html` และ `portfolio.html`
- ฉาก 3D อยู่ที่ `src/sakura3d.js` วิธีสร้าง `sakura3d.js` ใหม่อยู่ต้นไฟล์
- หน้าโหลด (คาตานะแทงพระจันทร์เลือด) เป็นวิดีโอใน `img/loading` เรนเดอร์จากโมเดล 3D ใน `src/loading/katana3d.js` ด้วย `src/loading/render.mjs`

ใช้ [three.js](https://github.com/mrdoob/three.js) (MIT) ส่วนที่มาของโลโก้ทักษะอยู่ใน `img/skills/LICENSE.txt`
