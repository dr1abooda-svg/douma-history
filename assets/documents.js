(() => {
  "use strict";

  function enableCopy(container) {
    for (const button of container.querySelectorAll("button.copy-citation")) {
      const citation = button.parentElement.querySelector(".citation-text");
      const status = button.parentElement.querySelector(".citation-status");
      button.hidden = false;
      button.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(citation.textContent);
          status.textContent = "نُسخت الإحالة.";
        } catch {
          const selection = window.getSelection();
          const range = document.createRange();
          range.selectNodeContents(citation);
          selection.removeAllRanges();
          selection.addRange(range);
          status.textContent = "حُدّد النص للنسخ.";
        }
      });
    }
  }

  const form = document.getElementById("compare-form");
  if (!form) {
    enableCopy(document);
    return;
  }
  const area = document.getElementById("comparison");
  const note = document.getElementById("comparison-note");
  const pairs = JSON.parse(document.getElementById("comparison-data").textContent);
  const first = form.elements.first;
  const second = form.elements.second;
  const template = id => document.getElementById("witness-" + id);
  const param = new URLSearchParams(location.search);
  first.value = template(param.get("first")) ? param.get("first") : pairs[0].left;
  second.value = template(param.get("second")) ? param.get("second") : pairs[0].right;

  function compare(persist) {
    if (first.value === second.value) {
      note.textContent = "اختر شاهدين مختلفين للمقارنة.";
      area.replaceChildren();
      return;
    }
    const selected = [first.value, second.value];
    const pair = pairs.find(entry => selected.includes(entry.left) && selected.includes(entry.right));
    note.textContent = pair?.note ?? "راجع تاريخ كل شاهد وموضعه وحدود الاستدلال به قبل المقارنة.";
    area.replaceChildren(...selected.map(id => template(id).content.cloneNode(true)));
    enableCopy(area);
    if (persist) {
      const url = new URL(location.href);
      url.searchParams.set("first", selected[0]);
      url.searchParams.set("second", selected[1]);
      history.replaceState(null, "", url);
    }
  }

  form.addEventListener("submit", event => { event.preventDefault(); compare(true); });
  compare(false);
})();
