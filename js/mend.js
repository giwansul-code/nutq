/* الكلمة المقصودة — a word can be said so wrongly that another word is understood ("bark" for "park", "bible" for "people"). This finds the word
   that was meant: for every word it asks whether a likelier word, said with the usual slips of Arabic speakers, explains the same sounds.
   The slip is then shown to the learner, not hidden. No page code here: runs in a worker or in Node. */
function createMend(E, lex, big, o) {
  'use strict';
  // lex: Map word → [[sounds], …] (common words first) · big(previous, word) → log probability of the pair
  const O = Object.assign({ mu: .55, mu1: .8, beta: .6, alpha: .4, slip: .2, most: 1, typical: 3.2, need: 4, need1: 1, join: 2, rare: 1, from: 3000, bad: 3.2, per: .75, keep: 6, cap: 5.5, size: 14000 }, o || {}), { bare, isV } = E, PH = E.PH, NP = PH.length, ID = {}; PH.forEach((p, i) => { ID[p] = i; });
  const add = (a, b) => a === -Infinity ? b : b === -Infinity ? a : a > b ? a + Math.log1p(Math.exp(b - a)) : b + Math.log1p(Math.exp(a - b));
  const LITTLE = new Set("a an the i you he she it we they me him her us them my your his its our their this that these those is am are was were be been being do does did have has had will would can could shall should may might must to of in on at for from with by about as and or but if so not no yes what who which when where why how there here i'm it's that's he's she's you're we're they're i'll i'd i've don't doesn't didn't isn't aren't wasn't can't won't up down out off over into too also just then than oh okay um uh ah".split(' '));
  // meant → said, and how surprising that is
  const SLIP = { P: 'B.8', V: 'F.8', TH: 'S1 T1 F2 Z2.4', DH: 'Z1 D1', CH: 'SH1.4', JH: 'ZH1.4 G2.2 CH3', G: 'K2.6 JH2.6', Z: 'S1.6', NG: 'N1.6', D: 'T3.5', T: 'D3.5', K: 'G3.5', B: 'P3.2', F: 'V3.2', S: 'Z3.2', SH: 'CH3.2', ZH: 'JH1.4 SH2', W: 'V2.6', L: 'R4', R: 'L4',
    IH: 'IY1.2 EH1.2', IY: 'IH1.2 EY2.5', EH: 'IH1.2 AE1.4 EY2', AE: 'EH1.4 AA1.4', AH: 'AA1.2 AO1.6 UH1.6 AE1.6 EH2', AA: 'OW1.4 AO.8 AE2', AO: 'OW1.2 AA1 UW2.5', OW: 'AO1.2 UW2 AA2', UH: 'UW1.2 AO2', UW: 'UH1.2 OW2', EY: 'EH1.4 IY2 AE2.4', AW: 'OW1.6 AA2', AY: 'EY2.4 AA2.4 IY2.6', ER: 'EH2 AO2 AH1.2 IH2 UH2', OY: 'AO2.5' }, WEAK = 'AH IH EH AE AA AO UH IY ER';
  const parse = s => (s || '').split(' ').filter(Boolean).map(x => { const m = x.match(/^([A-Z]+)([\d.]+)$/); return [ID[m[1]], +m[2]]; }), CH = {}; for (const p of PH) if (/^[A-Z]+$/.test(p)) CH[p] = [[ID[p], 0], ...parse(SLIP[p])];
  const weak = {}; for (const v of ['AH', 'IH', 'ER', 'IY', 'UH']) weak[v] = [[ID[v], 0], ...WEAK.split(' ').filter(x => x !== v).map(x => [ID[x], .5])];
  const C = p => !isV(p), EXTRA = [[ID.IH, 1.4], [ID.AH, 1.4], [ID.EH, 2]];
  // a word as a row of steps: [the sounds that may be made, the price of leaving it out]
  const memo = new Map(); function steps(ph) {
    const key = ph.join(' '); let r = memo.get(key); if (r) return r; r = []; const n = ph.length;
    ph.forEach((p, i) => { const b = bare(p); if (i === 0 && n > 1 && b === 'S' && C(ph[1])) r.push([EXTRA, 0]); r.push([/0$/.test(p) && weak[b] || CH[b], b === 'HH' ? 1.8 : (b === 'T' || b === 'D') && i === n - 1 && n > 2 && C(ph[i - 1]) ? 1.2 : Infinity]); if (i < n - 1 && C(p) && C(ph[i + 1]) && (i === 0 || i === n - 2)) r.push([EXTRA, 0]); if (b === 'NG') r.push([[[ID.G, 1.2], [ID.K, 1.4]], 0]); });
    memo.set(key, r); return r;
  }
  function fuzzy(e, ph, t0, t1) { // log probability that these frames are this word, slips allowed
    const S = steps(ph), U = S.length, lp = e.lp; let b = new Float64Array(U + 1).fill(-Infinity), b2 = new Float64Array(U + 1), n = S.map(c => new Float64Array(c[0].length).fill(-Infinity)), n2 = S.map(c => new Float64Array(c[0].length)); b[0] = 0;
    const all = a => { let s = -Infinity; for (let i = 0; i < a.length; i++) s = add(s, a[i]); return s; };
    for (let t = t0; t < t1; t++) {
      const q = t * NP, bl = lp[q];
      for (let u = U; u > 0; u--) {
        const c = S[u - 1][0], nu = n[u - 1], to = n2[u - 1];
        for (let k = 0; k < c.length; k++) { let s = -Infinity, price = 0; for (let v = u - 1; v >= 0; v--) { s = add(s, b[v] - price); if (v) { const pc = S[v - 1][0], pn = n[v - 1]; for (let j = 0; j < pc.length; j++) if (pc[j][0] !== c[k][0]) s = add(s, pn[j] - price); price += S[v - 1][1]; if (price === Infinity) break; } } to[k] = add(nu[k], s - c[k][1]) + lp[q + c[k][0]]; }
        b2[u] = add(b[u], all(nu)) + bl;
      } b2[0] = b[0] + bl; [b, b2] = [b2, b]; [n, n2] = [n2, n];
    }
    let r = b[0]; for (let u = 1; u <= U; u++) r = add(r - S[u - 1][1], add(b[u], all(n[u - 1]))); return r;
  }
  // ---------------------------------------------------------------- words that sound like what was said
  const W = [], P = []; for (const [w, ps] of lex) { if (LITTLE.has(w) || w.length < 2 || w.includes("'")) continue; for (const p of ps) { W.push(w); P.push(Uint8Array.from(p, x => ID[bare(x)])); } if (W.length > O.size) break; }
  const INS = 2.6, DEL = 3.2, cost = Array.from({ length: NP }, (_, a) => Float32Array.from({ length: NP }, (_, b) => a === b ? 0 : isV(PH[a]) && isV(PH[b]) ? 2.6 : isV(PH[a]) !== isV(PH[b]) ? 6 : 4.2)); for (const p in CH) for (const [x, c] of CH[p]) cost[ID[p]][x] = Math.min(cost[ID[p]][x], c);
  const row = new Float32Array(48);
  function near(said) { // → [[index, distance]]
    const m = said.length, out = []; if (!m || m > 30) return out;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], L = p.length; if (L - m > 2 || m - L > 3) continue; for (let j = 0; j <= m; j++) row[j] = j * INS; let dead = false;
      for (let a = 1; a <= L; a++) { const c = cost[p[a - 1]]; let d = row[0], mn = row[0] = a * DEL; for (let j = 1; j <= m; j++) { const v = Math.min(d + c[said[j - 1]], row[j] + DEL, row[j - 1] + INS); d = row[j]; row[j] = v; if (v < mn) mn = v; } if (mn > O.cap) { dead = true; break; } }
      if (!dead && row[m] <= O.cap) out.push([i, row[m]]);
    } return out;
  }
  // "es school": the vowel before school belongs to the slip
  const LEAD = /^(es|ess|eh|e|est|ist|esp|ace|yes|ice)$/;
  // only usual slips, sound for sound?
  const pairUp = (p, said, o) => { let s = 0; for (let a = 0; a < p.length; a++) { const c = cost[p[a]][said[a + o]]; if (c > 1.6) return false; s += c; } return s > 0 && s <= O.typical; };
  const usual = (i, said) => { const p = P[i], x = said.length - p.length; if (x < 0 || x > 2 || p.length < 2) return false; for (let o = 0; o <= x && o < 2; o++) if (x - o < 2 && pairUp(p, said, o)) return true; return false; };   // one sound of a neighbour may slip in at either side
  // ---------------------------------------------------------------- one sentence
  const pr = w => lex.get(w), place = new Map(); { let k = 0; for (const w of lex.keys()) place.set(w, k++); }
  const rare = w => { const k = place.get(w); return k > O.from ? O.rare * Math.log(k / O.from) : 0; };   // learners say common words
  function spans(e, ph) { const all = ph.flat(), al = E.align(e, all); let q = 0; return ph.map(p => { const a = q, z = q += p.length, t0 = a ? Math.floor((al.to[a - 1] + al.fr[a]) / 2) : 0, t1 = z < all.length ? Math.ceil((al.to[z - 1] + al.fr[z]) / 2) : e.T; return [Math.max(0, t0), Math.min(e.T, Math.max(t1, t0 + 2))]; }); }
  const best1 = (e, ps, t0, t1) => ps.reduce((s, p) => Math.max(s, fuzzy(e, p, t0, t1)), -1e4);
  /* words → {t: words, ch: [[place, heard, meant, how sure]]} · L = {lp, T}: the letters that were heard (they count less when a usual slip explains the difference) · keep(w): a name, leave it */
  function sentence(e, words, bias, L, keep) {
    let t = words.slice(); const ch = [], B = bias || {}, N = O.stat = { near: 0, fuzzy: 0, fits: 0 }; if (!t.length || t.length > 30) return { t, ch }; const free = E.decode(e).ph, said = (a, z) => free.filter(p => p.t >= a && p.t < z).map(p => p.p), lmOf = (a, W_, b) => { let s = 0, p = a; for (const w of W_) { s += big(p, w) + (B[w] || 0) - (B[w] ? 0 : rare(w)); p = w; } return b ? s + big(p, b) : s; };
    for (let round = 0; round < 2; round++) {
      const ph = t.map(w => (pr(w) || [['AH0']])[0]); if (ph.flat().length > e.T) break; const sp = spans(e, ph); let best = null, base = null;
      const one = t.map((w, k) => pr(w) ? best1(e, pr(w), sp[k][0], sp[k][1]) : -40), fit = t.map((w, k) => { if (!pr(w)) return 0; const [a, z] = sp[k], f = said(a, z), top = f.length ? E.score(e, f, a, z) : one[k]; return Math.min(0, one[k] - Math.max(one[k], top)); });
      for (let k = 0; k < t.length; k++) {
        if (!pr(t[k]) || ch.some(c => c[2] === t[k])) continue; const n = pr(t[k])[0].length, poor = fit[k] < -O.bad && fit[k] / n < -O.per; if (!poor && (LITTLE.has(t[k]) || keep && keep(t[k]))) continue;
        const es = LEAD.test(t[k]) && /^s[cklmnpqtw]/.test(t[k + 1] || ''); for (const [i, j] of es ? [[k, k + 2]] : poor ? [[k, k + 1], [k - 1, k + 1], [k, k + 2]] : [[k, k + 1]]) {
          if (i < 0 || j > t.length) continue; const cur = t.slice(i, j); if (cur.some(w => !pr(w))) continue; const a = sp[i][0], z = sp[j - 1][1], f = said(a, z); if (!f.length) continue; const p = i ? t[i - 1] : '<s>', q = t[j] || null, nowP = one.slice(i, j).reduce((x, y) => x + y, 0), nowL = lmOf(p, cur, q), top = E.score(e, f, a, z), seen = new Map(); N.near++;
          const fi = f.map(x => ID[x]), one1 = j - i === 1, lead = !one1 && LEAD.test(cur[0]) && /^s[cklmnpqtw]/.test(cur[1]); for (const [x, d] of near(fi)) { const w = W[x], us = one1 ? usual(x, fi) : lead && w === cur[1]; if (cur.length === 1 && w === cur[0]) continue; const g = O.beta * (top - d - nowP) + (us ? O.mu1 : O.mu) * (lmOf(p, [w], q) - nowL); if (g > (us ? O.need1 : O.need) - 1 && (!seen.has(w) || seen.get(w)[0] < g)) seen.set(w, [g, us]); }
          const C2 = [...seen].sort((x, y) => y[1][0] - x[1][0]).slice(0, O.keep).map(([w, [, us]]) => { N.fuzzy++; return { w, us, g: O.beta * (best1(e, pr(w), a, z) - nowP) + (us ? O.mu1 : O.mu) * (lmOf(p, [w], q) - nowL) }; }).filter(c => c.g > (c.us ? O.need1 : O.need)).sort((x, y) => y.g - x.g);
          for (const c of C2) { if (base == null) base = E.fits(L.lp, L.T, t); N.fits++; const l = E.fits(L.lp, L.T, [...t.slice(0, i), c.w, ...t.slice(j)]) - base, g = c.g - (j - i > 1 && !c.us ? O.join : 0) + (c.us ? Math.max(-O.most, O.slip * l) : O.alpha * l), lim = c.us ? O.need1 : O.need; if (O.log) O.log([cur.join(' '), c.w, c.us ? 'usual' : '-', 'sum', c.g.toFixed(1), 'letters', l.toFixed(1), 'all', g.toFixed(1)].join(' ')); if (g > lim && (!best || g - lim > best.g - best.lim)) best = { g, lim, i, j, w: c.w, cur }; }
        }
      }
      if (!best) break; ch.push([best.i, best.cur.join(' '), best.w, +best.g.toFixed(1)]); t.splice(best.i, best.j - best.i, best.w);
    }
    return { t, ch };
  }
  return { sentence, fuzzy, O };
}
if (typeof module !== 'undefined') module.exports = { createMend };
