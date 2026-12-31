/* Sign in / sign up. Demo accounts are stored in this browser only.
   For production use a real backend (hashed passwords, email verification, sessions). */
(function (RR) {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const wrap = $("#auth-root");
  if (!wrap) return;

  const hash = (p) => btoa(unescape(encodeURIComponent("roam|" + p)));   // demo only, NOT secure
  const safeNext = () => {
    const n = RR.qs("next") || "dashboard.html";
    return /^[a-z0-9-]+\.html(\?[a-z0-9=&%._-]*)?$/i.test(n) ? n : "dashboard.html";
  };
  const users = () => RR.store.get("roam_users", {});
  const msg = (el, t, ok) => { el.className = "form-msg " + (ok ? "ok" : "err"); el.textContent = t; };

  function showTab(name) {
    $("#tab-in").classList.toggle("is-on", name === "in");
    $("#tab-up").classList.toggle("is-on", name === "up");
    $("#form-in").classList.toggle("is-hidden", name !== "in");
    $("#form-up").classList.toggle("is-hidden", name !== "up");
  }
  $("#tab-in").addEventListener("click", () => showTab("in"));
  $("#tab-up").addEventListener("click", () => showTab("up"));
  if (RR.qs("tab") === "up") showTab("up");

  // Already signed in
  const sess = RR.session();
  if (sess) {
    $("#auth-signed").classList.remove("is-hidden");
    $("#auth-signed-name").textContent = sess.name;
    $("#auth-forms").classList.add("is-hidden");
  }
  $("#signout-btn")?.addEventListener("click", RR.logout);

  $("#form-in").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("#si-email").value.trim().toLowerCase();
    const pass = $("#si-pass").value;
    const u = users()[email];
    if (!u || u.pass !== hash(pass)) return msg($("#si-msg"), "Email or password is incorrect.", false);
    RR.store.set("roam_session", { name: u.name, email });
    RR.toast("Welcome back, " + u.name);
    setTimeout(() => (location.href = safeNext()), 400);
  });

  $("#form-up").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#su-name").value.trim();
    const email = $("#su-email").value.trim().toLowerCase();
    const pass = $("#su-pass").value;
    const out = $("#su-msg");
    if (name.length < 2) return msg(out, "Please enter your full name.", false);
    if (!/^\S+@\S+\.\S+$/.test(email)) return msg(out, "Enter a valid email address.", false);
    if (pass.length < 8) return msg(out, "Password must be at least 8 characters.", false);
    const all = users();
    if (all[email]) return msg(out, "An account with this email already exists. Please sign in.", false);
    all[email] = { name, email, pass: hash(pass), created: new Date().toISOString() };
    RR.store.set("roam_users", all);
    RR.store.set("roam_session", { name, email });
    RR.toast("Account created. Welcome, " + name);
    setTimeout(() => (location.href = safeNext()), 400);
  });
})(window.RR);
