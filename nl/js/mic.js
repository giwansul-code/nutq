/* الميكروفون — opens on a tap, says "speak now" only when real sound is arriving, stops by itself, and names the exact reason when a phone refuses. */
const Mic = (() => {
  const UA = navigator.userAgent, AND = /Android/i.test(UA), IOS = /iPhone|iPad|iPod/.test(UA) || /Macintosh/.test(UA) && navigator.maxTouchPoints > 1;
  // a page opened inside another app (Claude, WhatsApp, Facebook…) usually gets no microphone
  const INAPP = AND && (/; wv\)/.test(UA) || /FBAN|FBAV|Instagram|Line\/|Twitter|TikTok|Snapchat|GSA\//.test(UA)) || IOS && !/Safari\//.test(UA);
  const BROWSER = /SamsungBrowser/i.test(UA) ? 'samsung' : /Edg/i.test(UA) ? 'edge' : /Firefox|FxiOS/i.test(UA) ? 'firefox' : /OPR|Opera/i.test(UA) ? 'opera' : /Chrome|CriOS/i.test(UA) ? 'chrome' : /Safari/i.test(UA) ? 'safari' : 'other';
  const env = { UA, AND, IOS, INAPP, BROWSER, touch: matchMedia('(pointer: coarse)').matches };
  let stream = null, busy = null, idle = 0, last = {}; const log = [];                                     // log: what happened, for the "copy report" button
  const note = (k, v) => { log.push([Math.round(performance.now() / 100) / 10, k, v]); if (log.length > 60) log.shift(); };
  const live = () => stream && stream.getAudioTracks().some(t => t.readyState === 'live');
  const drop = () => { clearTimeout(idle); if (busy) return; if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; };
  async function perm() { try { return (await navigator.permissions.query({ name: 'microphone' })).state; } catch { return 'unknown'; } }
  // which of the many ways a phone says no?
  async function reason(x, ms) {
    const p = await perm(); note('refused', `${x.name}: ${x.message} · ${p} · ${ms}ms`); last = { name: x.name, msg: x.message, perm: p, ms };
    if (x.name === 'NotFoundError' || x.name === 'OverconstrainedError' || x.name === 'DevicesNotFoundError') return 'none';
    if (x.name === 'NotReadableError' || x.name === 'AbortError' || x.name === 'TrackStartError') return 'busy';
    if (INAPP) return 'inapp'; if (/system/i.test(x.message || '')) return 'system'; if (p === 'granted') return 'system';             // the site is allowed, the phone itself blocks the browser
    if (/dismiss/i.test(x.message || '')) return 'closed'; if (p === 'prompt' && ms > 700) return 'closed'; return 'denied';
  }
  const WANT = [{ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true, channelCount: 1 } }, { audio: true }];   // clean sound: a phone's noise filter eats s, th, p
  async function open() {
    clearTimeout(idle); if (live()) return stream; if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { note('unsupported', location.protocol); throw Object.assign(new Error('unsupported'), { why: INAPP ? 'inapp' : 'unsupported' }); }
    let err = null, ms = 0; for (const w of WANT) { const t = performance.now(); try { stream = await navigator.mediaDevices.getUserMedia(w); note('open', JSON.stringify(stream.getAudioTracks()[0].getSettings())); return stream; } catch (x) { err = x; ms = performance.now() - t; if (x.name === 'NotAllowedError' || x.name === 'SecurityError') break; } }
    throw Object.assign(new Error(err.name), { why: await reason(err, ms) });
  }
  const mods = new WeakMap(), worklet = c => { if (!c.audioWorklet || !window.AudioWorkletNode) return Promise.resolve(false); if (!mods.has(c)) mods.set(c, c.audioWorklet.addModule('js/recorder.js').then(() => true, x => { note('worklet', String(x)); return false; })); return mods.get(c); };
  function to16(chunks, n, sr) { // join, low-pass, resample to 16 kHz
    const x = new Float32Array(n); let o = 0; for (const c of chunks) { x.set(c, o); o += c.length; } if (sr === 16000) return x;
    const r = sr / 16000, L = Math.ceil(12 * r), k = new Float32Array(L * 2 + 1); let s = 0; for (let i = -L; i <= L; i++) { const u = i / r * .94, w = .54 + .46 * Math.cos(Math.PI * i / L); k[i + L] = (i === 0 ? 1 : Math.sin(Math.PI * u) / (Math.PI * u)) * w; s += k[i + L]; }
    const m = Math.floor(n / r), y = new Float32Array(m); for (let j = 0; j < m; j++) { const a = Math.round(j * r); let v = 0; for (let i = Math.max(-L, -a); i <= L && a + i < n; i++) v += x[a + i] * k[i + L]; y[j] = v / s; } return y;
  }
  /* o: max, silence, wait (seconds) · onReady() real sound is arriving · onLevel(0…1, speaking) · onPart(x) growing recording every o.part seconds
     → { x: 16 kHz sound, why: 'end' | 'tap' | 'max' | 'none' | 'mute', peak } */
  async function record(o = {}) {
    if (busy) busy.stop('tap'); Snd.stop(); const t0 = performance.now(); await open(); const my = {}; busy = my; my.stop = () => { my.gone = true; };
    let c = Snd.ac(), own = null, src; if (c.state !== 'running') await Promise.race([c.resume().catch(() => {}), sleep(1200)]);
    try { src = c.createMediaStreamSource(stream); } catch { const q = stream.getAudioTracks()[0].getSettings(); own = c = new AudioContext(q.sampleRate ? { sampleRate: q.sampleRate } : {}); await own.resume().catch(() => {}); src = c.createMediaStreamSource(stream); }
    const wk = await worklet(c), nd = wk ? new AudioWorkletNode(c, 'nutq-recorder', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1, channelCountMode: 'explicit' }) : c.createScriptProcessor(2048, 1, 1);
    const sr = c.sampleRate, dt = 2048 / sr, MAX = o.max || 12, SIL = o.silence || 1.2, WAIT = o.wait || 9, ch = []; let n = 0, noise = .003, talk = 0, quiet = 0, on = -1, lastOn = 0, sum = 0, peak = 0, i = 0, ready = 0, done, tm = 0, sent = 0; const pr = new Promise(r => { done = r; });
    const cut = () => { const s = on >= 0 ? Math.max(0, on - Math.ceil(.4 / dt)) : 0, z = on >= 0 ? Math.min(ch.length, lastOn + Math.ceil(.4 / dt)) : ch.length; const a = ch.slice(s, z); return to16(a, a.length * 2048, sr); };
    const end = why => { if (busy !== my) return; busy = null; clearTimeout(tm); if (wk) { nd.port.onmessage = null; nd.port.postMessage('stop'); } else nd.onaudioprocess = null; try { src.disconnect(); nd.disconnect(); } catch { /* gone */ } if (own) own.close().catch(() => {}); drop(); o.onLevel && o.onLevel(0, false); if (on < 0 && why !== 'mute') why = peak < .0004 ? 'mute' : why === 'tap' && sum > .1 ? 'tap' : 'none'; const x = cut(); note('recorded', `${why} · ${(x.length / 16000).toFixed(1)}s · peak ${peak.toFixed(3)} · noise ${noise.toFixed(4)} · ${sr}Hz · first sound ${Math.round(ready - t0)}ms`); done({ x, why, peak }); };
    if (my.gone) { busy = my; end('tap'); return pr; } my.stop = end;
    const take = x => {
      if (busy !== my) return; ch.push(x); n += x.length; let s = 0; for (let k = 0; k < x.length; k++) { s += x[k] * x[k]; const v = Math.abs(x[k]); if (v > peak) peak = v; } const r = Math.sqrt(s / x.length);
      if (!ready) { if (r > 1e-6 || i > 1.2 / dt) { ready = performance.now(); i = 0; ch.length = 0; n = 0; o.onReady && o.onReady(); if (env.touch && navigator.vibrate) try { navigator.vibrate(25); } catch { /* not allowed */ } } else i++; return; }
      const t = i * dt; if (i < 5 || r < noise * 1.6) noise = Math.max(.0004, noise * .85 + Math.min(r, .02) * .15); const loud = r > Math.max(.0028, noise * 3); o.onLevel && o.onLevel(Math.min(1, Math.sqrt(r) * 2.8), on >= 0);
      if (loud) { talk += dt; sum += dt; quiet = 0; lastOn = i; if (on < 0 && talk > .08) on = i - 1; } else { quiet += dt; if (on < 0) talk = sum = 0; else if (sum < .11 && quiet > .45) { on = -1; talk = sum = 0; } } i++;                        // a tap or a click is not speech
      if (o.onPart && on >= 0 && sum > .5 && t - sent > (o.part || 1.1)) { sent = t; o.onPart(cut()); }
      if (on >= 0 && quiet > SIL) end('end'); else if (t > MAX) end('max'); else if (on < 0 && t > WAIT) end('none'); else if (t > 2.5 && peak === 0) end('mute');
    };
    if (wk) nd.port.onmessage = e => take(e.data); else nd.onaudioprocess = e => take(new Float32Array(e.inputBuffer.getChannelData(0))); const z = c.createGain(); z.gain.value = 0; src.connect(nd); nd.connect(z); z.connect(c.destination); tm = setTimeout(() => { if (!ready && busy === my) { note('stuck', c.state); end('mute'); } }, 6000); return pr;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (busy) busy.stop('tap'); drop(); } });                       // never listen in the background
  const chromeLink = () => 'intent://' + location.href.replace(/^https?:\/\//, '').replace(/#.*$/, '') + '#Intent;scheme=https;package=com.android.chrome;end';
  return { env, record, perm, open, drop, chromeLink, stop: () => busy && busy.stop('tap'), get busy() { return !!busy; }, get last() { return last; }, log };
})();
