#!/usr/bin/env python3
"""Roam Reserve static site builder.
Assembles every page from build/parts/<name>.html with the shared <head> (SEO),
header, footer and scripts. Also writes sitemap.xml, robots.txt, favicon.svg,
vercel.json. Run:  python3 build/build.py  (from the project root)."""
import json, os, datetime, html as H

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://roamreserve.vercel.app"
TODAY = datetime.date.today().isoformat()
OG_IMG = "https://roamreserve.vercel.app/assets/img/og-image.png"

NAV = [("Flights", "flights.html"), ("Hotels", "hotels.html"), ("Packages", "packages.html"), ("Destinations", "destinations.html")]

PAGES = [
  dict(file="index.html", part="index", title="Roam Reserve — Flights, Hotels, Tour Packages & Destinations",
       desc="Explore destinations, compare sample flights and hotels, and discover tour packages in one place. A travel booking website concept designed and developed by Miaoxii.",
       keys="travel agency Pakistan, book flights Karachi Lahore Islamabad, hotels Dubai Istanbul, tour packages Hunza Skardu, travel destinations",
       scripts=[], index=True, robots="index,follow"),
  dict(file="flights.html", part="flights", title="Flights from Pakistan — Search Flights Free on Your Date | Roam Reserve",
       desc="Compare sample flight routes from Karachi, Lahore and Islamabad to destinations including Istanbul, Dubai and Bangkok. Explore departure windows and estimated fares.",
       keys="flights from Karachi, flights from Lahore, cheap flights Istanbul, Dubai flights from Pakistan, book flights online",
       scripts=["flights.js"], index=True, robots="index,follow", crumb="Flights"),
  dict(file="hotels.html", part="hotels", title="Hotels in Istanbul, Dubai, Hunza & More — Available Stays | Roam Reserve",
       desc="Explore sample hotel listings, room details, facilities and estimated nightly prices across Pakistan and international destinations.",
       keys="hotels Istanbul, hotels Dubai, Hunza hotels, Skardu hotels, book hotels online Pakistan, available hotel rooms",
       scripts=["hotels.js"], index=True, robots="index,follow", crumb="Hotels"),
  dict(file="packages.html", part="packages", title="Tour Packages from Pakistan — Departures on Your Dates | Roam Reserve",
       desc="Compare sample tour itineraries, durations, accommodation, transport and experiences before choosing a travel plan.",
       keys="tour packages from Pakistan, Hunza tour package, Skardu tour, Bali package, Swiss Alps tour from Pakistan",
       scripts=["packages.js"], index=True, robots="index,follow", crumb="Packages"),
  dict(file="destinations.html", part="destinations", title="Destinations — Hunza, Skardu, Istanbul, Dubai, Bangkok, Bali & More | Roam Reserve",
       desc="Explore destinations across Pakistan, Turkey, the Gulf, Asia and Europe, then discover matching flights, hotels and tour packages.",
       keys="travel destinations from Pakistan, Hunza Valley, Skardu, Istanbul, Cappadocia, Dubai, Bangkok, Bali, Swiss Alps, Kyoto",
       scripts=[], index=True, robots="index,follow", crumb="Destinations"),
  dict(file="hotel-detail.html", part="hotel-detail", title="Hotel Details & Stay Information | Roam Reserve",
       desc="Explore individual hotel stay details, facilities, location notes, room options and selected-date estimates. A travel booking frontend concept by Miaoxii.",
       keys="hotel details, hotel room options, hotel facilities, hotel stay information, Roam Reserve, Miaoxii", scripts=["hotel-detail.js"], index=True, robots="index,follow", crumb="Hotel Details"),
  dict(file="about.html", part="about", title="About Roam Reserve — Travel Planning Concept by Miaoxii",
       desc="Roam Reserve is a frontend travel-booking concept for destinations, flights, hotels and tour packages. Designed and developed by Miaoxii.",
       keys="about Roam Reserve, Miaoxii, travel platform Pakistan", scripts=[], index=True, robots="index,follow", crumb="About"),
  dict(file="contact.html", part="contact", title="Contact Roam Reserve — Project Feedback",
       desc="Send a message about this Roam Reserve travel booking website concept and its frontend experience.",
       keys="contact travel agency Karachi, travel help Pakistan, Roam Reserve contact", scripts=["pages.js"], index=True, robots="index,follow", crumb="Contact"),
  dict(file="signin.html", part="signin", title="Sign In or Create an Account | Roam Reserve",
       desc="Sign in to manage bookings, saved trips and checkout with Roam Reserve.", keys="Roam Reserve sign in",
       scripts=["auth.js"], index=False, robots="noindex,nofollow", crumb="Sign In"),
  dict(file="dashboard.html", part="dashboard", title="My Trips & Bookings | Roam Reserve",
       desc="View your bookings, saved trips and cart.", keys="my bookings, my trips",
       scripts=["account.js"], index=False, robots="noindex,nofollow", crumb="Dashboard"),
  dict(file="checkout.html", part="checkout", title="Checkout — Confirm Your Booking | Roam Reserve",
       desc="Review your flights, stays and packages and confirm your booking.", keys="checkout",
       scripts=["account.js"], index=False, robots="noindex,nofollow", crumb="Checkout"),
  dict(file="404.html", part="404", title="Page Not Found | Roam Reserve", desc="This page could not be found. Go back to Roam Reserve.",
       keys="", scripts=[], index=False, robots="noindex,nofollow", crumb=None),
]

def read(p):
    with open(os.path.join(ROOT, "build", "parts", p + ".html"), encoding="utf-8") as f:
        return f.read()

BRAND_MARK = ('<span class="brand-mark" aria-hidden="true"><svg class="brand-logo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
              '<path d="M136 214 L256 108 L376 214" fill="none" stroke="#ffffff" stroke-width="34" stroke-linecap="round" stroke-linejoin="round" />'
              '<rect x="222" y="184" width="68" height="76" rx="10" fill="#ffab45" /></svg></span>')

def brand(tag="a"):
    return ('<a href="index.html" class="brand" aria-label="Roam Reserve Home">' + BRAND_MARK +
            '<span class="brand-text"><span class="brand-name">roam</span><span class="brand-tag">RESERVE</span></span></a>')

def header():
    desk = "".join(f'<a href="{h}" class="nav-link">{t}</a>' for t, h in NAV)
    mob = "".join(f'<a href="{h}" class="mobile-link">{t}</a>' for t, h in NAV)
    return f'''<header class="site-header" role="banner">
    <div class="nav-bar glass-box">
      {brand()}
      <nav class="nav-links" aria-label="Primary Navigation">{desk}</nav>
      <div class="nav-actions">
        <div class="currency-wrap">
          <button type="button" id="currency-btn" class="currency-btn" aria-haspopup="listbox" aria-expanded="false" aria-controls="currency-menu">PKR</button>
          <div id="currency-menu" class="currency-menu" role="listbox" aria-label="Select currency" hidden>
            <button type="button" class="currency-option" role="option" data-currency="PKR">PKR</button>
            <button type="button" class="currency-option" role="option" data-currency="USD">USD</button>
          </div>
        </div>
        <a href="signin.html" id="account-btn" data-account class="btn btn-outline desktop-only-cta">Sign In / Join</a>
        <a href="checkout.html" class="cart-link" aria-label="Cart">Cart<span id="cart-count">0</span></a>
        <button type="button" id="menu-btn" class="menu-btn" aria-expanded="false" aria-controls="mobile-nav" aria-label="Toggle navigation menu">☰</button>
      </div>
    </div>
    <nav id="mobile-nav" class="mobile-nav glass-box" aria-label="Mobile Navigation" hidden>
      {mob}
      <div class="mobile-actions">
        <a href="signin.html" data-account class="btn btn-outline">Sign In / Create Account</a>
      </div>
    </nav>
  </header>'''

def footer():
    def col(title, items):
        return f'<div class="pro-col"><h3 class="pro-col-title">{title}</h3><ul class="pro-links">' + "".join(
            f'<li><a href="{h}">{t}</a></li>' for t, h in items) + '</ul></div>'
    return f'''<footer id="footer" class="pro-footer" role="contentinfo">
    <div class="pro-footer-shell glass-box">
      <div class="pro-footer-top">
        <div class="pro-brand-col">
          {brand()}
          <p class="pro-brand-desc">A considered way to explore destinations, compare flights and hotels, and discover tour packages.</p>
        </div>
        <form id="footer-alert-form" class="pro-newsletter" aria-label="Seasonal fare updates">
          <label for="footer-email" class="pro-newsletter-label">Seasonal Fare Updates</label>
          <div class="pro-newsletter-bar">
            <input id="footer-email" type="email" required placeholder="Enter email for fare drops" class="pro-newsletter-input" />
            <button type="submit" class="btn btn-gold pro-newsletter-btn">Subscribe</button>
          </div>
          <p id="footer-alert-status" class="pro-newsletter-status" role="status" aria-live="polite"></p>
        </form>
      </div>
      <div class="pro-footer-grid">
        {col("Platform", [("Home", "index.html"), ("Flights", "flights.html"), ("Hotels", "hotels.html"), ("Packages", "packages.html"), ("Destinations", "destinations.html")])}
        {col("Destinations", [("Pakistan", "destinations.html"), ("Turkey", "destinations.html"), ("United Arab Emirates", "destinations.html"), ("Asia & Europe", "destinations.html")])}
        {col("Support & Legal", [("Contact", "contact.html"), ("About", "about.html"), ("FAQ", "index.html#faq")])}
        <div class="pro-col">
          <h3 class="pro-col-title">Agency Desk</h3>
          <ul class="pro-links pro-contact">
            <li>Karachi, Pakistan</li>
            <li><a href="mailto:concierge@roamreserve.demo">concierge@roamreserve.demo</a></li>
            <li class="pro-rate-pill"><span class="pro-dot" aria-hidden="true"></span><span id="footer-rate-label">1 USD = 278 PKR</span></li>
          </ul>
        </div>
      </div>
      <div class="pro-footer-bottom">
        <p class="pro-legal">© 2026 Roam Reserve. Fare and stay prices are estimates until checkout.</p>
        <p class="pro-author">Designed &amp; developed by <a href="https://miaoxii.vercel.app" rel="author noopener" target="_blank">Miaoxii</a></p>
      </div>
    </div>
  </footer>'''

def head(p):
    url = SITE + "/" + p["file"] if p["file"] != "index.html" else SITE + "/"
    title = H.escape(p["title"], quote=True)
    desc = H.escape(p["desc"], quote=True)
    ld = [{"@context": "https://schema.org", "@type": "WebPage", "name": p["title"], "url": url, "description": p["desc"],
           "author": {"@type": "Person", "name": "Miaoxii", "url": "https://miaoxii.vercel.app"}, "publisher": {"@type": "Organization", "name": "Roam Reserve", "url": SITE}}]
    if p["file"] == "index.html":
        ld.append({"@context": "https://schema.org", "@type": "Organization", "name": "Roam Reserve", "url": SITE,
                   "description": "A travel booking website concept designed and developed by Miaoxii.",
                   "founder": {"@type": "Person", "name": "Miaoxii", "url": "https://miaoxii.vercel.app"}})
        ld.append({"@context": "https://schema.org", "@type": "WebSite", "name": "Roam Reserve", "url": SITE})
    elif p.get("crumb"):
        ld.append({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": p["crumb"], "item": url}]})
    ld_html = "\n  ".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in ld)
    return f'''<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{title}</title>
  <meta name="description" content="{desc}" />
  <meta name="keywords" content="{H.escape(p['keys'], quote=True)}" />
  <meta name="author" content="Miaoxii" />
  <meta name="creator" content="Miaoxii" />
  <meta name="robots" content="{p['robots']}" />
  <meta name="theme-color" content="#0e242b" />
  <link rel="canonical" href="{url}" />
  <link rel="author" href="https://miaoxii.vercel.app" />
  <link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml" />
  <link rel="icon" href="/assets/img/favicon.png" type="image/png" sizes="512x512" />
  <link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />

  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Roam Reserve" />
  <meta property="og:title" content="{title}" />
  <meta property="og:description" content="{desc}" />
  <meta property="og:url" content="{url}" />
  <meta property="og:image" content="{OG_IMG}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="Roam Reserve — Every journey, thoughtfully planned. Designed by Miaoxii." />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{title}" />
  <meta name="twitter:description" content="{desc}" />
  <meta name="twitter:creator" content="@miaoxii" />
  <meta name="twitter:image" content="{OG_IMG}" />
  <meta name="twitter:image:alt" content="Roam Reserve travel planning concept by Miaoxii" />

  {ld_html}

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="assets/css/style.css" />
  <link rel="stylesheet" href="assets/css/app.css" />
</head>
<body id="top">
  <div class="bg-image" aria-hidden="true"></div>
  <div class="bg-overlay" aria-hidden="true"></div>
'''

def page(p):
    out = head(p) + header() + "\n" + read(p["part"]) + "\n\n" + footer() + "\n\n"
    out += '  <script src="assets/js/data.js"></script>\n  <script src="assets/js/app.js"></script>\n  <script src="assets/js/pages.js"></script>\n'
    for s in p["scripts"]:
        if s != "pages.js":
            out += f'  <script src="assets/js/{s}"></script>\n'
    out += "</body>\n</html>\n"
    return out

def main():
    for p in PAGES:
        with open(os.path.join(ROOT, p["file"]), "w", encoding="utf-8") as f:
            f.write(page(p))
    urls = [p for p in PAGES if p["index"]]
    prio = {"index.html": "1.0", "flights.html": "0.9", "hotels.html": "0.9", "packages.html": "0.9", "destinations.html": "0.9"}
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for p in urls:
        loc = SITE + "/" if p["file"] == "index.html" else SITE + "/" + p["file"]
        sm.append(f"  <url><loc>{loc}</loc><lastmod>{TODAY}</lastmod><changefreq>weekly</changefreq><priority>{prio.get(p['file'], '0.7')}</priority></url>")
    sm.append("</urlset>")
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write("\n".join(sm) + "\n")
    with open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8") as f:
        f.write(f"User-agent: *\nAllow: /\nDisallow: /dashboard.html\nDisallow: /checkout.html\nDisallow: /signin.html\n\nSitemap: {SITE}/sitemap.xml\n")
    with open(os.path.join(ROOT, "assets/img/favicon.svg") if os.path.isdir(os.path.join(ROOT, "assets/img")) else os.path.join(ROOT, "assets/js/../img/favicon.svg"), "w", encoding="utf-8") as f:
        f.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#0b3035"/><circle cx="245" cy="260" r="132" fill="none" stroke="#e5be87" stroke-width="18"/><path d="M124 304c75-92 164-135 265-128" fill="none" stroke="#f5e6cb" stroke-width="13" stroke-linecap="round" stroke-dasharray="3 24"/><path d="m364 143 68 14-50 47-8-29-25-8z" fill="#e0b170"/><path d="M245 171l25 89-25 89-25-89z" fill="#e0b170"/></svg>')
    with open(os.path.join(ROOT, "vercel.json"), "w", encoding="utf-8") as f:
        json.dump({"cleanUrls": False, "trailingSlash": False, "headers": [
            {"source": "/assets/(.*)", "headers": [{"key": "Cache-Control", "value": "public, max-age=86400"}]},
            {"source": "/(.*)", "headers": [{"key": "X-Content-Type-Options", "value": "nosniff"}, {"key": "Referrer-Policy", "value": "strict-origin-when-cross-origin"}]}
        ]}, f, indent=2)
    print(f"Built {len(PAGES)} pages, sitemap with {len(urls)} URLs.")

if __name__ == "__main__":
    main()
