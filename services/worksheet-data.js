/* TeachGrant worksheet generator: question banks.
   Item format: [type, question, answer, distractors?]
   type: mcq | short | blank | tf   (answer for tf is "true" or "false")
   Everything here is written by hand and checked; no AI is used. */
window.WSDATA = window.WSDATA || { ar: { banks: {} }, en: { banks: {} } };
window.WSDATA.ar.banks.science = {
  a: {
    living: { name: 'الكائنات الحية', items: [
      ['mcq', 'ما الذي تحتاجه النباتات لتصنع غذاءها؟', 'ضوء الشمس والماء وثاني أكسيد الكربون', ['الظلام والماء', 'التراب وحده', 'الهواء الجاف وحده']],
      ['tf', 'النباتات تصنع غذاءها بنفسها في عملية البناء الضوئي.', 'true'],
      ['blank', 'تحتاج الكائنات الحية إلى الغذاء و___ والهواء لكي تعيش.', 'الماء'],
      ['short', 'اذكر خاصيتين تشتركان فيهما كل الكائنات الحية.', 'النمو والتنفس (ويقبل: الحركة، التكاثر، الحاجة إلى الغذاء)']
    ] },
    matter: { name: 'المادة وحالاتها', items: [
      ['mcq', 'ما حالة الماء عندما يتجمد في الثلاجة؟', 'صلبة', ['سائلة', 'غازية', 'لا حالة له']],
      ['tf', 'يتحول الماء إلى بخار عند تسخينه إلى 100 درجة مئوية عند سطح البحر.', 'true'],
      ['blank', 'المادة التي لها حجم ثابت وشكل ثابت تسمى الحالة ___.', 'الصلبة'],
      ['short', 'اذكر مثالًا على تحول المادة من الحالة السائلة إلى الحالة الغازية.', 'غليان الماء وتحوله إلى بخار']
    ] },
    earth: { name: 'الأرض والفضاء', items: [
      ['mcq', 'ما الذي يدور حول الأرض؟', 'القمر', ['الشمس', 'المريخ', 'النجم القطبي']],
      ['tf', 'الشمس نجم.', 'true'],
      ['blank', 'يحدث الليل والنهار بسبب ___ الأرض حول نفسها.', 'دوران'],
      ['short', 'ما سبب تعاقب الفصول الأربعة؟', 'دوران الأرض حول الشمس مع ميل محورها']
    ] }
  },
  b: {
    cells: { name: 'الخلايا والكائنات الحية', items: [
      ['mcq', 'ما وحدة بناء جسم الكائن الحي؟', 'الخلية', ['النسيج', 'العضو', 'الجهاز']],
      ['tf', 'تحتوي الخلية النباتية على جدار خلوي وبلاستيدات خضراء.', 'true'],
      ['blank', 'العملية التي تصنع فيها الخلية النباتية الغذاء بمساعدة الكلوروفيل هي ___.', 'البناء الضوئي'],
      ['short', 'اذكر وظيفة واحدة للميتوكوندريا في الخلية.', 'إنتاج الطاقة للخلية']
    ] },
    forces: { name: 'القوى والحركة', items: [
      ['mcq', 'ما القوة التي تجذب الأجسام نحو الأرض؟', 'الجاذبية', ['الاحتكاك', 'المغناطيسية', 'الدفع']],
      ['tf', 'الاحتكاك قوة تعمل على إبطاء الحركة بين سطحين متلامسين.', 'true'],
      ['blank', 'تقاس القوة بوحدة تسمى ___.', 'النيوتن'],
      ['short', 'اذكر مثالًا يقلل فيه الاحتكاك داخل الفصل.', 'استخدام عجلات الكرسي أو تزييت المفصلات']
    ] },
    mixtures: { name: 'المخاليط والمركبات', items: [
      ['mcq', 'أي مما يلي مخلوط وليس مركبًا؟', 'ماء وملح', ['الماء', 'ملح الطعام', 'ثاني أكسيد الكربون']],
      ['tf', 'يمكن فصل مكونات المخلوط بطرق فيزيائية مثل الترشيح.', 'true'],
      ['blank', 'عملية فصل الملح عن الماء بالتسخين تسمى ___.', 'التبخير'],
      ['short', 'كيف تفصل رملًا مختلطًا بالماء؟', 'بالترشيح ثم تجفيف الرمل']
    ] }
  },
  c: {
    energy: { name: 'الطاقة والكهرباء', items: [
      ['mcq', 'ما العلاقة بين الجهد والتيار والمقاومة؟', 'الجهد = التيار × المقاومة', ['التيار = الجهد × المقاومة', 'المقاومة = الجهد × التيار', 'الجهد = التيار ÷ المقاومة']],
      ['tf', 'في التوصيل على التوالي يقل التيار الكلي كلما زاد عدد المصابيح.', 'true'],
      ['blank', 'وحدة قياس المقاومة الكهربائية هي ___.', 'الأوم'],
      ['short', 'مصباح مقاومته 6 أوم ويمر به تيار 2 أمبير. ما الجهد؟', '12 فولت']
    ] },
    chem: { name: 'التفاعلات الكيميائية', items: [
      ['mcq', 'ما الذي يحدث في التفاعل الكيميائي؟', 'تتكون مواد جديدة', ['يتغير شكل المادة فقط', 'تختفي الكتلة', 'لا يتغير شيء']],
      ['tf', 'مجموع كتل المواد المتفاعلة يساوي مجموع كتل النواتج.', 'true'],
      ['blank', 'يتفاعل الحمض مع القاعدة وينتج ملحًا و___.', 'ماء'],
      ['short', 'ما رمز عنصر الصوديوم في الجدول الدوري؟', 'Na']
    ] },
    genetics: { name: 'الوراثة والخلية', items: [
      ['mcq', 'ما الجزيء الذي يحمل الصفات الوراثية؟', 'الحمض النووي DNA', ['البروتين', 'الدهون', 'الماء']],
      ['tf', 'عدد الكروموسومات في الخلية البشرية العادية 46 كروموسومًا.', 'true'],
      ['blank', 'تسمى الصفة التي تظهر عند وجود جين واحد منها صفة ___.', 'سائدة'],
      ['short', 'ما الفرق بين الجين السائد والجين المتنحي؟', 'السائد يظهر عند وجوده، والمتنحي يظهر فقط عند غياب السائد']
    ] }
  }
};
window.WSDATA.en.banks.science = {
  a: {
    living: { name: 'Living things', items: [
      ['mcq', 'What do plants need to make their own food?', 'Sunlight, water and carbon dioxide', ['Darkness and water', 'Soil only', 'Dry air only']],
      ['tf', 'Plants make their own food in a process called photosynthesis.', 'true'],
      ['blank', 'Living things need food, air and ___ to stay alive.', 'water'],
      ['short', 'Name two things all living things do.', 'Grow and breathe (also: move, reproduce, need food)']
    ] },
    matter: { name: 'Matter and its states', items: [
      ['mcq', 'What state is water in when it freezes?', 'Solid', ['Liquid', 'Gas', 'It has no state']],
      ['tf', 'Water turns into steam at 100 degrees Celsius at sea level.', 'true'],
      ['blank', 'A material with a fixed volume and a fixed shape is in the ___ state.', 'solid'],
      ['short', 'Give one example of a liquid changing into a gas.', 'Water boiling and turning into steam']
    ] },
    earth: { name: 'Earth and space', items: [
      ['mcq', 'What moves around the Earth?', 'The Moon', ['The Sun', 'Mars', 'The North Star']],
      ['tf', 'The Sun is a star.', 'true'],
      ['blank', 'Day and night happen because of the ___ of the Earth on its axis.', 'rotation'],
      ['short', 'Why do we have seasons?', 'Because the Earth orbits the Sun with its axis tilted']
    ] }
  },
  b: {
    cells: { name: 'Cells and organisms', items: [
      ['mcq', 'What is the basic unit of every living thing?', 'The cell', ['The tissue', 'The organ', 'The system']],
      ['tf', 'A plant cell has a cell wall and chloroplasts.', 'true'],
      ['blank', 'The green pigment that traps light in a plant cell is ___.', 'chlorophyll'],
      ['short', 'What is one job of the mitochondria in a cell?', 'Releasing energy for the cell']
    ] },
    forces: { name: 'Forces and motion', items: [
      ['mcq', 'Which force pulls objects towards the Earth?', 'Gravity', ['Friction', 'Magnetism', 'Push']],
      ['tf', 'Friction is a force that slows movement between two touching surfaces.', 'true'],
      ['blank', 'Force is measured in ___.', 'newtons'],
      ['short', 'Give one way to reduce friction in a classroom.', 'Use wheels on a chair or oil a hinge']
    ] },
    mixtures: { name: 'Mixtures and compounds', items: [
      ['mcq', 'Which of these is a mixture, not a compound?', 'Salt water', ['Water', 'Table salt', 'Carbon dioxide']],
      ['tf', 'The parts of a mixture can be separated by physical methods such as filtering.', 'true'],
      ['blank', 'Separating salt from water by heating is called ___.', 'evaporation'],
      ['short', 'How would you separate sand mixed with water?', 'Filter it, then dry the sand']
    ] }
  },
  c: {
    energy: { name: 'Energy and electricity', items: [
      ['mcq', 'What is the relationship between voltage, current and resistance?', 'Voltage = current x resistance', ['Current = voltage x resistance', 'Resistance = voltage x current', 'Voltage = current / resistance']],
      ['tf', 'In a series circuit, adding more lamps reduces the total current.', 'true'],
      ['blank', 'Resistance is measured in ___.', 'ohms'],
      ['short', 'A lamp has a resistance of 6 ohms and a current of 2 A. What is the voltage?', '12 volts']
    ] },
    chem: { name: 'Chemical reactions', items: [
      ['mcq', 'What happens in a chemical reaction?', 'New substances are formed', ['Only the shape changes', 'Mass disappears', 'Nothing changes']],
      ['tf', 'The total mass of the reactants equals the total mass of the products.', 'true'],
      ['blank', 'An acid reacting with a base produces a salt and ___.', 'water'],
      ['short', 'What is the chemical symbol for sodium?', 'Na']
    ] },
    genetics: { name: 'Genetics and cells', items: [
      ['mcq', 'Which molecule carries inherited characteristics?', 'DNA', ['Protein', 'Fat', 'Water']],
      ['tf', 'A normal human body cell has 46 chromosomes.', 'true'],
      ['blank', 'A characteristic that appears when only one copy of the gene is present is called ___.', 'dominant'],
      ['short', 'What is the difference between a dominant and a recessive gene?', 'A dominant gene shows whenever it is present; a recessive gene shows only when the dominant one is absent']
    ] }
  }
};
window.WSDATA.ar.banks.arabic = {
  a: {
    plural: { name: 'المفرد والجمع', items: [
      ['mcq', 'ما جمع كلمة (كتاب)؟', 'كُتُب', ['كتابان', 'كاتب', 'مكتبة']],
      ['blank', 'جمع كلمة (ولد) هو ___.', 'أولاد'],
      ['tf', 'كلمة (بيوت) جمع، ومفردها (بيت).', 'true'],
      ['short', 'اكتب جمع كلمة (مدرسة).', 'مدارس']
    ] },
    demo: { name: 'أسماء الإشارة', items: [
      ['mcq', 'أي اسم إشارة نستخدم مع المفرد المذكر القريب؟', 'هذا', ['هذه', 'هؤلاء', 'أولئك']],
      ['blank', '___ طالبة مجتهدة. (اسم إشارة للمفرد المؤنث)', 'هذه'],
      ['tf', 'نستخدم (هؤلاء) للإشارة إلى جمع. ', 'true'],
      ['short', 'أكمل باسم إشارة مناسب: ___ كتابي. (للمفرد المذكر)', 'هذا']
    ] },
    taa: { name: 'التاء المربوطة والمفتوحة', items: [
      ['mcq', 'كلمة (معلمة) تنتهي بـ:', 'تاء مربوطة', ['تاء مفتوحة', 'هاء', 'ألف']],
      ['blank', 'كلمة (بيت) تنتهي بتاء ___.', 'مفتوحة'],
      ['tf', 'كلمة (فاطمة) تنتهي بتاء مربوطة.', 'true'],
      ['short', 'اكتب كلمة تنتهي بتاء مفتوحة.', 'بيت (ويقبل: بنت، وقت، نبات)']
    ] }
  },
  b: {
    syn: { name: 'المترادفات والأضداد', items: [
      ['mcq', 'ما ضد كلمة (كبير)؟', 'صغير', ['ضخم', 'واسع', 'طويل']],
      ['blank', 'ضد كلمة (سعيد) هو ___.', 'حزين'],
      ['tf', 'كلمتا (جميل) و(بديع) مترادفتان.', 'true'],
      ['short', 'اكتب مرادف كلمة (سريع).', 'عجول (ويقبل: خفيف، مسرع)']
    ] },
    pos: { name: 'أجزاء الكلام', items: [
      ['mcq', 'ما نوع كلمة (يكتب)؟', 'فعل', ['اسم', 'حرف', 'صفة']],
      ['blank', 'كلمة (في) نوعها ___.', 'حرف'],
      ['tf', 'كلمة (مدرسة) اسم.', 'true'],
      ['short', 'حدّد نوع كلمة (قلم) في جملة: أخذتُ القلمَ.', 'اسم']
    ] },
    hamza: { name: 'همزة القطع والوصل', items: [
      ['mcq', 'كلمة (أكل) تبدأ بهمزة:', 'قطع', ['وصل', 'مد', 'لا همزة فيها']],
      ['blank', 'كلمة (استمع) تبدأ بهمزة ___.', 'وصل'],
      ['tf', 'كلمة (إبرة) تبدأ بهمزة قطع.', 'true'],
      ['short', 'اكتب كلمة تبدأ بهمزة وصل.', 'استمع (ويقبل: انطلق، اكتشف، اجتمع)']
    ] }
  },
  c: {
    grammar: { name: 'المبتدأ والخبر', items: [
      ['mcq', 'في جملة (الطالبُ مجتهدٌ) ما المبتدأ؟', 'الطالبُ', ['مجتهدٌ', 'الطالبُ مجتهدٌ', 'لا مبتدأ فيها']],
      ['blank', 'في جملة (المعلمةُ نشيطةٌ) الخبر هو ___.', 'نشيطةٌ'],
      ['tf', 'المبتدأ مرفوع دائمًا.', 'true'],
      ['short', 'أعرب كلمة (الكتابُ) في جملة: الكتابُ مفيدٌ.', 'مبتدأ مرفوع بالضمة']
    ] },
    dual: { name: 'المثنى والجمع', items: [
      ['mcq', 'ما مثنى كلمة (معلم)؟', 'معلمان', ['معلمون', 'معالم', 'معلمة']],
      ['blank', 'جمع كلمة (مهندس) جمع مذكر سالم هو ___.', 'مهندسون'],
      ['tf', 'المثنى يُرفع بالألف.', 'true'],
      ['short', 'ما جمع كلمة (طالب) جمع تكسير؟', 'طلاب (ويقبل: طلبة)']
    ] },
    style: { name: 'الأساليب: الاستفهام والأمر والنهي', items: [
      ['mcq', 'ما أسلوب جملة (أين ذهبتَ؟)؟', 'استفهام', ['أمر', 'نهي', 'تعجب']],
      ['blank', 'أسلوب جملة (لا تتأخر عن الدرس) هو ___.', 'نهي'],
      ['tf', 'جملة (اكتب واجبك) أسلوب أمر.', 'true'],
      ['short', 'حوّل الجملة (تفتح النافذة) إلى أسلوب أمر.', 'افتح النافذة']
    ] }
  }
};
window.WSDATA.en.banks.english = {
  a: {
    plurals: { name: 'Plurals', items: [
      ['mcq', 'What is the plural of (child)?', 'children', ['childs', 'childes', 'childrens']],
      ['blank', 'Write the plural: one box, two ___.', 'boxes'],
      ['tf', 'The plural of (baby) is babies.', 'true'],
      ['short', 'Write the plural of (foot).', 'feet']
    ] },
    articles: { name: 'A or an', items: [
      ['mcq', 'Choose the correct article: ___ apple.', 'an', ['a', 'the', 'no article']],
      ['blank', 'Choose the correct article: ___ book.', 'a'],
      ['tf', 'We use (an) before a vowel sound.', 'true'],
      ['short', 'Complete with a or an: ___ hour.', 'an']
    ] },
    opposites: { name: 'Opposites', items: [
      ['mcq', 'What is the opposite of (big)?', 'small', ['large', 'tall', 'wide']],
      ['blank', 'The opposite of (hot) is ___.', 'cold'],
      ['tf', '(Fast) and (slow) are opposites.', 'true'],
      ['short', 'Write the opposite of (happy).', 'sad']
    ] }
  },
  b: {
    past: { name: 'Past simple', items: [
      ['mcq', 'What is the past simple of (go)?', 'went', ['goed', 'gone', 'goes']],
      ['blank', 'Yesterday I ___ to school. (go)', 'went'],
      ['tf', 'The past simple of (teach) is (taught).', 'true'],
      ['short', 'Write the past simple of (buy).', 'bought']
    ] },
    compare: { name: 'Comparatives', items: [
      ['mcq', 'What is the comparative of (big)?', 'bigger', ['more big', 'biggest', 'big more']],
      ['blank', 'This book is ___ than that one. (interesting)', 'more interesting'],
      ['tf', 'The comparative of (good) is (better).', 'true'],
      ['short', 'Write the comparative of (easy).', 'easier']
    ] },
    preps: { name: 'Prepositions', items: [
      ['mcq', 'The class starts ___ 8 o\'clock.', 'at', ['in', 'on', 'by']],
      ['blank', 'The book is ___ the table. (on top of it)', 'on'],
      ['tf', 'We say (in 2026) and (on Monday).', 'true'],
      ['short', 'Complete: She was born ___ March.', 'in']
    ] }
  },
  c: {
    perfect: { name: 'Present perfect', items: [
      ['mcq', 'He ___ his homework. (finish)', 'has finished', ['have finished', 'finishing', 'finished has']],
      ['blank', 'They ___ in this school since 2019. (work)', 'have worked'],
      ['tf', 'We use the present perfect with (since) and (for).', 'true'],
      ['short', 'Complete: She ___ never ___ to London. (be)', 'has / been']
    ] },
    passive: { name: 'Passive voice', items: [
      ['mcq', 'Change to the passive: They built the school in 2010.', 'The school was built in 2010.', ['The school is built in 2010.', 'The school built in 2010.', 'The school has built in 2010.']],
      ['blank', 'Change to the passive: The teacher marks the tests. The tests ___ marked by the teacher.', 'are'],
      ['tf', 'In the passive we use (be + past participle).', 'true'],
      ['short', 'Make it passive: Someone stole my bag.', 'My bag was stolen.']
    ] },
    wordforms: { name: 'Word forms', items: [
      ['mcq', 'What is the noun form of (decide)?', 'decision', ['decisive', 'decided', 'deciding']],
      ['blank', 'She is a very good ___. (teach)', 'teacher'],
      ['tf', 'The adjective form of (care) is (careful).', 'true'],
      ['short', 'Write the noun form of (improve).', 'improvement']
    ] }
  }
};

/* ---- Islamic studies / social studies / computer: written by hand, checked, no AI ---- */
window.WSDATA.ar.banks.islamic = {
  a: {
    pillars: { name: 'أركان الإسلام', items: [
      ['mcq', 'كم عدد أركان الإسلام؟', 'خمسة', ['أربعة', 'ستة', 'سبعة']],
      ['mcq', 'ما الركن الأول من أركان الإسلام؟', 'شهادة أن لا إله إلا الله وأن محمدًا رسول الله', ['إقام الصلاة', 'إيتاء الزكاة', 'صوم رمضان']],
      ['tf', 'صوم رمضان من أركان الإسلام.', 'true'],
      ['blank', 'يؤدي المسلم الحج إلى بيت الله الحرام في مدينة ___.', 'مكة المكرمة'],
      ['short', 'اذكر ركنين من أركان الإسلام.', 'الصلاة والزكاة (ويقبل: الشهادة، الصوم، الحج)']
    ] },
    tahara: { name: 'الطهارة والوضوء', items: [
      ['mcq', 'بماذا يبدأ المسلم الوضوء؟', 'غسل الكفين', ['غسل الوجه', 'مسح الرأس', 'غسل القدمين']],
      ['mcq', 'ما الذي ينقض الوضوء؟', 'النوم العميق', ['غسل اليدين', 'المضمضة', 'مسح الرأس']],
      ['tf', 'الماء الطاهر يجوز استخدامه في الوضوء.', 'true'],
      ['blank', 'يبدأ الوضوء بغسل ___.', 'الكفين'],
      ['short', 'اذكر خطوتين من خطوات الوضوء.', 'المضمضة والاستنشاق (ويقبل: غسل الوجه، مسح الرأس، غسل القدمين)']
    ] },
    quran: { name: 'القرآن الكريم', items: [
      ['mcq', 'كم عدد سور القرآن الكريم؟', '114', ['100', '99', '120']],
      ['mcq', 'ما أول سورة في المصحف؟', 'الفاتحة', ['البقرة', 'الناس', 'الإخلاص']],
      ['tf', 'القرآن الكريم كلام الله المنزل على نبيه محمد ﷺ.', 'true'],
      ['blank', 'أطول سورة في القرآن الكريم هي سورة ___.', 'البقرة'],
      ['short', 'اذكر اسم سورة واحدة من قصار السور.', 'الإخلاص (ويقبل: الفلق، الناس، الكوثر)']
    ] }
  },
  b: {
    salah: { name: 'الصلاة', items: [
      ['mcq', 'كم عدد الصلوات المفروضة في اليوم والليلة؟', 'خمس', ['ثلاث', 'أربع', 'ست']],
      ['mcq', 'ما الصلاة التي تُصلى قبل طلوع الفجر؟', 'الفجر', ['الظهر', 'العصر', 'المغرب']],
      ['tf', 'صلاة المغرب ثلاث ركعات.', 'true'],
      ['blank', 'عدد ركعات صلاة الظهر ___ ركعات.', 'أربع'],
      ['short', 'اذكر ركنين من أركان الصلاة.', 'الركوع والسجود (ويقبل: القيام، قراءة الفاتحة)']
    ] },
    seerah: { name: 'السيرة النبوية', items: [
      ['mcq', 'في أي مدينة وُلد النبي محمد ﷺ؟', 'مكة المكرمة', ['المدينة المنورة', 'الطائف', 'بيت المقدس']],
      ['mcq', 'ما اسم الغار الذي نزل فيه الوحي أول مرة؟', 'غار حراء', ['غار ثور', 'غار الكهف', 'غار عرفة']],
      ['tf', 'هاجر النبي ﷺ من مكة إلى المدينة المنورة.', 'true'],
      ['blank', 'نزل القرآن الكريم على النبي محمد ﷺ بواسطة الملك ___.', 'جبريل'],
      ['short', 'اذكر اسم زوجة النبي ﷺ الأولى.', 'خديجة بنت خويلد']
    ] },
    akhlaq: { name: 'الأخلاق الإسلامية', items: [
      ['mcq', 'ما الصفة التي تعني قول الحق دائمًا؟', 'الصدق', ['الكذب', 'الغش', 'الحسد']],
      ['mcq', 'ماذا نفعل إذا أخطأنا في حق صديق؟', 'نعتذر إليه', ['نتجاهله', 'نكذب عليه', 'نهجره']],
      ['tf', 'الأمانة من الأخلاق التي حث عليها الإسلام.', 'true'],
      ['blank', 'من الأخلاق الحسنة أن نصدق في ___ مع الناس.', 'الحديث'],
      ['short', 'اذكر خلقين حث عليهما الإسلام.', 'الصدق والأمانة (ويقبل: الرحمة، الحياء، الكرم)']
    ] }
  },
  c: {
    fiqh: { name: 'أحكام الصيام والزكاة', items: [
      ['mcq', 'في أي شهر يصوم المسلمون؟', 'رمضان', ['شعبان', 'ذو الحجة', 'محرم']],
      ['mcq', 'ما مقدار زكاة الفطر عن الفرد؟', 'صاع من طعام أهل البلد', ['مُدّ واحد', 'صاعان', 'عشرة أصوع']],
      ['tf', 'الزكاة تجب على من ملك النصاب وحال عليه الحول.', 'true'],
      ['blank', 'يبدأ الصيام من طلوع الفجر وينتهي عند ___.', 'غروب الشمس'],
      ['short', 'اذكر حكمتين من حكم الصيام.', 'تحقيق التقوى والإحساس بالفقراء']
    ] },
    aqeedah: { name: 'العقيدة والتوحيد', items: [
      ['mcq', 'ما معنى توحيد الألوهية؟', 'إفراد الله بالعبادة', ['إفراد الله بالخلق', 'إفراد الله بالرزق', 'إفراد الله بالمُلك']],
      ['mcq', 'كم عدد أركان الإيمان؟', 'ستة', ['خمسة', 'سبعة', 'أربعة']],
      ['tf', 'الإيمان بالملائكة من أركان الإيمان.', 'true'],
      ['blank', 'أول ما يجب على المسلم معرفة ___ وعبادته وحده.', 'الله'],
      ['short', 'اذكر اسمين من أسماء الله الحسنى.', 'الرحمن الرحيم (ويقبل: السميع، البصير، العليم)']
    ] },
    qsciences: { name: 'علوم القرآن والتفسير', items: [
      ['mcq', 'ما اسم السور التي نزلت قبل الهجرة؟', 'السور المكية', ['السور المدنية', 'السور القصار', 'السور الطوال']],
      ['mcq', 'ما معنى التفسير؟', 'بيان معاني القرآن الكريم', ['حفظ القرآن', 'ترتيل القرآن', 'نسخ المصاحف']],
      ['tf', 'عدد أجزاء القرآن الكريم ثلاثون جزءًا.', 'true'],
      ['blank', 'نزل القرآن الكريم باللغة ___.', 'العربية'],
      ['short', 'اذكر اسمين من علماء التفسير.', 'الطبري وابن كثير']
    ] }
  }
};

window.WSDATA.en.banks.islamic = {
  a: {
    pillars: { name: 'The five pillars', items: [
      ['mcq', 'How many pillars does Islam have?', 'Five', ['Four', 'Six', 'Seven']],
      ['mcq', 'What is the first pillar of Islam?', 'The declaration that there is no god but Allah and Muhammad is His messenger', ['Prayer', 'Charity', 'Fasting Ramadan']],
      ['tf', 'Fasting in Ramadan is one of the pillars of Islam.', 'true'],
      ['blank', 'Muslims make the pilgrimage to the Sacred House in the city of ___.', 'Makkah'],
      ['short', 'Name two of the pillars of Islam.', 'Prayer and charity (also accepted: the declaration, fasting, pilgrimage)']
    ] },
    tahara: { name: 'Purity and ablution', items: [
      ['mcq', 'How does a Muslim begin the ablution (wudu)?', 'By washing the hands', ['By washing the face', 'By wiping the head', 'By washing the feet']],
      ['mcq', 'Which of these breaks the ablution?', 'Deep sleep', ['Washing the hands', 'Rinsing the mouth', 'Wiping the head']],
      ['tf', 'Clean water may be used for ablution.', 'true'],
      ['blank', 'Ablution begins by washing the ___.', 'hands'],
      ['short', 'Name two steps of the ablution.', 'Rinsing the mouth and sniffing water into the nose (also accepted: washing the face, wiping the head, washing the feet)']
    ] },
    quran: { name: 'The Quran', items: [
      ['mcq', 'How many chapters (surahs) are in the Quran?', '114', ['100', '99', '120']],
      ['mcq', 'Which surah comes first in the Quran?', 'Al-Fatihah', ['Al-Baqarah', 'An-Nas', 'Al-Ikhlas']],
      ['tf', 'The Quran is the word of Allah revealed to His prophet Muhammad.', 'true'],
      ['blank', 'The longest surah in the Quran is ___.', 'Al-Baqarah'],
      ['short', 'Name one of the short surahs of the Quran.', 'Al-Ikhlas (also accepted: Al-Falaq, An-Nas, Al-Kawthar)']
    ] }
  },
  b: {
    salah: { name: 'Prayer', items: [
      ['mcq', 'How many obligatory prayers are there each day?', 'Five', ['Three', 'Four', 'Six']],
      ['mcq', 'Which prayer is offered before sunrise?', 'Fajr', ['Dhuhr', 'Asr', 'Maghrib']],
      ['tf', 'Maghrib prayer has three units (rakahs).', 'true'],
      ['blank', 'Dhuhr prayer has ___ units.', 'four'],
      ['short', 'Name two essential parts of the prayer.', 'Bowing and prostration (also accepted: standing, reciting Al-Fatihah)']
    ] },
    seerah: { name: 'The life of the Prophet', items: [
      ['mcq', 'In which city was the Prophet Muhammad born?', 'Makkah', ['Madinah', 'Taif', 'Jerusalem']],
      ['mcq', 'In which cave did the first revelation come?', 'The cave of Hira', ['The cave of Thawr', 'The cave of Kahf', 'The cave of Arafah']],
      ['tf', 'The Prophet migrated from Makkah to Madinah.', 'true'],
      ['blank', 'The Quran was revealed to the Prophet through the angel ___.', 'Jibril (Gabriel)'],
      ['short', 'Name the first wife of the Prophet Muhammad.', 'Khadijah bint Khuwaylid']
    ] },
    akhlaq: { name: 'Islamic manners', items: [
      ['mcq', 'Which quality means always telling the truth?', 'Honesty', ['Lying', 'Cheating', 'Envy']],
      ['mcq', 'What should we do when we wrong a friend?', 'Apologise to them', ['Ignore them', 'Lie to them', 'Stop speaking to them']],
      ['tf', 'Trustworthiness is a quality Islam encourages.', 'true'],
      ['blank', 'Good manners include being truthful in our ___.', 'speech'],
      ['short', 'Name two good manners Islam encourages.', 'Honesty and trustworthiness (also accepted: mercy, modesty, generosity)']
    ] }
  },
  c: {
    fiqh: { name: 'Fasting and charity rules', items: [
      ['mcq', 'In which month do Muslims fast?', 'Ramadan', ['Shaban', 'Dhul-Hijjah', 'Muharram']],
      ['mcq', 'How much is the charity of breaking the fast (zakat al-fitr) per person?', 'A sa of the local staple food', ['One mudd', 'Two sa', 'Ten sa']],
      ['tf', 'Zakat is due from whoever owns the minimum amount for a full lunar year.', 'true'],
      ['blank', 'Fasting begins at dawn and ends at ___.', 'sunset'],
      ['short', 'Give two benefits of fasting.', 'Self-discipline and feeling for those in need']
    ] },
    aqeedah: { name: 'Belief and oneness of God', items: [
      ['mcq', 'What does the oneness of worship mean?', 'Worshipping Allah alone', ['Believing Allah alone creates', 'Believing Allah alone provides', 'Believing Allah alone owns']],
      ['mcq', 'How many articles of faith are there?', 'Six', ['Five', 'Seven', 'Four']],
      ['tf', 'Belief in the angels is one of the articles of faith.', 'true'],
      ['blank', 'The first duty of a Muslim is to know ___ and worship Him alone.', 'Allah'],
      ['short', 'Name two of the names of Allah.', 'Ar-Rahman and Ar-Rahim (also accepted: As-Sami, Al-Basir, Al-Alim)']
    ] },
    qsciences: { name: 'Quranic sciences', items: [
      ['mcq', 'What are the surahs revealed before the migration called?', 'Makki surahs', ['Madani surahs', 'Short surahs', 'Long surahs']],
      ['mcq', 'What does tafsir mean?', 'Explaining the meanings of the Quran', ['Memorising the Quran', 'Reciting the Quran', 'Copying the Quran']],
      ['tf', 'The Quran is divided into thirty parts (juz).', 'true'],
      ['blank', 'The Quran was revealed in the ___ language.', 'Arabic'],
      ['short', 'Name two well-known scholars of tafsir.', 'At-Tabari and Ibn Kathir']
    ] }
  }
};

window.WSDATA.ar.banks.social = {
  a: {
    egyptmap: { name: 'مصر: الموقع والحدود', items: [
      ['mcq', 'ما البحر الذي يقع شمال مصر؟', 'البحر المتوسط', ['البحر الأحمر', 'البحر الأسود', 'بحر قزوين']],
      ['mcq', 'ما البحر الذي يقع شرق مصر؟', 'البحر الأحمر', ['البحر المتوسط', 'البحر الأسود', 'بحر قزوين']],
      ['tf', 'يجري نهر النيل في مصر من الجنوب إلى الشمال.', 'true'],
      ['blank', 'تقع مصر في قارة ___.', 'أفريقيا'],
      ['short', 'اذكر اسم دولتين تجاوران مصر.', 'ليبيا والسودان (ويقبل: فلسطين)']
    ] },
    community: { name: 'الأسرة والمجتمع', items: [
      ['mcq', 'ما أول جماعة يعيش فيها الإنسان؟', 'الأسرة', ['المدرسة', 'الحي', 'المدينة']],
      ['mcq', 'ماذا نفعل عند زيارة مريض؟', 'نطمئن عليه ونقدم له المساعدة', ['نرفع أصواتنا', 'نتجاهله', 'نطيل الزيارة']],
      ['tf', 'التعاون بين أفراد المجتمع يجعل الحياة أسهل.', 'true'],
      ['blank', 'من واجبات المواطن احترام ___ والقوانين.', 'النظام'],
      ['short', 'اذكر عملين يساعد بهما الجار جيرانه.', 'مساندة المحتاج وإهداء الطعام']
    ] },
    maps: { name: 'الجهات والخرائط', items: [
      ['mcq', 'من أي جهة تشرق الشمس؟', 'الشرق', ['الغرب', 'الشمال', 'الجنوب']],
      ['mcq', 'ما الأداة التي نحدد بها الجهات؟', 'البوصلة', ['المسطرة', 'الميزان', 'الترمومتر']],
      ['tf', 'الخريطة رسم مصغر لسطح الأرض.', 'true'],
      ['blank', 'تشرق الشمس من جهة ___ وتغرب من جهة الغرب.', 'الشرق'],
      ['short', 'اذكر فائدتين للخريطة.', 'معرفة الأماكن وتقدير المسافات']
    ] }
  },
  b: {
    nile: { name: 'نهر النيل والزراعة', items: [
      ['mcq', 'من أي جهة يدخل نهر النيل إلى مصر؟', 'من الجنوب', ['من الشمال', 'من الشرق', 'من الغرب']],
      ['mcq', 'ما أهم محصول زراعي في مصر يعتمد على مياه النيل؟', 'القطن', ['الشاي', 'البن', 'الكاكاو']],
      ['tf', 'السد العالي يساعد على تنظيم مياه النيل وتوليد الكهرباء.', 'true'],
      ['blank', 'يصب نهر النيل في البحر ___.', 'المتوسط'],
      ['short', 'اذكر فائدتين لنهر النيل لمصر.', 'الزراعة ومياه الشرب (ويقبل: النقل، توليد الكهرباء)']
    ] },
    ancient: { name: 'مصر القديمة', items: [
      ['mcq', 'من بنى الأهرامات في مصر القديمة؟', 'المصريون القدماء', ['الرومان', 'العثمانيون', 'الفينيقيون']],
      ['mcq', 'ما الهرم الأشهر في الجيزة؟', 'هرم خوفو', ['هرم سقارة', 'هرم ميدوم', 'هرم دهشور']],
      ['tf', 'الكتابة الهيروغليفية هي كتابة المصريين القدماء.', 'true'],
      ['blank', 'ساعد حجر رشيد العلماء على قراءة الكتابة ___.', 'الهيروغليفية'],
      ['short', 'اذكر إنجازين من إنجازات المصريين القدماء.', 'بناء الأهرامات والكتابة الهيروغليفية']
    ] },
    climate: { name: 'المناخ والموارد', items: [
      ['mcq', 'ما نوع المناخ في معظم أنحاء مصر؟', 'حار جاف صحراوي', ['بارد رطب', 'استوائي ممطر', 'قطبي']],
      ['mcq', 'ما المورد الطبيعي المستخدم في صناعة الأسمنت؟', 'الحجر الجيري', ['القطن', 'القمح', 'الأسماك']],
      ['tf', 'يتركز سكان مصر حول نهر النيل وواديه.', 'true'],
      ['blank', 'يعيش معظم سكان مصر حول نهر ___.', 'النيل'],
      ['short', 'اذكر موردين طبيعيين في مصر.', 'الغاز الطبيعي والفوسفات (ويقبل: الحديد، الحجر الجيري)']
    ] }
  },
  c: {
    arabworld: { name: 'الوطن العربي', items: [
      ['mcq', 'كم عدد الدول الأعضاء في جامعة الدول العربية؟', '22', ['18', '25', '30']],
      ['mcq', 'ما أطول نهر في الوطن العربي؟', 'النيل', ['الفرات', 'دجلة', 'الأردن']],
      ['tf', 'العربية هي اللغة الرسمية في معظم دول الوطن العربي.', 'true'],
      ['blank', 'مقر جامعة الدول العربية في مدينة ___.', 'القاهرة'],
      ['short', 'اذكر دولتين عربيتين تقعان في قارة آسيا.', 'السعودية والعراق (ويقبل: سوريا، الأردن، اليمن)']
    ] },
    modern: { name: 'مصر الحديثة', items: [
      ['mcq', 'في أي عام قامت ثورة 23 يوليو؟', '1952', ['1919', '1973', '2011']],
      ['mcq', 'في أي عام تم تأميم قناة السويس؟', '1956', ['1922', '1948', '1973']],
      ['tf', 'افتُتحت قناة السويس للملاحة عام 1869.', 'true'],
      ['blank', 'تربط قناة السويس بين البحر المتوسط والبحر ___.', 'الأحمر'],
      ['short', 'اذكر حدثين مهمين من تاريخ مصر الحديث.', 'ثورة 1919 وتأميم قناة السويس عام 1956']
    ] },
    citizenship: { name: 'المواطنة والاقتصاد', items: [
      ['mcq', 'ما معنى المواطنة؟', 'الانتماء للوطن مع الحقوق والواجبات', ['السفر إلى الخارج', 'العمل فقط', 'دفع الضرائب فقط']],
      ['mcq', 'ما أهم مصدر للعملة الصعبة في مصر إلى جانب قناة السويس؟', 'السياحة وتحويلات المصريين بالخارج', ['الشاي', 'الأخشاب', 'الفحم']],
      ['tf', 'التعليم حق وواجب لكل مواطن.', 'true'],
      ['blank', 'من أهم موارد مصر من العملة الصعبة قناة ___.', 'السويس'],
      ['short', 'اذكر واجبين من واجبات المواطن.', 'احترام القانون والحفاظ على الممتلكات العامة']
    ] }
  }
};

window.WSDATA.en.banks.social = {
  a: {
    egyptmap: { name: 'Egypt: location and borders', items: [
      ['mcq', 'Which sea lies north of Egypt?', 'The Mediterranean Sea', ['The Red Sea', 'The Black Sea', 'The Caspian Sea']],
      ['mcq', 'Which sea lies east of Egypt?', 'The Red Sea', ['The Mediterranean Sea', 'The Black Sea', 'The Caspian Sea']],
      ['tf', 'The Nile flows through Egypt from south to north.', 'true'],
      ['blank', 'Egypt is in the continent of ___.', 'Africa'],
      ['short', 'Name two countries that border Egypt.', 'Libya and Sudan (also accepted: Palestine)']
    ] },
    community: { name: 'Family and community', items: [
      ['mcq', 'What is the first group a person lives in?', 'The family', ['The school', 'The neighbourhood', 'The city']],
      ['mcq', 'What do we do when we visit someone who is ill?', 'Check on them and offer help', ['Raise our voices', 'Ignore them', 'Stay a very long time']],
      ['tf', 'Cooperation between people makes life easier.', 'true'],
      ['blank', 'A citizen should respect ___ and the law.', 'order'],
      ['short', 'Give two ways a neighbour can help their neighbours.', 'Helping someone in need and sharing food']
    ] },
    maps: { name: 'Directions and maps', items: [
      ['mcq', 'From which direction does the sun rise?', 'The east', ['The west', 'The north', 'The south']],
      ['mcq', 'Which tool shows direction?', 'A compass', ['A ruler', 'A scale', 'A thermometer']],
      ['tf', 'A map is a small drawing of part of the Earth.', 'true'],
      ['blank', 'The sun rises in the ___ and sets in the west.', 'east'],
      ['short', 'Give two uses of a map.', 'Finding places and judging distances']
    ] }
  },
  b: {
    nile: { name: 'The Nile and farming', items: [
      ['mcq', 'From which direction does the Nile enter Egypt?', 'From the south', ['From the north', 'From the east', 'From the west']],
      ['mcq', 'Which crop is a major Egyptian crop that depends on the Nile?', 'Cotton', ['Tea', 'Coffee', 'Cocoa']],
      ['tf', 'The High Dam helps control Nile water and generate electricity.', 'true'],
      ['blank', 'The Nile flows into the ___ Sea.', 'Mediterranean'],
      ['short', 'Give two benefits of the Nile for Egypt.', 'Farming and drinking water (also accepted: transport, electricity)']
    ] },
    ancient: { name: 'Ancient Egypt', items: [
      ['mcq', 'Who built the pyramids in ancient Egypt?', 'The ancient Egyptians', ['The Romans', 'The Ottomans', 'The Phoenicians']],
      ['mcq', 'Which is the most famous pyramid at Giza?', "Khufu's pyramid", ['The pyramid of Saqqara', 'The pyramid of Meidum', 'The pyramid of Dahshur']],
      ['tf', 'Hieroglyphics was the writing of the ancient Egyptians.', 'true'],
      ['blank', 'The Rosetta Stone helped scholars read ___ writing.', 'hieroglyphic'],
      ['short', 'Name two achievements of the ancient Egyptians.', 'Building the pyramids and hieroglyphic writing']
    ] },
    climate: { name: 'Climate and resources', items: [
      ['mcq', 'What is the climate of most of Egypt?', 'Hot, dry desert', ['Cold and wet', 'Tropical and rainy', 'Polar']],
      ['mcq', 'Which natural resource is used to make cement?', 'Limestone', ['Cotton', 'Wheat', 'Fish']],
      ['tf', 'Most of Egypt\'s people live around the Nile and its valley.', 'true'],
      ['blank', 'Most Egyptians live around the river ___.', 'Nile'],
      ['short', 'Name two natural resources of Egypt.', 'Natural gas and phosphate (also accepted: iron, limestone)']
    ] }
  },
  c: {
    arabworld: { name: 'The Arab world', items: [
      ['mcq', 'How many member states does the Arab League have?', '22', ['18', '25', '30']],
      ['mcq', 'Which is the longest river in the Arab world?', 'The Nile', ['The Euphrates', 'The Tigris', 'The Jordan']],
      ['tf', 'Arabic is the official language in most Arab countries.', 'true'],
      ['blank', 'The Arab League is based in the city of ___.', 'Cairo'],
      ['short', 'Name two Arab countries in Asia.', 'Saudi Arabia and Iraq (also accepted: Syria, Jordan, Yemen)']
    ] },
    modern: { name: 'Modern Egypt', items: [
      ['mcq', 'In which year did the 23 July revolution take place?', '1952', ['1919', '1973', '2011']],
      ['mcq', 'In which year was the Suez Canal nationalised?', '1956', ['1922', '1948', '1973']],
      ['tf', 'The Suez Canal opened for shipping in 1869.', 'true'],
      ['blank', 'The Suez Canal links the Mediterranean Sea and the ___ Sea.', 'Red'],
      ['short', 'Name two important events in modern Egyptian history.', 'The 1919 revolution and the nationalisation of the Suez Canal in 1956']
    ] },
    citizenship: { name: 'Citizenship and economy', items: [
      ['mcq', 'What does citizenship mean?', 'Belonging to a country with its rights and duties', ['Travelling abroad', 'Working only', 'Paying taxes only']],
      ['mcq', 'Besides the Suez Canal, what is a major source of foreign currency for Egypt?', 'Tourism and money sent home by Egyptians abroad', ['Tea', 'Timber', 'Coal']],
      ['tf', 'Education is a right and a duty for every citizen.', 'true'],
      ['blank', 'One of Egypt\'s main sources of foreign currency is the ___ Canal.', 'Suez'],
      ['short', 'Name two duties of a citizen.', 'Respecting the law and protecting public property']
    ] }
  }
};

window.WSDATA.ar.banks.computer = {
  a: {
    parts: { name: 'مكونات الحاسب', items: [
      ['mcq', 'أي جزء يُعد عقل الحاسب؟', 'المعالج', ['الشاشة', 'الفأرة', 'الطابعة']],
      ['mcq', 'ما الجهاز الذي نستخدمه لإدخال النصوص؟', 'لوحة المفاتيح', ['السماعة', 'الشاشة', 'الطابعة']],
      ['tf', 'ذاكرة الوصول العشوائي RAM تحفظ البيانات بشكل دائم بعد إيقاف الحاسب.', 'false'],
      ['blank', 'نرى نتائج العمل على ___.', 'الشاشة'],
      ['short', 'اذكر مكونين من مكونات الحاسب.', 'الشاشة ولوحة المفاتيح (ويقبل: المعالج، الفأرة، الطابعة)']
    ] },
    files: { name: 'الملفات والمجلدات', items: [
      ['mcq', 'ما الذي نستخدمه لتنظيم الملفات؟', 'المجلدات', ['الطابعة', 'السماعات', 'الماسح الضوئي']],
      ['mcq', 'أي مما يلي امتداد ملف صورة؟', '.jpg', ['.docx', '.xlsx', '.mp3']],
      ['tf', 'يمكن تغيير اسم الملف في الحاسب.', 'true'],
      ['blank', 'لحفظ نص نستخدم برنامج معالج ___.', 'النصوص'],
      ['short', 'اذكر خطوتين لإنشاء مجلد جديد.', 'نضغط بزر الفأرة الأيمن في المكان الفارغ ثم نختار جديد ثم مجلد']
    ] },
    safety: { name: 'السلامة على الإنترنت', items: [
      ['mcq', 'ماذا نفعل إذا طلب شخص غريب معلوماتك الشخصية عبر الإنترنت؟', 'لا نعطيها ونخبر شخصًا كبيرًا', ['نرسلها كلها', 'نشاركه كلمة المرور', 'نتحدث معه وحدنا']],
      ['mcq', 'أي كلمة مرور أقوى؟', 'كلمة طويلة فيها حروف وأرقام ورموز', ['اسمك الأول', '123456', 'تاريخ ميلادك']],
      ['tf', 'من الآمن مشاركة كلمة المرور مع الأصدقاء.', 'false'],
      ['blank', 'لا تشارك كلمة ___ مع أي شخص.', 'المرور'],
      ['short', 'اذكر سلوكين آمنين عند استخدام الإنترنت.', 'عدم مشاركة المعلومات الشخصية وإخبار الأهل عند أي خطر']
    ] }
  },
  b: {
    software: { name: 'البرمجيات وأنظمة التشغيل', items: [
      ['mcq', 'ما نظام التشغيل؟', 'برنامج يدير موارد الحاسب', ['قطعة داخل الحاسب', 'ملف نصي', 'نوع من الطابعات']],
      ['mcq', 'أي مما يلي برنامج تطبيقي؟', 'برنامج معالجة النصوص', ['المعالج', 'الذاكرة', 'الشاشة']],
      ['tf', 'نظام التشغيل ويندوز من البرمجيات.', 'true'],
      ['blank', 'البرامج التي نستخدمها لمهام مثل الكتابة والحساب تسمى البرامج ___.', 'التطبيقية'],
      ['short', 'اذكر وظيفتين لنظام التشغيل.', 'إدارة الملفات وتشغيل البرامج']
    ] },
    internet: { name: 'الإنترنت والبحث', items: [
      ['mcq', 'ما متصفح الإنترنت؟', 'برنامج لفتح صفحات الإنترنت', ['جهاز حاسب', 'كابل شبكة', 'طابعة']],
      ['mcq', 'ما الذي يساعدنا على إيجاد معلومة على الإنترنت؟', 'محركات البحث', ['الحاسبة', 'المفكرة', 'الرسام']],
      ['tf', 'كل المعلومات على الإنترنت صحيحة ودقيقة.', 'false'],
      ['blank', 'لفتح موقع إلكتروني نكتب عنوانه في شريط ___.', 'العناوين'],
      ['short', 'اذكر خطوتين للتحقق من صحة خبر على الإنترنت.', 'مقارنته بمصادر موثوقة والرجوع إلى المصدر الأصلي']
    ] },
    spreadsheets: { name: 'الجداول الحسابية', items: [
      ['mcq', 'ما البرنامج المستخدم للحسابات والجداول؟', 'الجداول الحسابية', ['الرسام', 'مشغل الفيديو', 'المتصفح']],
      ['mcq', 'ماذا نكتب أولًا في الخلية لإجراء عملية حسابية؟', 'علامة =', ['علامة #', 'حرف a', 'علامة !']],
      ['tf', 'يمكن استخدام الجداول الحسابية لرسم المخططات البيانية.', 'true'],
      ['blank', 'الدالة التي تجمع مجموعة من الأرقام هي ___.', 'SUM'],
      ['short', 'اذكر فائدتين للجداول الحسابية.', 'تنظيم البيانات وإجراء الحسابات بسرعة']
    ] }
  },
  c: {
    algorithms: { name: 'الخوارزميات والبرمجة', items: [
      ['mcq', 'ما الخوارزمية؟', 'خطوات مرتبة لحل مشكلة', ['جهاز حاسب', 'ملف نصي', 'شبكة إنترنت']],
      ['mcq', 'ما الأمر الذي يكرر خطوات عدة مرات؟', 'التكرار', ['الحفظ', 'الطباعة', 'النسخ']],
      ['tf', 'المخطط الانسيابي يمثل خطوات الخوارزمية باستخدام أشكال.', 'true'],
      ['blank', 'في البرمجة يُستخدم المتغير لتخزين ___.', 'القيم'],
      ['short', 'اكتب خطوتين لترتيب ثلاثة أرقام تصاعديًا.', 'نقارن الرقم الأول بالثاني ونبدلهما عند الحاجة ثم نقارن بالثالث']
    ] },
    networks: { name: 'الشبكات والأمن', items: [
      ['mcq', 'ما الشبكة المحلية؟', 'شبكة تربط أجهزة في مكان واحد', ['شبكة تغطي العالم', 'جهاز واحد', 'نوع من الطابعات']],
      ['mcq', 'ما التشفير؟', 'تحويل البيانات إلى صيغة لا تُقرأ إلا بمفتاح', ['حذف البيانات', 'نسخ البيانات', 'طباعة البيانات']],
      ['tf', 'جدار الحماية يحمي الجهاز من بعض الهجمات.', 'true'],
      ['blank', 'الشبكة التي تغطي مساحة واسعة بين المدن تسمى شبكة ___.', 'واسعة'],
      ['short', 'اذكر إجراءين لحماية حسابك.', 'استخدام كلمة مرور قوية وتشغيل التحقق بخطوتين']
    ] },
    data: { name: 'البيانات وقواعد البيانات', items: [
      ['mcq', 'ما قاعدة البيانات؟', 'مجموعة بيانات منظمة يمكن البحث فيها', ['صورة', 'ملف صوتي', 'برنامج رسم']],
      ['mcq', 'ما المفتاح الأساسي في الجدول؟', 'حقل يميز كل سجل تمييزًا فريدًا', ['أي حقل', 'أول صف', 'اسم الجدول']],
      ['tf', 'يمكن تصفية البيانات في قاعدة البيانات باستخدام الاستعلامات.', 'true'],
      ['blank', 'في قاعدة البيانات يمثل الصف الواحد ___.', 'سجلًا'],
      ['short', 'اذكر فائدتين لقواعد البيانات.', 'سرعة البحث وتقليل تكرار البيانات']
    ] }
  }
};

window.WSDATA.en.banks.computer = {
  a: {
    parts: { name: 'Computer parts', items: [
      ['mcq', 'Which part is the brain of the computer?', 'The processor', ['The screen', 'The mouse', 'The printer']],
      ['mcq', 'Which device do we use to type text?', 'The keyboard', ['The speaker', 'The screen', 'The printer']],
      ['tf', 'RAM keeps data permanently after the computer is switched off.', 'false'],
      ['blank', 'We see the results of our work on the ___.', 'screen'],
      ['short', 'Name two parts of a computer.', 'The screen and the keyboard (also accepted: processor, mouse, printer)']
    ] },
    files: { name: 'Files and folders', items: [
      ['mcq', 'What do we use to organise files?', 'Folders', ['A printer', 'Speakers', 'A scanner']],
      ['mcq', 'Which of these is an image file extension?', '.jpg', ['.docx', '.xlsx', '.mp3']],
      ['tf', 'A file name can be changed on a computer.', 'true'],
      ['blank', 'To write text we use a word ___ program.', 'processor'],
      ['short', 'Describe two steps to create a new folder.', 'Right-click on an empty space, then choose New and Folder']
    ] },
    safety: { name: 'Online safety', items: [
      ['mcq', 'What do we do if a stranger online asks for personal information?', 'Do not share it and tell a trusted adult', ['Send everything', 'Share the password', 'Chat with them alone']],
      ['mcq', 'Which password is strongest?', 'A long password with letters, numbers and symbols', ['Your first name', '123456', 'Your birthday']],
      ['tf', 'It is safe to share your password with friends.', 'false'],
      ['blank', 'Never share your ___ with anyone.', 'password'],
      ['short', 'Give two safe habits when using the internet.', 'Not sharing personal information and telling an adult about anything worrying']
    ] }
  },
  b: {
    software: { name: 'Software and operating systems', items: [
      ['mcq', 'What is an operating system?', 'Software that manages the computer\'s resources', ['A part inside the computer', 'A text file', 'A kind of printer']],
      ['mcq', 'Which of these is application software?', 'A word processor', ['The processor', 'The memory', 'The screen']],
      ['tf', 'Windows is software.', 'true'],
      ['blank', 'Programs we use for tasks such as writing and calculating are called ___ software.', 'application'],
      ['short', 'Give two jobs of an operating system.', 'Managing files and running programs']
    ] },
    internet: { name: 'The internet and searching', items: [
      ['mcq', 'What is a web browser?', 'A program for opening web pages', ['A computer', 'A network cable', 'A printer']],
      ['mcq', 'What helps us find information online?', 'Search engines', ['A calculator', 'A notepad', 'A paint program']],
      ['tf', 'Everything on the internet is true and accurate.', 'false'],
      ['blank', 'To open a website we type its address in the ___ bar.', 'address'],
      ['short', 'Give two steps to check whether news online is true.', 'Compare it with trusted sources and find the original source']
    ] },
    spreadsheets: { name: 'Spreadsheets', items: [
      ['mcq', 'Which program is used for tables and calculations?', 'A spreadsheet program', ['A paint program', 'A video player', 'A browser']],
      ['mcq', 'What do we type first in a cell to make a calculation?', 'The equals sign =', ['The hash sign #', 'The letter a', 'The exclamation mark !']],
      ['tf', 'Spreadsheets can be used to draw charts.', 'true'],
      ['blank', 'The function that adds a range of numbers is ___.', 'SUM'],
      ['short', 'Give two uses of spreadsheets.', 'Organising data and doing calculations quickly']
    ] }
  },
  c: {
    algorithms: { name: 'Algorithms and programming', items: [
      ['mcq', 'What is an algorithm?', 'Ordered steps that solve a problem', ['A computer', 'A text file', 'A network']],
      ['mcq', 'Which instruction repeats steps many times?', 'A loop', ['Save', 'Print', 'Copy']],
      ['tf', 'A flowchart shows the steps of an algorithm with shapes.', 'true'],
      ['blank', 'In programming, a variable is used to store ___.', 'values'],
      ['short', 'Give two steps of an algorithm that sorts three numbers from smallest to largest.', 'Compare the first number with the second and swap them if needed, then compare with the third']
    ] },
    networks: { name: 'Networks and security', items: [
      ['mcq', 'What is a local area network?', 'A network that connects devices in one place', ['A network covering the whole world', 'A single device', 'A kind of printer']],
      ['mcq', 'What is encryption?', 'Turning data into a form that can only be read with a key', ['Deleting data', 'Copying data', 'Printing data']],
      ['tf', 'A firewall protects a computer from some attacks.', 'true'],
      ['blank', 'A network that covers a wide area between cities is called a ___ area network.', 'wide'],
      ['short', 'Give two steps to protect your account.', 'Use a strong password and turn on two-step verification']
    ] },
    data: { name: 'Data and databases', items: [
      ['mcq', 'What is a database?', 'Organised data that can be searched', ['A picture', 'A sound file', 'A drawing program']],
      ['mcq', 'What is a primary key in a table?', 'A field that uniquely identifies each record', ['Any field', 'The first row', 'The table name']],
      ['tf', 'Database data can be filtered using queries.', 'true'],
      ['blank', 'In a database, one row represents one ___.', 'record'],
      ['short', 'Give two benefits of databases.', 'Fast searching and less duplicated data']
    ] }
  }
};
