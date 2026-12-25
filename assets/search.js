(() => {
  "use strict";
  const form = document.getElementById("archive-filters");
  const catalog = JSON.parse(document.getElementById("search-data").textContent);
  const rows = new Map([...document.querySelectorAll("[data-entry]")].map(row => [row.dataset.entry, row]));
  const count = document.getElementById("result-count");
  const empty = document.getElementById("empty-results");
  const format = new Intl.NumberFormat("ar");

  function normalize(value) {
    return value.toLowerCase().normalize("NFKC").replace(/\p{M}|ـ/gu, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/[٠-٩]/g, digit => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
      .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  }

  const indexed = catalog.map(entry => ({ ...entry, searchable: normalize(entry.text) }));
  const fields = ["q", "topic", "era", "connection"];

  function readUrl() {
    const params = new URLSearchParams(location.search);
    for (const name of fields) {
      const field = form.elements.namedItem(name);
      field.value = params.get(name) ?? "";
      if (field.value === "" || field.selectedIndex === -1) field.value = "";
    }
  }

  function render() {
    const terms = normalize(form.elements.q.value).split(" ").filter(Boolean);
    const topic = form.elements.topic.value;
    const era = form.elements.era.value;
    const connection = form.elements.connection.value;
    let total = 0;
    for (const item of indexed) {
      const matches = (!topic || item.topics.includes(topic)) && (!era || item.era === era)
        && (!connection || item.connection === connection)
        && terms.every(term => item.searchable.includes(term));
      rows.get(item.id).hidden = !matches;
      if (matches) total += 1;
    }
    count.textContent = `النتائج ${format.format(total)}`;
    empty.hidden = total > 0;
  }

  function saveUrl() {
    const url = new URL(location.href);
    for (const name of fields) {
      const value = form.elements.namedItem(name).value.trim();
      if (value) url.searchParams.set(name, value);
      else url.searchParams.delete(name);
    }
    if (url.href !== location.href) history.replaceState(null, "", url);
    render();
  }

  readUrl();
  render();
  form.hidden = false;
  form.addEventListener("submit", event => {
    event.preventDefault();
    saveUrl();
  });
  form.addEventListener("change", saveUrl);
  form.addEventListener("reset", event => {
    event.preventDefault();
    for (const name of fields) form.elements.namedItem(name).value = "";
    saveUrl();
  });
  window.addEventListener("popstate", () => {
    readUrl();
    render();
  });
})();
