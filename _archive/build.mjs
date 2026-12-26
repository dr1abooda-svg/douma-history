import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { topics, eras, sources, articles, inquiries } from "./catalog.mjs";
import { connectionLabels } from "./expansion.mjs";
import { places, events } from "./places.mjs";
import { articlePlaces, records } from "./records.mjs";
import { comparisons, witnesses } from "./witnesses.mjs";
import { memories, memoryPairs } from "./memory.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const site = "https://dr1abooda-svg.github.io/douma-history/";
const release = "٨٩";
const reviewDate = "2026-12-25";
const sourcePage = "sources.html";
const studyPage = "research.html";
const manifest = new Map();

const escape = value => String(value).replace(/[&<>"']/g, character =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
const articlePath = article => `articles/${article.id}.html`;
const sourceLink = (id, base = "") => `${base}${sourcePage}#${id}`;
const count = value => new Intl.NumberFormat("ar").format(value);
const jsonText = data => JSON.stringify(data).replaceAll("<", "\\u003c");
const link = (href, label, attributes = "") =>
  `<a href="${escape(href)}"${attributes}>${escape(label)}</a>`;
const connectionOptions = Object.entries(connectionLabels).map(([id, label]) =>
  `<option value="${id}">${escape(label)}</option>`).join("");

const nav = [
  ["", "الرئيسية"],
  ["archive.html", "الموسوعة"],
  ["search.html", "البحث"],
  ["map.html", "الخريطة"],
  ["timeline.html", "الخط الزمني"],
  ["documents.html", "الوثائق"],
  ["memory.html", "الذاكرة"],
  [sourcePage, "المصادر"],
  [studyPage, "قيد التحقيق"],
];

function layout(path, title, description, body, current = path) {
  const base = path.includes("/") ? "../" : "./";
  const canonical = path === "index.html" ? site : site + path;
  const menu = nav.map(([href, label]) =>
    link(href ? base + href : base, label, current === (href || "index.html") ? ' aria-current="page"' : "")).join("");
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(description)}">
  <meta name="google-site-verification" content="D7kgadDrrdnB3zpKI3mFbXgS_pk0qoxIMCq4gVQQ17U">
  <link rel="canonical" href="${canonical}">
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="${base}assets/archive.css">
  <title>${escape(title === "أرشيف دوما" ? title : `${title} | أرشيف دوما`)}</title>
  <script defer src="${base}metrics.js" data-ga-id="G-LLCG2NZ8CH" data-cloudflare-token="0b0995cf94fd4c479b79a5e76665ea95"></script>
</head>
<body>
  <a href="#main" class="skip">انتقل إلى المحتوى</a>
  <header class="site-header">
    <div class="wrap header-inner">${link(base, "أرشيف دوما", ' class="wordmark"')}
      <nav aria-label="التنقل الرئيسي">${menu}</nav>
    </div>
  </header>
  <main id="main">${body}</main>
  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div><strong>أرشيف دوما</strong><p>تاريخ المدينة وصلاتها بالغوطة ودمشق.</p></div>
      <div class="footer-links">${link(base + "about.html", "عن الأرشيف ومنهجه")} ${link(base + "releases.html", "الإصدارات")}</div>
      <div class="privacy" id="analytics-privacy" hidden>
        <p id="cloudflare-notice" hidden>يستخدم الموقع Cloudflare Web Analytics لإحصاءات الزيارات المجمّعة.</p>
        <details id="analytics-settings" hidden>
          <summary>خيارات التحليلات</summary>
          <p>بعد موافقتك، يستخدم الموقع Google Analytics لقياس مشاهدات الصفحات. يمكنك تغيير اختيارك في أي وقت.</p>
          <div class="actions">
            <button type="button" id="allow-analytics">السماح بالقياس</button>
            <button type="button" id="deny-analytics">عدم السماح</button>
          </div>
          <p id="analytics-status" role="status"></p>
        </details>
      </div>
    </div>
  </footer>
</body>
</html>
`;
}

function save(path, title, description, body, current) {
  manifest.set(path, layout(path, title, description, body, current).replace(/^[ \t]+$/gm, ""));
}

function articleCard(article) {
  return `<article class="entry">
    <span class="overline">${escape(eras[article.era])} · ${escape(connectionLabels[article.connection ?? "direct"])}</span>
    <h3>${link(articlePath(article), article.title)}</h3>
    <p>${escape(article.summary)}</p>
    <span class="entry-meta">${escape(article.topics.map(topic => topics[topic]).join("، "))}</span>
  </article>`;
}

function cover(title, subtitle) {
  return `<header class="page-title wrap"><h1>${escape(title)}</h1><p>${escape(subtitle)}</p></header>`;
}

save("index.html", "أرشيف دوما", "موسوعة عربية لتاريخ دوما والغوطة ودمشق، مع شواهد ومصادر قابلة للرجوع إليها.", `
  <section class="hero">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <p class="kicker">دوما، ريف دمشق</p>
        <h1>أرشيف دوما</h1>
        <p>تاريخ المدينة وبساتينها وأهلها، وصلاتها بالغوطة ودمشق. اقرأ المقالات وتتبع ما تسنده الوثائق وما بقي قيد التحقيق.</p>
        <form action="archive.html" class="search" role="search">
          <label class="sr-only" for="home-query">ابحث في الأرشيف</label>
          <input name="q" id="home-query" type="search" placeholder="ابحث عن مكان أو موضوع أو مصدر">
          <button type="submit">بحث</button>
        </form>
          <div class="hero-links">${link("records.html#families", "فهرس العائلات والأسماء")} ${link("search.html", "البحث المتقدّم")} ${link(sourcePage, "افتح دليل المصادر")}</div>
      </div>
      <figure class="hero-image">
        <img src="assets/damascus-aerial.jpg" alt="صورة جوية أرشيفية لمدينة دمشق والأراضي الزراعية المحيطة بها" width="1024" height="757" fetchpriority="high">
        <figcaption>${link(sourceLink("aerial"), "دمشق من الجو، نحو ١٩٠٠–١٩٢٠. مجموعة ماتسون، مكتبة الكونغرس")}</figcaption>
      </figure>
    </div>
  </section>
  <section class="wrap section">
    <div class="section-heading"><h2>اقرأ في تاريخ دوما</h2>${link("archive.html", "جميع المقالات")}</div>
    <div class="entries">${["douma", "orchards", "transport"].map(id => articleCard(articles.find(article => article.id === id))).join("")}</div>
  </section>
  <section class="band">
    <div class="wrap section">
      <div class="section-heading"><h2>الموضوعات</h2></div>
      <ul class="topic-links">${Object.entries(topics).map(([id, label]) =>
        `<li>${link("archive.html?topic=" + id, label)}</li>`).join("")}</ul>
    </div>
  </section>
  <section class="wrap section callout">
    <div><h2>قيد التحقيق</h2><p>أسئلة عن أقدم ذكر لدوما وأوقافها وترامها. لكل سؤال شاهد متاح أو مسار يوضح ما يلزم للبت فيه.</p></div>
    ${link(studyPage, "استعرض الأسئلة")}
  </section>
  <section class="band"><div class="wrap section callout">
    <div><h2>من المكان إلى الزمن</h2><p>تتبّع مواضع الشواهد في الغوطة، أو ابدأ من الفترة التي تهمك.</p></div>
    <div class="tags">${link("map.html", "استكشف الخريطة")}${link("timeline.html", "استكشف الخط الزمني")}${link("memory.html", "تصفّح الذاكرة")}</div>
  </div></section>
`);

const archiveData = articles.map(article => ({
  id: article.id,
  era: article.era,
  topics: article.topics,
  connection: article.connection ?? "direct",
  text: [
    article.title, article.summary, ...article.aliases, eras[article.era],
    ...article.topics.map(topic => topics[topic]),
    ...article.paragraphs.flatMap(([body, source]) => [body, sources[source].title]),
  ].join(" "),
}));
save("archive.html", "الموسوعة", "تصفّح تاريخ دوما بحسب الحقبة والموضوع وصلته بالمدينة.",
  cover("الموسوعة", "تاريخ دوما وأهلها وصلاتها بالغوطة ودمشق وما وراءهما.") + `
  <section class="wrap section top-tight">
    <p class="result-count">${link("search.html", "ابحث أيضًا في الأشخاص والعائلات والأماكن والشواهد")}</p>
    <form class="filters" id="archive-filters" role="search" hidden>
      <label>ابحث في المقالات<input name="q" type="search" autocomplete="off" placeholder="مثلًا بساتين دوما"></label>
      <label>الموضوع<select name="topic"><option value="">كل الموضوعات</option>${Object.entries(topics).map(([id, label]) => `<option value="${id}">${label}</option>`).join("")}</select></label>
      <label>الحقبة<select name="era"><option value="">كل الحقب</option>${Object.entries(eras).map(([id, label]) => `<option value="${id}">${label}</option>`).join("")}</select></label>
      <label>الصلة بدوما<select name="connection"><option value="">جميع درجات الصلة</option>${connectionOptions}</select></label>
      <button type="submit">بحث</button><button type="reset" class="plain">مسح المرشّحات</button>
    </form>
    <p id="result-count" class="result-count" aria-live="polite">${count(articles.length)} مقالات</p>
    <p id="empty-results" hidden>لم تظهر نتائج. جرّب كلمة أقصر أو أزل أحد المرشّحات. ${link(studyPage, "راجع الأسئلة قيد التحقيق")}.</p>
    <div class="entries" id="entries">${articles.map(article =>
      `<div data-entry="${article.id}">${articleCard(article)}</div>`).join("")}</div>
    <section class="section">
      <div class="section-heading"><h2>تغطية الحقب</h2></div>
      <ul class="era-coverage">${Object.entries(eras).map(([id, title]) => {
        const articlesInEra = articles.filter(article => article.era === id);
        const open = inquiries.filter(question => question.era === id);
        return `<li><strong>${escape(title)}</strong>
          ${articlesInEra.length ? link("archive.html?era=" + id, `المقالات ${count(articlesInEra.length)}`) : '<span>البحث جارٍ</span>'}
          ${open.length ? link(studyPage + "#" + open[0].id, `الأسئلة المفتوحة ${count(open.length)}`) : ""}</li>`;
      }).join("")}</ul>
    </section>
    <script type="application/json" id="search-data">${jsonText(archiveData)}</script>
    <script defer src="assets/search.js"></script>
  </section>`);

for (const article of articles) {
  const connection = article.connection ?? "direct";
  const related = articles.filter(item => article.related?.includes(item.id) || item.related?.includes(article.id));
  const references = article.paragraphs.map(([_, source, page], index) => `<li id="ref-${index + 1}">
    ${link(sourceLink(source, "../"), sources[source].title)} <span>${escape(page)}</span>
    ${link(`#passage-${index + 1}`, "العودة إلى الفقرة", ' class="back-reference"')}
  </li>`).join("");
  save(articlePath(article), article.title, article.summary, `
  <div class="wrap article-wrap">
    ${link("../archive.html", "الموسوعة", ' class="breadcrumb"')}${["douma-families", "douma-family-profiles", "douma-family-registers", "douma-tura-court", "douma-marj-families", "douma-tahrir-1535", "douma-qada-schools-1895", "ghouta-waqf-jerusalem", "ghouta-family-histories", "harasta-misraba-families", "douma-dar-alqasr-court", "douma-baroudi-families", "douma-taghlebi-families", "douma-mardawi-commerce", "abid-douma-court-records", "douma-gilani-midhat-households", "douma-rayyis-waqf"].includes(article.id)
      ? `\n    ${link("../records.html#families", "فهرس العائلات والأسماء", ' class="breadcrumb"')}` : ""}
    <article class="reading">
      <header>
        <div class="overline">${escape(eras[article.era])}</div>
        <h1>${escape(article.title)}</h1>
        <p class="deck">${escape(article.summary)}</p>
        <p class="entry-meta">درجة التوثيق ${escape(article.evidence)} · ${escape(connectionLabels[connection])}</p>
      </header>
      ${article.paragraphs.map(([text, , , scope], index) => `<p id="passage-${index + 1}">${scope && scope !== connection ? `<strong class="entry-meta">${escape(connectionLabels[scope])}.</strong> ` : ""}${escape(text)}
        <sup>${link(`#ref-${index + 1}`, count(index + 1), ` aria-label="إحالة ${count(index + 1)}"`)}</sup></p>`).join("")}
      <section class="references"><h2>الإحالات</h2><ol>${references}</ol></section>
      ${related.length ? `<section><h2>مواد مرتبطة</h2><ul>${related.map(item => `<li>${link("../" + articlePath(item), item.title)}</li>`).join("")}</ul></section>` : ""}
      <div class="tags">${article.topics.map(topic => link(`../archive.html?topic=${topic}`, topics[topic])).join("")}</div>
      <p class="result-count">${link(`../search.html?place=${articlePlaces[article.id][0]}`, "السجلات المرتبطة بالمكان")}</p>
      ${memories.some(item => item.articles[0] === article.id) ? `<p class="tags">${memories.filter(item => item.articles[0] === article.id).map(item => link("../memory.html#" + item.id, item.title)).join("")}</p>` : ""}
    </article>
  </div>`, "archive.html");
}

save(sourcePage, "المصادر", "دليل الشواهد المستخدمة في أرشيف دوما، مع بيانات الطبعات والجهات الحافظة.",
  cover("المصادر", "كل بطاقة تحدّد موضعًا يمكن الرجوع إليه وتربط بالمقالات التي تستند إليه.") + `
  <section class="wrap section top-tight source-list">
  <p>${link("documents.html", "مكتبة الوثائق ومقارنة الشواهد")}</p>
  ${Object.entries(sources).map(([id, source]) => {
    const used = articles.filter(article => article.paragraphs.some(([, citation]) => citation === id));
    return `<article class="source-record" id="${id}">
      <div><div class="overline">${escape(source.kind)} · ${escape(source.language)}</div>
        <h2>${escape(source.title)}</h2><p class="source-author">${escape(source.author)}</p>
        ${source.original ? `<p dir="ltr" class="original">${escape(source.original)}</p>` : ""}
      </div><div>
        <p class="citation">${escape(source.reference)}</p><p>${escape(source.note)}</p>
        ${link(source.url, "افتح المصدر")}
        ${witnesses.filter(witness => witness.source === id).map(witness => `<p>${link("documents.html#" + witness.id, "بطاقة الشاهد في مكتبة الوثائق")}</p>`).join("")}
        ${used.length ? `<p class="related">ورد في ${used.map(article => link(articlePath(article), article.title)).join("، ")}</p>` : ""}
      </div>
    </article>`;
  }).join("")}
  </section>`);

save(studyPage, "قيد التحقيق", "أسئلة مفتوحة في تاريخ دوما مع الشواهد المتاحة وخطوات التحقق.",
  cover("قيد التحقيق", "أسئلة بقيت مفتوحة. تبيّن كل بطاقة ما أمكن إثباته وما يحتاج إلى شاهد إضافي.") + `
  <section class="wrap section top-tight">
    <h2>تغطية البحث بحسب الحقبة والمجال</h2>
    <p>يفتح العدد مقالات الخانة أو أسئلتها. تشير الشرطة إلى خانة لا تضم مادة مفهرسة حتى الآن.</p>
    <div class="coverage-scroll" tabindex="0" role="region" aria-label="جدول تغطية البحث">
    <table class="coverage"><thead><tr><th scope="col">المجال</th>${Object.values(eras).map(label => `<th scope="col">${escape(label)}</th>`).join("")}</tr></thead>
    <tbody>${Object.entries(topics).map(([topic, label]) => `<tr><th scope="row">${escape(label)}</th>${Object.keys(eras).map(era => {
      const articlesFound = articles.filter(article => article.era === era && article.topics.includes(topic));
      const questions = inquiries.filter(inquiry => inquiry.era === era && inquiry.topic === topic);
      return `<td>${[
        articlesFound.length && link(`archive.html?era=${era}&topic=${topic}`, `المقالات ${count(articlesFound.length)}`),
        questions.length && link("search.html?type=question&era=" + era + "&topic=" + topic, `الأسئلة ${count(questions.length)}`),
      ].filter(Boolean).join("<br>") || "—"}</td>`;
    }).join("")}</tr>`).join("")}</tbody></table></div>
  </section>
  <section class="wrap section top-tight inquiry-list">
  ${inquiries.map(inquiry => `<article class="source-record" id="${inquiry.id}">
    <div><div class="overline">${eras[inquiry.era]} · ${topics[inquiry.topic]}</div><h2>${escape(inquiry.title)}</h2></div>
    <div><dl><dt>المتاح</dt><dd>${escape(inquiry.known)}</dd><dt>المطلوب للتحقّق</dt><dd>${escape(inquiry.missing)}</dd></dl>
      ${inquiry.article ? `<p>${link(articlePath({ id: inquiry.article }), "اقرأ نتيجة التحقيق")}</p>` : ""}
      ${inquiry.sources.length ? `<p>الشواهد ${inquiry.sources.map(id => link(sourceLink(id), sources[id].title)).join("، ")}</p>` : ""}
      <p class="entry-meta">آخر مراجعة <time datetime="${reviewDate}">٢٥ كانون الأول ٢٠٢٦</time></p>
    </div>
  </article>`).join("")}
  </section>`);

save("about.html", "عن الأرشيف", "نطاق الأرشيف ومنهج التوثيق والتحقيق وإتاحة المواد.", cover("عن الأرشيف", "موسوعة عربية مفتوحة للقراءة والبحث في تاريخ مدينة دوما.") + `
  <div class="wrap article-wrap"><div class="reading">
    <h2>نطاق التغطية</h2>
    <p>تتبع الموسوعة تاريخ دوما السورية وصلاتها بالغوطة ودمشق والمناطق التي تظهر في مصادرها، عبر الأشخاص والطرق والمؤسسات والتجارة. تميّز البطاقات بين المدينة والناحية والمنطقة، وتراعي اختلاف حدودها عبر الزمن.</p>
    <h2>كيفية توثيق المعلومات</h2>
    <p>تتصل الإحالة بالفقرة التي تسندها، وتحدّد موضع الشاهد. تبيّن البطاقة هل راجعنا النص أو الصورة مباشرة أم رجعنا إلى مرجع ينقل عنها. تُعرض المسائل المتعارضة أو الناقصة الدليل في ${link(studyPage, "قيد التحقيق")}، ويُحفظ لكل مادة رابط يظلّ صالحًا عند تحديثها.</p>
    <h2>درجة الصلة بدوما</h2>
    <dl><dt>صلة مباشرة بدوما</dt><dd>يسمّي الشاهد المدينة أو أحد مواضعها أو مؤسساتها.</dd>
    <dt>صلة غير مباشرة موثّقة</dt><dd>يوضح المقال حلقات الصلة عبر شخص أو مكان أو نشاط ويبيّن سندها.</dd>
    <dt>سياق إقليمي</dt><dd>تساعد المادة على فهم المدينة من خلال ظروف محيطها في فترة معيّنة.</dd></dl>
    <p>يصف التوثيق طريقة الإسناد، وتصف الصلة مدى ارتباط المادة بالمدينة. يبيّن المقال درجة الصلة عند الفقرة إذا اختلفت عن الدرجة الظاهرة في عنوانه.</p>
    <h2>المجانية وحقوق العرض</h2>
    <p>يستخدم الأرشيف المصادر المتاحة مجانًا. تُعرض مواد الأرشيف بحسب إذن أصحاب الحقوق، وتوجّه بطاقة المصدر إلى الجهة الحافظة عند اقتصار الإتاحة على الاطلاع.</p>
  </div></div>`);

const dating = [...events].sort((left, right) => left.from - right.from || left.id.localeCompare(right.id));
const placeById = Object.fromEntries(places.map(place => [place.id, place]));
const eventById = Object.fromEntries(events.map(event => [event.id, event]));
const eventOptions = dating.map(event => `<option value="${event.id}">${escape(event.title)}</option>`).join("");
const placeOptions = places.map(place => `<option value="${place.id}">${escape(place.name)}</option>`).join("");
const topicOptions = Object.entries(topics).map(([id, label]) => `<option value="${id}">${escape(label)}</option>`).join("");
const eraOptions = Object.entries(eras).map(([id, label]) => `<option value="${id}">${escape(label)}</option>`).join("");
const dataModel = jsonText({ places, events: dating });
const recordTypes = {
  article: "مقال", person: "شخصية", family: "أسرة", name: "ورود اسم", institution: "مؤسسة", place: "مكان",
  event: "حدث أو شاهد مؤرّخ", source: "مصدر", question: "قيد التحقيق", memory: "ذاكرة مصوّرة أو شفوية",
};
const memoryTypes = { photo: "صورة", map: "خريطة", oral: "شهادة شفوية" };

const searchRecords = [
  ...articles.map(article => ({
    title: article.title, summary: article.summary, path: articlePath(article), type: "article",
    evidence: article.evidence, eras: [article.era], topics: article.topics, places: articlePlaces[article.id],
    connection: article.connection ?? "direct",
    keywords: archiveData.find(indexed => indexed.id === article.id).text,
  })),
  ...records.map(record => ({
    ...record, path: "records.html#" + record.id, eras: [record.era],
    keywords: [...record.aliases, ...record.relations.map(relation => relation.label)].join(" "),
  })),
  ...places.map(place => {
    const linked = dating.filter(event => event.places.includes(place.id));
    return {
      title: place.name, summary: place.about, path: "map.html?place=" + place.id, type: "place",
      evidence: "مرجع الموقع الحديث", eras: [...new Set(linked.map(event => event.era))],
      topics: [...new Set(linked.map(event => event.topic))], places: [place.id], keywords: place.aliases.join(" "),
    };
  }),
  ...dating.map(event => ({
    title: event.title, summary: event.description, path: "timeline.html#" + event.id, type: "event",
    evidence: articles.find(article => article.id === event.article).evidence,
    eras: [event.era], topics: [event.topic], places: event.places,
    keywords: [event.date, sources[event.source].title, ...event.places.map(id => placeById[id].name)].join(" "),
  })),
  ...Object.entries(sources).map(([id, source]) => {
    const cited = articles.filter(article => article.paragraphs.some(([, citation]) => citation === id));
    return {
      title: source.title, summary: source.note, path: sourceLink(id), type: "source",
      evidence: source.kind, eras: [...new Set(cited.map(article => article.era))],
      topics: [...new Set(cited.flatMap(article => article.topics))],
      places: [...new Set(cited.flatMap(article => articlePlaces[article.id]))],
      keywords: [source.author, source.reference, source.original, ...cited.map(article => article.title)].filter(Boolean).join(" "),
    };
  }),
  ...witnesses.map(witness => ({
    title: witness.title, summary: witness.reading, path: "documents.html#" + witness.id, type: "source",
    evidence: sources[witness.source].kind, eras: [], topics: [], places: [],
    keywords: [witness.date, witness.extract, witness.locator, sources[witness.source].author].filter(Boolean).join(" "),
  })),
  ...memories.map(item => {
    const cited = articles.filter(article => item.articles.includes(article.id));
    return {
      title: item.title, summary: item.description, path: "memory.html#" + item.id, type: "memory",
      evidence: memoryTypes[item.type], eras: [...new Set(cited.map(article => article.era))],
      topics: [...new Set(cited.flatMap(article => article.topics))], places: [item.place],
      keywords: [item.date, item.credit, placeById[item.place].name, item.alt].filter(Boolean).join(" "),
    };
  }),
  ...inquiries.map(inquiry => ({
    title: inquiry.title, summary: inquiry.missing, path: studyPage + "#" + inquiry.id,
    type: "question", evidence: "قيد التحقيق", eras: [inquiry.era], topics: [inquiry.topic],
    places: ["douma"], keywords: inquiry.known,
  })),
];
const evidenceOptions = [...new Set(searchRecords.map(item => item.evidence))].sort((a, b) => a.localeCompare(b, "ar"))
  .map(value => `<option>${escape(value)}</option>`).join("");

save("search.html", "البحث المتقدّم", "ابحث في المقالات والأشخاص والأسر والأماكن والأحداث والمصادر.",
  cover("البحث المتقدّم", "ابحث بالكلمات أو ضيّق النتائج بحسب نوع السجل والحقبة أو المكان.") + `
  <section class="wrap section top-tight">
    <form id="advanced-form" class="filters" role="search" hidden>
      <label>كلمة البحث<input name="q" type="search" autocomplete="off" placeholder="مثلًا بدران أو دُومة"></label>
      <label>نوع السجل<select name="type"><option value="">كل الأنواع</option>${Object.entries(recordTypes).map(([id, label]) => `<option value="${id}">${label}</option>`).join("")}</select></label>
      <label>الحقبة<select name="era"><option value="">كل الحقب</option>${eraOptions}</select></label>
      <label>الموضوع<select name="topic"><option value="">كل الموضوعات</option>${topicOptions}</select></label>
      <label>المكان<select name="place"><option value="">كل الأماكن</option>${placeOptions}</select></label>
      <label>الصلة بدوما<select name="connection"><option value="">جميع درجات الصلة</option>${connectionOptions}</select></label>
      <label>التوثيق أو نوع المصدر<select name="evidence"><option value="">جميع الدرجات</option>${evidenceOptions}</select></label>
      <button type="submit">بحث</button><button type="reset" class="plain">مسح المرشّحات</button>
    </form>
    <noscript><p>تعمل المرشّحات عند تفعيل JavaScript. وتبقى ${link("archive.html", "المقالات")} و${link("records.html", "بطاقات الأسماء")} و${link(sourcePage, "بطاقات المصادر")} متاحة للتصفّح.</p></noscript>
    <p id="advanced-count" class="result-count" role="status"></p>
    <div id="advanced-results" class="entries"></div>
    <section class="section" id="advanced-inquiry-group" hidden><h2>مطابقات في «قيد التحقيق»</h2><div id="advanced-inquiries" class="entries"></div></section>
    <div id="advanced-suggestions" hidden><h2>اقتراحات مرتبطة بكلمات البحث</h2><div id="suggestion-results" class="entries"></div></div>
  </section>
  <script id="advanced-data" type="application/json">${jsonText({ items: searchRecords, types: recordTypes, connectionLabels })}</script>
  <script defer src="assets/advanced.js"></script>`);

const recordSections = [
  { id: "families", type: "family", title: "سجلات العائلات" },
  { id: "name-witnesses", type: "name", title: "أسماء في الشواهد التاريخية" },
  { id: "people", type: "person", title: "الأشخاص" },
  { id: "institutions", type: "institution", title: "المؤسسات" },
];

save("records.html", "الأشخاص والعائلات والمؤسسات", "تراجم وسجلات عائلية ومؤسسية ترتبط بمصادر تاريخ دوما.",
  cover("الأشخاص والعائلات والمؤسسات", "توضح البطاقات سياق ورود الاسم، وما تسمّيه المصادر من قرابة أو صلة بالمكان.") + `
  <div class="wrap">
  <p>${link("articles/douma-families.html", "تاريخ عوائل دوما")} · ${link("articles/douma-family-registers.html", "المحاكم والنفوس والأوقاف")} · ${link("articles/douma-baroudi-families.html", "عوائل وأسماء في مذكرات البارودي")} · ${link("articles/douma-marj-families.html", "عائلات مرج الغوطة")} · ${link("articles/douma-qada-schools-1895.html", "جدولا حرستا وعربين")} · ${link("articles/douma-tahrir-1535.html", "دفتر دوما ١٥٣٥")} · ${link("search.html?topic=families", "ابحث باسم أسرة أو شخص")}</p>
  <div class="tags">${recordSections.map(section => link(`#${section.id}`, section.title)).join("")}</div>
  ${recordSections.map(section => `<section class="section" id="${section.id}"><h2>${section.title}</h2>
  ${records.filter(record => record.type === section.type).map(record => `<article class="source-record" id="${record.id}">
    <div><p class="overline">${eras[record.era]}</p><h3>${escape(record.title)}</h3>
    <p class="entry-meta">${[record.evidence, connectionLabels[record.connection]].filter(Boolean).map(escape).join(" · ")}</p></div>
    <div><p>${escape(record.summary)}</p><ul class="record-relations">
      ${record.relations.map(relation => `<li>${link(relation.path, relation.label)}
        <span>${link(sourceLink(relation.source), sources[relation.source].title)} · ${escape(relation.locator)}</span></li>`).join("")}
    </ul></div>
  </article>`).join("")}</section>`).join("")}
  </div>`);

save("map.html", "خريطة دوما والغوطة", "استكشف مواضع دوما والغوطة والأحداث المرتبطة بها.", cover("خريطة دوما والغوطة", "مواضع مرتبطة بالشواهد التاريخية. الطرق والأنهار في الخريطة الأساسية من بيانات حديثة.") + `
  <section class="wrap section top-tight">
    <form id="map-options" class="filters" hidden>
      <label>اسم المكان<input name="placeSearch" type="search" placeholder="دوما، دومة، مسرابا"></label>
      <label>المكان<select name="place"><option value="">جميع الأماكن</option>${placeOptions}</select></label>
      <label>الحدث<select name="event"><option value="">جميع الأحداث</option>${eventOptions}</select></label>
    </form>
    <p id="place-search-status" role="status" hidden></p>
    <div class="map-layout">
      <div id="map-visual" hidden>
        <div class="map-toolbar" aria-label="التحريك والتكبير">
          <button type="button" data-map-command="in" aria-label="تكبير الخريطة">+</button>
          <button type="button" data-map-command="out" aria-label="تصغير الخريطة">−</button>
          <button type="button" data-map-command="west" aria-label="التحريك غربًا">←</button>
          <button type="button" data-map-command="east" aria-label="التحريك شرقًا">→</button>
          <button type="button" data-map-command="north" aria-label="التحريك شمالًا">↑</button>
          <button type="button" data-map-command="south" aria-label="التحريك جنوبًا">↓</button>
          <button type="button" data-map-command="reset">عرض كامل</button>
        </div>
        <div class="map-stage" id="map-stage">
          <canvas id="map-canvas" aria-hidden="true"></canvas>
          <div id="map-markers" class="map-markers" aria-label="علامات الأماكن"></div>
        </div>
        <p class="map-notes">● مركز المكان الحالي. ◌ موضع تاريخي تقريبي. تتاح الأحداث التي جُهل موضعها في الخط الزمني.</p>
        <p class="map-notes">${link("https://www.openstreetmap.org/copyright", "© مساهمو OpenStreetMap")} ·
          ${link("https://www.geonames.org/", "مواضع GeoNames")} · ${link("assets/map-data.js", "بيانات الخريطة الأساسية")}</p>
      </div>
      <aside id="map-detail" class="map-detail" aria-label="تفاصيل الموضع أو الحدث">
        <h2>الأماكن والأحداث</h2>
        <p>اختر مكانًا لقراءة الأحداث المرتبطة به، أو افتح حدثًا من ${link("timeline.html", "الخط الزمني")}.</p>
      </aside>
    </div>
    <h2 class="place-heading">قائمة الأماكن</h2>
    <div class="entries" id="place-list">${places.map(place => `<article class="entry" data-place-row="${place.id}" id="place-${place.id}">
      <h3>${link("map.html?place=" + place.id + "#place-" + place.id, place.name, ` data-map-place="${place.id}"`)}</h3>
      <p>${escape(place.about)}</p>
      <p class="entry-meta">${link(articlePath({ id: place.article }), "اقرأ المقال")} · ${link("https://www.geonames.org/" + place.geonames, "مرجع الموقع الحديث")}</p>
    </article>`).join("")}</div>
  </section>
  <script type="application/json" id="explore-data">${dataModel}</script>
  <script defer src="assets/map-data.js"></script>
  <script defer src="assets/explore.js"></script>`);

save("timeline.html", "الخط الزمني لدوما", "تصفّح شواهد دوما بحسب الحقبة والمكان، مع تواريخ واضحة للمصدر والواقعة.",
  cover("الخط الزمني", "تتّبع الشواهد والأحداث المؤرّخة وافتح مصادرها ومواضعها عندما أمكن تحديدها.") + `
  <section class="wrap section top-tight">
    <form id="timeline-options" class="filters" hidden>
      <label>الحقبة<select name="era"><option value="">كل الحقب</option>${eraOptions}</select></label>
      <label>الموضوع<select name="topic"><option value="">كل الموضوعات</option>${topicOptions}</select></label>
      <label>المكان<select name="place"><option value="">كل الأماكن</option>${placeOptions}<option value="unknown">موضع غير محدّد</option></select></label>
      <label>من سنة<input name="from" inputmode="numeric" placeholder="مثال ١٩٣٠"></label>
      <label>إلى سنة<input name="to" inputmode="numeric" placeholder="مثال ١٩٥٠"></label>
      <button type="submit">تصفية</button><button class="plain" type="reset">مسح المرشّحات</button>
    </form>
    <p id="time-count" class="result-count" role="status">${count(events.length)} أحداث وشواهد</p>
    <p id="time-empty" hidden>لم تظهر شواهد بهذه المرشّحات. يمكنك توسيع المدة أو مراجعة ${link(studyPage, "قيد التحقيق")}.</p>
    <div class="timeline">${dating.map(event => `<article class="time-event" id="${event.id}" data-time-event>
      <div class="time-date"><strong>${escape(event.date)}</strong><span>${escape(eras[event.era])}</span></div>
      <div class="time-body">
        <h2>${link("timeline.html#" + event.id, event.title)}</h2>
        <p>${escape(event.description)}</p>
        <p class="entry-meta">دقة الموضع ${escape(event.precision)}${event.places.length ? ` · ${event.places.map(id => escape(placeById[id].name)).join("، ")}` : ""}</p>
        <div class="tags">${link(sourceLink(event.source), "افتح الشاهد")}${link(articlePath({ id: event.article }), "اقرأ المقال")}${event.places.length ? link("map.html?event=" + event.id, "على الخريطة") : ""}</div>
      </div>
    </article>`).join("")}</div>
    <p class="result-count">تظهر الأسئلة التي تحتاج تاريخًا أو موقعًا أوضح في ${link(studyPage, "قيد التحقيق")}. تتقاطع بعض الشواهد مع أكثر من سنة.</p>
  </section>
  <script type="application/json" id="explore-data">${dataModel}</script>
  <script defer src="assets/explore.js"></script>`);

const witnessById = Object.fromEntries(witnesses.map(witness => [witness.id, witness]));
const witnessOptions = witnesses.map(witness => `<option value="${witness.id}">${escape(witness.title)}</option>`).join("");

function witnessDetail(witness) {
  const source = sources[witness.source];
  const citation = [source.author, source.title, source.reference, witness.locator, source.url].join("، ");
  return `<div class="document-copy">
    <p class="overline">${escape(source.kind)} · ${escape(witness.date)}</p>
    <h2>${escape(witness.title)}</h2>
    ${witness.image ? `<figure><img src="assets/${escape(witness.image)}" alt="${escape(witness.alt)}" width="1024" height="757" loading="lazy"></figure>` : ""}
    <p>${escape(witness.reading)}</p>
    ${witness.extract ? `<blockquote dir="auto">${escape(witness.extract)}</blockquote>` : ""}
    <dl><dt>موضع الشاهد</dt><dd>${escape(witness.locator)}</dd><dt>حدود الاستدلال</dt><dd>${escape(witness.method)}</dd></dl>
    <div class="tags">${link(source.url, "افتح الأصل")}${link(sourceLink(witness.source), "بطاقة المصدر")}</div>
    <details class="cite"><summary>إحالة قابلة للنسخ</summary>
      <p class="citation-text">${escape(citation)}</p>
      <button type="button" class="copy-citation" hidden>انسخ الإحالة</button>
      <span role="status" class="citation-status"></span>
    </details>
  </div>`;
}

save("documents.html", "مكتبة الوثائق", "بطاقات الشواهد وأدوات مقارنة المصادر ونسخ الإحالات العلمية.",
  cover("مكتبة الوثائق", "افتح موضع الشاهد أو قارن ما تقوله وثيقتان عن قضية واحدة.") + `
  <section class="wrap section top-tight">
    <form action="compare.html" class="filters">
      <label>الشاهد الأول<select name="first">${witnessOptions}</select></label>
      <label>الشاهد الثاني<select name="second">${witnessOptions.replace('value="vines"', 'value="vines" selected')}</select></label>
      <button type="submit">قارن الشاهدين</button>
    </form>
    <ul class="compare-links">${comparisons.map(pair =>
      `<li>${link(`compare.html?first=${pair.left}&second=${pair.right}`, pair.title)}</li>`).join("")}</ul>
    <div class="document-list">${witnesses.map(witness =>
      `<article class="document-record" id="${witness.id}">${witnessDetail(witness)}</article>`).join("")}</div>
  </section>
  <script defer src="assets/documents.js"></script>`);

const defaultPair = comparisons[0];
save("compare.html", "مقارنة الشواهد", "قارن مصدرين من أرشيف دوما بحسب التاريخ وموضع الشاهد ودقة الاستدلال.",
  cover("مقارنة الشواهد", "اختر مصدرين لقراءة ما يمكن استنتاجه من كل واحد.") + `
  <section class="wrap section top-tight">
    <form id="compare-form" class="filters">
      <label>الشاهد الأول<select name="first">${witnessOptions}</select></label>
      <label>الشاهد الثاني<select name="second">${witnessOptions}</select></label>
      <button type="submit">قارن الشاهدين</button>
    </form>
    <p id="comparison-note" class="comparison-note" role="status">${escape(defaultPair.note)}</p>
    <div class="comparison" id="comparison">
      ${witnessDetail(witnessById[defaultPair.left])}
      ${witnessDetail(witnessById[defaultPair.right])}
    </div>
    <noscript><p>اعرض باقي الشواهد منفردةً في ${link("documents.html", "مكتبة الوثائق")}.</p></noscript>
  </section>
  ${witnesses.map(witness => `<template id="witness-${witness.id}">${witnessDetail(witness)}</template>`).join("")}
  <script type="application/json" id="comparison-data">${jsonText(comparisons)}</script>
  <script defer src="assets/documents.js"></script>`, "documents.html");

const memoryById = Object.fromEntries(memories.map(item => [item.id, item]));

function memoryFigure(item) {
  if (!item.file) return "";
  return `<figure class="memory-image">
    <img src="assets/${escape(item.file)}" alt="${escape(item.alt)}" width="${item.width}" height="${item.height}" loading="lazy">
    <figcaption>${escape(item.credit)} · ${item.licenseUrl ? link(item.licenseUrl, item.license) : escape(item.license)}</figcaption>
  </figure>`;
}

function memoryEntry(item) {
  return `<article class="memory-record" id="${item.id}" data-memory-type="${item.type}" data-memory-place="${item.place}">
    <div class="overline">${memoryTypes[item.type]} · ${escape(item.date)}</div>
    <h2>${escape(item.title)}</h2>
    ${memoryFigure(item)}
    <p>${escape(item.description)}</p>
    ${item.file ? "" : `<p class="entry-meta">${escape(item.credit)} · ${escape(item.license)}</p>`}
    <div class="tags">${link(item.source, item.type === "oral" ? "اقرأ التفريغ" : "بطاقة الأصل")}
      ${item.recording ? link(item.recording, "افتح التسجيل") : ""}
      ${link(`map.html?place=${item.place}`, placeById[item.place].name + " على الخريطة")}
      ${item.articles.map(id => link(articlePath({ id }), articles.find(article => article.id === id).title)).join("")}
    </div>
  </article>`;
}

save("memory.html", "الذاكرة المصوّرة والشفوية", "صور وخرائط وشهادات منشورة عن دوما والغوطة ودمشق مع معلومات النسبة والحقوق.",
  cover("الذاكرة المصوّرة والشفوية", "صور وخرائط وشهادات عن دوما ومحيطها. تعرّف على تاريخ كل مادة وموضعها وافتح أصلها.") + `
  <section class="wrap section top-tight">
    <form id="memory-form" class="filters" hidden>
      <label>نوع المادة<select name="type"><option value="">كل المواد</option>${Object.entries(memoryTypes).map(([type, label]) => `<option value="${type}">${label}</option>`).join("")}</select></label>
      <label>المكان<select name="place"><option value="">كل الأماكن</option>${placeOptions}</select></label>
      <button type="reset" class="plain">مسح المرشّحات</button>
    </form>
    <p id="memory-count" role="status" class="result-count"></p>
    <p class="result-count">${link("memory-compare.html", "قارن الصور والخرائط")}</p>
    <div class="document-list">${memories.map(memoryEntry).join("")}</div>
  </section>
  <script defer src="assets/memory.js"></script>`);

save("memory-compare.html", "مقارنة الصور والخرائط", "شاهد مواد أرشيف دوما جنبًا إلى جنب واقرأ حدود المقارنة.",
  cover("مقارنة الصور والخرائط", "توضح كل مجموعة ما يمكن قراءته من المشهدين وسبب اختلافهما.") + `
  <section class="wrap section top-tight">
  ${memoryPairs.map(pair => `<section class="memory-pair">
    <h2>${escape(pair.title)}</h2><p>${escape(pair.note)}</p>
    <div class="comparison">${pair.entries.map(id => {
      const item = memoryById[id];
      return `<article class="document-copy">
        <h3>${link("memory.html#" + item.id, item.title)}</h3><p class="overline">${escape(item.date)}</p>
        ${memoryFigure(item)}${link(item.source, "افتح المصدر")}
      </article>`;
    }).join("")}</div>
    ${pair.extra ? `<p class="result-count">${link("memory.html#" + pair.extra, memoryById[pair.extra].title)}</p>` : ""}
  </section>`).join("")}
  </section>`, "memory.html");

save("releases.html", "الإصدارات", "تقرير نشر أرشيف دوما وتغطية كل إصدار.", cover("الإصدارات", "تغطية الدفعات المنشورة وما يخضع لمزيد من التحقيق.") + `
  <div class="wrap article-wrap"><article class="reading">
    <p>تضم النسخة الحالية ${count(articles.length)} مقالًا و${count(Object.keys(sources).length)} بطاقة مصدر و${count(events.length)} شاهدًا مؤرّخًا و${count(memories.length)} مواد في الذاكرة. توضح صفحة ${link(studyPage, "قيد التحقيق")} المسائل المفتوحة.</p>
    <h2 id="v89">الإصدار ${release} · الشيشكلي والكيلاني في وثائق الانتخاب وكشف حمورة</h2>
    <p>تضيف الدفعة ${link("articles/douma-family-registers.html#passage-154", "القرار ٨ بانتخاب وديع الشيشكلي ونسيب الكيلاني عن دوما سنة ١٩٣٢")}. وتقابل ${link("records.html#shishakli-said-wadi-douma-household", "الورود النيابي لوديع")} بكشف الجمعية التأسيسية وصورة من سنة ١٩٣٦، وتبحث ${link("records.html#kilani-nasib-douma-election-1932", "ورود شريف ونسيب من الكيلاني")} مع ${link("articles/hamouriya-households-1925.html#passage-6", "دار شريف أفندي في حمورة")}.</p>
    <h2 id="v88">الإصدار ٨٨ · آل الشيشكلي ووثائق دوما ورواية ديون القرية</h2>
    <p>تضيف الدفعة ${link("records.html#shishakli-said-wadi-douma-household", "بنوّة وديع لسعيد بك الشيشكلي في دوما")} وتقابلها بالحوليات العثمانية. وتفهرس ${link("records.html#shishakli-muhammad-adil-douma-1950", "محمد عادل الشيشكلي في وثيقتَي ١٩٥٠")} و${link("articles/land-records.html#passage-5", "رواية كرد علي عن دين القرية في طبعة ١٩٥٢")}.</p>
    <h2 id="v87">الإصدار ٨٧ · أسماء دفتر التحرير وقرى القضاء وشواهد قشوع والساعور</h2>
    <p>تضيف الدفعة ${link("articles/douma-tahrir-1535.html#passage-8", "خمس قراءات اسمية من صورة الدفتر ٤٠١")}، وتوثّق ${link("articles/douma-family-registers.html#passage-148", "دوما والريحان والشيفونية في دليل التقسيمات لعام ١٩٥٢")}. وتقابل ${link("articles/douma-qashou-family.html#passage-72", "تصنيف محمد بشير قشوع بين دوما وحرستا")}، وتفهرس ${link("records.html#qashou-akram-abd-al-karim-douma-2014", "أكرم عبد الكريم قشوع")} و${link("records.html#saour-muhammad-adnan-douma-2014", "محمد عدنان الساعور")} في كشوف دوما لعام ٢٠١٤.</p>
    <h2 id="v86">الإصدار ٨٦ · بيوت حمورة وتركة صالحاني وعقار الريحان وأوقاف دوما</h2>
    <p>تضيف الدفعة ${link("articles/hamouriya-households-1925.html", "قرابات بيوت حمورة في كشوف ١٩٢٥")} و${link("records.html#salhani-muhi-al-din-douma-estate", "تركة محي الدين صالحاني في دوما")}. وتراجع ${link("records.html#abd-al-haqq-firdaws-azm-rayhan-800", "عقار عبد الحق والفردوس العظم في الريحان")} وتفهرس ${link("records.html#douma-grand-complex-waqf-units-2026", "عينين وقفِيّتين في مجمع دوما الكبير")} و${link("records.html#huwayd-douma-anatra-68", "معاملة الهويد على العقار ٦٨ بعناتر")}.</p>
    <h2 id="v85">الإصدار ٨٥ · سجل قشوع في علّار وبيروت ومواضع المعلوف وقيود بتوانة</h2>
    <p>تعيّن الدفعة ${link("articles/douma-qashou-family.html#passage-68", "رقم سجل طولكرم الذي تحيل إليه دراسة علّار")}، وتضيف ${link("articles/douma-qashou-family.html#passage-70", "محضر ألبير قشوع في مجلس الشيوخ اللبناني")}. وتقابل ${link("articles/maalouf-dama-ghouta-batroun.html", "دامة العليا وغوطة دمشق ودوما البترون في كتاب المعلوف")} وتفهرس ${link("records.html#awdi-hayek-batwana-court-relations", "بنوّة في بيوت عودي والحايك من سند محكمة دوما")}.</p>
    <h2 id="v84">الإصدار ٨٤ · قشوع في وثائق المحكمة وبتوانة وشواهد شيخ القصير وعيون</h2>
    <p>تراجع الدفعة ${link("articles/douma-qashou-family.html#passage-64", "صور السند الذي يسمّي صلاح الدين قشوع")} وتعيّن ${link("records.html#batwana-douma-commercial-and-court-location", "بتوانة في وثائق مدينة دوما")}. وتضيف ${link("records.html#shaykh-qusayr-douma-family-witnesses", "شواهد شيخ القصير")} و${link("records.html#uyun-harasta-school-douma-family-comparison", "مقابلة قيود عيون في المدينة وحرستا")}.</p>
    <h2 id="v83">الإصدار ٨٣ · مأمور الأوقاف وأرض مستشفى دوما وقيود الأسماء</h2>
    <p>تضيف الدفعة ${link("records.html#mahmud-muhammad-sayyid-douma", "ذكر محمود السيد مأمورًا لأوقاف دوما")} و${link("records.html#maliki-sulh-douma-municipal-mandate-1955", "توكيل ماجد المالكي وربيع الصلح عن أرض المستشفى")}. وتوثّق ${link("records.html#shaykh-douma-anatra-building-2026", "اسم الشيخ في عقار عناترة")}، وتقابل ${link("articles/dumi-beirut.html#passage-5", "نسبة أسرة مفلح الدومي")} و${link("articles/ghouta-waqf-jerusalem.html#passage-11", "إحالات كفر دوما في سجلات الأوقاف")}.</p>
    <h2 id="v82">الإصدار ٨٢ · مصاهرات خبيّة وحيرب وقيود السليك والعاطي</h2>
    <p>تضيف الدفعة ${link("records.html#khbayya-adnan-yunus-slik-hayat-douma", "بيت عدنان خبيّة وحياة سليك")} و${link("records.html#hayrab-sufi-douma-2018", "سما حيرب ووالدتها سمية الصوفي")}. وتقابل ${link("records.html#slik-muhammad-douma-court-compare", "اسم محمد سليك في سند قضائي وكشف الرشدية")} وتوثّق ${link("records.html#ati-muhammad-salih-bayt-sawa-estate", "بيت محمد صالح العاطي وعقاره في بيت سوى")}.</p>
    <h2 id="v81">الإصدار ٨١ · عبد النبي والبكري وورثة حسين يوسف محمد</h2>
    <p>تضيف الدفعة ${link("records.html#abd-al-nabi-douma-civil-register", "قيد عبد النبي في دوما الشرعية")}، و${link("records.html#bakri-bashir-douma-execution", "تركة بشير البكري ومقارنتها بفرع دمشق")}، و${link("records.html#hussein-yusuf-muhammad-tawana-douma", "بيت حسين يوسف محمد والعقار ١٨ بتوانة")}.</p>
    <h2 id="v80">الإصدار ٨٠ · عائلة قشوع في دوما ومقابلة الأسماء</h2>
    <p>تضيف الدفعة ${link("records.html#qashou-majed-salih-douma-2015", "ماجد صالح قشوع في كشفين عن دوما")}، وتراجع ${link("articles/douma-qashou-family.html#passage-62", "صلة رواية صالح وخليل بالاسم الموثّق")} و${link("articles/douma-qashou-family.html#passage-63", "اختلاف تصنيف محمد بشير بين دوما وحرستا")}.</p>
    <h2 id="v79">الإصدار ٧٩ · بكّار ودقّو في قيود دوما</h2>
    <p>تضيف الدفعة ${link("records.html#bakkar-muhammad-hatim-douma-household", "قيد بيت محمد حاتم بكّار وبيان مولد من دوما")} و${link("records.html#bakkar-muhammad-ali-douma-2011", "ورود محمد بن علي بكّار في شواهد ٢٠١١")} و${link("records.html#daqou-muhammad-abd-alrahman-douma-estate", "تركة محمد عبد الرحمن دقّو في إخطار التنفيذ")}، وتقابل ${link("articles/douma-family-registers.html#passage-117", "شواهد دقّو في داريا ورنكوس")}.</p>
    <h2 id="v78">الإصدار ٧٨ · قنبس والطرن وظاهر والمصري في إعلانات التركات</h2>
    <p>تفهرس الدفعة ${link("records.html#qanbas-abd-alilah-douma-execution", "تركة عبد الإله قنبس في إخطار دوما")} و${link("records.html#taran-madani-douma-court", "الطرن والمدني في سند المحكمة")}. وتضيف ${link("records.html#zahir-yahya-douma-retrial", "ظاهر ويحيى في طلب إعادة المحاكمة")} و${link("records.html#masri-riyad-douma-finance-estate", "محمد رياض المصري في إخطار يحيل إلى مالية دوما")}.</p>
    <h2 id="v77">الإصدار ٧٧ · عقارات الأوقاف ومياسة في دوما</h2>
    <p>تضيف الدفعة ${link("records.html#douma-waqf-saha-qassarin-1972", "عقارَي ساحة وعرب وقصّارين شمس في رأي سنة ١٩٧٢")}، وتوثّق ${link("records.html#mayasa-douma-saha-arab-shop", "ورود مياسة في إنذار عن محل بساحة وعرب")}، وتقابل ${link("records.html#douma-awqaf-complex-lease-2026", "إعلانات مجمع دوما الكبير")} و${link("records.html#abu-ubayda-mosque-douma-waqf-shop", "محل جامع أبي عبيدة في المنطقة الصناعية")}.</p>
    <h2 id="v76">الإصدار ٧٦ · النعسان في ساحة وعرب وشواهد دوما</h2>
    <p>تفهرس الدفعة ${link("records.html#naasan-abd-razzaq-saha-arab-douma", "تركة عبد الرزاق النعسان ومواليد دوما")}، وتقابل ${link("articles/douma-family-registers.html#passage-102", "نسختَي إخطار التنفيذ")} و${link("records.html#naasan-muayyad-hussam-majd-douma", "أسماء ثلاثة في كشف شباط ٢٠١٣")} و${link("records.html#naasan-mahmud-douma-artouz-comparison", "اختلاف موضع اسم محمود بين دوما وعرطوز")}.</p>
    <h2 id="v75">الإصدار ٧٥ · معبكه ودلوان والحلاق وعليان في محاكم دوما</h2>
    <p>تضيف الدفعة ${link("records.html#mabakeh-dalwan-abb-douma", "إخطار معبكه ودلوان في منطقة العب")}، وتوثّق ${link("records.html#hallak-mustafa-inheritance-douma", "تركة مصطفى بن محمد دياب الحلاق")} و${link("records.html#alyan-muhammad-inheritance-douma-court", "ورود محمد عليان وأولاده في سند المحكمة")}.</p>
    <h2 id="v74">الإصدار ٧٤ · قشوع في قيد دوما ساحة وشواهد خارج المدينة</h2>
    <p>تعيّن الدفعة ${link("records.html#qashou-douma-saha-household", "مرجع بيت قشوع في محكمة دوما الشرعية")}، وتقابل ${link("articles/douma-qashou-family.html#passage-56", "بيان مولد دوما سنة ١٩٧٢ في ثلاثة جداول")}. وتفحص اشتراك الأسماء في ${link("articles/douma-qashou-family.html#passage-57", "الرحيبة ومعضمية القلمون")} و${link("articles/douma-qashou-family.html#passage-58", "الطيرة")} و${link("articles/douma-qashou-family.html#passage-59", "جرد تجاري مصري")}.</p>
    <h2 id="v73">الإصدار ٧٣ · برغلة ودلال في وثائق الرمان بدوما</h2>
    <p>تضيف الدفعة ${link("records.html#barghala-rumman-inheritance-douma", "إبراهيم عمر وعدنان إبراهيم برغلة في سند محكمة دوما")} و${link("records.html#dallal-rumman-inheritance-douma", "غازي عبد المحسن دلال والإحالة إلى وكالتَي ١٩٨٤ و١٩٩٣")}. وتقابل ${link("articles/douma-family-registers.html#passage-96", "ورود برغلة في دوما وتل منين")}.</p>
    <h2 id="v72">الإصدار ٧٢ · مفضّلة وولداها في قيدَي وقف عين ترما</h2>
    <p>تضيف الدفعة ${link("records.html#mufaddalah-ayn-tarma-waqf-household", "أسرة مفضّلة من عين ترما")}، وتعيّن ${link("articles/ghouta-waqf-jerusalem.html#passage-9", "القيدين ٢٣ مكرّرًا و٢٥ في سجل محكمة دمشق ١٨")}. وتقابل ${link("articles/ghouta-waqf-jerusalem.html#passage-10", "ورود اسم محمد جلبي في سجلَي القدس ودمشق")}.</p>
    <h2 id="v71">الإصدار ٧١ · الساعور في صحافة دوما وسجلات أسمائها</h2>
    <p>تفهرس الدفعة ${link("records.html#saour-adnan-yusuf-douma-2015", "عدنان يوسف الساعور في كشوف ٢٠١٥")} و${link("records.html#saour-ahmad-mahmud-douma-sources", "ورود أحمد محمود الساعور في كشف دوما ودليل الصناعة")} و${link("records.html#saour-muhammad-mahmud-abubilal-douma", "محمد محمود الساعور أبا بلال")}. وتقابل ${link("articles/douma-family-profiles.html#passage-60", "صيغ اسم محمد خالد الساعور في كشوف نيسان ٢٠١١")}.</p>
    <h2 id="v70">الإصدار ٧٠ · قشوع في دوما وقرائن علّار وبيروت</h2>
    <p>تتوسع الدفعة في ${link("articles/douma-qashou-family.html#passage-48", "إحالة آل قشوع في علّار إلى سجل محكمة طولكرم العثمانية")}، وتقابلها مع ${link("articles/douma-qashou-family.html#passage-50", "ذكر فرنسيس بن أنطون قشوع في معاملة من بيروت")}. وتضيف ${link("records.html#qashou-akram-abd-al-karim-douma-2014", "قيد أكرم عبد الكريم قشوع في كشوف دوما")}، وتراجع ${link("articles/douma-qashou-family.html#passage-52", "روايات النسب والانتقال المتداولة")}.</p>
    <h2 id="v69">الإصدار ٦٩ · آل الشمعة وترخيص مصنع سكر في قضاء دوما</h2>
    <p>تضيف الدفعة ${link("records.html#ahmad-refik-shamaa-douma-sugar", "أحمد رفيق بن سليم الشمعة في وثائق ترخيص مشروع السكر")}، وتفصل ${link("articles/douma-shamaa.html#passage-2", "مراحل الترخيص بين ١٨٩٤ و١٨٩٥")}، وتقابل اسم المزرعة مع ${link("articles/douma-shamaa.html#passage-5", "شبعا في قرار التحديد العقاري لسنة ١٩٣٧")}.</p>
    <h2 id="v68">الإصدار ٦٨ · الحصابي والشطاح في حرستا والجوخدار في أخبار دوما</h2>
    <p>تضيف الدفعة ${link("records.html#harasta-hassabi-shattah-1878", "مصاهرة الحصابي والشطاح في بيع غراس بحرستا البصل")}، وتقابل ${link("records.html#joukhadar-sulayman-douma-memoir", "رواية قضاء سليمان الجوخدار بحولية دوما")}. وتضيف ${link("articles/douma-families.html#passage-33", "ورود خطيب دوما بين تلاميذ عبد الساتر الأتاسي")}.</p>
    <h2 id="v67">الإصدار ٦٧ · الفلاقنسي في إجارة دوما ومسرابا وحجج دمشق</h2>
    <p>تفهرس الدفعة ${link("records.html#falaqansi-douma-misraba-lease", "إجارة دار وأرض ومعصرة زيت في دوما وحصة دار في مسرابا")} وتوثّق ${link("records.html#falaqansi-asim-abd-al-muti", "محمد عاصم وأباه عبد المعطي")}. وتقابل خلاصة الإجارة مع ${link("articles/douma-falaqansi.html#passage-2", "ترجمة فتحي الفلاقنسي")} و${link("articles/douma-falaqansi.html#passage-7", "دعوى وقف فتحي في القيمرية")}.</p>
    <h2 id="v66">الإصدار ٦٦ · عائلة قشوع وشواهد دوما والقريتين</h2>
    <p>تضيف الدفعة ${link("records.html#qashou-hasan-iman-douma-2014", "حسنًا وإيمان قشوع في كشفين عن دوما")}، وتقابل ${link("articles/douma-qashou-family.html#passage-43", "رسمي صخر وصقر نايف في القريتين")} و${link("articles/douma-qashou-family.html#passage-44", "رواية الغماري في تاريخ الدوايمة")}. وتحدّد ${link("articles/douma-qashou-family.html#passage-45", "الوثائق المدنية والعقارية التي وصفها تقرير من دوما")}.</p>
    <h2 id="v65">الإصدار ٦٥ · الرز وعيون والسيد في وثائق دوما وتراجمها</h2>
    <p>تقابل الدفعة ${link("records.html#riz-douma-name-witnesses", "أسماء من الرز في أخبار دوما")} و${link("records.html#riz-douma-court-notices", "قراباتهم المصرّح بها في إعلانات القضاء")}، وتفهرس ${link("records.html#uyun-taysir-mustafa-douma-estate", "تركة تيسير مصطفى عيون")} و${link("records.html#uyun-muwaffaq-mahmud-douma", "المقرئ موفق بن محمود عيون")} و${link("records.html#sayyid-fatima-mahmud-ijaza", "إجازة فاطمة بنت محمود السيد الدومية")}.</p>
    <h2 id="v64">الإصدار ٦٤ · وهبي وعدس في إعلان حصر إرث بدوما</h2>
    <p>تفهرس الدفعة ${link("records.html#wahbi-adas-douma-inheritance", "صلة آل وهبي وآل عدس في إعلان المحكمة الشرعية")}، وتوثّق ${link("records.html#adas-court-work-douma-2025-2026", "ورود عدس في العمل القضائي بدوما")} وتقابل ${link("records.html#adas-muhammad-adnan-douma", "اسم محمد عدنان عدس في كشفَي نيسان ٢٠١٤")} مع الشواهد الأقدم للأسرة.</p>
    <h2 id="v63">الإصدار ٦٣ · البرقاوي ومحكمة دوما وقيد الانتفاع بالأرض</h2>
    <p>توثّق الدفعة ${link("records.html#barqawi-said-douma-court-household", "سعيد البرقاوي رئيس كتّاب محكمة دوما وأسماء أسرته")}، وتضيف ${link("articles/douma-family-registers.html#passage-90", "تفاصيل قيد مصطفى من دوما سنة ١٦٩٢")}، وتراجع ${link("articles/douma-rayyis-waqf.html#passage-11", "اسم دوما في إحالة إلى جامع النعيم من ناحية شوف البياض")}.</p>
    <h2 id="v62">الإصدار ٦٢ · الساعور في محكمة دوما وشواهد دوما والنشابية والباب</h2>
    <p>تفهرس الدفعة ${link("records.html#saour-muhammad-mahmud-ahmad-court", "محمدًا ومحمودًا المنسوبَين إلى أحمد الساعور في وثائق محكمة دوما")} وتقابل ${link("records.html#saour-muhammad-abdu-douma-veterinarian", "ورود الطبيب محمد عبدو الساعور في أخبار الباب")} و${link("records.html#saour-abdu-salim-douma-nashabiya", "عبدو سليم الساعور بين بند دوما وخبر مزرعة قرب النشابية")}.</p>
    <h2 id="v61">الإصدار ٦١ · وهبة وقشوع وأحمد الدومي في وثائق المدينة وتراجمها</h2>
    <p>تقابل الدفعة ${link("records.html#wahba-adnan-douma-physician", "رسمَي اسم الطبيب عدنان وهبة ووهبي")}، وتعيّن ${link("records.html#qashou-malik-muhammad-douma-2014", "صلة مالك محمد قشوع بمدينة دوما")} و${link("articles/douma-qashou-family.html#passage-41", "شاهد العمل المحلي في سيرة علي قشوع")}. وتوثّق ${link("articles/douma-family-registers.html#passage-87", "الشيخين المشتركين في ترجمتي أحمد وحمزة الدومي")}.</p>
    <h2 id="v60">الإصدار ٦٠ · قشوع في محاكم مدينة دوما وأدلتها المهنية</h2>
    <p>تقابل الدفعة ${link("records.html#qashou-salah-douma", "سند تبليغ وإخطار تنفيذ يسمّيان صلاح الدين قشوع محاميًا")}، وتوثّق ${link("articles/douma-qashou-family.html#passage-35", "قرابةً ومواليد في دوما من إعلان قضائي")} و${link("records.html#qashou-yasser-douma-pharmacy", "ورود ياسر قشوع في أدلة صيدليات المدينة")}. وتضيف ${link("records.html#qashou-bashir-douma-2016", "كشفًا عن بشير قشوع سنة ٢٠١٦")} و${link("articles/douma-qashou-family.html#passage-39", "شهادة عن حفظ سجلات أمانة دوما")}.</p>
    <h2 id="v59">الإصدار ٥٩ · البيسواني ووهبة في وثائق دوما</h2>
    <p>تفهرس الدفعة ${link("records.html#baysawani-imad-wahba-douma-kinship", "خؤولة عارف وهبة لعماد البيسواني كما وردت في خبر دوما")}، وتقابل ${link("records.html#baysawani-abu-imran-name-variants", "صيغتَي اسم أبي عمران البيسواني")}. وتزيد شواهد ${link("records.html#baysawani-ghiyath-douma", "غياث رفيق البيسواني في الهلال الأحمر")} و${link("records.html#baysawani-subhiya-ahmad-douma", "صبحية أحمد البيسواني في كشف سنة ٢٠١٥")}.</p>
    <h2 id="v58">الإصدار ٥٨ · آل خبيّة وجمعية الصحة الخيرية في دوما</h2>
    <p>تضيف الدفعة ${link("records.html#khbayya-subhi-abdallah-muhannad-douma", "بطاقة صبحي عبد الله خبيّة وابنه مهند")} وتقابل ${link("articles/douma-hajja-and-family-names.html#passage-8", "شاهدَي مولد أحد حاملي لقب خبيّة في دوما سنة ١٩٧٦")}. وتفهرس ${link("records.html#douma-health-charity-toukhi-2012", "جمعية الصحة الخيرية واختلاف صيغ اسم مديرها من آل الطوخي")}.</p>
    <h2 id="v57">الإصدار ٥٧ · حمزة الدومي ومنصور الطوخي نزيل الصابونية</h2>
    <p>تعيّن الدفعة ${link("records.html#toukhi-mansur-satuhi-sabuniyya", "اسم منصور بن علي الطوخي وموضع إقامته في دمشق")} وتقابل ${link("articles/douma-family-profiles.html#passage-45", "اسمه باسم منصور بن عبد الرزاق المصري")} وتوثّق ${link("articles/douma-family-registers.html#passage-86", "صحبته لحمزة بن يوسف الدومي في حج ١٠٥٩ هـ")}.</p>
    <h2 id="v56">الإصدار ٥٦ · الطوخي والحسكي في شواهد دوما</h2>
    <p>تفهرس الدفعة ${link("records.html#toukhi-rashid-aminah-douma-household", "رواية بيت رشيد الطوخي وآمنة الحسكي")} وتراجع ${link("articles/douma-family-profiles.html#passage-45", "روايتَي انتقال الأسرة إلى دوما وورود اسم منصور الطوخي")}، وتعيّن ${link("records.html#toukhi-yusuf-abd-al-aziz-douma", "صيغة يوسف عبد العزيز الطوخي في وثائق المدينة")}. وتضم التوسعة تحديثَي قشوع وعلوش وبدران من الدفعتين السابقتين.</p>
    <h2 id="v55">الإصدار ٥٥ · بيتا علوش قرب مسجد زين وتمييز شيخَي دوما</h2>
    <p>تقابل الدفعة ${link("articles/douma-family-profiles.html#passage-40", "تسلسل الأسماء في روايتَي فرع علوش")} وتضيف ${link("records.html#alloush-hasan-muhammad-douma", "بطاقة الشيخ حسن ومحمد بن محمود علوش قرب مسجد زين")}. وتوضح ${link("articles/douma-family-profiles.html#passage-42", "الفاصل الزمني بين مصطفى الدوماني الأزهري ومصطفى بدران جدّ عبد القادر")}.</p>
    <h2 id="v54">الإصدار ٥٤ · قشوع في دوما بين المولد والمصاهرة والعمل العام</h2>
    <p>تقابل الدفعة ${link("articles/douma-qashou-family.html#passage-28", "شاهدين رسميين يذكران مولد حامل للقب في دوما سنة ١٩٧٢")}، وتراجع ${link("articles/douma-qashou-family.html#passage-29", "اختلاف صيغ القرابة في شواهد ملك قشوع وعثمان بللة")}، وتتتبع ${link("records.html#qashou-mustafa-douma-public-life", "ورود مصطفى قشوع في دوما والغوطة الشرقية")} و${link("articles/douma-qashou-family.html#passage-31", "أسماء أخرى خارج البند المعيّن لدوما")}.</p>
    <h2 id="v53">الإصدار ٥٣ · عبيد والعبيد وتراجم أسر سقبا</h2>
    <p>تقابل الدفعة ${link("articles/douma-families.html#passage-30", "ورود العبيد بين الشيفونية ودوما")} وتعيّن ${link("records.html#ubayd-faris-said-douma-2014", "صيغة فارس سعيد عبيد في أخبار المدينة")}. وتضيف ${link("articles/ghouta-family-histories.html#passage-14", "صيغ الأسماء والقرابة في خمس تراجم من سقبا")}.</p>
    <h2 id="v52">الإصدار ٥٢ · مصاهرات الساعور والسليك وعيون ودلوان</h2>
    <p>تضيف الدفعة ${link("records.html#saour-huna-naaman-slik-douma", "زواج هنى الساعور من نعمان السليك")} و${link("records.html#slik-adnan-uyun-household-douma", "بيت عدنان السليك ونهى عيون")} و${link("records.html#dalwan-fatimah-halima-granddaughter-douma", "قرابة فاطمة حليمة بحفيدتها من آل دلوان")}. وتقابل ${link("articles/douma-family-profiles.html#passage-39", "ورود اسم أحمد الساعور في كشوف مختلفة")} وتضيف ${link("records.html#ballala-ghassan-samir-douma-2013", "صيغة غسان سمير بلله في كشف دوما")}.</p>
    <h2 id="v51">الإصدار ٥١ · آل طه ودفاتر دوما والمرج</h2>
    <p>تضيف الدفعة ${link("records.html#taha-sobhi-khalil-grandson", "صلة صبحي طه بجدّه خليل")}، وتعيّن ${link("articles/douma-family-registers.html#passage-83", "البلدات التي شملها جرد دائرة دوما العقارية")} و${link("records.html#samir-taameh-douma-court-2015", "أمر تعيين سمير طعمة في محكمة دوما")}، وتربط ${link("articles/douma-marj-families.html#passage-19", "الريحان وجديدة المرج بتركة قاسم آغا في ١٦٨٩")}.</p>
    <h2 id="v50">الإصدار ٥٠ · أسماء من قشوع في سجلات دوما المعاصرة</h2>
    <p>تقابل الدفعة ${link("articles/douma-qashou-family.html#passage-25", "شواهد زكريا ومحمود قشوع")} وتعيّن ${link("records.html#qashou-ali-abu-imad-douma-2013", "علي قشوع أبا عماد في تقرير دوما سنة ٢٠١٣")}، مع فصل مواضع الورود التي تتشابه فيها الأسماء والكنى.</p>
    <h2 id="v49">الإصدار ٤٩ · بيوت بللة وشواهد قشوع</h2>
    <p>توثّق الدفعة ${link("records.html#ballala-hamza-abdullah-douma", "أبوّة عبد الله بللة لحمزة")} و${link("records.html#ballala-kasem-osama-yomna-douma", "أبوّة كاسم بللة لأسامة ويمنى")}، وتقابل ${link("articles/douma-qashou-family.html#passage-23", "تشابه الأسماء في كشوف ٢٠١٤ و٢٠١٦")} و${link("articles/douma-qashou-family.html#passage-24", "مواضع ورود اسم بللة بين دوما ومسرابا")}. وتضيف ${link("records.html#qashou-douma-families", "التقرير المقابل لاسم وليد قشوع")}.</p>
    <h2 id="v48">الإصدار ٤٨ · المصاهرة بين قشوع وبللة</h2>
    <p>تقابل الدفعة ${link("records.html#qashou-malak-uthman-ballala-douma", "أمومة ملك قشوع لعثمان بللة وورودها زوجةً من آل بللة")}، وتضيف ${link("articles/douma-qashou-family.html#passage-18", "صيغة عثمان علي بللة في وثيقة محلية لاحقة")} و${link("articles/douma-qashou-family.html#passage-20", "شاهدين عن عدنان وعبد الرحمن قشوع في دوما")}.</p>
    <h2 id="v47">الإصدار ٤٧ · ملفات دوما في فهارس نانت</h2>
    <p>تضبط الدفعة ${link("articles/administrative-scales.html#passage-3", "مدى قيد قضاء دمشق ودوما")}، وتعيّن ${link("articles/administrative-scales.html#passage-6", "دراسات أقضية لواء دمشق")} و${link("articles/administrative-scales.html#passage-7", "نشرات دوما الأسبوعية في ١٩٤١–١٩٤٢")}. وتضيف ${link("articles/population-units.html#passage-7", "تقدير سكان تجمّع دوما لسنة ١٩٤٣")} ومراجع أقدم ${link("articles/douma-qashou-family.html#passage-17", "لتقصّي أسماء أسر المدينة ومنها قشوع")}.</p>
    <h2 id="v46">الإصدار ٤٦ · عائلة قشوع في مدينة دوما</h2>
    <p>تضيف الدفعة ${link("articles/douma-qashou-family.html", "دراسة عائلة قشوع في دوما")}. وتوثّق ${link("records.html#qashou-malak-uthman-ballala-douma", "أمومة ملك قشوع لعثمان بللة")}، وتضبط ${link("records.html#qashou-muhammad-umar-ubayd-douma", "اسم محمد عمر قشوع الملقب عبيد")}، وتقابل ${link("articles/douma-qashou-family.html#passage-11", "ورود الاسم في القريتين وفلسطين ولبنان")}.</p>
    <h2 id="v45">الإصدار ٤٥ · النعسان وبدران وخزانة الدرة</h2>
    <p>تضيف الدفعة ${link("articles/douma-families.html#passage-25", "شهادة بدران الصريحة عن جدّه لأمّه")}، وتوثّق ${link("records.html#naasan-mustafa-majd-douma", "أبوّة مصطفى محمود النعسان لمجد الدين في دوما")} و${link("records.html#naasan-hamza-ahmad-douma-2011", "صيغة حمزة أحمد النعسان الدوماني")}. وتقابل ${link("articles/douma-families.html#passage-26", "صيغ صاحب خزانة الدرة")}، وتعيّن ${link("articles/douma-families.html#passage-27", "أحمد عبيد الدمشقي من صفحة عنوان التهذيب")}.</p>
    <h2 id="v44">الإصدار ٤٤ · فروع الساعور وبدران والطوخي</h2>
    <p>توثّق الدفعة ${link("records.html#saour-umar-amer-douma-kinship", "جدودة عمر الساعور لعامر علي")}، وتفصّل ${link("records.html#badran-khalil-muhammad-douma-household", "عمود أسماء خليل بن محمد بدران")}، وتضيف ${link("records.html#badran-toukhi-douma-household-2015", "صلة زوجية وبنوّة لأسرة من بدران والطوخي")}. وتضيف شاهدًا على ${link("articles/douma-family-profiles.html#passage-34", "مجالس عبد الله علوش في جامع التوحيد")}.</p>
    <h2 id="v43">الإصدار ٤٣ · مخطوط بدران وموضع بتوانة وشواهد الساعور</h2>
    <p>تضيف الدفعة ${link("articles/douma-family-profiles.html#passage-27", "رقم حفظ ديوان بدران بخطّه")}، وتقابل ${link("articles/douma-family-profiles.html#passage-29", "اسم قائمقام دوما في الديوان وقراءته في ختم عربين")}، وتوثق ${link("records.html#saour-muhammad-abu-hudhayfa-douma", "منشأ محمد الساعور أبي حذيفة في المدينة")}، وتعيّن ${link("articles/douma-family-profiles.html#passage-31", "بتوانة السنديانة وبتوانة الغربية في مخطط دوما")}.</p>
    <h2 id="v42">الإصدار ٤٢ · سوق دوما ووقف الريس ومقابلة قيود داريا</h2>
    <p>تعيّن الدفعة ${link("articles/douma-rayyis-waqf.html#passage-8", "دكاكين سوق دوما ومعصرة دبس في وقف آل الريس")}، وتضبط ${link("articles/douma-rayyis-waqf.html#passage-9", "قيدَي حمّام داريا وأسماء المشتري والمورِّثة")}، وتضيف ${link("articles/douma-family-registers.html#passage-81", "إحالة إلى مراسلة قنصلية عن أملاك قضاء دوما")}.</p>
    <h2 id="v41">الإصدار ٤١ · آل تقي الدين ونقابة أشراف دوما</h2>
    <p>تعيّن الدفعة ${link("articles/douma-family-registers.html#passage-77", "محمد أديب الحصني وياسين علمي تقي الدين زاده في سجل وظائف نقابة أشراف القضاء")}، وتقابل نسب محمد أديب وموطن مولده بالتراجم. وتضيف ${link("articles/douma-family-registers.html#passage-79", "إحالة إلى ملف تعيين مفتٍ حنبلي في دوما")}.</p>
    <h2 id="v40">الإصدار ٤٠ · أُسر في سجلات الغوطة وإمام جامع الساعور</h2>
    <p>تضيف الدفعة ${link("articles/douma-family-registers.html#passage-73", "قيودًا تسمّي آباء وورثة في حديدة التركمان وكفر بطنا")}، و${link("articles/douma-family-registers.html#passage-76", "جدولًا يعيّن موضع الجربا والشيفونية في نطاق دوما وريفها")}، و${link("records.html#khalil-ahmad-zahra-saour", "شاهدًا يسمّي إمام جامع الساعور في دوما سنة ٢٠١٢")}.</p>
    <h2 id="v39">الإصدار ٣٩ · فرع بدران وشواهد من سجلات دمشق والغوطة</h2>
    <p>تستكمل الدفعة ${link("articles/douma-family-profiles.html#passage-19", "توثيق فرع محمد وإسماعيل بدران في مدينة دوما")}، وتضيف شواهد عن عمر وإبراهيم بدران، ومجالس عبد الله علوش، وصيغة اسم فايز علي الساعور في وثيقة محلية. وتضيف ${link("articles/douma-family-registers.html#passage-70", "وظائف إسماعيل بن رضا الغزي ودعوى تركة من كفر بطنا")}، مع بيان الشواهد المطلوبة لمطابقة الأسماء.</p>
    <h2 id="v38">الإصدار ٣٨ · أسر في سجلات المرج ودوما</h2>
    <p>تضيف الدفعة ${link("articles/douma-marj-families.html#passage-14", "ابني طالب النحاس في قرية بلا وأسماء طاحونة المرج")}، وتستكمل ${link("articles/douma-family-registers.html#passage-68", "تراجم فرع الغزي")} قبل مطابقتها مع حولية قضاء دوما. وتعيّن ${link("articles/douma-rayyis-waqf.html#passage-7", "إحالتين جديدتين إلى حمّامات دوما وداريا")}.</p>
    <h2 id="v37">الإصدار ٣٧ · الحجة والموهباني وأسماء من دوما</h2>
    <p>تضيف الدفعة ${link("articles/douma-hajja-and-family-names.html", "شواهد الحجة والموهباني وخبيّة والبيسواني")}، وتقابل الأسماء الواردة في دوما بقراءة عريضة من حمص سنة ١٩٠١. وتبيّن مواضع الأسماء المختلفة في وثيقتَي الموهباني المؤرختين في ٢٠١٢ و٢٠١٧.</p>
    <p>وتتوسّع ${link("articles/douma-family-profiles.html#passage-14", "دراسة بدران وعلوش والساعور")} بمقدمة عبد القادر بدران، وشاهدين عن محمد مصطفى علوش، وتوثيق اسم جامع الساعور في المدينة.</p>
    <p>وتضمّ ${link("articles/douma-families.html#passage-21", "ترجمة ابن الزرّار الدومي الدمشقي")} و${link("articles/ghouta-waqf-jerusalem.html#passage-7", "شهادة نظارة ستّ الملوك")}، وتبيّن سبب إبقاء عقد زواج ورد فيه اسم دوما قيد المطابقة الجغرافية.</p>
    <h2 id="v36">الإصدار ٣٦ · فرع بوبس وكتاتيب دوما</h2>
    <p>يتتبّع الإصدار ${link("articles/douma-teaching-households.html", "أجيالًا من الشامي وعبد المجيد وأسماء معلّمين في كتاتيب دوما")}، ويقابل ذكر جامع عبيد في الصحافة بتعيين موضعه في مسرابا في توثيقين ميدانيين.</p>
    <h2 id="v35">الإصدار ٣٥ · بدران وعلوش والساعور</h2>
    <p>يفصّل الإصدار ${link("articles/douma-family-profiles.html", "شواهد ثلاثة فروع عائلية في مدينة دوما")}، ويقابل صيغة نسب بدران ورواية مولده بالطبعات والإحالات المتاحة. ويوثّق أجيالًا من علوش، ويفرّق في قيود الساعور بين بلدية المدينة وقرية الجربا وشواهد الإقامة في دوما.</p>
    <h2 id="v34">الإصدار ٣٤ · وقف آل الريس والحمّام والمعاصر</h2>
    <p>يضيف الإصدار ${link("articles/douma-rayyis-waqf.html", "قيدَي وقف محمد بن محمد الريس وإجارة حمّام وقف الجامع الكبير")}، ويقابلهما مع شواهد محلية عن الحمّامين وجامع الريس. ويفهرس اسم صالحة بنت أحمد الخياط ومحمد بن عبد القادر في معاملات مديرا.</p>
    <h2 id="v33">الإصدار ٣٣ · إرث الجيلاني وأوقاف آل العابد وأُسرة قائمقام دوما</h2>
    <p>يضيف الإصدار ${link("articles/douma-gilani-midhat-households.html", "عريضة فوزية بنت فارسي الجيلاني وخبر زواج أحمد مدحت من بدرية في دوما")}، وأسماء الولدين هاجر وطارق، وإحالة إلى ملف نائب القضاء محمد أفندي. ويستكمل ${link("articles/abid-douma-court-records.html#passage-8", "توثيق فرع أحمد عزت العابد")} بذكر بهيّة المرادي وأولادها في مصادر الأوقاف.</p>
    <h2 id="v32">الإصدار ٣٢ · آل العابد وأسماء من محاكم قضاء دوما</h2>
    <p>تضيف الدفعة ${link("articles/abid-douma-court-records.html", "نسب فرع مصطفى يمني العابد وإحالة أملاك والي الموصل في قرى القضاء")}، وقيد أعشار البلالية بأسماء مصطفى العلبي ومحمد علي دياب ومحل بابيلي وشركائه. وتضيف ${link("articles/abid-douma-court-records.html#passage-7", "دعوى مختاري دوما وحرستا وعربيل بشأن نهر تورا")}. وتعيّن نوع ثلاثة من الدفاتر بالرجوع إلى فهرس سجلات التجارة.</p>
    <h2 id="v31">الإصدار ٣١ · المرداوي وأسماء من محكمة تجارة دمشق</h2>
    <p>تضيف الدفعة ${link("articles/douma-mardawi-commerce.html", "نسب سليمان المرداوي وانتقاله مع عياله إلى دوما")}، وأسماء محمد بن عبده وإستير بنت شمعون ويوسف فارحي من نقل عن سجلَّي محكمة التجارة. وتبين ${link("records.html#yusuf-farhi-damascus-1891", "موضع المقارنة مع اسم فارحي في قيد ١٨٧٣")}.</p>
    <h2 id="v30">الإصدار ٣٠ · آل التغلبي ومِلك في دوما</h2>
    <p>تضيف الدفعة ${link("articles/douma-taghlebi-families.html", "شاهدًا على مِلك عبد القادر التغلبي في قرية دوما")}، ورقم مخطوط ثبَته، ومقارنة صيغ النسب وقرابات في بيوت التغلبي والرجيحي والمزّي بدمشق.</p>
    <h2 id="v29">الإصدار ٢٩ · آل البارودي والعلمي وأسماء من دوما</h2>
    <p>تنشر الدفعة ${link("articles/douma-baroudi-families.html", "أحد عشر مدخلًا من مذكرات فخري البارودي")}. وتضيف دار الأسرة في دوما، ونسب فخري من جهة أبيه وأمه نظيرة العلمي، ومواضع أملاك أبيه في الغوطة كما يرويها، ومعلميه وأسماء من مجالس البلدة.</p>
    <h2 id="v28">الإصدار ٢٨ · أسر قضاة دوما وشواهد تعيينهم</h2>
    <p>تفهرس الدفعة ${link("articles/douma-family-registers.html#passage-58", "نيابة زاهد الإلچي وإسماعيل غزّي زاده ورئاسة حسن الأسطواني للكتّاب")} من صور سالنامات ١٣١٦–١٣١٨ هـ. وتضيف ${link("articles/douma-family-registers.html#passage-63", "أسماء أسلاف عبد الفتاح الأسطواني وصلات عائلتَي الإلچي والملوحي بمحكمة دوما")} من التراجم والمذكرات والقرار المنشور.</p>
    <h2 id="v27">الإصدار ٢٧ · أسماء وحصص في قيد دار القصر</h2>
    <p>تضيف الدفعة ${link("articles/douma-dar-alqasr-court.html#passage-5", "قراءة حصة النصف في دار القصر وذكر كنعان بك ورجب بك")}، وتفهرس صلة زواج مراد بك واسم شعبان بك في بيان الحدود. لكل قراءة موضع محدد في الصورة.</p>
    <h2 id="v26">الإصدار ٢٦ · دار القصر وأسماء الأسر المجاورة</h2>
    <p>تضيف الدفعة ${link("articles/douma-dar-alqasr-court.html", "صورة قيد دار القصر في قرية دوما وقراءته")}. وتفهرس عبد الله الملكي ومراد بك وأولاد عبد الرحمن وأولاد الحاج يوسف الخطاب، وتحدّد سطر كل اسم في الصورة المنشورة من سجل محكمة دمشق.</p>
    <h2 id="v25">الإصدار ٢٥ · دفتر ١٥٣٥ وقيود المحاكم وعائلات دوما</h2>
    <p>تضيف الدفعة ${link("articles/douma-tahrir-1535.html#passage-7", "قراءة داود بن محمود وموضعين إضافيين لاسم محمود")} من صورة دفتر التحرير، وتعيّن اسم الأب إبراهيم في خانتين أخريين. بلغ المحصّل أربعة عشر اسمًا لصاحب الخانة من اثنتين وأربعين خانة، منها ست قراءات مع اسم الأب.</p>
    <p>تستكمل الدفعة ${link("articles/douma-family-registers.html#passage-50", "أسماء آباء صالح طه الدوماني")} من فهرس دار الكتب، وتقابل أدواره في البلدية والمعارف والتجارة بالسجلات والتراجم. وتضيف شاهدين عن ${link("articles/douma-family-registers.html#passage-51", "مفتي دوما عثمان نوري الخطيب وصبحي الخطيب")} في مرسوم ١٩٤٧ وكتاب إداري من ١٩٤٨.</p>
    <p>تضيف أيضًا ${link("articles/douma-family-registers.html#passage-53", "ست بطاقات من قيود الغريفة وقرحتا والأبرشية")}. تذكر القيود عابدة بنمرت وبلقيس بنت كيوان باشا وحسين بن مصطفى أوضه باشا وأبناء علي ياياباشي، وتعيّن مواضع المعاملات في المرج والغوطة.</p>
    <h2 id="v24">الإصدار ٢٤ · عوائل حرستا ومسرابا</h2>
    <p>تضيف الدفعة ${link("articles/harasta-misraba-families.html", "اثنتي عشرة بطاقة من تراجم حرستا ومسرابا")}، منها الأسرة الأشجعية في خبر سماع سنة ٣٣٨ هـ، وفرع ابن الحرستاني في قضاء دمشق وخطابتها، وزينب بنت محمد، وأبو الحسن أحمد المسرابي بصيغتي اسمه. ويبيّن ملف ${link("articles/douma-tura-court.html#passage-2", "محضر قسمة مياه تورا")} الصلة الموثّقة بين دومة وحرستا ومسرابا.</p>
    <h2 id="v23">الإصدار ٢٣ · أُسر زملكا وكفر بطنا في تراجم الغوطة</h2>
    <p>تضيف الدفعة ${link("articles/ghouta-family-histories.html", "إحدى عشرة بطاقة أسرية من زملكا وكفر بطنا")}، بينها ذرية حفص الأزدي، وابن خطيب زملكا، وفرع الذهبي من جهة صالحة، وآل النميري وابن الجمال. وتثبت موضع وصف دوما وأوقاف الغوطة في طبعة «ضرب الحوطة»، وتعيّن إحالة ياقوت إلى جزء حديث دومة ومسرابا والقصر.</p>
    <h2 id="v22">الإصدار ٢٢ · عائلات الغوطة في قيود الوقف وأسماء من دوما</h2>
    <p>تضيف الدفعة ${link("articles/ghouta-waqf-jerusalem.html", "أسماء في أوقاف الغوطة ودمشق من سجلَّي القدس ٥٦ و١٣٤")}، ومنها عروس بنت هارون بن عبد العزيز وورثة مروان في حمورية وابن الأقرع في عين ترما. وتضيف ثلاث قراءات اسمية من ${link("articles/douma-tahrir-1535.html#passage-5", "دفتر تحرير دوما لعام ١٥٣٥")}.</p>
    <h2 id="v21">الإصدار ٢١ · آل الأسطواني والشامي والسيد وخزام</h2>
    <p>تضيف الدفعة ${link("articles/douma-family-registers.html#passage-45", "حوليتَي قضاء دوما للسنوات ١٣١٢–١٣١٤ هـ")}، وفيهما شاهد على نيابة عبد الحميد الأسطواني بالوكالة وأسماء في المحكمة والبلدية والنفوس والمعارف. وتوثق ${link("articles/douma-family-registers.html#passage-47", "أسماء آباء أحمد صالح الشامي ومحمود السيد")}، وتبيّن صلة ${link("articles/douma-marj-families.html#passage-13", "فرع كفر سجنا من آل خزام بحرّان العواميد")} في رواية أبي الهدى الصيادي.</p>
    <h2 id="v20">الإصدار ٢٠ · أسماء الشهود والقضاة في محاضر دوما</h2>
    <p>تضيف الدفعة ${link("articles/douma-tura-court.html", "محضر مياه دومة وحرستا")} المثبت سنة ٦٤٨ هـ، بأسماء الشهود الأربعة وعمودَي اسم القاضيين اللذين يذكرهما المحضر. وتوثّق ${link("articles/douma-family-registers.html#passage-41", "نيابة زاهد الإلچي وقرارات تعيين قضاة دوما عام ١٩٢٣")}. وتضيف أسماء من ${link("articles/douma-family-registers.html#passage-44", "حولية المحكمة والبلدية والنفوس لعام ١٣١٥ هـ")}.</p>
    <h2 id="v19">الإصدار ١٩ · الدرة وعدس في محكمة دمشق</h2>
    <p>تعيد الدفعة قراءة ${link("articles/douma-family-registers.html#passage-1", "صدر قيد محكمة دمشق عام ١٨٧٣")} من صورة أكبر، وتضبط اسم محمد بن محمود الدرة وتفهرس ${link("articles/douma-family-registers.html#passage-40", "أحمد بن عدنان عدس ومحمد بن محمد عدس")}. وتضيف أربع خانات مقروءة بالاسم الشخصي في ${link("articles/douma-tahrir-1535.html#passage-5", "دفتر تحرير دوما عام ١٥٣٥")}.</p>
    <h2 id="v18">الإصدار ١٨ · آل الفاتك وآل خزام وآل الجيلاني</h2>
    <p>تقابل الدفعة إحالة وصفي زكريّا بنص «الروض البسام»، وتضيف ${link("articles/douma-marj-families.html#passage-9", "خبر مصاهرة آل الفاتك وآل خزام قرب حرّان العواميد")}. كما تفهرس ذكر آل الجيلاني في عذراء، وتقابل روايتي الجملان في الغوطة وسلمية.</p>
    <h2 id="v17">الإصدار ١٧ · أسماء وقرابات في مرج الغوطة</h2>
    <p>تفهرس الدفعة أربعة عشر اسمًا أو مجموعة أو أسرة في ${link("articles/douma-marj-families.html", "مرج الغوطة ومحيط قضاء دوما")} من نسخة مصوّرة لطبعة «عشائر الشام» عام ١٩٤٧، بينها أسرة ظاهر المسعود وآل النمير. وتربط الأسماء بمواضعها في المصدر وتبيّن حدود الروايات عن أصل الجماعات.</p>
    <h2 id="v16">الإصدار ١٦ · صورة مخطوط ونسب مشاركين في مقابلة وقف دوما</h2>
    <p>تضيف الدفعة ملف ${link("articles/douma-tawwabin-waqf.html", "نسخة التوابين الموقوفة في جامع الحنابلة")} مع صورة خاتمة الظاهرية ٥٦٠٣ ونقل تقييد المقابلة. وتفهرس أدوار محمد المبارك وتوفيق الأيوبي وفيض الله الأفغاني، مع إحالات النسب التي تُصرّح باسمَي الأب والجدّ.</p>
    <h2 id="v15">الإصدار ١٥ · نسب نائب دوما وأسماء من حوليتَي ١٢٩٨ و١٣٠٠ هـ</h2>
    <p>يضيف الإصدار ${link("records.html#yearbook-sadr-al-din-naib", "نسب عبد القادر صدر الدين")} مع شواهد تولّيه القضاء الشرعي في دوما، ويفهرس ${link("articles/douma-family-registers.html#passage-35", "أسماء في المحكمة والبلدية والطابو")} وديوان مصطفى الشرقاوي. ويسجّل ${link("articles/ottoman-school-1912.html#passage-5", "ذكر رشدية دوما ومعلّمها في حولية ١٢٩٨ هـ")}.</p>
    <h2 id="v14">الإصدار ١٤ · أسماء دوما في ثلاث حوليات عثمانية</h2>
    <p>يفهرس الإصدار ${link("articles/douma-family-registers.html#passage-31", "الأسماء في حوليات ١٣٠٤–١٣١٠ هـ")}، ومنها علي الدرة وفارس ومصطفى چيچكلي والشيخ عبد المجيد الريس وموظفو النفوس. ويتيح ${link("compare.html?first=douma-population-1304&second=douma-population-1918", "مقارنة جدولَين للنفوس")} أولهما لقضاء دوما وثانيهما للقصبة.</p>
    <h2 id="v13">الإصدار ١٣ · قيدَا قرابة وفهرس رشدية دوما الكامل</h2>
    <p>يكتمل فهرس ${link("articles/ottoman-school-1912.html#passage-4", "طلاب رشدية دوما لعام ١٩١٢")} بخمسة وعشرين موضعًا. وتضاف أسماء من ${link("articles/douma-qada-schools-1895.html#passage-6", "كشف ابتدائية التل لسنة ١٨٩٥")}، مع ${link("articles/douma-family-registers.html#passage-29", "قيدَي محكمة دمشق في تل الكردي وحرستا")} وفيهما شواهد على الأبوة والوصاية.</p>
    <h2 id="v12">الإصدار ١٢ · أسماء من سجلات المحكمة والمدارس</h2>
    <p>تضيف هذه الدفعة ${link("articles/douma-family-registers.html#passage-23", "ثلاثة قيود من القرن السابع عشر تخصّ دوما")}، مع شاهد على أوقاف العمرية في نطاقها. وتفهرس ${link("articles/douma-qada-schools-1895.html", "أسماء من جدولي ابتدائيتي حرستا وعربين")} في قضاء دوما سنة ١٨٩٥، مع موضع كل اسم وقراءة الأبوة كما وردت في كشف حرستا.</p>
    <h2 id="v11">الإصدار ١١ · عوائل دوما في التراجم وخزائن الكتب</h2>
    <p>تنشر هذه الدفعة ${link("articles/douma-families.html#passage-11", "قرابات وأسماء من معجم البلدان ويوميات ابن كنان وتراجم أهل دوما")}. وتضيف جدّ بدران لأمه أحمد النعساني، وعبد الغني بن إبراهيم الدرة، وثلاثة أجيال من آل عودة. وتعرض ${link("articles/douma-tahrir-1535.html#passage-5", "متابعة دفتر ١٥٣٥")} المواضع المضبوطة وإحالات الدفاتر الموازية.</p>
    <h2 id="v10">الإصدار ١٠ · قرابات موثّقة وأسماء في البلدية والنفوس</h2>
    <p>تضم ${link("records.html#families", "بطاقات العائلات والأسماء")} فرع بكري خيتي، وحمزة بن سليم الحنفي، وخليل بن صالح طه، وثلاثة أجيال في اسم حمزة الدومي. وتضيف ${link("articles/douma-family-registers.html#passage-12", "متابعة السجلات")} أسماء من محكمة الصلح والنفوس وبلدية دوما، ومن أوقاف الجامع الكبير والجربا، ومثالًا على قراءة دفتر النفوس في مرج السلطان.</p>
    <h2 id="v9">الإصدار ٩ · أسماء دوما في السجلات</h2>
    <p>تضيف هذه الدفعة ${link("articles/douma-tahrir-1535.html", "دفتر تحرير دوما لعام ١٥٣٥")} و${link("articles/douma-family-registers.html", "قيود المحكمة والنفوس والأوقاف")}. وتشمل صفحة محكمة دمشق التي تذكر الدرة عام ١٨٧٣، وثلاث حوليات لولاية سورية، وكشف قصبة دوما عام ١٩١٨، وقرارات تسمّي أفرادًا من عائلتَي حليمة وحافظ حلمي.</p>
    <h2 id="v8">الإصدار ٨ · عوائل دوما وأسماؤها</h2>
    <p>يتوسّع ${link("records.html#families", "فهرس العائلات والأسماء")} بإحالات إلى تراجم بدران والخطيب الرحيباني وآل الشطي، وجدول الرشدية، ورواية هيئة دوما في ١٩٢٥. يعرض ${link("articles/douma-families.html", "ملف العوائل")} ما تثبته الشواهد عن القرابة والمكان والعمل.</p>
    <h2 id="v7">الإصدار ٧ · متابعة قيد التحقيق</h2>
    <p>رُوجعت جميع المسائل المفتوحة وأضيفت روابط من ${link(studyPage, "كل مسألة")} إلى المواد المحرّرة. من الشواهد المحققة مرسوم مقطع الترام لعام ١٩٣٣، ومسار السكة والمياه في ورقة ١٩٤١، وجدول التعداد الحكومي، وقائمة رشدية دوما العثمانية.</p>
    <p>يتتبع ملف ${link("articles/great-mosque-evidence.html", "الجامع الكبير")} خبر نقش بوري مؤرخ بسنة ٥٣١ هـ ويبيّن ما يحتاج إلى شاهد مستقل لإثبات وقف مملوكي. وسُجّل اختلاف تفسير نسبة عبد الله الدومي وما ثبت من إقامته في بيروت.</p>
    <h2 id="v6">الإصدار ٦ · التوسّع الموسوعي</h2>
    <p>توسّعت ${link("archive.html", "الموسوعة")} في الحقب السبع، مع بحث عن درجة الصلة بدوما وتغطية المجالات التسعة. تشمل الإضافات شواهد الترام والحدود الإدارية والسكان قبل الحرب، والأغباني والمدارس والنزوح والزراعة في الغوطة.</p>
    <p>يفصل الأرشيف بين وصف مشروع خط الترام وبين تأريخ تشغيله، وبين أرقام المدينة وأرقام المركز الإداري، وبين زمن خبر دُومة وزمن تدوينه. يبيّن ${link(studyPage, "جدول تغطية البحث")} مواضع النقص وأسئلتها.</p>
    <h2 id="v5">الإصدار ٥ · الذاكرة المصوّرة والشفوية</h2>
    <p>أتاحت ${link("memory.html", "الذاكرة")} تسع بطاقات للصور والخرائط والشهادات، مع مقارنة المشاهد وقراءة تفريغ الشهادة من الجهة الحافظة. تظهر حقوق كل مادة بجوارها.</p>
    <p>${link("https://github.com/dr1abooda-svg/douma-history/commit/709ccfdecb9a41ab2f1bdb982afe0ff81b4182fb", "تغيير الإصدار في GitHub")}</p>
    <h2 id="v4">الإصدار ٤ · مكتبة الوثائق وأدوات الباحث</h2>
    <p>أتاحت ${link("documents.html", "المكتبة")} قراءة ثمانية شواهد ومقارنتها ونسخ إحالاتها العلمية. شملت المقارنات الاستدلال على الريّ والنقل والحدود وتحول العمران.</p>
    <p>${link("https://github.com/dr1abooda-svg/douma-history/commit/10173b880a663545de635433d70fe9a94bd8e7d9", "تغيير الإصدار في GitHub")}</p>
    <h2 id="v3">الإصدار ٣ · البحث وربط السجلات</h2>
    <p>أُطلق ${link("search.html", "البحث المتقدّم")} مع مرشّحات المكان والحقبة والموضوع والتوثيق، و${link("records.html", "بطاقات أسماء وأسر")} ترتبط بالشواهد والمقالات والأماكن.</p>
    <p>${link("https://github.com/dr1abooda-svg/douma-history/commit/72e59c546865efce7626a2d16dbb783a60d353e7", "تغيير الإصدار في GitHub")}</p>
    <h2 id="v2">الإصدار ٢ · الخريطة والخط الزمني</h2>
    <p>بدأت ${link("map.html", "الخريطة")} بخمسة أماكن، وبدأ ${link("timeline.html", "الخط الزمني")} بعشرة أحداث وشواهد. تظهر الأحداث التقريبية بعلامات مميزة، ويقود كل سجل إلى مرجعه.</p>
    <p>${link("https://github.com/dr1abooda-svg/douma-history/commit/37d21bebe5b4cd4f5461c6a28fbd4ce6619c8ad7", "تغيير الإصدار في GitHub")}</p>
    <h2 id="v1">الإصدار ١ · الموسوعة وقاعدة المصادر</h2>
    <p>بدأت الموسوعة بتسعة مقالات وثلاث عشرة بطاقة مصدر وستة أسئلة مفتوحة، مع فهرس للحقب والموضوعات ومسار من الفقرة إلى شاهدها.</p>
    <p>يتواصل فحص سجلات العهدين المملوكي والعثماني، ووثائق النقل والإحصاء، والشواهد الأقدم على الاستيطان. تعرّف على ما يحتاج إلى دليل إضافي في ${link(studyPage, "قيد التحقيق")}.</p>
    <p>${link("https://github.com/dr1abooda-svg/douma-history/commit/820e7f5df91713edf4ce0ff4c267841ff2dc4114", "تغيير الإصدار في GitHub")}</p>
  </article></div>`);

const identifiers = values => values.every(value => /^[a-z][a-z0-9-]*$/.test(value));
if (!identifiers([...articles.map(article => article.id), ...Object.keys(topics), ...Object.keys(eras), ...Object.keys(sources)])) {
  throw new Error("Invalid archive identifier");
}
if (new Set(articles.map(article => article.id)).size !== articles.length) throw new Error("Duplicate article");
for (const article of articles) {
  if (!eras[article.era] || !article.paragraphs.length || article.topics.some(topic => !topics[topic])
      || !connectionLabels[article.connection ?? "direct"] || !articlePlaces[article.id]?.length
      || articlePlaces[article.id].some(place => !placeById[place])
      || article.related?.some(id => id === article.id || !articles.some(item => item.id === id))) {
    throw new Error(article.id);
  }
  for (const [, source, locator, scope] of article.paragraphs) {
    if (!sources[source] || !locator || (scope && !connectionLabels[scope])) throw new Error(`Unresolved citation or connection: ${article.id}`);
  }
}
for (const source of Object.values(sources)) {
  if (new URL(source.url).protocol !== "https:") throw new Error(source.url);
  if (source.image) await readFile(resolve(root, "assets", source.image));
}
for (const question of inquiries) {
  if (!eras[question.era] || !topics[question.topic] || question.sources.some(id => !sources[id])
      || (question.article && !articles.some(article => article.id === question.article))) throw new Error(question.id);
}
for (const event of Object.values(eventById)) {
  if (!sources[event.source] || !eras[event.era] || !topics[event.topic]
      || event.from > event.to || event.places.some(id => !placeById[id])
      || !articles.some(article => article.id === event.article)) throw new Error(event.id);
}
if (new Set(records.map(record => record.id)).size !== records.length) throw new Error("Duplicate record");
for (const record of records) {
  if (!recordSections.some(section => section.type === record.type) || !eras[record.era]
      || record.places.some(id => !placeById[id]) || record.topics.some(id => !topics[id])
      || (record.connection && !connectionLabels[record.connection])
      || record.relations.some(relation => !sources[relation.source] || !relation.locator)) throw new Error(record.id);
}
for (const witness of witnesses) {
  if (!sources[witness.source] || !witness.locator) throw new Error(witness.id);
  if (witness.image) await readFile(resolve(root, "assets", witness.image));
}
for (const pair of comparisons) {
  if (!witnessById[pair.left] || !witnessById[pair.right] || pair.left === pair.right) throw new Error(pair.id);
}
for (const item of memories) {
  if (!placeById[item.place] || !memoryTypes[item.type] || item.articles.some(id => !articles.some(article => article.id === id))) {
    throw new Error(item.id);
  }
  if (item.file) await readFile(resolve(root, "assets", item.file));
}
for (const pair of memoryPairs) {
  if ([...pair.entries, ...(pair.extra ? [pair.extra] : [])].some(id => !memoryById[id])) throw new Error(pair.title);
}

const sitemapUrls = [...manifest.keys()].map(path => site + (path === "index.html" ? "" : path));
manifest.set("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map(url => `  <url><loc>${url}</loc></url>`).join("\n")}
</urlset>\n`);
manifest.set("sitemap.txt", sitemapUrls.join("\n") + "\n");

const checkOnly = process.argv.includes("--check");
for (const [path, contents] of manifest) {
  const target = resolve(root, path);
  if (checkOnly) {
    if ((await readFile(target, "utf8")).replaceAll("\r\n", "\n") !== contents) throw new Error(`Regenerate ${path}`);
  } else {
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, contents, "utf8");
  }
}
console.log(`${checkOnly ? "Verified" : "Built"} ${manifest.size} files and ${articles.length} articles.`);
