/* Roam Reserve — shared behaviour: currency, navigation, session, cart, toast */
window.RR = window.RR || {};
(function (RR) {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // ---------- Storage ----------
  RR.store = {
    get(k, d = null) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  };
  RR.qs = (k) => new URLSearchParams(location.search).get(k);
  RR.esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Currency ----------
  RR.currency = () => RR.store.get("roam_currency", "PKR");
  RR.fmt = (usd) => RR.currency() === "USD"
    ? "$" + Math.round(usd).toLocaleString("en-US")
    : "PKR " + Math.round(usd * RR.USD_TO_PKR).toLocaleString("en-US");
  RR.onCurrency = (fn) => document.addEventListener("roam:currency-change", fn);

  function applyCurrency() {
    const cur = RR.currency();
    const btn = $("#currency-btn");
    if (btn) btn.textContent = cur;
    $$(".currency-option").forEach((o) => o.classList.toggle("is-selected", o.dataset.currency === cur));
    $$("[data-price-usd]").forEach((el) => {
      const usd = Number(el.dataset.priceUsd);
      if (!Number.isNaN(usd)) el.textContent = RR.fmt(usd);
    });
    const lbl = $("#footer-rate-label");
    if (lbl) lbl.textContent = cur === "PKR" ? `1 USD = ${RR.USD_TO_PKR} PKR` : "USD base pricing";
    document.dispatchEvent(new CustomEvent("roam:currency-change", { detail: { currency: cur } }));
  }

  // ---------- Session ----------
  RR.session = () => RR.store.get("roam_session", null);
  RR.logout = () => { localStorage.removeItem("roam_session"); location.href = "index.html"; };
  // Login-protected pages send the visitor to sign in, then back to the same page
  RR.requireLogin = () => {
    if (RR.session()) return true;
    const page = (location.pathname.split("/").pop() || "index.html") + location.search;
    location.replace("signin.html?next=" + encodeURIComponent(page));
    return false;
  };

  // ---------- Cart ----------
  RR.cart = {
    get: () => RR.store.get("roam_cart", []),
    save(items) { RR.store.set("roam_cart", items); RR.updateCartBadge(); },
    add(item) {
      const c = RR.cart.get();
      c.push({ ...item, cid: Date.now() + "-" + Math.floor(Math.random() * 1e6) });
      RR.cart.save(c);
    },
    remove(cid) { RR.cart.save(RR.cart.get().filter((i) => i.cid !== cid)); },
    clear() { RR.cart.save([]); },
    totalUsd() { return RR.cart.get().reduce((s, i) => s + (i.totalUsd || 0), 0); }
  };
  RR.updateCartBadge = () => { const el = $("#cart-count"); if (el) el.textContent = RR.cart.get().length; };

  // ---------- Toast ----------
  RR.toast = (msg) => {
    let t = $("#toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status");
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(RR._toastTimer);
    RR._toastTimer = setTimeout(() => t.classList.remove("show"), 2800);
  };

  // ---------- Init ----------
  function init() {
    // Currency dropdown
    const cBtn = $("#currency-btn"), cMenu = $("#currency-menu");
    cBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = cMenu.hidden;
      cMenu.hidden = !open;
      cBtn.setAttribute("aria-expanded", String(open));
    });
    $$(".currency-option").forEach((opt) => opt.addEventListener("click", () => {
      RR.store.set("roam_currency", opt.dataset.currency);
      applyCurrency();
      cMenu.hidden = true;
      cBtn.setAttribute("aria-expanded", "false");
    }));

    // Mobile drawer
    const mBtn = $("#menu-btn"), mNav = $("#mobile-nav");
    const closeMobile = () => { if (!mNav) return; mNav.hidden = true; mBtn?.setAttribute("aria-expanded", "false"); if (mBtn) mBtn.textContent = "☰"; };
    mBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = mNav.hidden;
      mNav.hidden = !open;
      mBtn.setAttribute("aria-expanded", String(open));
      mBtn.textContent = open ? "✕" : "☰";
    });
    $$("#mobile-nav a").forEach((a) => a.addEventListener("click", closeMobile));
    document.addEventListener("click", (e) => {
      if (cMenu && !cMenu.hidden && !cMenu.contains(e.target) && e.target !== cBtn) { cMenu.hidden = true; cBtn.setAttribute("aria-expanded", "false"); }
      if (mNav && !mNav.hidden && !mNav.contains(e.target) && e.target !== mBtn) closeMobile();
    });
    window.addEventListener("resize", () => { if (window.innerWidth >= 900) closeMobile(); });

    // Active nav link from current page
    const here = location.pathname.split("/").pop() || "index.html";
    $$(".nav-link").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === here));

    // Account button: Sign In -> My Trips when logged in
    const sess = RR.session();
    if (sess) {
      $$("[data-account]").forEach((a) => { a.textContent = "My Trips"; a.setAttribute("href", "dashboard.html"); });
    }
    $$("[data-logout]").forEach((b) => b.addEventListener("click", RR.logout));

    // Newsletter (footer)
    const nl = $("#footer-alert-form");
    nl?.addEventListener("submit", (e) => {
      e.preventDefault();
      const em = $("#footer-email").value.trim();
      const list = RR.store.get("roam_alerts", []);
      if (em && !list.includes(em)) list.push(em);
      RR.store.set("roam_alerts", list);
      $("#footer-alert-status").textContent = `Subscribed ${em} for seasonal fare drops.`;
      nl.reset();
    });

    RR.updateCartBadge();
    applyCurrency();
  }
  init();
})(window.RR);
