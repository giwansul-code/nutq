/* عامل الخلفية — loads the listening engine once, keeps it on the phone, and answers: which words, which sounds, how good. */
/* global ort, createEar, createJudge, importScripts, DecompressionStream */
const MARK = self.location.search; importScripts('../../ort/ort.wasm.min.js', 'ear.js' + MARK, 'judge.js' + MARK);
let ses = null, ear = null, judge = null, kept = new Map(); const VER = 'nutq-engine-nl-1';
const tell = (o) => postMessage({ id: 0, ...o });
async function grab(url, on) { // download with progress, remembered by the browser
  let c = null; try { c = await caches.open(VER); const h = await c.match(url); if (h) { const b = await h.arrayBuffer(); on(b.byteLength, b.byteLength); return b; } } catch { c = null; }
  for (let k = 0; ; k++) try {
    const r = await fetch(url, k ? { cache: 'reload' } : {}); if (!r.ok) throw new Error(url + ' ' + r.status); const n = +(r.headers.get('x-size') || r.headers.get('content-length') || 0), P = []; let got = 0; if (r.body && r.body.getReader) { const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; P.push(value); got += value.length; on(got, n); } } else { const b = new Uint8Array(await r.arrayBuffer()); P.push(b); got = b.length; on(got, got); }
    const u = new Uint8Array(got); let o = 0; for (const p of P) { u.set(p, o); o += p.length; } if (c) try { await c.put(url, new Response(u, { headers: { 'content-type': 'application/octet-stream' } })); } catch { /* no room: it is downloaded again next time */ } return u.buffer;
  } catch (x) { if (k >= 3) throw x; await new Promise(r => setTimeout(r, 800 * (k + 1))); }
}
async function tidyUp(urls) { try { const c = await caches.open(VER); for (const r of await c.keys()) if (!urls.includes(r.url)) await c.delete(r); } catch { /* nothing kept */ } }   // engine files of an earlier version
async function gunzip(buf) { const u = new Uint8Array(buf); if (!(u[0] === 31 && u[1] === 139)) return buf; if (typeof DecompressionStream === 'undefined') throw new Error('old browser'); return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
async function init(m) {
  const F = m.files, tot = F.reduce((s, f) => s + f[1], 0), got = F.map(() => 0), t0 = performance.now(); const B = await Promise.all(F.map(([u], i) => grab(u, (a) => { got[i] = Math.min(a, F[i][1]); tell({ load: got.reduce((x, y) => x + y, 0) / tot }); }))); const t1 = performance.now(); tidyUp(F.map(f => f[0]));
  tell({ load: 1, step: 'open' }); const [model, wasm, conf] = await Promise.all(B.map(gunzip)), CF = JSON.parse(new TextDecoder().decode(conf)); ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = wasm; ort.env.wasm.wasmPaths = new URL('../../ort/', self.location.href).href; ort.env.logLevel = 'error';
  ses = await ort.InferenceSession.create(new Uint8Array(model), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }); const t2 = performance.now();
  ear = createEar(CF); judge = createJudge(ear, CF.th); await run(new Float32Array(16000)); return { get: Math.round(t1 - t0), open: Math.round(t2 - t1), first: Math.round(performance.now() - t2) };
}
async function run(x) { const f = ear.feat(ear.even(x)), r = await ses.run({ features: new ort.Tensor('float32', f.d, [1, f.T, 20]), ivector: new ort.Tensor('float32', ear.ivec(f.T), [1, f.T, 30]) }), L = r.log_probs, e = ear.matrix(L.data, L.dims[1], f.n); return { lp: e, T: e.T, e }; }
let chain = Promise.resolve();
onmessage = ({ data: m }) => { chain = chain.then(async () => {
  const t = performance.now(); let r; try {
    if (m.op === 'ping') r = 1; else if (m.op === 'init') r = await init(m);
    else if (m.op === 'part') { if (m.old) r = null; else { const q = await run(m.x); r = { text: (ear.search(q.lp, q.T, { wide: 9, most: 350, bias: m.bias, n: 1 })[0] || { t: [] }).t.join(' ') }; } }
    else if (m.op === 'hear') { const q = await run(m.x), n = ear.search(q.lp, q.T, { beam: 24, bias: m.bias, oov: m.oov, n: 6 }); kept.set(m.id, q); if (kept.size > 4) kept.delete(kept.keys().next().value); r = { key: m.id, ch: [], best: n.map(h => ({ t: h.t.join(' '), s: +h.s.toFixed(2), a: +h.a.toFixed(2) })), plain: ear.plain(q.lp, q.T), heard: ear.decode(q.e).ph.map(p => p.p) }; }
    else if (m.op === 'mark') { const q = kept.get(m.key); r = q ? judge.sentence(q.e, m.words, m.strict || 0) : null; }                       // the same recording, word by word
    else if (m.op === 'sent') { const q = await run(m.x); r = judge.sentence(q.e, m.words, m.strict || 0); const n = ear.search(q.lp, q.T, { beam: 16, bias: m.bias, n: 1 }); r.text = n[0] ? n[0].t.join(' ') : ''; }
    else if (m.op === 'word') { const q = await run(m.x); r = judge.word(q.e, m.prons, m.silent, m.strict || 0, m.soft, m.alt); r.text = m.whole ? (ear.search(q.lp, q.T, { beam: 12, n: 1, bias: m.bias })[0] || { t: [] }).t.join(' ') : ''; }
    else if (m.op === 'piece') { const q = await run(m.x); r = judge.piece(q.e, m.prons, m); }
    postMessage({ id: m.id, r, ms: Math.round(performance.now() - t) });
  } catch (x) { postMessage({ id: m.id, err: String(x && x.message || x) }); }
}); };
