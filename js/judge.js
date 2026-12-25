/* الحكم على اللفظ — compares the sounds that were made with the sounds each word needs, and with the mistakes Arabic speakers usually make.
   Every limit below was tuned on recordings the engine had never heard: real native speakers, real Arabic speakers, and words with known mistakes. */
function createJudge(E, th) {
  'use strict';
  const { bare, isV } = E, TH = Object.assign({}, th || {});
  // a word said alone is not like a word in a sentence: b, d, g, v begin with less voice, a vowel before "school" is easier to hear. Limits from 2,500 single words by real people and 360 words said right and wrong
  const ONE = { 'P>B': -1.5, 'B>P': -5, 'V>F': -3, 'D>T': -6, 'G>K': -5, 'Z>S': -7, 'ZH>SH': -9, 'TH>S': -1, 'DH>Z': -.5, 'DH>D': -.5, 'CH>SH': -2.5, 'NG>NG G': -1.5, 'L>R': -6, 'W>V': -1.5, 'IH>IY': -2.5, 'IH>EH': -2, 'EH>IH': -3.5, 'AE>AA': -3, 'AH>AA': -3.5, 'AH>AO': -4, 'OW>AO': -3, 'ER>AO R': -3, 'ER>EH R': -3, 'ER>IH R': -3, 'ER>UH R': -3, 'cluster-in': -.5, 'cluster-pre': 2, 'cluster-end': -1, silent: 2 };
  const CONF = {
    P: ['B'], B: ['P'], V: ['F'], F: ['V'], TH: ['S', 'T', 'F'], DH: ['Z', 'D'], NG: ['N', 'NG G', 'NG K'], CH: ['SH'], SH: ['CH'], JH: ['ZH', 'G'], ZH: ['JH', 'SH'], G: ['K', 'JH'], K: ['G'], T: ['D'], D: ['T'], S: ['Z'], Z: ['S'], HH: ['-'], W: ['V'], L: ['R'], R: ['L'],
    IH: ['IY1', 'EH1'], IY: ['IH1'], EH: ['IH1', 'AE1'], AE: ['EH1', 'AA1'], AH: ['AA1', 'AO1', 'UH1'], AA: ['OW1'], AO: ['OW1'], OW: ['AO1'], UH: ['UW1'], UW: ['UH1'], EY: ['EH1', 'IY1'], AW: ['OW1'], ER: ['AO1 R', 'EH1 R', 'IH1 R', 'UH1 R'], AY: [], OY: [], M: [], N: [], Y: []
  };
  const C = p => p && !isV(p);
  function variants(ph, silent) {
    const out = [], n = ph.length, put = (i, rep, key, r) => out.push({ i, key, r, ph: [...ph.slice(0, i), ...rep, ...ph.slice(i + 1)] });
    ph.forEach((p, i) => {
      const b = bare(p); if (/0$/.test(p) && (b === 'AH' || b === 'ER' || b === 'IH')) return;                                         // weak vowels vary freely
      if (i === n - 1 && b === 'IY' && /0$/.test(p)) return; if ((b === 'IY' || b === 'IH' || b === 'UH') && ph[i + 1] === 'R') return;    // happy, near, tour
      for (const r of CONF[b] || []) {
        if (b === 'T' && r === 'D' && isV(ph[i - 1] || 'T') && isV(ph[i + 1] || 'T')) continue;                                            // the American flap is fine
        if (r.startsWith('NG ') && /^[KG]$/.test(ph[i + 1] || '')) continue;                                                              // drink, finger have it already
        if (i === n - 1 && 'DZVBG'.includes(b) && 'TSPKF'.includes(r)) continue; if ((b === 'P' || b === 'T' || b === 'K') && ph[i - 1] === 'S') continue;   // soft endings; no puff of air after s
        put(i, r === '-' ? [] : r.split(' '), b + '>' + r.replace(/1/g, ''), r);
      }
    });
    if (C(ph[0]) && C(ph[1])) { put(0, [ph[0], 'IH0'], 'cluster-in'); if (bare(ph[0]) === 'S') put(0, ['IH0', ph[0]], 'cluster-pre'); }
    if (n > 2 && C(ph[n - 2]) && C(ph[n - 1])) put(n - 2, [ph[n - 2], 'IH0'], 'cluster-end');
    for (const [i, r, w, l] of silent || []) put(i, w === 'before' ? [...r.split(' '), ph[i]] : [ph[i], ...r.split(' ')], 'silent', l);
    return out;
  }
  function margins(e, ph, silent, t0, t1) { const s0 = E.score(e, ph, t0, t1); return { s0, v: variants(ph, silent).map(v => ({ i: v.i, key: v.key, r: v.r, m: s0 - E.score(e, v.ph, t0, t1) })) }; }
  // mistakes of one word, worst first; sev 2 = sure, 1 = close. soft: limits for words whose own recording is doubtful
  function issues(e, ph, silent, t0, t1, shift, soft, skip, lim) {
    const best = new Map(); for (const v of margins(e, ph, silent, t0, t1).v) { if (v.key === skip) continue;
      let t = (lim && lim[v.key] != null ? lim[v.key] : TH[v.key] ?? -3) + shift; const own = soft && soft[v.i + v.key]; if (own != null) t = Math.min(t, own - 1); const d = v.m - t, sev = d < 0 ? 2 : d < 1.2 && v.m < 0 ? 1 : 0; if (!sev) continue; const o = best.get(v.i); if (!o || v.m < o.m) best.set(v.i, { i: v.i, key: v.key, r: v.r, m: +v.m.toFixed(2), d: +d.toFixed(2), sev });
    } return [...best.values()].sort((a, b) => b.sev - a.sev || a.d - b.d);
  }
  // ---- how alike two sounds are
  const V1 = new Set('AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW'.split(' ')), NEAR = {}; for (const k in CONF) for (const r of CONF[k]) { const x = bare(r.split(' ')[0]); if (r !== '-') NEAR[k + ' ' + x] = NEAR[x + ' ' + k] = .4; }
  const cost = (a, b) => { a = bare(a); b = bare(b); return a === b ? 0 : NEAR[a + ' ' + b] ?? (V1.has(a) && V1.has(b) ? .55 : V1.has(a) !== V1.has(b) ? 1.4 : 1); };
  function dp(got, exp) { const n = exp.length, m = got.length, D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1)), INS = .3, DEL = .9; for (let i = 1; i <= n; i++) D[i][0] = i * DEL; for (let j = 1; j <= m; j++) D[0][j] = j * INS; for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + cost(exp[i - 1], got[j - 1]), D[i - 1][j] + DEL, D[i][j - 1] + INS);
    const c = new Array(n).fill(DEL), at = new Array(n).fill(-1); let i = n, j = m; while (i > 0) { if (j > 0 && Math.abs(D[i][j] - D[i - 1][j - 1] - cost(exp[i - 1], got[j - 1])) < 1e-9) { c[i - 1] = cost(exp[i - 1], got[j - 1]); at[i - 1] = j - 1; i--; j--; } else if (j > 0 && Math.abs(D[i][j] - D[i][j - 1] - INS) < 1e-9) j--; else i--; } return { c, at }; }
  const overlap = (got, exp) => { const { c } = dp(got, exp); return 1 - c.reduce((a, b) => a + Math.min(1, b), 0) / Math.max(1, exp.length); };
  // ---- a whole sentence. words: [{ph, fn, silent, soft, alt}] → a verdict for every word
  function sentence(e, words, strict = 0) {
    const pick = words.map(w => w.ph), join = () => { const P = [], own = []; pick.forEach((p, k) => p.forEach(x => { P.push(x); own.push(k); })); return { P, own }; }; let { P } = join(); const free = E.decode(e), heard = free.ph.map(p => p.p); if (!P.length) return { st: 'unclear', score: 0, g: -9, words: [], heard };
    let al = E.align(e, P); const spans = () => { let q = 0; return pick.map(p => { const a = q, z = q + p.length; q = z; const t0 = a ? Math.floor((al.to[a - 1] + al.fr[a]) / 2) : Math.max(0, al.fr[0] - 8), t1 = z < P.length ? Math.ceil((al.to[z - 1] + al.fr[z]) / 2) : Math.min(e.T, al.to[z - 1] + 8); return [a, z, Math.max(0, t0 - 1), Math.min(e.T, Math.max(t1 + 1, t0 + 3))]; }); };
    let sp = spans(); let moved = false; words.forEach((w, k) => { for (const p of w.alt || []) { const [, , t0, t1] = sp[k]; if (E.score(e, p, t0, t1) > E.score(e, pick[k], t0, t1) + .7) { pick[k] = p; moved = true; } } }); if (moved) { P = join().P; al = E.align(e, P); sp = spans(); }   // another correct way of saying it
    const g = (al.ll - free.ll) / P.length, d = dp(heard, P), out = words.map((w, k) => {
      const ph = pick[k], [a, z, t0, t1] = sp[k], cov = 1 - d.c.slice(a, z).reduce((s, x) => s + Math.min(1, x), 0) / (z - a), inW = free.ph.filter(p => p.t >= t0 && p.t < t1).map(p => p.p), s = E.score(e, ph, t0, t1), gw = (s - Math.max(s, E.score(e, inW, t0, t1))) / (z - a); let st = 'ok', iss = [];
      if (cov < (w.fn ? .3 : .5) && gw < (w.fn ? -3 : -2) - (strict < 0 ? .8 : 0)) st = inW.length < Math.max(1, ph.length * .34) ? 'skip' : 'bad';
      // "a small": the a belongs to the word before, not to small
      if (st !== 'skip') { iss = issues(e, ph, ph === w.ph ? w.silent : null, t0, t1, (w.fn ? -1.5 : 0) + strict, w.soft, k && isV(pick[k - 1][pick[k - 1].length - 1]) ? 'cluster-pre' : null); if (iss.some(x => x.sev === 2)) st = 'bad'; }
      return { st, cov: +cov.toFixed(2), gw: +gw.toFixed(2), iss, t0, t1, ph, said: inW, gap: z < P.length ? +((al.fr[z] - al.to[z - 1]) * E.frame).toFixed(2) : 0 };
    });
    const W = words.map(w => w.fn ? .5 : 1), tot = W.reduce((a, b) => a + b, 0), pts = out.reduce((s, o, i) => s + W[i] * (o.st === 'ok' ? 1 : o.iss.length ? .55 : o.st === 'bad' ? .3 : 0), 0); const score = Math.max(0, Math.min(100, Math.round(100 * pts / tot - Math.max(0, -g - 1.2) * 8)));
    return { st: !heard.length ? 'unclear' : g < -3.6 && score < 45 ? 'other' : score >= 85 ? 'ok' : score >= 65 ? 'near' : 'bad', score, g: +g.toFixed(2), words: out, heard };
  }
  // ---- one word or one syllable. prons: accepted ways of saying it → {st: ok | near | bad | other | unclear, score, iss, heard, ph}
  function word(e, prons, silent, strict = 0, soft = null, alt = null) {
    const free = E.decode(e), heard = free.ph.map(p => p.p), all = [...prons.map(p => [p, silent]), ...(alt || []).map(p => [p, null])]; let b = null; all.forEach(([ph, sil], k) => { const s = E.score(e, ph), g = (s - Math.max(s, E.score(e, heard))) / ph.length; if (!b || g > b.g + (k >= prons.length ? .25 : 0)) b = { ph, sil, g, k }; });
    const sim = overlap(heard, b.ph), iss = b.g > -6 ? issues(e, b.ph, b.sil, 0, e.T, strict, soft, null, ONE) : [], red = iss.filter(x => x.sev === 2).length, yel = iss.length - red, low = Math.min(sim >= .7 ? -4 : -2.4, soft && soft.g ? soft.g - .8 : 0); let st;   // the right sounds were heard: a noisy room is no mistake. soft.g: a word that fits badly even in our own recording
    if (!heard.length || b.g < low - .1 && heard.length < b.ph.length * .4) st = 'unclear'; else if (b.g < low - .6 && sim < .5) st = 'other'; else if (red || b.g < low) st = 'bad'; else st = yel || b.g < -1.5 ? 'near' : 'ok';
    let score = Math.round(100 - Math.max(0, -b.g - .2) * 13 - red * 22 - yel * 8); score = st === 'ok' ? Math.max(82, score) : st === 'near' ? Math.min(84, Math.max(66, score)) : st === 'bad' ? Math.min(60, score) : Math.min(25, score); return { st, score: Math.max(5, Math.min(100, score)), g: +b.g.toFixed(2), sim: +sim.toFixed(2), iss, heard, ph: b.ph, k: b.k };
  }
  // ---- a piece of a word, said alone. Only two questions: is it this piece, and is the sound we are training right? o: {before, after: neighbours in the word, key, at: the sound in training}
  function piece(e, prons, o = {}) {
    const free = E.decode(e), heard = free.ph.map(p => p.p); if (!heard.length) return { st: 'unclear', score: 0, g: -9, iss: [], heard, ph: prons[0] };
    const A = o.after || [], B = o.before || [], all = []; for (const p of prons) for (const [x, y] of [[[], []], [[], A.slice(0, 1)], [[], A.slice(0, 2)], [B.slice(-1), []], [B.slice(-1), A.slice(0, 1)]]) if (!all.length || x.length || y.length || p !== prons[0]) all.push({ p, x: x.length, n: p.length, ph: [...x, ...p, ...y] });
    let b = null; const top = E.score(e, heard); for (const c of all) { c.g = (E.score(e, c.ph) - top) / c.ph.length - .04 * (c.ph.length - c.n); if (!b || c.g > b.g) b = c; }
    const exp = b.ph.slice(b.x, b.x + b.n), sim = Math.max(...all.map(c => overlap(heard, c.p))); let iss = issues(e, b.ph, null, 0, e.T, o.key === 'V>F' ? -2 : /cluster/.test(o.key || '') ? 0 : -1, null).map(x => ({ ...x, i: x.i - b.x })).filter(x => x.i >= 0 && x.i < b.n); iss = o.key ? iss.filter(x => x.key === o.key && x.i === o.at && x.sev === 2) : [];
    const st = iss.length ? 'bad' : sim >= .5 || b.g > -1.6 ? 'ok' : sim < .3 && b.g < -3 ? 'other' : 'near'; return { st, score: st === 'ok' ? 90 : 50, g: +b.g.toFixed(2), sim: +sim.toFixed(2), iss, heard, ph: exp };
  }
  return { variants, margins, issues, word, piece, sentence, overlap, dp, CONF, TH, ONE };
}
if (typeof module !== 'undefined') module.exports = { createJudge };
