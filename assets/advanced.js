(() => {
  "use strict";
  const { items, types, connectionLabels } = JSON.parse(document.getElementById("advanced-data").textContent);
  const form = document.getElementById("advanced-form");
  const result = document.getElementById("advanced-results");
  const count = document.getElementById("advanced-count");
  const inquiryGroup = document.getElementById("advanced-inquiry-group");
  const inquiryResults = document.getElementById("advanced-inquiries");
  const suggestions = document.getElementById("advanced-suggestions");
  const suggestedResults = document.getElementById("suggestion-results");
  const digits = new Intl.NumberFormat("ar");
  const names = ["q", "type", "era", "topic", "place", "evidence", "connection"];

  function tokens(text) {
    return text.toLowerCase().normalize("NFKC").replace(/\p{M}|ـ/gu, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/[٠-٩۰-۹]/g, digit => String("٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹".indexOf(digit) % 10))
      .split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  }

  const index = items.map(item => ({
    ...item,
    heading: tokens(item.title).join(" "),
    terms: new Set(tokens([item.title, item.summary, item.keywords].join(" "))),
  }));

  function node(tag, text, style) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (style) element.className = style;
    return element;
  }

  function card(item) {
    const entry = node("article", "", "entry");
    const title = node("h2", "", "search-title");
    const link = node("a", item.title);
    link.href = item.path;
    title.append(link);
    entry.append(node("p", types[item.type], "overline"), title,
      node("p", item.summary), node("p", [item.evidence, connectionLabels[item.connection]].filter(Boolean).join(" · "), "entry-meta"));
    return entry;
  }

  function render(updateURL = true) {
    const selected = Object.fromEntries(names.map(name => [name, form.elements.namedItem(name).value.trim()]));
    if (updateURL) {
      const url = new URL(location.href);
      for (const [name, value] of Object.entries(selected)) {
        if (value) url.searchParams.set(name, value);
        else url.searchParams.delete(name);
      }
      if (url.href !== location.href) history.replaceState(null, "", url);
    }
    const query = tokens(selected.q);
    const scope = index.filter(item =>
      (!selected.type || selected.type === item.type) &&
      (!selected.era || item.eras.includes(selected.era)) &&
      (!selected.topic || item.topics.includes(selected.topic)) &&
      (!selected.place || item.places.includes(selected.place)) &&
      (!selected.connection || selected.connection === item.connection) &&
      (!selected.evidence || item.evidence === selected.evidence));
    const matches = scope.filter(item => query.every(term => item.terms.has(term)))
      .sort((a, b) => Number(b.heading.includes(query.join(" "))) - Number(a.heading.includes(query.join(" "))));
    const possible = query.length ? scope.filter(item => !matches.includes(item) && query.some(term =>
      (term.length > 2 && [...item.terms].some(word => word.includes(term))) || (query.length > 1 && item.terms.has(term))))
      .slice(0, 8) : [];
    const questions = matches.filter(item => item.type === "question");
    result.replaceChildren(...matches.filter(item => item.type !== "question").map(card));
    inquiryResults.replaceChildren(...questions.map(card));
    inquiryGroup.hidden = !questions.length;
    suggestedResults.replaceChildren(...possible.map(card));
    suggestions.hidden = !possible.length;
    count.textContent = matches.length ? `النتائج ${digits.format(matches.length)}`
      : "لم تظهر نتائج مطابقة. جرّب اسمًا آخر أو أزل أحد المرشّحات.";
  }

  function restore() {
    const url = new URLSearchParams(location.search);
    for (const name of names) {
      const control = form.elements.namedItem(name);
      control.value = url.get(name) || "";
      if (control.selectedIndex === -1) control.value = "";
    }
    render(false);
  }

  form.hidden = false;
  form.addEventListener("submit", event => { event.preventDefault(); render(); });
  form.addEventListener("change", () => render());
  form.addEventListener("reset", event => {
    event.preventDefault();
    for (const name of names) form.elements.namedItem(name).value = "";
    render();
  });
  window.addEventListener("popstate", restore);
  restore();
})();
