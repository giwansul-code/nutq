/* Shared drawing helpers and the list of units. The lessons are in u1.js, u2.js, ...: a theory sheet and a practice page each.
   Facts about Revit follow the Autodesk Revit 2020 help; pictures from it are used under CC BY-NC-SA 3.0. */
(() => {
  const src = p => (window.INLINE && INLINE[p]) || p;
  const cap = (t, own) => `<figcaption>${t} <small>${own ? 'رسم توضيحي' : 'صورة: © Autodesk, CC BY-NC-SA 3.0'}</small></figcaption>`;
  const ZOOM = { ui: [1337, 1125], 'rib-insert': [943, 116], 'rib-modify': [1038, 117] };
  /* a cut-out of one of Autodesk's Revit 2020 pictures, with the place to click marked */
  const shot = (f, [x, y, w, h], marks, t) => `<figure><svg class="shot" viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="${t.replace(/<[^>]+>/g, '')}" direction="ltr"><image href="${src(`img/${f}.png`)}" width="${ZOOM[f][0]}" height="${ZOOM[f][1]}"/>${marks.map(m => `<rect class="mk" x="${m[0]}" y="${m[1]}" width="${m[2]}" height="${m[3]}" rx="3" style="stroke-width:${w / 260}"/>`).join('')}</svg>${cap(t + (marks.length ? '<br>المكان المطلوب محاط بالأحمر.' : ''))}</figure>`;
  const pic = (f, t) => `<figure><img src="${src('img/' + f)}" alt="${t}">${cap(t)}</figure>`;
  const dlg = (title, body, t) => `<figure><div class="dlg" dir="ltr" lang="en"><div class="dt">${title}</div>${body}</div>${cap(t, 1)}</figure>`;
  const own = (box, body, t, cls = 'flow') => `<figure><svg class="${cls}" viewBox="${box}" role="img" aria-label="${t}" direction="ltr">${body}</svg>${cap(t, 1)}</figure>`;
  const words = r => `<table class="tb"><tr><th>English</th><th>العربية</th><th>Nederlands</th></tr>${r.map(r => `<tr><td dir="ltr" lang="en">${r[0]}</td><td>${r[1]}</td><td dir="ltr" lang="nl">${r[2]}</td></tr>`).join('')}</table>`;
  const table = (h, r) => `<table class="tb"><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>${r.map(x => `<tr>${x.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
  window.UNITS = [
    ['الأساسيات', 'تتحكم بالبرنامج بثقة', ['l11', 'l12', 'l13', 'l14']],
    ['تجهيز المشروع', 'ملف عمل صحيح تبني عليه', ['إنشاء المشروع والوحدات', 'l22', 'الطوابق والمناسيب', 'إعداد المناظر']],
    ['تهوية المنزل', 'شبكة تهوية كاملة ومحسوبة', ['الغرف وكمية الهواء', 'مخارج الهواء', 'جهاز WTW', 'رسم الدكت', 'المقاسات والفحص']],
    ['التدفئة', 'مضخة حرارية وتدفئة أرضية', ['فقد الحرارة', 'المضخة الحرارية', 'الأنابيب والعزل', 'التدفئة الأرضية']],
    ['المياه والصرف', 'شبكات صحية بميول صحيحة', ['الأجهزة الصحية', 'المياه الباردة والساخنة', 'الصرف والميول', 'مياه الأمطار']],
    ['المخططات والتسليم', 'المشروع الأول في ملف أعمالك', ['الأبعاد والملصقات', 'المقاطع', 'الجداول', 'اللوحات وPDF وIFC']],
    ['مبنى مكاتب', 'المشروع الثاني في ملف أعمالك', ['وحدة مناولة الهواء', 'الدكت المستطيل', 'التبريد', 'بكرات الحريق والرشاشات', 'كشف التعارضات']],
    ['سوق العمل في هولندا', 'جاهز للتقديم', ['العمل الجماعي وNLRS', 'Stabicad', 'ملف الأعمال', 'المقابلة']]
  ];

  const H = 'https://help.autodesk.com/cloudhelp/2020/ENU/', M = H + 'Revit-Model/files/GUID-', G = H + 'Revit-GetStarted/files/GUID-';
  window.COURSE = {};
  window.KIT = { cap, shot, pic, dlg, own, words, table, M, G, H };
})();
