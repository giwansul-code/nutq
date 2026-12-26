/* The course: units, and for every finished lesson a theory sheet (printed to PDF) and one practice page.
   Facts about Revit follow the Autodesk Revit 2020 help; pictures from it are used under CC BY-NC-SA 3.0. */
(() => {
  const src = p => (window.INLINE && INLINE[p]) || p;
  const cap = (t, own) => `<figcaption>${t} <small>${own ? 'رسم توضيحي' : 'صورة: © Autodesk, CC BY-NC-SA 3.0'}</small></figcaption>`;
  /* a cut-out of Autodesk's Revit 2020 window, with the place to click marked */
  const shot = (x, y, w, h, marks, t) => `<figure><svg class="shot" viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="${t.replace(/<[^>]+>/g, '')}" direction="ltr"><image href="${src('img/ui.png')}" width="1337" height="1125"/>${marks.map(m => `<rect class="mk" x="${m[0]}" y="${m[1]}" width="${m[2]}" height="${m[3]}" rx="3" style="stroke-width:${w / 260}"/>`).join('')}</svg>${cap(t + '<br>المكان المطلوب محاط بالأحمر.')}</figure>`;
  const pic = (f, t) => `<figure><img src="${src('img/' + f)}" alt="${t}">${cap(t)}</figure>`;
  const dlg = (title, body, t) => `<figure><div class="dlg" dir="ltr" lang="en"><div class="dt">${title}</div>${body}</div>${cap(t, 1)}</figure>`;
  const plan = (k, t, over = '', box = `-900 -900 ${HOUSE.w + 1800} ${HOUSE.d + 1800}`) => `<figure><svg class="plan" viewBox="${box}" role="img" aria-label="${t}" direction="ltr"><g class="pl">${HOUSE.plans[k]}</g>${over}</svg>${cap(t, 1)}</figure>`;
  const Y = v => HOUSE.d - v, dim = `<path class="dm" d="M150 ${Y(7900)}H5550M150 ${Y(8050)}V${Y(7750)}M5550 ${Y(8050)}V${Y(7750)}"/><text class="dmt" x="2850" y="${Y(8000)}">5400</text>`;
  const zero = `<path class="zr" d="M-450 ${Y(0)}H450M0 ${Y(-450)}V${Y(450)}"/><circle class="zr" cx="0" cy="${Y(0)}" r="170"/><text class="zt" x="650" y="${Y(-620)}">0,0</text>`;

  window.UNITS = [
    ['الأساسيات', 'تتحكم بالبرنامج بثقة', ['واجهة ريفيت', 'التنقل والاختيار', 'العائلة والنوع والنسخة', 'أدوات التعديل']],
    ['تجهيز المشروع', 'ملف عمل صحيح تبني عليه', ['إنشاء المشروع والوحدات', '22', 'الطوابق والمناسيب', 'إعداد المناظر']],
    ['تهوية المنزل', 'شبكة تهوية كاملة ومحسوبة', ['الغرف وكمية الهواء', 'مخارج الهواء', 'جهاز WTW', 'رسم الدكت', 'المقاسات والفحص']],
    ['التدفئة', 'مضخة حرارية وتدفئة أرضية', ['فقد الحرارة', 'المضخة الحرارية', 'الأنابيب والعزل', 'التدفئة الأرضية']],
    ['المياه والصرف', 'شبكات صحية بميول صحيحة', ['الأجهزة الصحية', 'المياه الباردة والساخنة', 'الصرف والميول', 'مياه الأمطار']],
    ['المخططات والتسليم', 'المشروع الأول في ملف أعمالك', ['الأبعاد والملصقات', 'المقاطع', 'الجداول', 'اللوحات وPDF وIFC']],
    ['مبنى مكاتب', 'المشروع الثاني في ملف أعمالك', ['وحدة مناولة الهواء', 'الدكت المستطيل', 'التبريد', 'بكرات الحريق والرشاشات', 'كشف التعارضات']],
    ['سوق العمل في هولندا', 'جاهز للتقديم', ['العمل الجماعي وNLRS', 'Stabicad', 'ملف الأعمال', 'المقابلة']]
  ];

  const H = 'https://help.autodesk.com/cloudhelp/2020/ENU/';
  window.COURSE = { 22: {
    no: '2.2', t: 'ربط مخطط البيت المعماري', nl: 'Bouwkundige tekening koppelen', en: 'Link the architectural plan', pdf: 'pdf/2-2-theorie.pdf', ppdf: 'pdf/2-2-praktijk.pdf', time: '30 إلى 45 دقيقة',
    task: 'ضع مخطط البيت داخل ملف ريفيت، في مكانه الصحيح وبمقاسه الصحيح، ليصبح الخلفية التي ترسم فوقها التهوية والأنابيب.',
    result: () => plan('00', 'النتيجة: مخطط الطابق الأرضي داخل ريفيت، وعرضه الداخلي 5400 مم', dim),

    theory: () => `
      <h2>1. لماذا نبدأ من هنا؟</h2>
      <p>أنت مهندس تركيبات، ولا ترسم البيت. يرسمه المعماري ويرسل لك ملفه. عملك أن تضع الدكتات والأنابيب **داخل** هذا البيت، فتحتاج أن ترى الجدران والأبواب والشافت وأنت ترسم.</p>
      <p>لذلك تضع مخطط المعماري خلف عملك، مثل ورقة شفافة فوق ورقة أخرى: الورقة السفلى له، والعليا لك.</p>
      <figure><svg class="flow" viewBox="0 0 640 130" role="img" aria-label="ملف المعماري يرتبط بملفك" direction="ltr"><rect x="8" y="22" width="220" height="86" rx="8"/><rect class="me" x="412" y="22" width="220" height="86" rx="8"/><path d="M236 65h160m-14-9l14 9l-14 9"/><text x="316" y="50">Link</text><text class="b" x="118" y="60">RTW-A-00.dxf</text><text x="118" y="86" direction="rtl">ملف المعماري: جدران وأبواب</text><text class="b" x="522" y="60">RTW-W-model.rvt</text><text x="522" y="86" direction="rtl">ملفك: دكت وأنابيب</text></svg>${cap('كل طرف يملك ملفه. الربط يجعلك ترى ملف المعماري دون أن تعدّله.', 1)}</figure>
      <h2>2. الربط أم الاستيراد؟</h2>
      <p>في ريفيت طريقتان لإدخال الرسم، والفرق بينهما مهم جداً في العمل:</p>
      <table class="tb"><tr><th></th><th>Link (ربط)</th><th>Import (استيراد)</th></tr><tr><th>العلاقة بالملف الأصلي</th><td>تبقى متصلة</td><td>تنقطع</td></tr><tr><th>إذا عدّل المعماري ملفه</th><td>ترى التعديل عند فتح مشروعك، أو بعد Reload</td><td>لا ترى شيئاً، وتبقى النسخة القديمة</td></tr><tr><th>ماذا نستخدم؟</th><td><b>هذا</b></td><td>ليس لمخططات المعماري</td></tr></table>
      <p>**مثال من الواقع:** نقل المعماري باب الحمام 40 سم وأرسل ملفاً جديداً. مع الربط ترى الباب في مكانه الجديد، وتكتشف أن الدكت يحتاج إلى تعديل. مع الاستيراد تكمل العمل على مخطط قديم، ويُكتشف الخطأ في الموقع.</p>
      <h2>3. نقطة الصفر</h2>
      <p>كل ملف رسم فيه نقطة بداية، إحداثياتها 0,0. إذا اتفق الجميع على النقطة نفسها، تنطبق كل الملفات فوق بعضها وحدها. في بيتنا وضعناها عند **الزاوية الخارجية اليسرى من جهة الشارع**، وهي نفسها في مخططات الطوابق كلها.</p>
      ${plan('00', 'نقطة الصفر في البيت التدريبي', zero, `-1300 -200 ${HOUSE.w + 2600} ${HOUSE.d + 1400}`)}
      <p>عند الربط يسألك ريفيت كيف يضع الملف، من خيار اسمه Positioning:</p>
      <div class="pair">${pic('pos-center.png', 'Center to Center: يضع مركز الرسم (3) على مركز مشروعك (2). إذا تغيّر الرسم تغيّر المركز.')}${pic('pos-origin.png', 'Origin to Origin: يضع نقطة صفر الرسم (2) على نقطة الصفر الداخلية لمشروعك (1). النقطة ثابتة دائماً.')}</div>
      <p>نستخدم **Auto - Origin to Origin**، لأن عندنا أكثر من طابق ويجب أن تنطبق كلها. وتطلب إرشادات BIM الهولندية (BIM basis ILS) الشيء نفسه: أن ينسّق الجميع موضع ملفاتهم، وأن تكون قريبة من نقطة الصفر، واسمها **nulpunt**.</p>
      <h2>4. الوحدة</h2>
      <p>ملف الرسم أرقام فقط. الرقم 5400 قد يعني 5400 مليمتر أو 5400 متر، ويجب أن يعرف ريفيت أيهما. مخططات المباني في هولندا بالمليمتر، لذلك نختار **millimeter**.</p>
      <p>ولا نثق بالنظر، بل **نقيس دائماً** بعداً نعرفه. العرض الداخلي لبيتنا 5400 مم، أي 5,4 متر.</p>
      <h2>5. في أي منظر يظهر الرسم؟</h2>
      <p>الخيار Current view only يجعل الرسم يظهر في المنظر المفتوح وحده. نفعّله لأن مخطط الطابق الأرضي يجب أن يظهر في الطابق الأرضي فقط، لا في كل الطوابق فوق بعضها. لهذا **تفتح المنظر الصحيح أولاً، ثم تربط**.</p>
      <h2>6. كلمات الدرس</h2>
      <table class="tb"><tr><th>English</th><th>العربية</th><th>Nederlands</th></tr>${[['Link', 'ربط', 'koppelen'], ['Import', 'استيراد', 'importeren'], ['Architectural drawing', 'مخطط معماري', 'bouwkundige tekening'], ['Floor plan', 'مسقط أفقي', 'plattegrond'], ['Origin', 'نقطة الصفر', 'nulpunt'], ['Unit', 'وحدة قياس', 'eenheid'], ['Pin', 'تثبيت', 'vastzetten'], ['Shaft', 'شافت، ممر عمودي للتركيبات', 'schacht'], ['Reload', 'إعادة تحميل', 'herladen']].map(r => `<tr><td dir="ltr" lang="en">${r[0]}</td><td>${r[1]}</td><td dir="ltr" lang="nl">${r[2]}</td></tr>`).join('')}</table>
      <h2>7. الخلاصة</h2>
      <ol><li>اربط ولا تستورد.</li><li>افتح منظر الطابق قبل الربط.</li><li>الوضع: Origin to Origin. الوحدة: millimeter.</li><li>قِس بعداً تعرفه قبل أن ترسم أي شيء.</li></ol>
      <p>الآن انتقل إلى التدريب العملي وطبّق هذه الأفكار الأربع.</p>`,

    parts: [
      ['أ', 'جهّز الملف', [
        ['نزّل ملفات البيت', 'اضغط على الملفين في أعلى الصفحة لتنزيلهما. ثم أنشئ على حاسوبك المجلد `C:\\Revit\\Rijtjeswoning` وانقلهما إليه.', 'ملفان في المجلد: `RTW-A-00.dxf` للطابق الأرضي، و`RTW-A-01.dxf` للطابق الأول.', 'لا تنقل المجلد أو تغيّر اسمه بعد الربط، لأن ريفيت يبحث عن الملف في المكان نفسه.'],
        ['أنشئ مشروعاً جديداً', 'شغّل Revit 2020. في الشاشة الأولى، تحت كلمة `Models`، اضغط `New`.', 'تفتح نافذة صغيرة عنوانها `New Project`.', 'لا ترى الشاشة الأولى؟ اضغط `File` ثم `New` ثم `Project`.'],
        ['اختر القالب الميكانيكي', 'من قائمة `Template file` اختر `Mechanical Template`. اترك الاختيار على `Project` واضغط `OK`.', 'تفتح شاشة العمل، وفيها مساحة رسم فارغة.', 'القالب غير موجود؟ اضغط `Browse` وابحث داخل مجلد القوالب عن ملف اسمه قريب من `Mechanical-Default_Metric.rte`.', () => dlg('New Project', '<p>Template file</p><p><span class="fd hot">Mechanical Template ▾</span> <span class="bn">Browse...</span></p><p>Create new &nbsp; ◉ Project &nbsp; ○ Project template</p><p class="rt"><span class="bn hot">OK</span> <span class="bn">Cancel</span></p>', 'نافذة New Project')],
        ['اضبط الوحدة على المليمتر', 'اكتب `UN` على لوحة المفاتيح. في النافذة، أمام `Length`، اضغط الزر الطويل واختر `Millimeters`، ثم `OK` ثم `OK`.', 'أمام `Length` رقم مكتوب بالمليمتر، بلا علامات قدم أو بوصة.', 'افعل هذا حتى لو بدا كل شيء صحيحاً، لأن بعض نسخ القالب تبدأ بالقدم والبوصة.', () => dlg('Project Units', '<p>Discipline <span class="fd">Common ▾</span></p><table><tr><td>Length</td><td><span class="fd hot">1235 [mm]</span></td></tr><tr><td>Area</td><td><span class="fd">1234.57 [m²]</span></td></tr></table><p class="rt"><span class="bn hot">OK</span></p>', 'نافذة Project Units. الأرقام أمثلة فقط')],
        ['احفظ المشروع', 'اضغط أيقونة الحفظ في أعلى الشاشة، أو `Ctrl+S`. اختر المجلد `C:\\Revit\\Rijtjeswoning` واكتب الاسم `RTW-W-model` ثم اضغط `Save`.', 'يظهر الاسم `RTW-W-model` في أعلى الشاشة.', '', () => shot(78, 296, 640, 60, [[159, 301, 24, 25]], 'أيقونة الحفظ في شريط الوصول السريع')]
      ]],
      ['ب', 'اربط مخطط الطابق الأرضي', [
        ['افتح منظر الطابق الأرضي', 'في نافذة `Project Browser` على اليسار، انقر نقرتين على `1 - Mech`. تجده تحت `Mechanical` ثم `HVAC` ثم `Floor Plans`.', 'يصبح الاسم بخط غامق، ويظهر تبويب باسمه فوق مساحة الرسم.', 'النافذة مختفية؟ اضغط `View` ثم `User Interface` وفعّل `Project Browser`.', () => shot(78, 745, 260, 250, [[138, 801, 62, 18]], 'نافذة Project Browser. في هذا المثال اسم المنظر <bdi>Level 1</bdi>، وعندك <bdi dir="ltr">1 - Mech</bdi>')],
        ['افتح تبويب Insert', 'في أعلى الشاشة اضغط `Insert`. فيه كل ما ندخله إلى المشروع من ملفات خارجية.', 'تتغير الأزرار، ويظهر في اليسار قسم اسمه `Link`.', '', () => shot(74, 43, 1205, 128, [[390, 48, 42, 22]], 'مكان تبويب Insert في الشريط')],
        ['اضغط Link CAD', 'في قسم `Link` اضغط الزر `Link CAD`. انتبه: يوجد زر آخر اسمه `Import CAD` في قسم مجاور، ولا نريده.', 'تفتح نافذة لاختيار الملف، وفي أسفلها خيارات.', '', () => dlg('Insert', '<p><span class="bn">Link Revit</span> <span class="bn">Link IFC</span> <span class="bn hot">Link CAD</span> <span class="bn">Manage Links</span></p><p class="mu">Link</p>', 'أهم الأزرار في قسم Link')],
        ['اختر الملف', 'في أسفل النافذة غيّر `Files of type` إلى `DXF Files`. ثم افتح مجلد المشروع واضغط **مرة واحدة** على `RTW-A-00.dxf`. **لا تضغط Open بعد.**', 'يظهر اسم الملف في خانة `File name`.', 'المجلد يبدو فارغاً؟ نوع الملفات ما زال DWG. غيّره إلى DXF.'],
        ['اضبط الخيارات الخمسة', 'اضبطها كما في الصورة. أهمها اثنان: `Import units` = `millimeter`، و`Positioning` = `Auto - Origin to Origin`.', 'خياراتك تطابق الصورة تماماً.', 'لماذا هذه القيم؟ راجع الفقرات 3 و4 و5 في ملف النظري.', () => dlg('Link CAD Formats', '<table><tr><td>Current view only</td><td><span class="fd hot">☑</span></td></tr><tr><td>Colors</td><td><span class="fd">Black and White ▾</span></td></tr><tr><td>Layers/Levels</td><td><span class="fd">All ▾</span></td></tr><tr><td>Import units</td><td><span class="fd hot">millimeter ▾</span></td></tr><tr><td>Positioning</td><td><span class="fd hot">Auto - Origin to Origin ▾</span></td></tr></table><p class="rt"><span class="bn">Open</span></p>', 'الخيارات في أسفل نافذة Link CAD')],
        ['اضغط Open', 'اضغط `Open`. ثم اكتب `ZF` على لوحة المفاتيح ليظهر الرسم كاملاً على الشاشة.', 'ترى مخطط الطابق الأرضي: الممر والدرج يساراً، والمطبخ يميناً، وغرفة المعيشة في الأعلى.', 'الشاشة فارغة؟ اكتب `VV`، افتح تبويب `Imported Categories`، وتأكد من وجود علامة أمام `RTW-A-00.dxf`.', () => plan('00', 'هذا ما يجب أن تراه')]
      ]],
      ['ج', 'افحص عملك', [
        ['قِس العرض الداخلي', 'اضغط `Modify`، ثم في قسم `Measure` اختر `Measure Between Two References`. انقر على الوجه الداخلي للجدار الأيسر، ثم على الوجه الداخلي للجدار الأيمن، على خط أفقي.', 'يظهر الرقم **5400**. اضغط `Esc` مرتين للخروج.', 'رقم آخر بعيد جداً؟ الوحدة خاطئة. انقر على الرسم، اكتب `UP` لفك التثبيت، واضغط `Delete`. ثم أعد الخطوات من 7 مع `millimeter`. الفرق بضعة مليمترات؟ قرّب الشاشة وقِس مرة أخرى.', () => pic('measure.png', 'أداة القياس تعرض الطول والزاوية. في هذا المثال 6701.81، وعندك يجب أن يكون 5400') + plan('00', 'قِس بين هذين الوجهين', dim, '-300 -300 6300 4300')],
        ['تأكد أن الرسم مثبّت', 'انقر على أي خط من المخطط ليتحدد كله. إن رأيت رمز دبوس فهو مثبّت. إن لم تره فاكتب `PN`.', 'رمز دبوس فوق الرسم، ولا يتحرك إذا سحبته.', 'التثبيت يحميك من تحريك البيت بالخطأ أثناء الرسم.'],
        ['احفظ', 'اضغط `Ctrl+S`.', 'انتهى الطابق الأرضي.', '']
      ]]
    ],
    check: ['المخطط ظاهر في منظر `1 - Mech`', 'استخدمت `Link CAD` وليس `Import CAD`', 'العرض الداخلي 5400', 'الرسم مثبّت بالدبوس', 'الملف محفوظ باسم `RTW-W-model`'],
    tsrc: [0, 1, 2, 3, 8],
    solo: ['اربط مخطط الطابق الأول وحدك.', 'افتح المنظر `2 - Mech`، واربط فيه الملف `RTW-A-01.dxf` بالخيارات نفسها. ثم قِس العرض الداخلي، ويجب أن يكون 5400 أيضاً. نجحت إذا رأيت غرفتي نوم وحماماً، والشافت في مكانه نفسه كما في الطابق الأرضي.'],
    files: ['RTW-A-00.dxf', 'RTW-A-01.dxf'],
    quiz: [
      ['المعماري أرسل نسخة جديدة من المخطط. متى تراها في مشروعك؟', ['إذا كان الملف مربوطاً بـ Link', 'إذا كان الملف مستورداً بـ Import', 'في الحالتين', 'لا تراها أبداً'], 'الربط يبقى متصلاً بالملف. الاستيراد يحتفظ بالنسخة القديمة.'],
      ['عندك ثلاثة طوابق ويجب أن تنطبق فوق بعضها. ماذا تختار في Positioning؟', ['Auto - Origin to Origin', 'Auto - Center to Center', 'Manual - Center', 'أي خيار'], 'نقطة الصفر ثابتة في كل الملفات، أما المركز فيتغير مع شكل الرسم.'],
      ['ظهر مخطط الطابق الأول داخل منظر الطابق الأرضي. ما الخطأ؟', ['لم تفتح منظر الطابق الأول قبل الربط', 'الوحدة خاطئة', 'الرسم غير مثبّت', 'القالب خاطئ'], 'مع Current view only يذهب الرسم إلى المنظر المفتوح لحظة الربط.'],
      ['قست العرض فوجدت رقماً أكبر من 5400 بألف مرة. ما السبب؟', ['وحدة الاستيراد متر بدل مليمتر', 'البيت كبير', 'نقطة الصفر خاطئة', 'نسيت الحفظ'], 'الرقم 5400 قُرئ كأنه أمتار. احذف الربط وأعده مع millimeter.'],
      ['قال لك زميلك الهولندي: "Is het nulpunt goed?" عمّ يسأل؟', ['هل نقطة الصفر صحيحة؟', 'هل المقاس صحيح؟', 'هل حفظت الملف؟', 'هل الطابق صحيح؟'], 'nulpunt هي نقطة الصفر المشتركة بين كل الملفات.']
    ],
    src: [['Autodesk Revit 2020: Link a CAD File', H + 'Revit-Model/files/GUID-5A021344-77C9-449B-8428-EA5C8B786E09.htm'], ['Autodesk Revit 2020: About Linking CAD Files', H + 'Revit-Model/files/GUID-B69ED66A-4272-4332-9872-FD802DA1C9E7.htm'], ['Autodesk Revit 2020: Import and Link Options', H + 'Revit-Model/files/GUID-D184A004-D0BF-44D1-9C02-99480B129CAD.htm'], ['Autodesk Revit 2020: Positioning for Imports and Links', H + 'Revit-Model/files/GUID-C922A152-0A30-4E27-BED2-BCE9FF2E5E30.htm'], ['Autodesk Revit 2020: Create a Model', H + 'Revit-GetStarted/files/GUID-3FF8DDB0-A015-4F94-B9DA-1FA96181FCA3.htm'], ['Autodesk Revit 2020: Measure Elements', H + 'Revit-Model/files/GUID-65EA44EC-C777-4C97-8718-5783C3A80B0A.htm'], ['Autodesk Revit 2020: Parts of the User Interface', H + 'Revit-GetStarted/files/GUID-7793667D-5657-4382-9BEC-F7CB6AC8F53E.htm'], ['Autodesk Revit 2020: Set Project Units', H + 'Revit-Customize/files/GUID-3128F39D-34A3-4D09-A5BC-86C8D7300895.htm'], ['digiGO: BIM basis ILS', 'https://digigo.nu/wp-content/uploads/2023/11/BIM_basis_ILS_v1_0_NL.pdf']]
  } };
})();
