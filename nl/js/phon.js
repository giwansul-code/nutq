/* الأصوات والمقاطع بالهولندية — sound names → IPA, syllables, which letters make which sound, an approximate Arabic spelling. */
function createPhonetics() {
  'use strict';
  const isV = p => /\d$/.test(p), bare = p => p.replace(/\d$/, '');
  const IPA = { AA: 'aː', A: 'ɑ', EE: 'eː', E: 'ɛ', IE: 'i', I: 'ɪ', OO: 'oː', O: 'ɔ', OE: 'u', UU: 'y', U: 'ʏ', EU: 'øː', UI: 'œy', IJ: 'ɛi', OU: 'ʌu', AX: 'ə',
    P: 'p', B: 'b', T: 't', D: 'd', K: 'k', GG: 'ɡ', F: 'f', V: 'v', S: 's', Z: 'z', SJ: 'ʃ', ZJ: 'ʒ', G: 'x', H: 'h', M: 'm', N: 'n', NG: 'ŋ', L: 'l', R: 'r', W: 'ʋ', J: 'j' };
  const ipa1 = p => IPA[bare(p)] || bare(p).toLowerCase();
  const ON2 = new Set('P L,P R,B L,B R,T R,T W,D R,D W,K L,K R,K W,K N,F L,F R,V L,V R,G L,G R,S L,S M,S N,S P,S T,S G,Z W,W R,T J,P J,K J,S J'.split(',')), ON3 = new Set('S P L,S P R,S T R,S G R'.split(','));
  const LAX = new Set(['A', 'E', 'I', 'O', 'U']);
  function syllables(ph) { // → [[from,to), …] over phones
    const v = []; ph.forEach((p, i) => { if (isV(p)) v.push(i); }); if (v.length < 2) return [[0, ph.length]]; const cut = [0];
    for (let k = 1; k < v.length; k++) { const a = v[k - 1], b = v[k], n = b - a - 1, cs = ph.slice(a + 1, b); let on = 0;
      if (n >= 3 && ON3.has(cs.slice(-3).join(' '))) on = 3; else if (n >= 2 && ON2.has(cs.slice(-2).join(' ')) && !/^[PK] J$|^S J$/.test(cs.slice(-2).join(' '))) on = 2; else if (n >= 1) on = cs[n - 1] === 'NG' ? 0 : 1;
      if (LAX.has(bare(ph[a])) && on === n && n >= 1) on = n - 1;                                     // a short vowel keeps a consonant: ap·pel
      if (n === 1 && cs[0] === 'H') on = 1; if (on === 2 && cs[n - 2] === 'S' && bare(ph[a]) !== 'AX' && n === 2) on = 1; if (n === 1 && cs[0] === 'R' && bare(ph[a]) === 'AX' && ph[a - 1] === 'V' && a === 1) on = 0; cut.push(b - on); }
    return cut.map((c, i) => [c, i + 1 < cut.length ? cut[i + 1] : ph.length]);
  }
  // ---- letters ↔ phones
  const G = { AA: 'aa a ah', A: 'a', EE: 'ee e é ea ai', E: 'e è ê a ea', IE: 'ie i y ii ieë', I: 'i y', OO: 'oo o eau au ow oa', O: 'o a', OE: 'oe ou oo u', UU: 'uu u', U: 'u eu', EU: 'eu ö', UI: 'ui', IJ: 'ij ei y i', OU: 'ou au ouw auw', AX: 'e i ij ë u a ee',
    P: 'p pp b bb', B: 'b bb', T: 't tt d dt th', D: 'd dd', K: 'k kk c ck qu ch cc', GG: 'g gu k', F: 'f ff v ph', V: 'v', S: 's ss c z sc', Z: 'z s zz', SJ: 'sj ch sh j s ti', ZJ: 'g j ge', G: 'g ch gg', H: 'h', M: 'm mm', N: 'n nn', NG: 'ng n', L: 'l ll', R: 'r rr', W: 'w u', J: 'j i y ie' };
  for (const k in G) G[k] = new Set(G[k].split(' '));
  const PAIR = { 'K S': 'x', 'T S': 'c zz t', 'T SJ': 'ch tj', 'D ZJ': 'j dj g', 'T J': 'tj', 'S J': 'sj', 'IE J': 'i ie', 'A J': 'i y ai', 'O J': 'oi', 'OO J': 'ooi', 'OE J': 'oei', 'AA J': 'aai', 'W A': 'oi', 'IE W': 'ieuw', 'EE W': 'eeuw', 'UU W': 'uw u', 'S IE': 'ti', 'N J': 'gn' };
  for (const k in PAIR) PAIR[k] = new Set(PAIR[k].split(' '));
  function align(word, ph) { // → [[from,to) letters per phone]
    const w = word.toLowerCase(), n = w.length, m = ph.length, B = ph.map(bare), INF = 1e9, C = Array.from({ length: n + 1 }, () => new Float64Array(m + 1).fill(INF)), P = Array.from({ length: n + 1 }, () => new Array(m + 1)); C[0][0] = 0;
    const put = (i, j, c, a) => { if (c < C[i][j]) { C[i][j] = c; P[i][j] = a; } };
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const c = C[i][j]; if (c >= INF) continue; if (i < n) put(i + 1, j, c + (/[^a-zà-ÿ]/.test(w[i]) ? 0 : 1), [i, j, 0]);
      if (j < m) { for (let l = 1; l <= 4 && i + l <= n; l++) { if (G[B[j]] && G[B[j]].has(w.slice(i, i + l))) put(i + l, j + 1, c + .02 * l, [i, j, 1]); else if (l === 1) put(i + 1, j + 1, c + 3, [i, j, 1]); }
        if (j + 1 < m) { const s = PAIR[B[j] + ' ' + B[j + 1]]; if (s) for (let l = 1; l <= 4 && i + l <= n; l++) if (s.has(w.slice(i, i + l))) put(i + l, j + 2, c + .05, [i, j, 2]); } put(i, j + 1, c + 3.5, [i, j, 1]); } }
    const S = new Array(m); let i = n, j = m; while (i > 0 || j > 0) { const p = P[i][j]; if (!p) break; for (let k = 0; k < p[2]; k++) S[p[1] + k] = [p[0], i]; i = p[0]; j = p[1]; } return S;
  }
  // compounds are divided between their parts
  const SPL = Object.fromEntries('me·teen als·je·blieft a·po·theek in·chec·ken uit·chec·ken in·check·ba·lie ma·na·ger ca·na·da po·li·tie va·kan·tie schil·de·rij·en wacht·woord ant·woord ant·woor·den week·end wel·eens nood·uit·gang goe·den·a·vond gis·ter·a·vond van·a·vond lie·ve·lings·e·ten ach·ter·in waar·om te·gen·o·ver zwart-·wit·te zwart-·wit in·ge·ni·eur vrien·din·nen daar·om on·der·aan voor·al el·kaar bij·zon·der bij·zon·ders be·grijp vier·en·twin·tig vijf·en·twin·tig vijf·en·der·tig vijf·en·veer·tig zes·en·veer·tig een·en·twin·tig acht·en·tach·tig si·naas·ap·pel si·naas·ap·pel·sap'.split(' ').map(x => [x.replace(/·/g, ''), x.split('·')]));
  function analyse(word, ph) {
    let sy = syllables(ph); const L = align(word, ph), n = word.length, cutL = [0], X = SPL[word.toLowerCase()];
    if (X) { let q = 0, a = 0; sy = X.map((t, k) => { q += t.length; let b = k + 1 < X.length ? ph.findIndex((_, i) => i > a && L[i] && L[i][0] >= q) : ph.length; if (b < 0) b = ph.length; const r = [a, b]; a = b; return r; }); let c = 0; for (const t of X.slice(0, -1)) cutL.push(c += t.length); } else {
    for (let k = 1; k < sy.length; k++) { const i = sy[k][0] - 1, g = L[i] ? word.slice(L[i][0], L[i][1]).toLowerCase() : ''; if ((g === 'ch' || g === 'th') && isV(ph[i + 1]) && i > sy[k - 1][0]) { sy[k][0]--; sy[k - 1][1]--; } }     // la·chen
    for (let k = 1; k < sy.length; k++) { const i = sy[k][0]; let c = L[i] ? L[i][0] : cutL[k - 1]; const pv = L[i - 1], g = L[i] ? word.slice(L[i][0], L[i][1]).toLowerCase() : '';
      if (pv && L[i] && pv[0] === L[i][0]) c = pv[1]; else if (pv && c === pv[1] && L[i - 2] && L[i - 2][0] === pv[0] && word[pv[1] - 1] === 'w' && isV(ph[i])) c = pv[1] - 1; else if (pv && c === pv[1] && pv[1] - pv[0] === 2 && !isV(ph[i - 1]) && word[pv[0]].toLowerCase() === word[pv[0] + 1].toLowerCase() && isV(ph[i])) c = pv[0] + 1;   // ap·pel
      else if (pv && c === pv[1] && isV(ph[i]) && /(ng|ck|w)$/i.test(word.slice(pv[0], pv[1])) && pv[1] - pv[0] > 1) c = pv[1] - 1; else if (pv && c === pv[1] && g === 'ch' && /ss$/i.test(word.slice(0, c))) c -= 1;
      else if (g.length === 2 && g[0] === g[1] && !isV(ph[i])) c += 1; else if (pv && c > pv[1] && word[pv[1]] === '-') c = pv[1] + 1; cutL.push(Math.max(cutL[k - 1], Math.min(n, c))); } }
    for (let k = 1; k < sy.length; k++) if (cutL[k] >= (k + 1 < sy.length ? cutL[k + 1] : n)) { sy[k - 1] = [sy[k - 1][0], sy[k][1]]; sy.splice(k, 1); cutL.splice(k, 1); k--; } if (sy.length > 1 && cutL[1] === 0) { sy[1] = [0, sy[1][1]]; sy.shift(); cutL.splice(1, 1); }
    const main = Math.max(0, sy.findIndex(([a, b]) => ph.slice(a, b).some(p => /1$/.test(p)))), parts = sy.map(([a, b], k) => { const p = ph.slice(a, b); return { a, b, ph: p, tx: word.slice(cutL[k], k + 1 < sy.length ? cutL[k + 1] : n).replace(/^-|-$/g, ''), ipa: p.map(ipa1).join(''), st: k === main && sy.length > 1 ? 1 : 0, ar: arabic(p) }; });
    return { word, ph, syl: parts, letters: L, main, ipa: '/' + parts.map(s => (s.st === 1 ? 'ˈ' : '') + s.ipa).join('.').replace(/\.ˈ/g, 'ˈ') + '/' };
  }
  const AC = { P: 'پ', B: 'ب', T: 'ت', D: 'د', K: 'ك', GG: 'گ', F: 'ف', V: 'ڤ', S: 'س', Z: 'ز', SJ: 'ش', ZJ: 'ژ', G: 'خ', H: 'ه', M: 'م', N: 'ن', NG: 'نگ', L: 'ل', R: 'ر', W: 'و', J: 'ي' };
  const AV = { AA: 'َا', A: 'َ', EE: 'ِي', E: 'ِ', IE: 'ِي', I: 'ِ', OO: 'ُو', O: 'ُ', OE: 'ُو', UU: 'ُو', U: 'ُ', EU: 'ُو', UI: 'َوْيْ', IJ: 'َيْ', OU: 'َاوْ', AX: 'ِ' }, A0 = { AA: 'آ', A: 'أَ', EE: 'إي', E: 'إِ', IE: 'إي', I: 'إِ', OO: 'أو', O: 'أُ', OE: 'أو', UU: 'أو', U: 'أُ', EU: 'أو', UI: 'أَوْيْ', IJ: 'أَيْ', OU: 'آوْ', AX: 'إِ' };
  function arabic(ph) { let o = ''; ph.forEach((p, i) => { const b = bare(p); if (isV(p)) o += i === 0 || isV(ph[i - 1]) ? A0[b] : AV[b]; else { const nx = ph[i + 1]; o += (AC[b] || '') + (nx && isV(nx) ? '' : 'ْ'); } }); return o.replace(/ْ$/, ''); }
  // a word that is not on the list: Dutch spelling is regular enough to read it
  const VO = [['ieuw', 'IE J W'], ['eeuw', 'EE W'], ['aai', 'AA J'], ['ooi', 'OO J'], ['oei', 'OE J'], ['auw', 'OU'], ['ouw', 'OU'], ['aa', 'AA'], ['ee', 'EE'], ['oo', 'OO'], ['uu', 'UU'], ['ie', 'IE'], ['oe', 'OE'], ['eu', 'EU'], ['ui', 'UI'], ['ij', 'IJ'], ['ei', 'IJ'], ['ou', 'OU'], ['au', 'OU']], CO = [['sch', 'S G'], ['ch', 'G'], ['ng', 'NG'], ['nk', 'NG K'], ['sj', 'SJ'], ['th', 'T'], ['ph', 'F'], ['qu', 'K W'], ['ck', 'K'], ['dt', 'T'], ['b', 'B'], ['c', 'K'], ['d', 'D'], ['f', 'F'], ['g', 'G'], ['h', 'H'], ['j', 'J'], ['k', 'K'], ['l', 'L'], ['m', 'M'], ['n', 'N'], ['p', 'P'], ['q', 'K'], ['r', 'R'], ['s', 'S'], ['t', 'T'], ['v', 'V'], ['w', 'W'], ['x', 'K S'], ['z', 'Z']];
  const LONG = { a: 'AA', e: 'EE', i: 'IE', o: 'OO', u: 'UU', y: 'IE' }, SHORT = { a: 'A', e: 'E', i: 'I', o: 'O', u: 'U', y: 'I' }, PRE = /^(be|ge|ver|te)(?=[^aeiou]*[aeiou])/;
  function guess(word) {
    let w = word.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''), o = [], pre = PRE.exec(w), at = 0, seen = 0; const n = w.length, V = c => /[aeiouy]/.test(c || ''), main = pre ? 1 : 0;
    while (at < n) { const r = VO.find(([g]) => w.startsWith(g, at)); if (r) { const q = r[1].split(' '); o.push(q[0] + (seen++ === main ? '1' : '0'), ...q.slice(1)); at += r[0].length; continue; }
      const c = w[at]; if (V(c)) { const rest = w.slice(at + 1), end = !rest, open = end || /^[^aeiouy][aeiouy]/.test(rest) && !/^ch/.test(rest); let p; if (c === 'e' && (pre && at < pre[0].length || seen && (end || /^(n|r|l|m|s|t|rs|ls|ns|nd)$/.test(rest)))) p = 'AX0'; else if (seen && /^i[gk]$/.test(w.slice(at))) p = 'AX0'; else p = (open ? LONG : SHORT)[c] + (seen === main ? '1' : '0'); seen++; o.push(p); at++; continue; }
      if (w[at + 1] === c) { at++; continue; } const k = CO.find(([g]) => w.startsWith(g, at)); if (!k) { at++; continue; } let q = k[1].split(' '); at += k[0].length; if (at >= n || k[0] === 'sch' && 0) q = q.map(x => ({ B: 'P', D: 'T' }[x] || x)); o.push(...q); }
    if (/isch$/.test(w)) o = [...o.slice(0, -3), 'IE0', 'S']; if (!o.some(p => /1$/.test(p))) { const i = o.findIndex(isV); if (i >= 0 && bare(o[i]) !== 'AX') o[i] = bare(o[i]) + '1'; } return o;
  }
  return { isV, bare, IPA, ipa1, syllables, align, analyse, arabic, guess };
}
if (typeof module !== 'undefined') module.exports = { createPhonetics };
