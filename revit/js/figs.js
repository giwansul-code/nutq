/* Drawings used in the lessons. Schematic, not screenshots of Revit. */
(() => {
  const T = (x, y, s, c = '', a = 'middle') => `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${s}</text>`;
  const svg = (vb, body, label, cls = '') => `<svg viewBox="${vb}" class="fg ${cls}" role="img" aria-label="${label}">${body}</svg>`;
  const Y = v => HOUSE.d - v;
  const P = HOUSE.points, pt = n => `${P[n][0]} ${Y(P[n][1])}`;
  const plan = (k, over = '', label = 'Floor plan', crop = `-150 -150 ${HOUSE.w + 300} ${HOUSE.d + 300}`) => svg(crop, `<g class="pl">${HOUSE.plans[k]}</g>${over}`, label, 'plan');
  const dots = (ns, names = 1) => ns.map(n => `<g class="pp"><circle cx="${P[n][0]}" cy="${Y(P[n][1])}" r="70"/>${names ? T(P[n][0] + (n === 'P1' ? 0 : n === 'P4' ? 230 : -210), Y(P[n][1]) + (n === 'P1' ? -130 : 65), n) : ''}</g>`).join('');
  const crop = '-100 3050 5900 4500';
  const D = (stage) => {
    const big = stage === 3 ? `<path class="d125" d="M${pt('P1')}L${pt('P2')}"/>` : `<path class="d125" d="M${pt('P1')}L${pt('P2')}L${pt('P3')}L${pt('P4')}"/>`;
    const s3 = stage === 3 ? `<path class="d100" d="M${pt('P2')}L${pt('P3')}L${pt('P4')}"/>` : '';
    const br = stage > 1 ? (stage === 2 ? `<g class="plus"><circle cx="1700" cy="${Y(4900)}" r="110"/><path d="M1640 ${Y(4900)}h120M1700 ${Y(4960)}v120"/></g>` : `<path class="d100" d="M${pt('P2')}L${pt('P5')}"/>`) : '';
    const tg = stage === 3 ? `<g class="tg">${T(2030, Y(4550) - 120, 'Ø125')}${T(1370, Y(5400), 'Ø100')}${T(1370, Y(3850), 'Ø100')}</g>` : '';
    return plan('01', s3 + br + big + dots(stage === 1 ? ['P1', 'P2', 'P3', 'P4'] : stage === 2 ? ['P2'] : ['P5', 'P4'], stage !== 2) + tg, 'First floor with the supply duct', crop);
  };
  const lv = (y, n, e) => `<path class="lv" d="M10 ${y}H330"/><circle class="lvh" cx="342" cy="${y}" r="7"/>${T(356, y - 5, n, 'b', 'start')}${T(356, y + 13, e, 'm', 'start')}`;
  window.HERO = () => plan('01', `<path class="d100" d="M${pt('P5')}L${pt('P2')}L${pt('P3')}L${pt('P4')}"/><path class="d125" d="M${pt('P1')}L${pt('P2')}"/>`, 'First floor of the practice house with a supply duct');
  const table = r => `<table class="tb">${r.map((x, i) => `<tr>${x.map(c => i ? `<td${/[\u0600-\u06ff]/.test(c) ? ' lang="ar" dir="rtl"' : ''}>${c}</td>` : `<th>${c}</th>`).join('')}</tr>`).join('')}</table>`;
  window.FIG = {
    ui: () => {
      const n = (x, y, i) => `<circle class="nb" cx="${x}" cy="${y}" r="11"/>${T(x, y + 4.5, i, 'nt')}`;
      return svg('0 0 640 360', `<rect class="w0" x="1" y="1" width="638" height="358" rx="6"/><rect class="w1" x="1" y="1" width="638" height="22"/><rect class="w2" x="1" y="23" width="638" height="56"/><rect class="w1" x="1" y="79" width="638" height="20"/>
        <rect class="w2" x="6" y="104" width="140" height="112"/><rect class="w3" x="12" y="124" width="128" height="22"/><rect class="w2" x="6" y="222" width="140" height="112"/><rect class="w4" x="152" y="104" width="482" height="208"/><rect class="w1" x="152" y="314" width="482" height="20"/><rect class="w1" x="1" y="338" width="638" height="21"/>
        ${T(330, 17, 'Quick Access Toolbar', 'm')}${T(330, 56, 'Ribbon', 'b')}${T(330, 93, 'Options Bar', 'm')}${T(76, 139, 'Type Selector', 'm')}${T(76, 180, 'Properties', 'b')}${T(76, 282, 'Project Browser', 'b')}${T(393, 212, 'Drawing area', 'b')}${T(393, 328, 'View Control Bar', 'm')}${T(330, 353, 'Status Bar', 'm')}
        ${n(18, 12, 1)}${n(18, 51, 2)}${n(18, 89, 3)}${n(142, 126, 4)}${n(142, 196, 5)}${n(142, 312, 6)}${n(172, 124, 7)}${n(172, 324, 8)}${n(18, 348, 9)}`, 'The parts of the Revit window') +
        table([['#', 'Part', 'الوظيفة'], [1, 'Quick Access Toolbar', 'حفظ وتراجع و3D'], [2, 'Ribbon', 'كل الأوامر في تبويبات'], [3, 'Options Bar', 'خيارات الأمر الحالي'], [4, 'Type Selector', 'اختيار النوع'], [5, 'Properties', 'بيانات العنصر المختار'], [6, 'Project Browser', 'المناظر والجداول واللوحات'], [7, 'Drawing area', 'مساحة العمل'], [8, 'View Control Bar', 'المقياس ومستوى التفاصيل'], [9, 'Status Bar', 'ماذا ينتظر منك الأمر الآن']]);
    },
    select: () => svg('0 0 640 190', [0, 1].map(i => { const x = i * 325; return `<rect class="d ${i ? 'hit' : ''}" x="${x + 20}" y="60" width="100" height="22"/><rect class="d hit" x="${x + 140}" y="60" width="60" height="22"/><rect class="d hit" x="${x + 140}" y="100" width="60" height="22"/><rect class="d ${i ? 'hit' : ''}" x="${x + 180}" y="${134}" width="110" height="22"/><rect class="${i ? 'cr' : 'wi'}" x="${x + 90}" y="42" width="135" height="104"/>${T(x + 155, 22, i ? '← right to left: touches' : 'left to right: fully inside →', 'b')}${T(x + 155, 180, i ? '4 selected' : '2 selected', 'm')}`; }).join(''), 'Window and crossing selection'),
    tree: () => svg('0 0 640 120', [['Category', 'Ducts'], ['Family', 'Round Duct'], ['Type', 'Tees'], ['Instance', 'Ø125, level 01']].map((a, i) => `<rect class="${i === 3 ? 'w5' : 'w2'}" x="${i * 162 + 4}" y="24" width="142" height="66" rx="5"/>${T(i * 162 + 75, 50, a[0], 'm')}${T(i * 162 + 75, 74, a[1], 'b')}${i < 3 ? `<path class="ar" d="M${i * 162 + 148} 57h14m-5 -5l5 5l-5 5"/>` : ''}`).join(''), 'Category, family, type, instance'),
    units: () => table([['Discipline', 'Unit', 'Set to', 'Rounding'], ['Common', 'Length', 'mm', '0'], ['Common', 'Area', 'm²', '1 decimal'], ['HVAC', 'Air Flow', 'm³/h', '0'], ['HVAC', 'Velocity', 'm/s', '1 decimal'], ['HVAC', 'Duct Size', 'mm', '0'], ['HVAC', 'Pressure', 'Pa', '1 decimal'], ['HVAC', 'Friction', 'Pa/m', '2 decimals'], ['Piping', 'Flow', 'L/s', '2 decimals'], ['Piping', 'Pipe Size', 'mm', '0'], ['Piping', 'Temperature', '°C', '0']]),
    levels: () => svg('0 0 500 330', `<path class="hs" d="M50 300V100L170 20L290 100V300Z"/><path class="sl" d="M50 200h240v10h-240zM50 100h240v10h-240zM50 300h240v10h-240z"/>${lv(300, '00 begane grond', '0')}${lv(200, '01 verdieping', '3000')}${lv(100, '02 zolder', '6000')}${T(170, 160, 'slaapkamers', 'm')}${T(170, 260, 'woonkamer', 'm')}${T(170, 76, 'WTW', 'm')}`, 'Levels of the house in elevation'),
    house: () => `<div class="two"><figure>${plan('00', '', 'Ground floor plan')}<figcaption>00 begane grond</figcaption></figure><figure>${plan('01', '', 'First floor plan')}<figcaption>01 verdieping</figcaption></figure></div>`,
    linkopt: () => table([['Option', 'Set to'], ['Current view only', '☑ on'], ['Colors', 'Black and White'], ['Layers/Levels', 'All'], ['Import units', 'millimeter'], ['<mark>Positioning</mark>', '<mark>Auto - Origin to Origin</mark>']]),
    calc: () => table([['Room', 'm²', '× 0,7 dm³/s', 'm³/h', 'Duct', 'm/s'], ['Slaapkamer 1', '17,8', '12,5', '45', 'Ø100', '1,6'], ['Slaapkamer 2', '11,8', '8,3', '30', 'Ø100', '1,1'], ['Main duct', '', '20,8', '75', 'Ø125', '1,7']]),
    range: () => svg('0 0 640 300', `<rect class="sl" x="40" y="262" width="360" height="14"/><rect class="sl" x="40" y="22" width="360" height="26"/>${T(220, 40, 'slab, underside 2700', 'm')}<circle class="dc" cx="150" cy="70" r="8"/>${T(168, 75, 'duct 2500', 'b', 'start')}
      ${[[34, 'Top 2900', 'm'], [61, 'Cut plane 2600', 'b'], [262, 'Bottom 0 = View Depth 0', 'm']].map(([y, s, c]) => `<path class="${c === 'b' ? 'cutl' : 'lv'}" d="M20 ${y}${y === 34 ? 'H38M402 34' : ''}H430"/>${T(440, y + 5, s, c, 'start')}`).join('')}${T(220, 170, '01 verdieping', 'm')}`, 'View range with the cut plane above the duct'),
    opts: () => `<div class="ob"><span>Modify | Place Duct</span><span class="hot">Diameter: <b>125</b></span><span class="hot">Middle Elevation: <b>2500</b></span></div>` + table([['Properties', 'Set to'], ['System Type', 'Supply Air'], ['Reference Level', '01 verdieping']]),
    duct1: () => D(1), duct2: () => D(2), duct3: () => D(3)
  };
  window.ribbon = r => r.file
    ? `<div class="rib"><div class="tabs"><span class="on">File</span><span>Architecture</span><span>Systems</span><span>Insert</span></div><div class="menu">${r.menu.map((m, i) => `<span class="${i === r.hit ? 'hot' : ''}">${m}</span>`).join('')}</div></div>`
    : `<div class="rib"><div class="tabs">${[...new Set(['File', 'Architecture', 'Systems', 'Insert', 'Annotate', 'View', 'Manage', 'Modify'])].map(t => `<span class="${t === r.tab ? 'on' : ''}">${t}</span>`).join('')}</div><div class="pan"><div>${r.b.map((m, i) => `<span class="${i === r.hit ? 'hot' : ''}">${m}</span>`).join('')}</div><small>${r.panel}</small></div></div>`;
})();
