/* الأصوات والمقاطع — ARPAbet phones → IPA, syllables, which letters make which sound, and an approximate Arabic spelling. */
function createPhonetics() {
  'use strict';
  const isV = p => /\d$/.test(p), bare = p => p.replace(/\d$/, '');
  const IPA = { AA: 'ɑː', AE: 'æ', AH: 'ʌ', AO: 'ɔː', AW: 'aʊ', AY: 'aɪ', EH: 'e', ER: 'ɜːr', EY: 'eɪ', IH: 'ɪ', IY: 'iː', OW: 'oʊ', OY: 'ɔɪ', UH: 'ʊ', UW: 'uː',
    B: 'b', CH: 'tʃ', D: 'd', DH: 'ð', F: 'f', G: 'ɡ', HH: 'h', JH: 'dʒ', K: 'k', L: 'l', M: 'm', N: 'n', NG: 'ŋ', P: 'p', R: 'r', S: 's', SH: 'ʃ', T: 't', TH: 'θ', V: 'v', W: 'w', Y: 'j', Z: 'z', ZH: 'ʒ' };
  const GB = { OH: 'ɒ', IA: 'ɪə', EA: 'eə', UA: 'ʊə' }, GBA = { OH: 'ُ', IA: 'ِيَ', EA: 'ِ', UA: 'ُوَ' };
  function ipa1(p, next, gb) { // gb: undefined = American; '' or one of GB = British
    const b = bare(p), s = isV(p) ? p.slice(-1) : ''; if (gb) return GB[gb]; if (gb === '') { if (b === 'ER') return s === '0' ? 'ə' : 'ɜː'; if (b === 'OW') return 'əʊ'; }
    if (s === '0') { if (b === 'AH') return 'ə'; if (b === 'ER') return 'ər'; if (b === 'IY') return 'i'; if (b === 'UW') return 'u'; }
    if (next === 'R' && (b === 'AO' || b === 'AA')) return b === 'AO' ? 'ɔː' : 'ɑː';
    return IPA[b] || b.toLowerCase();
  }
  // ---- syllables: onset as large as English allows, but a short stressed vowel keeps one consonant (vis·it, sev·en)
  const ON2 = new Set('P L,P R,P Y,B L,B R,B Y,T R,T W,D R,D W,K L,K R,K W,K Y,G L,G R,G W,G Y,F L,F R,F Y,V Y,TH R,TH W,SH R,S L,S W,S M,S N,S P,S T,S K,S F,M Y,HH Y,N Y,V R'.split(','));
  const ON3 = new Set('S P L,S P R,S P Y,S T R,S K R,S K W,S K Y'.split(','));
  const LAX = new Set(['IH', 'EH', 'AE', 'AH', 'UH']);
  function syllables(ph) { // → [[from,to), …] over phones
    const v = []; ph.forEach((p, i) => { if (isV(p)) v.push(i); });
    if (v.length < 2) return [[0, ph.length]];
    const cut = [0];
    for (let k = 1; k < v.length; k++) {
      const a = v[k - 1], b = v[k], n = b - a - 1, cs = ph.slice(a + 1, b);
      let on = 0;
      if (n >= 3 && ON3.has(cs.slice(-3).join(' '))) on = 3;
      else if (n >= 2 && ON2.has(cs.slice(-2).join(' '))) on = 2;
      else if (n >= 1) on = cs[n - 1] === 'NG' ? 0 : 1;
      const st = ph[a].slice(-1), lax = LAX.has(bare(ph[a])) && st !== '0' || (bare(ph[a]) === 'AA' && st === '1' && n === 1);
      if (lax && on === n && n >= 1 && !(on >= 2 && cs[0] !== 'S')) on = n - 1;
      if (n === 1 && ['HH', 'W', 'Y', 'SH', 'ZH'].includes(cs[0])) on = 1; else if (n === 1 && lax) on = 0;
      cut.push(b - on);
    }
    return cut.map((c, i) => [c, i + 1 < cut.length ? cut[i + 1] : ph.length]);
  }
  // ---- letters ↔ phones
  const G = {
    AA: 'a o ah e au ea ho aa i', AE: 'a ai au', AH: 'u o a e i ou y oo io eo ea ia ai oe iou eou ie ei au oi ough ah', AO: 'o a au aw oa ou ough augh oo oar', AW: 'ou ow ough au hou', AY: 'i y ie igh eigh uy ai eye is ei ay ia', EH: 'e ea a ai ie ay ei eo u ae hei',
    ER: 'er ir ur or ear ar our re yr err urr ure eur olo irr oar r ere wer orr ier arr', EY: 'a ai ay ei eigh ey ea e é et aigh ae ee au', IH: 'i y e a u ui o ie ei ea ee ai ia', IY: 'e ee ea y ie ei ey i eo ay ae ia oe', OW: 'o oa ow oe ou ough eau ew oh', OY: 'oi oy', UH: 'oo u ou o', UW: 'oo u ue ew ou ui o oe eau ough wo ieu',
    B: 'b bb pb', CH: 'ch tch t c ti', D: 'd dd ed ld', DH: 'th the', F: 'f ff ph gh lf ft', G: 'g gg gh gu gue', HH: 'h wh', JH: 'j g dg dge gg d di ge dj', K: 'k c ck ch cc qu q que cq lk kh', L: 'l ll le sl lle', M: 'm mm mb mn lm me gm', N: 'n nn kn gn pn ne nd', NG: 'ng n ngue', P: 'p pp ph', R: 'r rr wr rh re',
    S: 's ss c ce sc ps st sw se z sce sch', SH: 'sh ti ci ss ch s si ssi ce sci sch c t', T: 't tt ed bt pt th te cht ght ct d tte', TH: 'th the', V: 'v f ve ph vv', W: 'w wh u o', Y: 'y i u e j', Z: 'z zz s se ss x ze sc ts', ZH: 's si g ge z ti zi'
  };
  for (const k in G) G[k] = new Set(G[k].split(' '));
  const PAIR = { 'K S': 'x xe cc xc', 'G Z': 'x', 'K SH': 'x xi', 'Y UW': 'u ue ew eau eu ui', 'Y AH': 'u io ia', 'Y UH': 'u', 'Y ER': 'ur ure', 'W AH': 'o', 'K W': 'qu', 'AH L': 'le l', 'AH M': 'm', 'W AY': 'oi', 'W AA': 'oi', 'Y AO': 'ur', 'AY ER': 'ire yre', 'T S': 'zz z', 'ER R': 'ur ar er r', 'W ER': 'or', 'K ZH': 'x', 'AW ER': 'our' };
  for (const k in PAIR) PAIR[k] = new Set(PAIR[k].split(' '));
  function align(word, ph) { // → [[from,to) letters per phone]; phones sharing letters repeat the span
    const w = word.toLowerCase(), n = w.length, m = ph.length, B = ph.map(bare), INF = 1e9;
    const C = Array.from({ length: n + 1 }, () => new Float64Array(m + 1).fill(INF)), P = Array.from({ length: n + 1 }, () => new Array(m + 1)); C[0][0] = 0;
    const put = (i, j, c, a) => { if (c < C[i][j]) { C[i][j] = c; P[i][j] = a; } };
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      const c = C[i][j]; if (c >= INF) continue;
      if (i < n) put(i + 1, j, c + (/[^a-zé]/.test(w[i]) ? 0 : w[i] === 'e' ? .6 : 1), [i, j, 0]);            // silent letter
      if (j < m) {
        for (let l = 1; l <= 4 && i + l <= n; l++) { const g = w.slice(i, i + l); if (G[B[j]] && G[B[j]].has(g)) put(i + l, j + 1, c + .02 * l + (l > 1 && /e$/.test(g) && isV(ph[j]) === false && i + l < n ? .15 : 0), [i, j, 1]); else if (l === 1) put(i + 1, j + 1, c + 3, [i, j, 1]); }
        if (j + 1 < m) { const s = PAIR[B[j] + ' ' + B[j + 1]]; if (s) for (let l = 1; l <= 4 && i + l <= n; l++) if (s.has(w.slice(i, i + l))) put(i + l, j + 2, c + .05, [i, j, 2]); }
        put(i, j + 1, c + 3.5, [i, j, 1]);
      }
    }
    const S = new Array(m); let i = n, j = m;
    while (i > 0 || j > 0) { const p = P[i][j]; if (!p) break; for (let k = 0; k < p[2]; k++) S[p[1] + k] = [p[0], i]; i = p[0]; j = p[1]; }
    return S;
  }
  // ---- everything the screen needs about one word
  const CUT = { cupboard: [3], raspberry: [4], iron: [1], interesting: [2, 6] };
  function analyse(word, ph) {
    let sy = syllables(ph); const L = align(word, ph), n = word.length, cutL = [0];
    for (let k = 1; k < sy.length; k++) {
      const i = sy[k][0]; let c = L[i] ? L[i][0] : cutL[k - 1];
      const pv = L[i - 1];
      if (pv && L[i] && pv[0] === L[i][0]) c = pv[1];                                                       // one letter, two sounds (x): stays left
      else if (pv && pv[1] - pv[0] === 2 && !isV(ph[i - 1]) && word[pv[0]].toLowerCase() === word[pv[0] + 1].toLowerCase() && pv[1] === c && isV(ph[i])) c = pv[0] + 1; // hap·py
      else if (pv && c > pv[1]) { let q = pv[1]; while (q < c && /[^aiou-]/.test(word[q].toLowerCase()) && word[q] !== '-') q++; c = word[q] === '-' ? q + 1 : Math.max(pv[1], Math.min(c, q)); if (c < L[i][0] && /[a-z]/i.test(word[c] || '')) c = L[i][0]; }
      if (L[i] && c === L[i][0]) { const g = word.slice(L[i][0], L[i][1]).toLowerCase(); if (g === 'ght') c += 2; else if (g.length >= 2 && g[0] === g[1] && !isV(ph[i])) c += 1; } // of·fice, daugh·ter
      if (CUT[word.toLowerCase()]) c = CUT[word.toLowerCase()][k - 1] ?? c;
      cutL.push(Math.max(cutL[k - 1], Math.min(n, c)));
    }
    for (let k = 1; k < sy.length; k++) if (cutL[k] >= (k + 1 < sy.length ? cutL[k + 1] : n) || /^re?$/i.test(word.slice(cutL[k], k + 1 < sy.length ? cutL[k + 1] : n))) { sy[k - 1] = [sy[k - 1][0], sy[k][1]]; sy.splice(k, 1); cutL.splice(k, 1); k--; } // fire, hour: one chip
    if (sy.length > 1 && cutL[1] === 0) { sy[1] = [0, sy[1][1]]; sy.shift(); cutL.splice(1, 1); }
    const main = Math.max(0, sy.findIndex(([a, b]) => ph.slice(a, b).some(p => /1$/.test(p))));
    const parts = sy.map(([a, b], k) => { const p = ph.slice(a, b); return { a, b, ph: p, tx: word.slice(cutL[k], k + 1 < sy.length ? cutL[k + 1] : n).replace(/^-|-$/g, ''), ipa: p.map((x, i) => ipa1(x, ph[a + i + 1], ph.gb && ph.gb[a + i])).join(''), st: k === main && sy.length > 1 ? 1 : p.some(x => /2$/.test(x)) ? 2 : 0, ar: arabic(p, ph.gb && ph.gb.slice(a, b)) }; });
    return { word, ph, syl: parts, letters: L, main, ipa: '/' + parts.map(s => (sy.length > 1 && s.st === 1 ? 'ˈ' : s.st === 2 ? 'ˌ' : '') + s.ipa).join(sy.length > 1 ? '.' : '').replace(/\.([ˈˌ])/g, '$1') + '/' };
  }
  // ---- approximate Arabic spelling with vowel signs, one syllable at a time
  const AC = { B: 'ب', CH: 'تش', D: 'د', DH: 'ذ', F: 'ف', G: 'گ', HH: 'هـ', JH: 'ج', K: 'ك', L: 'ل', M: 'م', N: 'ن', NG: 'نگ', P: 'پ', R: 'ر', S: 'س', SH: 'ش', T: 'ت', TH: 'ث', V: 'ڤ', W: 'و', Y: 'ي', Z: 'ز', ZH: 'ژ' };
  const AV = { AA: 'َا', AE: 'َا', AH: 'َ', AO: 'و', AW: 'َاو', AY: 'َاي', EH: 'ِ', ER: 'ِر', EY: 'َي', IH: 'ِ', IY: 'ِي', OW: 'َو', OY: 'ُوي', UH: 'ُ', UW: 'ُو' };
  const A0 = { AA: 'آ', AE: 'آ', AH: 'أَ', AO: 'أو', AW: 'آو', AY: 'آي', EH: 'إِ', ER: 'إِر', EY: 'أَي', IH: 'إِ', IY: 'إِي', OW: 'أَو', OY: 'أُوي', UH: 'أُ', UW: 'أُو' };
  function arabic(ph, gb) {
    let o = '';
    ph.forEach((p, i) => { const b = bare(p), g = gb && isV(p) ? gb[i] ? GBA[gb[i]] : b === 'ER' ? (/0$/.test(p) ? 'َ' : 'ِ') : '' : ''; if (g) o += i === 0 ? (g[0] === 'ِ' ? 'إ' : 'أ') + g : g; else if (isV(p)) o += i === 0 ? A0[b] : AV[b]; else { const nx = ph[i + 1]; let c = AC[b] || ''; if (b === 'HH') c = 'ه'; o += c + (nx && isV(nx) ? '' : 'ْ'); } });
    return o.replace(/ْ$/, '').replace(/ِرْر/g, 'ِر');
  }
  // reading unknown words: a light letter-to-sound guess so nothing is ever left silent
  const LTS = [['tion', 'SH AH0 N'], ['sion', 'ZH AH0 N'], ['ough', 'AO1'], ['augh', 'AO1'], ['eigh', 'EY1'], ['igh', 'AY1'], ['tch', 'CH'], ['dge', 'JH'], ['ing', 'IH0 NG'], ['ch', 'CH'], ['sh', 'SH'], ['th', 'TH'], ['ph', 'F'], ['wh', 'W'], ['ck', 'K'], ['ng', 'NG'], ['qu', 'K W'], ['ee', 'IY1'], ['ea', 'IY1'], ['oo', 'UW1'], ['ou', 'AW1'], ['ow', 'OW1'], ['ai', 'EY1'], ['ay', 'EY1'], ['oa', 'OW1'], ['oi', 'OY1'], ['oy', 'OY1'], ['au', 'AO1'], ['aw', 'AO1'], ['ew', 'UW1'], ['er', 'ER0'], ['ir', 'ER1'], ['ur', 'ER1'], ['ar', 'AA1 R'], ['or', 'AO1 R'], ['a', 'AE1'], ['b', 'B'], ['c', 'K'], ['d', 'D'], ['e', 'EH1'], ['f', 'F'], ['g', 'G'], ['h', 'HH'], ['i', 'IH1'], ['j', 'JH'], ['k', 'K'], ['l', 'L'], ['m', 'M'], ['n', 'N'], ['o', 'AA1'], ['p', 'P'], ['q', 'K'], ['r', 'R'], ['s', 'S'], ['t', 'T'], ['u', 'AH1'], ['v', 'V'], ['w', 'W'], ['x', 'K S'], ['y', 'IY0'], ['z', 'Z']];
  function guess(word) {
    let w = word.toLowerCase().replace(/[^a-z]/g, '').replace(/([b-df-hj-np-tv-z])\1/g, '$1'), o = [], magic = /[aeiou][b-df-hj-np-tv-z]e$/.test(w);
    if (magic) { const L = { a: 'EY1', e: 'IY1', i: 'AY1', o: 'OW1', u: 'UW1' }, v = w[w.length - 3], h = guess(w.slice(0, -3)); return [...(w.length > 3 ? h : []), L[v], ...guess(w[w.length - 2])]; }
    if (w.length > 3) w = w.replace(/e$/, '');
    while (w) { const r = LTS.find(([g]) => w.startsWith(g)); if (!r) { w = w.slice(1); continue; } o.push(...r[1].split(' ')); w = w.slice(r[0].length); }
    let seen = 0; return o.map(p => isV(p) ? p.slice(0, -1) + (seen++ ? '0' : '1') : p);
  }
  function cost(word, ph) { const L = align(word, ph); return L.filter((x, i) => { const g = word.toLowerCase().slice(x[0], x[1]), b = bare(ph[i]), o = [L[i - 1], L[i + 1]].some(y => y && y[0] === x[0] && y[1] === x[1]); return !o && !(G[b] && G[b].has(g)); }).length; }
  return { cost, isV, bare, IPA, ipa1, syllables, align, analyse, arabic, guess };
}
if (typeof module !== 'undefined') module.exports = { createPhonetics };
