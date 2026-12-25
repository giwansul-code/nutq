/* الأذن الهولندية — sound → features → words that were said and the sounds that were made. No page code here: runs in a worker or in Node.
   The model (Vosk small Dutch) gives, every 30 ms, a score for each "sound after another sound": one output for its first frame, one for the rest. */
function createEar(cfg) {
  'use strict';
  // ---------------------------------------------------------------- features: 20 cepstra, 25/10 ms, as Kaldi makes them
  const N = 512, HOP = 160, WIN = 400, NM = 40, NC = 20, SR = 16000, mel = f => 1127 * Math.log(1 + f / 700);
  const win = Float64Array.from({ length: WIN }, (_, i) => (.5 - .5 * Math.cos(2 * Math.PI * i / (WIN - 1))) ** .85), banks = [];
  { const lo = mel(20), d = (mel(7600) - lo) / (NM + 1); for (let b = 0; b < NM; b++) { const l = lo + b * d, c = l + d, r = c + d, w = []; let st = -1; for (let k = 0; k < N / 2; k++) { const m = mel(k * SR / N); if (m > l && m < r) { if (st < 0) st = k; w.push(m <= c ? (m - l) / d : (r - m) / d); } } banks.push([st, Float64Array.from(w)]); } }
  const DCT = Array.from({ length: NC }, (_, k) => Float64Array.from({ length: NM }, (_, n) => (k ? Math.sqrt(2 / NM) * Math.cos(Math.PI / NM * (n + .5) * k) : Math.sqrt(1 / NM)) * (1 + 11 * Math.sin(Math.PI * k / 22))));
  const cs = new Float64Array(N / 2), sn = new Float64Array(N / 2); for (let i = 0; i < N / 2; i++) { cs[i] = Math.cos(2 * Math.PI * i / N); sn[i] = Math.sin(2 * Math.PI * i / N); }
  const rev = new Uint16Array(N); for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < 9; b++) if (i >> b & 1) r |= 256 >> b; rev[i] = r; }
  const re = new Float64Array(N), im = new Float64Array(N);
  function fft() { for (let i = 0; i < N; i++) { const j = rev[i]; if (i < j) { const t = re[i]; re[i] = re[j]; re[j] = t; } im[i] = 0; } for (let l = 2; l <= N; l <<= 1) { const h = l >> 1, s = N / l; for (let i = 0; i < N; i += l) for (let k = 0; k < h; k++) { const c = cs[k * s], d = -sn[k * s], a = i + k, b = a + h, x = re[b] * c - im[b] * d, y = re[b] * d + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
  const LC = 27, RC = 15;                                                     // the model looks this many frames back and ahead
  function feat(x) { // → {T: rows for the model, n: frames of sound, d}
    const n = Math.max(1, Math.floor((x.length - WIN) / HOP) + 1), c = new Float32Array(n * NC), E = new Float64Array(NM);
    for (let t = 0; t < n; t++) {
      let m = 0; for (let i = 0; i < WIN; i++) { re[i] = Math.round((x[t * HOP + i] || 0) * 32767); m += re[i]; } m /= WIN; for (let i = 0; i < WIN; i++) re[i] -= m;
      for (let i = WIN - 1; i > 0; i--) re[i] -= .97 * re[i - 1]; re[0] -= .97 * re[0]; for (let i = 0; i < WIN; i++) re[i] *= win[i]; for (let i = WIN; i < N; i++) re[i] = 0; fft();
      for (let b = 0; b < NM; b++) { const [s, w] = banks[b]; let e = 0; for (let i = 0; i < w.length; i++) e += w[i] * (re[s + i] ** 2 + im[s + i] ** 2); E[b] = Math.log(Math.max(e, 1.1920929e-7)); }
      for (let k = 0; k < NC; k++) { let s = 0; const D = DCT[k]; for (let b = 0; b < NM; b++) s += D[b] * E[b]; c[t * NC + k] = s; }
    }
    const T = n + LC + RC, d = new Float32Array(T * NC); for (let t = 0; t < T; t++) { const q = Math.min(n - 1, Math.max(0, t - LC)) * NC; d.set(c.subarray(q, q + NC), t * NC); } return { T, n, d };
  }
  const EDGE = cfg.edge ?? 5, PAD = 4000, DITHER = cfg.dither ?? 2e-3, iv = Float32Array.from(cfg.iv), ivec = T => { const o = new Float32Array(T * iv.length); for (let t = 0; t < T; t++) o.set(iv, t * iv.length); return o; };
  function even(x) { let p = 0; for (let i = 0; i < x.length; i++) p = Math.max(p, Math.abs(x[i])); const g = p > 0 ? Math.min(30, .35 / p) : 1, o = new Float32Array(x.length + PAD * 2); for (let i = 0; i < x.length; i++) o[PAD + i] = x[i] * g; let r = 7; for (let i = 0; i < o.length; i++) { r = r * 16807 % 2147483647; o[i] += (r / 2147483647 - .5) * DITHER; } return o; }   // never digital silence: the model has not seen it
  const V = cfg.pdfs || 2264, FIRST = LC / 3;
  function matrix(raw, rows, n) { const T = Math.min(rows - FIRST, Math.ceil(n / 3)), lp = new Float32Array(T * V); for (let t = 0; t < T; t++) { const q = (t + FIRST) * V, o = t * V; let m = -Infinity, s = 0; for (let i = 0; i < V; i++) if (raw[q + i] > m) m = raw[q + i]; for (let i = 0; i < V; i++) s += Math.exp(raw[q + i] - m); m += Math.log(s); for (let i = 0; i < V; i++) lp[o + i] = raw[q + i] - m; } return { T, lp }; }

  // ---------------------------------------------------------------- sounds. A unit is a sound and its place in the word: 4 × sound + 0 first, 1 last, 2 inside, 3 alone. before: 0 silence, unit + 1 otherwise
  const b64 = s => { const u = typeof atob === 'function' ? Uint8Array.from(atob(s), c => c.charCodeAt(0)) : new Uint8Array(Buffer.from(s, 'base64')); return new Uint16Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.length)); };
  const TAB = b64(cfg.tab), PR = Uint16Array.from(cfg.prs), [SF, SS] = cfg.sil, ID = cfg.nm, PH = Object.keys(ID), NU = 152, bare = p => p.replace(/\d$/, '');
  const VOW = new Set('AA A EE E IE I OO O OE UU U EU UI IJ OU AX'.split(' ')), isV = p => VOW.has(bare(p)), NAME = []; for (const k in ID) if (!NAME[ID[k]]) NAME[ID[k]] = k;
  const G2 = 12, pair = (before, u) => TAB[before * NU + u] * 2, alt = u => u >> 2 === ID.G ? 4 * G2 + (u & 3) : -1;                         // the g may have voice or not: both are right
  const units = (ph, own) => ph.map((p, i) => { const b = i === 0 || own && own[i - 1] !== own[i], z = i === ph.length - 1 || own && own[i + 1] !== own[i]; return 4 * ID[bare(p)] + (b ? z ? 3 : 0 : z ? 1 : 2); });
  const add = (a, b) => a === -Infinity ? b : b === -Infinity ? a : a > b ? a + Math.log1p(Math.exp(b - a)) : b + Math.log1p(Math.exp(a - b));
  function row(e, before, u, t0, t1) { // scores of one sound over time: [first frame, the rest]
    const k = pair(before, u), a = PR[k], b = PR[k + 1], z = alt(u), n = t1 - t0, f = new Float64Array(n), s = new Float64Array(n), lp = e.lp; for (let t = 0; t < n; t++) { f[t] = lp[(t + t0) * V + a]; s[t] = lp[(t + t0) * V + b]; }
    if (z >= 0) { const k2 = pair(before, z), a2 = PR[k2], b2 = PR[k2 + 1]; for (let t = 0; t < n; t++) { f[t] = Math.max(f[t], lp[(t + t0) * V + a2]); s[t] = Math.max(s[t], lp[(t + t0) * V + b2]); } } return [f, s];
  }
  const rest = (e, t0, t1, z = 3) => { const n = t1 - t0, r = new Float64Array(n); for (let t = 0; t < n; t++) { const q = (t + t0) * V; let m = -Infinity; for (let i = 0; i < V; i++) if (e.lp[q + i] > m) m = e.lp[q + i]; r[t] = Math.max(e.lp[q + SF], e.lp[q + SS], m - z); } return r; };   // silence or noise around the words
  function score(e, ph, t0 = 0, t1 = e.T, own = ph.own) { // all the ways of saying ph between two frames
    const n = t1 - t0, U = ph.length; if (n < 1) return -99; const q = rest(e, t0, t1, EDGE); if (!U) return q.reduce((a, b) => a + b, 0); const un = units(ph, own), R = un.map((u, i) => row(e, i ? un[i - 1] + 1 : 0, u, t0, t1)); let d = new Float64Array(U + 2).fill(-Infinity), d2 = new Float64Array(U + 2); d[0] = q[0]; d[1] = R[0][0][0];
    for (let t = 1; t < n; t++) { d2[0] = d[0] + q[t]; for (let u = 1; u <= U; u++) { const r = R[u - 1]; d2[u] = add(d[u] + r[1][t], d[u - 1] + r[0][t]); } d2[U + 1] = add(d[U + 1], d[U]) + q[t]; [d, d2] = [d2, d]; } return Math.max(-9e3, add(d[U], d[U + 1]));
  }
  function align(e, ph) { // best path → at: middle frame of every sound, fr/to: its first and last frame. silence may come between words (ph.own)
    const U = ph.length, own = ph.own, un = units(ph, own), T = e.T, q = rest(e, 0, T), S = 2 * U + 1, R = un.map((u, i) => row(e, i ? un[i - 1] + 1 : 0, u, 0, T)), R0 = un.map((u, i) => i && own && own[i - 1] !== own[i] ? row(e, 0, u, 0, T) : null); let a = new Float64Array(S).fill(-Infinity); const bp = new Uint8Array(T * S); a[0] = q[0]; a[1] = R[0][0][0];
    for (let t = 1; t < T; t++) { const n = new Float64Array(S).fill(-Infinity); for (let s = 0; s < S; s++) { let m, k = 0; if (s & 1) { const u = s >> 1; m = a[s] + R[u][1][t]; if (u && a[s - 2] + R[u][0][t] > m) { m = a[s - 2] + R[u][0][t]; k = 2; } const f = u ? R0[u] : R[0]; if (f && a[s - 1] + f[0][t] > m) { m = a[s - 1] + f[0][t]; k = 1; } } else { if (s && s < S - 1 && !(own && own[(s >> 1) - 1] !== own[s >> 1])) continue; m = a[s] + q[t]; if (s && a[s - 1] + q[t] > m) { m = a[s - 1] + q[t]; k = 1; } } n[s] = m; bp[t * S + s] = k; } a = n; }
    let s = a[S - 2] > a[S - 1] ? S - 2 : S - 1; const ll = a[s], fr = new Array(U).fill(0), to = new Array(U).fill(0); for (let t = T - 1; t >= 0; t--) { if (s & 1) { const u = s >> 1; if (!to[u]) to[u] = t + 1; fr[u] = t; } s -= bp[t * S + s]; } return { ll, at: fr.map((f, i) => (f + to[i]) >> 1), fr, to };
  }
  // the sounds of a language follow each other in some orders more than in others
  const NB = 38, FOL = new Float64Array((NB + 1) * (NB + 1)).fill(.3); const prs = cfg.prons.map(s => s.split('/').map(p => Array.from(p, c => c.charCodeAt(0) - 48)));
  { cfg.words.forEach((w, i) => { const k = 1 / (1 + i / 300), p = prs[i][0]; let a = NB; for (const b of p) { FOL[a * (NB + 1) + b] += k; a = b; } FOL[a * (NB + 1) + NB] += k; }); for (let a = 0; a <= NB; a++) { let s = 0; for (let b = 0; b <= NB; b++) s += FOL[a * (NB + 1) + b]; for (let b = 0; b <= NB; b++) FOL[a * (NB + 1) + b] = Math.log(FOL[a * (NB + 1) + b] / s); } }
  function decode(e) { // the sounds one by one, whatever they are
    if (e.free) return e.free; const T = e.T, Q = 4 * NB, W = cfg.dw ?? .8, q = rest(e, 0, T, 7).map(v => v - (cfg.dq ?? .4)); let d = new Float64Array(Q + 1).fill(-Infinity), n = new Float64Array(Q + 1); const bp = new Int16Array(T * (Q + 1)).fill(-1); d[Q] = q[0]; const ok = u => (u >> 2) !== 8 && (u >> 2) !== G2;
    for (let u = 0; u < Q; u++) if (ok(u) && (u & 3) % 3 === 0) d[u] = e.lp[PR[pair(0, u)]] + W * FOL[NB * (NB + 1) + (u >> 2)];
    for (let t = 1; t < T; t++) { const o = t * V, L = []; let top = -Infinity; for (let u = 0; u <= Q; u++) if (d[u] > top) top = d[u]; for (let u = 0; u <= Q; u++) if (d[u] > top - 14) L.push(u); n.fill(-Infinity);
      for (const a of L) { const x = d[a]; if (a === Q) { const s = x + q[t]; if (s > n[Q]) { n[Q] = s; bp[t * (Q + 1) + Q] = Q; } } const end = a === Q || (a & 1), A = a === Q ? NB : a >> 2;
        if (end && a !== Q) { const s = x + q[t] + W * FOL[A * (NB + 1) + NB]; if (s > n[Q]) { n[Q] = s; bp[t * (Q + 1) + Q] = a; } }
        for (let b = 0; b < NB; b++) { if (!ok(4 * b)) continue; const w = x + W * FOL[A * (NB + 1) + b] + (cfg.db ?? -1); for (const k of end ? [0, 3] : [1, 2]) { const u = 4 * b + k; let s = e.lp[o + PR[pair(a === Q ? 0 : a + 1, u)]]; const z = alt(u); if (z >= 0) s = Math.max(s, e.lp[o + PR[pair(a === Q ? 0 : a + 1, z)]]); s += w; if (s > n[u]) { n[u] = s; bp[t * (Q + 1) + u] = a; } } } }
      for (const a of L) if (a !== Q) { let l = 0; { let k = t - 1, c = a; while (k > 0 && bp[k * (Q + 1) + c] === -2) k--; l = k > 0 ? bp[k * (Q + 1) + c] + 1 : 0; if (l === Q + 1) l = 0; } let s = e.lp[o + PR[pair(l, a) + 1]]; const z = alt(a); if (z >= 0) s = Math.max(s, e.lp[o + PR[pair(l, z) + 1]]); s += d[a]; if (s >= n[a]) { n[a] = s; bp[t * (Q + 1) + a] = -2; } }
      [d, n] = [n, d]; }
    let u = Q; for (let i = 0; i < Q; i++) if ((i & 1) && d[i] > d[u]) u = i; const ll = d[u], ph = []; let to = T; for (let t = T - 1; t >= 0; t--) { const b = t ? bp[t * (Q + 1) + u] : -1; if (b === -2) continue; if (u !== Q) ph.push({ p: NAME[u >> 2], t: t, z: to }); to = t; if (b < 0) break; u = b; } ph.reverse(); return e.free = { ph, ll };
  }

  // ---------------------------------------------------------------- the word list as a tree of sounds
  const words = cfg.words, index = new Map(words.map((w, i) => [w, i])), uni = cfg.uni.map(x => -x / 10), bo = cfg.bo.map(x => -x / 10), big = new Map(), NW = words.length; for (const [a, b, c] of cfg.big) for (let i = 0, k = 0; i < b.length; i++) { k += b[i]; big.set((a + 1) * 65536 + k, -c[i] / 10); }
  const kid = [new Map()], ends = [null], unit = [-1], la = [-Infinity]; words.forEach((w, i) => { for (const p of prs[i]) { let n = 0; la[0] = Math.max(la[0], uni[i]); p.forEach((b, j) => { const u = 4 * b + (j ? j === p.length - 1 ? 1 : 2 : p.length === 1 ? 3 : 0); let k = kid[n].get(u); if (k == null) { k = kid.length; kid.push(new Map()); ends.push(null); unit.push(u); la.push(-Infinity); kid[n].set(u, k); } n = k; la[n] = Math.max(la[n], uni[i]); }); (ends[n] || (ends[n] = [])).push(i); } });
  const KIDS = kid.map(m => [...m.values()]), lm = (a, b) => big.get((a + 1) * 65536 + b) ?? bo[a + 1] + uni[b], LMW = cfg.lmw ?? .9, INS = cfg.ins ?? 0, SILP = cfg.silp ?? -1, FLOOR = cfg.floor ?? 6;
  // o.bias {word: bonus} → [{t:[words], s, a}]
  function search(e, T, o = {}) {
    const bias = new Map(); for (const w in o.bias || {}) if (index.has(w)) bias.set(index.get(w), o.bias[w]); const BEAM = o.wide || 11, MOST = o.most || 700, up = new Float64Array(kid.length); for (const [i, b] of bias) for (const p of prs[i]) { let n = 0; p.forEach((x, j) => { n = kid[n].get(4 * x + (j ? j === p.length - 1 ? 1 : 2 : p.length === 1 ? 3 : 0)); up[n] = Math.max(up[n], b); }); }
    const look = n => LMW * la[n] + up[n], lp = e.lp; const root = { w: -1, p: null, k: '', d: '' }, memo = new Map(); const next = (h, w) => { const k = h.k + ' ' + w; let r = memo.get(k); if (!r) memo.set(k, r = { w, p: h, k, d: h.w + ',' + w }); return r; };
    // a token: node (0 = silence between words), before = unit in front of it, h = the words so far
    let A = new Map(); const q = rest(e, 0, e.T, FLOOR); A.set('0|', { n: 0, b: 0, h: root, s: q[0] }); const start = (put, h, s, before, t) => { for (const k of KIDS[0]) { const u = unit[k], x = Math.max(lp[t * V + PR[pair(before, u)]], u >> 2 === ID.G ? lp[t * V + PR[pair(before, alt(u))]] : -Infinity); put(k, before, h, s + x + look(k)); } };
    const run = (put, tk, t) => { const { n, b, h, s } = tk, r = t * V; if (n === 0) { put(0, 0, h, s + q[t]); start(put, h, s, 0, t); return; } const u = unit[n], k = pair(b, u), z = alt(u); let x = lp[r + PR[k + 1]]; if (z >= 0) x = Math.max(x, lp[r + PR[pair(b, z) + 1]]); put(n, b, h, s + x);
      for (const c of KIDS[n]) { const v = unit[c]; let y = lp[r + PR[pair(u + 1, v)]]; const z2 = alt(v); if (z2 >= 0) y = Math.max(y, lp[r + PR[pair(u + 1, z2)]]); put(c, u + 1, h, s + y + look(c) - look(n)); }
      if (ends[n]) for (const w of ends[n]) { const h2 = next(h, w), s2 = s - look(n) + LMW * lm(h.w, w) + INS + (bias.get(w) || 0); if (s2 < tk.cut) continue; put(0, 0, h2, s2 + SILP + q[t]); start(put, h2, s2, u + 1, t); } };
    let first = true; const B0 = new Map(), mk = (M, st) => (n, b, h, s) => { if (s < st.top - BEAM) return; if (s > st.top) st.top = s; const k = n + '|' + (n && unit[n] % 4 % 3 === 0 ? b : '') + '|' + h.d; const o = M.get(k); if (!o || s > o.s) M.set(k, { n, b, h, s }); };
    start(mk(B0, { top: -1e9 }), root, 0, 0, 0); for (const [k, v] of B0) A.set(k, v);
    for (let t = 1; t < T; t++) { const M = new Map(), st = { top: -Infinity }, put = mk(M, st); let L = [...A.values()]; if (L.length > MOST) { L.sort((a, b) => b.s - a.s); L.length = MOST; } let top = -Infinity; for (const a of L) if (a.s > top) top = a.s; if (first) L.sort((a, b) => b.s - a.s); for (const a of L) if (a.s > top - BEAM) { a.cut = top - BEAM - 4; run(put, a, t); } A = M; }
    const R = new Map(); for (const a of A.values()) { const fin = a.n === 0 ? [[a.h, a.s]] : ends[a.n] ? ends[a.n].map(w => [next(a.h, w), a.s - look(a.n) + LMW * lm(a.h.w, w) + INS + (bias.get(w) || 0)]) : []; for (const [h, s] of fin) { const o = R.get(h.k); if (!o || s > o.s) R.set(h.k, { h, s, a: s }); } }
    return [...R.values()].sort((a, b) => b.s - a.s).slice(0, o.n || 6).map(r => { const t = []; for (let h = r.h; h.p; h = h.p) t.unshift(words[h.w]); return { t, s: r.s, a: r.a }; });
  }
  return { feat, ivec, even, PAD, matrix, search, score, align, decode, stress: () => .5, bare, isV, has: w => index.has(w), frame: .03, PH: PH.filter(p => p !== 'ZJ'), rest, index, prs, NAME, plain: () => '' };
}
if (typeof module !== 'undefined') module.exports = { createEar };
