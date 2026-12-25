(() => {
  "use strict";
  const { places, events } = JSON.parse(document.getElementById("explore-data").textContent);
  const getPlace = id => places.find(place => place.id === id);
  const getEvent = id => events.find(event => event.id === id);
  const format = new Intl.NumberFormat("ar");

  function setUrl(values) {
    const url = new URL(location.href);
    for (const [name, value] of Object.entries(values)) {
      if (value) url.searchParams.set(name, value);
      else url.searchParams.delete(name);
    }
    history.replaceState(null, "", url);
  }

  function writeControls(form, fields) {
    const query = new URLSearchParams(location.search);
    for (const name of fields) {
      const field = form.elements.namedItem(name);
      field.value = query.get(name) ?? "";
      if (field.selectedIndex === -1) field.value = "";
    }
  }

  function element(tag, value, href) {
    const node = document.createElement(tag);
    node.textContent = value;
    if (href) node.href = href;
    return node;
  }

  function numericYear(value) {
    const year = value.trim().replace(/[٠-٩۰-۹]/g, digit => String("٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹".indexOf(digit) % 10));
    return /^\d{1,4}$/.test(year) ? Number(year) : null;
  }

  function runTimeline(form) {
    const fields = ["era", "topic", "place", "from", "to"];
    const tally = document.getElementById("time-count");
    const empty = document.getElementById("time-empty");

    function render() {
      const values = Object.fromEntries(fields.map(name => [name, form.elements.namedItem(name).value.trim()]));
      const from = numericYear(values.from);
      const to = numericYear(values.to);
      const invalid = (values.from && from == null) || (values.to && to == null) || (from != null && to != null && from > to);
      let count = 0;
      for (const event of events) {
        const placeMatches = !values.place || (values.place === "unknown" ? !event.places.length : event.places.includes(values.place));
        const visible = !invalid && placeMatches && (!values.topic || values.topic === event.topic)
          && (!values.era || values.era === event.era) && (from == null || from <= event.to)
          && (to == null || to >= event.from);
        document.getElementById(event.id).hidden = !visible;
        if (visible) count += 1;
      }
      tally.textContent = invalid ? "أدخل سنوات رقمية، وضع سنة البداية قبل سنة النهاية." : `الشواهد الظاهرة ${format.format(count)}`;
      empty.hidden = count > 0 || invalid;
      setUrl(values);
    }

    writeControls(form, fields);
    form.hidden = false;
    form.addEventListener("submit", event => { event.preventDefault(); render(); });
    form.addEventListener("change", render);
    form.addEventListener("reset", event => {
      event.preventDefault();
      for (const name of fields) form.elements.namedItem(name).value = "";
      render();
    });
    render();
  }

  function runMap(form) {
    const detail = document.getElementById("map-detail");
    const markers = document.getElementById("map-markers");
    const visual = document.getElementById("map-visual");
    const stage = document.getElementById("map-stage");
    const canvas = document.getElementById("map-canvas");
    const status = document.getElementById("place-search-status");
    const map = window.doumaBasemap;
    const context = map ? canvas.getContext("2d") : null;
    const widthScale = Math.cos(33.55 * Math.PI / 180);
    const [left, bottom, right, top] = map?.bound ?? [36.25, 33.46, 36.56, 33.64];
    const center = { lon: (left + right) / 2, lat: (bottom + top) / 2 };
    const outsideBasemap = place => place.lon < left || place.lon > right || place.lat < bottom || place.lat > top;
    let viewport = { ...center, zoom: 1 };

    const normalize = value => value.toLowerCase().normalize("NFKC").replace(/\p{M}|ـ/gu, "")
      .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").trim();
    function matchedPlaces() {
      const term = normalize(form.elements.placeSearch.value);
      return places.filter(place => !term || [place.name, ...place.aliases].some(name => normalize(name).includes(term)));
    }

    function eventLinks(event) {
      const links = element("div", "");
      links.className = "tags";
      links.append(element("a", "الخط الزمني", `timeline.html#${event.id}`),
        element("a", "الشاهد", `sources.html#${event.source}`),
        element("a", "المقال", `articles/${event.article}.html`));
      for (const id of event.places) {
        const place = getPlace(id);
        if (outsideBasemap(place)) links.append(element("a", place.name, `map.html?place=${id}`));
      }
      return links;
    }

    function describe(selected, event) {
      if (event) {
        detail.replaceChildren(element("p", event.date), element("h2", event.title), element("p", event.description),
          element("p", `دقة الموضع ${event.precision}`), eventLinks(event));
      } else if (selected) {
        const eventList = element("ul", "");
        for (const item of events.filter(candidate => candidate.places.includes(selected.id))) {
          const row = element("li", "");
          const link = element("a", `${item.date} — ${item.title}`, `map.html?event=${item.id}`);
          link.addEventListener("click", click => {
            if (click.ctrlKey || click.metaKey || click.shiftKey || click.altKey) return;
            click.preventDefault();
            form.elements.event.value = item.id;
            form.elements.place.value = "";
            render(true);
          });
          row.append(link);
          eventList.append(row);
        }
        detail.replaceChildren(element("h2", selected.name), element("p", selected.about),
          element("a", "المادة المرتبطة بالمكان", `articles/${selected.article}.html`));
        if (outsideBasemap(selected)) {
          detail.append(element("p", "هذا الموضع خارج حدود خريطة الغوطة الأساسية."),
            element("a", "موقعه في المرجع الجغرافي", `https://www.geonames.org/${selected.geonames}`));
        }
        if (eventList.childElementCount) {
          detail.append(eventList, element("a", "كل شواهد المكان في الخط الزمني", `timeline.html?place=${selected.id}`));
        }
      } else {
        const intro = element("p", "اختر مكانًا أو حدثًا لقراءة الشاهد.");
        detail.replaceChildren(element("h2", "الأماكن والأحداث"), intro);
      }
    }

    function paint(selected, event, matches) {
      if (!context) return;
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const scale = Math.min((width - 25) / ((right - left) * widthScale), (height - 25) / (top - bottom)) * viewport.zoom;
      const x = lon => width / 2 + (lon - viewport.lon) * scale * widthScale;
      const y = lat => height / 2 - (lat - viewport.lat) * scale;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.fillStyle = "#e9eedc";
      context.fillRect(0, 0, width, height);
      const strokes = { motorway: "#a3864d", trunk: "#a3864d", primary: "#ae9b6d", secondary: "#c2b797", river: "#658f9a" };
      for (const kind of Object.keys(strokes).reverse()) {
        context.beginPath();
        context.lineWidth = kind === "river" ? 2 : kind === "secondary" ? .85 : 1.2;
        context.strokeStyle = strokes[kind];
        for (const [, type, line] of map.features) {
          if (type !== kind) continue;
          context.moveTo(x(line[0] / map.precision), y(line[1] / map.precision));
          for (let i = 2; i < line.length; i += 2) context.lineTo(x(line[i] / map.precision), y(line[i + 1] / map.precision));
        }
        context.stroke();
      }
      const existing = new Map([...markers.children].map(button => [button.dataset.marker, button]));
      for (const place of places) {
        let button = existing.get(place.id);
        if (!button) {
          button = element("button", place.name);
          button.type = "button";
          button.className = "marker";
          button.dataset.marker = place.id;
          button.addEventListener("click", () => {
            form.elements.place.value = place.id;
            form.elements.event.value = "";
            render(false);
          });
          markers.append(button);
        }
        const px = x(place.lon), py = y(place.lat);
        button.hidden = !matches.includes(place) || px < 12 || px > width - 12 || py < 12 || py > height - 12;
        button.style.left = px + "px";
        button.style.top = py + "px";
        const isEvent = Boolean(event?.places.includes(place.id));
        button.dataset.precision = isEvent ? event.precision : "مدينة";
        button.setAttribute("aria-pressed", String(selected?.id === place.id || isEvent));
      }
    }

    function render(recenter) {
      const selected = getPlace(form.elements.place.value);
      const event = getEvent(form.elements.event.value);
      const matches = matchedPlaces();
      if (recenter) {
        viewport = selected && !event && !outsideBasemap(selected)
          ? { lat: selected.lat, lon: selected.lon, zoom: 2 } : { ...center, zoom: 1 };
      }
      for (const row of document.querySelectorAll("[data-place-row]")) row.hidden = !matches.some(place => place.id === row.dataset.placeRow);
      status.hidden = !form.elements.placeSearch.value.trim();
      status.textContent = matches.length ? `الأماكن المطابقة ${format.format(matches.length)}` : "لم يُعثر على مكان بهذا الاسم.";
      setUrl({ place: selected?.id, event: event?.id });
      describe(selected, event);
      paint(selected, event, matches);
    }

    writeControls(form, ["place", "event"]);
    form.hidden = false;
    visual.hidden = !context;
    form.addEventListener("submit", event => event.preventDefault());
    form.elements.placeSearch.addEventListener("input", () => render(false));
    form.elements.place.addEventListener("change", () => {
      form.elements.event.value = "";
      render(true);
    });
    form.elements.event.addEventListener("change", () => {
      form.elements.place.value = "";
      render(true);
    });
    for (const link of document.querySelectorAll("[data-map-place]")) {
      link.addEventListener("click", click => {
        if (click.ctrlKey || click.metaKey || click.shiftKey || click.altKey) return;
        click.preventDefault();
        form.elements.event.value = "";
        form.elements.place.value = link.dataset.mapPlace;
        render(true);
      });
    }
    for (const button of document.querySelectorAll("[data-map-command]")) {
      button.addEventListener("click", () => {
        const shift = .035 / viewport.zoom;
        switch (button.dataset.mapCommand) {
          case "in": viewport.zoom = Math.min(viewport.zoom * 1.35, 8); break;
          case "out": viewport.zoom = Math.max(viewport.zoom / 1.35, 1); break;
          case "west": viewport.lon = Math.max(left, viewport.lon - shift); break;
          case "east": viewport.lon = Math.min(right, viewport.lon + shift); break;
          case "north": viewport.lat = Math.min(top, viewport.lat + shift); break;
          case "south": viewport.lat = Math.max(bottom, viewport.lat - shift); break;
          case "reset": viewport = { ...center, zoom: 1 }; break;
        }
        paint(getPlace(form.elements.place.value), getEvent(form.elements.event.value), matchedPlaces());
      });
    }
    if (context) new ResizeObserver(() => {
      paint(getPlace(form.elements.place.value), getEvent(form.elements.event.value), matchedPlaces());
    }).observe(stage);
    render(true);
  }

  const map = document.getElementById("map-options");
  if (map) runMap(map);
  const timeline = document.getElementById("timeline-options");
  if (timeline) runTimeline(timeline);
})();
