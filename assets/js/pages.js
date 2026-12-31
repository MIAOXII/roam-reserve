/* Landing hero estimate, special fares, destinations grid, contact form */
(function (RR) {
  "use strict";
  const $ = (s) => document.querySelector(s);

  // Reusable card renderers
  RR.destCard = (d) => `
    <article class="dest-card glass">
      <div class="dest-media" style="${d.img ? `background-image:url('${d.img}')` : ""}"><span class="dest-code">${RR.esc(d.code)}</span></div>
      <div class="dest-body">
        <h3>${RR.esc(d.name)}</h3>
        <p class="muted">${RR.esc(d.country)} · from <span data-price-usd="${d.from}">${RR.fmt(d.from)}</span></p>
        <p>${RR.esc(d.blurb)}</p>
        <div class="dest-links">
          <a class="btn btn-outline" href="flights.html?to=${d.code}">Flights</a>
          <a class="btn btn-outline" href="hotels.html?dest=${d.slug}">Hotels</a>
          <a class="btn btn-outline" href="packages.html?dest=${d.slug}">Packages</a>
        </div>
      </div>
    </article>`;

  RR.fareCard = (f) => `
    <article class="fare-card glass${f.featured ? " is-featured" : ""}">
      <div class="fare-media"><img src="${f.img}" alt="${RR.esc(f.alt)}" loading="lazy" /></div>
      <p class="fare-route">${RR.esc(f.from)} – ${RR.esc(f.to)}</p>
      <h3 class="fare-city">${RR.esc(f.to)}</h3>
      <p class="fare-meta">${RR.esc(f.cls)}</p>
      <div class="fare-price" data-price-usd="${f.priceUsd}">${RR.fmt(f.priceUsd)}</div>
      <a class="btn btn-gold fare-btn" href="flights.html?from=${f.fromCode}&to=${f.toCode}">Check flights for my dates</a>
    </article>`;

  // ---------- Landing hero ----------
  function initHero() {
    const dest = $("#hero-dest");
    if (!dest) return;
    const inp = $("#hero-in"), out = $("#hero-out");
    const origin = $("#hero-origin"), method = $("#hero-method");
    const minus = $("#hero-minus"), plus = $("#hero-plus");
    const reserve = $("#hero-reserve");
    const status = $("#hero-status"), alt = $("#hero-alt-wrap"), altBtn = $("#hero-alt");
    let guests = 2;

    dest.innerHTML = RR.destinations.map((d) => `<option value="${d.slug}">${RR.esc(d.name)}, ${RR.esc(d.country)}</option>`).join("");
    const t = RR.today();
    inp.min = t;
    inp.value = RR.addDays(t, 30);
    out.value = RR.addDays(t, 35);

    // Next date window (same night count) where at least one stay is free
    function nextAvailable(slug, n, rooms) {
      for (let k = 0; k < 60; k++) {
        const ci = RR.addDays(RR.today(), 1 + k);
        const co = RR.addDays(ci, n);
        if (RR.hotelsAvailable(slug, ci, co, rooms).length) return { ci, co };
      }
      return null;
    }

    function update() {
      const d = RR.destBySlug(dest.value);
      if (out.value <= inp.value) out.value = RR.addDays(inp.value, 1);
      out.min = RR.addDays(inp.value, 1);
      const n = RR.nights(inp.value, out.value);
      const rooms = Math.ceil(guests / 2);
      const stays = RR.hotelsAvailable(d.slug, inp.value, out.value, rooms);

      $("#hero-dest-title").textContent = d.name;
      $("#hero-count").textContent = guests;
      $("#hero-guests").textContent = `${guests} guest${guests > 1 ? "s" : ""} · ${n} night${n === 1 ? "" : "s"}`;

      const price = $("#hero-price");
      const q = `dest=${d.slug}&in=${inp.value}&out=${out.value}&guests=${guests}`;
      const selectedMethod = method.value;
      alt.hidden = true;
      status.className = "card-status is-on";
      if (selectedMethod === "separate") {
        const est = stays.length ? Math.round(Math.min(...stays.map((s) => s.nightUsd)) * n * rooms + d.from * 0.35 * guests) : 0;
        price.dataset.priceUsd = est;
        price.textContent = est ? RR.fmt(est) : "See options";
        status.textContent = `● ${stays.length} sample stay option(s)`;
        reserve.textContent = "Choose a flight first";
        reserve.href = `flights.html?from=${origin.value}&to=${d.code}&date=${inp.value}&pax=${guests}`;
      } else if (selectedMethod === "package") {
        const options = RR.packagesOn(inp.value, guests, "tour", d.slug, "any");
        const estimate = options.length ? Math.min(...options.map(p => p.priceUsd)) * guests : 0;
        price.dataset.priceUsd = estimate;
        price.textContent = estimate ? RR.fmt(estimate) : "See options";
        status.textContent = `● ${options.length} sample package option(s)`;
        reserve.textContent = "Explore tour packages";
        reserve.href = `packages.html?dest=${d.slug}&date=${inp.value}&pax=${guests}`;
      }
    }

    dest.addEventListener("change", update);
    origin.addEventListener("change", update);
    method.addEventListener("change", update);
    inp.addEventListener("change", update);
    out.addEventListener("change", update);
    minus.addEventListener("click", () => { if (guests > 1) { guests--; update(); } });
    plus.addEventListener("click", () => { guests++; update(); });
    altBtn.addEventListener("click", () => {
      const d = RR.destBySlug(dest.value);
      const n = Math.max(1, RR.nights(inp.value, out.value));
      const f = nextAvailable(d.slug, n, Math.ceil(guests / 2));
      if (f) { inp.value = f.ci; out.value = f.co; update(); RR.toast(`Next available: ${RR.prettyDate(f.ci)}`); }
      else RR.toast("No stays free in the next 60 days. Try a package.");
    });
    update();
  }

  // ---------- Home: destination & fare previews ----------
  function initHome() {
    const d = $("#home-dests");
    if (d) d.innerHTML = RR.destinations.slice(0, 6).map(RR.destCard).join("");
    const f = $("#home-fares");
    if (f) f.innerHTML = RR.fares.map(RR.fareCard).join("");
  }

  // ---------- Destinations page ----------
  function initDestinations() {
    const el = $("#dest-grid");
    if (!el) return;
    const q = (RR.qs("q") || "").toLowerCase();
    const list = RR.destinations.filter((x) => !q || (x.name + x.country).toLowerCase().includes(q));
    el.innerHTML = list.length ? list.map(RR.destCard).join("") : `<div class="empty-state glass"><h3>No destination matched "${RR.esc(q)}"</h3><p>Try a country or city name.</p></div>`;
    const s = $("#dest-search");
    if (s) s.value = RR.qs("q") || "";
  }

  // ---------- Contact form (saved locally until a backend is connected) ----------
  function initContact() {
    const form = $("#contact-form");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const msg = {
        name: $("#c-name").value.trim(), email: $("#c-email").value.trim(),
        topic: $("#c-topic").value, message: $("#c-message").value.trim(), at: new Date().toISOString()
      };
      if (!msg.name || !msg.email || !msg.message) { $("#c-status").className = "form-msg err"; $("#c-status").textContent = "Please fill name, email and message."; return; }
      RR.store.set("roam_messages", [...RR.store.get("roam_messages", []), msg]);
      $("#c-status").className = "form-msg ok";
      $("#c-status").textContent = "Your demo feedback has been saved in this browser only. No email was sent.";
      form.reset();
    });
  }

  // Rotating editorial messages (not fabricated customer reviews)
  const quoteTrack = $("#testimonial-track");
  if (quoteTrack) {
    const slides = [...quoteTrack.children];
    let active = 0, timer = null;
    const count = $("#testimonial-count");
    const show = (next) => {
      active = (next + slides.length) % slides.length;
      quoteTrack.style.transform = `translateX(-${active * 100}%)`;
      if (count) count.textContent = `${String(active + 1).padStart(2,"0")} / ${String(slides.length).padStart(2,"0")}`;
    };
    const restart = () => { if (timer) clearInterval(timer); timer = setInterval(() => show(active + 1), 5200); };
    $("#testimonial-next")?.addEventListener("click", () => { show(active + 1); restart(); });
    $("#testimonial-prev")?.addEventListener("click", () => { show(active - 1); restart(); });
    const area = quoteTrack.closest(".testimonials-section");
    area?.addEventListener("mouseenter", () => { if (timer) clearInterval(timer); });
    area?.addEventListener("mouseleave", restart);
    area?.addEventListener("focusin", () => { if (timer) clearInterval(timer); });
    area?.addEventListener("focusout", restart);
    show(0); restart();
  }

  // Rotating illustrative traveller-note previews. Clearly labelled as samples, not verified reviews.
  const reviewList = $("#traveller-review-list");
  if (reviewList) {
    const samples = [
      { text: "Having the destination, flight and hotel options together made comparing the journey feel much simpler.", place: "Hunza, Pakistan" },
      { text: "I liked being able to open each hotel and check its facilities and location before deciding.", place: "Istanbul, Türkiye" },
      { text: "The package details made it easier to understand the itinerary and what was included.", place: "Dubai, UAE" },
      { text: "Browsing destinations first helped me narrow down where I wanted to go.", place: "Skardu, Pakistan" },
      { text: "A clear overview of flights and stays is a useful starting point for any holiday.", place: "Bangkok, Thailand" }
    ];
    for (let i = samples.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [samples[i], samples[j]] = [samples[j], samples[i]]; }
    let index = 0;
    const render = () => {
      const item = samples[index];
      reviewList.innerHTML = `<article class="traveller-review"><span class="quote-mark">“</span><p>${RR.esc(item.text)}</p><strong>Sample traveller</strong><small>${RR.esc(item.place)} · Example note</small></article>`;
    };
    render();
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(() => { index = (index + 1) % samples.length; render(); }, 5600);
  }

  initHero();
  initHome();
  initDestinations();
  initContact();
})(window.RR);
