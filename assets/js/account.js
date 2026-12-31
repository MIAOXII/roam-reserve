/* Dashboard (saved demo requests & trips) and Checkout (local demo flow). Login required. */
(function (RR) {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const uid = () => "RR-" + Math.random().toString(36).slice(2, 8).toUpperCase();

  // ---------- Dashboard ----------
  function initDashboard() {
    const root = $("#dash-root");
    if (!root || !RR.requireLogin()) return;
    const s = RR.session();
    $("#dash-name").textContent = s.name.split(" ")[0];
    $("#dash-email").textContent = s.email;

    function render() {
      const all = RR.store.get("roam_bookings", []).filter((b) => b.owner === s.email);
      const trips = RR.store.get("roam_trips", []).filter((t) => t.owner === s.email);
      $("#dash-stat-b").textContent = all.filter((b) => b.status === "Demo request").length;
      $("#dash-stat-t").textContent = trips.length;
      $("#dash-stat-c").textContent = RR.cart.get().length;

      $("#dash-bookings").innerHTML = all.length ? all.slice().reverse().map((b) => `
        <article class="result-card glass">
          <div class="result-row">
            <div><span class="tag">${RR.esc(b.type)}</span> <strong style="margin-left:6px">${RR.esc(b.title)}</strong>
              <div class="muted">${RR.esc(b.detail || "")}${b.date ? " · " + RR.prettyDate(b.date) : ""}</div></div>
            <div class="result-price"><span data-price-usd="${b.totalUsd}">${RR.fmt(b.totalUsd)}</span><small>Ref ${b.ref}</small></div>
          </div>
          <div class="result-foot">
            <span class="${b.status === "Demo request" ? "badge-ok" : "muted"}">● ${RR.esc(b.status)}</span>
            ${b.status === "Demo request" ? `<button type="button" class="btn btn-danger btn-sm" data-cancel="${b.ref}">Remove demo record</button>` : ""}
          </div>
        </article>`).join("") : `<div class="empty-state glass"><h3>No bookings yet</h3><p>Search flights, stays or packages and checkout to see them here.</p><a class="btn btn-gold" href="flights.html">Search flights</a></div>`;

      $("#dash-trips").innerHTML = trips.length ? trips.slice().reverse().map((t) => `
        <article class="feature-card glass">
          <h3>${RR.esc(t.name)}</h3>
          <p class="muted">${RR.esc(RR.destBySlug(t.dest)?.name || t.dest)} · ${t.days.length} day(s) · ${t.pax} traveller(s)</p>
          <p>${t.days.map((d, i) => `Day ${i + 1}: ${d.items.length} item(s)`).join(" · ")}</p>
          <div class="result-price" style="text-align:left"><span data-price-usd="${t.totalUsd}">${RR.fmt(t.totalUsd)}</span></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-danger btn-sm" data-del-trip="${t.id}">Delete</button></div>
        </article>`).join("") : `<div class="empty-state glass"><h3>No saved trips</h3><p>Your selected bookings will appear here.</p><a class="btn btn-gold" href="destinations.html">Explore destinations</a></div>`;
    }

    root.addEventListener("click", (e) => {
      const c = e.target.closest("[data-cancel]");
      if (c && confirm("Remove this local demo record?")) {
        const list = RR.store.get("roam_bookings", []);
        const b = list.find((x) => x.ref === c.dataset.cancel);
        if (b) b.status = "Cancelled";
        RR.store.set("roam_bookings", list);
        RR.toast("Demo record removed. No real booking or refund was involved.");
        render();
      }
      const d = e.target.closest("[data-del-trip]");
      if (d && confirm("Delete this saved trip?")) {
        RR.store.set("roam_trips", RR.store.get("roam_trips", []).filter((t) => t.id !== d.dataset.delTrip));
        render();
      }
    });
    RR.onCurrency(render);
    render();
  }

  // ---------- Checkout ----------
  function initCheckout() {
    const root = $("#co-root");
    if (!root || !RR.requireLogin()) return;
    const s = RR.session();
    $("#co-name").value = s.name;
    $("#co-email").value = s.email;

    function render() {
      const items = RR.cart.get();
      $("#co-count").textContent = items.length;
      $("#co-items").innerHTML = items.length ? items.map((i) => `
        <div class="item">
          <div><strong>${RR.esc(i.title)}</strong><small>${i.date ? RR.prettyDate(i.date) + " · " : ""}${RR.esc(i.detail || "")}</small></div>
          <div style="display:flex;gap:8px;align-items:center"><span data-price-usd="${i.totalUsd}">${RR.fmt(i.totalUsd)}</span>
          <button type="button" class="btn btn-sm btn-danger" data-rm="${i.cid}">Remove</button></div>
        </div>`).join("") : `<div class="empty-state glass"><h3>Your cart is empty</h3><p>Add flights, stays or packages first.</p><a class="btn btn-gold" href="flights.html">Start searching</a></div>`;
      $("#co-total").textContent = RR.fmt(RR.cart.totalUsd());
      $("#co-total").dataset.priceUsd = RR.cart.totalUsd();
      $("#co-pay").disabled = !items.length;
    }

    $("#co-items").addEventListener("click", (e) => {
      const b = e.target.closest("[data-rm]");
      if (b) { RR.cart.remove(b.dataset.rm); render(); }
    });

    $("#co-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const items = RR.cart.get();
      const msg = $("#co-msg");
      if (!items.length) { msg.className = "form-msg err"; msg.textContent = "Your cart is empty."; return; }
      if (!$("#co-name").value.trim() || !$("#co-phone").value.trim()) { msg.className = "form-msg err"; msg.textContent = "Please enter passenger name and phone."; return; }
      const list = RR.store.get("roam_bookings", []);
      const made = items.map((i) => {
        const b = { ref: uid(), owner: s.email, type: i.type, title: i.title, date: i.date || "", detail: i.detail || "", totalUsd: i.totalUsd, status: "Demo request", passenger: $("#co-name").value.trim(), at: new Date().toISOString() };
        list.push(b);
        return b;
      });
      RR.store.set("roam_bookings", list);
      RR.cart.clear();
      $("#co-done-refs").innerHTML = made.map((b) => `<span class="tag">${b.ref} · ${RR.esc(b.title)}</span>`).join(" ");
      $("#co-done").classList.remove("is-hidden");
      $("#co-form").classList.add("is-hidden");
      $("#co-items-wrap").classList.add("is-hidden");
      render();
    });

    RR.onCurrency(render);
    render();
  }

  initDashboard();
  initCheckout();
})(window.RR);
