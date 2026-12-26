/* الصوت — recorded voices, with slow motion and playback of single syllables. */
/* سرعة الصوت — one speed for every voice, kept per person and shared by the English and the Dutch section */
const Rate = {
  ALL: [1.5, 1, .9, .8, .7, .6], mem: {}, get key() { return 'nutq-rate-u' + Users.cur; },
  get v() { let x = this.mem[this.key]; if (x == null) { try { x = +localStorage.getItem(this.key); } catch { /* storage closed */ } x = this.mem[this.key] = this.ALL.includes(x) ? x : 1; } return x; },
  set v(x) { this.mem[this.key] = x; try { localStorage.setItem(this.key, x); } catch { /* storage closed */ } },
  get slow() { const s = S.set.slow || .7; return this.v > s ? s : Math.max(.5, Math.round(this.v * 10 - 1) / 10); }   // the slow button is always slower than the chosen speed
};
const Snd = (() => {
  let ctx = null, cur = null, idx = null; const packs = new Map(), bufs = new Map();
  const DELAY = 1105 / 24000;                                                     // silence that MP3 adds in front
  const RATE = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
  function full(u) { let n = 0; for (let i = 0; i + 4 <= u.length && u[i] === 255 && (u[i + 1] & 224) === 224;) { const r = RATE[u[i + 2] >> 4]; if (!r) break; i += 3 * r + (u[i + 2] >> 1 & 1); n++; } return n * .024; } // true length in seconds: 24 ms per MP3 frame
  function ac() { if (!ctx || ctx.state === 'closed') { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); } if (ctx.state !== 'running') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } return ctx; }
  // a phone lets a page make sound only from inside a tap, and silences it after a call or a locked screen: every tap wakes it again
  const wake = () => { if (ctx && ctx.state === 'running') return; const c = ac(); if (c) try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); } catch { /* not ready yet */ } };
  for (const e of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(e, wake, { capture: true, passive: true });
  const hash = s => { let a = 2166136261, b = 5381; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b, 33) ^ c; } return (a >>> 0).toString(36) + (b >>> 0 & 1023).toString(36); };
  const session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch { /* only on iOS */ } };
  async function index() { return idx || (idx = await Files.json('audio/index.json')); }
  const soft = w => acc() === 'uk' ? null : (idx && idx.soft || {})[w] || null;                // sounds of this word that the engine doubts even in our own recording
  // the chosen accent: every speaker has a partner from the other country. raw = exactly this voice
  const PAIR = { uk: { af_heart: 'bf_emma', af_bella: 'bf_isabella', af_nova: 'bf_alice', af_sarah: 'bf_lily', am_michael: 'bm_george', am_eric: 'bm_lewis', am_puck: 'bm_fable', am_fenrir: 'bm_daniel' }, us: { bf_emma: 'af_sarah', bf_isabella: 'af_bella', bf_alice: 'af_nova', bm_george: 'am_michael', bm_lewis: 'am_eric', bm_fable: 'am_puck' } };
  const acc = () => S.set.accent === 'uk' ? 'uk' : 'us', more = {}; const other = a => more[a] || (more[a] = Files.json(`audio/${a}.json`).catch(() => { delete more[a]; return null; }));
  async function find(v, t, raw) { // → [pack, from, bytes, times, symbols]
    const I = await index(), at = (X, w) => { const e = X && X.c[hash(w + '|' + t)]; return e ? [X.packs[e[0]], ...e.slice(1)] : null; }, a = acc(), w = !raw && PAIR[a][v]; if (w) { const e = at(await other(a), w) || at(I, w); if (e) return e; } return at(I, v);
  }
  async function pack(n) {
    if (packs.has(n)) { const p = packs.get(n); packs.delete(n); packs.set(n, p); return p; }
    const p = Files.bin('audio/' + n + '.mp3'); packs.set(n, p); p.catch(() => packs.delete(n)); if (packs.size > 14) packs.delete(packs.keys().next().value); return p;
  }
  async function clip(v, t, own) { // → {buf, b:[[start,end] seconds], d, ph}
    const key = (own ? '=' : acc()) + v + '|' + t; if (bufs.has(key)) return bufs.get(key);
    const e = await find(v, t, own); if (!e) return null; const raw = await pack(e[0]), c = ac(); if (!c) return null;
    const mp3 = raw.slice(e[1], e[1] + e[2]), len = full(new Uint8Array(mp3)), buf = await new Promise((ok, no) => { const r = c.decodeAudioData(mp3, ok, no); if (r && r.catch) r.catch(no); });
    const gone = len - buf.duration, lead = gone > .003 ? Math.max(0, DELAY - gone) : DELAY;       // some browsers already remove that silence
    const b = []; let q = 0; for (let i = 0; i < e[3].length; i += 2) { const s = q + e[3][i], z = s + e[3][i + 1]; b.push([s * .005 + lead, z * .005 + lead]); q = s; }
    const o = { buf, b, ph: e[4] || null }; bufs.set(key, o); if (bufs.size > 60) bufs.delete(bufs.keys().next().value); return o;
  }
  // slow motion without changing the pitch (overlap-add with waveform matching)
  function stretch(x, sr, speed) {
    const W = Math.round(sr * .034) & ~1, H = W >> 1, S = Math.round(sr * .009), n = Math.max(W, Math.round(x.length / speed)), o = new Float32Array(n + W), win = new Float32Array(W); for (let i = 0; i < W; i++) win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / W);
    let prev = 0; for (let k = 0; k * H < n; k++) {
      let p = Math.round(k * H * speed); if (k) { const ref = prev + H; let best = -Infinity, bp = p; for (let d = -S; d <= S; d += 2) { const q = p + d; if (q < 0 || q + H >= x.length || ref + H >= x.length) continue; let c = 0; for (let i = 0; i < H; i += 4) c += x[q + i] * x[ref + i]; if (c > best) { best = c; bp = q; } } p = bp; }
      if (p < 0) p = 0; prev = p; const at = k * H; for (let i = 0; i < W && p + i < x.length && at + i < o.length; i++) o[at + i] += x[p + i] * win[i];
    }
    return o.subarray(0, n);
  }
  function part(buf, from, to, speed) { // cut + optional stretch + soft edges → AudioBuffer
    const sr = buf.sampleRate, a = Math.max(0, Math.floor(from * sr)), z = Math.min(buf.length, Math.ceil(to * sr)); let x = buf.getChannelData(0).slice(a, z); if (speed && Math.abs(speed - 1) > .03) x = stretch(x, sr, speed); else x = Float32Array.from(x);
    const f = Math.min(Math.round(sr * .012), x.length >> 2); for (let i = 0; i < f; i++) { x[i] *= i / f; x[x.length - 1 - i] *= i / f; } const o = ctx.createBuffer(1, Math.max(1, x.length), sr); o.getChannelData(0).set(x); return o;
  }
  function stop() { if (cur) { const c = cur; cur = null; clearTimeout(c.tm); try { c.src && c.src.stop(); } catch { /* already ended */ } cancelAnimationFrame(c.raf); c.end && c.end(false); } if (window.speechSynthesis) speechSynthesis.cancel(); document.documentElement.classList.remove('speaking'); }
  function run(buf, o = {}) { // play one AudioBuffer; o.marks [[s,e]] in seconds of the original, o.onMark(i)
    stop(); const c = ac(); if (!c) return Promise.resolve(false); session('playback');
    return new Promise(done => {
      const src = c.createBufferSource(), an = c.createAnalyser(); an.fftSize = 256; const dat = new Uint8Array(128); src.buffer = buf; src.connect(an); an.connect(c.destination); const me = cur = { src, end: done }, c0 = c.currentTime, t0 = c0 + .02, sp = o.speed || 1; let last = -1; src.start(t0);
      me.tm = setTimeout(() => { if (cur !== me || c.currentTime > c0) return; if (o.again) return stop(); me.end = null; stop(); ctx = null; try { c.close(); } catch { /* already closed */ } run(buf, { ...o, again: true }).then(done); }, 1600);   // the phone's sound got stuck: start it afresh once
      document.documentElement.classList.add('speaking');
      const tick = () => { if (cur !== me) return; const t = (c.currentTime - t0) * sp + (o.from || 0); if (o.marks && o.onMark) { let k = -1; for (let i = 0; i < o.marks.length; i++) if (t >= o.marks[i][0] - .02) k = i; if (k >= 0 && t > o.marks[k][1] + .35) k = -1; if (k !== last) { last = k; o.onMark(k); } } an.getByteTimeDomainData(dat); let m = 0; for (const v of dat) m = Math.max(m, Math.abs(v - 128)); document.documentElement.style.setProperty('--beak', Math.min(1, m / 50).toFixed(2)); me.raf = requestAnimationFrame(tick); }; tick();
      src.onended = () => { if (cur !== me) return; cur = null; clearTimeout(me.tm); cancelAnimationFrame(me.raf); document.documentElement.classList.remove('speaking'); o.onMark && o.onMark(-1); done(true); };
    });
  }
  // --- public: play a recorded text. o: {slow, speed, onMark, syl:[from,to) phones}
  async function play(v, t, o = {}) {
    const my = ++seq; const speed = o.speed ? Math.min(o.speed, Rate.v) : o.slow ? Rate.slow : Rate.v; let k = null;
    try { k = await clip(v, t, o.raw); } catch (x) { console.warn('audio', x); }
    if (my !== seq) return false; if (!k) return say(t, o);
    let a = k.b.length ? k.b[0][0] : 0, z = k.buf.duration;                             // the recording really begins at its first sound
    if (o.syl && k.b.length > 1) { if (o.syl[0] > 0) a = k.b[o.syl[0]][0] - .012; z = o.syl[1] >= k.b.length ? k.buf.duration : k.b[o.syl[1] - 1][1] + .012; }
    if (o.word != null && k.b[o.word]) { a = Math.max(a, k.b[o.word][0] - .03); z = k.b[o.word][1] + .05; }
    const buf = Math.abs(speed - 1) > .03 || a > .004 || z < k.buf.duration ? part(k.buf, a, z, speed) : k.buf; return run(buf, { ...o, marks: k.b, from: a, speed });
  }
  let seq = 0;
  // --- anything that was not recorded: Claude's voice or the browser's own voice
  let voices = []; const load = () => { voices = window.speechSynthesis ? speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang)) : []; }; if (window.speechSynthesis) { load(); speechSynthesis.addEventListener?.('voiceschanged', load); }
  async function say(t, o = {}) {
    const my = ++seq; stop(); if (Cloud.tts) { try { document.documentElement.classList.add('speaking'); await Cloud.tts.speak(t, { voice: 'buttery', rate: o.slow ? Rate.slow : Rate.v, language: 'en' }); return true; } catch (x) { if (x && x.code === 'not_granted') Cloud.tts = null; } finally { document.documentElement.classList.remove('speaking'); } }
    if (my !== seq || !window.speechSynthesis) return false; const uk = o.uk ?? S.set.accent === 'uk'; load(); const v = voices.find(x => (uk ? /GB/ : /US/).test(x.lang) && /natural|google|samantha|enhanced|premium/i.test(x.name)) || voices.find(x => (uk ? /GB/ : /US/).test(x.lang)) || voices[0];
    return new Promise(done => { const u = new SpeechSynthesisUtterance(t); if (v) u.voice = v; u.lang = v ? v.lang : uk ? 'en-GB' : 'en-US'; u.rate = .95 * (o.slow ? Rate.slow : Rate.v); const fin = ok => { clearTimeout(tm); document.documentElement.classList.remove('speaking'); o.onMark && o.onMark(-1); done(ok); }; const tm = setTimeout(() => fin(false), 2500 + t.length * 160 / Math.min(1, Rate.v)); u.onstart = () => document.documentElement.classList.add('speaking'); u.onend = () => fin(true); u.onerror = () => fin(false); if (o.onMark) { const st = [...t.matchAll(/\S+/g)].map(m => m.index); u.onboundary = e => { if (e.name && e.name !== 'word') return; let k = 0; while (k + 1 < st.length && st[k + 1] <= e.charIndex) k++; o.onMark(k); }; } speechSynthesis.speak(u); });
  }
  const mine = (x, sr) => { const c = ac(), b = c.createBuffer(1, x.length, sr); let p = .01; for (const v of x) p = Math.max(p, Math.abs(v)); const d = b.getChannelData(0); for (let i = 0; i < x.length; i++) d[i] = x[i] * Math.min(12, .7 / p); return run(b); };
  // --- tiny sound effects made on the spot
  function fx(kind) { if (S.set.fx === false) return; const c = ac(); if (!c) return; const N = { good: [[660, 0, .09], [880, .09, .16]], great: [[523, 0, .09], [659, .09, .09], [784, .18, .09], [1047, .27, .24]], bad: [[330, 0, .12], [262, .11, .2]], tap: [[740, 0, .04]], rec: [[880, 0, .07]] }[kind]; if (!N) return; for (const [f, t, d] of N) { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, c.currentTime + t); g.gain.linearRampToValueAtTime(.12, c.currentTime + t + .012); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + t + d + .08); o.connect(g).connect(c.destination); o.start(c.currentTime + t); o.stop(c.currentTime + t + d + .1); } }
  return { ac, play, say, soft, stop: () => { seq++; stop(); }, find, clip, mine, fx, session, hash, stretch, has: async (v, t, raw) => !!(await find(v, t, raw)) };
})();
