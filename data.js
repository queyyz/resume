// ข้อมูลทั้งหมดของเว็บและ Resume อยู่ไฟล์นี้ไฟล์เดียว
// ช่องที่เป็น "" จะไม่แสดง เติมแล้วจะขึ้นเองทั้งบนเว็บและใน PDF (เบอร์โทรขึ้นเฉพาะใน PDF)
// เว็บกับ PDF ใช้ข้อความชุดเดียวกัน ภาษา: th ไทย, en อังกฤษ, zh จีนตัวย่อ, ja ญี่ปุ่น (PDF มีเฉพาะ th กับ en)
// ช่องไหนไม่มี zh หรือ ja เว็บจะใช้ภาษาอังกฤษแทน
// แก้เสร็จแล้วสร้าง PDF ใหม่ด้วยคำสั่ง: node make-pdf.mjs
window.DATA = {
  name: { th: "ธนพล ตรีรัตนานุภาพ", en: "Tanapol Treerattananupap", zh: "Tanapol Treerattananupap", ja: "Tanapol Treerattananupap" },
  photo: "",            // เช่น "img/photo.jpg"
  phone: "",            // ขึ้นเฉพาะใน PDF ไม่ขึ้นบนเว็บ
  gpa: "3.00",            // เช่น "3.25"
  studyStart: { th: "", en: "" }, // เช่น { th: "เริ่ม มิ.ย. 2567", en: "started Jun 2024" }
  website: "queyyz.github.io/resume", // ขึ้นใน PDF
  email: "melovekamisatoayaka@gmail.com",
  // Access Key จาก web3forms.com (เปิดเผยได้) ใส่แล้วฟอร์มจะส่งเข้าอีเมลโดยตรง เว้นว่างไว้ฟอร์มจะเปิดแอปอีเมลแทน
  formKey: "d2e3cfd3-afdc-4489-b287-6bacf4dec59d",
  github: "github.com/queyyz",
  linkedin: "linkedin.com/in/tanapol-treerattananupap-5a3042455",
  discord: "que.y", // ชื่อผู้ใช้ Discord บนเว็บกดแล้วคัดลอก
  city: { th: "เชียงใหม่", en: "Chiang Mai, Thailand", zh: "泰国清迈", ja: "タイ・チェンマイ" },
  web: {
    stats: [
      [7, { th: "ด่านฝึกใน VR", en: "VR training levels", zh: "VR 训练关卡", ja: "VR 訓練ステージ" }],
      [30, { th: "ข้อตรวจกฎใน VR", en: "VR rule checks", zh: "VR 规则检查", ja: "VR ルールの自動チェック" }],
      [24, { th: "คู่ไฟกับถังใน FlameMatch", en: "FlameMatch pairings", zh: "FlameMatch 组合", ja: "FlameMatch の組み合わせ" }],
      [10, { th: "เทสต์ใน FireSOSS", en: "FireSOSS tests", zh: "FireSOSS 测试", ja: "FireSOSS のテスト" }]
    ],
    position: "Game Developer Intern",
    summary: {
      th: "นักศึกษาวิศวกรรมซอฟต์แวร์ ชั้นปีที่ 3 มทร.ล้านนา ถนัดพัฒนาเกมและ VR ด้วย Unity และ C#",
      en: "Third-year Software Engineering student at RMUTL, focused on game and VR development with Unity and C#.",
      zh: "泰国兰纳皇家理工大学（RMUTL）软件工程专业三年级学生，专注于使用 Unity 和 C# 开发游戏与 VR。",
      ja: "ラジャマンガラ工科大学ランナー校（RMUTL）ソフトウェア工学科3年。Unity と C# によるゲーム・VR開発が得意です。"
    },
    period: { th: "สมัครฝึกงาน/สหกิจ ประมาณ 9 เดือน ตั้งแต่ มิ.ย. 2570 ถึง มี.ค. 2571", en: "Seeking an internship or co-op of about 9 months, June 2027 to March 2028", zh: "寻求实习或合作教育岗位，约 9 个月（2027 年 6 月至 2028 年 3 月）", ja: "インターンシップ・コーオプ教育を希望：2027年6月から2028年3月まで、約9か月" },
    // [กลุ่ม, รายละเอียด, [[ไฟล์ใน img/skills, ชื่อ], ...]]
    skills: [
      [{ th: "เกมและ VR", en: "Game & VR", zh: "游戏与 VR", ja: "ゲーム・VR" }, { th: "ใช้ใน VR Fire Safety และ FlameMatch ร่วมกับ XR Interaction Toolkit และ URP", en: "Used in VR Fire Safety and FlameMatch, with XR Interaction Toolkit and URP", zh: "用于 VR Fire Safety 和 FlameMatch，并搭配 XR Interaction Toolkit 与 URP", ja: "VR Fire Safety と FlameMatch で使用。XR Interaction Toolkit と URP も併用" },
        [["unity", "Unity 6"], ["csharp", "C#"], ["vr", "OpenXR"]]],
      [{ th: "แอปมือถือ", en: "Mobile apps", zh: "移动应用", ja: "モバイルアプリ" }, { th: "ใช้ใน FireSOSS", en: "Used in FireSOSS", zh: "用于 FireSOSS", ja: "FireSOSS で使用" },
        [["flutter", "Flutter"], ["dart", "Dart"], ["kotlin", "Kotlin"]]],
      [{ th: "แบ็กเอนด์", en: "Backend", zh: "后端", ja: "バックエンド" }, { th: "ใช้ทำ REST API ในงานทีม", en: "Used in a team REST API project", zh: "用于团队 REST API 项目", ja: "チーム制作の REST API で使用" },
        [["javascript", "JavaScript"], ["nodejs", "Node.js"], ["express", "Express"]]],
      [{ th: "AI", en: "AI", zh: "AI", ja: "AI" }, { th: "ใช้ใน AI_YOLO ร่วมกับ Label Studio", en: "Used in AI_YOLO, with Label Studio", zh: "用于 AI_YOLO，并搭配 Label Studio", ja: "AI_YOLO で使用。Label Studio も併用" },
        [["python", "Python"], ["opencv", "OpenCV"], ["ultralytics", "Ultralytics YOLO"]]],
      [{ th: "เครื่องมือ", en: "Tools", zh: "工具", ja: "ツール" }, { th: "ใช้กับทุกผลงาน", en: "Used in every project", zh: "用于所有项目", ja: "すべてのプロジェクトで使用" },
        [["git", "Git"], ["github", "GitHub"]]]
    ],
    // เขียนตามสูตร X-Y-Z: ทำอะไรสำเร็จ วัดด้วยอะไร ทำอย่างไร
    vr: {
      lead: {
        th: "สร้างระบบฝึกรับมือไฟไหม้ที่เล่นได้ครบ 7 ด่าน กฎการฝึกผ่านชุดตรวจอัตโนมัติ 30 ข้อ โดยออกแบบและพัฒนาคนเดียวด้วย Unity และ C#",
        en: "Built a fire response trainer with 7 playable levels, whose training rules pass 30 automated checks, by designing and developing it alone in Unity and C#.",
      zh: "使用 Unity 和 C# 独立设计并开发了一套火灾应对训练系统，共 7 个可玩关卡，训练规则通过 30 项自动化检查。",
      ja: "Unity と C# を使い、一人で設計・開発した火災対応トレーニングです。全7ステージをプレイでき、訓練ルールは30項目の自動チェックに合格しています。"
      },
      points: {
        th: ["มี 4 ด่านดับเพลิงและ 3 ด่านอพยพ ในห้องเรียน หอพัก และสำนักงาน",
             "ออกแบบสำหรับ Meta Quest 2 และเล่นบนคอมพิวเตอร์ได้",
             "จบด่านแล้วแสดงคะแนนรายหัวข้อและสิ่งที่ควรปรับ พร้อมบันทึกผลเป็น JSON และ CSV"],
        en: ["4 firefighting and 3 evacuation levels in a classroom, a dormitory and an office",
             "Designed for Meta Quest 2 and playable on a computer",
             "Ends each level with a score by topic and advice, and saves results as JSON and CSV"],
        zh: ["包含教室、宿舍和办公室场景，共 4 个灭火关卡和 3 个疏散关卡", "为 Meta Quest 2 设计，也可在电脑上游玩", "每关结束后显示分项得分与改进建议，并将结果保存为 JSON 和 CSV"],
        ja: ["教室・寮・オフィスを舞台に、消火4ステージと避難3ステージ", "Meta Quest 2 向けに設計し、PC でもプレイ可能", "ステージ終了時に項目別スコアと改善点を表示し、結果を JSON と CSV で保存"]
      }
    },
    flame: {
      lead: {
        th: "สร้างเกมเลือกถังดับเพลิงบน Windows ที่ดาวน์โหลดไปเล่นได้ ครอบคลุมไฟกับถังครบ 24 คู่ โดยพัฒนาคนเดียวด้วย Unity และ C#",
        en: "Released a downloadable Windows game about choosing fire extinguishers, covering all 24 fire and extinguisher pairings, by developing it alone in Unity and C#.",
      zh: "使用 Unity 和 C# 独立开发并发布了一款可下载的 Windows 游戏，主题是选择正确的灭火器，涵盖火灾类型与灭火器的全部 24 种组合。",
      ja: "Unity と C# を使い、一人で開発・公開した Windows ゲームです。正しい消火器を選ぶ内容で、火災と消火器の全24通りの組み合わせに対応しています。"
      },
      points: {
        th: ["ตรวจการใช้ถังทีละขั้น และอธิบายหลังจบรอบว่าถังไหนใช้ได้เพราะอะไร",
             "แยกกฎเกมออกจาก Unity จึงตรวจกฎ 24 ข้อได้โดยไม่ต้องเปิดเกม"],
        en: ["Checks each step of using the extinguisher and explains the outcome after the round",
             "Keeps the game rules separate from Unity, so 24 rule checks run without opening the game"],
        zh: ["逐步检查灭火器的使用过程，并在每局结束后说明结果", "游戏规则与 Unity 分离，无需打开游戏即可运行 24 项规则检查"],
        ja: ["消火器の使い方を手順ごとに確認し、ラウンド後に結果を解説", "ゲームのルールを Unity から分離し、ゲームを起動せずに24項目のルールを確認可能"]
      }
    },
    vesper: {
      lead: {
        th: "เกม souls-like ธีมญี่ปุ่นที่โหลดเล่นได้ฟรี เล่นเป็นลิงถือดาบเล่มเดียว เดินผ่านทางพันโทริอิไปดวลกับชิราฮะ นักดาบหญิงผู้เฝ้ารากซากุระ",
        en: "A Japanese-themed souls-like, free to download. Play as a monkey with one plain katana and walk a path of torii gates to a duel with Shiraha, keeper of the cherry root.",
        zh: "一款日式主题的类魂游戏，可免费下载。玩家扮演一只手持武士刀的猴子，穿过千本鸟居，与守护樱树根的女剑士 Shiraha 决斗。",
        ja: "和風のソウルライクゲームで、無料でダウンロードできます。一本の刀を持った猿となって千本鳥居を抜け、桜の根を守る女剣士シラハとの決闘に挑みます。"
      },
      points: {
        th: ["คอมแบทดาบเดียว: ฟันต่อเนื่อง ชาร์จ หลบ และปัดดาบให้ตรงจังหวะแล้วสวน เพราะตั้งดาบกันไม่ได้", "ข้อความและซับ 3 ภาษา ไทย อังกฤษ ญี่ปุ่น พร้อมคัตซีนและเพลงแนวญี่ปุ่นที่แต่งใหม่สำหรับเกมนี้"],
        en: ["Single-katana combat: chains, charged heavies, dodges and a timed parry with a counter. There is no blocking", "Text and subtitles in Thai, English and Japanese, with cutscenes and an original soundtrack in the style of old Japanese music"],
        zh: ["单刀战斗：连击、蓄力重击、闪避，以及看准时机弹反后反击，不能格挡", "文字与字幕支持泰语、英语和日语，并包含过场动画和原创日式古风配乐"],
        ja: ["刀一本の戦闘：連撃、溜め攻撃、回避、タイミングを合わせたパリィからの反撃。ガードはできません", "文字と字幕はタイ語、英語、日本語に対応。カットシーンと和風のオリジナル曲も収録"]
      }
    }
  },
  vr: {
    title: "VR Fire Safety Training System",
    // ปัญหา, ออกแบบ, ผลลัพธ์ (ใช้ใน Portfolio PDF เท่านั้น)
    study: [{ th: "เจ้าหน้าที่ดับเพลิงพบว่าหลายคนใช้ถังไม่ตรงกับชนิดของไฟ ส่วนการฝึกกับไฟจริงต้องเตรียมสถานที่และคุมความเสี่ยง", en: "Fire officers often see the wrong extinguisher used. Training with real fire needs a prepared site and risk control." },
            { th: "มี 4 ด่านดับเพลิงและ 3 ด่านอพยพ ในห้องเรียน หอพัก และสำนักงาน จบด่านแล้วบอกคะแนนและสิ่งที่ควรปรับ", en: "4 firefighting and 3 evacuation levels in a classroom, dormitory and office, each ending with a score and advice." },
            { th: "เล่นได้ครบ 7 ด่านบนคอมพิวเตอร์ กฎการฝึกผ่านชุดตรวจอัตโนมัติ 30 ข้อ เหลือทดสอบบน Meta Quest 2", en: "All 7 levels play on a computer. The rules pass 30 automated checks. Not yet tested on Meta Quest 2." }],
    meta: { th: "โครงงานเดี่ยว · เสร็จแล้ว", en: "Solo project · Completed", zh: "个人项目 · 已完成", ja: "個人制作 · 完成" },
    steps: [
      { k: "Pull", th: "ดึงสลัก", en: "Pull the pin", zh: "拔出保险销", ja: "安全ピンを抜く" },
      { k: "Aim", th: "เล็งที่ฐานไฟ", en: "Aim at the base", zh: "对准火焰根部", ja: "火元を狙う" },
      { k: "Squeeze", th: "บีบคันฉีด", en: "Squeeze the lever", zh: "压下手柄", ja: "レバーを握る" },
      { k: "Sweep", th: "ส่ายซ้ายขวา", en: "Sweep side to side", zh: "左右扫射", ja: "左右に掃く" }
    ],
    stack: "Unity 6.3, C#, XR Interaction Toolkit, OpenXR",
    url: "https://github.com/queyyz/VirtualRealityFireSafetyTrainingSystem",
    shots: [["vr-play.jpg", 1625, 949, { th: "ฉีดถังสารเคมีเปียกใส่กระทะน้ำมันที่ไฟไหม้ในครัวหอพัก", en: "Spraying a wet chemical extinguisher at a burning pan in the dormitory kitchen", zh: "在宿舍厨房用湿化学灭火器扑灭着火的油锅", ja: "寮のキッチンで燃えるフライパンに強化液消火器を噴射する場面" }],
            ["vr-evacuate.jpg", 1100, 642, { th: "จุดรวมพลในด่านอพยพ", en: "The assembly point in an evacuation level", zh: "疏散关卡中的集合点", ja: "避難ステージの集合場所" }],
            ["vr-result.jpg", 1100, 642, { th: "หน้าผลคะแนนพร้อมสิ่งที่ควรปรับ", en: "Result screen with a score and advice", zh: "显示得分与建议的结果画面", ja: "スコアとアドバイスが表示される結果画面" }]]
  },
  flame: {
    title: "FlameMatch",
    study: [{ th: "ไฟแต่ละประเภทใช้ถังดับเพลิงไม่เหมือนกัน ถ้าเลือกผิด ไฟอาจลามหรือเป็นอันตรายกับคนใช้", en: "Each class of fire needs a different extinguisher. The wrong one can spread the fire or put the user in danger." },
            { th: "ผู้เล่นดูว่าอะไรกำลังไหม้ เลือกถัง แล้วใช้ตามขั้นตอน PASS จบรอบแล้วเกมอธิบายว่าถังไหนใช้ได้", en: "Players judge what is burning, pick an extinguisher and follow PASS. The game then explains what would have worked." },
            { th: "เปิดให้ดาวน์โหลดบน Windows แล้ว มีไฟกับถังครบ 24 คู่ และตรวจกฎ 24 ข้อได้โดยไม่ต้องเปิดเกม", en: "Released for Windows with all 24 pairings. 24 rule checks run without opening the game." }],
    more: ["flame-places.jpg", { th: "สถานที่ฝึก 4 แบบ: โรงนา โรงรถ ห้องแล็บ และห้องครัว", en: "Four places to practise: a barn, a garage, a lab and a kitchen" }],
    meta: { th: "เกม Windows · งานเดี่ยว · เสร็จแล้ว", en: "Windows game · Solo project · Completed", zh: "Windows 游戏 · 个人项目 · 已完成", ja: "Windows ゲーム · 個人制作 · 完成" },
    stack: "Unity 6.3, C#, Universal Render Pipeline",
    url: "https://github.com/queyyz/FlameMatch",
    download: "https://github.com/queyyz/FlameMatch/releases/latest",
    img: ["flamematch.jpg", { th: "ดับไฟน้ำมันในกระทะด้วยถังสารเคมีเปียกใน FlameMatch", en: "Putting out a pan fire with a wet chemical extinguisher in FlameMatch", zh: "在 FlameMatch 中用湿化学灭火器扑灭油锅火灾", ja: "FlameMatch でフライパンの火を強化液消火器で消す場面" }]
  },
  vesper: {
    title: "VESPERFALL",
    study: [{ th: "เวอร์ชัน 2.0 มีหลายฉากและศัตรู 6 แบบ เวอร์ชัน 3.0 เหลือดวลเดียว เวอร์ชัน 4.0 ทำท่าต่อสู้และหน้าเกมใหม่ บอสยากขึ้น", en: "Version 2.0 had several areas and 6 enemy types. Version 3.0 cut that to one duel. Version 4.0 has new sword moves, a new interface and a harder boss." },
            { th: "ทางเดินยาว จุดเซฟหนึ่งจุด แล้วเข้าดวล ชิราฮะหน่วงดาบดักคนหลบเร็ว ตั้งท่ารอสวน และฮิลตัวเองได้ในเฟสสอง", en: "A long walk in, one save point, then the duel. Shiraha delays her cuts, waits to counter and can heal herself in phase 2." },
            { th: "เปิดให้ดาวน์โหลดฟรีบน Windows แล้ว เล่นได้ 3 ภาษา ดวลอาจยาวราว 30 นาที ตอนนี้ทดสอบบนโน้ตบุ๊กแค่เครื่องเดียว", en: "Released as a free Windows download in 3 languages. The duel can last around 30 minutes. Tested on one laptop so far." }],
    // ใช้คำเดียวกับ README ของ queyyz/vesperfall
    team: [[{ th: "บทบาทของฉัน", en: "My Role", zh: "我的职责", ja: "担当" },
            { th: "กำหนดทิศทางงานสร้าง ออกแบบฉาก ทดสอบเล่น หาบั๊ก และให้ฟีดแบ็กด้านเกมเพลย์", en: "Creative Direction, Scene Design, Playtesting, Bug Identification, and Gameplay Feedback", zh: "创意指导、场景设计、试玩、查找 bug，以及提供玩法反馈", ja: "クリエイティブディレクション、シーンデザイン、テストプレイ、不具合の発見、ゲームプレイへのフィードバック" }],
           [{ th: "พัฒนาโดยใช้ AI ช่วย", en: "AI-Assisted Development", zh: "AI 辅助开发", ja: "AIを活用した開発" },
            { th: "Claude Code เขียนโค้ด และ OpenAI Codex รีวิวโค้ด", en: "Code written by Claude Code and reviewed by OpenAI Codex", zh: "代码由 Claude Code 编写，OpenAI Codex 审查", ja: "コードは Claude Code が書き、OpenAI Codex がレビュー" }]],
    role: [{ th: "ทิศทางงานสร้าง", en: "Creative Direction" }, { th: "ออกแบบฉาก", en: "Scene Design" }, { th: "ทดสอบเล่น", en: "Playtesting" }, { th: "หาบั๊ก", en: "Bug Identification" }, { th: "ให้ฟีดแบ็ก", en: "Gameplay Feedback" }],
    meta: { th: "เกม Windows · เผยแพร่แล้ว", en: "Windows game · Released", zh: "Windows 游戏 · 已发布", ja: "Windows ゲーム · 公開済み" },
    // โมเดลบอสใช้สัญญา CC BY 4.0 ต้องให้เครดิตทุกที่ที่มีภาพบอส
    credit: { th: "โมเดลบอสดัดแปลงจาก", en: "Boss model based on", zh: "Boss 模型改编自", ja: "ボスのモデルの原作：" },
    source: ["SHIROVANA // The Pale Ronin", "https://sketchfab.com/3d-models/shirovana-the-pale-ronin-666bc975a87644fab6e2feb9b2d5cc88", "6", "https://sketchfab.com/Atahan3D", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"],
    stack: "Unity 6.3, C#, HLSL, URP",
    url: "https://github.com/queyyz/vesperfall",
    // หน้าโหลดเกมมี 3 ภาษา ไม่มีจีน
    download: { th: "https://queyyz.github.io/vesperfall/?lang=th", en: "https://queyyz.github.io/vesperfall/?lang=en", zh: "https://queyyz.github.io/vesperfall/?lang=en", ja: "https://queyyz.github.io/vesperfall/?lang=ja" },
    shots: [["vesper-shiraha.jpg", 1280, 552, { th: "ชิราฮะในเฟสสอง คมดาบสว่างเป็นสีขาว กลางดงฮิกันบานะ", en: "Shiraha in phase 2, her blade burning white among red spider lilies", zh: "第二阶段的 Shiraha，刀刃泛着白光，身处彼岸花丛中", ja: "彼岸花の中、第2段階で刃が白く輝くシラハ" }, { src: "vesper-rise.mp4", alt: { th: "ชิราฮะเข้าสู่เฟสสอง คมดาบลุกสว่างเป็นสีขาว", en: "Shiraha entering phase 2 as her blade starts to burn white", zh: "Shiraha 进入第二阶段，刀刃燃起白光", ja: "第2段階に入り、刃が白く燃え上がるシラハ" } }],
            ["vesper-torii.jpg", 1202, 676, { th: "ลิงถือดาบเดินผ่านทางพันโทริอิใต้ต้นซากุระ", en: "The monkey walking the torii path under the cherry trees", zh: "猴子走在樱花树下的千本鸟居中", ja: "桜の下の千本鳥居を歩く猿" }],
            ["vesper-parry.jpg", 1202, 676, { th: "ปัดดาบของชิราฮะในโพรงรากซากุระ", en: "Parrying Shiraha in the hollow under the cherry root", zh: "在樱树根下的洞穴中弹开 Shiraha 的刀", ja: "桜の根の空洞でシラハの刀をパリィする場面" }, { src: "vesper-duel.mp4", frame: 1, alt: { th: "ดวลกับชิราฮะ: ปัดดาบ โจมตีหนักแบบชาร์จ ฟันกลางอากาศ และตอนที่ชิราฮะฮิล", en: "The duel with Shiraha: a parry, a charged heavy attack, an air strike, and Shiraha healing", zh: "与 Shiraha 对决：弹刀、蓄力重击、空中斩击，以及 Shiraha 回复生命", ja: "シラハとの決闘：パリィ、溜め強攻撃、空中攻撃、そしてシラハの回復" } }]]
  },
  more: [
    { title: "AI_YOLO", meta: { th: "ตรวจจับวัตถุ", en: "Object detection", zh: "目标检测", ja: "物体検出" },
      text: { th: "โมเดลตรวจจับเครื่องดื่ม 3 ชนิด ตั้งแต่แปลงข้อมูลจาก Label Studio ฝึกโมเดล จนถึงทดสอบกับภาพ วิดีโอ และกล้องสด",
              en: "A detector for three drinks: converting Label Studio data, training, and testing on images, video and a live camera.", zh: "可识别三种饮料的检测模型，工作涵盖转换 Label Studio 标注、训练模型，以及用图片、视频和实时摄像头进行测试。", ja: "3種類の飲み物を検出するモデルです。Label Studio のアノテーション変換から学習、画像・動画・カメラ映像でのテストまで行いました。" },
      stack: "Python, YOLO26, OpenCV, Label Studio", url: "https://github.com/queyyz/AI_YOLO" },
    { title: "FireSOSS", meta: { th: "แอป Android ต้นแบบสำหรับสาธิต", en: "Android prototype for demonstration", zh: "用于演示的 Android 原型", ja: "デモ用の Android 試作アプリ" },
      text: { th: "สร้างแอป Android ต้นแบบที่ร่าง SMS พร้อมพิกัดและหาสถานีดับเพลิงในรัศมี 100 กม. มีเทสต์อัตโนมัติ 10 กรณี ด้วย Flutter และ OpenStreetMap ใช้สาธิตเท่านั้น ไม่ได้แจ้งหน่วยฉุกเฉิน", en: "Built an Android prototype that drafts an SMS with your location and finds fire stations within 100 km, covered by 10 automated tests, using Flutter and OpenStreetMap. It does not alert emergency services.", zh: "使用 Flutter 和 OpenStreetMap 开发了一款 Android 原型应用，可起草附带位置的短信，并查找 100 公里内的消防站，配有 10 项自动化测试。仅供演示，不会通知紧急救援机构。", ja: "Flutter と OpenStreetMap で開発した Android の試作アプリです。現在地入りの SMS を下書きし、100km 以内の消防署を検索できます。自動テストは10件です。デモ専用で、緊急機関への通報は行いません。" },
      stack: "Flutter, Dart, Kotlin, OpenStreetMap", url: "https://github.com/queyyz/FireSOSS" }
  ],
  edu: {
    school: { th: "มหาวิทยาลัยเทคโนโลยีราชมงคลล้านนา เชียงใหม่", en: "Rajamangala University of Technology Lanna, Chiang Mai", zh: "兰纳皇家理工大学（RMUTL），清迈", ja: "ラジャマンガラ工科大学ランナー校（RMUTL）、チェンマイ" },
    degree: { th: "วิศวกรรมศาสตรบัณฑิต สาขาวิศวกรรมซอฟต์แวร์", en: "Bachelor of Engineering, Software Engineering", zh: "工学学士，软件工程专业", ja: "工学士（ソフトウェア工学）" },
    year: { th: "ชั้นปีที่ 3", en: "Year 3", zh: "三年级", ja: "3年次" },
    end: { th: "คาดว่าจะจบปี 2571", en: "expected to graduate in 2028", zh: "预计 2028 年毕业", ja: "2028年卒業予定" }
  },
  // [ภาษา, ระดับ] ระดับตรงกับ Languages ใน LinkedIn
  spoken: [
    [{ th: "ไทย", en: "Thai", zh: "泰语", ja: "タイ語" }, { th: "ภาษาแม่", en: "Native", zh: "母语", ja: "母語" }],
    [{ th: "อังกฤษ", en: "English", zh: "英语", ja: "英語" }, { th: "ใช้ทำงานได้", en: "Professional working proficiency", zh: "可用于工作", ja: "業務で使用可能" }]
  ],
  // [ชื่อ, ผู้ออกและวันที่, [ไฟล์ใน img, กว้าง, สูง]] ภาพขึ้นเฉพาะบนเว็บ
  certs: [
    ["IC3 Digital Literacy Certification, GS6 Level 1", { th: "Certiport, 23 ม.ค. 2569", en: "Certiport, 23 Jan 2026", zh: "Certiport，2026 年 1 月 23 日", ja: "Certiport、2026年1月23日" }, ["cert-ic3.jpg", 1400, 1082]],
    ["Fortinet NSE 2, Network Security Expert Level 2", { th: "Fortinet, 14 ส.ค. 2569", en: "Fortinet, 14 Aug 2026", zh: "Fortinet，2026 年 8 月 14 日", ja: "Fortinet、2026年8月14日" }, ["cert-fortinet-nse2.jpg", 1400, 990]]
  ]
};
