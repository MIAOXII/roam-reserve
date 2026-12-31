/* Flights: route + date + time slot + passengers. Only flights that are free on the chosen date are shown. */
(function (RR) {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const el = { form: $("#flight-form"), from: $("#f-from"), to: $("#f-to"), date: $("#f-date"), slot: $("#f-slot"), pax: $("#f-pax"), strip: $("#f-strip"), out: $("#f-results"), head: $("#f-head") };
  if (!el.form) return;

  el.from.innerHTML = RR.origins.map((o) => `<option value="${o.code}">${o.name} (${o.code})</option>`).join("");
  el.to.innerHTML = RR.destinations.map((d) => `<option value="${d.code}">${RR.esc(d.name)} (${d.code})</option>`).join("");
  el.slot.innerHTML = Object.keys(RR.slotLabel).map((k) => `<option value="${k}">${RR.slotLabel[k]}</option>`).join("");

  const today = RR.today();
  el.date.min = today;
  el.date.value = RR.qs("date") || RR.addDays(today, 14);
  if (RR.qs("from")) el.from.value = RR.qs("from");
  if (RR.qs("to")) el.to.value = RR.qs("to");
  el.pax.value = RR.qs("pax") || "1";

  // Count flights in the upcoming availability window so the traveller can jump to a date that has seats
  function renderStrip(from, to, slot, pax) {
    const base = el.date.value;
    let chips = "";
    for (let k = -2; k < 8; k++) {
      const day = RR.addDays(base, k);
      if (day < today) continue;
      const n = RR.flightsOn(from, to, day, pax, slot).length;
      chips += `<button type="button" class="chip${day === base ? " is-on" : ""}${n ? "" : " is-none"}" data-date="${day}">
        ${RR.shortDate(day)}<small>${n ? n + " flight" + (n > 1 ? "s" : "") : "Not available"}</small></button>`;
    }
    el.strip.innerHTML = chips;
  }

  function nextAvailable(from, to, slot, pax) {
    for (let k = 1; k <= 60; k++) {
      const day = RR.addDays(el.date.value, k);
      if (RR.flightsOn(from, to, day, pax, slot).length) return day;
    }
    return null;
  }

  function search() {
    const from = el.from.value, to = el.to.value, date = el.date.value;
    const slot = el.slot.value, pax = Math.max(1, Number(el.pax.value) || 1);
    const dest = RR.destByCode(to);
    if (from === to) { el.out.innerHTML = `<div class="notice">Departure and arrival cannot be the same.</div>`; return; }
    renderStrip(from, to, slot, pax);

    const list = RR.flightsOn(from, to, date, pax, slot);
    el.head.textContent = `${from} → ${to} · ${RR.prettyDate(date)} · ${pax} passenger${pax > 1 ? "s" : ""} · ${RR.slotLabel[slot]}`;

    if (!list.length) {
      const nxt = nextAvailable(from, to, slot, pax);
      el.out.innerHTML = `
        <div class="empty-state glass">
          <h3>No flights to ${RR.esc(dest.name)} on ${RR.prettyDate(date)}</h3>
          <p>Unavailable flights are removed from results. Pick another date from the strip above, change the time slot, or check packages for these dates.</p>
          ${nxt ? `<button type="button" class="btn btn-gold" data-jump="${nxt}">Jump to next available: ${RR.prettyDate(nxt)}</button>` : ""}
          <a class="btn btn-outline" href="packages.html?dest=${dest.slug}">See packages for ${RR.esc(dest.name)}</a>
        </div>`;
      return;
    }

    el.out.innerHTML = list.map((f) => `
      <article class="result-card glass">
        <div class="result-row">
          <div>
            <div style="font-size:18px"><strong>${f.dep}</strong> → <strong>${f.arr}</strong></div>
            <div class="muted">${RR.esc(f.airline)} · ${f.durationH}h · ${f.stops ? "1 stop" : "Non-stop"} · ${RR.esc(f.from)} → ${RR.esc(f.to)}</div>
          </div>
          <div class="result-price"><span data-price-usd="${f.priceUsd}">${RR.fmt(f.priceUsd)}</span><small>per person, one way</small></div>
        </div>
        <div class="result-foot">
          <span class="badge-ok">Sample inventory · ${RR.seatsLeft(f.id, date)} seats shown</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-gold" data-book="${f.id}" data-date="${date}" data-pax="${pax}" data-slot="${slot}">Add flight to trip</button>
          </div>
        </div>
      </article>`).join("");
    // keep latest results for the booking handler
    el.out.dataset.count = list.length;
    el.out._list = list;
    el.out._pax = pax;
  }

  el.form.addEventListener("submit", (e) => { e.preventDefault(); search(); });
  ["change"].forEach((ev) => [el.from, el.to, el.date, el.slot, el.pax].forEach((i) => i.addEventListener(ev, search)));

  el.strip.addEventListener("click", (e) => {
    const b = e.target.closest("[data-date]");
    if (!b) return;
    el.date.value = b.dataset.date;
    search();
  });

  el.out.addEventListener("click", (e) => {
    const jump = e.target.closest("[data-jump]");
    if (jump) { el.date.value = jump.dataset.jump; search(); return; }
    const btn = e.target.closest("[data-book]");
    if (!btn) return;
    const f = (el.out._list || []).find((x) => x.id === btn.dataset.book);
    if (!f) return;
    const pax = el.out._pax || 1;
    RR.cart.add({
      type: "flight",
      title: `${f.from} → ${f.to} · ${f.airline}`,
      date: btn.dataset.date,
      detail: `Departs ${f.dep}, arrives ${f.arr} · ${pax} passenger${pax > 1 ? "s" : ""}`,
      totalUsd: f.priceUsd * pax
    });
    RR.toast("Flight added to cart");
  });

  RR.onCurrency(search);
  search();
})(window.RR);
