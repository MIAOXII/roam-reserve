/* Roam Reserve — Navbar, Drawer & PKR/USD Select Dropdown
   Author: Miaoxii (https://miaoxii.vercel.app)*/

// IIFE (Immediately Invoked Function Expression) taake variables global scope mein leak na hon
(() => {
  // Mobile hamburger button, drawer aur desktop nav links collect kiye ja rahe hain
  const menuBtn = document.getElementById("menu-btn");
  const mobileNav = document.getElementById("mobile-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  // Currency dropdown button, menu aur PKR/USD options
  const currencyBtn = document.getElementById("currency-btn");
  const currencyMenu = document.getElementById("currency-menu");
  const currencyOptions = Array.from(document.querySelectorAll(".currency-option"));

  // Desktop aur mobile dono Sign In buttons (null/undefined filter out karke)
  const signInButtons = [
    document.getElementById("signin-btn"),
    document.getElementById("mobile-signin-btn"),
  ].filter(Boolean);

  // Demo exchange rate aur saved currency preference (default: PKR)
  const USD_TO_PKR = 278;
  let currency = localStorage.getItem("roam_currency") || "PKR";

  // Currency dropdown band karta hai aur accessibility state reset karta hai
  function closeCurrencyMenu() {
    if (!currencyMenu) return;
    currencyMenu.hidden = true;
    currencyBtn?.setAttribute("aria-expanded", "false");
  }

  // Selected currency ko UI, prices aur baqi modules par apply karta hai
  function applyCurrency() {
    // Button ka text PKR ya USD update karo
    if (currencyBtn) {
      currencyBtn.textContent = currency;
    }

    // Active option par selected styling toggle karo
    currencyOptions.forEach((opt) => {
      const code = opt.getAttribute("data-currency");
      opt.classList.toggle("is-selected", code === currency);
    });

    // Jin elements par data-price-usd hai, unki price convert aur format karo
    document.querySelectorAll("[data-price-usd]").forEach((el) => {
      const usd = Number(el.getAttribute("data-price-usd"));
      if (Number.isNaN(usd)) return;
      el.textContent =
        currency === "PKR"
          ? `PKR ${Math.round(usd * USD_TO_PKR).toLocaleString()}`
          : `$${usd.toLocaleString()}`;
    });

    // Global event dispatch taake itinerary/packages bhi currency change sun sakein
    document.dispatchEvent(
      new CustomEvent("roam:currency-change", { detail: { currency, rate: USD_TO_PKR } })
    );
  }

  // Currency dropdown toggle (stopPropagation taake document click isay foran band na kare)
  currencyBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!currencyMenu) return;
    const willOpen = currencyMenu.hidden;
    currencyMenu.hidden = !willOpen;
    currencyBtn.setAttribute("aria-expanded", String(willOpen));
  });

  // Currency option click par state save, UI update aur menu close
  currencyOptions.forEach((opt) => {
    opt.addEventListener("click", () => {
      const next = opt.getAttribute("data-currency");
      if (next === "PKR" || next === "USD") {
        currency = next;
        localStorage.setItem("roam_currency", currency);
        applyCurrency();
      }
      closeCurrencyMenu();
    });
  });

  // Mobile drawer band karta hai aur hamburger icon wapas ☰ kar deta hai
  function closeMobileNav() {
    if (!mobileNav) return;
    mobileNav.hidden = true;
    menuBtn?.setAttribute("aria-expanded", "false");
    if (menuBtn) menuBtn.textContent = "☰";
  }

  // Mobile hamburger button se drawer open/close aur icon swap (☰ / ✕)
  menuBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!mobileNav) return;
    const willOpen = mobileNav.hidden;
    mobileNav.hidden = !willOpen;
    menuBtn.setAttribute("aria-expanded", String(willOpen));
    menuBtn.textContent = willOpen ? "✕" : "☰";
  });

  // Mobile drawer ke kisi link par click ho to drawer auto-close ho jaye
  mobileNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMobileNav);
  });

  // Bahar (outside) click karne par open currency menu ya mobile drawer band karo
  document.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof Node)) return;

    if (currencyMenu && !currencyMenu.hidden && !currencyMenu.contains(target) && target !== currencyBtn) {
      closeCurrencyMenu();
    }

    if (mobileNav && !mobileNav.hidden && !mobileNav.contains(target) && target !== menuBtn) {
      closeMobileNav();
    }
  });

  // Desktop width (>= 900px) par jaane par mobile drawer khula na rahe
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 900) closeMobileNav();
  });

  // Current URL hash ke mutabiq active nav link highlight karta hai
  function syncActiveNav() {
    const currentHash = window.location.hash || "#top";
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === currentHash);
    });
  }

  // Hash change aur direct link click par active state sync rakho
  window.addEventListener("hashchange", syncActiveNav);
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.forEach((item) => item.classList.remove("active"));
      link.classList.add("active");
    });
  });

  // Sign In click par open menus band karke custom roam:signin event fire karo
  signInButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      closeMobileNav();
      closeCurrencyMenu();
      document.dispatchEvent(new CustomEvent("roam:signin"));
    });
  });

  // Initial load par saved/default currency apply karo
  applyCurrency();
})();
(() => {
// HERO SECTION START 
const heroDest = document.getElementById("hero-dest");
const heroIn = document.getElementById("hero-in");
const heroOut = document.getElementById("hero-out");
let travellers = 2;

// Destination ya travellers badalne par title aur price update
function updateHero() {
  const name = heroDest.options[heroDest.selectedIndex].text.split(",")[0];
  document.getElementById("hero-dest-title").textContent = `${name} Sanctuary`;
  document.getElementById("hero-count").textContent = travellers;
  document.getElementById("hero-guests").textContent = `${travellers} guests`;
  document.getElementById("hero-price").setAttribute("data-price-usd", Number(heroDest.value) * travellers);
  const usd = Number(heroDest.value) * travellers;
  const isUsd = document.getElementById("currency-btn").textContent.trim() === "USD";
  document.getElementById("hero-price").textContent = isUsd
    ? `$${usd.toLocaleString()}`
    : `PKR ${(usd * 278).toLocaleString()}`;
}

heroDest.addEventListener("change", updateHero);
document.getElementById("hero-minus").addEventListener("click", () => {
  if (travellers > 1) { travellers--; updateHero(); }
});
document.getElementById("hero-plus").addEventListener("click", () => {
  travellers++;
  updateHero();
});

// Check-out, check-in se pehle na ho
heroOut.min = heroIn.value;
heroIn.addEventListener("change", () => {
  heroOut.min = heroIn.value;
  if (heroOut.value < heroIn.value) heroOut.value = heroIn.value;});
//  HERO SECTION END 
})();
//  SPECIAL PRICES SECTION START 
(() => {
  // Card click par destination ko flight search bar ke "To" input mein bhar deta hai
  const fareCards = Array.from(document.querySelectorAll(".fare-card"));
  const toCityInput = document.getElementById("to-city");

  fareCards.forEach((card) => {
    card.style.cursor = "pointer";
    card.addEventListener("click", () => {
      const city = card.querySelector(".fare-city")?.textContent?.trim();
      const route = card.querySelector(".fare-route")?.textContent?.trim() || "";
      const fromPart = route.split("–")[0]?.trim();

      if (toCityInput && city) {
        toCityInput.value = city;
      }
      const fromCityInput = document.getElementById("from-city");
      if (fromCityInput && fromPart) {
        fromCityInput.value = fromPart;
      }

      document.getElementById("search-flights")?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });
})();
// SPECIAL PRICES SECTION END 
//  FOOTER START 
(() => {
  const form = document.getElementById("footer-alert-form");
  const email = document.getElementById("footer-email");
  const status = document.getElementById("footer-alert-status");
  const rateLabel = document.getElementById("footer-rate-label");

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = email?.value.trim();
    if (!val || !status) return;
    status.textContent = `Subscribed ${val} for seasonal fare drops.`;
    form.reset();
  });

  document.addEventListener("roam:currency-change", (e) => {
    if (!rateLabel) return;
    const { currency = "PKR", rate = 278 } = e.detail || {};
    rateLabel.textContent = currency === "PKR" ? `1 USD = ${rate} PKR` : "USD base pricing";
  });
})();
// FOOTER END
