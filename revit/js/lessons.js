/* Course content. `x` = a Revit command, shown as a chip. Every step: en (what to do), ar (full explanation), nl (work vocabulary). */
window.GOAL = {
  en: 'Finish with a portfolio a Dutch installation company can judge',
  ar: 'نبدأ والنهاية في أذهاننا: في آخر الدورة يكون لديك ملفّا مشروعين صمّمتهما بنفسك، منزل ثم مبنى مكاتب، بمخططات وجداول كميات تعرضها في مقابلة عمل. كل درس يضيف قطعة إلى هذا الملف.',
  nl: 'Einddoel: een eigen portfolio als BIM-modelleur W-installaties.',
  out: [
    ['Coordinated 3D model', 'نموذج ثلاثي الأبعاد منسّق', 'Gecoördineerd 3D-model'],
    ['Floor plans with tags and sizes', 'مساقط بالمقاسات والرموز', 'Plattegronden met maatvoering'],
    ['Sections and shaft details', 'مقاطع وتفاصيل الشافت', 'Doorsneden en schachtdetails'],
    ['Schedules: ducts, pipes, equipment', 'جداول الكميات والمعدات', 'Materiaalstaten'],
    ['PDF drawing set + IFC export', 'مجموعة لوحات PDF وملف IFC', 'Tekeningenset en IFC-export']
  ]
};
window.MODULES = [
  { id: 'A', en: 'Foundations', ar: 'الأساسيات', nl: 'Basis', goal: 'تتحرك داخل ريفيت بثقة وتجهّز مشروعاً بالطريقة الهولندية.', l: ['l1', 'l2', 'l3', 'l4'] },
  { id: 'B', en: 'House: ventilation with heat recovery', ar: 'المنزل: التهوية مع استرجاع الحرارة', nl: 'Woning: balansventilatie met WTW', goal: 'شبكة سحب وتغذية كاملة، محسوبة ومرقّمة.', p: ['Air volumes per room', 'Air terminals and WTW unit', 'Vertical shaft and attic', 'Sizing and system check', 'Tags and ventilation plan'] },
  { id: 'C', en: 'House: heat pump and underfloor heating', ar: 'المنزل: المضخة الحرارية والتدفئة الأرضية', nl: 'Woning: warmtepomp en vloerverwarming', goal: 'من فقد الحرارة إلى موزّع التدفئة وخطوط الأنابيب.', p: ['Heat loss: idea and limits', 'Heat pump and buffer tank', 'Pipe types and systems', 'Manifold and floor loops', 'Insulation and valves'] },
  { id: 'D', en: 'House: water supply and drainage', ar: 'المنزل: السباكة والصرف الصحي', nl: 'Woning: waterleiding en riolering', goal: 'مياه باردة وساخنة وصرف بميول صحيحة.', p: ['Sanitary fixtures', 'Cold and hot water', 'Drainage slopes', 'Soil stack and venting', 'Rainwater'] },
  { id: 'E', en: 'House: drawings and handover', ar: 'المنزل: المخططات والتسليم', nl: 'Woning: tekenwerk en oplevering', goal: 'أول مشروع في ملف أعمالك.', p: ['View templates', 'Sections and 3D views', 'Schedules', 'Sheets and title block', 'PDF and IFC export', 'Project 1 exam'] },
  { id: 'F', en: 'Office: HVAC', ar: 'المكاتب: التكييف والتهوية', nl: 'Kantoor: klimaatinstallatie', goal: 'وحدات مناولة هواء ودكت مستطيل وغرفة معدات.', p: ['Spaces and zones', 'Air handling unit', 'Rectangular main ducts', 'Cooling and heating pipes', 'Plant room', 'Pressure loss'] },
  { id: 'G', en: 'Office: plumbing and fire protection', ar: 'المكاتب: الصحي وإطفاء الحريق والرشاشات', nl: 'Kantoor: sanitair, brandslanghaspels en sprinklers', goal: 'شبكات متعددة الطوابق ومبادئ الرشاشات.', p: ['Multi-storey stacks', 'Fire hose reels', 'Sprinkler principles', 'Sprinkler layout and pipes', 'Fire dampers and penetrations'] },
  { id: 'H', en: 'Professional BIM work', ar: 'العمل الاحترافي ضمن فريق', nl: 'Professioneel BIM-werk', goal: 'تعمل كعضو في فريق داخل شركة.', p: ['Copy/Monitor', 'Interference check', 'Worksharing', 'Your own families', 'Shared parameters and NL/SfB', 'Introduction to Dynamo', 'Stabicad: what it is'] },
  { id: 'I', en: 'Getting the job', ar: 'الدخول إلى سوق العمل', nl: 'Solliciteren', goal: 'ملف أعمال ومقابلة.', p: ['Portfolio', 'Dutch on the work floor', 'Interview questions', 'Final exam'] }
];

window.LESSONS = {
l1: {
  t: ['Find your way around Revit', 'التعرّف على ريفيت والتنقّل فيه', 'Kennismaken met Revit'], min: '60–90',
  goal: 'أن تفتح نموذج تركيبات جاهزاً، وتعرف اسم كل جزء من الشاشة، وتتحرك في المسقط وفي ثلاثي الأبعاد، وتختار أي عنصر وتقرأ بياناته.',
  end: 'المهندس المبتدئ يضيع وقته في البحث عن النافذة أو الأمر. بعد هذا الدرس تكون الشاشة مألوفة لك، وكل درس لاحق يفترض ذلك.',
  job: 'أول مهمة تُعطى للموظف الجديد غالباً ليست الرسم، بل فتح نموذج موجود وفهمه: ما هذا الدكت؟ ما مقاسه؟ على أي طابق؟ هذا بالضبط ما نتدرب عليه هنا.',
  need: ['Revit 2020', 'فأرة بعجلة. لوحة اللمس تبطئك كثيراً'],
  steps: [
    { en: 'Start Revit 2020 and look at the Home screen.', ar: 'عند التشغيل ترى الشاشة الرئيسية. فيها قسمان: `Models` للمشاريع و`Families` لمكتبة القطع. نحن نعمل دائماً من `Models`.', nl: 'startscherm · project = project · familie = family' },
    { en: 'Open the mechanical sample project.', ar: 'إن ظهرت صور الملفات النموذجية فاختر ملف الأنظمة الميكانيكية (Systems أو MEP). وإن لم تظهر: `Models` ثم `Open` وابحث في مجلد تثبيت ريفيت عن مجلد `Samples` وعن ملف يبدأ اسمه بـ `rme`. إن لم تجده فافتح أي ملف نموذجي آخر، فالتدريب هنا على التنقل.', nl: 'voorbeeldproject', tip: 'لم تجد أي ملف نموذجي؟ أكمل قراءة الدرس، ثم طبّقه بعد الدرس 3 على البيت الذي ستربطه.' },
    { en: 'Save your own copy.', ar: '`File` ← `Save As` ← `Project`، واحفظه باسم `Oefening-01` في مجلد خاص بك. هكذا تجرّب بحرية دون إتلاف الملف الأصلي.', nl: 'opslaan als · oefening = تمرين', rb: { file: 1, menu: ['New', 'Open', 'Save', 'Save As ▸ Project'], hit: 3 } },
    { en: 'Learn the nine parts of the screen.', ar: 'طابق الأرقام في الرسم مع شاشتك. الأهم ثلاثة: **الشريط** (الأوامر)، و`Properties` (بيانات ما اخترته)، و`Project Browser` (كل المناظر). و`Options Bar` شريط رفيع يتغير مع كل أمر، والمبتدئ ينساه دائماً: منه نحدد لاحقاً قطر الدكت وارتفاعه.', nl: 'lint = ribbon · eigenschappen = properties · projectbrowser', fig: 'ui' },
    { en: 'Bring back a panel that disappeared.', ar: '`View` ← `User Interface` وضع علامة أمام `Properties` و`Project Browser`. وللوحة الخصائص وحدها اكتب `PP`. في ريفيت تكتب الاختصار مباشرة دون Enter.', nl: 'venster = نافذة', rb: { tab: 'View', panel: 'Windows', b: ['Switch Windows', 'Tab Views', 'Tile Views', 'User Interface'], hit: 3 } },
    { en: 'Open a floor plan and a 3D view.', ar: 'في `Project Browser` انقر نقراً مزدوجاً على مسقط ميكانيكي، ثم اضغط أيقونة البيت الصغير `Default 3D View` في الشريط العلوي. كل منظر يفتح في تبويب. اكتب `WT` لترى المناظر جنباً إلى جنب، و`TW` لتعيدها إلى تبويبات.', nl: 'plattegrond = floor plan · aanzicht = view / elevation' },
    { en: 'Move: zoom, pan, orbit, fit.', ar: 'دوّر العجلة للتقريب. اضغط العجلة واسحب لتحريك الشاشة. في ثلاثي الأبعاد اضغط `Shift` مع العجلة واسحب للدوران. وإن ضاع الرسم اكتب `ZF` فيعود كله إلى الشاشة. كرّر ذلك خمس دقائق حتى تتوقف عن التفكير فيه.', nl: 'inzoomen · verschuiven · draaien' },
    { en: 'Select elements in four ways.', ar: '**نقرة** لعنصر واحد. **سحب من اليسار إلى اليمين** يختار ما هو داخل الإطار كاملاً فقط. **سحب من اليمين إلى اليسار** يختار كل ما يلمسه الإطار. و**مفتاح Tab** وأنت فوق العنصر يتنقل بين العناصر المتداخلة، ثم تنقر. أضف بـ `Ctrl` واحذف من الاختيار بـ `Shift`، و`Esc` للخروج.', nl: 'selecteren · filter', fig: 'select', tip: 'اضغط `Tab` ثانية فوق دكت متصل: يتوسع الاختيار إلى الفرع ثم إلى الشبكة كلها. ستستخدم هذا يومياً.' },
    { en: 'Select one duct and read its Properties.', ar: 'اقرأ من `Properties`: نوع النظام `System Type`، والمستوى المرجعي `Reference Level`، والمقاس `Size`. في أعلى اللوحة يظهر `Type Selector`. ريفيت ليس رسماً بخطوط، بل **قاعدة بيانات**: كل دكت يعرف مقاسه ونظامه وطابقه.', nl: 'luchtkanaal = duct · systeemtype' },
    { en: 'Understand Category → Family → Type → Instance.', ar: 'مثال: الفئة **Ducts**، العائلة **Round Duct**، النوع **Tees**، والنسخة هي هذا الدكت تحديداً. القاعدة الذهبية: تغيير خاصية **Instance** يغيّر العنصر المختار فقط، وتغيير خاصية **Type** من `Edit Type` يغيّر **كل** العناصر من هذا النوع في المشروع.', nl: 'categorie · familie · type · exemplaar (instance)', fig: 'tree' },
    { en: 'Hide and isolate for a clear view.', ar: 'اختر عنصراً واكتب `HI` لعزله وحده، أو `HH` لإخفائه، ثم `HR` لإرجاع كل شيء. هذا إخفاء مؤقت لا يغيّر المشروع، ويظهر حوله إطار ملوّن كي لا تنسى.', nl: 'tijdelijk verbergen / isoleren' },
    { en: 'Change the detail level and visual style.', ar: 'من الشريط أسفل المنظر `View Control Bar` غيّر `Detail Level` بين `Coarse` و`Medium` و`Fine`. لاحظ أن الدكت يصبح خطاً واحداً في `Coarse`. ثم جرّب `Visual Style`: `Hidden Line` و`Shaded`.', nl: 'detailniveau: grof / middel / fijn' }
  ],
  eng: 'اقرأ النموذج كما تقرأ شبكة حقيقية: ابدأ من المعدة، واتبع الدكت الرئيسي، ثم الفروع، ثم مخارج الهواء. من يفهم مسار الهواء أولاً يرسم صحيحاً لاحقاً. في المكاتب الهولندية يسمّى هذا التخصص **W-installaties** (Werktuigbouwkundig، أي ميكانيكي)، ويقابله **E-installaties** للكهرباء.',
  err: [
    ['اختفت لوحة Properties أو Project Browser', '`View` ← `User Interface` وأعد تفعيلها.'],
    ['الشاشة فارغة بعد التقريب', 'اكتب `ZF`. إن بقيت فارغة فتأكد أنك في المنظر الصحيح.'],
    ['الأوامر رمادية ولا تعمل', 'أنت ما زلت داخل أمر آخر. اضغط `Esc` مرتين.'],
    ['غيّرت دكتاً واحداً فتغيّرت كلها', 'عدّلت خاصية Type بدل Instance. تراجع بـ `Ctrl+Z`.']
  ],
  task: { d: 'في الملف النموذجي، وبدون الرجوع إلى الخطوات:', c: ['أفتح مسقطاً ومنظراً ثلاثي الأبعاد جنباً إلى جنب', 'أختار شبكة دكت كاملة بمفتاح Tab وأعزلها ثم أعيد كل شيء', 'أكتب في الملاحظات مقاس دكت واحد ونوع نظامه ومستواه', 'أخفي لوحة Properties ثم أعيدها'] },
  quiz: [
    ['سحبت إطار الاختيار من اليسار إلى اليمين. ماذا يُختار؟', ['العناصر الواقعة كاملة داخل الإطار فقط', 'كل عنصر يلمسه الإطار', 'عناصر الدكت فقط', 'كل عناصر الطابق'], 'من اليسار إلى اليمين = المحصور كاملاً. ومن اليمين إلى اليسار = كل ما يلمسه الإطار.'],
    ['أين تحدد قطر الدكت أثناء رسمه؟', ['Options Bar', 'Status Bar', 'Project Browser', 'View Control Bar'], 'شريط الخيارات يتغير حسب الأمر، وفيه القطر والارتفاع.'],
    ['غيّرت خاصية من نافذة Edit Type. ما الذي يتأثر؟', ['كل العناصر من هذا النوع في المشروع', 'العنصر المختار فقط', 'عناصر المنظر الحالي فقط', 'لا شيء قبل الحفظ'], 'خصائص Type مشتركة بين جميع النسخ من النوع نفسه.'],
    ['ضاع الرسم عن الشاشة. ما أسرع حل؟', ['أكتب ZF', 'أغلق الملف وأفتحه', 'أكتب HH', 'أكتب PP'], 'ZF = Zoom to Fit.'],
    ['زميلك يقول: "Welk type luchtkanaal is dit?" عمّ يسأل؟', ['نوع مجرى الهواء', 'مقاس الأنبوب', 'اسم الطابق', 'نوع المضخة'], 'luchtkanaal = مجرى هواء (duct).'],
    ['ما وظيفة مفتاح Tab فوق دكت متصل؟', ['يوسّع الاختيار إلى الفرع ثم الشبكة', 'يحذف الدكت', 'يغيّر القطر', 'يفتح منظراً جديداً'], 'كل ضغطة توسّع ما سيُختار، ثم تنقر للتأكيد.']
  ]
},
l2: {
  t: ['Set up a project the Dutch way', 'إعداد مشروع بالطريقة الهولندية', 'Project opzetten volgens Nederlandse praktijk'], min: '60–90',
  goal: 'أن تنشئ ملف مشروع ميكانيكي بالوحدات المستخدمة في هولندا، وبطوابق صحيحة وأسماء مرتبة، وأن تحفظه كقالب تعيد استخدامه.',
  end: 'كل مخطط في ملف أعمالك سيُبنى على هذا الملف. خطأ في مستوى الطابق هنا يظهر في كل دكت وأنبوب ومقطع بعده.',
  job: 'الشركات لديها قالب جاهز (template). لكنك في المقابلة وفي العمل تحتاج إلى فهم ما بداخله، لتكتشف الخطأ حين تكون الوحدات أو المناسيب غير صحيحة.',
  need: ['Revit 2020', 'مجلد جديد، مثلاً C:\\Revit\\Rijtjeswoning'],
  steps: [
    { en: 'Create a new project from the Mechanical Template.', ar: '`File` ← `New` ← `Project`. في `Template file` اختر `Mechanical Template`، واترك الخيار على `Project` ثم `OK`. إن لم يظهر في القائمة فاضغط `Browse` وابحث عن ملف اسمه يشبه `Mechanical-Default_Metric.rte`. تأكد من كلمة **Metric**.', nl: 'sjabloon = template', rb: { file: 1, menu: ['New ▸ Project', 'Open', 'Save', 'Save As'], hit: 0 } },
    { en: 'Save it with a clear file name.', ar: 'احفظه في `C:\\Revit\\Rijtjeswoning` باسم `RTW-W-model.rvt`. المعنى: RTW اختصار المشروع، وW التركيبات الميكانيكية. وفي نافذة الحفظ اضغط `Options` واجعل `Maximum backups` ثلاثة، كي لا يمتلئ المجلد بنسخ مرقّمة.', nl: 'bestandsnaam = اسم الملف' },
    { en: 'Fill in Project Information.', ar: '`Manage` ← `Project Information`. اكتب اسم المشروع `Rijtjeswoning`، ورقماً مثل `2020-001`، وحالة `Voorlopig ontwerp`. هذه البيانات تنتقل تلقائياً لاحقاً إلى إطار كل لوحة.', nl: 'projectgegevens · VO = voorlopig ontwerp · DO = definitief ontwerp · UO = uitvoeringsontwerp', rb: { tab: 'Manage', panel: 'Settings', b: ['Materials', 'Project Information', 'Project Parameters', 'Project Units'], hit: 1 } },
    { en: 'Set the Project Units (UN).', ar: 'اكتب `UN` أو `Manage` ← `Project Units`. غيّر `Discipline` من أعلى النافذة، ثم اضغط على كل وحدة لتعديلها حسب الجدول. الوحدات لا تغيّر النموذج، بل طريقة عرض الأرقام وإدخالها.', nl: 'eenheden', fig: 'units', tip: 'في هولندا الفاصلة العشرية هي **,** والنقطة للآلاف: 1.250,5. يمكنك اختيار ذلك من أسفل النافذة نفسها.' },
    { en: 'Open an elevation view to see the levels.', ar: 'المستويات `Levels` لا تُعدّل من المسقط، بل من واجهة أو مقطع. في `Project Browser` افتح `Elevations` ثم `South`. سترى `Level 1` و`Level 2`.', nl: 'aanzicht · peil = منسوب' },
    { en: 'Set the three levels of the house.', ar: 'انقر على اسم المستوى أو رقمه لتعديله:\n• `Level 1` يصبح **00 begane grond** بارتفاع **0**\n• `Level 2` يصبح **01 verdieping** بارتفاع **3000**\nإن سألك ريفيت عن إعادة تسمية المناظر المرتبطة فاختر `Yes`.', nl: 'begane grond = الطابق الأرضي · verdieping = طابق · zolder = العلّية', fig: 'levels' },
    { en: 'Add the third level with the Level tool (LL).', ar: 'اكتب `LL`. تأكد من تفعيل `Make Plan View` في `Options Bar`. ارسم خطاً فوق المستوى الثاني، ثم عدّله إلى **02 zolder** بارتفاع **6000**. استخدم أداة `Level` لا النسخ، لأن المستوى المنسوخ لا يُنشأ له مسقط.', nl: 'peilmaat', rb: { tab: 'Architecture', panel: 'Datum', b: ['Level', 'Grid'], hit: 0 } },
    { en: 'Check that every level has a mechanical floor plan.', ar: 'إن نقص مسقط: `View` ← `Plan Views` ← `Floor Plan` واختر المستوى. ثم غيّر أسماء المناظر إلى `W-00 Ventilatie` و`W-01 Ventilatie` و`W-02 Ventilatie` بالنقر بالزر الأيمن ثم `Rename`.', nl: 'ventilatie', rb: { tab: 'View', panel: 'Create', b: ['3D View', 'Section', 'Plan Views ▸ Floor Plan', 'Elevation'], hit: 2 } },
    { en: 'Set the Discipline of these views to Mechanical.', ar: 'اختر المناظر الثلاثة، وفي `Properties` اجعل `Discipline` = `Mechanical`. بهذا يظهر المبنى رمادياً باهتاً والتركيبات بارزة فوقه. إن كان الحقل رمادياً فالقالب `View Template` يتحكم به، وهذا طبيعي إذا كانت قيمته أصلاً Mechanical.', nl: 'discipline = تخصص' },
    { en: 'Check the round duct sizes (MS).', ar: 'اكتب `MS` لفتح `Mechanical Settings` ثم `Duct Settings` ← `Round`. تأكد من وجود المقاسات **80، 100، 125، 160، 200، 250، 315**. الناقص أضفه من `New Size`. هذه مقاسات شائعة للدكت الدائري في هولندا.', nl: 'rond kanaal · spirobuis = دكت حلزوني · Ø = القطر', rb: { tab: 'Systems', panel: 'HVAC', b: ['Duct', 'Duct Fitting', 'Air Terminal', '↘ Mechanical Settings'], hit: 3 } },
    { en: 'Save the project, then save a template copy.', ar: 'احفظ المشروع بـ `Ctrl+S`. ثم `File` ← `Save As` ← `Template` باسم `NL-W-sjabloon.rte`. أغلق القالب بعدها وافتح `RTW-W-model.rvt` من جديد لتكمل العمل فيه، لا في القالب.', nl: 'sjabloon opslaan' }
  ],
  eng: 'لماذا 3000 مم بين الطوابق؟ في المنزل التدريبي: ارتفاع صافٍ 2700 مم وبلاطة 300 مم (بما فيها طبقات التشطيب). الحد الأدنى المعتاد لارتفاع غرف السكن في المباني الجديدة 2600 مم. الفرق صغير جداً، ولهذا تمرّ الدكتات في هولندا غالباً داخل البلاطة أو في سقف مستعار في الممر فقط. هذه الفكرة ستحكم كل تصميمنا القادم.',
  err: [
    ['لا أستطيع رسم Level', 'أنت في مسقط. افتح واجهة أو مقطعاً أولاً.'],
    ['الأرقام تظهر بالقدم والإنش', 'بدأت من قالب Imperial. ابدأ من جديد من القالب المتري، فهو أسلم من تغيير الوحدات فقط.'],
    ['أنشأت مستوى بلا مسقط ورأسه أسود', 'نُسخ نسخاً. أنشئ مسقطه من `View` ← `Plan Views` ← `Floor Plan`.'],
    ['مشروعي محفوظ بامتداد rte', 'هذا قالب. افتح ملف `rvt` واعمل عليه.']
  ],
  task: { d: 'راجع ملفك كما يراجعه رئيسك:', c: ['المستويات: 0 و3000 و6000 بأسمائها الهولندية', 'ثلاثة مناظر باسم W-00 وW-01 وW-02', 'تدفق الهواء بوحدة m³/h والسرعة m/s', 'مقاس Ø125 موجود في Duct Settings', 'ملفان في المجلد: rvt للمشروع وrte للقالب'] },
  quiz: [
    ['أين تعدّل ارتفاع المستويات؟', ['في واجهة أو مقطع', 'في المسقط', 'في جدول الكميات', 'في Project Units'], 'المستويات تظهر كخطوط في الواجهات والمقاطع.'],
    ['ما معنى "begane grond"؟', ['الطابق الأرضي', 'العلّية', 'القبو', 'السقف'], 'begane grond = 00، ثم verdieping = 01، وzolder = العلّية.'],
    ['غيّرت وحدة التدفق من L/s إلى m³/h. ماذا حدث للنموذج؟', ['تغيّر العرض فقط والكمية نفسها', 'تضاعف التدفق 3,6 مرة', 'تغيّرت أقطار الدكت', 'حُذفت الأنظمة'], 'الوحدة طريقة عرض. 1 L/s هو نفسه 3,6 m³/h.'],
    ['ما الفرق بين rvt وrte؟', ['rvt مشروع وrte قالب', 'rvt قالب وrte مشروع', 'كلاهما عائلة', 'rte نسخة احتياطية'], 'وملف العائلة امتداده rfa.'],
    ['لماذا نستخدم أداة Level بدل نسخ مستوى موجود؟', ['لأنها تنشئ مسقطاً للمستوى', 'لأن النسخ ممنوع', 'لأنها تغيّر الوحدات', 'لأنها ترسم الجدران'], 'مع Make Plan View يُنشأ المسقط تلقائياً.'],
    ['كُتب على المخطط "DO". ما المرحلة؟', ['التصميم النهائي', 'التصميم الأولي', 'الصيانة', 'المناقصة فقط'], 'VO أولي، DO نهائي (definitief ontwerp)، UO تنفيذي.']
  ]
},
l3: {
  t: ['Link the architect’s house', 'ربط مخطط المعماري', 'Het bouwkundig model koppelen'], min: '45–75',
  goal: 'أن تضع مخططات البيت ونموذجه ثلاثي الأبعاد تحت عملك في المكان الصحيح تماماً، دون أن تعدّل ملف المعماري.',
  end: 'كل ما سترسمه لاحقاً يعتمد على مكان الجدران والشافت في هذا الربط. وعند التسليم يجب أن ينطبق نموذجك على نموذج المعماري.',
  job: 'المهندس الميكانيكي لا يرسم المبنى، بل يستلمه من المعماري ويربطه، ثم يستلم نسخة محدّثة كل فترة. نقطة الصفر المشتركة (nulpunt) من أول ما يُتفق عليه في أي مشروع BIM هولندي.',
  need: ['ملف الدرس 2: RTW-W-model.rvt', 'ملفات البيت الأربعة أدناه'], files: ['RTW-A-00.dxf', 'RTW-A-01.dxf', 'RTW-A-02.dxf', 'RTW-A-model.ifc'],
  steps: [
    { en: 'Download the four files into one folder.', ar: 'نزّل الملفات من الأعلى وضعها في `C:\\Revit\\Rijtjeswoning\\Bouwkundig`. لا تنقل المجلد بعد الربط، لأن ريفيت يتذكر المسار.', nl: 'bouwkundig = معماري/إنشائي · tekening = مخطط' },
    { en: 'Look at the house before you link it.', ar: 'تأمل المسقط: ممر ودرج يساراً، مطبخ وغرفة معيشة، والشافت في الوسط قرب الدرج. **الشافت أهم مكان لك**: فيه تصعد كل الدكتات والأنابيب إلى العلّية.', nl: 'woonkamer · keuken · slaapkamer · badkamer · overloop = ممر الطابق · schacht = شافت · MK = meterkast', fig: 'house' },
    { en: 'Open W-00 and link the ground-floor plan.', ar: 'افتح `W-00 Ventilatie` ثم `Insert` ← `Link CAD`. غيّر نوع الملفات أسفل النافذة إلى `DXF`، واختر `RTW-A-00.dxf`، ولا تضغط `Open` قبل ضبط خيارات الخطوة التالية.', nl: 'koppelen = link · invoegen = insert', rb: { tab: 'Insert', panel: 'Link', b: ['Link Revit', 'Link IFC', 'Link CAD', 'Manage Links'], hit: 2 } },
    { en: 'Set the link options, then Open.', ar: 'الخيار الأهم هو `Positioning`: يضع صفر الملف على صفر ريفيت، فتنطبق الطوابق الثلاثة فوق بعضها. و`Current view only` يبقي الرسم في هذا المسقط فقط، فلا يزدحم ثلاثي الأبعاد.', nl: 'nulpunt = نقطة الصفر', fig: 'linkopt' },
    { en: 'Repeat for W-01 and W-02.', ar: 'افتح كل مسقط أولاً، ثم اربط ملف طابقه: `RTW-A-01.dxf` في W-01، و`RTW-A-02.dxf` في W-02.', nl: 'per verdieping = لكل طابق', tip: 'علامات الواجهات الأربع قد تقع فوق البيت. اختر العلامة كاملة وانقلها خارج الرسم بـ `MV`.' },
    { en: 'Check the scale: measure the inside width.', ar: '`Modify` ← أداة القياس `Measure Between Two References`. قِس بين وجهي الجدارين الداخليين يساراً ويميناً: يجب أن تقرأ **5400**. إن قرأت 5,4 أو 5400000 فالوحدة خاطئة: احذف الربط وأعده مع اختيار `millimeter`.', nl: 'meten · binnenmaat = المقاس الداخلي' },
    { en: 'Pin the links (PN).', ar: 'اختر الرسم واكتب `PN`. التثبيت يمنع تحريكه بالخطأ. تحريك المبنى 10 سم دون قصد من أكثر الأخطاء كلفة في التنسيق.', nl: 'vastzetten' },
    { en: 'Link the 3D model with Link IFC.', ar: 'احفظ أولاً. ثم `Insert` ← `Link IFC` واختر `RTW-A-model.ifc`. ينشئ ريفيت بجانبه ملفاً باسم `RTW-A-model.ifc.RVT`: لا تحذفه. افتح `Default 3D View` لترى البيت، ثم ثبّته بـ `PN`.', nl: 'IFC = صيغة تبادل مفتوحة بين برامج BIM', rb: { tab: 'Insert', panel: 'Link', b: ['Link Revit', 'Link IFC', 'Link CAD', 'Manage Links'], hit: 1 }, tip: 'زر Link IFC رمادي؟ جرّب `Manage Links` ← تبويب `IFC` ← `Add`. وإن فشل فأكمل بملفات DXF، فهي تكفي للدرس 4.' },
    { en: 'Check the levels in the South elevation.', ar: 'افتح الواجهة وتأكد أن أرضيات البيت تقع على 0 و3000 و6000. إن كان البيت أعلى أو أسفل فالخطأ في مستوياتك أو في الربط، وأصلحه الآن لا لاحقاً.', nl: 'controleren = يتحقق' },
    { en: 'Hide the 3D link in the floor plans.', ar: 'في المساقط يظهر الجدار مرتين: من DXF ومن IFC. اكتب `VV`، ثم تبويب `Revit Links`، وأزل العلامة عن ملف IFC. كرّر ذلك في المساقط الثلاثة. ومن تبويب `Imported Categories` فعّل `Halftone` لملف DXF ليصبح باهتاً. إن كانت النافذة مقفلة فاجعل `View Template` في Properties على `<None>`.', nl: 'zichtbaarheid = الظهور' },
    { en: 'Find Manage Links for later updates.', ar: '`Insert` ← `Manage Links`. عندما يرسل المعماري نسخة جديدة، استبدل الملف بالاسم نفسه ثم اضغط `Reload`. ومن هنا أيضاً `Reload From` إذا تغيّر المسار.', nl: 'herladen · revisie = نسخة معدّلة' }
  ],
  eng: 'قبل أن ترسم أي دكت، اسأل ثلاثة أسئلة عن المبنى: أين الشافت؟ أين المعدة؟ وأين أستطيع الاختباء، أي أين السقف المستعار أو البلاطة؟ في بيتنا: الشافت 600 × 600 مم في الوسط، ووحدة WTW في العلّية، والاختباء في سقف ممر الطابق الأول. الجواب على هذه الأسئلة هو نصف التصميم.',
  err: [
    ['ربطت الملف ولا أراه', 'اكتب `ZF`. ثم تأكد من `VV` ← `Imported Categories` أنه مفعّل.'],
    ['الطوابق غير منطبقة', 'لم تختر Origin to Origin. احذف الربط وأعده، ولا تنقله يدوياً.'],
    ['استخدمت Import بدل Link', 'Import يدمج الرسم في ملفك ولا يتحدث. احذفه واستخدم Link.'],
    ['عند فتح المشروع: Unresolved References', 'نُقل الملف أو تغيّر اسمه. `Manage Links` ← `Reload From`.']
  ],
  task: { d: 'أثبت أن الربط صحيح:', c: ['العرض الداخلي = 5400 في المساقط الثلاثة', 'الشافت في المكان نفسه في الطوابق الثلاثة', 'أرضيات نموذج IFC على 0 و3000 و6000', 'كل الروابط مثبتة ولا تتحرك عند السحب', 'المساقط تعرض جداراً واحداً لا مزدوجاً'] },
  quiz: [
    ['لماذا نستخدم Link بدل Import؟', ['ليتحدث الرسم عند استلام نسخة جديدة', 'لأن Import يحتاج إنترنت', 'لأن Link يسمح بتعديل الجدران', 'لأن Import لا يقبل DXF'], 'الربط يبقى مرتبطاً بالملف الأصلي ويُحدَّث بـ Reload.'],
    ['أي خيار يضمن انطباق الطوابق؟', ['Auto - Origin to Origin', 'Auto - Center to Center', 'Manual - Center', 'Current view only'], 'كل الملفات لها نقطة الصفر نفسها.'],
    ['قست العرض الداخلي فوجدته 5,4 مم. ما السبب؟', ['وحدة الاستيراد خاطئة', 'البيت صغير', 'الرسم غير مثبت', 'المستوى خاطئ'], 'أعد الربط مع Import units = millimeter.'],
    ['ما فائدة PN؟', ['منع تحريك العنصر بالخطأ', 'طباعة المنظر', 'إخفاء الربط', 'تكبير الرسم'], 'Pin يثبّت العنصر، وUP يفك التثبيت.'],
    ['ما هي "schacht"؟', ['الشافت العمودي للتركيبات', 'السقف المستعار', 'غرفة المعيشة', 'الباب الخارجي'], 'منها تمر الدكتات والأنابيب بين الطوابق.'],
    ['المعماري حرّك جداراً وأرسل ملفاً جديداً. ماذا تفعل؟', ['أستبدل الملف وأعمل Reload ثم أراجع عملي', 'أعدّل الجدار بنفسي', 'أبدأ مشروعاً جديداً', 'أتجاهل التعديل'], 'المبنى مسؤولية المعماري، ومراجعة أثر التعديل على تركيباتك مسؤوليتك.']
  ]
},
l4: {
  t: ['Draw your first ventilation duct', 'رسم أول شبكة تهوية', 'Je eerste ventilatiekanaal'], min: '75–120',
  goal: 'أن ترسم شبكة تغذية صغيرة في ممر الطابق الأول: من الشافت إلى غرفتي النوم، بمقاسات محسوبة وقطع وصل صحيحة وملصقات.',
  end: 'هذه القطعة تبقى في مشروعك. في الوحدة B نكملها: مخارج الهواء، والشافت، ووحدة WTW، وشبكة السحب.',
  job: 'رسم الدكت بالمقاس والمنسوب الصحيحين هو العمل اليومي لوظيفة Tekenaar أو BIM-modelleur W. الفرق بين الهاوي والمحترف ليس سرعة الرسم، بل أن يعرف **لماذا** هذا المقاس وهذا الارتفاع.',
  need: ['ملف الدرس 3 مع البيت المربوط', 'نقاط التدريب P1 إلى P5، وهي مرسومة بالأصفر في RTW-A-01.dxf'], files: ['RTW-A-01.dxf'],
  steps: [
    { en: 'Calculate the air volume before you draw.', ar: 'غرفة النوم 1: مساحتها 17,8 م² × 0,7 = 12,5 dm³/s، أي نحو **45 m³/h**.\nغرفة النوم 2: مساحتها 11,8 م² × 0,7 = 8,3 dm³/s، أي نحو **30 m³/h**.\nالمجموع في الدكت الرئيسي **75 m³/h**. تحقق منها بنفسك في صفحة Toolbox.', nl: 'luchthoeveelheid = كمية الهواء · toevoer = تغذية · afvoer = سحب', fig: 'calc' },
    { en: 'Choose the diameters and check the velocity.', ar: 'الرئيسي **Ø125** يعطي 1,7 m/s، والفروع **Ø100** تعطي 1,6 و1,1 m/s. في المنازل نبقى عادة تحت 3 m/s تقريباً كي لا يُسمع صوت الهواء في غرفة النوم.', nl: 'luchtsnelheid = سرعة الهواء · geluid = صوت' },
    { en: 'Prepare the view: Discipline, Detail Level, View Range.', ar: 'افتح `W-01 Ventilatie`. اجعل `Detail Level` = `Fine`. ثم في `Properties` افتح `View Range` واضبط: `Top` = **2900**، `Cut plane` = **2600**، `Bottom` = **0**، `View Depth` = **0**، وكلها نسبة إلى المستوى الحالي. سنرسم على 2500، فيجب أن يكون مستوى القطع أعلى من الدكت. إن كان الحقل مقفلاً فاجعل `View Template` على `<None>`.', nl: 'zichtbereik', fig: 'range' },
    { en: 'Start the Duct tool (DT) and pick a round duct with tees.', ar: 'اكتب `DT`. من `Type Selector` في أعلى Properties اختر نوعاً من **Round Duct** في اسمه `Tees`. كلمة Taps تعني وصلة تُثقب في جسم الدكت، وTees تعني قطعة T كاملة.', nl: 'T-stuk = وصلة T · bocht = كوع · verloop = مخفّض', rb: { tab: 'Systems', panel: 'HVAC', b: ['Duct', 'Duct Placeholder', 'Duct Fitting', 'Flex Duct', 'Air Terminal'], hit: 0 } },
    { en: 'Before the first click: System Type, Level, Diameter, Elevation.', ar: 'أربعة أشياء، وبهذا الترتيب دائماً:\n1. في Properties: `System Type` = `Supply Air`\n2. `Reference Level` = **01 verdieping**\n3. في Options Bar: `Diameter` = **125**\n4. `Middle Elevation` = **2500**\nالارتفاع يقاس من أرضية الطابق إلى محور الدكت.', nl: 'hartmaat = القياس إلى المحور · hoogte = ارتفاع', fig: 'opts' },
    { en: 'Click P1, P2, P3, P4, then Esc.', ar: 'ابدأ من وسط الشافت **P1**، ثم **P2** في الممر، ثم **P3**، ثم **P4** داخل غرفة النوم 2. انقر على مركز العلامات الصفراء بدقة، فالمؤشر يلتقط تقاطع الخطين. يضيف ريفيت الأكواع وحده. اضغط `Esc` مرتين للخروج.', nl: 'tracé = مسار', fig: 'duct1', tip: 'لا يلتقط المؤشر العلامة؟ اكتب `SI` لالتقاط التقاطع، ثم انقر.' },
    { en: 'Turn the elbow at P2 into a tee.', ar: 'اختر الكوع عند P2. تظهر حوله علامات **+** صغيرة. انقر علامة + المتجهة إلى أعلى الشاشة نحو غرفة النوم 1، فيتحول الكوع إلى وصلة T. هذه أسرع طريقة لإضافة فرع.', nl: 'aftakking = فرع', fig: 'duct2' },
    { en: 'Draw the branch to P5 at Ø100.', ar: 'اختر وصلة T، ثم انقر بالزر الأيمن على الطرف المفتوح واختر `Draw Duct`. غيّر `Diameter` إلى **100** وانقر **P5** داخل غرفة النوم 1. يضيف ريفيت المخفّض من 125 إلى 100.', nl: 'verloopstuk 125/100' },
    { en: 'Reduce the other branch to Ø100.', ar: 'اختر قطعتي الدكت بين P2 وP3 وبين P3 وP4 مع `Ctrl`، وغيّر `Diameter` في Options Bar إلى **100**. تتغير القطع بينهما تلقائياً. بقي الرئيسي من P1 إلى P2 بمقاس Ø125.', nl: 'diameter wijzigen', fig: 'duct3' },
    { en: 'Check it in 3D and in the System Browser (F9).', ar: 'افتح ثلاثي الأبعاد واعزل الدكت. قف فوقه واضغط `Tab` حتى تتحدد الشبكة كلها: إن لم تتحدد كلها فهناك قطعة غير موصولة. و`F9` يفتح `System Browser` الذي يعرض الشبكات والعناصر غير المرتبطة بنظام.', nl: 'aangesloten = موصول' },
    { en: 'Tag the ducts (TG).', ar: 'اكتب `TG` وانقر على كل قطعة لوضع ملصق المقاس. إن قال ريفيت إنه لا يوجد ملصق محمّل فاختر `Yes` وحمّل من مجلد `Annotations` ملصق مقاس الدكت الدائري. يجب أن تقرأ Ø125 وØ100.', nl: 'label = tag · maatvoering = الأبعاد', rb: { tab: 'Annotate', panel: 'Tag', b: ['Tag by Category', 'Tag All', 'Room Tag'], hit: 0 } },
    { en: 'Save.', ar: 'احفظ بـ `Ctrl+S`، ثم احفظ صورة لثلاثي الأبعاد: هذه أول صورة في ملف أعمالك.', nl: 'opslaan' }
  ],
  eng: 'لماذا الارتفاع 2500؟ أسفل البلاطة على 2700. الدكت Ø125 على محور 2500 يشغل من 2437 إلى 2563، فيبقى فوقه نحو 137 مم للتعليق، ونضع السقف المستعار للممر على 2350 تقريباً. وهكذا نغذي الغرف من فوق الأبواب دون خفض سقف أي غرفة نوم. هذا حل نراه كثيراً. لاحظ أيضاً أن الهواء النقي يدخل غرف النوم والمعيشة، ويُسحب من المطبخ والحمام والمرحاض. وفي وحدة B نقارن كذلك بشرط 0,9 dm³/s للمنطقة السكنية (verblijfsgebied)، وقد يرفع هذه الأرقام.',
  err: [
    ['رسمت الدكت ولا يظهر: None of the created elements are visible', 'الدكت خارج View Range. راجع الخطوة 3، وتأكد أن Discipline = Mechanical.'],
    ['لا يظهر الكوع أو تظهر رسالة No auto-route solution', 'المسافة قصيرة أو لا توجد قطعة محمّلة. باعد بين النقطتين، ثم راجع `Edit Type` ← `Routing Preferences`.'],
    ['الدكت خط واحد فقط', 'Detail Level على Coarse. اجعله Fine.'],
    ['رُسم الدكت على الأرض', 'نسيت Middle Elevation. اختره وعدّل القيمة إلى 2500.'],
    ['لا تظهر علامة + حول الكوع', 'اختر الكوع وحده دون الدكت، وقرّب الشاشة.']
  ],
  task: { d: 'بدون الخطوات: ارسم دكت سحب من الحمام إلى الشافت.', c: ['حسبت الكمية: حمام 14 dm³/s = نحو 50 m³/h', 'اخترت Ø125 أو Ø100 وتحققت من السرعة', 'النظام Exhaust Air أو Return Air وليس Supply', 'لا يتقاطع مع دكت التغذية داخل الشافت', 'وضعت ملصقاً للمقاس، والشبكة كلها تتحدد بـ Tab'] },
  quiz: [
    ['غرفة نوم 15 م². كم تدفقها بقاعدة 0,7 dm³/s لكل م²؟', ['نحو 38 m³/h', 'نحو 10 m³/h', 'نحو 105 m³/h', 'نحو 54 m³/h'], '15 × 0,7 = 10,5 dm³/s، ثم × 3,6 = 37,8 m³/h.'],
    ['ماذا يعني Middle Elevation = 2500؟', ['محور الدكت على 2500 مم من المستوى المرجعي', 'أسفل الدكت على 2500 من الشارع', 'طول الدكت 2500', 'ارتفاع السقف 2500'], 'يقاس إلى المحور، ونسبة إلى Reference Level.'],
    ['رسمت دكتاً على 2500 ومستوى القطع 1200 وTop على 2300. لماذا لا يظهر؟', ['لأنه أعلى من نطاق المنظر', 'لأن قطره صغير', 'لأنه من نوع Tees', 'لأن الملف غير محفوظ'], 'الدكت خارج View Range.'],
    ['من أين نسحب الهواء في المنزل؟', ['المطبخ والحمام والمرحاض', 'غرف النوم', 'غرفة المعيشة فقط', 'الممر فقط'], 'التغذية للغرف النظيفة، والسحب من مصادر الرطوبة والروائح.'],
    ['زدت التدفق مرتين والقطر ثابت. ماذا يحدث للسرعة؟', ['تتضاعف', 'تبقى ثابتة', 'تنخفض للنصف', 'تزيد أربع مرات'], 'السرعة = التدفق ÷ المساحة. أما فقد الضغط فيزيد نحو أربع مرات.'],
    ['ما هو "verloop" في رسم الدكت؟', ['مخفّض بين مقاسين', 'كوع', 'مخرج هواء', 'عازل'], 'bocht = كوع، T-stuk = وصلة T، verloop = مخفّض.'],
    ['ما أسرع طريقة لتتأكد أن الشبكة موصولة كلها؟', ['أقف فوق دكت وأضغط Tab', 'أطبع المخطط', 'أعيد رسمها', 'أغيّر اللون'], 'إن توقف الاختيار عند قطعة فالوصلة بعدها مفتوحة.']
  ]
}
};

window.KEYS = [
  ['ZF', 'Zoom to fit', 'إظهار الرسم كله'], ['PP', 'Properties', 'لوحة الخصائص'], ['VV', 'Visibility/Graphics', 'التحكم بالظهور'], ['WT', 'Tile views', 'المناظر جنباً إلى جنب'], ['TW', 'Tab views', 'المناظر كتبويبات'],
  ['HH', 'Hide element', 'إخفاء مؤقت'], ['HI', 'Isolate element', 'عزل مؤقت'], ['HR', 'Reset hide/isolate', 'إلغاء الإخفاء'], ['UN', 'Project units', 'وحدات المشروع'], ['LL', 'Level', 'مستوى'], ['MS', 'Mechanical settings', 'الإعدادات الميكانيكية'],
  ['DT', 'Duct', 'دكت'], ['DF', 'Duct fitting', 'وصلة دكت'], ['AT', 'Air terminal', 'مخرج هواء'], ['ME', 'Mechanical equipment', 'معدة ميكانيكية'], ['PI', 'Pipe', 'أنبوب'], ['PF', 'Pipe fitting', 'وصلة أنبوب'], ['PX', 'Plumbing fixture', 'جهاز صحي'], ['SK', 'Sprinkler', 'رشاش حريق'],
  ['F9', 'System browser', 'متصفح الأنظمة'], ['MV', 'Move', 'نقل'], ['CO', 'Copy', 'نسخ'], ['RO', 'Rotate', 'تدوير'], ['AL', 'Align', 'محاذاة'], ['TR', 'Trim/Extend', 'قص أو تمديد'], ['SL', 'Split', 'تقسيم'], ['PN', 'Pin', 'تثبيت'], ['UP', 'Unpin', 'فك التثبيت'],
  ['TG', 'Tag by category', 'ملصق'], ['DI', 'Dimension', 'بُعد'], ['SI', 'Snap: intersection', 'التقاط التقاطع'], ['CS', 'Create similar', 'إنشاء مشابه']
];
window.TERMS = [
  ['duct', 'مجرى هواء', 'luchtkanaal'], ['round spiral duct', 'دكت حلزوني دائري', 'spirobuis'], ['elbow', 'كوع', 'bocht'], ['tee', 'وصلة T', 'T-stuk'], ['reducer / transition', 'مخفّض', 'verloop'], ['supply air', 'هواء التغذية', 'toevoerlucht'], ['extract air', 'هواء السحب', 'afvoerlucht'], ['air valve', 'مخرج هواء دائري', 'ventiel'], ['grille', 'شبكة هواء', 'rooster'], ['heat recovery unit', 'وحدة استرجاع الحرارة', 'WTW-unit (warmteterugwinning)'], ['air handling unit', 'وحدة مناولة الهواء', 'luchtbehandelingskast (LBK)'], ['silencer', 'كاتم صوت', 'geluiddemper'], ['fire damper', 'خانق حريق', 'brandklep'],
  ['pipe', 'أنبوب', 'leiding / buis'], ['heat pump', 'مضخة حرارية', 'warmtepomp'], ['underfloor heating', 'تدفئة أرضية', 'vloerverwarming'], ['manifold', 'موزّع', 'verdeler'], ['radiator', 'مشعّ حراري', 'radiator'], ['pump', 'مضخة', 'pomp'], ['valve', 'صمام', 'afsluiter'], ['non-return valve', 'صمام عدم رجوع', 'terugslagklep'], ['insulation', 'عزل', 'isolatie'], ['heat loss calculation', 'حساب فقد الحرارة', 'warmteverliesberekening'], ['cooling', 'تبريد', 'koeling'],
  ['cold water', 'مياه باردة', 'koud water'], ['hot tap water', 'مياه ساخنة', 'warm tapwater'], ['drainage', 'صرف صحي', 'riolering'], ['slope', 'ميل', 'afschot'], ['soil stack', 'عمود الصرف', 'standleiding'], ['vent pipe', 'أنبوب تهوية الصرف', 'ontspanningsleiding'], ['trap', 'سيفون', 'sifon'], ['rainwater', 'مياه الأمطار', 'hemelwater (HWA)'], ['toilet', 'مرحاض', 'toilet / closet'], ['wash basin', 'مغسلة', 'wastafel'],
  ['sprinkler', 'رشاش حريق', 'sprinkler'], ['fire hose reel', 'بكرة خرطوم الحريق', 'brandslanghaspel'], ['fire compartment', 'قطاع حريق', 'brandcompartiment'],
  ['shaft', 'شافت', 'schacht'], ['opening / penetration', 'فتحة في الجدار أو البلاطة', 'sparing'], ['suspended ceiling', 'سقف مستعار', 'verlaagd plafond'], ['ground floor', 'الطابق الأرضي', 'begane grond'], ['attic', 'العلّية', 'zolder'], ['level (height)', 'منسوب', 'peil'], ['section', 'مقطع', 'doorsnede'], ['floor plan', 'مسقط', 'plattegrond'], ['clash', 'تعارض', 'clash / raakvlak'], ['structural opening drawing', 'مخطط الفتحات', 'sparingstekening'], ['bill of materials', 'جدول المواد', 'materiaalstaat'], ['as-built revision', 'مخطط كما نُفّذ', 'revisietekening'], ['handover', 'تسليم', 'oplevering'], ['commissioning', 'ضبط وتشغيل', 'inregelen / inbedrijfstellen'], ['contractor', 'مقاول', 'aannemer'], ['installer', 'شركة التركيبات', 'installateur']
];
window.FILES = [
  ['RTW-A-00.dxf', 'Ground floor plan', 'مسقط الطابق الأرضي', 'Begane grond'], ['RTW-A-01.dxf', 'First floor plan, with practice points P1–P5', 'مسقط الطابق الأول مع نقاط التدريب', 'Eerste verdieping'],
  ['RTW-A-02.dxf', 'Attic plan', 'مسقط العلّية', 'Zolder'], ['RTW-A-model.ifc', '3D model for Link IFC', 'النموذج ثلاثي الأبعاد', '3D-model (IFC2x3)']
];
