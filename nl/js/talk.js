/* المحادثة — Emma speaks → you answer in your own words → your sounds are checked and trained → your grammar is checked, hint first → you say it right → only then she goes on. */
const LITTLE = /^(ik|je|jij|u|hij|zij|ze|we|wij|de|het|een|en|in|is|op|van|te|dat|die|er|niet|ook|maar|met|voor|aan|bij|naar|om|als|dan|ja|nee|wat|mijn|heb|ben)$/, FILLER = /^(um|uh|uhm|eh|ehm|euh|ah|hm|hmm|mm|mhm)$/;
const Caps = { m: new Map(), async load() { const c = await Files.json('data/caps.json'); for (const x of c.names) this.m.set(x.toLowerCase(), x); for (const x of c.places) this.m.set(x.toLowerCase(), x); this.names = new Set(c.names.map(x => x.toLowerCase())); this.places = new Set(c.places.map(x => x.toLowerCase())); } };
/* a question begins with a question word or with the verb before its subject */
const ASK = s => { const w = s.trim().toLowerCase().replace(/[.?!,]/g, '').split(/\s+/); if (/^(ja|nee|hoi|hallo|sorry|en|maar)$/.test(w[0]) && w.length > 2) w.shift(); return /^(wat|waar|hoe|wie|wanneer|waarom|welke?|hoeveel|waarmee)$/.test(w[0]) || /^(je|jij|u|jullie|we|wij|ik|hij|ze|zij|het|er|dit|dat|deze|die|iemand|de)$/.test(w[1] || '') && Dict.G.FORM.has(w[0]) && !/^(dank|kijk|wacht|kom|bel|geef|neem|loop|ga)$/.test(w[0]) || w[0] === 'en' && /^(jij|u|jullie)$/.test(w[1]); };
/* what was heard → a tidy sentence: no um, no doubled words, capitals and a full stop */
function tidy(t, o = {}) {
  let w = t.trim().replace(/[’‘]/g, "'").split(/\s+/).filter(Boolean).filter(x => !FILLER.test(x.toLowerCase()));
  w = w.filter((x, i) => !i || x.toLowerCase() !== w[i - 1].toLowerCase() || /^(heel|erg|zo|nee|ja|doei|je)$/i.test(x));
  w = w.map(x => { const k = x.toLowerCase().replace(/[^a-zà-öø-ÿ']/g, ''), b = k.replace(/'?s$/, ''); const c = Caps.m.has(k) ? k : Caps.m.has(b) ? b : ''; return c && !(Caps.names.has(c) && Dict.inDict(c) && !o.names) ? x.toLowerCase().replace(c, Caps.m.get(c)) : x; });
  if (o.names) { const s = w.join(' '), m = /\b(naam is|ik heet|heet|ik ben|dit is|noem me)\s+(.+)$/i.exec(s); if (m && !(/ben|dit/i.test(m[1]) && Dict.inDict(m[2].split(' ')[0]) && !Caps.m.has(Dict.clean(m[2].split(' ')[0])))) w = (s.slice(0, m.index) + m[1] + ' ' + m[2].split(' ').map((x, i) => i < 3 && !/^(en|leuk|uit|een|de|het|heel|goed|te|maar|in|aangenaam|ik|hoe|wat|van)$/i.test(x) && !w.stop ? x[0].toUpperCase() + x.slice(1) : (w.stop = true, x)).join(' ')).split(' '); }
  let s = w.join(' '); if (!s) return '';
  s = s[0].toUpperCase() + s.slice(1); s = s.replace(/^(Ja|Nee|Sorry|Hoi|Hallo|Oké|Dag) (?=(ik|het|dat|dank|je|u|we|mijn|ja|nee|graag|hoe|kunt|kan|natuurlijk|geen|hij|ze|wat|waar|mag|alles)\b)/i, (m, a) => a + ', ');
  if (!/[.?!]$/.test(s)) s += ASK(s) ? '?' : '.'; return s;
}

/* where one sentence ends and the next begins: a pause before a word that can start a sentence, or a phrase that always stands alone. gap[i] = silence after word i */
function split(text, gap = []) {
  const W = text.split(' '), low = W.map(x => x.toLowerCase().replace(/[^a-zà-öø-ÿ']/g, '')), out = [];
  const START = /^(ik|het|hij|zij|ze|we|wij|mijn|je|jij|u|jullie|er|dit|dat|die|deze|leuk|dank|bedankt|sorry|ja|nee|hoe|wat|waar|heb|heeft|ben|bent|is|kan|kunt|kun|mag|wil|zullen|misschien|soms|meestal|vandaag|gisteren|morgen|nu|dan|daarna|elke|onze|zijn|haar|de|maar|tot)$/;
  const OPEN = /^(en|maar|of|omdat|want|dus|als|toen|terwijl|dat|dan|naar|te|de|het|een|mijn|jouw|je|uw|zijn|haar|onze|ons|hun|dit|is|ben|bent|was|waren|heb|hebt|heeft|hebben|had|zal|zou|kan|kun|kunt|moet|mag|wil|wilt|ik|jij|u|hij|ze|zij|we|wij|heel|erg|van|in|op|aan|bij|om|voor|uit|met|over|geen|niet|denk|zeg|weet|vind|hoop|elke|ook|altijd|nooit|vaak|soms|meestal|daarna|waar|wat|wie|hoe|hoi|hallo|nou)$/;
  const PHRASE = /^(leuk (je|u) te ontmoeten|aangenaam|gaat u zitten|tot (ziens|morgen|straks|dan|later|zo)|dank (je|u)( wel)?|bedankt|en (jij|u|jullie)$|doei)/;
  W.forEach((x, i) => { let s = x; if (i < W.length - 1 && !/[.?!,]$/.test(x) && !OPEN.test(low[i])) { const rest = low.slice(i + 1).join(' '), ph = PHRASE.test(rest) && i > 0; if (ph || (gap[i] || 0) >= .4 && START.test(low[i + 1]) && i > 0 && low[i + 1] !== 'maar' && !(Dict.G.FORM.has(low[i]) && /^(ik|je|jij|u|hij|ze|zij|we|wij|jullie|het|er)$/.test(low[i + 1]))) s = x + '.'; else if (low[i + 1] === 'maar' && i > 1) s = x + ','; } out.push(s); });
  return out.join(' ').replace(/([.?!]) ([a-zà-öø-ÿ])/g, (m, a, b) => a + ' ' + b.toUpperCase()).replace(/[^.?!]+[.?!]/g, s => ASK(s) ? s.replace(/\.$/, '?') : s);
}

const Talk = (() => {
  let D = null, P = null, run = 0, st = null, box, cards, dock, stage;
  const GONE = {}, alive = my => { if (my !== run) throw GONE; };
  const save = () => { S.talk = S.talk || {}; S.talk[D.id] = st; Store.save(); };
  let ALL = []; async function load() { if (!ALL.length) ALL = await Files.json('data/scenes.json'); return ALL; }
  const biasOf = t => { const b = {}; for (const w of (t.bias || '').split(' ')) b[w] = 1.6; for (const h of t.help) for (const w of toWords(h[0])) b[w] = LITTLE.test(w) ? .5 : 2; for (const w of D.key || []) b[w] = 4.5; if (t.names) for (const n of Caps.names) b[n] = 4.5; if (t.places) for (const n of Caps.places) for (const w of n.split(' ')) b[w] = 2.4; return b; };

  // ---- the screen
  function frame(root) {
    root.innerHTML = `<div class="tk-h">${rb('tkOut', 'x', 'خروج')}<div class="bar" role="progressbar" aria-label="التقدّم"><i></i></div><span class="dim" id="tkN" dir="ltr"></span><button type="button" class="rb ab eb" data-a="gEn" aria-pressed="${!!S.set.en}" aria-label="إظهار الترجمة الإنكليزية دائماً" title="إظهار الترجمة الإنكليزية دائماً" lang="en">E</button><button type="button" class="rb ab" data-a="tkTr" aria-pressed="${!!S.set.tr}" aria-label="إظهار الترجمة العربية دائماً" title="إظهار الترجمة دائماً">ع</button>${SPB()}</div>
<div class="stage">${Emma.wide(D)}</div><div class="scroll"><div class="cards"></div></div><div class="dock"></div>`;
    box = root; cards = $('.cards', root); dock = $('.dock', root); stage = $('.stage', root);
    Act.tkOut = () => Nav.back(); Act.tkTr = el => { S.set.tr = !S.set.tr; el.setAttribute('aria-pressed', S.set.tr); Store.save(); $$('.say', cards).forEach(c => { if ($('.ar', c)) c.classList.toggle('open', S.set.tr); }); toast(S.set.tr ? 'الترجمة ظاهرة دائماً' : 'الترجمة مخفية. زر ع يظهرها عند الحاجة'); };
  }
  const low = on => stage.classList.toggle('low', on);
  const add = h => { const d = document.createElement('div'); d.innerHTML = h; const e = d.firstElementChild; cards.append(e); down(); return e; };
  const down = () => { const s = cards.parentElement; requestAnimationFrame(() => s.scrollTo({ top: s.scrollHeight, behavior: 'smooth' })); };
  const setDock = h => { dock.innerHTML = h; down(); return dock; };
  const wait = keys => new Promise(ok => { for (const k of keys) Act[k] = el => ok([k, el]); });              // the next button pressed
  const old = () => $$('.say', cards).forEach(c => c.classList.add('old'));
  async function emma(q, my) { const c = add(sayCard(q[0], q[1], { v: D.v, who: D.who })); await playCard(c, false); alive(my); return c; }
  const meCard = (t, o = {}) => sayCard(t, '', { v: 'af_heart', cls: 'me ' + (o.cls || ''), html: o.html, gloss: !o.live, after: o.after }).replace('<p class="en"', `<span class="who">${o.who || 'أنت'}</span><p class="en"`);

  // ---- 1. the answer: by voice, or typed when speaking is impossible
  async function answer(t, my, o = {}) {
    let pin = o.pin || '', say = o.msg || '';
    for (;;) {
      low(!!pin || !!say); setDock(`${say}<p class="goal">${ic('target')}<span>المطلوب: <b>${esc(t.goal)}</b></span></p>${pin ? `<p class="pin">${esc(pin)}</p>` : ''}<div class="trio"><div class="side">${rb('tHelp', 'lightbulb', 'مساعدة')}مساعدة</div>${micHTML()}<div class="side">${rb('tType', 'pencil-simple', 'كتابة')}كتابة</div></div>`); say = '';
      const [k] = await wait(['mic', 'tHelp', 'tType']); alive(my);
      if (k === 'tHelp') { const s = await help(t); alive(my); if (s) pin = s; continue; }
      if (k === 'tType') { const v = await typed(''); alive(my); if (v) return { text: split(tidy(v, { names: t.names })), typed: true }; continue; }
      const mb = $('.mic', dock); Voice.stop(); Act.mic = () => Mic.stop(); let live = null;
      const show = z => { const q = tidy(z || '', { names: t.names }).replace(/[.?]$/, ''); if (!q) return; if (!live) live = add(meCard(q, { live: true, cls: 'live' })); else $('.en', live).innerHTML = wrap(q); down(); };
      const r = await listen(mb, 'hear', { bias: biasOf(t), oov: t.names ? -5 : undefined }, { max: 18, silence: 1.6, onPart: q => show(q) }); if (live) live.remove(); alive(my);
      if (!r) { const m = mb.isConnected && $('.mic-t', mb); say = m && /تعذّر/.test(m.textContent) ? msg('bad', m.textContent.split('.')[0], 'التقدّم محفوظ. الضغط على الميكروفون يعيد المحاولة.') : ''; continue; } Mic.used = true; if (!S.mic) { S.mic = 1; Store.save(); }
      if (r.none) { say = msg('un', 'لم أسمع شيئاً', 'الضغط على الميكروفون، ثم الانتظار حتى تظهر «أسمعك الآن».'); continue; }
      const text = tidy(r.best[0] ? r.best[0].t : '', { names: t.names }); if (!text) { say = msg('un', 'سمعت صوتاً ولم أفهم الكلمات', 'تقريب الهاتف قليلاً والتكلّم على مهل يساعدني.'); continue; }
      return judge({ text, x: r.x, key: r.key, best: r.best }, t);
    }
  }
  // which words were said clearly, which need work
  async function judge(a, t) {
    const sp = specOf(a.text); a.map = sp.map; a.words = sp.words.map(w => ({ ...w, name: Caps.m.has(w.w) || !Dict.ph(w.w) })); try { a.v = await Engine.mark({ key: a.key, words: a.words.map(({ ph, fn, silent, alt, name, soft }) => ({ ph, fn: fn || name, silent, alt, soft })), strict: S.set.strict || 0 }); const gap = []; a.v.words.forEach((v, k) => { gap[a.map[k]] = v.gap; }); a.text = split(a.text, gap); } catch (x) { console.warn(x); }
    a.hard = !a.v ? [] : a.v.words.map((v, k) => ({ k, w: a.words[k], v })).filter(({ w, v }) => v.st === 'bad' && !w.fn && !w.name && w.w.length > 1 && v.iss.some(x => x.sev === 2)).sort((p, q) => p.v.iss[0].d - q.v.iss[0].d).slice(0, 2).sort((p, q) => p.k - q.k); void t; return a;
  }
  const paint = a => { const cls = {}; if (a.v) a.v.words.forEach((v, k) => { const w = a.words[k]; cls[a.map[k]] = w.name ? '' : a.hard.some(h => h.k === k) ? 'r' : v.st === 'ok' ? 'g' : 'y'; }); return wrap(a.text, k => cls[k]); };
  function meShow(a) { if (a.card) a.card.remove(); a.card = add(meCard(a.text, { html: a.v ? paint(a) : wrap(a.text), after: `<button type="button" class="fixlink" data-a="tEdit">${ic('pencil-simple')}لم أقل هذا</button>` })); return a.card; }

  // ---- help: an idea and sample answers
  function help(t) { return new Promise(ok => { let got = null; Pan.open(`<div class="pan-h">${rb('close', 'x', 'إغلاق')}<h2>ماذا يمكن أن أقول؟</h2></div><div class="scroll pan-b">${t.tip ? `<div class="tip">${LTR(t.tip[0])}<br>${mix(t.tip[1])}</div>` : ''}${t.help.map((h, i) => `<div class="sam" data-t="${esc(h[0])}" data-v="${t.hv || D.me || 'af_heart'}"><p class="en" lang="nl">${wrap(h[0])}</p><p class="ar">${esc(h[1])}</p>${EL(h[0])}${h[2] ? `<p class="nt">${mix(h[2])}</p>` : ''}<div class="row">${rb('play', 'speaker-high', 'استماع')}${SLOW}${EB()}<span class="grow"></span>${bt('hpUse', 'سأقول هذه', 'microphone', 'soft sm', `data-i="${i}"`)}</div></div>`).join('')}</div>`, { onClose: () => ok(got) }); Act.hpUse = el => { got = t.help[+el.dataset.i][0]; Pan.close(); }; }); }
  function typed(v, best) { return new Promise(ok => { let got = null; const d = Pan.open(`<div class="pan-h">${rb('close', 'x', 'إغلاق')}<h2>${best ? 'ماذا قلت؟' : 'كتابة الجواب'}</h2></div><div class="scroll pan-b">${best ? `<p class="dim">اختيار الجملة الصحيحة، أو تعديلها بالكتابة:</p>${best.map((b, i) => `<button type="button" class="sam" style="width:100%" data-a="tyPick" data-i="${i}"><p class="en" lang="nl">${esc(b)}</p></button>`).join('')}` : '<p class="dim">الكتابة تصحّح القواعد فقط. اللفظ يحتاج إلى الميكروفون.</p>'}<form class="inp" id="tyF"><input id="tyI" autocomplete="off" autocapitalize="sentences" spellcheck="false" aria-label="الجواب بالهولندية" placeholder="Typ hier…" maxlength="200"><button class="bt sm" type="submit"><span>تم</span></button></form>${best ? `<div style="margin-top:16px">${bt('tyAgain', 'التكلّم من جديد', 'microphone', 'yel wide')}</div>` : ''}</div>`, { onClose: () => ok(got) }); const i = $('#tyI', d); i.value = v || ''; if (!best) i.focus(); $('#tyF', d).onsubmit = e => { e.preventDefault(); const x = i.value.trim(); if (x && /[a-zà-öø-ÿ]/i.test(x)) { got = x; Pan.close(); } }; Act.tyPick = el => { got = best[+el.dataset.i]; Pan.close(); }; Act.tyAgain = () => { got = '\u0000'; Pan.close(); }; }); }

  // ---- 2 + 3. sounds, then grammar, then the whole sentence. → the sentence in its correct form, or null = answer again
  async function review(a, t, my) {
    for (;;) {
      const ctx = { tense: t.tense, invite: t.invite, polite: t.polite }; const is = P.check(a.text, ctx).slice(0, 3), soft = P.better(a.text, ctx); meShow(a); low(true); const nw = a.hard ? a.hard.length : 0; let k;
      if (!nw && !is.length) {
        Snd.fx('great'); cheer(14); st.good++; setDock(`${msg('ok', a.typed ? 'جملة صحيحة!' : pick(['ممتاز! لفظ واضح وجملة صحيحة', 'رائع! هكذا بالضبط', 'أحسنت! جواب صحيح ومفهوم']), soft ? mix(soft.ar) : '')}${bt('tGo', 'متابعة', 'caret-left', 'grn wide')}`);
        [k] = await Promise.race([wait(['tGo', 'tEdit']), ...(soft ? [] : [sleep(2600).then(() => ['tGo'])])]); alive(my); if (k === 'tEdit') { st.good--; const e = await edit(a, t); alive(my); if (e === null) return null; if (e) a = e; continue; } return { text: a.text, first: true };
      }
      Snd.fx('tap'); setDock(`<ul class="two"><li>${nw ? ic('ear', 'r') : a.typed ? ic('ear', 'dim') : ic('check-circle', 'g')}<span>${a.typed ? 'اللفظ: لم يُفحص لأن الجواب مكتوب' : nw ? `اللفظ: ${nw === 1 ? 'كلمة تحتاج' : 'كلمتان تحتاجان'} إلى تدريب: ${a.hard.map(h => LTR(h.w.w)).join('، ')}` : 'اللفظ واضح'}</span></li><li>${is.length ? ic('pencil-simple', 'r') : ic('check-circle', 'g')}<span>${is.length ? `القواعد: ${num(is.length, 'خطأ واحد', 'خطآن', 'أخطاء', 'خطأ')}` : 'القواعد صحيحة'}</span></li></ul>${bt('tGo', nw ? 'نبدأ باللفظ' : 'نصحّح الجملة', 'caret-left', 'yel wide')}`);
      [k] = await wait(['tGo', 'tEdit']); alive(my); if (k === 'tEdit') { const e = await edit(a, t); alive(my); if (e === null) return null; if (e) a = e; continue; }
      // sounds
      for (let i = 0; i < nw; i++) { const h = a.hard[i], r = await Drill.open(h.w.w, { issue: h.v.iss[0], count: nw > 1 ? `${i + 1} من ${nw}` : '', last: i + 1 < nw ? 'الكلمة التالية' : is.length ? 'الآن القواعد' : 'الآن الجملة كاملة' }); alive(my); st.words = [[h.w.w, r.ok ? 1 : 0, h.v.iss[0].key], ...st.words.filter(x => x[0] !== h.w.w)]; const el = $$('.w', a.card)[a.map[h.k]]; if (el) { el.classList.remove('r'); el.classList.add(r.ok ? 'g' : 'y'); } save(); }
      let good = a.text; if (is.length) good = await grammar(a, is, ctx, t, my);
      if (nw || is.length && !good.self) await whole(typeof good === 'string' ? good : good.text, my, a.typed); return { text: typeof good === 'string' ? good : good.text, first: false };
    }
  }
  async function edit(a, t) { const L = [...new Set((a.best || []).map(b => tidy(b.t, { names: t.names })))].filter(Boolean).slice(0, 4), v = await typed(a.text, L.length ? L : [a.text]); if (v === '\u0000') { a.card.remove(); return null; } if (!v || tidy(v) === a.text) return false; const text = tidy(v, { names: t.names }); if (a.key && L.includes(text)) { const card = a.card; const n = await judge({ ...a, text }, t); n.card = card; return n; } return { text, typed: true, card: a.card, best: a.best }; }

  const marked = (text, is) => { let h = '', p = 0; for (const x of is) { h += wrap(text.slice(p, x.from)) + `<span class="w e">${esc(text.slice(x.from, x.to))}</span>`; p = x.to; } return h + wrap(text.slice(p)); };
  const diff = (text, is) => { let h = '', p = 0; for (const x of is) { h += esc(text.slice(p, x.from)) + `<s>${esc(x.wrong)}</s> <ins>${esc(x.right || '—')}</ins>`; p = x.to; } return h + esc(text.slice(p)); };
  const same = (a, b) => { const A = toWords(a), B = new Set(toWords(b)); return A.length ? A.filter(w => B.has(w)).length / A.length : 0; };
  async function grammar(a, is, ctx, t, my) {
    const right = P.fix(a.text, is, ctx); $('.en', a.card).innerHTML = marked(a.text, is); const fl = $('.fixlink', a.card); if (fl) fl.remove(); let tryN = 0, note = '';
    for (;;) { // the learner finds it first
      setDock(`${note || msg('near', is.length === 1 ? 'في الجملة خطأ واحد' : `في الجملة ${num(is.length, '', 'خطآن', 'أخطاء', 'خطأ')}`, is.map(x => `${LTR(x.wrong)}: ${mix(P.hint(x))}`).join('<br>'))}<div class="trio"><div class="side">${rb('gShow', 'eye', 'إظهار التصحيح')}التصحيح</div>${micHTML('الجملة صحيحة الآن')}<div class="side">${rb('gType', 'pencil-simple', 'كتابة')}كتابة</div></div>`); note = '';
      $('.mic', dock).dataset.d = 'محاولة تصحيحها'; micState($('.mic', dock), ''); const [k] = await wait(['mic', 'gShow', 'gType']); alive(my); let txt = '';
      if (k === 'gShow') break; if (k === 'gType') { const v = await typed(a.text); alive(my); if (!v) continue; txt = tidy(v, { names: t.names }); }
      else { Act.mic = () => Mic.stop(); const b = biasOf(t); for (const w of toWords(right)) b[w] = 1.1; const r = await listen($('.mic', dock), 'hear', { bias: b, oov: t.names ? -5 : undefined }, { max: 16, silence: 1.5 }); alive(my); if (!r || r.none) continue; txt = tidy(r.best[0] ? r.best[0].t : '', { names: t.names }); }
      const is2 = P.check(txt, ctx); if (!is2.length && (same(right, txt) >= .55 || toWords(txt).length >= 3)) { Snd.fx('great'); cheer(16); a.card.remove(); a.card = add(meCard(txt, { cls: '' })); $$('.w', a.card).forEach(w => w.classList.add('g')); st.fix.push([a.text, txt, is[0].ar, 1]); save(); setDock(`${msg('ok', 'صُحّحت من دون مساعدة!', mix(is[0].ar))}${bt('tGo', 'متابعة', 'caret-left', 'grn wide')}`); await wait(['tGo']); alive(my); return { text: txt, self: true }; }
      Snd.fx('bad'); if (++tryN >= 2) break; note = msg('near', 'ما زال هناك خطأ', `سمعت: ${LTR(txt)}<br>${is.map(x => mix(P.hint(x))).join('<br>')}`);
    }
    st.fix.push([a.text, right, is[0].ar, 0]); is.forEach(x => Log.mistake({ w: a.text, r: right, y: x.ar, s: D.en })); save();
    a.card.remove(); a.card = add(meCard(right, { who: 'الجملة الصحيحة' })); setDock(`<p class="fix" lang="nl">${diff(a.text, is)}</p><ul class="why">${is.map(x => `<li>${mix(x.ar)}</li>`).join('')}</ul>${bt('tGo', 'الآن أقولها صحيحة', 'microphone', 'yel wide')}`); Voice.say(right, {}); await wait(['tGo']); alive(my); return right;
  }
  // ---- 4. the whole sentence once, correct
  async function whole(text, my, typedOnly) {
    let tries = 0, note = ''; const sp = specOf(text); if (!cards.contains(cards.querySelector('.me[data-t="' + CSS.escape(text) + '"]'))) add(meCard(text, { who: 'الجملة كاملة' })); const card = $$('.me', cards).at(-1); const fl = $('.fixlink', card); if (fl) fl.remove(); void typedOnly;
    for (;;) {
      setDock(`${note || `<p class="goal">${ic('microphone-stage')}<span>الآن <b>الجملة كاملة</b> بصوتك</span></p>`}<div class="trio"><div class="side">${rb('wHear', 'speaker-high', 'استماع')}استماع</div>${micHTML('الجملة كاملة')}<div class="side">${tries > 1 ? rb('wSlow', 'waveform', 'استماع ببطء') + 'ببطء' : rb('tGo', 'caret-left', 'متابعة') + (tries ? 'متابعة' : 'تخطّي')}</div></div>${tries > 1 ? bt('tGo', 'متابعة', 'caret-left', 'yel wide') : ''}`);
      for (;;) { const [k] = await wait(['mic', 'wHear', 'wSlow', 'tGo']); alive(my); if (k === 'tGo') return; if (k === 'wHear' || k === 'wSlow') { playCard(card, k === 'wSlow'); continue; } break; }
      Act.mic = () => Mic.stop(); const words = sp.words.map(w => ({ ph: w.ph, fn: w.fn || Caps.m.has(w.w) || !Dict.ph(w.w), silent: w.silent, alt: w.alt, soft: w.soft })), r = await listen($('.mic', dock), 'sent', { words, bias: Object.fromEntries(sp.words.map(w => [w.w, 1.5])) }, { max: 16, silence: 1.4 }); alive(my); if (!r) continue; if (r.none) { note = msg('un', 'لم أسمع شيئاً', 'الضغط على الميكروفون ثم قول الجملة.'); continue; }
      tries++; const ws = $$('.w', card), bad = []; r.words.forEach((v, k) => { const e = ws[sp.map[k]]; if (!e) return; e.classList.remove('g', 'r', 'y'); const b = v.st === 'skip' ? 'y' : v.st === 'bad' && !words[k].fn ? 'r' : 'g'; e.classList.add(b); if (b !== 'g') bad.push([sp.words[k].w, v]); });
      const wrong = r.words.filter((v, k) => v.st !== 'ok' && !words[k].fn && (v.st === 'skip' || v.iss.some(x => x.sev === 2) || v.cov < .5)); if (!wrong.length && r.score >= 60) { Snd.fx('great'); cheer(14); setDock(`${msg('ok', `${pick(PRAISE)} الجملة كاملة وصحيحة`)}${bt('tGo', 'متابعة', 'caret-left', 'grn wide')}`); await Promise.race([wait(['tGo']), sleep(2400)]); alive(my); return; }
      Snd.fx('bad'); note = r.st === 'other' || r.st === 'unclear' ? msg('un', 'لم تكن الجملة واضحة', 'الاستماع إليها أولاً، ثم قولها على مهل.') : msg('near', 'اقتربت كثيراً', bad.length ? `${tries > 1 ? 'تكفي محاولتان. يمكن المتابعة. ' : ''}الكلمات الأصعب: ${bad.slice(0, 3).map(b => LTR(b[0])).join('، ')}` : 'مرة أخرى على مهل.');
    }
  }

  // ---- one question after another
  const react = (t, text) => { const x = text.toLowerCase().replace(/[’‘]/g, "'"); for (const [p, en, ar] of t.react) if (p === '*' || new RegExp(`(?:^|[^a-zà-öø-ÿ'])(?:${p})(?![a-zà-öø-ÿ'])`, 'i').test(x)) return [en, ar]; return null; };
  async function play(my) {
    try {
      while (st.i < D.t.length) {
        const t = D.t[st.i]; $('.bar i', box).style.width = 100 * st.i / D.t.length + '%'; $('#tkN', box).textContent = `${st.i + 1}/${D.t.length}`; low(false); setDock(`<p class="ctr dim">الدور الآن: ${esc(D.whoAr)}…</p>`); if (t.q) await emma(t.q, my); let a = await answer(t, my), res = null, more = false;
        for (;;) { res = await review(a, t, my); if (!res) { a = await answer(t, my); continue; } if (!more && res.first && (t.long || /^(like|free|past|future)$/.test(t.id)) && toWords(res.text).length < (t.long ? 4 : 3)) { more = true; if (D.more) await emma(D.more[1], my); a = await answer(t, my, { msg: msg('near', 'جواب قصير', 'جملة أطول قليلاً تجعل الحديث أجمل. زر المساعدة يعطي أمثلة.') }); continue; } break; }
        st.log.push([t.id, res.text]); Log.xp(res.first ? 10 : 8, 'speak'); st.i++; save(); const r = react(t, res.text); $('.bar i', box).style.width = 100 * st.i / D.t.length + '%'; low(false); setDock(`<p class="ctr dim">الدور الآن: ${esc(D.whoAr)}…</p>`); if (r) { await emma(r, my); await sleep(420); alive(my); } if (st.i < D.t.length) { const keep = $$('.say', cards).at(-1); cards.innerHTML = ''; if (keep && r) { cards.append(keep); if (D.t[st.i].q) keep.classList.add('old'); } }
      }
      st.done = today(); st.end = Date.now(); save(); Log.done('scene-' + D.id, Math.round(100 * st.good / D.t.length), 'speak', 20); End.open(D, st);
    } catch (x) { if (x !== GONE) { console.error(x); Mic.log.push([0, 'talk', String(x && x.stack || x).slice(0, 300)]); if (my === run && dock) setDock(`${msg('bad', 'حدث خلل غير متوقع', 'التقدّم محفوظ. إعادة فتح المحادثة تكمل من السؤال نفسه.')}${bt('tkAgain', 'متابعة', 'arrow-counter-clockwise', 'yel wide')}`); Act.tkAgain = () => open(box, D.id); } }
  }
  async function open(root, id, fresh) { await load(); D = ALL.find(x => x.id === id) || ALL[0]; P = P || createSpoken(Dict.G); const s = S.talk && S.talk[D.id]; st = !fresh && s && !s.done ? s : { i: 0, good: 0, log: [], fix: [], words: [], t0: Date.now() }; save(); frame(root); const my = ++run; Engine.start().catch(() => {}); play(my); }
  function stop() { run++; Voice.stop(); Mic.stop(); }
  return { open, stop, load, old, get all() { return ALL; }, saved(id) { const s = S.talk && S.talk[id]; return s && !s.done && s.i > 0 ? s.i : 0; } };
})();
