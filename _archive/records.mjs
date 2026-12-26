import { familyRecords } from "./families.mjs";
import { baroudiRecords } from "./baroudi-families.mjs";
import { taghlebiRecords } from "./taghlebi-families.mjs";
import { judicialRecords } from "./judicial-witnesses.mjs";
import { marjRecords } from "./marj-families.mjs";
import { ghoutaFamilyRecords } from "./ghouta-families.mjs";
import { harastaMisrabaRecords } from "./harasta-misraba-families.mjs";
import { registerRecords } from "./family-registers.mjs";
import { householdRecords } from "./douma-households.mjs";
import { rayyisWaqfRecords } from "./douma-rayyis-waqf.mjs";
import { falaqansiRecords } from "./douma-falaqansi.mjs";
import { shamaaRecords } from "./douma-shamaa.mjs";
import { doumaFamilyProfileRecords } from "./douma-family-profiles.mjs";
import { qashouRecords } from "./qashou-families.mjs";
import { teachingHouseholdRecords } from "./douma-teaching-households.mjs";
import { hajjaAndFamilyNameRecords } from "./douma-hajja-and-family-names.mjs";
import { schoolRollRecords } from "./school-rolls.mjs";

export const records = [
  {
    id: "douma-great-mosque", type: "institution", title: "جامع دوما الكبير",
    aliases: ["الجامع الكبير", "جامع دوما", "جامع بلد دوما", "شهاب الدين محمود بن بوري"],
    summary: "يعود خبر النقش إلى العصر البوري بحسب القراءة المنقولة. توثّق المصادر المنشورة دوره التعليمي وإعادة افتتاحه بعد الترميم عام ٢٠٢٦.",
    era: "islamic", topics: ["institutions", "city", "heritage"], places: ["douma"], evidence: "شواهد منقولة ومعاصرة",
    relations: [
      { label: "خبر نقش الجامع وسؤال الوقف", path: "articles/great-mosque-evidence.html", source: "zakariya-reading", locator: "فقرة الجامع ونقشه المؤرخ سنة ٥٣١ هـ" },
      { label: "إعادة افتتاح الجامع بعد الترميم", path: "timeline.html#mosque-reopening-2026", source: "douma-mosque-2026", locator: "٢١ شباط ٢٠٢٦، خبر الافتتاح" },
    ],
  },
  {
    id: "saif-al-dawleh-school", type: "institution", title: "مدرسة سيف الدولة",
    aliases: ["سيف الدولة", "Saif Al Dawleh", "التعليم المسرّع"],
    summary: "تسمّي اليونيسف المدرسة في تعليق صورة مؤرخة بعام ٢٠٢٠ من دوما.",
    era: "contemporary", topics: ["institutions", "memory"], places: ["douma"], evidence: "توثيق مؤسسي",
    relations: [{ label: "صورة المدرسة وسياق التعليم في دوما", path: "articles/schools-douma.html", source: "unicef-school", locator: "تعليق صورة ٢٠٢٠ وفقرة برنامج Curriculum B" }],
  },
  {
    id: "douma-boys-school", type: "institution", title: "مدرسة دوما للبنين",
    aliases: ["مدرسة البنين", "مدارس دوما", "إعادة تأهيل المدرسة"],
    summary: "مدرسة ترد في خبر إعادة افتتاحها بعد التأهيل والترميم عام ٢٠٢٥. يحتاج تأسيسها إلى مصدر مستقل.",
    era: "contemporary", topics: ["institutions", "city", "memory"], places: ["douma"], evidence: "تغطية ميدانية",
    relations: [{ label: "حدث إعادة الافتتاح", path: "timeline.html#school-reopening-2025", source: "boys-school", locator: "فقرة خبر الافتتاح بعد التأهيل" }],
  },
  {
    id: "douma-culture-palace", type: "institution", title: "قصر الثقافة في دوما",
    aliases: ["القصر الثقافي", "أسبوع التراث المادي", "ندوة التراث"],
    summary: "احتضن ندوة عن الحرف والملابس وأسماء العائلات ضمن فعاليات أسبوع التراث المادي.",
    era: "contemporary", topics: ["institutions", "heritage"], places: ["douma"], evidence: "تغطية ميدانية",
    relations: [{ label: "الندوة ومداخلات أصحاب المهن", path: "articles/douma-heritage.html", source: "heritage-week", locator: "فقرة افتتاح الندوة في قصر الثقافة" }],
  },
  {
    id: "abd-allah-al-dumi", type: "person", title: "عبد الله بن هلال الدومي",
    aliases: ["عبد الله بن هلال بن الفرات", "أبو عبد الله الربعي", "أبو محمد الربعي", "الدومي", "بيروت", "Beirut"],
    summary: "راوٍ وزاهد تذكر المصادر إقامته في بيروت. يورده ياقوت في مادة دُومة الغوطة، وتفسّر حاشية ابن عساكر النسبة بدومة الجندل.",
    era: "islamic", topics: ["names", "families", "institutions"], places: ["douma", "beirut"], evidence: "معاينة نصّ منقول",
    relations: [
      { label: "ذكره عند ياقوت في مادة دُومة الغوطة", path: "map.html?place=douma", source: "yaqut", locator: "مادة دُومة، ترجمة عبد الله بن هلال بن الفرات" },
      { label: "بيت هلال بن الفرات في صيغة الاسم", path: "records.html#hilal-household", source: "yaqut", locator: "تسلسل الاسم كما ضبطه معجم البلدان" },
      { label: "الإقامة في بيروت واختلاف النسبة", path: "articles/dumi-beirut.html", source: "ibn-asakir-dumi", locator: "ترجمة ٣٦٢٠، صدر المتن وحاشية النسبة" },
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
    summary: "يسمّي النص هلالًا أبًا والفرات جدًّا لعبد الله. يدرج ياقوت الترجمة في مادة دُومة الغوطة وتفسّر حاشية ابن عساكر النسبة بدومة الجندل، فتبقى الصلة الجغرافية للأسرة محل خلاف.",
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
    aliases: ["آل بدران", "ابن بدران", "أحمد بن مصطفى", "مصطفى بدران", "عبد الرحيم"],
    summary: "تسرد النبذة المطبوعة أسلاف عبد القادر في عمود النسب من أبيه: أحمد، مصطفى، عبد الرحيم، محمد، عبد الرحيم. وتذكر مولده في دوما. يلزم شاهد خاص لتأريخ إقامة كل سلف وربط فروع أخرى بالأسرة.",
    era: "ottoman", topics: ["families"], places: ["douma", "damascus"], connection: "direct", evidence: "قرابة مصرّح بها في ترجمة",
    relations: [
      { label: "سلسلة الأسلاف في نبذة المؤلف", path: "articles/douma-families.html#passage-2", source: "badran-madkhal", locator: "الصورة الخامسة، أول فقرة" },
      { label: "الأب والجد في دراسة مجمع اللغة العربية", path: "records.html#badran", source: "bada", locator: "ص ٥٣، حاشية ٥٩" },
      { label: "انتساب المؤلف إلى بني سعد في مقدمته", path: "articles/douma-families.html#passage-10", source: "badran-self-identification", locator: "ج ١ ص ٣، فقرة «أما بعد»" },
      { label: "عضويته في شعبة معارف قضاء دوما", path: "articles/douma-family-registers.html#passage-3", source: "salname-douma-offices-1317", locator: "ص ١٨٠، شعبة المعارف" },
      { label: "وروده في العدد ٢٨ من سالنامة الولاية", path: "articles/douma-family-registers.html#passage-46", source: "salname-douma-offices-1313", locator: "ص ١٣٩، شعبة المعارف" },
      { label: "وروده بين مصدّقي كشف ابتدائية التل", path: "articles/douma-qada-schools-1895.html#passage-7", source: "al-tall-exam-1895", locator: "أسماء المصدّقين بحسب القراءة المنشورة، ٢٦ تموز ١٨٩٥" },
      { label: "الصيغة الأطول للنسب في تحقيق العجمي", path: "articles/douma-family-profiles.html#passage-2", source: "badran-mukhtasarat-biography", locator: "ص ١٧، اسمه ونسبه" },
      { label: "إقامة الأسرة في دوما في معجم سركيس", path: "articles/douma-family-profiles.html#passage-3", source: "badran-sarkis-family", locator: "مادة عبد القادر بدران" },
      { label: "تاريخا وفاة أبيه وجدّه كما وردا في مقدمة الديوان", path: "articles/douma-family-profiles.html#passage-13", source: "badran-diwan-family", locator: "فقرة ولادته ونشأته" },
      { label: "تعريف بدران بأبيه ولقب أسلافه", path: "articles/douma-family-profiles.html#passage-14", source: "badran-tahdhib-preface", locator: "ج ١، ص ٣، أول المقدمة" },
    ],
  },
  {
    id: "said-al-as", type: "person", title: "سعيد العاص",
    aliases: ["سعيد العاص", "الثورة السورية الكبرى"],
    summary: "ترد صلته بدوما في ترجمته، ضمن انتقاله بين الغوطة ودمشق في فترة الثورة السورية الكبرى.",
    era: "mandate", topics: ["government", "memory"], places: ["douma", "damascus"], evidence: "عن مرجع",
    relations: [{ label: "ورود دوما والغوطة في مساره", path: "articles/revolt-and-ghouta.html", source: "alas", locator: "فقرة الثورة السورية الكبرى" }],
  },
  ...familyRecords,
  ...baroudiRecords,
  ...taghlebiRecords,
  ...judicialRecords,
  ...marjRecords,
  ...ghoutaFamilyRecords,
  ...harastaMisrabaRecords,
  ...registerRecords,
  ...householdRecords,
  ...rayyisWaqfRecords,
  ...falaqansiRecords,
  ...shamaaRecords,
  ...doumaFamilyProfileRecords,
  ...qashouRecords,
  ...teachingHouseholdRecords,
  ...hajjaAndFamilyNameRecords,
  ...schoolRollRecords,
];

export const articlePlaces = {
  "douma-hajja-and-family-names": ["douma"],
  "douma-teaching-households": ["douma", "damascus", "misraba"],
  "douma-family-profiles": ["douma", "damascus"],
  "douma-qashou-family": ["douma"],
  "douma-rayyis-waqf": ["douma", "damascus"],
  "douma-falaqansi": ["douma", "misraba", "damascus"],
  "douma-shamaa": ["douma", "damascus"],
  "douma-gilani-midhat-households": ["douma", "damascus", "adra"],
  "abid-douma-court-records": ["douma", "damascus", "harasta", "arbin"],
  "harasta-misraba-families": ["harasta", "misraba", "damascus", "douma"],
  "ghouta-family-histories": ["douma", "damascus", "harasta", "misraba", "adra"],
  "ghouta-waqf-jerusalem": ["damascus"],
  "douma-families": ["douma", "damascus", "adra", "tall-kurdi"],
  "douma-baroudi-families": ["douma", "damascus"],
  "douma-taghlebi-families": ["douma", "damascus"],
  "douma-mardawi-commerce": ["douma", "damascus"],
  "douma-tura-court": ["douma", "harasta", "damascus", "arbin", "misraba"],
  "douma-marj-families": ["adra", "tall-kurdi", "rayhan"],
  "douma-family-registers": ["douma", "damascus", "harasta", "tall-kurdi", "rayhan"],
  "hamouriya-households-1925": ["hamouriya", "douma", "rayhan"],
  "maalouf-dama-ghouta-batroun": ["douma", "damascus"],
  "douma-dar-alqasr-court": ["douma", "damascus"],
  "douma-tahrir-1535": ["douma"],
  "douma-tawwabin-waqf": ["douma", "damascus"],
  "douma-qada-schools-1895": ["douma", "harasta", "arbin", "al-tall"],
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
  "archaeological-questions": ["douma"],
  "damascus-heritage": ["douma", "damascus"],
  "ottoman-douma-1900": ["douma", "damascus", "harasta", "misraba", "adra", "tall-kurdi"],
  "dumi-beirut": ["douma", "beirut"],
  "mamluk-reading": ["douma", "harasta"],
  "administrative-scales": ["douma", "damascus"],
  "railway-press": ["douma", "damascus", "harasta", "arbin"],
  "population-units": ["douma", "harasta"],
  "urban-diagnosis": ["douma", "adra", "tall-kurdi"],
  aghbani: ["douma", "damascus"],
  "douma-heritage": ["douma"],
  "schools-douma": ["douma"],
  "displacement-ghouta": ["douma", "qalaat-madiq", "jarabulus"],
  "douma-2018-investigations": ["douma"],
  "ghouta-agriculture": ["douma", "misraba", "adra"],
  "great-mosque-evidence": ["douma", "damascus"],
  "ottoman-school-1912": ["douma"],
  "historic-town-plan": ["douma"],
};
