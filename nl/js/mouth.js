/* رسم الفم — side section + front view of the mouth for every sound; values are blended so diphthongs move. */
const Mouth = (() => {
  // side: tip x,y · blade y · back y · back x | front: w width, h opening, r rounding, t teeth(1 top,2 both,3 on lip), g tongue(1 between teeth,2 behind top teeth,3 low)
  const P = {
    rest: { tx: 128, ty: 104, by: 98, ky: 92, kx: 78, lip: 6, pr: 0, w: 58, h: 6, r: 0, t: 0, g: 0 },
    lips: { tx: 126, ty: 106, by: 100, ky: 94, kx: 78, lip: 0, pr: 1, w: 56, h: 0, r: 0, t: 0, g: 0 },
    teethlip: { tx: 124, ty: 108, by: 102, ky: 94, kx: 78, lip: 4, pr: -3, w: 58, h: 9, r: 0, t: 3, g: 0, bite: 1 },
    between: { tx: 148, ty: 88, by: 94, ky: 94, kx: 78, lip: 13, pr: 0, w: 60, h: 17, r: 0, t: 2, g: 1 },
    ridge: { tx: 131, ty: 73, by: 90, ky: 92, kx: 78, lip: 11, pr: 0, w: 58, h: 17, r: 0, t: 1, g: 2 },
    hiss: { tx: 131, ty: 79, by: 82, ky: 92, kx: 78, lip: 8, pr: 0, w: 68, h: 9, r: 0, t: 2, g: 0 },
    shh: { tx: 120, ty: 79, by: 72, ky: 86, kx: 84, lip: 11, pr: 9, w: 40, h: 22, r: .75, t: 2, g: 0 },
    back: { tx: 124, ty: 106, by: 96, ky: 58, kx: 74, lip: 12, pr: 0, w: 58, h: 20, r: .1, t: 1, g: 3 },
    r: { tx: 112, ty: 78, by: 92, ky: 84, kx: 74, lip: 11, pr: 6, w: 42, h: 18, r: .6, t: 1, g: 0 },
    w: { tx: 118, ty: 104, by: 92, ky: 62, kx: 74, lip: 6, pr: 11, w: 24, h: 13, r: 1, t: 0, g: 0 },
    h: { tx: 126, ty: 106, by: 101, ky: 96, kx: 78, lip: 14, pr: 0, w: 58, h: 24, r: .15, t: 1, g: 3 },
    y: { tx: 128, ty: 98, by: 66, ky: 76, kx: 92, lip: 9, pr: 0, w: 70, h: 13, r: 0, t: 2, g: 0 },
    iy: { tx: 129, ty: 97, by: 67, ky: 76, kx: 92, lip: 9, pr: -1, w: 76, h: 14, r: 0, t: 2, g: 0 },
    ih: { tx: 128, ty: 100, by: 75, ky: 81, kx: 90, lip: 12, pr: 0, w: 64, h: 19, r: .05, t: 2, g: 0 },
    eh: { tx: 127, ty: 104, by: 85, ky: 86, kx: 88, lip: 17, pr: 0, w: 64, h: 28, r: .1, t: 1, g: 3 },
    ae: { tx: 126, ty: 110, by: 98, ky: 95, kx: 86, lip: 24, pr: -1, w: 72, h: 38, r: .1, t: 1, g: 3 },
    ah: { tx: 124, ty: 108, by: 98, ky: 88, kx: 78, lip: 17, pr: 0, w: 54, h: 29, r: .3, t: 1, g: 3 },
    aa: { tx: 120, ty: 112, by: 107, ky: 94, kx: 66, lip: 26, pr: 0, w: 58, h: 44, r: .45, t: 1, g: 3 },
    ao: { tx: 118, ty: 110, by: 103, ky: 82, kx: 66, lip: 19, pr: 8, w: 40, h: 36, r: .85, t: 0, g: 3 },
    uh: { tx: 119, ty: 106, by: 96, ky: 73, kx: 74, lip: 11, pr: 7, w: 36, h: 20, r: .85, t: 0, g: 0 },
    uw: { tx: 118, ty: 104, by: 94, ky: 63, kx: 74, lip: 6, pr: 12, w: 23, h: 15, r: 1, t: 0, g: 0 },
    er: { tx: 113, ty: 84, by: 88, ky: 82, kx: 78, lip: 11, pr: 5, w: 44, h: 20, r: .55, t: 1, g: 0 },
    ax: { tx: 125, ty: 105, by: 94, ky: 88, kx: 80, lip: 11, pr: 0, w: 54, h: 17, r: .15, t: 1, g: 3 }
  };
  const MAP = { P: 'lips', B: 'lips', M: 'lips', F: 'teethlip', V: 'teethlip', W: 'teethlip', T: 'ridge', D: 'ridge', N: 'ridge', L: 'ridge', S: 'hiss', Z: 'hiss', SJ: 'shh', ZJ: 'shh', SCH: 'hiss>back', K: 'back', GG: 'back', G: 'back', NG: 'back', R: 'rr', H: 'h', J: 'y',
    AA: 'aa', A: 'ah', EE: 'ih>iy', E: 'eh', IE: 'iy', I: 'ih', OO: 'ao>uw', O: 'ao', OE: 'uw', UU: 'yy', U: 'uu', EU: 'uu>yy', UI: 'oy>yy', IJ: 'eh>iy', OU: 'ah>uw', AX: 'ax' };
  Object.assign(P, { rr: { ...P.ridge, lip: 12, h: 18 }, yy: { ...P.iy, pr: 12, w: 23, h: 14, r: 1, t: 0, lip: 6 }, uu: { ...P.ih, pr: 8, w: 36, h: 20, r: .85, t: 0, lip: 11 }, oy: { ...P.eh, pr: 4, w: 46, h: 30, r: .5, t: 1 } });
  const VOICED = new Set('B D GG V Z ZJ M N NG L R W J AA A EE E IE I OO O OE UU U EU UI IJ OU AX'.split(' ')), NASAL = new Set(['M', 'N', 'NG']), PUFF = new Set(), FLOW = new Set(['F', 'V', 'S', 'Z', 'SJ', 'ZJ', 'G', 'H', 'SCH']);
  const mix = (a, b, k) => { const o = {}; for (const x in a) o[x] = x === 't' || x === 'g' || x === 'bite' ? (k < .5 ? a[x] : b[x]) : a[x] + ((b[x] ?? a[x]) - a[x]) * k; return o; };
  const shape = (id, k = 0) => { const [a, b] = (MAP[id] || 'rest').split('>'); return b ? mix(P[a], P[b], k) : P[a]; };
  const n = x => x.toFixed(1);
  function side(id, k = 0, open = false) {
    const p = shape(id, k), j = p.lip * .72, ux = 164 + p.pr, vo = VOICED.has(id), na = NASAL.has(id);
    const lowLip = 92 + p.lip, tong = `M52 150 C46 128 ${n(p.kx - 24)} ${n(p.ky + 4)} ${n(p.kx)} ${n(p.ky)} S${n(p.tx - 22)} ${n(p.by - 1)} ${n(p.tx - 3)} ${n(p.ty - 2)} Q${n(p.tx + 5)} ${n(p.ty + 1)} ${n(p.tx)} ${n(p.ty + 8)} C${n(p.tx - 12)} ${n(116 + j)} 112 ${n(124 + j)} 104 ${n(134 + j)} L96 166 L50 166Z`;
    return `<svg class="mouth-side" viewBox="0 0 220 190" aria-hidden="true"><path class="m-skin" d="M22 190V46C22 16 62 2 104 4c34 2 52 16 56 36 2 10 10 16 22 24 5 4 2 9-6 10l-10 2 ${`L${n(ux + 4)} 78 Q${n(ux + 11)} ${n(84 - (p.lip ? 0 : 0))} ${n(ux + 5)} 90 L${n(ux - 14)} 91 L${n(ux - 14)} ${n(lowLip)} L${n(ux + 3 - (p.bite ? 9 : 0))} ${n(lowLip + (p.bite ? -4 : 0))} Q${n(ux + 9 - (p.bite ? 9 : 0))} ${n(lowLip + 7)} ${n(ux + 1)} ${n(lowLip + 13)}`} Q${n(158)} ${n(lowLip + 20)} 160 ${n(lowLip + 30)} Q152 ${n(150 + j)} 118 ${n(154 + j * .6)} L110 190Z"/>
<path class="m-cav" d="M44 176V74C44 44 66 34 96 40c26 5 46 14 52 34l4 8 ${n(ux - 146)} 6V${n(lowLip + 1)}L148 ${n(lowLip + 3)}C146 ${n(128 + j)} 122 ${n(136 + j)} 108 ${n(140 + j)}L98 176Z"/>
${na ? '<path class="m-air" d="M56 78C54 44 74 26 104 26s46 10 58 26" stroke-dasharray="7 6"/>' : ''}
<path class="m-pal" d="M50 ${na ? 82 : 66}C56 52 76 46 98 50c24 4 40 12 46 26"/>
<path class="m-tongue" d="${tong}"/>
<path class="m-tooth" d="M143 74h10l-2 14q-3 3-6 0Z"/><path class="m-tooth" d="M${n(141)} ${n(110 + j * .8)}h9l-1-${n(12)}q-3-3-6 0Z"/>
${vo ? '<g class="m-voice"><path d="M62 178q5-6 10 0t10 0 10 0"/><path d="M62 186q5-6 10 0t10 0 10 0"/></g>' : ''}
${PUFF.has(id) ? `<g class="m-puff"><path d="M186 88h14M184 100l12 6M184 77l12-6"/></g>` : FLOW.has(id) ? `<g class="m-puff m-flow"><path d="M184 ${n(94 + p.lip / 3)}h26"/></g>` : ''}</svg>`;
  }
  function front(id, k = 0) {
    const p = shape(id, k), cx = 80, cy = 62, w = p.w, h = p.h, r = p.r, lt = 11 + r * 4, c = (1 - r) * .55 + .45, ow = w + lt + 2, oh = h / 2 + lt;
    const lip = (W, H, bow) => `M${n(cx - W)} ${cy} C${n(cx - W * .62)} ${n(cy - H * c * .9)} ${n(cx - W * .3)} ${n(cy - H * 1.12)} ${cx} ${n(cy - H + bow)} C${n(cx + W * .3)} ${n(cy - H * 1.12)} ${n(cx + W * .62)} ${n(cy - H * c * .9)} ${n(cx + W)} ${cy} C${n(cx + W * .66)} ${n(cy + H * 1.22)} ${n(cx - W * .66)} ${n(cy + H * 1.22)} ${n(cx - W)} ${cy}Z`;
    const W = ow * .78, w2 = w * .78, H = h / 2 + 2, hid = 'mc' + id + Math.round(k * 100);
    return `<svg class="mouth-front" viewBox="0 0 160 124" aria-hidden="true"><defs><clipPath id="${hid}"><path d="${lip(w2, H, 1)}"/></clipPath></defs><path class="m-lip" d="${lip(W, oh, 4)}"/>
${h > 1 ? `<g clip-path="url(#${hid})"><rect class="m-cav" x="0" y="0" width="160" height="124"/>${p.g === 3 ? `<ellipse class="m-tongue" cx="80" cy="${n(cy + H + 5)}" rx="${n(w2 * .7)}" ry="${n(Math.max(8, H * .7))}"/>` : ''}
${p.t ? `<path class="m-tooth" d="M${n(cx - w2)} ${n(cy - H - 6)}h${n(w2 * 2)}v${n(p.t === 2 ? H * .72 + 6 : Math.min(12, H * .7) + 6)}q${n(-w2)} 5 ${n(-w2 * 2)} 0Z"/>` : ''}
${p.t === 2 ? `<path class="m-tooth" d="M${n(cx - w2)} ${n(cy + H + 6)}h${n(w2 * 2)}v${n(-(H * .55 + 6))}q${n(-w2)} -4 ${n(-w2 * 2)} 0Z"/>` : ''}
${p.g === 2 ? `<path class="m-tongue" d="M${n(cx - w2 * .5)} ${n(cy + H + 8)}Q${n(cx - w2 * .4)} ${n(cy - H * .5)} ${cx} ${n(cy - H * .55)}T${n(cx + w2 * .5)} ${n(cy + H + 8)}Z"/>` : ''}
${p.g === 1 ? `<path class="m-tongue" d="M${n(cx - w2 * .55)} ${n(cy - 1)}q${n(w2 * .55)} -5 ${n(w2 * 1.1)} 0v6q${n(-w2 * .55)} 8 ${n(-w2 * 1.1)} 0Z"/>` : ''}</g>` : `<path class="m-seam" d="M${n(cx - w2 * .96)} ${cy}Q${cx} ${cy + 5} ${n(cx + w2 * .96)} ${cy}"/>`}
${p.t === 3 ? `<path class="m-tooth" d="M${n(cx - w2 * .6)} ${n(cy - 3)}h${n(w2 * 1.2)}v9q${n(-w2 * .6)} 5 ${n(-w2 * 1.2)} 0Z"/>` : ''}</svg>`;
  }
  // moving pictures for diphthongs and ch/j
  function animate(box, id) {
    const two = (MAP[id] || '').includes('>'); box.innerHTML = front(id, 0) + side(id, 0); if (!two || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
    let on = true, t0 = performance.now(); const f = t => { if (!on || !box.isConnected) return; const u = ((t - t0) / 1700) % 1, k = u < .2 ? 0 : u < .55 ? (u - .2) / .35 : u < .9 ? 1 : 1 - (u - .9) / .1; box.innerHTML = front(id, k) + side(id, k); requestAnimationFrame(f); }; requestAnimationFrame(f); return () => { on = false; };
  }
  return { side, front, animate, VOICED, has: id => !!MAP[id], ids: Object.keys(MAP) };
})();
