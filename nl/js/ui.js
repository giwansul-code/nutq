/* عناصر الواجهة — small pieces used on every screen. */
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 256 256" aria-hidden="true"><path d="${ICONS[n] || ICONS.question}"/></svg>`;
const bt = (a, label, icon = '', c = '', x = '') => `<button type="button" class="bt ${c}" data-a="${a}" ${x}>${icon ? ic(icon) : ''}<span>${label}</span></button>`;
const rb = (a, icon, label, c = '', x = '') => `<button type="button" class="rb ${c}" data-a="${a}" aria-label="${esc(label)}" title="${esc(label)}" ${x}>${ic(icon)}</button>`;
const AR = (x = '') => `<button type="button" class="rb ab" data-a="tr" aria-label="ترجمة إلى العربية" title="ترجمة إلى العربية" ${x}>ع</button>${EB()}`;
const EB = () => `<button type="button" class="rb ab eb" data-a="eng" aria-pressed="${!!S.set.en}" aria-label="ترجمة إلى الإنكليزية" title="ترجمة إلى الإنكليزية" lang="en">E</button>`;
const enHTML = t => Dict.enOf(t) ? esc(Dict.enOf(t)) : Dict.gloss(t, true).map(([a, b]) => `<i lang="nl">${esc(a)}</i>: ${esc(b || '?')}`).join(' · ') || '—';
const EL = t => S.set.en ? `<p class="eng" lang="en">${enHTML(t)}</p>` : '';
function engOn(c, on) { const p = $('.eng', c), b = $('.eb', c); if (p && !on) p.remove(); if (!p && on) { const e = document.createElement('p'), w = $('.vw-h .w', c); e.className = 'eng'; e.lang = 'en'; e.innerHTML = (w ? `<b>${esc(Dict.enOf(w.textContent) || '?')}</b> · ` : '') + enHTML(c.dataset.t); ($('p.ar', c) || $('p.en,p.arq', c)).after(e); } if (b) b.setAttribute('aria-pressed', on); }
const engAll = () => $$('.say,.ln,.vw[data-tr],.qz-q,.sam').forEach(c => { if ($('.eb', c)) engOn(c, !!S.set.en); });
const SLOW = { toString: () => `<button type="button" class="rb" data-a="slow" aria-label="استماع ببطء" title="ببطء"><span class="slw" dir="ltr">${Rate.slow}×</span></button>` };
const SPB = () => `<button type="button" class="rb spb" data-a="spd" aria-label="سرعة الصوت" title="سرعة الصوت" aria-haspopup="true"><span class="spv" dir="ltr">${Rate.v}×</span></button>`;
const rates = () => `<div class="seg rts" dir="ltr" role="group" aria-label="سرعة الصوت">${Rate.ALL.map(r => `<button type="button" data-a="rate" data-r="${r}" aria-pressed="${r === Rate.v}">${r}</button>`).join('')}</div>`;
const wrap = (t, f) => { let k = -1; return t.split(/(\s+)/).map(x => /^\s*$/.test(x) ? x : (k++, `<span class="w ${f ? f(k, x) || '' : ''}" data-a="w" data-k="${k}">${esc(x)}</span>`)).join(''); };
const LTR = t => `<bdi dir="ltr" lang="nl">${esc(t)}</bdi>`;
const mix = s => esc(s).replace(/[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ0-9 '’.,/+?!…-]*[A-Za-zÀ-ÖØ-öø-ÿ…?!.]|[A-Za-zÀ-ÖØ-öø-ÿ]/g, m => `<bdi dir="ltr" lang="nl">${m}</bdi>`);
const msg = (kind, h, p = '', icon) => `<div class="msg ${kind}" role="status">${ic(icon || { ok: 'check-circle', near: 'lightbulb', bad: 'warning-circle', un: 'ear' }[kind])}<div><b>${h}</b>${p ? `<span>${p}</span>` : ''}</div></div>`;
function toast(t) { const b = $('#toast'); b.textContent = t; b.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => b.classList.remove('show'), 3000); }
function cheer(n = 26) { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const b = document.createElement('div'), C = ['#E5352C', '#FFC93C', '#1C6FD1', '#3FA45B', '#fff']; b.className = 'cheer'; b.innerHTML = Array.from({ length: n }, (_, i) => `<i style="left:${4 + Math.random() * 92}%;background:${C[i % 5]};--x:${Math.round(Math.random() * 140 - 70)}px;--r:${Math.round(Math.random() * 900 - 450)}deg;animation-delay:${(Math.random() * .35).toFixed(2)}s"></i>`).join(''); document.body.append(b); setTimeout(() => b.remove(), 2700); }
const micHTML = (label = 'الضغط للتكلّم') => `<div class="mic" data-st="" data-d="${esc(label)}"><button type="button" class="mic-b" data-a="mic" aria-label="${esc(label)}">${ic('microphone')}</button><span class="mic-t" aria-live="polite">${label}</span></div>`;
function micState(m, st, t) { if (!m || !m.isConnected) return; m.dataset.st = st || ''; $('.mic-t', m).textContent = t || m.dataset.d; $('.i path', m).setAttribute('d', ICONS[st === 'rec' ? 'stop' : st === 'think' || st === 'open' ? 'waveform' : 'microphone']); if (!st) m.style.setProperty('--lv', 0); }

/* ---- one English line with its buttons */
function sayCard(t, ar, o = {}) { return `<article class="say ${o.cls || ''} ${S.set.tr && ar ? 'open' : ''}" data-t="${esc(t)}" data-v="${o.v || 'af_heart'}">${o.who ? `<span class="who">${esc(o.who)}</span>` : ''}<p class="en" lang="nl">${o.html || wrap(t)}</p>${ar ? `<p class="ar">${esc(ar)}</p>` : ''}${ar || o.gloss ? EL(t) : ''}<div class="say-b">${rb('play', 'speaker-high', 'استماع')}${SLOW}${ar || o.gloss ? AR(`aria-pressed="${!!(S.set.tr && ar)}"`) : ''}${o.more || ''}</div>${o.after || ''}</article>`; }
/* any text aloud: our recording → the phone's own English voice → our recorded words one after another */
const Voice = {
  phone() { try { return !!window.speechSynthesis && (speechSynthesis.getVoices().some(v => /^nl/i.test(v.lang)) || Mic.env.AND && !speechSynthesis.getVoices().length); } catch { return false; } },
  async say(t, o = {}) { const v = o.v || 'af_heart'; if (await Snd.has(v, t)) return Snd.play(v, t, o); const w = toWords(t); if (w.length === 1) { if (await Snd.has('af_heart', w[0])) return Snd.play('af_heart', w[0], o); } if (this.phone()) { const ok = await Snd.play(v, t, o); if (ok) return ok; } return this.words(w, o); },
  async words(w, o = {}) { const my = this.n = (this.n || 0) + 1; for (let i = 0; i < w.length; i++) { if (my !== this.n) return false; o.onMark && o.onMark(i); if (await Snd.has('af_heart', w[i])) await Snd.play('af_heart', w[i], { slow: o.slow }); } o.onMark && o.onMark(-1); return true; },
  stop() { this.n = (this.n || 0) + 1; Snd.stop(); }
};
async function playCard(c, slow) { if (!c) return; const b = $(`[data-a="${slow ? 'slow' : 'play'}"]`, c), ws = $$('.en .w', c); if (b && b.classList.contains('on')) { Voice.stop(); return; } Voice.stop(); if (b) b.classList.add('on'); const ok = await Voice.say(c.dataset.t, { v: c.dataset.v, slow, onMark: k => ws.forEach((w, i) => w.classList.toggle('hot', i === k)) }); if (b) b.classList.remove('on'); ws.forEach(w => w.classList.remove('hot')); return ok; }

/* ---- full panel over the screen */
const Pan = {
  on: null, tm: 0, mute: false,
  open(html, o = {}) {
    this.close(true); clearTimeout(this.tm); const d = document.createElement('div'); d.className = 'pan ' + (o.cls || ''); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.innerHTML = html; root.append(d); this.on = { d, cb: o.onClose, mic: Act.mic };                       // the page's own microphone button works again afterwards
    this.push('pan'); return d;
  },
  push(k) { try { if (!(history.state && history.state[k])) history.pushState({ ...history.state, [k]: 1 }, ''); } catch { /* no history */ } },
  close(quiet) {
    const p = this.on; if (!p) return; this.on = null; Voice.stop(); Mic.stop(); p.d.remove(); Act.mic = p.mic; if (p.cb) p.cb(); if (quiet) return;
    clearTimeout(this.tm); this.tm = setTimeout(() => { if (!this.on && history.state && history.state.pan) { this.mute = true; history.back(); } }, 350);   // the next panel often opens at once and takes over this step
  }
};
addEventListener('popstate', () => { if (Pan.mute) { Pan.mute = false; if (Pan.on) Pan.push('pan'); return; } if (Pan.on) Pan.close(true); else Nav.render(true); });

/* ---- actions by name */
const root = document.getElementById('app');
const Act = {
  play: el => playCard(el.closest('[data-t]'), false), slow: el => playCard(el.closest('[data-t]'), true),
  tr(el) { const c = el.closest('.say,.sam,[data-tr]'); if (!c) return; const on = c.classList.toggle('open'); el.setAttribute('aria-pressed', on); if (on && !$('.ar', c)) { const p = document.createElement('p'); p.className = 'ar'; p.innerHTML = Dict.gloss(c.dataset.t).map(([a, b]) => `${LTR(a)}: ${esc(b || '؟')}`).join(' · '); $('.en', c).after(p); } },
  spd(el) { if (spdOff()) return; const d = document.createElement('div'); d.className = 'spd'; d.innerHTML = `<b>سرعة الصوت</b>${rates()}`; d.style.top = el.getBoundingClientRect().bottom + 6 + 'px'; document.body.append(d); },
  rate(el) { Rate.v = +el.dataset.r; $$('[data-a=rate]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === Rate.v)); $$('.spv').forEach(b => { b.textContent = Rate.v + '×'; }); $$('.slw').forEach(b => { b.textContent = Rate.slow + '×'; }); if (el.closest('.try')) { const x = C.listen[0].x || C.listen[0], s = x.s.find(Boolean); Voice.say(s[0], { v: x.sp[s[2]] || Object.values(x.sp)[0] }); } else toast(`سرعة الصوت الآن ${Rate.v}`); if (el.closest('.spd')) setTimeout(spdOff, 250); },
  eng(el) { const c = el.closest('.say,.sam,[data-tr]'); if (c) engOn(c, !$('.eng', c)); },
  gEn() { S.set.en = !S.set.en; Store.save(); $$('[data-a=gEn]').forEach(b => b.setAttribute('aria-pressed', S.set.en)); engAll(); toast(S.set.en ? 'الترجمة الإنكليزية ظاهرة دائماً' : 'الإنكليزية مخفية، وزر E يظهرها عند الحاجة'); },
  w: el => wordCard(el.textContent), close: () => Pan.close()
};
const spdOff = () => { const d = $('.spd'); if (d) d.remove(); return !!d; };
document.addEventListener('pointerdown', e => { if (!e.target.closest('.spd,[data-a=spd]')) spdOff(); }); addEventListener('popstate', spdOff);
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (!el || el.disabled) return; const f = Act[el.dataset.a]; if (f) f(el, e); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !spdOff() && Pan.on) Pan.close(); });

function wordInfo(raw) { const w = Dict.clean(bw(raw)), known = Dict.ph(w), ph = known || phonesOf(w); return { w, ph, known: !!known, A: Ph.analyse(w, ph), ar: Dict.ar(w) }; }
function sylRow(A, o = {}) { let pos = 0; return `<div class="dr-w ${A.syl.length > 3 ? 'many' : ''}">${A.syl.map((s, k) => { let at = A.word.indexOf(s.tx, pos); if (at < 0) at = pos; pos = at + s.tx.length; const tx = [...s.tx].map((c, i) => o.bad && o.bad.has(at + i) ? `<u>${esc(c)}</u>` : o.only && (at + i < o.only[0] || at + i >= o.only[1]) ? `<span class="lo">${esc(c)}</span>` : esc(c)).join(''); return `<button type="button" class="sy ${s.st === 1 ? 'main' : ''} ${o.st && o.st[k] || ''}" data-a="syl" data-k="${k}" aria-label="المقطع ${esc(s.tx)}"><b lang="nl">${tx}</b><i lang="nl">${esc(s.ipa)}</i></button>`; }).join('')}</div>`; }
Act.syl = el => { const c = el.closest('[data-word]'); if (!c) return; const w = c.dataset.word, s = wordInfo(w).A.syl[+el.dataset.k]; $$('.sy', c).forEach(x => x.classList.toggle('hot', x === el)); Snd.play('af_heart', w, { syl: [s.a, s.b], speed: .72 }).then(() => el.classList.remove('hot')); };
/* any word: meaning, sound, syllables, training */
function wordCard(raw) {
  const I = wordInfo(raw); if (!I.w || !/[a-zà-öø-ÿ]/.test(I.w)) return; const at = Dict.art(I.w), pl = at && Dict.plOf(I.w); const d = Pan.open(`<div class="pan-h">${rb('close', 'x', 'إغلاق')}<h2>بطاقة الكلمة</h2>${SPB()}</div><div class="scroll pan-b wc" data-word="${esc(I.w)}"><h2 lang="nl">${at ? `<small class="art">${at}</small> ` : ''}${esc(I.w)}</h2>${pl ? `<p class="dr-m faint">الجمع: ${LTR('de ' + pl)}</p>` : ''}<p class="dr-m">${LTR(I.A.ipa)} · <span class="ar1">${esc(I.A.syl.map(s => s.ar).join('-'))}</span></p><div style="background:var(--teal);border-radius:20px;padding:12px;margin:12px 0">${sylRow(I.A)}</div><p class="ctr" style="font:700 22px/1.6 var(--hf)">${esc(I.ar || 'لا ترجمة لهذه الكلمة في القاموس')}</p>${Dict.enW(I.w) ? `<p class="ctr eng1" lang="en">${esc(Dict.enW(I.w))}</p>` : ''}<div class="row c" style="margin-top:16px">${bt('wPlay', 'استماع', 'speaker-high', 'soft')}${bt('wSlow', 'ببطء', 'waveform', 'soft')}</div><div style="margin-top:16px">${bt('wGo', 'تدريب على نطقها', 'microphone', 'yel wide')}</div><div class="row c" style="margin-top:12px">${bt('wFav', S.srs[I.w] ? 'في كلماتي' : 'إضافة إلى كلماتي', S.srs[I.w] ? 'check-circle' : 'bookmark-simple', 'line sm')}</div></div>`); void d;
  Act.wFav = el => { if (S.srs[I.w]) { delete S.srs[I.w]; Store.save(); } else SRS.hit(I.w, true); el.innerHTML = ic(S.srs[I.w] ? 'check-circle' : 'bookmark-simple') + `<span>${S.srs[I.w] ? 'في كلماتي' : 'إضافة إلى كلماتي'}</span>`; };
  Act.wPlay = () => Voice.say(I.w); Act.wSlow = () => Voice.say(I.w, { slow: true }); Act.wGo = () => { Pan.close(true); Drill.open(I.w, {}); }; Voice.say(I.w);
}
