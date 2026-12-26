/* النواة — files, saved progress, dictionary, small helpers. */
if (![].at) for (const T of [Array, String]) Object.defineProperty(T.prototype, 'at', { value(n) { n = Math.trunc(n) || 0; return this[n < 0 ? this.length + n : n]; }, writable: true, configurable: true }); // phones before 2022
const Cloud = { push() {}, tts: null };
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pick = a => a[Math.floor(Math.random() * a.length)], shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sleep = ms => new Promise(r => setTimeout(r, ms)), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const LV = ['a1', 'a2', 'b1', 'b2', 'c1'], LVN = { a1: 'مبتدئ', a2: 'أساسي', b1: 'متوسط', b2: 'فوق المتوسط', c1: 'متقدم' };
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
  key(id = this.cur) { return id === '0' ? 'nutq-2' : 'nutq-2-u' + id; }, draft(id = this.cur) { return id === '0' ? 'nutq-draft-' : 'nutq-draft-u' + id + '-'; },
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

/* القاموس واللفظ */
const Ph = createPhonetics();
const Dict = (() => {
  let D = null, L = null, R = null, G = null, sym = null, raw = null, names = {};
  const IRR = {}; const SMALL = { "'m": 'am', "'re": 'are', "'ve": 'have', "'ll": 'will', "n't": 'not', "'d": 'would / had', "'s": 'is / has / للملكية' };
  async function init() { const [d, pos, lx] = await Promise.all([Files.json('data/dict.json'), Files.json('data/pos.json'), Files.json('data/lexicon.json'), accent().catch(() => {})]); D = d; raw = lx; sym = {}; [...lx.ab].forEach((c, i) => { sym[c] = lx.ph[i]; }); L = new Map(); let i = 0; for (const l of lx.w.split('\n')) { const s = l.indexOf(' '); L.set(l.slice(0, s), [l.slice(s + 1), i++]); }
    G = createGrammar({ pos, phones: w => ph(w), known: w => L.has(w) || w in D, rank: w => (L.get(w) || [0, 1e6])[1] }); for (const b in G.IRR) for (const f of G.IRR[b]) if (!IRR[f]) IRR[f] = b; Object.assign(IRR, { was: 'be', were: 'be', is: 'be', am: 'be', are: 'be', been: 'be', being: 'be', has: 'have', does: 'do', did: 'do', done: 'do', children: 'child', men: 'man', women: 'woman', people: 'person', feet: 'foot', teeth: 'tooth', mice: 'mouse', wives: 'wife', lives: 'life', knives: 'knife', leaves: 'leaf', better: 'good', best: 'good', worse: 'bad', worst: 'bad' }); }
  const clean = w => w.toLowerCase().replace(/[’‘]/g, "'").replace(/^[^a-zé0-9]+|[^a-zé0-9]+$/g, '');
  // ---- British sounds: only the words that differ. ph.gb = what to show for a sound that has no letter of its own in the American set (ɒ, ɪə, eə, ʊə)
  let K = null, ks = null, kp = null; const uk = () => !!K && S.set.accent === 'uk', STD = { OH: 'AA', IA: 'IH', EA: 'EH', UA: 'UH' };
  async function accent() { if (S.set.accent !== 'uk' || K) return; await (kp = kp || Files.json('data/uk.json').then(j => { ks = {}; [...j.ab].forEach((c, i) => { const p = j.ph[i], b = p.replace(/\d$/, ''); ks[c] = STD[b] ? [STD[b] + p.slice(-1), b] : [p, '']; }); const m = new Map(); for (const l of j.w.split('\n')) { const s = l.indexOf(' '); m.set(l.slice(0, s), l.slice(s + 1)); } K = m; }).catch(x => { kp = null; throw x; })); }
  const us = w => { const e = L.get(clean(w)); return e ? [...e[0]].map(c => sym[c]) : null; };
  const ph = w => { if (!uk()) return us(w); const e = K.get(clean(w)); if (e == null) { const p = us(w); if (p) p.gb = p.map(() => ''); return p; } const q = [...e].map(c => ks[c]), p = q.map(x => x[0]); p.gb = q.map(x => x[1]); return p; };
  function lemma(w) { // → the dictionary entry behind an inflected word
    if (D[w]) return w; if (IRR[w] && D[IRR[w]]) return IRR[w]; const t = [];
    if (/ies$/.test(w)) t.push(w.slice(0, -3) + 'y'); if (/es$/.test(w)) t.push(w.slice(0, -2)); if (/s$/.test(w)) t.push(w.slice(0, -1)); if (/ied$/.test(w)) t.push(w.slice(0, -3) + 'y'); if (/ed$/.test(w)) t.push(w.slice(0, -1), w.slice(0, -2), w.slice(0, -3)); if (/ing$/.test(w)) t.push(w.slice(0, -3), w.slice(0, -3) + 'e', w.slice(0, -4)); if (/ier$/.test(w)) t.push(w.slice(0, -3) + 'y'); if (/iest$/.test(w)) t.push(w.slice(0, -4) + 'y'); if (/er$/.test(w)) t.push(w.slice(0, -1), w.slice(0, -2), w.slice(0, -3)); if (/est$/.test(w)) t.push(w.slice(0, -2), w.slice(0, -3), w.slice(0, -4)); if (/ly$/.test(w)) t.push(w.slice(0, -2), w.slice(0, -3) + 'y', w.slice(0, -1) + 'e'); if (/'s$|s'$/.test(w)) t.push(w.replace(/'s$|s'$/, ''), w.replace(/s'$/, 's')); if (/^un/.test(w)) t.push(w.slice(2)); if (/ness$/.test(w)) t.push(w.slice(0, -4), w.slice(0, -5) + 'y');
    return t.find(x => D[x]) || null;
  }
  function ar(x) { // Arabic meaning of one word (or a known phrase)
    const w = clean(x); if (!w) return ''; if (D[w]) return D[w]; const m = /^(.+?)(n't|'(?:m|re|ve|ll|d|s))$/.exec(w); if (m) { const h = { ca: 'can', wo: 'will', sha: 'shall' }[m[1]] || m[1], a = D[h] || D[lemma(h) || ''] || ''; if (a) return a + ' + ' + (m[2] === "n't" ? 'نفي (not)' : SMALL[m[2]]); }
    const l = lemma(w); if (l) return D[l]; if (w.includes('-')) { const p = w.split('-').map(y => D[y] || D[lemma(y) || '']).filter(Boolean); if (p.length) return p.join(' + '); } return '';
  }
  // longest known phrases first, then single words
  function gloss(text) { const t = text.match(/[A-Za-zé'’-]+|\d+|[^\sA-Za-z\d]/g) || [], o = []; for (let i = 0; i < t.length;) { let k = Math.min(4, t.length - i), hit = 0; for (; k > 1; k--) { const p = t.slice(i, i + k).join(' ').toLowerCase(); if (D[p]) { o.push([t.slice(i, i + k).join(' '), D[p]]); hit = k; break; } } if (hit) { i += hit; continue; } if (/[A-Za-z]/.test(t[i])) o.push([t[i], ar(t[i])]); i++; } return o; }
  // Arabic → English: simple reverse search
  const strip = s => s.replace(/[\u064B-\u0652\u0670]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').trim(); let rev = null;
  function fromAr(q) { if (!rev) { rev = []; for (const k in D) for (const p of D[k].split(/[،,؛/()]/)) { const s = strip(p); if (s) rev.push([s, k]); } } const x = strip(q), y = x.replace(/^ال/, ''), r = []; for (const [s, k] of rev) { const v = s === x || s === y || s === 'ي' + y ? 3 : s.replace(/^ال/, '') === y ? 3 : s.split(' ').includes(x) || s.split(' ').includes(y) ? 2 : y.length > 3 && s.includes(y) ? 1 : 0; if (v) r.push([v * 1e6 - (L.get(k) || [0, 30000])[1], k]); } return [...new Map(r.sort((a, b) => b[0] - a[0]).map(z => [z[1], 1])).keys()].slice(0, 12); }
  function search(q) { const w = q.toLowerCase().trim(), o = []; if (!w) return o; for (const k in D) if (k.startsWith(w)) o.push(k); o.sort((a, b) => (a === w ? -1 : b === w ? 1 : (L.get(a) || [0, 4e4])[1] - (L.get(b) || [0, 4e4])[1])); return o.slice(0, 12); }
  const alt0 = w => { const a = (raw.alt || {})[clean(w)]; return a ? a.split(' ').map(s => [...s].map(c => sym[c])) : null; };
  const alt = w => { if (!uk()) return alt0(w); const p = ph(w); if (!p) return null; const gb = p.gb, two = { IA: ['IH', 'AH0'], EA: ['EH', 'AH0'], UA: ['UH', 'AH0'] }, soft = p.flatMap((x, i) => two[gb[i]] ? [x, two[gb[i]][1]] : x === 'ER0' ? ['AH0'] : [x]), o = new Map(); for (const q of [soft, p.map((x, i) => gb[i] === 'OH' ? 'AO' + x.slice(-1) : x), us(w), ...(alt0(w) || [])]) if (q) o.set(q.join(' '), [...q]); o.delete(p.join(' ')); return o.size ? [...o.values()] : null; };       // other correct ways to say it (American / British)
  return { init, accent, ar, ph, alt, clean, lemma, gloss, fromAr, search, rank: w => (L.get(clean(w)) || [0, 1e6])[1], has: w => L.has(clean(w)) || clean(w) in D, inDict: w => clean(w) in D, get G() { return G; }, get D() { return D; } };
})();

/* الحروف الصامتة التي قد تُلفظ خطأً: [رقم الصوت، الإضافة، قبل/بعد، الحرف] */
function silentOf(word, ph) {
  const w = word.toLowerCase(), o = [], at = p => ph.findIndex(x => x === p), has = p => ph.includes(p), add = (i, r, s, l) => { if (i >= 0) o.push([i, r, s, l]); };
  if (/^kn/.test(w) && ph[0] === 'N') add(0, 'K AH0', 'before', 'k'); if (/^wr/.test(w) && ph[0] === 'R') add(0, 'W', 'before', 'w'); if (/^gn/.test(w) && ph[0] === 'N') add(0, 'G AH0', 'before', 'g'); if (/^ps/.test(w) && ph[0] === 'S') add(0, 'P', 'before', 'p'); if (/^(hour|honest|hono|heir)/.test(w) && ph[0] !== 'HH') add(0, 'HH', 'before', 'h');
  if (/mb(s|ed|ing|er|ers)?$/.test(w) && !has('B') || /tomb|comb|plumb/.test(w)) add(ph.lastIndexOf('M'), 'B', 'after', 'b'); if (/(a|o)lk/.test(w) && !has('L')) add(at('K'), 'L', 'before', 'l'); if (/a(lf|lm|lv)/.test(w) && !has('L')) add(ph.findIndex(x => x === 'F' || x === 'M' || x === 'V'), 'L', 'before', 'l'); if (/(c|sh|w)ould/.test(w)) add(at('D'), 'L', 'before', 'l');
  if (/bt/.test(w) && !has('B')) add(at('T'), 'B', 'before', 'b'); if (/st(en|le|ener)/.test(w) && !has('T')) add(at('S'), 'T', 'after', 't'); if (/^(is|ais)l/.test(w) && !has('S')) add(at('L'), 'S', 'before', 's'); if (/(eign|ign|aign)/.test(w) && !has('G')) add(at('N'), 'G', 'before', 'g'); if (w === 'wednesday') add(at('Z'), 'D AH0', 'before', 'd'); if (/^sword/.test(w)) add(0, 'W', 'after', 'w'); if (w === 'answer') add(at('S'), 'W', 'after', 'w'); if (/^two/.test(w)) add(0, 'W', 'after', 'w'); if (/^who(m|se)?$/.test(w)) add(0, 'W', 'before', 'w'); if (/receipt|cupboard/.test(w) && w !== 'cupboard') add(at('T'), 'P', 'before', 'p'); if (/muscle/.test(w)) add(at('S'), 'K', 'after', 'c'); if (/(autumn|column|hymn)/.test(w)) add(ph.lastIndexOf('M'), 'N', 'after', 'n');
  return o;
}
/* British symbols of the recording → IPA */
const ONSET = /(?:s[ptk][ɹljw]|s[ptkmnlwf]|[pbtdkɡfθʃ][ɹl]|[tdkɡsθhpbfmvn]j|[tdkɡsθ]w|[bdfɡhjklmnpɹstvwzðʃʒθʧʤ])$/;
const stressUp = p => p.split(' ').map(w => w.replace(/([bdfɡhjklmnpɹstvwzðŋʃʒθʧʤ]+)([ˈˌ])/g, (m, c, st, at) => { if (at === 0) return st + c; const o = ONSET.exec(c); return o ? c.slice(0, o.index) + st + o[0] : c + st; })).join(' '); // stress mark goes before the syllable
const ukIPA = p => p ? '/' + stressUp(p.replace(/\.$/, '')).replace(/[AIWYQOʤʧᵊᵻTɹ]/g, c => ({ A: 'eɪ', I: 'aɪ', W: 'aʊ', Y: 'ɔɪ', Q: 'əʊ', O: 'əʊ', ʤ: 'dʒ', ʧ: 'tʃ', ᵊ: 'ə', ᵻ: 'ɪ', T: 't', ɹ: 'r' })[c]).replace(/ɛ/g, 'e') + '/' : '';
const FN = new Set("a an the to of and in on at is am are was were be been it he she we they you i my your his her our their for with as or but so do does did can could will would have has had this that from by not me him them us there it's i'm i've i'll i'd he's she's you're we're they're don't doesn't didn't that's isn't aren't wasn't can't won't if than then up out just".split(' '));
const WEAK = { a: 'AH0', the: 'DH AH0', to: 'T AH0', and: 'AH0 N D', of: 'AH0 V', for: 'F ER0', at: 'AH0 T', can: 'K AH0 N', from: 'F R AH0 M' };
const toWords = t => t.replace(/[’‘]/g, "'").split(/\s+/).map(w => Dict.clean(w)).filter(w => /[a-z]/.test(w) || numSay(w));
const numSay = (() => { // 1995 → nineteen ninety five, 5th → fifth
  const U = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), T = 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' '), ORD = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
  const two = n => n < 20 ? U[n] : T[(n / 10 | 0) - 2] + (n % 10 ? ' ' + U[n % 10] : ''), three = n => n < 100 ? two(n) : U[n / 100 | 0] + ' hundred' + (n % 100 ? ' ' + two(n % 100) : '');
  const card = n => n >= 1100 && n < 2000 || n >= 2010 && n < 2100 ? two(n / 100 | 0) + (n % 100 ? (n % 100 < 10 ? ' oh ' : ' ') + two(n % 100) : ' hundred') : n < 1000 ? n === 100 ? 'one hundred' : three(n) : n < 1e6 ? three(n / 1000 | 0) + ' thousand' + (n % 1000 ? ' ' + three(n % 1000) : '') : null;
  return w => { const m = /^(\d{1,6})(st|nd|rd|th)?$/.exec(w); if (!m) return null; const c = card(+m[1]); if (!c || !m[2]) return c; const a = c.split(' '), z = a.pop(); return [...a, ORD[z] || (z.endsWith('y') ? z.slice(0, -1) + 'ieth' : z + 'th')].join(' '); };
})();
function phonesOf(w) { const c = Dict.clean(w); if (numSay(c)) return numSay(c).split(' ').flatMap(x => Dict.ph(x) || []); if (c.includes('-') && !Dict.ph(c)) return c.split('-').flatMap(x => phonesOf(x)); return Dict.ph(c) || Ph.guess(c); }
const toSpec = t => toWords(t).map(w => ({ w, ph: WEAK[w] ? WEAK[w].split(' ') : phonesOf(w), fn: FN.has(w) }));
