/* From zero: one action per screen on a drawn copy of the Revit window. See it, click it here, then do it in Revit. */
(() => {
  const E = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const R = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}" rx="${r}"/>`, X = (x, y, s, c = '', a = 'start') => `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${E(s)}</text>`;
  const TABS = ['File', 'Architecture', 'Structure', 'Steel', 'Systems', 'Insert', 'Annotate', 'Analyze', 'Massing & Site', 'Collaborate', 'View', 'Manage', 'Add-Ins', 'Modify'];
  let tx = 4; const TAB = Object.fromEntries(TABS.map(t => { const w = t.length * 6 + 12, r = [tx, 28, w, 24]; tx += w; return [t, r]; }));
  const BTN = { Architecture: ['Modify', 'Wall', 'Door', 'Window', 'Component', 'Column', 'Roof', 'Ceiling', 'Floor'], Systems: ['Modify', 'Duct', 'Duct Fitting', 'Flex Duct', 'Air Terminal', 'Mechanical Equip.', 'Pipe', 'Pipe Fitting', 'Sprinkler'] };
  const AT = { save: [66, 3, 26, 22], d3: [150, 3, 26, 22], ribbon: [0, 54, 960, 70], prop: [0, 146, 200, 190], brow: [0, 338, 200, 226], draw: [202, 168, 758, 376], mech: [44, 418, 150, 20], sys: TAB.Systems, arch: TAB.Architecture, duct: [106, 58, 92, 62] };
  const PT = [[380, 270], [640, 270], [640, 440]];

  const duct = n => n < 2 ? '' : `<path class="sd1" d="M${PT.slice(0, n).map(p => p.join(' ')).join('L')}"/><path class="sd2" d="M${PT.slice(0, n).map(p => p.join(' ')).join('L')}"/>`;
  const iso = () => { const p = (x, y, z) => `${580 + (x - y) * .8} ${340 + (x + y) * .42 - z}`, q = (c, ...a) => `<path class="${c}" d="M${a.map(v => p(...v)).join('L')}Z"/>`;
    return q('i1', [-130, -20, 40], [130, -20, 40], [130, 150, 40], [90, 150, 40], [90, 20, 40], [-130, 20, 40]) + q('i2', [-130, 20, 40], [90, 20, 40], [90, 20, 0], [-130, 20, 0]) + q('i2', [90, 150, 40], [130, 150, 40], [130, 150, 0], [90, 150, 0]) + q('i3', [130, -20, 40], [130, 150, 40], [130, 150, 0], [130, -20, 0]); };
  const win = s => {
    const tab = s.tool ? 'Modify | Duct' : s.tab, b = BTN[s.tab];
    return R(0, 0, 960, 600, 'a0') + R(0, 0, 960, 28, 'a1') + X(14, 19, 'R', 'tb1') + ['Open', 'Save', 'Undo'].map((n, i) => R(38 + i * 30, 5, 22, 18, 'ic', 3)).join('') +
      '<path class="gl" d="M43 18v-8h5l2 2h6v6zM72 9h12v11h-12zM75 9v4h6v-4M104 14l5-4v3c5 0 7 2 7 6c-2-3-4-3-7-3v3z"/>' + R(152, 5, 22, 18, 'ic', 3) + '<path class="gl" d="M156 14l7-6l7 6M158 13v7h10v-7"/>' + X(480, 19, 'Autodesk Revit 2020 - ' + (s.saved ? 'Eerste-kanaal.rvt' : 'Project1') + ' - ' + (s.v3 ? '3D View: {3D}' : 'Floor Plan: 1 - Mech'), 'tt', 'middle') +
      R(0, 28, 960, 26, 'a2') + TABS.map(t => { const r = TAB[t], on = !s.tool && t === s.tab; return (on ? R(r[0], 28, r[2], 26, 'a3') : t === 'File' ? R(r[0], 29, r[2], 24, 'fi') : '') + X(r[0] + r[2] / 2, 45, t, on ? 'b' : t === 'File' ? 'wh' : '', 'middle'); }).join('') + (s.tool ? R(tx, 28, 960 - tx, 26, 'gr') + X((tx + 960) / 2, 45, tab, 'b', 'middle') : '') +
      R(0, 54, 960, 70, 'a3') + b.map((n, i) => { const x = 8 + i * 98, on = s.tool && n === 'Duct'; return R(x, 58, 92, 62, on ? 'bt1' : 'bt0', 4) + `<path class="gb" d="${n === 'Duct' ? `M${x + 28} 72h36v14h-36zM${x + 28} 72l5-5h36v14l-5 5M${x + 64} 72l5-5` : `M${x + 34} 68h24v18h-24z`}"/>` + X(x + 46, 108, n, on ? 'b' : '', 'middle'); }).join('') +
      R(0, 124, 960, 22, s.tool ? 'gr' : 'a2') + (s.tool ? X(10, 139, 'Modify | Place Duct') + X(190, 139, 'Width: 300      Height: 300      Middle Elevation: 2750') : '') +
      R(0, 146, 200, 190, 'a3 ol') + R(0, 146, 200, 20, 'a2') + X(8, 160, 'Properties', 'b') + R(8, 172, 184, 30, 'a0 ol', 3) + X(16, 191, s.tool ? 'Rectangular Duct' : s.v3 ? '3D View' : 'Floor Plan', 'b') + ['View Scale        1 : 100', 'Detail Level      Medium', 'Discipline          Mechanical', 'View Range        Edit...'].map((t, i) => X(12, 224 + i * 24, t, 'dm')).join('') +
      R(0, 338, 200, 226, 'a3 ol') + R(0, 338, 200, 20, 'a2') + X(8, 352, 'Project Browser - Project1', 'b') + [['▾ Views (Discipline)', 8], ['▾ Mechanical', 18], ['▾ HVAC', 28], ['', 0], ['    2 - Mech', 38], ['▸ 3D Views', 28], ['▸ Plumbing', 18], ['▸ Sheets (all)', 8], ['▸ Families', 8]].map(([t, x], i) => X(x, 376 + i * 20 - (i > 2 ? 0 : 0), t, 'dm')).join('') + (s.open ? R(40, 422, 150, 18, 'sel') : '') + X(50, 436, '1 - Mech', s.open ? 'b' : '') +
      R(202, 146, 758, 400, 'dr0') + R(202, 146, 758, 21, 'a2') + R(206, 147, 120, 20, 'dr0') + X(216, 161, s.v3 ? '{3D}' : '1 - Mech', 'b') + (s.v3 ? iso() + '<path class="cube" d="M890 190l26 12v28l-26 12l-26-12v-28zM864 202l26 12l26-12M890 214v28"/>' : [[580, 190], [580, 520], [250, 355], [920, 355]].map(p => `<circle class="el" cx="${p[0]}" cy="${p[1]}" r="9"/>`).join('') + duct(s.n || 0) + PT.slice(0, s.n === 1 ? 1 : 0).map(p => `<circle class="dot" cx="${p[0]}" cy="${p[1]}" r="5"/>`).join('')) +
      R(202, 546, 758, 20, 'a2') + X(212, 560, '1 : 100   ▦   ◐   ☼', 'dm') + R(0, 566, 960, 34, 'a2') + X(10, 587, s.tool ? (s.n ? 'Enter duct end point' : 'Enter duct start point') : 'Ready', 'dm') +
      (s.dlg ? R(0, 0, 960, 600, 'shade') + R(300, 190, 380, 210, 'a3 ol', 5) + R(300, 190, 380, 28, 'a2') + X(314, 209, 'Save As', 'b') + X(320, 262, 'File name:') + R(400, 244, 256, 28, 'dr0 ol') + X(410, 263, 'Eerste-kanaal') + X(320, 308, 'Files of type:   Project Files (*.rvt)', 'dm') + R(560, 350, 96, 32, 'fi', 4) + X(608, 371, 'Save', 'wh', 'middle') : '');
  };
  const desk = () => R(0, 0, 960, 600, 'dk') + [['Documents', 60], ['Browser', 170]].map(([t, y]) => R(60, y, 52, 52, 'dk1', 8) + X(86, y + 74, t, 'wh', 'middle')).join('') + R(60, 280, 52, 52, 'fi', 8) + X(86, 317, 'R', 'big', 'middle') + X(86, 354, 'Revit 2020', 'wh', 'middle') + R(0, 562, 960, 38, 'dk1');
  const homeS = d => R(0, 0, 960, 600, 'a0') + R(0, 0, 960, 28, 'a1') + X(480, 19, 'Autodesk Revit 2020 - [Home]', 'tt', 'middle') + R(0, 28, 190, 572, 'a2') + X(24, 82, 'MODELS', 'hd') + R(20, 96, 150, 34, 'a3 ol', 3) + X(36, 118, 'Open...') + R(20, 138, 150, 34, 'a3 ol', 3) + X(36, 160, 'New...') + X(24, 222, 'FAMILIES', 'hd') + R(20, 236, 150, 34, 'a3 ol', 3) + X(36, 258, 'Open...') + R(20, 278, 150, 34, 'a3 ol', 3) + X(36, 300, 'New...') + X(230, 82, 'Recent Files', 'hd') + [0, 1, 2].map(i => R(230 + i * 230, 100, 205, 140, 'a3 ol', 3)).join('') +
    (d ? R(0, 0, 960, 600, 'shade') + R(280, 170, 420, 240, 'a3 ol', 5) + R(280, 170, 420, 28, 'a2') + X(294, 189, 'New Project', 'b') + X(300, 226, 'Template file') + R(300, 236, 270, 30, 'dr0 ol') + X(310, 256, d === 3 ? 'Mechanical Template' : 'Construction Template') + X(552, 256, '▾') + R(580, 236, 100, 30, 'a2 ol') + X(630, 256, 'Browse...', '', 'middle') + X(300, 306, 'Create new') + '<circle class="el" cx="308" cy="328" r="6"/><circle class="dot" cx="308" cy="328" r="3"/>' + X(322, 332, 'Project') + X(420, 332, '○  Project template') + R(480, 364, 90, 30, 'fi', 4) + X(525, 384, 'OK', 'wh', 'middle') + R(580, 364, 100, 30, 'a2 ol', 4) + X(630, 384, 'Cancel', '', 'middle') +
      (d === 2 ? R(300, 266, 270, 116, 'dr0 ol') + ['Construction Template', 'Architectural Template', 'Structural Template', 'Mechanical Template'].map((t, i) => X(310, 286 + i * 27, t)).join('') : '') : '');

  /* s = screen, t = place to click, k = key instead of a click, i = just try it in Revit */
  const W = o => win({ tab: 'Architecture', open: 1, ...o }), S = { ...{} };
  const STEPS = [
    { s: desk, t: [50, 270, 72, 94], do: 'افتح برنامج ريفيت', w: 'في حاسوبك انقر **نقرتين سريعتين** على أيقونة Revit 2020.', see: 'يحتاج ريفيت إلى دقيقة أو أكثر حتى يفتح. هذا طبيعي.', no: 'إن لم تجد الأيقونة: افتح قائمة Start في ويندوز واكتب Revit.', term: ['Revit 2020', 'برنامج رسم المباني وتركيباتها', 'Revit'] },
    { s: () => homeS(0), t: [20, 138, 150, 34], do: 'أنشئ مشروعاً جديداً', w: 'تحت كلمة MODELS اضغط **New**. المشروع هو ملفك، مثل ملف Word جديد.', see: 'تفتح نافذة صغيرة عنوانها New Project.', no: 'لا تضغط New الثانية الموجودة تحت FAMILIES. وإن لم تجد New: اضغط File ثم New ثم Project.', term: ['New', 'جديد', 'nieuw'] },
    { s: () => homeS(1), t: [300, 236, 270, 30], do: 'افتح قائمة القوالب', w: 'القالب ملف بداية جاهز. اضغط على السهم الصغير بجانب اسم القالب.', see: 'تظهر قائمة بأسماء القوالب.', term: ['Template', 'قالب جاهز', 'sjabloon'] },
    { s: () => homeS(2), t: [300, 349, 270, 28], do: 'اختر القالب الميكانيكي', w: 'اختر **Mechanical Template** لأننا سنرسم تهوية وأنابيب، لا جدراناً.', see: 'يظهر اسم Mechanical Template في الخانة.', no: 'الاسم غير موجود؟ اضغط Browse وابحث عن ملف اسمه Mechanical-Default_Metric. وإن لم تجده أرسل لي صورة للنافذة.', term: ['Mechanical', 'ميكانيكي', 'werktuigbouwkundig'] },
    { s: () => homeS(3), t: [480, 364, 90, 30], do: 'اضغط OK', w: 'اترك باقي الخيارات كما هي.', see: 'تفتح شاشة العمل. ستبدو مزدحمة، لكننا نحتاج منها إلى أربعة أماكن فقط.', term: ['OK', 'موافق', 'OK'] },
    { s: () => W({ open: 0 }), t: AT.ribbon, do: 'المكان الأول: شريط الأدوات', w: 'هنا أزرار الرسم. تتغير الأزرار حسب الاسم الذي تختاره فوقها. اضغط عليه هنا لتتعرف عليه.', see: 'في ريفيت: انظر إليه فقط ولا تضغط شيئاً.', term: ['Ribbon', 'شريط الأدوات', 'lint'] },
    { s: () => W({ open: 0 }), t: AT.brow, do: 'المكان الثاني: قائمة الرسومات', w: 'هذه القائمة فيها كل مخططات مشروعك. مثل فهرس الكتاب.', see: 'في ريفيت: ابحث بعينك عن نافذة عنوانها Project Browser.', no: 'غير موجودة؟ اضغط View في الأعلى، ثم User Interface، وضع علامة أمام Project Browser.', term: ['Project Browser', 'متصفح المشروع', 'projectbrowser'] },
    { s: () => W({ open: 0 }), t: AT.draw, do: 'المكان الثالث: لوحة الرسم', w: 'المساحة البيضاء الكبيرة هي ورقتك. كل الرسم يحدث هنا.', see: 'في ريفيت: ترى أربع علامات صغيرة حول الورقة. ارسم دائماً بينها.', term: ['Drawing area', 'مساحة الرسم', 'tekengebied'] },
    { s: () => W({ open: 0 }), t: [42, 424, 146, 15], do: 'افتح مخطط الطابق', w: 'في قائمة الرسومات انقر **نقرتين** على `1 - Mech`. إنه منظر من الأعلى، كأنك تنظر إلى الطابق من السقف.', see: 'يصبح الاسم بخط غامق، ومعناه أنه المخطط المفتوح الآن.', no: 'إن لم يظهر الاسم فاضغط علامة + بجانب Mechanical ثم HVAC ثم Floor Plans.', term: ['Floor Plan', 'مسقط، منظر من الأعلى', 'plattegrond'] },
    { s: () => W({}), i: 1, do: 'تدرّب على التحريك بالفأرة', w: 'في ريفيت فقط:\n• أدر عجلة الفأرة: تقريب وإبعاد\n• اضغط العجلة واسحب: تحريك الورقة\n• ضاع الرسم؟ اكتب **ZF** على لوحة المفاتيح فيعود', see: 'جرّب ذلك دقيقتين قبل أن تتابع. ستستخدمه في كل لحظة.', term: ['Zoom', 'تقريب', 'zoomen'] },
    { s: () => W({}), t: AT.sys, do: 'اضغط Systems', w: 'هذا قسمك أنت: التهوية والأنابيب والرشاشات كلها فيه.', see: 'تتغير الأزرار تحته، ويظهر زر اسمه Duct.', term: ['Systems', 'الأنظمة الميكانيكية', 'installaties'] },
    { s: () => W({ tab: 'Systems' }), t: AT.duct, do: 'اضغط Duct', w: 'الـ Duct هو الدكت، أي مجرى الهواء. بهذا الزر نرسمه.', see: 'يصبح الشريط أخضر فاتحاً: ريفيت ينتظرك الآن لترسم.', term: ['Duct', 'دكت، مجرى هواء', 'luchtkanaal'] },
    { s: () => W({ tab: 'Systems', tool: 1 }), t: [350, 240, 60, 60], do: 'انقر نقطة البداية', w: 'انقر **مرة واحدة** في لوحة الرسم، ثم اترك زر الفأرة. لا تسحب.', see: 'يتبع الدكت مؤشر الفأرة عندما تحركها.', term: ['Start point', 'نقطة البداية', 'beginpunt'] },
    { s: () => W({ tab: 'Systems', tool: 1, n: 1 }), t: [610, 240, 60, 60], do: 'انقر نقطة ثانية إلى اليمين', w: 'حرّك الفأرة إلى اليمين وانقر مرة واحدة.', see: 'ظهرت أول قطعة دكت رسمتها بنفسك!', no: 'ظهرت رسالة أن العنصر غير مرئي؟ الدكت مرسوم فعلاً لكنه أعلى من مجال الرؤية. أكمل وستراه في المنظر ثلاثي الأبعاد.', term: ['Duct segment', 'قطعة دكت', 'kanaaldeel'] },
    { s: () => W({ tab: 'Systems', tool: 1, n: 2 }), t: [610, 410, 60, 60], do: 'انقر نقطة ثالثة إلى الأسفل', w: 'حرّك الفأرة إلى الأسفل وانقر. سيضيف ريفيت الكوع في الزاوية وحده.', see: 'شكل حرف L مع كوع في الزاوية.', no: 'رسالة خطأ؟ اجعل المسافة بين النقاط أطول وحاول ثانية.', term: ['Elbow', 'كوع', 'bocht'] },
    { s: () => W({ tab: 'Systems', tool: 1, n: 3 }), k: 'Esc', do: 'أنهِ الرسم بمفتاح Esc', w: 'ريفيت ما زال ينتظر نقطة أخرى. اضغط **Esc** مرتين لتخرج من الأمر.', see: 'يختفي اللون الأخضر. تذكّر: كلما علقت في شيء، اضغط Esc مرتين.', term: ['Esc', 'خروج من الأمر', 'escape'] },
    { s: () => W({ tab: 'Systems', n: 3 }), t: AT.d3, do: 'شاهده بالأبعاد الثلاثة', w: 'اضغط أيقونة **البيت الصغير** في أعلى الشاشة.', see: 'ترى الدكت مجسّماً. رسمته مرة واحدة من الأعلى، وريفيت بنى الشكل كاملاً.', term: ['3D View', 'منظر ثلاثي الأبعاد', '3D-aanzicht'] },
    { s: () => W({ tab: 'Systems', n: 3, v3: 1 }), i: 1, do: 'دُر حول الدكت', w: 'في ريفيت: اضغط مع الاستمرار على مفتاح **Shift** وعلى **عجلة الفأرة** معاً، وحرّك الفأرة.', see: 'يدور الدكت أمامك من كل الجهات.', term: ['Orbit', 'دوران', 'draaien'] },
    { s: () => W({ tab: 'Systems', n: 3, v3: 1 }), t: AT.save, do: 'احفظ عملك', w: 'اضغط أيقونة الحفظ في الأعلى، أو Ctrl مع S.', see: 'تفتح نافذة الحفظ لأنها المرة الأولى.', term: ['Save', 'حفظ', 'opslaan'] },
    { s: () => W({ tab: 'Systems', n: 3, v3: 1, dlg: 1 }), t: [560, 350, 96, 32], do: 'اكتب الاسم واضغط Save', w: 'اكتب الاسم **Eerste-kanaal** ومعناه بالهولندية "أول دكت"، ثم اضغط Save.', see: 'يظهر الاسم الجديد في أعلى الشاشة. انتهيت!', term: ['File name', 'اسم الملف', 'bestandsnaam'] }
  ];
  const all = { tab: 'Systems', n: 3 };
  const TEST = [
    { q: 'أين تضغط لترسم دكتاً؟', s: () => W(all), t: AT.duct }, { q: 'أين تجد قائمة كل مخططات المشروع؟', s: () => W(all), t: AT.brow }, { q: 'تريد أن ترى الدكت مجسّماً. أين تضغط؟', s: () => W(all), t: AT.d3 },
    { q: 'أزرار التهوية غير ظاهرة. أي كلمة تضغط في الأعلى؟', s: () => W({ n: 3 }), t: AT.sys }, { q: 'أين تضغط لتحفظ عملك؟', s: () => W(all), t: AT.save }
  ];

  window.Start = { count: STEPS.length, run(box, st, save, rich) {
    let miss = 0, ok = false, ti = -1, score = 0; const small = () => innerWidth < 700;
    const L = window.LESSON0 = { go: n => { st.i0 = n; ti = -1; ok = false; miss = 0; save(); draw(); } };
    /* on a phone, show only the part of the window around the target */
    const view = t => { if (!small() || !t) return '0 0 960 600'; const w = 430, h = 330, cx = t[0] + t[2] / 2, cy = t[1] + t[3] / 2; if (t[2] > w) return '0 0 960 600'; return `${Math.max(0, Math.min(960 - w, cx - w / 2))} ${Math.max(0, Math.min(600 - h, cy - h / 2))} ${w} ${h}`; };
    const sim = (s, t, hint, vb) => `<svg id="sim" viewBox="${vb || view(t)}" class="sim" role="img" aria-label="رسم لشاشة ريفيت" direction="ltr">${s()}${t && hint ? `<rect class="hint" x="${t[0] - 3}" y="${t[1] - 3}" width="${t[2] + 6}" height="${t[3] + 6}" rx="5"/>` : ''}</svg>`;
    const hit = (e, t) => { const g = document.getElementById('sim'), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(g.getScreenCTM().inverse()); return p.x >= t[0] - 4 && p.x <= t[0] + t[2] + 4 && p.y >= t[1] - 4 && p.y <= t[1] + t[3] + 4; };
    const P = (s, c = '') => `<p class="${c}">${rich(s)}</p>`;
    const draw = () => {
      const i = st.i0 || 0; if (ti >= 0) return test(); if (i >= STEPS.length) return done();
      const x = STEPS[i], self = x.i;
      box.innerHTML = `<div class="g0"><div class="gp"><span>الخطوة ${i + 1} من ${STEPS.length}</span><div class="bar"><i style="width:${100 * i / STEPS.length}%"></i></div></div>
        <h1>${x.do}</h1>${P(x.w, 'wt')}
        ${sim(ok ? (STEPS[i + 1]?.s || (() => W({ ...all, v3: 1, saved: 1 }))) : x.s, x.t, !ok, x.t && x.t[2] === 60 ? '200 140 620 430' : 0)}${x.k && !ok ? `<p><button type="button" class="key" data-a="key">${x.k}</button></p>` : ''}
        <div class="fb" role="status">${self ? '' : ok ? '' : `<p class="now"><b>1. جرّب هنا:</b> ${x.k ? 'اضغط زر Esc أسفل الصورة' : 'اضغط على المكان المحاط بالبرتقالي في الصورة'}</p>`}</div>
        ${ok || self ? `<div class="real"><p class="now"><b>${self ? 'افعلها في ريفيت' : '✓ أحسنت. 2. الآن افعلها في ريفيت'}</b></p>${P('**ماذا سترى؟** ' + x.see)}<div class="acts"><button type="button" class="bt" data-a="next">${i + 1 === STEPS.length ? 'فعلتها، أنهِ الدرس' : 'فعلتها، التالي'}</button>${x.no ? '<button type="button" class="bt line" data-a="help">لم تنجح معي</button>' : ''}</div><div id="hp" hidden>${x.no ? P(x.no) : ''}${P('ما زالت لا تعمل؟ اضغط Win + Shift + S لتصوير الشاشة، وأرسل لي الصورة في المحادثة مع رقم الخطوة.')}</div></div>` : ''}
        <p class="term"><bdi lang="en" dir="ltr">${E(x.term[0])}</bdi> <span>${x.term[1]}</span> <bdi lang="nl" dir="ltr">${E(x.term[2])}</bdi></p>
        ${i ? '<p><button type="button" class="lk" data-a="back">الخطوة السابقة</button></p>' : ''}</div>`;
    };
    const done = () => { box.innerHTML = `<div class="g0"><h1>رسمت أول دكت في ريفيت</h1>${P('تعرف الآن كيف تفتح مشروعاً، وأين الأدوات، وكيف ترسم دكتاً وتراه مجسّماً وتحفظه.')}${sim(() => W({ ...all, v3: 1, saved: 1 }), null)}<h2>اختبار قصير بدون مساعدة</h2>${P('خمسة أسئلة. اضغط على المكان الصحيح في الصورة.')}<div class="acts"><button type="button" class="bt" data-a="test">ابدأ الاختبار</button><button type="button" class="bt line" data-a="again">أعد الدرس من البداية</button></div></div>`; };
    const test = () => {
      if (ti >= TEST.length) { const p = score >= 4; if (p) { st.done.l0 = 1; save(); } box.innerHTML = `<div class="g0"><h1>${score} من ${TEST.length}</h1>${P(p ? 'ممتاز، أنت جاهز. **قبل الدرس التالي:** أغلق ريفيت، وافتحه، وارسم دكتاً جديداً دون النظر إلى الخطوات.' : 'لا مشكلة، هذا أول يوم. أعد الدرس مرة واحدة وستجده أسهل بكثير.')}<div class="acts"><button type="button" class="bt" data-a="${p ? 'home' : 'again'}">${p ? 'العودة إلى الدروس' : 'أعد الدرس'}</button><button type="button" class="bt line" data-a="test">أعد الاختبار</button></div></div>`; return; }
      const x = TEST[ti]; box.innerHTML = `<div class="g0"><div class="gp"><span>السؤال ${ti + 1} من ${TEST.length}</span></div><h1>${x.q}</h1>${sim(x.s, x.t, ok, '0 0 960 600')}<div class="fb" role="status">${ok ? `<p class="now"><b>${miss ? 'هذا هو المكان الصحيح.' : 'صحيح!'}</b></p><button type="button" class="bt" data-a="tnext">التالي</button>` : '<p class="now">اضغط على المكان الصحيح في الصورة</p>'}</div></div>`;
    };
    box.onclick = e => {
      const a = e.target.closest('[data-a]')?.dataset.a, i = st.i0 || 0;
      if (a === 'next') { L.go(i + 1); scrollTo(0, 0); } else if (a === 'back') L.go(i - 1); else if (a === 'again') { L.go(0); scrollTo(0, 0); } else if (a === 'home') location.hash = '#/';
      else if (a === 'help') box.querySelector('#hp').hidden = false; else if (a === 'key') { ok = true; draw(); }
      else if (a === 'test') { ti = 0; score = 0; ok = false; miss = 0; test(); scrollTo(0, 0); } else if (a === 'tnext') { ti++; ok = false; miss = 0; test(); scrollTo(0, 0); }
      else if (e.target.closest('#sim') && !ok) {
        const x = ti >= 0 ? TEST[ti] : STEPS[i]; if (!x?.t) return;
        if (hit(e, x.t)) { ok = true; if (ti >= 0) { if (!miss) score++; test(); } else draw(); }
        else { miss++; if (ti >= 0 && miss > 1) { ok = true; return test(); } box.querySelector('.fb').innerHTML = `<p class="now bad"><b>ليس هنا.</b> ${ti >= 0 ? 'حاول مرة أخرى.' : 'اضغط داخل الإطار البرتقالي.'}</p>`; }
      }
    };
    draw();
  } };
})();
