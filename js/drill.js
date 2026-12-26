/* تدريب الكلمة — says what was wrong, shows the mouth, then builds the word up piece by piece; every piece has to be right before the next one. */
const PRAISE = ['ممتاز!', 'رائع!', 'هكذا بالضبط!', 'نطق جميل!', 'أحسنت!'], GOOD = ['جيد!', 'نعم!', 'ممتاز!', 'صحيح!'];
const VOW1 = { a: 'AE1', e: 'EH1', i: 'IH1', o: 'AA1', u: 'AH1', y: 'IH1' };
const pronsOf = (w, ph) => {
  const P = [ph], near = ph.map((p, i) => ph[i + 1] === 'R' && /^IH/.test(p) ? 'IY' + p.at(-1) : p);
  if (near.join() !== ph.join()) P.push(near);
  return P;
};
const Drill = {
  // o: {issue, count, last: button label} → promise {ok, tries}
  open(raw, o = {}) {
    return new Promise(done => {
      const I = wordInfo(raw), { w, ph, A } = I, sil = silentOf(w, ph), prons = pronsOf(w, ph), S0 = A.syl;
      let steps = [], at = 0, miss = 0, tries = 0, last = null, live = true, won = false, passed = false, playing = 0;
      const d = Pan.open(`<div class="pan-h">${rb('close', 'x', 'إغلاق')}<h2>${o.title || 'تدريب على اللفظ'}</h2>${o.count ? `<span class="pill onteal">${o.count}</span>` : ''}${SPB()}</div>
<div class="scroll pan-b" data-word="${esc(w)}"><div id="drW">${sylRow(A)}</div><p class="dr-m"><span lang="en" dir="ltr">${esc(A.ipa)}</span> · <span class="ar1">${esc(S0.map(s => s.ar).join('-'))}</span></p>${I.ar ? `<p class="dr-m faint">${esc(I.ar)}</p>` : ''}<ol class="pcs" id="drP"></ol><div id="drB" aria-live="polite"></div></div>
<div class="dock"><div class="trio"><div class="side">${rb('drPlay', 'speaker-high', 'استماع')}استماع</div>${micHTML('تكرار المقطع')}<div class="side">${rb('drSlow', 'waveform', 'ببطء')}ببطء</div></div><div id="drN" class="drn"></div></div>`, { cls: 'teal', onClose() { live = false; done({ ok: won, tries, w, quit: !won && !passed }); } });
      const box = $('#drB', d), mb = $('.mic', d), nx = $('#drN', d), pcs = $('#drP', d);

      // ---- the pieces: the hard syllable alone, then growing from the start; one-syllable words grow sound by sound
      function build(iss) {
        const L = A.letters, bad = iss ? Math.max(0, S0.findIndex(s => iss.i >= s.a && iss.i < s.b)) : A.main, out = [];
        if (S0.length > 1) {
          const full = s => ph.slice(s.a, s.b).some(p => Ph.isV(p) && !/^(AH|IH|ER|IY|UW|UH)0$/.test(p)) && s.b - s.a > 1; // a weak syllable alone is only a breath: it is trained with its neighbour
          out.push(full(S0[bad]) ? [S0[bad].a, S0[bad].b] : bad ? [S0[bad - 1].a, S0[bad].b] : [0, S0[1].b]);
          for (let k = 0; k < S0.length; k++) if (S0.slice(0, k + 1).some(full)) out.push([0, S0[k].b]);
        } else {
          const v = ph.findIndex(Ph.isV), n = ph.length; // think: ink → think · help: hel → help · shop: op → shop
          if (iss && iss.i > v && n - v > 2 && !/cluster-(in|pre)/.test(iss.key)) for (let k = v + 2; k < n; k++) out.push([0, k]);
          else for (let k = v; k > 0; k--) out.push([k, n]);
        }
        const seen = new Set(), r = [];
        for (const [a, b] of out) {
          const id = a + '-' + b;
          if (seen.has(id) || a === 0 && b === ph.length || !ph.slice(a, b).some(Ph.isV) || b - a < 2 && !/^(EY|AY|OY|AW|OW|IY|UW|AO|ER)/.test(ph[a])) continue;
          seen.add(id);
          const end = b === ph.length ? w.length : L[b] ? Math.max(L[b - 1][1], Math.min(L[b][0], L[b - 1][1])) : L[b - 1][1];
          const tx = S0.length > 1 ? S0.filter(s => s.a >= a && s.b <= b).map(s => s.tx).join('·') : w.slice(a === 0 ? 0 : L[a][0], end);
          r.push({ a, b, tx, let: [a === 0 ? 0 : L[a][0], end] });
        }
        r.push({ a: 0, b: ph.length, tx: w, whole: true });
        return r;
      }
      // a weak vowel may be said clearly when the piece stands alone
      function partPh(s) {
        const p = ph.slice(s.a, s.b), r = [p];
        const q = p.map((x, i) => {
          if (!/0$/.test(x)) return x;
          const b = Ph.bare(x); if (b !== 'AH') return b + '1';
          const L = A.letters[s.a + i], c = L ? w[L[0]] : 'u'; return VOW1[c] || 'AH1';
        });
        const z = p.map(x => x === 'AH0' ? 'AH1' : x.replace(/0$/, '1'));
        for (const y of [z, q, ...(ph.gb ? [p.map(x => x === 'ER0' ? 'AH0' : x)] : [])]) if (!r.some(k => k.join() === y.join())) r.push(y);
        return r;
      }
      function draw() {
        const s = steps[at];
        if (S0.length === 1 && !won && (!s.whole || $('.lo', d))) $('#drW', d).innerHTML = sylRow(A, s.whole ? {} : { only: s.let });   // think: only the letters of this piece stay bright
        pcs.innerHTML = steps.length > 1 ? steps.map((x, k) => { const dn = k < at || won; return `<li class="${dn ? 'done' : k === at ? 'now' : ''}" lang="en">${dn ? ic('check') : ''}${esc(x.tx)}</li>`; }).join('') : '';
        $$('.sy', d).forEach((e, k) => { const y = S0[k], on = y.a < s.b && y.b > s.a; e.classList.toggle('dim', !won && !on); e.classList.toggle('now', !won && on && !s.whole); });
        mb.dataset.d = s.whole ? 'الكلمة كاملة' : 'تكرار هذا المقطع';
        if (!Mic.busy) micState(mb, '');
      }
      const paint = (st, bad) => { $('#drW', d).innerHTML = sylRow(A, { st, bad }); };
      const hot = k => { const s = S0.findIndex(y => k >= y.a && k < y.b); $$('.sy', d).forEach((x, i) => x.classList.toggle('hot', i === s && k >= 0)); };
      async function play(slow) {
        const s = steps[at], my = ++playing;
        const ok = s.whole ? await Snd.play('af_heart', w, { slow, onMark: hot }) : await Snd.play('af_heart', w, { syl: [s.a, s.b], speed: slow ? .6 : .78 });
        return ok && my === playing;
      }
      async function go(auto = true) {
        draw(); await sleep(220); if (!live) return;
        const ok = await play(false);
        if (ok && live && auto && Mic.used && !document.hidden && !Mic.busy) { await sleep(120); if (live && !Mic.busy) mic(); }
      }
      function note(kind, h, p, sound) {
        const m0 = sound && Mouth.has(sound);
        box.innerHTML = `<div class="dr-box ${kind}"><h3>${h}</h3>${p ? `<p>${p}</p>` : ''}${m0 ? '<div class="mo"></div>' : ''}</div>`;
        if (m0) Mouth.animate($('.mo', box), sound);
      }
      function begin(iss) {
        steps = build(iss); at = 0; miss = 0; const ex = iss && explain(iss, ph, w);
        const easy = iss && steps.length > 1 && !(iss.i >= steps[0].a && iss.i < steps[0].b);                 // the first piece is without the hard sound
        if (ex && easy) note('bad', ex.title, `نبدأ بالجزء السهل ${LTR(steps[0].tx)} ثم نضيف الصوت الصعب.`);
        else if (ex) note('bad', ex.title, ex.tip, ex.phone);
        else box.innerHTML = `<div class="dr-box"><p>${steps.length > 1 ? 'سنقولها قطعة قطعة. الاستماع أولاً ثم التكرار.' : 'الاستماع أولاً ثم التكرار.'}</p></div>`;
      }
      // on to the next piece; the hard sound is explained when its turn comes
      function forward(h) {
        const s = steps[at++], t = steps[at], q = o.issue, inside = x => q.i >= x.a && q.i < x.b, ex = q && inside(t) && !inside(s) ? explain(q, ph, w) : null;
        miss = 0; nx.innerHTML = '';
        note(h ? 'good' : '', h || (t.whole ? 'الكلمة كاملة' : 'المقطع التالي'), `${t.whole ? 'الآن الكلمة كاملة:' : 'والآن:'} ${LTR(t.tx)}${ex ? '<br>' + ex.tip : ''}`, ex ? ex.phone : null);
        go();
      }
      function finish(r) {
        won = true; last = r; paint(S0.map(() => 'ok')); draw(); Snd.fx('great'); cheer(18);
        if (S.hard[w] && !o.issue) SRS.soft(w);
        note('good', `${pick(PRAISE)} ${LTR(w)}`, o.issue ? 'صار لفظ هذه الكلمة صحيحاً. ستعود في المراجعة حتى تثبت.' : 'اللفظ صحيح.');
        nx.innerHTML = `<div class="row nw">${bt('drMe', 'صوتي', 'user-sound', 'soft sm')}${bt('drNext', o.last || 'متابعة', 'caret-left', 'yel grow')}</div>`;
      }
      function offerSkip() {
        nx.innerHTML = `<div class="row nw">${bt('drSkip', steps[at].whole ? 'متابعة، وتبقى للمراجعة' : 'تجاوز هذا المقطع', '', 'soft sm grow')}${last ? bt('drMe', 'صوتي', 'user-sound', 'soft sm') : ''}</div>`;
      }
      function markWord(r) {
        const st = S0.map(() => 'ok'), bad = new Set();
        for (const x of r.iss) {
          const k = S0.findIndex(y => x.i >= y.a && x.i < y.b); if (k >= 0 && x.sev === 2) st[k] = 'bad';
          const L = A.letters[x.i]; if (L) for (let j = L[0]; j < L[1]; j++) bad.add(j);
        }
        paint(st, bad);
      }
      async function mic() {
        if (Mic.busy) { Mic.stop(); return; }
        const s = steps[at]; playing++;
        const mine = o.issue && o.issue.i >= s.a && o.issue.i < s.b;
        const what = s.whole ? { prons, silent: sil, alt: Dict.alt(w), soft: Snd.soft(w), whole: true, bias: { [w]: 3 } } : { prons: partPh(s), before: ph.slice(0, s.a), after: ph.slice(s.b), key: mine ? o.issue.key : '', at: mine ? o.issue.i - s.a : -1 };
        const r = await listen(mb, s.whole ? 'word' : 'piece', what, { max: 5, silence: .7, wait: 7, retry: () => { if (live) mic(); } });
        if (!live || !r) return;
        Mic.used = true; if (r.none || s !== steps[at]) return;
        last = r; tries++;
        const red = r.iss.filter(x => x.sev === 2), good = r.st === 'ok' || s.whole && (r.st === 'near' || r.text === w && !red.length);
        if (good) {
          if (s.whole) return finish(r);
          Snd.fx('good'); forward(pick(GOOD)); return;
        }
        miss++; Snd.fx('bad');
        const top = r.iss[0], ex = top && explain({ ...top, i: s.whole ? top.i : top.i + s.a }, ph, w);
        if (s.whole && top) markWord(r);
        if (r.st === 'unclear' || r.st === 'other') note('bad', 'لم يكن واضحاً', `الاستماع جيداً ثم التكرار على مهل: ${LTR(s.tx)}`);
        else if (ex) note('bad', ex.title, ex.tip, ex.phone);
        else note('bad', 'قريب، لكن ليس تماماً', `مرة أخرى على مهل: ${LTR(s.tx)}`);
        if (miss >= 2) offerSkip();
        go(miss < 3);
      }
      Object.assign(Act, {
        mic, drPlay: () => play(false), drSlow: () => play(true), drNext: () => Pan.close(),
        async drMe() { if (!last || !last.x) return; await play(false); await sleep(200); if (live) Snd.mine(last.x, 16000); },
        drSkip() { if (steps[at].whole) { SRS.hard(w, o.issue ? [o.issue.key] : ['word']); passed = true; Pan.close(); return; } forward(''); }
      });
      if (o.issue) SRS.hard(w, [o.issue.key]);
      begin(o.issue || null);
      draw();
      (async () => {
        await sleep(350); if (!live) return;
        await Snd.play('af_heart', w, { onMark: hot }); await sleep(350);
        if (live) go();
      })();
    });
  }
};

/* several words one after the other. → how many were said right, or null when the learner left */
async function drillAll(list) { if (!S.mic) await new Promise(ok => MicCheck.open(ok, ok)); if (!S.mic) return null; let n = 0; for (let i = 0; i < list.length; i++) { const r = await Drill.open(list[i], { count: `${i + 1} من ${list.length}`, last: i + 1 < list.length ? 'الكلمة التالية' : 'تم' }); if (r.quit) return null; if (r.ok) { n++; Log.xp(3, 'speak'); } } return n; }
