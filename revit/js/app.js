(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], app = $('#app'), KEY = 'giwan-revit-1';
  let S = { ar: 1, nl: 1, done: {}, chk: {}, quiz: {}, note: {}, last: '' };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* storage closed */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* storage closed */ } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rich = s => esc(s).replace(/`([^`]+)`/g, '<bdi class="cm" dir="ltr" lang="en">$1</bdi>').replace(/\*\*([^*]+)\*\*/g, '<b dir="auto">$1</b>').replace(/(\d[\d,]*(?:–\d+)?\s(?:dm³\/s|m³\/h|m\/s|L\/s))/g, '<bdi dir="ltr">$1</bdi>').replace(/\n/g, '<br>');
  const ar = (s, c = '') => `<p class="ar ${c}" lang="ar" dir="rtl">${rich(s)}</p>`, nl = (s, c = '') => `<p class="nl ${c}" lang="nl"><i>NL</i> <span dir="auto">${esc(s)}</span></p>`;
  const h2 = (en, a, n) => `<h2>${en}<span class="ar" lang="ar" dir="rtl">${a}</span><span class="nl" lang="nl">${n}</span></h2>`;
  const url = f => (window.INLINE && INLINE[f]) || 'files/' + f;
  const IDS = Object.keys(LESSONS), pct = id => { const c = Object.keys(S.chk).filter(k => k.startsWith(id + '.s') && S.chk[k]).length; return Math.round(100 * c / LESSONS[id].steps.length); };
  const file = f => { const x = FILES.find(y => y[0] === f); return `<a class="dl" href="${url(f)}" download="${f}"><b>${f}</b><span>${x[1]}</span><span class="ar" lang="ar" dir="rtl">${x[2]}</span><em>Download</em></a>`; };
  const check = (k, body, c = '') => `<label class="ck ${c}"><input type="checkbox" data-k="${k}" ${S.chk[k] ? 'checked' : ''}><span>${body}</span></label>`;

  const home = () => {
    const i = S.i0 || 0, d = S.done.l0;
    return `<div class="hm" lang="ar" dir="rtl"><h1>تعلّم ريفيت من الصفر</h1><p class="wt">لا تحتاج إلى أي معرفة سابقة. تتعلم ضغطة واحدة في كل مرة.</p>
      <ol class="how"><li><b>1</b><div><strong>انظر</strong>صورة لشاشة ريفيت تريك أين تضغط.</div></li><li><b>2</b><div><strong>جرّب هنا</strong>اضغط على المكان نفسه داخل التطبيق.</div></li><li><b>3</b><div><strong>افعلها في ريفيت</strong>كرّر الضغطة نفسها في البرنامج على حاسوبك.</div></li></ol>
      <section class="one"><h2>الدرس 1: ارسم أول دكت لك</h2><p>من فتح البرنامج إلى دكت مجسّم محفوظ على حاسوبك. ${Start.count} خطوة صغيرة، نحو 20 إلى 30 دقيقة.</p><p class="dim">افتح التطبيق على الهاتف وريفيت أمامك على الحاسوب، أو ضع النافذتين جنباً إلى جنب.</p><a class="bt" href="#/start">${d ? 'راجع الدرس' : i ? `أكمل من الخطوة ${Math.min(i + 1, Start.count)}` : 'ابدأ الآن'}</a>${d ? '<p class="now"><b>✓ أنهيت هذا الدرس</b></p>' : ''}</section>
      <section><h2>ماذا بعد ذلك؟</h2><p>الدروس التالية تُكتب بالطريقة نفسها، وبهذا الترتيب:</p><ol class="nx">${['تجهيز المشروع: الوحدات والطوابق', 'وضع مخطط البيت تحت رسمك', 'تهوية البيت كاملة', 'التدفئة والمضخة الحرارية', 'المياه والصرف الصحي', 'لوحات البيت وتسليمه: أول مشروع لك', 'مبنى مكاتب: تكييف وسباكة ورشاشات', 'العمل في شركة هولندية والمقابلة'].map(x => `<li>${x}</li>`).join('')}</ol></section>
      <details class="old"><summary>مرجع مفصّل (للمراجعة لاحقاً، ليس للبداية)</summary><ul>${IDS.map(k => `<li><a href="#/${k}">${LESSONS[k].t[1]}</a></li>`).join('')}</ul></details></div>`;
  };

  const lesson = id => {
    const L = LESSONS[id], i = IDS.indexOf(id), nx = IDS[i + 1]; S.last = id; save();
    return `<nav class="crumb"><a href="#/">All lessons</a> / Reference ${i + 1}</nav><h1>${L.t[0]}</h1><p class="ar h1a" lang="ar" dir="rtl">${L.t[1]}</p>${nl(L.t[2])}<p class="dim">About ${L.min} minutes, with Revit open</p><div class="bar" aria-hidden="true"><i style="width:${pct(id)}%"></i></div>
      <section class="goal">${h2('Goal', 'هدف الدرس', 'Doel')}${ar(L.goal)}<h3>Where this leads <span class="ar" lang="ar" dir="rtl">لماذا يهم في النهاية</span></h3>${ar(L.end)}<h3>On the job in the Netherlands <span class="ar" lang="ar" dir="rtl">في العمل</span></h3>${ar(L.job)}</section>
      <section>${h2('You need', 'ما تحتاجه', 'Benodigdheden')}<ul class="need">${L.need.map(x => `<li lang="ar" dir="rtl">${rich(x)}</li>`).join('')}</ul>${L.files ? `<div class="dls">${L.files.map(file).join('')}</div>` : ''}</section>
      <section>${h2('Steps', 'الخطوات', 'Stappen')}<p class="dim">Tick each step when it works on your screen.</p><ol class="steps">${L.steps.map((s, j) => `<li>${check(`${id}.s${j}`, `<b class="no">${j + 1}</b>${esc(s.en)}`, 'sh')}<div class="sb">${ar(s.ar)}${s.rb ? ribbon(s.rb) : ''}${s.fig ? FIG[s.fig]() : ''}${s.tip ? `<div class="tip">${ar(s.tip)}</div>` : ''}${s.nl ? nl(s.nl) : ''}</div></li>`).join('')}</ol></section>
      <section class="eng">${h2('Think like the design engineer', 'فكّر كمهندس تصميم', 'Denk als ontwerper')}${ar(L.eng)}</section>
      <section>${h2('When it goes wrong', 'أخطاء شائعة وحلها', 'Problemen oplossen')}${L.err.map(errs).join('')}</section>
      <section>${h2('Practice task', 'تمرين عملي', 'Opdracht')}${ar(L.task.d)}<div class="tk">${L.task.c.map((x, j) => check(`${id}.t${j}`, `<span lang="ar" dir="rtl">${rich(x)}</span>`, 'rt')).join('')}</div></section>
      <section id="quiz">${h2('Test yourself', 'اختبر معلوماتك', 'Toets')}<div id="qz"></div></section>
      <section>${h2('My notes', 'ملاحظاتي', 'Notities')}<textarea id="note" dir="auto" rows="5" aria-label="My notes">${esc(S.note[id] || '')}</textarea></section>
      <p class="end">${nx ? `<a class="bt" href="#/${nx}">Next: ${LESSONS[nx].t[0]}</a>` : '<a class="bt" href="#/">Back to the route</a>'}</p>`;
  };
  const errs = e => `<details><summary lang="ar" dir="rtl">${rich(e[0])}</summary>${ar(e[1])}</details>`;

  /* quiz: options shuffled each time, first option in the data is the right one */
  const quiz = id => {
    const Q = LESSONS[id].quiz, box = $('#qz'), need = Math.ceil(Q.length * .8); let ans = {};
    const ord = Q.map(q => q[1].map((_, i) => i).sort(() => Math.random() - .5));
    box.innerHTML = `<p class="dim">Pass mark: ${need} of ${Q.length}${S.quiz[id] ? `. Your best: ${S.quiz[id]}` : ''}</p>` + Q.map((q, i) => `<fieldset data-q="${i}"><legend lang="ar" dir="rtl">${i + 1}. ${rich(q[0])}</legend>${ord[i].map(o => `<button type="button" data-o="${o}" lang="ar" dir="rtl">${rich(q[1][o])}</button>`).join('')}<div class="why" role="status"></div></fieldset>`).join('') + '<div class="res" role="status"></div>';
    box.onclick = e => {
      const b = e.target.closest('button[data-o]'); if (e.target.closest('.again')) return quiz(id); if (!b) return;
      const f = b.closest('fieldset'), i = +f.dataset.q, ok = b.dataset.o === '0'; if (i in ans) return; ans[i] = ok;
      $$('button', f).forEach(x => { x.disabled = true; if (x.dataset.o === '0') x.className = 'ok'; }); if (!ok) b.className = 'no';
      $('.why', f).innerHTML = ar((ok ? 'صحيح. ' : 'ليس صحيحاً. ') + Q[i][2]);
      if (Object.keys(ans).length === Q.length) {
        const n = Object.values(ans).filter(Boolean).length, p = n >= need; S.quiz[id] = Math.max(S.quiz[id] || 0, n); if (p) S.done[id] = 1; save();
        $('.res', box).innerHTML = `<b>${n} / ${Q.length}</b>${ar(p ? 'نجحت، والدرس مكتمل. تأكد أيضاً أنك أنهيت التمرين العملي، فهو أهم من الاختبار.' : `تحتاج إلى ${need} إجابات صحيحة. راجع شرح الأسئلة التي أخطأت فيها ثم أعد المحاولة.`)}<button type="button" class="again bt line">Try again</button>`;
      }
    };
  };

  const ROOMS = [['Living / bedroom, supply', 'معيشة أو نوم (تغذية)', a => Math.max(7, .7 * a)], ['Kitchen, extract', 'مطبخ (سحب)', () => 21], ['Bathroom, extract', 'حمام (سحب)', () => 14], ['Toilet, extract', 'مرحاض (سحب)', () => 7]], DIA = [80, 100, 125, 150, 160, 180, 200, 250, 315, 400];
  const num = s => parseFloat(String(s).replace(',', '.')), f1 = (v, d = 1) => v.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const tools = () => `<h1>Toolbox</h1><p class="ar h1a" lang="ar" dir="rtl">أدوات المهندس</p>
    <section>${h2('Air volume and duct velocity', 'كمية الهواء وسرعته في الدكت', 'Luchthoeveelheid en snelheid')}
      <div class="calc"><label>Room <select id="c-r">${ROOMS.map((r, i) => `<option value="${i}">${r[0]} – ${r[1]}</option>`).join('')}</select></label><label>Area, m² <input id="c-a" inputmode="decimal" value="17,8"></label><label>or air volume, m³/h <input id="c-q" inputmode="decimal" placeholder="75"></label></div><div id="c-o" role="status"></div>
      ${ar('القيم الدنيا للمنازل الجديدة حسب Bbl: ‏0,7 dm³/s لكل م² وبحد أدنى 7 لغرف السكن، والمطبخ 21، والحمام 14، والمرحاض 7. وللمنطقة السكنية كاملة 0,9 لكل م². للتعلم والتقدير الأولي، والحساب الرسمي وفق NEN 1087.', 'dim')}</section>
    <section>${h2('Shortcuts, vocabulary and problems', 'الاختصارات والمصطلحات والمشاكل', 'Sneltoetsen, woorden en problemen')}<input id="find" type="search" dir="auto" placeholder="Search: DT, كوع, bocht…" aria-label="Search the toolbox"><div id="hits"></div></section>`;
  const calc = () => {
    const q0 = num($('#c-q').value), a = num($('#c-a').value), q = q0 > 0 ? q0 : a > 0 ? ROOMS[+$('#c-r').value][2](a) * 3.6 : 0;
    $('#c-o').innerHTML = !q ? '<p class="dim">Enter an area or an air volume.</p>' : `<p class="big"><b>${f1(q, 0)} m³/h</b> = ${f1(q / 3.6)} dm³/s</p><table class="tb"><tr><th>Duct</th><th>Velocity</th><th>House, near bedrooms</th></tr>${DIA.map(d => [d, q / 3600 / (Math.PI * d * d / 4e6)]).filter(x => x[1] > .3 && x[1] < 8).map(([d, v]) => `<tr class="${v <= 3 ? 'good' : ''}"><td>Ø${d}</td><td>${f1(v)} m/s</td><td>${v <= 3 ? 'quiet enough' : 'too fast, noisy'}</td></tr>`).join('')}</table>`;
  };
  const find = () => {
    const q = $('#find').value.trim().toLowerCase(), m = r => !q || r.join(' ').toLowerCase().includes(q), k = KEYS.filter(m), t = TERMS.filter(m), e = IDS.flatMap(i => LESSONS[i].err).filter(m);
    $('#hits').innerHTML = (k.length ? `<h3>Shortcuts</h3><div class="wrap"><table class="tb">${k.map(x => `<tr><td><kbd>${x[0]}</kbd></td><td>${x[1]}</td><td lang="ar" dir="rtl">${x[2]}</td></tr>`).join('')}</table></div>` : '') + (t.length ? `<h3>Vocabulary</h3><div class="wrap"><table class="tb"><tr><th>English</th><th>العربية</th><th>Nederlands</th></tr>${t.map(x => `<tr><td>${x[0]}</td><td lang="ar" dir="rtl">${x[1]}</td><td lang="nl">${x[2]}</td></tr>`).join('')}</table></div>` : '') + (e.length ? `<h3>Problems</h3>${e.map(errs).join('')}` : '') || '<p class="dim">Nothing found. Try the English command name.</p>';
  };
  const files = () => `<h1>Practice house</h1><p class="ar h1a" lang="ar" dir="rtl">البيت التدريبي وملفاته</p>${ar('منزل هولندي متلاصق (rijtjeswoning) رُسم خصيصاً لهذه الدورة، فاستخدمه بحرية. عرضه 5,7 م وعمقه 9,7 م، بطابقين وعلّية. الملفات الأربعة لها نقطة الصفر نفسها، ووحدتها المليمتر. ملفات DXF تفتح أيضاً في AutoCAD.')}<div class="dls">${FILES.map(f => file(f[0])).join('')}</div><p><a href="#/l3">How to link them: lesson 3</a></p>
    <div class="three">${['00', '01', '02'].map(k => `<figure><svg viewBox="-150 -150 ${HOUSE.w + 300} ${HOUSE.d + 300}" class="fg plan" role="img" aria-label="Plan ${k}"><g class="pl">${HOUSE.plans[k]}</g></svg><figcaption>${{ '00': '00 begane grond', '01': '01 verdieping', '02': '02 zolder' }[k]}</figcaption></figure>`).join('')}</div>`;

  const paint = () => { document.body.classList.toggle('no-ar', !S.ar); document.body.classList.toggle('no-nl', !S.nl); $$('[data-lg]').forEach(b => b.setAttribute('aria-pressed', !!S[b.dataset.lg])); };
  const go = () => {
    const r = location.hash.replace(/^#\/?/, '') || 'home', L = LESSONS[r];
    app.innerHTML = L ? lesson(r) : r === 'tools' ? tools() : r === 'files' ? files() : r === 'start' ? '<div id="st" lang="ar" dir="rtl"></div>' : home();
    if (r === 'start') Start.run($('#st'), S, save, rich);
    if (L) quiz(r); if (r === 'tools') { calc(); find(); }
    $('.lg').hidden = !L; $$('header nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.p === (L || r === 'start' ? 'home' : r))); document.title = (L ? L.t[0] + ' – ' : '') + 'Giwan Revit'; scrollTo(0, 0); paint();
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-lg]'); if (b) { S[b.dataset.lg] = S[b.dataset.lg] ? 0 : 1; save(); paint(); } });
  document.addEventListener('change', e => { const k = e.target.dataset.k; if (k) { S.chk[k] = e.target.checked ? 1 : 0; save(); const b = $('.bar i'); if (b) b.style.width = pct(k.split('.')[0]) + '%'; } });
  document.addEventListener('input', e => { const i = e.target.id; if (i === 'note') { S.note[location.hash.slice(2)] = e.target.value; save(); } else if (i === 'find') find(); else if (/^c-/.test(i)) calc(); });
  addEventListener('hashchange', go); go();
  if ('serviceWorker' in navigator && !window.INLINE && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
