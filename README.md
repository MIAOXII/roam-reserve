<div align="center">

# ✈️ Roam Reserve

### *Find Your Next Journey — In One Place*

A responsive travel-booking **frontend demo** bringing destinations, flights, hotels and tour packages together in one elegant interface, styled in deep green, ivory and gold.

**Designed & developed by [Miaoxii](https://miaoxii.vercel.app)** · Frontend Developer

[![Live Demo](https://img.shields.io/badge/Live%20Demo-roamreserve.vercel.app-0e242b?style=for-the-badge&logo=vercel&logoColor=white)](https://roamreserve.vercel.app/)
[![Portfolio](https://img.shields.io/badge/Portfolio-miaoxii.vercel.app-ffab45?style=for-the-badge&logoColor=0e242b)](https://miaoxii.vercel.app/)
[![License](https://img.shields.io/badge/License-MIT-6ee7b7?style=for-the-badge)](LICENSE)

</div>

---

> ⚠️ **Demo notice:** Flights, hotels, packages, prices and availability are sample data generated in the browser. No real bookings, suppliers or payments are involved.

---

## 🌿 Overview

Roam Reserve guides visitors from inspiration to a reviewed trip. Start with a destination, compare flights and hotels or browse ready-made tour packages, collect items in a cart, and continue to a demo checkout.

---

## ✨ Features

| Area | What it does |
|---|---|
| 🏠 **Home** | Full-screen hero with a *Quick Trip Estimate* card, feature overview, two booking paths, a 4-step journey, popular destinations, special fares, FAQ and rotating sample traveller notes |
| 🧮 **Quick Trip Estimate** | Pick destination, dates, departure city and travellers for an estimated total, then jump to flights or packages |
| ✈️ **Flights** | Search from Karachi, Lahore or Islamabad to 18 destinations. Only flights with free seats appear, with a date strip, time slots and a *jump to next available* button |
| 🏨 **Hotels** | Search by destination, dates, rooms and guests. Only stays with a free room on **every** night appear, with stars, ratings, amenities and nightly prices |
| 🔎 **Hotel Details** | A dedicated page per stay: description, highlights, facilities, room options (Standard / Deluxe), policies, check-in and check-out times and an estimated total |
| 🧭 **Tour Packages** | Filter by destination, date, time slot and travellers. Each package lists its inclusions and only the departure times free on that date |
| 🗺️ **Destinations** | Searchable grid across Pakistan, Turkey, the UAE, Asia, Europe, Japan, Greece and Saudi Arabia, linking to matching flights, hotels and packages |
| 🛒 **Cart** | Add flights, stays and packages from any page. The header badge updates live |
| 🔐 **Sign In / Create Account** | Local demo accounts with validation (name, email, 8+ character password) and protected pages with a return link |
| 📋 **Dashboard** | "My Trips & Bookings" with stats, demo booking records and a saved-trips section |
| 💳 **Checkout** | Sign-in required. Review cart items, add passenger name and phone, then create a demo request with a reference number. No payment is taken |
| 💱 **Currency** | Switch between **PKR** and **USD** from the header. Every price updates instantly (1 USD = 278 PKR) |
| 📱 **Responsive Navigation** | Desktop links, a mobile drawer and an active-link highlight |
| 📬 **Footer & Contact** | *Seasonal Fare Updates* sign-up and a feedback form. Both save in the browser only, and no email is sent |
| ℹ️ **About & 404** | Project overview with developer credit, and a friendly *Page Not Found* screen |

---

## 🎨 Design System

**Aesthetic:** luxury travel. Misty pine-cabin photography, frosted glass panels, serif headlines and warm gold accents.

**Palette**

| Token | Hex | Used for |
|---|---|---|
| Deep Teal Night | `#0E242B` | Page background, dark glass |
| Gold Amber | `#FFAB45` | Primary buttons, stars, brand mark |
| Soft Gold | `#C9A879` · `#F4C98F` | Eyebrows and secondary accents |
| Ivory | `#F5EEE2` · `#F8F5EE` | Warm light text and surfaces |
| Mint Success | `#6EE7B7` | "Sample inventory" status badges |
| Pure White | `#FFFFFF` | Primary text on dark |

**Typography**

- **Playfair Display** (500 / 400): headings, section titles and the hero headline
- **Plus Jakarta Sans** (400–700): body text, labels and buttons

**Visual language**

- Glassmorphism panels (`glass`, `glass-deep`, `glass-light`) with soft borders and blur
- Full-bleed hero and destination photography (Unsplash)
- Gentle `fadeUp` entrance and a `reviewsFlow` ticker, both disabled under `prefers-reduced-motion`
- Responsive breakpoints at 600, 640, 760, 768, 899, 900, 1024 and 1100 px

---

## 📁 Directory Structure

```text
roam-reserve/
│
├── index.html              # Home
├── flights.html            # Flight search
├── hotels.html             # Hotel search
├── hotel-detail.html       # Hotel detail (opened from hotel results)
├── packages.html           # Tour packages
├── destinations.html       # Destinations grid with search
├── about.html              # About the project
├── contact.html            # Feedback form
├── signin.html             # Sign in / create account      [noindex]
├── dashboard.html          # My trips & bookings           [noindex]
├── checkout.html           # Demo checkout                 [noindex]
├── 404.html                # Page not found                [noindex]
│
├── assets/
│   ├── build.py            # Copy of the site builder
│   ├── css/
│   │   ├── style.css       # Global theme: header, nav, currency menu, hero, glass, footer
│   │   └── app.css         # Inner pages & components: cards, forms, tabs, notices, toast
│   ├── img/
│   │   ├── apple-touch-icon.png
│   │   ├── favicon.ico
│   │   ├── favicon.png     # Also used as the manifest icon
│   │   ├── favicon.svg
│   │   ├── og-image.jpg    # Social share image (compressed)
│   │   └── og-image.png    # Social share image (full quality)
│   └── js/
│       ├── data.js         # Catalog & availability engine: places, flights, hotels, packages, fares
│       ├── app.js          # Shared logic: currency, nav, session, cart, toast, newsletter
│       ├── pages.js        # Hero estimate, home previews, destinations, contact, rotating notes
│       ├── flights.js      # Flight search, date strip, next-available jump
│       ├── hotels.js       # Hotel search with per-night room checks
│       ├── hotel-detail.js # Hotel detail rendering and booking panel
│       ├── packages.js     # Package search and departure times
│       ├── auth.js         # Sign in, account creation, session, safe redirect
│       └── account.js      # Dashboard and checkout (login protected)
│
├── build/
│   ├── build.py            # Static site generator: SEO, sitemap, robots, manifest, vercel.json
│   └── parts/              # Page body fragments wrapped by build.py with shared head, header and footer
│       ├── index.html
│       ├── flights.html
│       ├── hotels.html
│       ├── hotel-detail.html
│       ├── packages.html
│       ├── destinations.html
│       ├── about.html
│       ├── contact.html
│       ├── signin.html
│       ├── dashboard.html
│       ├── checkout.html
│       └── 404.html
│
├── robots.txt              # Crawler rules
├── sitemap.xml             # Sitemap for the 8 public pages
├── site.webmanifest        # App name, theme colour and icon
├── vercel.json             # Cache headers for /assets and security headers
├── LICENSE                 # MIT License
└── README.md               # You are here
```

**How the build works:** each file in `build/parts/` holds only page-specific content. `build/build.py` wraps it with the shared `<head>` (SEO, fonts, stylesheets), header, footer, scripts and JSON-LD, then writes the root `*.html` files along with `sitemap.xml`, `robots.txt`, `site.webmanifest` and `vercel.json`.

---

## 🚀 Running Locally

No dependencies are required.

```bash
# 1. Serve the site (any static server works)
python3 -m http.server 8000
# or
npx serve .

# 2. After editing anything in build/parts/, regenerate the pages
python3 build/build.py
```

Then open `http://localhost:8000`.

---

## 🧪 Try the Demo

1. Search flights, hotels or packages and change the dates to see availability update.
2. Add items to the cart from results or from a hotel detail page.
3. Switch between PKR and USD in the header.
4. Create an account with a name, email and an 8+ character password.
5. Checkout to create demo bookings, then review them on the dashboard.

---

## 🧰 Tech Stack

HTML5 · CSS3 (Grid, Flexbox, custom properties, `backdrop-filter`) · Vanilla JavaScript (IIFE modules on a shared `window.RR` namespace) · localStorage · Python 3 static builder · JSON-LD, Open Graph and Twitter Cards · Vercel

---

## 💾 Data & Storage

Everything runs in the browser's `localStorage`:

| Key | Holds |
|---|---|
| `roam_cart` | Items in the cart |
| `roam_session` | Signed-in user's name and email |
| `roam_users` | Demo accounts created in this browser |
| `roam_currency` | Selected currency (`PKR` or `USD`) |
| `roam_bookings` | Demo booking requests from checkout |
| `roam_trips` | Saved trips shown on the dashboard |
| `roam_messages` | Contact form submissions |
| `roam_alerts` | Fare-update email addresses from the footer |

Availability is **deterministic**: the same flight, hotel or departure on the same date always returns the same result.

---

## ⚠️ Important Project Note

- Flight, hotel, package and pricing data are **sample data** from `assets/js/data.js`, not connected to live suppliers.
- Checkout records a **demo request only**. No payment is taken and no booking is confirmed.
- Accounts and passwords are stored in the browser. The password encoding is **not secure** and must not be used in production.
- The rotating traveller notes are **illustrative samples**, not verified reviews.

---

## 🗺️ Roadmap

- [ ] Connect real flight, hotel and tour inventory APIs
- [ ] Add a secure backend with hashed authentication
- [ ] Integrate a payment gateway and booking confirmations
- [ ] Build an Umrah page and link it in the navigation
- [ ] Add photos for destination cards that show a gradient fallback (Skardu, Cappadocia, Ubud & Bali, Swiss Alps, Kyoto, Santorini, Makkah, Madinah)
- [ ] Add a way to save trips so the dashboard's saved-trips section gets data
- [ ] Replace the fixed 278 PKR rate with a live exchange feed

---

## 👩‍💻 Developer

**Miaoxii** · Frontend Developer

- 🌐 Portfolio: [miaoxii.vercel.app](https://miaoxii.vercel.app/)
- 🐙 GitHub: [github.com/MIAOXII](https://github.com/MIAOXII)

---

## 📄 License

Released under the [MIT License](LICENSE). © 2026 Miaoxii.

<div align="center">

---

*Every journey starts with a reservation.* 🌄

**Designed & developed by [Miaoxii](https://miaoxii.vercel.app)**

</div>
