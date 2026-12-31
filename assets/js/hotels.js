/* Hotels by destination: only stays with free rooms on EVERY night are shown. */
(function (RR) {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const el = { form: $("#hotel-form"), dest: $("#h-dest"), inD: $("#h-in"), outD: $("#h-out"), rooms: $("#h-rooms"), guests: $("#h-guests"), out: $("#h-results"), head: $("#h-head") };
  if (!el.form) return;

  el.dest.innerHTML = RR.destinations.map((d) => `<option value="${d.slug}">${RR.esc(d.name)}, ${RR.esc(d.country)}</option>`).join("");
  const today = RR.today();
  el.inD.min = today;
  el.inD.value = RR.qs("in") || RR.addDays(today, 14);
  el.outD.value = RR.qs("out") || RR.addDays(el.inD.value, 3);
  if (RR.qs("dest")) el.dest.value = RR.qs("dest");
  el.guests.value = RR.qs("guests") || "2";
  el.rooms.value = RR.qs("rooms") || String(Math.ceil((Number(el.guests.value) || 1) / 2));

  function nextAvailable(slug, n, rooms) {
    for (let k = 1; k <= 60; k++) {
      const ci = RR.addDays(el.inD.value, k), co = RR.addDays(ci, n);
      if (RR.hotelsAvailable(slug, ci, co, rooms).length) return { ci, co };
    }
    return null;
  }

  function search() {
    if (el.outD.value <= el.inD.value) el.outD.value = RR.addDays(el.inD.value, 1);
    el.outD.min = RR.addDays(el.inD.value, 1);
    const d = RR.destBySlug(el.dest.value);
    const n = RR.nights(el.inD.value, el.outD.value);
    const rooms = Math.max(1, Number(el.rooms.value) || 1);
    const guests = Math.max(1, Number(el.guests.value) || 1);
    const list = RR.hotelsAvailable(d.slug, el.inD.value, el.outD.value, rooms);
    el.head.textContent = `${d.name} · ${RR.prettyDate(el.inD.value)} → ${RR.prettyDate(el.outD.value)} · ${n} night${n === 1 ? "" : "s"} · ${rooms} room${rooms > 1 ? "s" : ""}`;
    el.out._list = list; el.out._n = n; el.out._rooms = rooms; el.out._guests = guests;

    if (!list.length) {
      const nxt = nextAvailable(d.slug, n, rooms);
      el.out.innerHTML = `
        <div class="empty-state glass">
          <h3>No stays in ${RR.esc(d.name)} for these dates</h3>
          <p>Hotels with no free room on any of these nights are removed. Try different dates or a different room count.</p>
          ${nxt ? `<button type="button" class="btn btn-gold" data-jump-in="${nxt.ci}" data-jump-out="${nxt.co}">Jump to next available: ${RR.prettyDate(nxt.ci)}</button>` : ""}
          <a class="btn btn-outline" href="packages.html?dest=${d.slug}">See ${RR.esc(d.name)} packages</a>
        </div>`;
      return;
    }

    el.out.innerHTML = list.map((h) => {
      const total = h.nightUsd * n * rooms;
      return `
      <article class="result-card glass">
        <div class="result-row">
          <div>
            <div style="font-size:18px"><strong>${RR.esc(h.name)}</strong> <span style="color:#ffab45">${"★".repeat(h.stars)}</span></div>
            <div class="muted">Rating ${h.rating} / 5 · ${RR.esc(d.name)}</div>
          </div>
          <div class="result-price"><span data-price-usd="${total}">${RR.fmt(total)}</span><small>${RR.fmt(h.nightUsd)} / night / room</small></div>
        </div>
        <p class="hotel-address">${RR.esc(h.address)}</p>
        <p class="hotel-description">${RR.esc(h.description)}</p>
        <div class="tags">${h.amenities.map((a) => `<span class="tag">${RR.esc(a)}</span>`).join("")}</div>
        <a class="hotel-detail-link" href="hotel-detail.html?id=${encodeURIComponent(h.id)}&in=${el.inD.value}&out=${el.outD.value}&rooms=${rooms}&guests=${guests}">Explore hotel details <span aria-hidden="true">↗</span></a>
        <div class="result-foot">
          <span class="badge-ok">Sample inventory · ${h.roomsLeft} room${h.roomsLeft > 1 ? "s" : ""} shown</span>
          <button type="button" class="btn btn-gold" data-hotel="${h.id}">Add stay to trip</button>
        </div>
      </article>`;
    }).join("");
  }

  el.form.addEventListener("submit", (e) => { e.preventDefault(); search(); });
  [el.dest, el.inD, el.outD, el.rooms, el.guests].forEach((i) => i.addEventListener("change", search));

  el.out.addEventListener("click", (e) => {
    const j = e.target.closest("[data-jump-in]");
    if (j) { el.inD.value = j.dataset.jumpIn; el.outD.value = j.dataset.jumpOut; search(); return; }
    const b = e.target.closest("[data-hotel]");
    if (!b) return;
    const h = (el.out._list || []).find((x) => x.id === b.dataset.hotel);
    if (!h) return;
    const total = h.nightUsd * el.out._n * el.out._rooms;
    RR.cart.add({
      type: "hotel",
      title: h.name,
      date: el.inD.value,
      detail: `${RR.prettyDate(el.inD.value)} → ${RR.prettyDate(el.outD.value)} · ${el.out._n} night(s) · ${el.out._rooms} room(s) · ${el.out._guests} guest(s)`,
      totalUsd: total
    });
    RR.toast("Stay added to cart");
  });

  RR.onCurrency(search);
  search();
})(window.RR);
