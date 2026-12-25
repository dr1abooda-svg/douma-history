(() => {
  "use strict";
  const form = document.getElementById("memory-form");
  const count = document.getElementById("memory-count");
  const cards = [...document.querySelectorAll("[data-memory-type]")];
  const digits = new Intl.NumberFormat("ar");
  const names = ["type", "place"];

  function render(updateLocation) {
    const values = Object.fromEntries(names.map(name => [name, form.elements.namedItem(name).value]));
    if (updateLocation) {
      const url = new URL(location.href);
      for (const [name, value] of Object.entries(values)) {
        if (value) url.searchParams.set(name, value);
        else url.searchParams.delete(name);
      }
      url.hash = "";
      history.replaceState(null, "", url);
    }
    let visible = 0;
    for (const card of cards) {
      card.hidden = Boolean((values.type && card.dataset.memoryType !== values.type)
        || (values.place && card.dataset.memoryPlace !== values.place));
      if (!card.hidden) visible += 1;
    }
    count.textContent = visible ? `المواد الظاهرة ${digits.format(visible)}` : "لا توجد مواد بهذه المرشّحات.";
  }

  const params = new URLSearchParams(location.search);
  for (const name of names) {
    const field = form.elements.namedItem(name);
    field.value = params.get(name) || "";
    if (field.selectedIndex === -1) field.value = "";
  }
  form.hidden = false;
  form.addEventListener("change", () => render(true));
  form.addEventListener("reset", event => {
    event.preventDefault();
    for (const name of names) form.elements.namedItem(name).value = "";
    render(true);
  });
  render(false);
})();
