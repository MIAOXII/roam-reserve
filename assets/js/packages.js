/* Tour packages & Umrah: date, time slot and travellers decide which departures are free. */
(function (RR) {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const root = $("#pk-root");
  if (!root) return;
  const type = root.dataset.type || "";           // "umrah" on umrah.html, "" (all) on packages.html
  const el = { form: $("#pk-form"), dest: $("#pk-dest"), date: $("#pk-date"), slot: $("#pk-slot"), pax: $("#pk-pax"), out: $("#pk-results"), head: $("#pk-head") };

  const pool = RR.packages.filter((p) => !type || p.type === type);
  const destSlugs = [...new Set(pool.map((p) => p.dest))];
  el.dest.innerHTML = `<option value="">All destinations</option>` +
    destSlugs.map((s) => { const d = RR.destBySlug(s); return `<option value="${s}">${RR.esc(d.name)}</option>`; }).join("");
  el.slot.innerHTML = Object.keys(RR.slotLabel).map((k) => `<option value="${k}">${RR.slotLabel[k]}</option>`).join("");

  el.date.min = RR.today();
  el.date.value = RR.qs("date") || RR.addDays(RR.today(), 21);
  if (RR.qs("dest") && destSlugs.includes(RR.qs("dest"))) el.dest.value = RR.qs("dest");
  el.pax.value = RR.qs("pax") || "2";

  function nextAvailable(dest, slot, pax) {
    for (let k = 1; k <= 60; k++) {
      const day = RR.addDays(el.date.value, k);
      if (RR.packagesOn(day, pax, type, dest, slot).length) return day;
    }
    return null;
  }

  function search() {
    const date = el.date.value, dest = el.dest.value, slot = el.slot.value;
    const pax = Math.max(1, Number(el.pax.value) || 1);
    const list = RR.packagesOn(date, pax, type, dest, slot);
    el.head.textContent = `${RR.prettyDate(date)} · ${pax} traveller${pax > 1 ? "s" : ""} · ${RR.slotLabel[slot]}`;
    el.out._list = list; el.out._pax = pax;

    if (!list.length) {
      const nxt = nextAvailable(dest, slot, pax);
      el.out.innerHTML = `
        <div class="empty-state glass">
          <h3>No departures on ${RR.prettyDate(date)}</h3>
          <p>No sample departure option is listed for ${pax} traveller(s). Try another date, time or destination.</p>
          ${nxt ? `<button type="button" class="btn btn-gold" data-jump="${nxt}">Jump to next available: ${RR.prettyDate(nxt)}</button>` : ""}
        </div>`;
      return;
    }

    el.out.innerHTML = `<div class="grid-cards">` + list.map((p) => {
      const d = RR.destBySlug(p.dest);
      return `
      <article class="feature-card glass">
        <span class="tag" style="align-self:flex-start">${p.type === "umrah" ? "Umrah" : "Tour"} · ${p.nights + 1} days / ${p.nights} nights</span>
        <h3>${RR.esc(p.title)}</h3>
        <p class="muted">${RR.esc(d.name)}, ${RR.esc(d.country)} · ${p.nights + 1} days / ${p.nights} nights</p>
        <p class="package-description">${p.type === "umrah" ? "A planned pilgrimage journey with accommodation and travel-support inclusions. Review hotel category, location and support details before selecting." : "A curated route with accommodation and local experiences. Review the included services and trip length before choosing."}</p>
        <div class="tags">${p.includes.map((i) => `<span class="tag">${RR.esc(i)}</span>`).join("")}</div>
        <div class="result-price" style="text-align:left"><span data-price-usd="${p.priceUsd * pax}">${RR.fmt(p.priceUsd * pax)}</span> <small style="display:inline">for ${pax} · ${RR.fmt(p.priceUsd)} each</small></div>
        <div>
          <div class="muted" style="margin-bottom:6px">Departures free on this date:</div>
          <div class="tags">${p.slots.map((t) => `<button type="button" class="btn btn-outline btn-sm" data-book="${p.id}" data-time="${t}">Add ${t} to trip</button>`).join("")}</div>
        </div>
      </article>`;
    }).join("") + `</div>`;
  }

  el.form.addEventListener("submit", (e) => { e.preventDefault(); search(); });
  [el.dest, el.date, el.slot, el.pax].forEach((i) => i.addEventListener("change", search));

  el.out.addEventListener("click", (e) => {
    const j = e.target.closest("[data-jump]");
    if (j) { el.date.value = j.dataset.jump; search(); return; }
    const b = e.target.closest("[data-book]");
    if (!b) return;
    const p = (el.out._list || []).find((x) => x.id === b.dataset.book);
    if (!p) return;
    RR.cart.add({
      type: "package",
      title: p.title,
      date: el.date.value,
      detail: `Departs ${b.dataset.time} · ${p.nights} nights · ${el.out._pax} traveller(s)`,
      totalUsd: p.priceUsd * el.out._pax
    });
    RR.toast("Package added to cart. Review the details before checkout.");
  });

  RR.onCurrency(search);
  search();
})(window.RR);
