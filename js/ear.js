/* الأذن — sound → features → words that were said (word-list search) and the sounds that were made (phone matrix). No page code here: runs in a worker or in Node. */
function createEar(cfg) {
  'use strict';
  // ---------------------------------------------------------------- features: 80 mel bands, 25/10 ms, evened out per band
  const N = 512, HOP = 160, WIN = 400, M = 80, SR = 16000;
  const h2m = f => f < 1000 ? f / (200 / 3) : 15 + Math.log(f / 1000) / (Math.log(6.4) / 27), m2h = m => m < 15 ? m * (200 / 3) : 1000 * Math.exp(Math.log(6.4) / 27 * (m - 15));
  const banks = []; { const top = h2m(SR / 2), f = Array.from({ length: M + 2 }, (_, i) => m2h(top * i / (M + 1))); for (let i = 0; i < M; i++) { const [a, c, b] = f.slice(i, i + 3), w = []; let st = -1; for (let k = 0; k <= N / 2; k++) { const x = k * SR / N, v = Math.max(0, Math.min((x - a) / (c - a), (b - x) / (b - c))) * 2 / (b - a); if (v > 0) { if (st < 0) st = k; while (w.length < k - st) w.push(0); w.push(v); } } banks.push([Math.max(0, st), Float64Array.from(w)]); } }
  const win = new Float64Array(N); for (let i = 0; i < WIN; i++) win[(N - WIN) / 2 + i] = .5 - .5 * Math.cos(2 * Math.PI * i / (WIN - 1));
  const cs = new Float64Array(N / 2), sn = new Float64Array(N / 2); for (let i = 0; i < N / 2; i++) { cs[i] = Math.cos(2 * Math.PI * i / N); sn[i] = Math.sin(2 * Math.PI * i / N); }
  const rev = new Uint16Array(N); for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < 9; b++) if (i >> b & 1) r |= 256 >> b; rev[i] = r; }
  const re = new Float64Array(N), im = new Float64Array(N);
  function fft() { for (let i = 0; i < N; i++) { const j = rev[i]; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let l = 2; l <= N; l <<= 1) { const h = l >> 1, s = N / l; for (let i = 0; i < N; i += l) for (let k = 0; k < h; k++) { const c = cs[k * s], d = -sn[k * s], a = i + k, b = a + h, x = re[b] * c - im[b] * d, y = re[b] * d + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
  function feat(x) { // → {T, d: Float32Array(80*T)} band after band
    const n = x.length, T = Math.max(1, Math.ceil(n / HOP)), d = new Float32Array(M * T), G = Math.log(2 ** -24); void G;
    for (let t = 0; t < T; t += 2) { // two real frames in one transform
      for (let i = 0; i < N; i++) { const p = t * HOP + i - N / 2, q = p + HOP; re[i] = win[i] && p >= 0 && p < n ? (x[p] - (p ? .97 * x[p - 1] : 0)) * win[i] : 0; im[i] = win[i] && t + 1 < T && q >= 0 && q < n ? (x[q] - (q ? .97 * x[q - 1] : 0)) * win[i] : 0; } fft();
      for (let b = 0; b < M; b++) { const [s, w] = banks[b]; let e = 0, g = 0; for (let i = 0; i < w.length; i++) { const k = s + i, j = (N - k) & (N - 1), ar = (re[k] + re[j]) / 2, ai = (im[k] - im[j]) / 2, br = (im[k] + im[j]) / 2, bi = (re[j] - re[k]) / 2; e += w[i] * (ar * ar + ai * ai); g += w[i] * (br * br + bi * bi); } d[b * T + t] = Math.log(e + 2 ** -24); if (t + 1 < T) d[b * T + t + 1] = Math.log(g + 2 ** -24); }
    }
    for (let b = 0; b < M; b++) { let m = 0, v = 0; for (let t = 0; t < T; t++) m += d[b * T + t]; m /= T; for (let t = 0; t < T; t++) v += (d[b * T + t] - m) ** 2; const s = Math.sqrt(v / Math.max(1, T - 1)) + 1e-5; for (let t = 0; t < T; t++) d[b * T + t] = (d[b * T + t] - m) / s; }
    return { T, d };
  }
  const PAD = 1600;
  function even(x) { let p = 0; for (let i = 0; i < x.length; i++) p = Math.max(p, Math.abs(x[i])); const g = p > 0 ? Math.min(30, .5 / p) : 1, o = new Float32Array(x.length + PAD * 2); for (let i = 0; i < x.length; i++) o[PAD + i] = x[i] * g; return o; }

  // ---------------------------------------------------------------- the word list as a letter tree
  const tok = cfg.tokens, BL = tok.length - 1, START = tok.map(t => t[0] === '▁'), CH = tok.map(t => [...t.replace('▁', '')].map(c => c === "'" ? 27 : c.charCodeAt(0) - 96)); // a=1 … z=26 '=27
  const NC = 28; let kids = new Int32Array(NC * 40000), wordAt = new Int32Array(40000).fill(-1), nodes = 1; const words = [], prior = [], index = new Map();
  const grow = () => { const a = new Int32Array(kids.length * 2); a.set(kids); kids = a; const b = new Int32Array(wordAt.length * 2).fill(-1); b.set(wordAt); wordAt = b; };
  function addWord(w, p) { if (index.has(w)) { const i = index.get(w); prior[i] = Math.max(prior[i], p); return; } let n = 0; for (let i = 0; i < w.length; i++) { const c = w[i] === "'" ? 27 : w.charCodeAt(i) - 96; if (c < 1 || c > 27) return; let k = kids[n * NC + c]; if (!k) { if ((nodes + 1) * NC >= kids.length) grow(); k = nodes++; kids[n * NC + c] = k; } n = k; } wordAt[n] = words.length; index.set(w, words.length); words.push(w); prior.push(p); }
  for (let i = 0; i < cfg.words.length; i++) addWord(cfg.words[i], -2.3 - Math.log(i + 8)); for (const w of cfg.extra || []) addWord(w, -10.5);
  const LMW = cfg.lmw ?? .3, INS = cfg.ins ?? .6, OOV = cfg.oov ?? -11, big = cfg.bigram || null;

  // ---------------------------------------------------------------- which words were said: search limited to real words
  // o.bias {word: bonus} · o.oov penalty for a word outside the list (names) → [{t:[words], s, k:[tokens]}]
  const add = (a, b) => a === -Infinity ? b : b === -Infinity ? a : a > b ? a + Math.log1p(Math.exp(b - a)) : b + Math.log1p(Math.exp(a - b));
  function search(lp, T, o = {}) {
    const V = tok.length, BEAM = o.beam || 24, bias = o.bias || {}, oov = o.oov ?? OOV;
    const close = (h) => { // finish the word being spelled → [text, extra score] or null
      if (!h.open) return ['', 0]; if (h.node < 0) return h.free.length > 1 && /[aeiouy]/.test(h.free) ? [h.free, oov * 1 - .3 * h.free.length] : null; const w = wordAt[h.node]; if (w < 0) return null; const x = words[w]; let p = prior[w]; if (big) p = big(h.w ? h.w.x : '<s>', x, p); return [x, LMW * p + INS + (bias[x] || 0)]; };
    // hypothesis: w linked list of finished words, node in the tree, last token, pb/pn = score ending in blank / not, l = word score so far
    let B = [{ key: '', w: null, open: false, node: 0, free: '', last: -1, pb: 0, pn: -Infinity, l: 0 }];
    for (let t = 0; t < T; t++) {
      const q = t * V, nx = new Map(), bl = lp[q + BL];
      const put = (key, mk, pb, pn) => { let h = nx.get(key); if (!h) { h = mk(); h.key = key; h.pb = h.pn = -Infinity; nx.set(key, h); } h.pb = add(h.pb, pb); h.pn = add(h.pn, pn); };
      let C = null; if (bl < -.0005) { C = []; for (let c = 0; c < BL; c++) if (lp[q + c] > -9) C.push(c); if (C.length > 28) C = C.sort((a, b) => lp[q + b] - lp[q + a]).slice(0, 28); }
      for (const h of B) {
        const tot = add(h.pb, h.pn); put(h.key, () => ({ ...h }), tot + bl, h.last >= 0 ? h.pn + lp[q + h.last] : -Infinity); if (!C) continue;
        for (const c of C) {
          const p = lp[q + c], base = (c === h.last ? h.pb : tot) + p; if (base === -Infinity) continue;
          let w = h.w, node = h.node, l = h.l, free = h.free, key;
          if (START[c]) { if (h.open) { const f = close(h); if (!f) continue; w = { x: f[0], prev: h.w, k: h.w ? h.w.k + ' ' + f[0] : f[0] }; l += f[1]; } node = 0; free = ''; } else if (!h.open && h.w === null && h.last < 0) { /* some first words come without the space mark */ } else if (!h.open) continue;
          let ok = true; for (const k of CH[c]) { if (k < 1 || k > 27) { ok = false; break; } if (node >= 0) node = kids[node * NC + k] || -1; } if (!ok) continue; free += tok[c].replace('▁', '');
          if (node === -1 && oov < -90) continue; key = (w ? w.k : '') + '|' + free + '|' + c + (node < 0 ? '?' : '');
          put(key, () => ({ w, open: true, node, free, last: c, l }), -Infinity, base);
        }
      }
      const L = [...nx.values()]; for (const h of L) { h.a = add(h.pb, h.pn); h.v = h.a + h.l + (h.node < 0 && h.open ? oov * .7 : 0); } L.sort((a, b) => b.v - a.v); B = L.slice(0, BEAM);
    }
    const R = new Map(); for (const h of B) { const f = close(h); if (!f) continue; const t = ((h.w ? h.w.k + ' ' : '') + f[0]).trim(), s = add(h.pb, h.pn) + h.l + f[1], a = add(h.pb, h.pn), e = R.get(t); if (e) { e.s = add(e.s, s); e.a = add(e.a, a); } else R.set(t, { t: t ? t.split(' ') : [], s, a }); }
    return [...R.values()].sort((a, b) => b.s - a.s).slice(0, o.n || 6);
  }
  function plain(lp, T) { const V = tok.length; let o = '', pv = -1; for (let t = 0; t < T; t++) { let b = 0, m = -Infinity; for (let c = 0; c < V; c++) if (lp[t * V + c] > m) { m = lp[t * V + c]; b = c; } if (b !== pv && b !== BL) o += tok[b]; pv = b; } return o.replace(/▁/g, ' ').trim(); }   // letters exactly as heard

  // how well do these words fit the letters that were heard? (every way of cutting them into pieces)
  let byFirst = null; function fits(lp, T, words) {
    const V = tok.length; if (!byFirst) { byFirst = new Map(); tok.forEach((x, i) => { if (i === BL || !x || x[0] === '<') return; const k = x[0]; if (!byFirst.has(k)) byFirst.set(k, []); byFirst.get(k).push([x, i]); }); }
    const s = words.map(w => '▁' + w).join(''), N = s.length, ed = [], into = Array.from({ length: N + 1 }, () => []); for (let i = 0; i < N; i++) for (const [x, c] of byFirst.get(s[i]) || []) if (s.startsWith(x, i)) { into[i + x.length].push(ed.length); ed.push([i, i + x.length, c]); }
    let b = new Float64Array(N + 1).fill(-Infinity), n = new Float64Array(ed.length).fill(-Infinity); b[0] = 0;
    for (let t = 0; t < T; t++) { const q = t * V, bl = lp[q + BL], nb = new Float64Array(N + 1), nn = new Float64Array(ed.length); for (let i = 0; i <= N; i++) { let v = b[i]; for (const k of into[i]) v = add(v, n[k]); nb[i] = v + bl; } for (let k = 0; k < ed.length; k++) { const [f, , c] = ed[k]; let v = add(n[k], b[f]); for (const j of into[f]) if (ed[j][2] !== c) v = add(v, n[j]); nn[k] = v + lp[q + c]; } b = nb; n = nn; }
    let r = b[N]; for (const k of into[N]) r = add(r, n[k]); return r;
  }

  // ---------------------------------------------------------------- which sounds were made: CTC over phones
  const VOW = new Set('AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW'.split(' ')), bare = p => p.replace(/\d$/, ''), isV = p => VOW.has(bare(p));
  const PH = []; const ID = {}; (cfg.phones || []).forEach((p, i) => { const b = bare(p); if (!(b in ID)) { ID[b] = PH.length; PH.push(b); } void i; }); const NP = PH.length;
  function phones(raw, T) { // raw [T × cfg.phones] log-probabilities → {T, lp [T × NP]} with both stresses of a vowel added together; st = how stressed
    const V = cfg.phones.length, lp = new Float32Array(T * NP).fill(-Infinity), to = cfg.phones.map(p => ID[bare(p)]); for (let t = 0; t < T; t++) for (let c = 0; c < V; c++) { const k = t * NP + to[c]; lp[k] = add(lp[k], raw[t * V + c]); } return { T, lp, raw };
  }
  function score(e, ph, t0 = 0, t1 = e.T) { // all the ways of saying ph between two frames
    const U = ph.length, ids = ph.map(p => ID[bare(p)]), lp = e.lp; let nb = new Float64Array(U + 1).fill(-Infinity), b = new Float64Array(U + 1).fill(-Infinity); b[0] = 0;
    for (let t = t0; t < t1; t++) { const q = t * NP, bl = lp[q]; for (let u = U; u > 0; u--) { const c = ids[u - 1], x = lp[q + c]; let s = add(nb[u], b[u - 1]); if (u > 1 && ids[u - 2] !== c) s = add(s, nb[u - 1]); const o = nb[u]; nb[u] = s + x; b[u] = add(b[u], o) + bl; } b[0] += bl; }
    return add(b[U], nb[U]);
  }
  function align(e, ph) { // best path → at: strongest frame of every phone, fr/to: its first and last frame
    const U = ph.length, S = 2 * U + 1, T = e.T, lp = e.lp, ids = new Array(S).fill(0); ph.forEach((p, i) => { ids[2 * i + 1] = ID[bare(p)]; }); let a = new Float64Array(S).fill(-Infinity); const bp = new Uint8Array(T * S); a[0] = lp[0]; if (S > 1) a[1] = lp[ids[1]];
    for (let t = 1; t < T; t++) { const n = new Float64Array(S).fill(-Infinity), q = t * NP; for (let s = Math.max(0, S - 2 * (T - t)); s < S; s++) { let m = a[s], k = 0; if (s && a[s - 1] > m) { m = a[s - 1]; k = 1; } if (s > 1 && ids[s] && ids[s] !== ids[s - 2] && a[s - 2] > m) { m = a[s - 2]; k = 2; } n[s] = m + lp[q + ids[s]]; bp[t * S + s] = k; } a = n; }
    let s = S > 1 && a[S - 2] > a[S - 1] ? S - 2 : S - 1; const ll = a[s], at = new Array(U).fill(0), fr = new Array(U).fill(0), to = new Array(U).fill(0), best = new Array(U).fill(-Infinity); for (let t = T - 1; t >= 0; t--) { if (s & 1) { const u = s >> 1, v = lp[t * NP + ids[s]]; if (v > best[u]) { best[u] = v; at[u] = t; } if (!to[u]) to[u] = t + 1; fr[u] = t; } s -= bp[t * S + s]; } return { ll, at, fr, to };
  }
  function decode(e) { let ll = 0, pv = 0; const ph = []; for (let t = 0; t < e.T; t++) { const q = t * NP; let b = 0; for (let c = 1; c < NP; c++) if (e.lp[q + c] > e.lp[q + b]) b = c; ll += e.lp[q + b]; if (b && b !== pv) ph.push({ p: PH[b], t, c: Math.exp(e.lp[q + b]) }); pv = b; } return { ph, ll }; }
  function stress(e, at, p) { const i = cfg.phones.indexOf(bare(p) + '0'), j = cfg.phones.indexOf(bare(p) + '1'), V = cfg.phones.length; if (i < 0 || j < 0) return .5; const a = e.raw[at * V + i], b = e.raw[at * V + j]; return 1 / (1 + Math.exp(a - b)); }
  return { feat, even, PAD, search, plain, phones, score, align, decode, stress, bare, isV, addWord, has: w => index.has(w), frame: .02, PH, fits };
}
if (typeof module !== 'undefined') module.exports = { createEar };
