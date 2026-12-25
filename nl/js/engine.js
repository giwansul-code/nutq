/* المحرّك من جهة الصفحة — one worker, started once; progress is shown wherever it matters. */
const Engine = (() => {
  let w = null, ready = null, id = 0, prog = 0, step = '', info = null, avg = 0; const wait = new Map(), subs = new Set(), tell = () => subs.forEach(f => f(prog, step));
  function start() {
    if (ready) return ready; step = 'load'; tell();
    ready = (async () => {
      const F = (await Files.json('model/files.json')).map(([u, n, v]) => [new URL('model/' + u + (v ? '?' + v : ''), location.href).href, n]); w = new Worker('js/worker.js' + MARK);
      w.onmessage = ({ data: d }) => { if (!d.id) { prog = d.load ?? prog; if (d.step) step = d.step; tell(); return; } const p = wait.get(d.id); wait.delete(d.id); if (p) d.err ? p[1](new Error(d.err)) : p[0](d.r, avg = avg ? avg * .6 + d.ms * .4 : d.ms); };
      w.onerror = e => { const x = new Error(e.message || 'worker'); for (const p of wait.values()) p[1](x); wait.clear(); }; info = await call('init', { files: F }); prog = 1; step = 'ready'; avg = 0; tell(); return info;
    })();
    ready.catch(x => { Mic.log.push([0, 'engine', String(x && x.message || x)]); step = 'fail'; ready = null; if (w) w.terminate(); w = null; tell(); }); return ready;
  }
  const call = (op, m = {}) => new Promise((ok, no) => { const k = ++id; wait.set(k, [ok, no]); const x = m.x ? Float32Array.from(m.x) : undefined; w.postMessage({ ...m, op, id: k, x }, x ? [x.buffer] : []); });
  const run = op => async m => { await start(); return call(op, m); };
  return { start, hear: run('hear'), mark: run('mark'), sent: run('sent'), word: run('word'), piece: run('piece'), part: run('part'), on: f => { subs.add(f); f(prog, step); return () => subs.delete(f); }, get p() { return prog; }, get step() { return step; }, get info() { return info; }, get ms() { return Math.round(avg); }, get idle() { return !wait.size; } };
})();

/* ما نقوله حين يرفض الهاتف الميكروفون: السبب ثم الخطوات */
const MicHelp = {
  text(why) {
    const E = Mic.env, B = { samsung: 'Samsung Internet', chrome: 'Chrome', edge: 'Edge', firefox: 'Firefox', opera: 'Opera', safari: 'Safari' }[E.BROWSER] || 'المتصفح';
    const M = {
      inapp: ['هذه الصفحة مفتوحة داخل تطبيق آخر', 'تطبيقات مثل Claude وواتساب وفيسبوك لا تسمح للصفحات باستعمال الميكروفون. الحل فتح الرابط في متصفح الهاتف.', E.AND ? ['الضغط على الزر الأصفر في الأسفل', 'إن لم يُفتح: نسخ الرابط ثم لصقه في تطبيق Chrome'] : ['نسخ الرابط', 'لصقه في متصفح Safari']],
      denied: ['المتصفح يمنع الميكروفون عن هذه الصفحة', 'ضُغط سابقاً على «حظر» أو «عدم السماح». السماح به مرة واحدة يكفي:', E.BROWSER === 'samsung' ? ['لمس رمز القفل بجانب عنوان الصفحة في الأعلى', 'اختيار «الأذونات» أو «Permissions»', 'تغيير الميكروفون إلى «سماح»', 'العودة إلى هنا والضغط على «محاولة أخرى»'] : ['لمس الرمز الصغير بجانب عنوان الصفحة في الأعلى', 'اختيار «الأذونات» أو «Permissions»', 'تشغيل الميكروفون «Microphone»', 'العودة إلى هنا والضغط على «محاولة أخرى»']],
      system: [`الهاتف نفسه يمنع الميكروفون عن ${B}`, 'الصفحة مسموح لها، لكن إعدادات الهاتف لا تسمح للمتصفح:', [`فتح إعدادات الهاتف ثم «التطبيقات» ثم ${B}`, 'اختيار «الأذونات» ثم «الميكروفون»', 'اختيار «السماح أثناء استخدام التطبيق فقط»', 'العودة إلى هنا والضغط على «محاولة أخرى»']],
      closed: ['لم يُسمح بالميكروفون بعد', 'سيظهر سؤال صغير من المتصفح. المطلوب اختيار «سماح» أو «Allow».', []],
      busy: ['الميكروفون مشغول', 'هناك تطبيق آخر يستعمله الآن، مثل مكالمة أو مسجّل صوت أو مساعد صوتي.', ['إغلاق التطبيق الآخر أو إنهاء المكالمة', 'العودة إلى هنا والضغط على «محاولة أخرى»']],
      none: ['لا يوجد ميكروفون', 'لم يجد المتصفح أي ميكروفون في هذا الجهاز.', ['توصيل سماعة بميكروفون', 'الضغط على «محاولة أخرى»']],
      mute: ['الميكروفون مفتوح لكنه لا يلتقط أي صوت', 'يحدث هذا حين يكون الميكروفون موقوفاً من لوحة الهاتف السريعة، أو حين تكون سماعة بلوتوث متصلة ولا تعمل.', ['سحب الشريط العلوي للهاتف والتأكد من تشغيل «الوصول إلى الميكروفون»', 'إطفاء البلوتوث إن كانت سماعة متصلة', 'التأكد من أن الغطاء لا يسدّ فتحة الميكروفون أسفل الهاتف', 'الضغط على «محاولة أخرى»']],
      unsupported: ['هذا المتصفح لا يتيح الميكروفون', 'الرابط يعمل في Chrome وSamsung Internet وSafari الحديثة.', ['فتح الرابط في متصفح Chrome']]
    }; return M[why] || M.denied;
  },
  html(why) { const [h, p, L] = this.text(why), E = Mic.env; return `<div class="ctr" style="margin:6px 0 10px">${ic('microphone-slash').replace('class="i ', 'style="width:56px;height:56px;color:var(--red)" class="i ')}<h2 style="font-size:24px">${h}</h2></div><p>${p}</p>${L.length ? `<ol class="how">${L.map(x => `<li><span>${mix(x)}</span></li>`).join('')}</ol>` : '<div style="height:14px"></div>'}<div style="display:grid;gap:12px">${(why === 'inapp' || why === 'unsupported') && E.AND ? `<a class="bt yel wide" style="text-decoration:none" href="${esc(Mic.chromeLink())}">${ic('link')}<span>فتح في Chrome</span></a>` : ''}${why === 'inapp' || why === 'unsupported' ? bt('mhCopy', 'نسخ الرابط', 'copy', 'soft wide') : bt('mhRetry', 'محاولة أخرى', 'arrow-counter-clockwise', 'yel wide')}${bt('report', 'نسخ تقرير المشكلة', 'copy', 'line wide sm')}</div>`; },
  open(why, retry) { Pan.open(`<div class="pan-h">${rb('close', 'x', 'إغلاق')}<h2>الميكروفون</h2></div><div class="scroll pan-b">${this.html(why)}</div>`); Act.mhRetry = () => { Pan.close(); if (retry) setTimeout(retry, 120); }; }
};
async function copyText(t, ok) { try { await navigator.clipboard.writeText(t); toast(ok); } catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); let y = false; try { y = document.execCommand('copy'); } catch { /* no */ } a.remove(); toast(y ? ok : 'لم ينجح النسخ'); } }
Act.mhCopy = () => copyText(location.href.replace(/#.*$/, ''), 'نُسخ الرابط. الآن لصقه في المتصفح');
/* only technical facts, nothing personal, and it goes nowhere unless the person pastes it somewhere */
Act.report = async () => { const E = Mic.env, m = navigator.deviceMemory; copyText(['تقرير Giwan Academy', 'browser: ' + E.UA, `inapp ${E.INAPP} · secure ${isSecureContext} · permission ${await Mic.perm()} · screen ${innerWidth}x${innerHeight}@${devicePixelRatio} · cores ${navigator.hardwareConcurrency || '?'} · memory ${m || '?'}`, `engine: ${Engine.step} ${Math.round(Engine.p * 100)}% · ${JSON.stringify(Engine.info || {})} · last ${Engine.ms}ms`, 'last refusal: ' + JSON.stringify(Mic.last), ...Mic.log.map(l => l.join(' · '))].join('\n'), 'نُسخ التقرير. يمكن لصقه في المحادثة مع Claude'); };

/* تسجيل ثم تحليل. kind: hear {bias, oov} · sent {words} · word {prons…} → result + x, or null when nothing usable came */
async function listen(mb, kind, data = {}, o = {}) {
  if (Mic.busy) { Mic.stop(); return null; } Voice.stop(); Engine.start().catch(() => {}); let r; micState(mb, 'open', 'لحظة…');
  try {
    r = await Mic.record({ max: o.max || 14, silence: o.silence || 1.3, wait: o.wait || 9, part: Math.max(1.1, Engine.ms / 500), onReady() { micState(mb, 'rec', o.now || 'أسمعك الآن…'); }, onLevel(v) { if (mb) mb.style.setProperty('--lv', v.toFixed(2)); },
      onPart: o.onPart && (x => { if (Engine.step === 'ready' && Engine.idle && Engine.ms < 1600) Engine.part({ x, bias: data.bias }).then(q => { if (q && Mic.busy) o.onPart(q.text); }).catch(() => {}); }) });
  } catch (x) { micState(mb, ''); MicHelp.open(x.why || 'denied', o.retry); return null; }
  if (r.why === 'mute') { micState(mb, ''); MicHelp.open('mute', o.retry); return null; } if (r.why === 'none' || r.x.length < 3200) { micState(mb, '', 'لم أسمع شيئاً. محاولة أخرى'); return { none: true }; }
  micState(mb, 'think', Engine.step === 'ready' ? 'أحلّل كلامك…' : 'أجهّز المحرّك أول مرة…'); const off = Engine.step === 'ready' ? null : Engine.on((p, s) => { if (s === 'load') micState(mb, 'think', `تنزيل محرّك الاستماع ${Math.round(p * 100)}%`); else if (s === 'open') micState(mb, 'think', 'تشغيل المحرّك…'); });
  try { const j = await Engine[kind]({ ...data, x: r.x }); micState(mb, ''); return { ...j, x: r.x }; } catch (x) { console.warn(x); Mic.log.push([0, 'analyse', String(x && x.message || x)]); micState(mb, '', Engine.step === 'fail' ? 'تعذّر تنزيل المحرّك. الإنترنت ضعيف أو مقطوع' : 'تعذّر التحليل. محاولة أخرى'); return null; } finally { if (off) off(); }
}
