(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], app = $('#app'), KEY = 'giwan-revit-2';
  let S = { chk: {}, quiz: {}, note: {} };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* storage closed */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* storage closed */ } };
  const mark = s => s.replace(/`([^`]+)`/g, '<bdi class="cm" dir="ltr" lang="en">$1</bdi>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), rich = s => mark(esc(s));
  const url = p => (window.INLINE && INLINE[p]) || p;
  const ICO = { t: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 3h13l6 6v20H7z"/><path d="M20 3v6h6M11 15h11M11 20h11M11 25h7"/></svg>', p: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 5h26v18H3zM11 29h10M16 23v6"/><path d="M12 9l9 5-4 1-2 4z"/></svg>' };
  const steps = L => L.parts.flatMap(p => p[2]), nDone = id => steps(COURSE[id]).filter((_, i) => S.chk[`${id}.s${i}`]).length;
  const duo = id => { const L = COURSE[id], n = nDone(id), a = steps(L).length; return `<div class="duo"><a class="ic" href="${url(L.pdf)}" data-pdf="${L.pdf}" target="_blank">${ICO.t}<b>الفكرة النظرية</b><span>ملف PDF. اقرأه أولاً</span></a><a class="ic" href="#/${id}">${ICO.p}<b>التدريب العملي</b><span>${n ? `أنجزت ${n} من ${a} خطوة` : `${a} خطوة مرتبة مع الصور`}</span></a></div>`; };

  const card = l => { const L = COURSE[l]; return `<li class="rdy"><h3>${L.no} ${L.t}${S.quiz[l] >= 4 ? ' <em>✓ مكتمل</em>' : ''}</h3><p><b>المطلوب منك:</b> ${L.task}</p>${duo(l)}</li>`; };
  const home = () => `<h1>دورة ريفيت لمهندس التركيبات في هولندا</h1><p class="big">من الصفر حتى ملف أعمال بمشروعين: منزل هولندي، ثم مبنى مكاتب.</p>
    <section class="how"><h2>كيف تدرس كل درس؟</h2><ol><li>اقرأ <b>المطلوب منك</b>.</li><li>افتح <b>الفكرة النظرية</b> وافهم السبب.</li><li>افتح <b>التدريب العملي</b> وطبّق الخطوات في ريفيت بالترتيب.</li><li>افحص عملك، ثم أجب عن الاختبار.</li></ol></section>
    <section class="unit"><h2>ابدأ هنا: الدرس النموذجي</h2><ol class="ll">${Object.keys(COURSE).map(card).join('')}</ol></section>
    <section><h2>خطة الدورة كاملة</h2></section>
    ${UNITS.map((u, i) => `<section class="unit"><h2><b>${i + 1}</b>${u[0]}</h2><p class="dim">النتيجة: ${u[1]}</p><ol class="ll">${u[2].map((l, j) => { const L = COURSE[l]; return L ? `<li><a href="#/${l}">${L.no} ${L.t}</a><em>جاهز</em></li>` : `<li><span>${i + 1}.${j + 1} ${l}</span><em>قيد الإعداد</em></li>`; }).join('')}</ol></section>`).join('')}`;

  const file = f => { const x = FILES.find(y => y[0] === f); return `<a class="dl" href="${url('files/' + f)}" download="${f}"><b dir="ltr">${f}</b><span>${x[2]}</span><em>تنزيل</em></a>`; };
  const list = L => { let n = 0; return L.parts.map(p => `<h3 class="part"><b>${p[0]}</b>${p[1]}</h3><ol class="steps" start="${n + 1}">${p[2].map(s => { const i = n++; return `<li id="s${i + 1}"><label><input type="checkbox" data-k="${L.id}.s${i}" ${S.chk[`${L.id}.s${i}`] ? 'checked' : ''}><b class="no">${i + 1}</b><strong>${s[0]}</strong></label><div class="sb"><p>${rich(s[1])}</p>${s[4] ? s[4]() : ''}<p class="see"><b>ماذا سترى؟</b> ${rich(s[2])}</p>${s[3] ? `<p class="tip"><b>انتبه:</b> ${rich(s[3])}</p>` : ''}</div></li>`; }).join('')}</ol>`).join(''); };
  const srcs = (L, only) => `<ul class="src">${L.src.filter((_, i) => !only || only.includes(i)).map(s => `<li dir="ltr"><a href="${s[1]}" target="_blank" rel="noopener">${s[0]}</a></li>`).join('')}</ul><p class="lic">الصور المأخوذة من مساعدة Autodesk Revit 2020 مقصوصة، وأضيفت إليها علامات، وهي بترخيص <a href="https://creativecommons.org/licenses/by-nc-sa/3.0/" target="_blank" rel="noopener">CC BY-NC-SA 3.0</a>: للاستخدام غير التجاري مع ذكر المصدر. هذه الدورة ليست من Autodesk.</p>`;

  const practice = (id, pr) => { const L = COURSE[id]; L.id = id; return `<nav class="crumb"><a href="#/">كل الدروس</a></nav><p class="kick">الدرس ${L.no}، التدريب العملي</p><h1>${L.t}</h1><p class="sub" dir="ltr"><span lang="en">${L.en}</span> · <span lang="nl">${L.nl}</span></p>
    <section class="goal"><h2>المطلوب منك</h2><div class="gr"><div><p class="big">${L.task}</p><p class="dim">الوقت: ${L.time}</p>${pr ? '' : `<p>هل قرأت الفكرة النظرية؟ <a href="${url(L.pdf)}" data-pdf="${L.pdf}" target="_blank">افتح ملف PDF</a></p><p><a href="${url(L.ppdf)}" data-pdf="${L.ppdf}" target="_blank">اطبع هذه الخطوات (PDF)</a></p>`}</div>${L.result()}</div></section>
    <section><h2>ملفات التمرين</h2>${L.files.map(file).join('')}</section>
    <section><h2>الخطوات بالترتيب</h2><ol class="toc">${L.parts.map((p, i) => { const a = L.parts.slice(0, i).reduce((t, q) => t + q[2].length, 0); return `<li><a href="#s${a + 1}" data-to="s${a + 1}"><b>${p[0]}</b> ${p[1]}</a> <span class="dim">الخطوات ${a + 1} إلى ${a + p[2].length}</span></li>`; }).join('')}</ol>${list(L)}</section>
    <section><h2>كيف أتأكد أن عملي صحيح؟</h2>${L.check.map((c, i) => `<label class="ck"><input type="checkbox" data-k="${id}.c${i}" ${S.chk[`${id}.c${i}`] ? 'checked' : ''}><span>${rich(c)}</span></label>`).join('')}</section>
    <section class="goal"><h2>الآن وحدك</h2><p><b>${L.solo[0]}</b> ${rich(L.solo[1])}</p></section>
    ${pr ? '' : `<section><h2>اختبار الدرس</h2><div id="qz"></div></section><section><h2>ملاحظاتي</h2><textarea id="note" rows="4" dir="auto" aria-label="ملاحظاتي">${esc(S.note[id] || '')}</textarea></section>`}
    <section><h2>المصادر</h2>${srcs(L)}</section>`; };
  const theory = id => { const L = COURSE[id]; return `<div class="th"><p class="kick">الدرس ${L.no}، الفكرة النظرية</p><h1>${L.t}</h1><p class="sub" dir="ltr"><span lang="en">${L.en}</span> · <span lang="nl">${L.nl}</span></p><div class="goal"><b>المطلوب منك في هذا الدرس:</b> ${L.task}</div>${mark(L.theory())}<h2>المصادر</h2>${srcs(L, L.tsrc)}</div>`; };

  /* quiz: the first option in the data is the right one; shown shuffled */
  const quiz = id => {
    const Q = COURSE[id].quiz, box = $('#qz'), ans = {}, ord = Q.map(q => q[1].map((_, i) => i).sort(() => Math.random() - .5));
    box.innerHTML = Q.map((q, i) => `<fieldset data-q="${i}"><legend>${i + 1}. ${rich(q[0])}</legend>${ord[i].map(o => `<button type="button" data-o="${o}"><bdi>${esc(q[1][o])}</bdi></button>`).join('')}<div class="ex" role="status"></div></fieldset>`).join('') + '<div class="res" role="status"></div>';
    box.onclick = e => {
      if (e.target.closest('.again')) return quiz(id);
      const b = e.target.closest('button[data-o]'); if (!b) return; const f = b.closest('fieldset'), i = +f.dataset.q, ok = b.dataset.o === '0'; if (i in ans) return; ans[i] = ok;
      $$('button', f).forEach(x => { x.disabled = true; if (x.dataset.o === '0') x.className = 'ok'; }); if (!ok) b.className = 'no'; $('.ex', f).innerHTML = `<p><b>${ok ? 'صحيح.' : 'ليس صحيحاً.'}</b> ${rich(Q[i][2])}</p>`;
      if (Object.keys(ans).length === Q.length) { const n = Object.values(ans).filter(Boolean).length; S.quiz[id] = Math.max(S.quiz[id] || 0, n); save(); $('.res', box).innerHTML = `<p class="big"><b>${n} من ${Q.length}</b> ${n >= 4 ? 'نجحت.' : 'راجع الفكرة النظرية ثم أعد الاختبار.'}</p><button type="button" class="again">أعد الاختبار</button>`; }
    };
  };

  const ROOMS = [['غرفة معيشة أو نوم (تغذية)', a => Math.max(7, .7 * a)], ['مطبخ (سحب)', () => 21], ['حمام (سحب)', () => 14], ['مرحاض (سحب)', () => 7]], DIA = [80, 100, 125, 150, 160, 180, 200, 250, 315, 400];
  const num = s => parseFloat(String(s).replace(',', '.')), f1 = (v, d = 1) => v.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const tools = () => `<h1>الأدوات</h1><section><h2>كمية الهواء وسرعته في الدكت</h2><div class="calc"><label>الغرفة <select id="c-r">${ROOMS.map((r, i) => `<option value="${i}">${r[0]}</option>`).join('')}</select></label><label>المساحة، م² <input id="c-a" inputmode="decimal" value="17,8"></label><label>أو كمية الهواء، <bdi>m³/h</bdi> <input id="c-q" inputmode="decimal" placeholder="75"></label></div><div id="c-o" role="status"></div><p class="dim">القيم الدنيا للمنازل الجديدة حسب Bbl، للتعلم والتقدير الأولي. الحساب الرسمي وفق NEN 1087.</p></section>
    <section><h2>الاختصارات والمصطلحات</h2><input id="find" type="search" dir="auto" placeholder="ابحث: DT، كوع، bocht" aria-label="ابحث في الأدوات"><div id="hits"></div></section>`;
  const calc = () => {
    const q0 = num($('#c-q').value), a = num($('#c-a').value), q = q0 > 0 ? q0 : a > 0 ? ROOMS[+$('#c-r').value][1](a) * 3.6 : 0;
    $('#c-o').innerHTML = !q ? '<p class="dim">اكتب المساحة أو كمية الهواء.</p>' : `<p class="big"><b><bdi dir="ltr">${f1(q, 0)} m³/h</bdi></b> = <bdi dir="ltr">${f1(q / 3.6)} dm³/s</bdi></p><table class="tb"><tr><th>الدكت</th><th>السرعة</th><th>قرب غرف النوم</th></tr>${DIA.map(d => [d, q / 3600 / (Math.PI * d * d / 4e6)]).filter(x => x[1] > .3 && x[1] < 8).map(([d, v]) => `<tr><td><bdi dir="ltr">Ø${d}</bdi></td><td><bdi dir="ltr">${f1(v)} m/s</bdi></td><td>${v <= 3 ? 'مناسب' : 'سريع، قد يُسمع صوته'}</td></tr>`).join('')}</table>`;
  };
  const find = () => { const q = $('#find').value.trim().toLowerCase(), m = r => !q || r.join(' ').toLowerCase().includes(q), k = KEYS.filter(m), t = TERMS.filter(m), tb = (h, r) => `<div class="wrap"><table class="tb"><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>${r.map(x => `<tr>${x.map(c => `<td><bdi>${c}</bdi></td>`).join('')}</tr>`).join('')}</table></div>`;
    $('#hits').innerHTML = (k.length ? '<h3>الاختصارات</h3>' + tb(['اكتب', 'الأمر', 'المعنى'], k) : '') + (t.length ? '<h3>المصطلحات</h3>' + tb(['English', 'العربية', 'Nederlands'], t) : '') || '<p class="dim">لا نتائج.</p>'; };

  const go = () => {
    const r = location.hash.replace(/^#\/?/, '') || 'home', [id, m] = r.split('/'), L = COURSE[id];
    document.body.classList.toggle('print', !!m);
    app.innerHTML = L ? (m === 'theory' ? theory(id) : practice(id, m === 'print')) : r === 'tools' ? tools() : r === 'files' ? `<h1>البيت التدريبي</h1><p>منزل هولندي متلاصق (rijtjeswoning) رُسم لهذه الدورة. عرضه 5,7 م وعمقه 9,7 م، بطابقين وعلّية. كل الملفات بالمليمتر ولها نقطة الصفر نفسها.</p>${FILES.map(f => file(f[0])).join('')}` : home();
    if (L && !m) quiz(id); if (r === 'tools') { calc(); find(); }
    $$('header nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.p === (L ? 'home' : r))); document.title = (L ? L.t + ' – ' : '') + 'Giwan Revit'; scrollTo(0, 0);
  };
  document.addEventListener('click', e => {
    const j = e.target.closest('[data-to]'); if (j) { e.preventDefault(); return document.getElementById(j.dataset.to).scrollIntoView({ behavior: 'smooth' }); }
    const p = e.target.closest('[data-pdf]'); if (p && window.INLINE) { e.preventDefault(); const b = Uint8Array.from(atob(INLINE[p.dataset.pdf].split(',')[1]), c => c.charCodeAt(0)); open(URL.createObjectURL(new Blob([b], { type: 'application/pdf' })), '_blank'); }   // browsers refuse to open data: links
  });
  document.addEventListener('change', e => { const k = e.target.dataset.k; if (k) { S.chk[k] = e.target.checked ? 1 : 0; save(); } });
  document.addEventListener('input', e => { const i = e.target.id; if (i === 'note') { S.note[location.hash.slice(2)] = e.target.value; save(); } else if (i === 'find') find(); else if (/^c-/.test(i)) calc(); });
  addEventListener('hashchange', go); go();
  if ('serviceWorker' in navigator && !window.INLINE && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
