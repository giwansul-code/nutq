/* البداية، فحص الميكروفون، والنهاية */
const root = document.getElementById('app');
let installer = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; const b = $('#inst'); if (b) b.hidden = false; });
Act.install = async () => { if (installer) { installer.prompt(); const r = await installer.userChoice.catch(() => null); if (r && r.outcome === 'accepted') { installer = null; const b = $('#inst'); if (b) b.hidden = true; toast('أُضيفت الأيقونة إلى الشاشة الرئيسية'); } } else Pan.open(`<div class="pan-h">${rb('close', 'x', 'إغلاق')}<h2>أيقونة على شاشة الهاتف</h2></div><div class="scroll pan-b"><ol class="how"><li><span>فتح الرابط في متصفح ${LTR('Chrome')}</span></li><li><span>لمس النقاط الثلاث في الأعلى</span></li><li><span>اختيار «الإضافة إلى الشاشة الرئيسية» أو ${LTR('Add to Home screen')}</span></li><li><span>لمس «تثبيت» أو «إضافة»</span></li></ol></div>`); };
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

const Home = {
  off: null,
  async open() {
    if (this.off) { this.off(); this.off = null; } Pan.base = null; const D = await Talk.load(), at = Talk.saved, d = S.talk && S.talk.cafe, E = Mic.env;
    root.innerHTML = `<div class="hero">${Emma.wide()}<div class="brand"><span>انطقها</span><small>نسخة تجربة</small></div></div>
<div class="scroll home"><h1>${esc(D.ar)}</h1><span class="en1" lang="en">${esc(D.en)}</span><div class="meta"><span class="pill" dir="ltr" lang="en">${D.lv.toUpperCase()}</span><span class="pill">${ic('chats-circle')}${D.t.length} أسئلة</span><span class="pill">${ic('clock')}نحو ربع ساعة</span></div>
${E.INAPP ? `<div style="margin-bottom:18px">${msg('bad', 'هذه الصفحة مفتوحة داخل تطبيق آخر', 'الميكروفون لا يعمل هنا. الزر الأصفر يفتحها في المتصفح.', 'microphone-slash')}${E.AND ? `<a class="bt yel wide" style="text-decoration:none" href="${esc(Mic.chromeLink())}">${ic('link')}<span>فتح في Chrome</span></a>` : bt('mhCopy', 'نسخ الرابط', 'copy', 'yel wide')}</div>` : ''}
<p>${esc(D.about)}</p><ul class="steps3"><li>${ic('microphone')}<span>تتكلّم إيما، ثم يأتي دورك بصوتك وبكلماتك.</span></li><li>${ic('puzzle-piece')}<span>الكلمة التي لفظها غير صحيح نقسّمها إلى مقاطع ونعيدها حتى تصحّ.</span></li><li>${ic('pencil-simple')}<span>الخطأ في القواعد له تلميح أولاً، ثم التصحيح وسببه بالعربية.</span></li></ul>
${at ? bt('hNew', 'البدء من جديد', 'arrow-counter-clockwise', 'line wide sm') + '<div style="height:12px"></div>' : ''}${bt('hMic', 'فحص الميكروفون', 'microphone', 'soft wide sm')}
<div class="load" id="ld" hidden><span></span><div class="tr"><i></i></div></div><div id="inst" style="margin-top:16px" ${standalone() || !(installer || E.AND) || E.INAPP ? 'hidden' : ''}>${bt('install', 'أيقونة على شاشة الهاتف', 'device-mobile', 'line wide sm')}</div>
<p class="dim" style="margin-top:20px">الصوت يُحلَّل داخل الهاتف ولا يُرسل إلى أي مكان. تحكيم اللفظ آلي وقد يخطئ أحياناً.</p><p class="dim"><a href="credits.html" style="color:var(--link)">المصادر والحقوق</a></p></div>
<div class="dock">${bt('hGo', at ? `متابعة من السؤال ${at + 1}` : d && d.done ? 'المحادثة من جديد' : 'بدء المحادثة', 'caret-left', (E.INAPP ? 'soft' : 'yel') + ' wide')}</div>`;
    Act.hGo = () => { if (S.mic) Talk.open(root); else MicCheck.open(() => Talk.open(root)); }; Act.hNew = () => { if (S.mic) Talk.open(root, true); else MicCheck.open(() => Talk.open(root, true)); }; Act.hMic = () => MicCheck.open(() => Home.open());
    const L = $('#ld'); this.off = Engine.on((p, s) => { if (!L.isConnected) return; L.hidden = !(s === 'load' || s === 'open' || s === 'fail'); $('span', L).textContent = s === 'fail' ? 'تعذّر تنزيل محرّك الاستماع. المطلوب اتصال أفضل بالإنترنت ثم فتح الصفحة من جديد.' : s === 'open' ? 'تشغيل محرّك الاستماع…' : `تنزيل محرّك الاستماع مرة واحدة فقط: ${Math.round(p * 100)}%`; $('i', L).style.width = Math.round(p * 100) + '%'; });
  }
};

/* فحص الميكروفون: الإذن، ثم وصول الصوت، ثم فهم الكلام */
const MicCheck = {
  open(done) {
    const d = Pan.open(`<div class="pan-h">${rb('close', 'x', 'إغلاق')}<h2>فحص الميكروفون</h2></div><div class="scroll pan-b"><p>قبل المحادثة نتأكد أن الهاتف يسمعك جيداً.</p><ul class="chk"><li id="c1" class="now"><span class="n">1</span><div class="grow"><b>السماح بالميكروفون</b><span>سيسأل المتصفح مرة واحدة، والمطلوب «سماح».</span></div></li><li id="c2"><span class="n">2</span><div class="grow"><b>وصول الصوت</b><span>يتحرك الشريط عند الكلام.</span><div class="meter"><i></i></div></div></li><li id="c3"><span class="n">3</span><div class="grow"><b>فهم الكلام</b><span>المطلوب قول: <bdi lang="en" dir="ltr" style="font-weight:700;font-size:18px;color:var(--ink)">Hello, how are you?</bdi></span></div></li></ul><div id="cm" aria-live="polite"></div></div><div class="dock"><div class="ctr" style="display:grid;justify-items:center">${micHTML('الضغط ثم قول الجملة')}</div><div id="cn" style="margin-top:12px"></div></div>`);
    const mb = $('.mic', d), m = $('#cm', d), set = (k, st) => { const e = $('#c' + k, d); if (!e) return; e.className = st; $('.n', e).innerHTML = st === 'ok' ? ic('check') : st === 'no' ? ic('x') : k; }; let tries = 0; Engine.start().catch(() => {});
    const again = () => { if (d.isConnected) go(); };
    async function go() {
      if (Mic.busy) { Mic.stop(); return; } m.innerHTML = ''; set(1, 'now'); set(2, ''); set(3, ''); const meter = $('.meter i', d); let r;
      micState(mb, 'open', 'لحظة…'); try { r = await Mic.record({ max: 9, silence: 1.2, wait: 8, onReady() { set(1, 'ok'); set(2, 'now'); micState(mb, 'rec', 'أسمعك الآن…'); }, onLevel(v, on) { mb.style.setProperty('--lv', v.toFixed(2)); meter.style.setProperty('--lv', v.toFixed(2)); if (on && !$('#c2', d).classList.contains('ok')) { set(2, 'ok'); set(3, 'now'); } } }); }
      catch (x) { micState(mb, ''); set(1, 'no'); m.innerHTML = `<div style="margin-top:6px">${MicHelp.html(x.why || 'denied')}</div>`; Act.mhRetry = again; m.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
      if (!d.isConnected) return; if (r.why === 'mute') { micState(mb, ''); set(1, 'ok'); set(2, 'no'); m.innerHTML = MicHelp.html('mute'); Act.mhRetry = again; return; } if (r.why === 'none') { micState(mb, ''); set(2, 'now'); m.innerHTML = msg('un', 'لم أسمع كلاماً', 'الضغط على الزر الأحمر، ثم قول الجملة بصوت طبيعي عندما تظهر «أسمعك الآن».'); return; }
      set(2, 'ok'); set(3, 'now'); micState(mb, 'think', 'أحلّل كلامك…'); const off = Engine.on((p, s) => { if (!mb.isConnected) return; if (s === 'load') micState(mb, 'think', `تنزيل محرّك الاستماع ${Math.round(p * 100)}%`); else if (s === 'open') micState(mb, 'think', 'تشغيل المحرّك أول مرة…'); else if (s === 'ready') micState(mb, 'think', 'أحلّل كلامك…'); });
      try {
        const j = await Engine.hear({ x: r.x, bias: { hello: 1, how: 1, are: 1, you: 1, hi: 1 } }), t = tidy(j.best[0] ? j.best[0].t : ''); off(); micState(mb, ''); tries++; if (!d.isConnected) return; Mic.used = true; const n = toWords(t).filter(w => ['hello', 'how', 'are', 'you', 'hi'].includes(w)).length;
        if (n >= 2) { set(3, 'ok'); S.mic = 1; Store.save(); Snd.fx('great'); cheer(18); m.innerHTML = msg('ok', 'الميكروفون يعمل', `سمعت: ${LTR(t)}`); $('#cn', d).innerHTML = bt('mcGo', 'متابعة', 'caret-left', 'grn wide'); Act.mcGo = () => { Pan.close(); setTimeout(done, 60); }; $('.mic', d).hidden = true; }
        else { set(3, 'no'); Snd.fx('bad'); m.innerHTML = msg('near', t ? 'وصلني صوتك، لكني سمعت شيئاً آخر' : 'وصلني صوتك، لكني لم أفهم الكلمات', `${t ? `سمعت: ${LTR(t)}<br>` : ''}محاولة أخرى في مكان هادئ والهاتف قريب من الفم.`); $('#cn', d).innerHTML = `<div class="row nw">${bt('mcMe', 'سماع تسجيلي', 'speaker-high', 'soft sm grow')}${tries > 1 ? bt('mcGo', 'متابعة رغم ذلك', '', 'line sm grow') : ''}</div>`; Act.mcMe = () => Snd.mine(r.x, 16000); Act.mcGo = () => { S.mic = 1; Store.save(); Pan.close(); setTimeout(done, 60); }; }
      } catch (x) { off(); micState(mb, ''); set(3, 'no'); m.innerHTML = msg('bad', Engine.step === 'fail' ? 'تعذّر تنزيل محرّك الاستماع' : 'تعذّر تحليل الصوت', 'الميكروفون نفسه يعمل. التأكد من الإنترنت ثم محاولة أخرى.') + bt('report', 'نسخ تقرير المشكلة', 'copy', 'line wide sm'); }
    }
    Act.mic = go;
  }
};

/* النهاية: ما تغيّر بين أول محاولة وآخرها */
const End = {
  open(D, st) {
    const n = D.t.length, stars = st.good >= n * .7 ? 3 : st.good >= n * .35 ? 2 : 1, min = Math.max(1, Math.round((st.end - st.t0) / 60000)); Snd.fx('great'); cheer(40);
    root.innerHTML = `<div class="scroll end"><div class="ctr" style="width:120px;height:120px;border-radius:50%;overflow:hidden;margin:6px auto 4px">${Emma.head()}</div><h1>انتهت المحادثة بنجاح!</h1><div class="stars" aria-label="${stars} من 3">${[1, 2, 3].map(k => ic('star', k <= stars ? 'on' : '')).join('')}</div>
<div class="nums"><div><b>${n}</b>أجوبة بصوتك</div><div><b>${st.good}</b>صحيحة من أول مرة</div><div><b>${st.words.length}</b>كلمات تدرّبت عليها</div></div>
${st.fix.length ? `<h2>جمل صُحّحت</h2>${st.fix.map(f => `<div class="sam" data-t="${esc(f[1])}" data-v="af_heart"><p class="en" lang="en" style="color:var(--mut);text-decoration:line-through;font-size:17px">${esc(f[0])}</p><p class="en" lang="en"><b>${esc(f[1])}</b></p><p class="ar">${mix(f[2])}</p><div class="row">${rb('play', 'speaker-high', 'استماع')}${SLOW}</div></div>`).join('')}` : msg('ok', 'لا أخطاء في القواعد!')}
${st.words.length ? `<h2>كلمات للمراجعة</h2><div class="chips">${st.words.map(w => `<button type="button" class="chip" data-a="enW" data-w="${esc(w[0])}" lang="en">${ic(w[1] ? 'check-circle' : 'microphone', w[1] ? 'g' : '')}${esc(w[0])}</button>`).join('')}</div>` : ''}
<h2>ما بعد هذه التجربة</h2><p>المطلوب الآن رأيك: هل عمل الميكروفون؟ وهل أعجبتك طريقة التصحيح؟ بعد موافقتك يأتي اختبار المستوى الكامل، واختيار المستوى، وباقي المحادثات والدروس.</p>
<div style="display:grid;gap:12px;margin-top:18px">${bt('enAgain', 'المحادثة مرة أخرى', 'arrow-counter-clockwise', 'yel wide')}${bt('enHome', 'صفحة البداية', 'house', 'soft wide')}${bt('report', 'نسخ تقرير تقني', 'copy', 'line wide sm')}</div><p class="dim ctr" style="margin-top:12px">مدة المحادثة: ${num(min, 'دقيقة', 'دقيقتان', 'دقائق', 'دقيقة')}</p></div>`;
    Act.enW = el => Drill.open(el.dataset.w, { last: 'تم' }).then(r => { if (r.ok) el.innerHTML = ic('check-circle', 'g') + esc(el.dataset.w); }); Act.enAgain = () => Talk.open(root, true); Act.enHome = () => Home.open();
  }
};

(async () => {
  Store.load(); if (S.set.tr == null) S.set.tr = false;
  try { await Promise.all([Dict.init(), Caps.load(), Talk.load()]); if (!Dict.G) throw new Error('grammar'); } catch (x) { console.error(x); root.innerHTML = `<div class="scroll home"><h1>تعذّر فتح الصفحة</h1><p>التأكد من الاتصال بالإنترنت ثم محاولة أخرى.</p><div style="height:14px"></div>${bt('again', 'محاولة أخرى', 'arrow-counter-clockwise', 'yel wide')}</div>`; Act.again = () => location.reload(); return; }
  await Home.open(); if (!Mic.env.INAPP) { const c = navigator.connection; if (!(c && c.saveData)) setTimeout(() => Engine.start().catch(() => {}), 900); }
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
