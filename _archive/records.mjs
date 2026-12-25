export const records = [
  {
    id: "abd-allah-al-dumi", type: "person", title: "عبد الله بن هلال الدومي",
    aliases: ["عبد الله بن هلال بن الفرات", "أبو عبد الله الربعي", "الدومي"],
    summary: "راوٍ وزاهد منسوب إلى دومة الغوطة، تُورد ترجمته إقامته في بيروت.",
    era: "islamic", topics: ["names", "families", "institutions"], places: ["douma"], evidence: "معاينة نصّ منقول",
    relations: [
      { label: "النسبة إلى دومة الغوطة", path: "map.html?place=douma", source: "yaqut", locator: "مادة دُومة، ترجمة عبد الله بن هلال بن الفرات" },
      { label: "بيت هلال بن الفرات في صيغة الاسم", path: "records.html#hilal-household", source: "yaqut", locator: "تسلسل الاسم كما ضبطه معجم البلدان" },
    ],
  },
  {
    id: "shuja-al-dumi", type: "person", title: "شجاع بن بكر الدومي",
    aliases: ["شجاع بن بكر بن محمد", "أبو محمد التميمي", "الدومي"],
    summary: "يرد في معجم البلدان ضمن من نُسبوا إلى دُومة، مع الإشارة إلى روايته عن أبي هشام الكوفي.",
    era: "islamic", topics: ["names", "families", "institutions"], places: ["douma"], evidence: "معاينة نصّ منقول",
    relations: [{ label: "ذِكره ضمن المنسوبين إلى دومة", path: "articles/name.html", source: "yaqut", locator: "مادة دُومة، آخر الفقرة الخاصة برواة الحديث" }],
  },
  {
    id: "hilal-household", type: "family", title: "بيت هلال بن الفرات",
    aliases: ["هلال بن الفرات", "الفرات", "أسرة عبد الله الدومي"],
    summary: "تسلسل أسري في اسم عبد الله المنسوب إلى دومة. يقتصر السجل على الأب والجد الواردين في النص.",
    era: "islamic", topics: ["families"], places: ["douma"], evidence: "معاينة نصّ منقول",
    relations: [{ label: "عبد الله بن هلال بن الفرات", path: "records.html#abd-allah-al-dumi", source: "yaqut", locator: "مادة دُومة، ضبط الاسم" }],
  },
  {
    id: "badran", type: "person", title: "عبد القادر بدران",
    aliases: ["عبد القادر بن أحمد بن مصطفى بدران", "عبد القادر الدومي", "ابن بدران", "منادمة الأطلال"],
    summary: "فقيه وباحث في آثار دمشق. تذكر ترجمته مولده في دوما وحياته في دمشق، وتشير إلى كتابه منادمة الأطلال.",
    era: "ottoman", topics: ["institutions", "families", "heritage"], places: ["douma", "damascus"], evidence: "عن مرجع",
    relations: [
      { label: "مولده في دوما", path: "map.html?place=douma", source: "bada", locator: "ص ٥٣، حاشية ٥٩" },
      { label: "حياته وأبحاثه في دمشق", path: "map.html?place=damascus", source: "bada", locator: "ص ٥٣، متن الدراسة وحاشية ٥٩" },
      { label: "دروسه في جامع دوما الكبير", path: "articles/badran-learning.html", source: "badran-study", locator: "ص ٦٨، فقرة ولادته ونشأته" },
      { label: "أسرته المباشرة كما وردت في الترجمة", path: "records.html#badran-household", source: "bada", locator: "ص ٥٣، صيغة الاسم في الحاشية ٥٩" },
    ],
  },
  {
    id: "badran-household", type: "family", title: "أسرة عبد القادر بدران",
    aliases: ["آل بدران", "أحمد بن مصطفى", "مصطفى بدران"],
    summary: "يورد مدخل الترجمة الأب أحمد والجد مصطفى في ضبط اسم عبد القادر بدران. تُفحص أي فروع أخرى عند ظهور سند.",
    era: "ottoman", topics: ["families"], places: ["douma", "damascus"], evidence: "عن مرجع",
    relations: [{ label: "عبد القادر بدران بن أحمد بن مصطفى", path: "records.html#badran", source: "bada", locator: "ص ٥٣، حاشية ٥٩" }],
  },
  {
    id: "said-al-as", type: "person", title: "سعيد العاص",
    aliases: ["سعيد العاص", "الثورة السورية الكبرى"],
    summary: "ترد صلته بدوما في ترجمته، ضمن انتقاله بين الغوطة ودمشق في فترة الثورة السورية الكبرى.",
    era: "mandate", topics: ["government", "memory"], places: ["douma", "damascus"], evidence: "عن مرجع",
    relations: [{ label: "ورود دوما والغوطة في مساره", path: "articles/revolt-and-ghouta.html", source: "alas", locator: "فقرة الثورة السورية الكبرى" }],
  },
];

export const articlePlaces = {
  douma: ["douma", "damascus", "harasta"],
  name: ["douma"],
  orchards: ["douma", "damascus", "misraba", "adra"],
  transport: ["douma", "damascus"],
  "land-records": ["douma", "damascus"],
  population: ["douma"],
  work: ["douma"],
  institutions: ["douma"],
  change: ["douma"],
  "place-in-chronicles": ["douma", "harasta", "damascus"],
  "revolt-and-ghouta": ["douma", "damascus"],
  "badran-learning": ["douma", "damascus"],
};
