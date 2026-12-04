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
