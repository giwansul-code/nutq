/* النواة — files, saved progress, dictionary, small helpers. */
if (![].at) for (const T of [Array, String]) Object.defineProperty(T.prototype, 'at', { value(n) { n = Math.trunc(n) || 0; return this[n < 0 ? this.length + n : n]; }, writable: true, configurable: true }); // phones before 2022
const Cloud = { push() {}, tts: null };
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pick = a => a[Math.floor(Math.random() * a.length)], shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sleep = ms => new Promise(r => setTimeout(r, ms)), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const LV = ['a1', 'a2'], LVN = { a1: 'مبتدئ', a2: 'أساسي' };
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayAdd = (s, n) => { const [y, m, d] = s.split('-').map(Number); return today(new Date(y, m - 1, d + n)); };
const num = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n % 100 >= 3 && n % 100 <= 10 ? `${n} ${few}` : `${n} ${many}`; // Arabic counting

/* الملفات */
/* the uploaded copy carries a mark (?a1b2c3d4) on every file of its own, so old and new code are never mixed */
const MARK = (() => { const s = document.querySelector('script[src*="js/core.js?"]'); return s ? '?' + s.src.split('?')[1] : ''; })();
const Files = (() => {
  const mem = new Map(); async function get(p) { for (let k = 0; ; k++) { try { const r = await fetch(/\.json$/.test(p) ? p + MARK : p); if (!r.ok) throw new Error(p + ' ' + r.status); return r; } catch (x) { if (k >= 2) throw x; await sleep(500 * (k + 1)); } } }
  const json = p => { if (!mem.has(p)) { const j = get(p).then(r => r.json()); mem.set(p, j); j.catch(() => mem.delete(p)); } return mem.get(p); };
  return { json, bin: async p => (await get(p)).arrayBuffer(), text: async p => (await get(p)).text() };
})();

/* الحالة المحفوظة */
const FRESH = () => ({ v: 1, at: 0, born: today(), lv: 'a1', placed: null, goal: 15, days: {}, done: {}, sk: { listen: 0, speak: 0, read: 0, write: 0, gram: 0, und: 0 }, srs: {}, hard: {}, mist: [], tests: [], stars: [], xp: 0, plan: null, set: { tr: false, im: false, accent: 'us', strict: 0, slow: .7, theme: 'auto', fx: true } });
let S = FRESH();
/* الأشخاص — several people on one phone, each with their own progress. The first person ('0') keeps the place used before names existed. */
const Users = {
  cur: '0', list: [],
  key(id = this.cur) { return id === '0' ? 'nutq-nl' : 'nutq-nl-u' + id; }, draft(id = this.cur) { return id === '0' ? 'nutq-nl-draft-' : 'nutq-nl-draft-u' + id + '-'; },
  load() { try { const j = JSON.parse(localStorage.getItem('nutq-users') || 'null'); if (j && Array.isArray(j.list) && j.list.length) { this.list = j.list.map(u => ({ id: String(u.id), n: this.clean(u.n) })); this.cur = this.list.some(u => u.id === j.cur) ? j.cur : this.list[0].id; } } catch { /* storage closed */ } },
  put() { try { localStorage.setItem('nutq-users', JSON.stringify({ cur: this.cur, list: this.list })); } catch { /* storage closed */ } },
  clean: n => String(n || '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20), get me() { return this.list.find(u => u.id === this.cur) || { id: this.cur, n: '' }; },
  peek(id) { if (id === this.cur) return S; try { return { ...FRESH(), ...Store.safe(JSON.parse(localStorage.getItem(this.key(id)) || '{}')) }; } catch { return FRESH(); } },
  to(id) { if (id === this.cur) return; if (S.at) Store.flush(); clearTimeout(Store.t); this.cur = id; this.put(); S = FRESH(); Store.load(); },
  add(n) { const mic = S.mic; let id = '0'; if (this.list.length) { id = String(Math.max(...this.list.map(u => +u.id || 0)) + 1); this.list.push({ id, n }); this.to(id); if (mic) { S.mic = mic; Store.flush(); } } else { this.list.push({ id, n }); this.put(); } },
  drop(id) { if (this.list.length < 2) return; if (id === this.cur) this.to(this.list.find(u => u.id !== id).id); this.list = this.list.filter(u => u.id !== id); this.put(); try { for (const k of [id === '0' ? 'nutq-2' : 'nutq-2-u' + id, id === '0' ? 'nutq-nl' : 'nutq-nl-u' + id, 'nutq-rate-u' + id]) localStorage.removeItem(k); const z = id === '0' ? /^nutq-(nl-)?draft-(?!u\d)/ : new RegExp('^nutq-(nl-)?draft-u' + id + '-'); for (const k of Object.keys(localStorage)) if (z.test(k)) localStorage.removeItem(k); } catch { /* storage closed */ } }
};
const Store = {
  load() { try { const j = JSON.parse(localStorage.getItem(Users.key()) || 'null'); if (j && j.v === 1) S = this.merge(j); } catch { /* storage closed */ } },
  safe(x) { return typeof x === 'string' ? x.replace(/[<>]/g, '') : Array.isArray(x) ? x.map(y => this.safe(y)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [this.safe(k), this.safe(v)])) : x; },   // progress can come from a pasted code: text only
  merge(j) { const f = FRESH(); j = this.safe(j); return { ...f, ...j, sk: { ...f.sk, ...j.sk }, set: { ...f.set, ...j.set } }; },
  save() { S.at = Date.now(); clearTimeout(this.t); this.t = setTimeout(() => this.flush(), 350); },
  flush() { clearTimeout(this.t); try { localStorage.setItem(Users.key(), JSON.stringify(S)); } catch { /* storage closed */ } Cloud.push(); }
};
addEventListener('pagehide', () => { if (S.at) Store.flush(); });

/* النقاط والأيام */
const Log = {
  day(d = today()) { return S.days[d] || (S.days[d] = { xp: 0, min: 0, n: 0 }); },
  xp(n, skill) { S.xp += n; const d = this.day(); d.xp += n; if (skill) S.sk[skill] = (S.sk[skill] || 0) + n; Store.save(); document.dispatchEvent(new CustomEvent('xp', { detail: n })); },
  done(id, score, skill, xp = 10) { const o = S.done[id]; S.done[id] = { s: Math.max(score, o ? o.s : 0), n: (o ? o.n : 0) + 1, t: today() }; this.day().n++; this.xp(o ? Math.ceil(xp / 2) : xp, skill); },
  streak() { let n = 0, d = today(); if (!(S.days[d] && S.days[d].xp)) d = dayAdd(d, -1); while (S.days[d] && S.days[d].xp) { n++; d = dayAdd(d, -1); } return n; },
  best() { let b = 0, c = 0, p = null; for (const d of Object.keys(S.days).filter(d => S.days[d].xp).sort()) { c = p && dayAdd(p, 1) === d ? c + 1 : 1; b = Math.max(b, c); p = d; } return b; },
  mistake(o) { if (S.mist.some(m => m.w === o.w && m.r === o.r)) return; S.mist.unshift({ ...o, t: today() }); S.mist.length = Math.min(S.mist.length, 200); Store.save(); }
};
{ let last = Date.now(); const beat = () => { const n = Date.now(); if (!document.hidden && n - last < 65000 && n - Log.act < 90000) { Log.day().min += (n - last) / 60000; Store.save(); } last = n; }; Log.act = 0; for (const e of ['pointerdown', 'keydown', 'scroll']) addEventListener(e, () => { Log.act = Date.now(); }, { passive: true }); setInterval(beat, 20000); }

/* المراجعة المتباعدة */
const SRS = {
  GAP: [0, 1, 3, 7, 16, 35, 90],
  hit(w, ok) { const c = S.srs[w] || { b: 0, d: today(), n: 0 }; c.b = ok ? Math.min(6, c.b + 1) : Math.max(0, c.b - 2); c.d = dayAdd(today(), this.GAP[c.b] || (ok ? 1 : 0)); c.n++; S.srs[w] = c; Store.save(); },
  due(n = 20) { const t = today(); return Object.keys(S.srs).filter(w => S.srs[w].d <= t).sort((a, b) => S.srs[a].b - S.srs[b].b || (S.srs[a].d < S.srs[b].d ? -1 : 1)).slice(0, n); },
  hard(w, keys) { const h = S.hard[w] || { n: 0, k: [] }; h.n++; h.k = [...new Set([...keys, ...h.k])].slice(0, 4); h.d = today(); h.ok = 0; S.hard[w] = h; Store.save(); },
  soft(w) { const h = S.hard[w]; if (!h) return; h.ok = (h.ok || 0) + 1; h.d = dayAdd(today(), h.ok * 2); if (h.ok >= 3) delete S.hard[w]; Store.save(); },
  hardDue() { const t = today(); return Object.keys(S.hard).filter(w => S.hard[w].d <= t).sort((a, b) => S.hard[b].n - S.hard[a].n); }
};

/* القاموس واللفظ — Dutch */
const Ph = createPhonetics();
const LET = 'A-Za-zÀ-ÖØ-öø-ÿ';
const bw = t => String(t).trim().replace(/^(de|het|een) (?=\S+$)/i, '');            // de naam → naam
const artOf = t => { const m = /^(de|het) \S+$/i.exec(String(t).trim()); return m ? m[1].toLowerCase() : ''; };
const Dict = (() => {
  let D = null, L = null, G = null, sym = null, raw = null, N = { a: {}, p: {} }, E = { s: {}, w: {} };
  async function init() {
    const [d, n, lx, en] = await Promise.all([Files.json('data/dict.json'), Files.json('data/nouns.json'), Files.json('data/lexicon.json'), Files.json('data/en.json').catch(() => null)]); if (en) E = en; D = d; N = n; raw = lx; sym = {}; [...lx.ab].forEach((c, i) => { sym[c] = lx.ph[i]; }); L = new Map(); let i = 0; for (const l of lx.w.split('\n')) { const s = l.indexOf(' '); L.set(l.slice(0, s), [l.slice(s + 1), i++]); }
    G = createGrammar({ known: w => L.has(w) || w in D, art: N.a, pl: N.p, words: () => Object.keys(D).filter(w => !w.includes(' ')), name: w => typeof Caps !== 'undefined' && Caps.m.has(w) });
  }
  const clean = w => w.toLowerCase().replace(/[’‘]/g, "'").replace(/^[^a-zà-öø-ÿ0-9]+(?!s$)|[^a-zà-öø-ÿ0-9]+$/g, '').replace(/^'+(?!s$)/, '');
  const ph = w => { const e = L.get(clean(w)); return e ? [...e[0]].map(c => sym[c]) : null; };
  function lemma(w) { // → the dictionary entry behind an inflected word
    if (D[w]) return w; if (N.p[w] && D[N.p[w]]) return N.p[w]; const t = [], sh = s => { if (/([bdfgklmnprst])\1$/.test(s)) t.push(s.slice(0, -1)); else { t.push(s); if (/[^aeiouy][aeou][bdfgklmnprstvz]$/.test(s)) t.push(s.slice(0, -1) + s.at(-2) + s.at(-1).replace('v', 'f').replace('z', 's')); t.push(s.replace(/v$/, 'f').replace(/z$/, 's')); } };
    const g = G && (G.FORM.get(w) || [])[0]; if (g) t.push(g[0]); const p = G && G.PART.get(w); if (p) t.push(p); const s = G && G.SF && G.SF.get(w); if (s) t.push(s[0] + s[1]);
    for (const e of ["'s", 's', 'en', 'e', 'er', 'ere', 'ste', 'st', 't', 'tje', 'je', 'jes', 'pje']) if (w.endsWith(e) && w.length > e.length + 2) sh(w.slice(0, -e.length)); return t.find(x => D[x]) || null;
  }
  function parts(w) { for (let i = 3; i <= w.length - 3; i++) { const a = w.slice(0, i), b = w.slice(i), x = D[a] || /s$/.test(a) && D[a.slice(0, -1)]; if (x && D[b] && (N.a[b] || N.p[b])) return `${x.split('،')[0]} + ${D[b].split('،')[0]}`; } return ''; }                 // huisdeur = huis + deur
  function ar(x) { const w = clean(bw(x)); if (!w) return ''; if (D[w]) return D[w]; const l = lemma(w); if (l) return D[l]; if (w.includes('-')) { const p = w.split('-').map(y => D[y] || D[lemma(y) || '']).filter(Boolean); if (p.length) return p.join(' + '); } return parts(w); }
  // English: the whole line when we have it, otherwise word by word
  function enW(x) { const w = clean(bw(x)); if (!w) return ''; if (E.w[w]) return E.w[w]; const l = lemma(w); if (l) return E.w[l] || ''; for (let i = 3; i <= w.length - 3; i++) { const a = w.slice(0, i), b = w.slice(i), y = D[a] ? a : /s$/.test(a) && D[a.slice(0, -1)] ? a.slice(0, -1) : ''; if (y && E.w[y] && E.w[b] && (N.a[b] || N.p[b])) return `${E.w[y].split(',')[0]} + ${E.w[b].split(',')[0]}`; } return ''; }
  function enOf(t) { const k = String(t).trim(); return E.s[k] || E.w[clean(k)] || (/\s/.test(bw(k)) ? '' : enW(k)); }
  // longest known phrases first, then single words
  function gloss(text, en) { const M = en ? E.w : D, one = en ? enW : ar; const t = text.match(/'s(?= )|[A-Za-zÀ-ÖØ-öø-ÿ]+(?:['’-][A-Za-zÀ-ÖØ-öø-ÿ]+)*|\d+|[^\sA-Za-zÀ-ÖØ-öø-ÿ\d]/g) || [], o = []; for (let i = 0; i < t.length;) { let k = Math.min(4, t.length - i), hit = 0; for (; k > 1; k--) { const p = t.slice(i, i + k).join(' ').toLowerCase(); if (M[p]) { o.push([t.slice(i, i + k).join(' '), M[p]]); hit = k; break; } } if (hit) { i += hit; continue; } if (/[a-zà-ÿ]/i.test(t[i])) o.push([t[i], one(t[i])]); i++; } return o; }
  // Arabic → Dutch: simple reverse search
  const strip = s => s.replace(/[\u064B-\u0652\u0670]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').trim(); let rev = null;
  function fromAr(q) { if (!rev) { rev = []; for (const k in D) for (const p of D[k].split(/[،,؛/()]/)) { const s = strip(p); if (s) rev.push([s, k]); } } const x = strip(q), y = x.replace(/^ال/, ''), r = []; for (const [s, k] of rev) { const v = s === x || s === y || s === 'ي' + y ? 3 : s.replace(/^ال/, '') === y ? 3 : s.split(' ').includes(x) || s.split(' ').includes(y) ? 2 : y.length > 3 && s.includes(y) ? 1 : 0; if (v) r.push([v * 1e6 - (L.get(k) || [0, 30000])[1], k]); } return [...new Map(r.sort((a, b) => b[0] - a[0]).map(z => [z[1], 1])).keys()].slice(0, 12); }
  const flat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function search(q) { const w = flat(bw(q.toLowerCase().trim())), o = []; if (!w) return o; for (const k in D) if (flat(k).startsWith(w)) o.push(k); o.sort((a, b) => (a === w ? -1 : b === w ? 1 : (L.get(a) || [0, 4e4])[1] - (L.get(b) || [0, 4e4])[1])); return o.slice(0, 12); }
  const alt = w => { const a = (raw.alt || {})[clean(w)]; return a ? a.split(' ').map(s => [...s].map(c => sym[c])) : null; };       // other correct ways to say it (werken / werke)
  return { init, enOf, enW, ar, ph, alt, clean, lemma, gloss, fromAr, search, art: w => { w = clean(bw(w)); return N.p[w] ? '' : N.a[w] || ''; }, plOf: w => Object.keys(N.p).find(k => N.p[k] === clean(bw(w))) || '', rank: w => (L.get(clean(w)) || [0, 1e6])[1], has: w => L.has(clean(w)) || clean(w) in D, inDict: w => clean(w) in D, get G() { return G; }, get D() { return D; } };
})();
const silentOf = () => [];                                                             // Dutch letters are nearly always said
const ukIPA = () => '';
const FN = new Set("de het een en of maar in op aan te om naar van met voor bij uit is ben bent zijn was waren ik je jij u hij ze zij we wij jullie me mij mijn jouw je uw zijn haar ons onze hun hem hen er dat dit die deze niet geen ook dan als want dus heb hebt heeft hebben had kan kun wil zal nog wel al door over tot 's t".split(' '));
const WEAK = {};
const toWords = t => t.replace(/[’‘]/g, "'").split(/\s+/).map(w => Dict.clean(w)).filter(w => /[a-zà-ÿ]/.test(w) || numSay(w));
const numSay = (() => { // 24 → vierentwintig
  const U = 'nul één twee drie vier vijf zes zeven acht negen tien elf twaalf dertien veertien vijftien zestien zeventien achttien negentien'.split(' '), T = 'twintig dertig veertig vijftig zestig zeventig tachtig negentig'.split(' ');
  const two = n => n < 20 ? U[n] : n % 10 ? U[n % 10].replace('één', 'een') + (/e$/.test(U[n % 10]) ? 'ën' : 'en') + T[(n / 10 | 0) - 2] : T[(n / 10 | 0) - 2], three = n => n < 100 ? two(n) : (n < 200 ? '' : U[n / 100 | 0] + ' ') + 'honderd' + (n % 100 ? ' ' + two(n % 100) : '');
  const card = n => n < 1000 ? three(n) : n >= 1100 && n < 2000 ? two(n / 100 | 0) + ' honderd' + (n % 100 ? ' ' + two(n % 100) : '') : n < 1e6 ? (n < 2000 ? '' : three(n / 1000 | 0) + ' ') + 'duizend' + (n % 1000 ? ' ' + three(n % 1000) : '') : null;
  return w => { const m = /^(\d{1,6})(e|de|ste)?$/.exec(w), h = /^(\d{1,2})[:.](\d\d)$/.exec(w); if (h) return card(+h[1]) + ' uur' + (+h[2] ? ' ' + card(+h[2]) : ''); return m ? card(+m[1]) : null; };
})();
function phonesOf(w) { const c = Dict.clean(w); if (numSay(c)) return numSay(c).split(' ').flatMap(x => Dict.ph(x) || Ph.guess(x)); if (c.includes('-') && !Dict.ph(c)) return c.split('-').filter(Boolean).flatMap(x => phonesOf(x)); return Dict.ph(c) || Ph.guess(c); }
const toSpec = t => toWords(t).map(w => ({ w, ph: phonesOf(w), fn: FN.has(w) }));
