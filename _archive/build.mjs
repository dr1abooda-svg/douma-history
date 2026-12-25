import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { topics, eras, sources, articles, inquiries } from "./catalog.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const site = "https://dr1abooda-svg.github.io/douma-history/";
const release = "١";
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

const nav = [
  ["", "الرئيسية"],
  ["archive.html", "الموسوعة"],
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
    <span class="overline">${escape(eras[article.era])}</span>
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
        <div class="hero-links">${link("archive.html", "تصفّح الموسوعة")} ${link(sourcePage, "افتح دليل المصادر")}</div>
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
`);

const archiveData = articles.map(article => ({
  id: article.id,
  era: article.era,
  topics: article.topics,
  text: [
    article.title, article.summary, ...article.aliases, eras[article.era],
    ...article.topics.map(topic => topics[topic]),
    ...article.paragraphs.flatMap(([body, source]) => [body, sources[source].title]),
  ].join(" "),
}));
save("archive.html", "الموسوعة", "تصفّح مدخل دوما ومقالات المدينة والحقب والموضوعات.",
  cover("الموسوعة", "مقالات عن دوما وما يتصل بتاريخها في الغوطة ودمشق.") + `
  <section class="wrap section top-tight">
    <form class="filters" id="archive-filters" role="search" hidden>
      <label>ابحث في المقالات<input name="q" type="search" autocomplete="off" placeholder="مثلًا بساتين دوما"></label>
      <label>الموضوع<select name="topic"><option value="">كل الموضوعات</option>${Object.entries(topics).map(([id, label]) => `<option value="${id}">${label}</option>`).join("")}</select></label>
      <label>الحقبة<select name="era"><option value="">كل الحقب</option>${Object.entries(eras).map(([id, label]) => `<option value="${id}">${label}</option>`).join("")}</select></label>
      <button type="submit">بحث</button><button type="reset" class="plain">مسح المرشّحات</button>
    </form>
    <p id="result-count" class="result-count" aria-live="polite">${count(articles.length)} مقالات</p>
    <p id="empty-results" hidden>لم تظهر نتائج. جرّب كلمة أقصر أو أزل أحد المرشّحات. ${link(studyPage, "راجع الأسئلة قيد التحقيق")}.</p>
    <div class="entries" id="entries">${articles.map(article =>
      `<div data-entry="${article.id}">${articleCard(article)}</div>`).join("")}</div>
    <script type="application/json" id="search-data">${jsonText(archiveData)}</script>
    <script defer src="assets/search.js"></script>
  </section>`);

for (const article of articles) {
  const references = article.paragraphs.map(([_, source, page], index) => `<li id="ref-${index + 1}">
    ${link(sourceLink(source, "../"), sources[source].title)} <span>${escape(page)}</span>
    ${link(`#passage-${index + 1}`, "العودة إلى الفقرة", ' class="back-reference"')}
  </li>`).join("");
  save(articlePath(article), article.title, article.summary, `
  <div class="wrap article-wrap">
    ${link("../archive.html", "الموسوعة", ' class="breadcrumb"')}
    <article class="reading">
      <header>
        <div class="overline">${escape(eras[article.era])}</div>
        <h1>${escape(article.title)}</h1>
        <p class="deck">${escape(article.summary)}</p>
        <p class="entry-meta">درجة التوثيق ${escape(article.evidence)}</p>
      </header>
      ${article.paragraphs.map(([text], index) => `<p id="passage-${index + 1}">${escape(text)}
        <sup>${link(`#ref-${index + 1}`, count(index + 1), ` aria-label="إحالة ${count(index + 1)}"`)}</sup></p>`).join("")}
      <section class="references"><h2>الإحالات</h2><ol>${references}</ol></section>
      <div class="tags">${article.topics.map(topic => link(`../archive.html?topic=${topic}`, topics[topic])).join("")}</div>
    </article>
  </div>`, "archive.html");
}

save(sourcePage, "المصادر", "دليل الشواهد المستخدمة في أرشيف دوما، مع بيانات الطبعات والجهات الحافظة.",
  cover("المصادر", "كل بطاقة تحدّد موضعًا يمكن الرجوع إليه وتربط بالمقالات التي تستند إليه.") + `
  <section class="wrap section top-tight source-list">
  ${Object.entries(sources).map(([id, source]) => {
    const used = articles.filter(article => article.paragraphs.some(([, citation]) => citation === id));
    return `<article class="source-record" id="${id}">
      <div><div class="overline">${escape(source.kind)} · ${escape(source.language)}</div>
        <h2>${escape(source.title)}</h2><p class="source-author">${escape(source.author)}</p>
        ${source.original ? `<p dir="ltr" class="original">${escape(source.original)}</p>` : ""}
      </div><div>
        <p class="citation">${escape(source.reference)}</p><p>${escape(source.note)}</p>
        ${link(source.url, "افتح المصدر")}
        ${used.length ? `<p class="related">ورد في ${used.map(article => link(articlePath(article), article.title)).join("، ")}</p>` : ""}
      </div>
    </article>`;
  }).join("")}
  </section>`);

save(studyPage, "قيد التحقيق", "أسئلة مفتوحة في تاريخ دوما مع الشواهد المتاحة وخطوات التحقق.",
  cover("قيد التحقيق", "أسئلة بقيت مفتوحة. تبيّن كل بطاقة ما أمكن إثباته وما يحتاج إلى شاهد إضافي.") + `
  <section class="wrap section top-tight inquiry-list">
  ${inquiries.map(inquiry => `<article class="source-record" id="${inquiry.id}">
    <div><div class="overline">${eras[inquiry.era]} · ${topics[inquiry.topic]}</div><h2>${escape(inquiry.title)}</h2></div>
    <div><dl><dt>المتاح</dt><dd>${escape(inquiry.known)}</dd><dt>المطلوب للتحقّق</dt><dd>${escape(inquiry.missing)}</dd></dl>
      ${inquiry.sources.length ? `<p>الشواهد ${inquiry.sources.map(id => link(sourceLink(id), sources[id].title)).join("، ")}</p>` : ""}
    </div>
  </article>`).join("")}
  </section>`);

save("about.html", "عن الأرشيف", "نطاق الأرشيف ومنهج التوثيق والتحقيق وإتاحة المواد.", cover("عن الأرشيف", "موسوعة عربية مفتوحة للقراءة والبحث في تاريخ مدينة دوما.") + `
  <div class="wrap article-wrap"><div class="reading">
    <h2>نطاق التغطية</h2>
    <p>تتبع الموسوعة تاريخ دوما السورية من أقدم العصور حتى اليوم، وكل ما تتضح صلته بها في الغوطة ودمشق ومحيطهما. تميّز البطاقات بين المدينة والناحية والمنطقة، وتراعي اختلاف حدودها عبر الزمن.</p>
    <h2>كيفية توثيق المعلومات</h2>
    <p>تتصل الإحالة بالفقرة التي تسندها، وتحدّد موضع الشاهد. تبيّن البطاقة هل راجعنا النص أو الصورة مباشرة أم رجعنا إلى مرجع ينقل عنها. تُعرض المسائل المتعارضة أو الناقصة الدليل في ${link(studyPage, "قيد التحقيق")}، ويُحفظ لكل مادة رابط يظلّ صالحًا عند تحديثها.</p>
    <h2>المجانية وحقوق العرض</h2>
    <p>يستخدم الأرشيف المصادر المتاحة مجانًا. تُعرض مواد الأرشيف بحسب إذن أصحاب الحقوق، وتوجّه بطاقة المصدر إلى الجهة الحافظة عند اقتصار الإتاحة على الاطلاع.</p>
    <h2>المساهمات</h2>
    <p>استقبال المساهمات مغلق حاليًا. يتطلب فتحه خدمة مجانية تتيح تسجيل الدخول بحساب GitHub ومراجعة الوثائق في مساحة خاصة قبل عرضها.</p>
  </div></div>`);

save("releases.html", "الإصدارات", "تقرير نشر أرشيف دوما وتغطية كل إصدار.", cover("الإصدارات", "تغطية الدفعات المنشورة وما يخضع لمزيد من التحقيق.") + `
  <div class="wrap article-wrap"><article class="reading">
    <h2>الإصدار ${release} · الموسوعة وقاعدة المصادر</h2>
    <p>يشمل ${count(articles.length)} مقالات و${count(Object.keys(sources).length)} بطاقة مصدر و${count(inquiries.length)} أسئلة مفتوحة. يتضمن فهرسًا للحقب والموضوعات، ومسارًا من الفقرة إلى موضع الشاهد.</p>
    <p>يتواصل فحص سجلات العهدين المملوكي والعثماني، ووثائق النقل والإحصاء، والشواهد الأقدم على الاستيطان. تعرّف على ما يحتاج إلى دليل إضافي في ${link(studyPage, "قيد التحقيق")}.</p>
  </article></div>`);

const identifiers = values => values.every(value => /^[a-z][a-z0-9-]*$/.test(value));
if (!identifiers([...articles.map(article => article.id), ...Object.keys(topics), ...Object.keys(eras), ...Object.keys(sources)])) {
  throw new Error("Invalid archive identifier");
}
if (new Set(articles.map(article => article.id)).size !== articles.length) throw new Error("Duplicate article");
for (const article of articles) {
  if (!eras[article.era] || !article.paragraphs.length || article.topics.some(topic => !topics[topic])) throw new Error(article.id);
  for (const [, source, locator] of article.paragraphs) {
    if (!sources[source] || !locator) throw new Error(`Unresolved citation: ${article.id}`);
  }
}
for (const source of Object.values(sources)) {
  if (new URL(source.url).protocol !== "https:") throw new Error(source.url);
  if (source.image) await readFile(resolve(root, "assets", source.image));
}
for (const question of inquiries) {
  if (!eras[question.era] || !topics[question.topic] || question.sources.some(id => !sources[id])) throw new Error(question.id);
}

manifest.set("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...manifest.keys()].map(path => `  <url><loc>${site}${path === "index.html" ? "" : path}</loc></url>`).join("\n")}
</urlset>\n`);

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
