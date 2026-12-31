/* Roam Reserve — catalog & availability engine.
   Demo data. Availability is deterministic per item + date: the same date always
   gives the same result, and changing the date changes what is available.
   Replace these functions with real API calls (airline / hotel / tour inventory) before launch. */
window.RR = window.RR || {};
(function (RR) {
  "use strict";
  RR.USD_TO_PKR = 278;

  RR.rnd = (str) => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ((h >>> 0) % 10000) / 10000;
  };
  RR.isAvailable = (key, date, p = 0.75) => RR.rnd(key + "|" + date) < p;
  RR.seatsLeft = (key, date) => 1 + Math.floor(RR.rnd("seat|" + key + "|" + date) * 18);
  RR.roomsLeft = (key, date) => (RR.isAvailable(key, date, 0.8) ? 1 + Math.floor(RR.rnd("room|" + key + "|" + date) * 8) : 0);

  // ---------- Dates & time ----------
  RR.iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  RR.today = () => RR.iso(new Date());
  RR.addDays = (iso, n) => { const d = new Date(iso + "T00:00:00"); d.setDate(d.getDate() + n); return RR.iso(d); };
  RR.nights = (a, b) => Math.max(0, Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 864e5));
  RR.prettyDate = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  RR.shortDate = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  RR.slotRange = { any: [0, 24], morning: [5, 12], afternoon: [12, 18], evening: [18, 24] };
  RR.slotLabel = { any: "Any time", morning: "Morning (5am–12pm)", afternoon: "Afternoon (12–6pm)", evening: "Evening (6pm–12am)" };
  RR.inSlot = (time, slot) => { const h = parseInt(time, 10); const [a, b] = RR.slotRange[slot] || [0, 24]; return h >= a && h < b; };

  // ---------- Places ----------
  RR.origins = [
    { code: "KHI", name: "Karachi" },
    { code: "LHE", name: "Lahore" },
    { code: "ISB", name: "Islamabad" }
  ];

  RR.destinations = [
    { slug: "hunza", name: "Hunza Valley", country: "Pakistan", code: "GIL", from: 359, img: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=900&q=80", blurb: "Apricot blossoms, glacier lakes and mountain sunsets in northern Pakistan." },
    { slug: "skardu", name: "Skardu & Deosai", country: "Pakistan", code: "KDU", from: 420, img: "", blurb: "Turquoise lakes, the high Deosai plains and the Karakoram skyline." },
    { slug: "naran", name: "Naran & Kaghan", country: "Pakistan", code: "NRN", from: 285, img: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80", blurb: "Lakeside walks, pine valleys and mountain viewpoints." },
    { slug: "swat", name: "Swat Valley", country: "Pakistan", code: "SWT", from: 245, img: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=900&q=80", blurb: "Mingora, Malam Jabba and riverside stays in the valley." },
    { slug: "murree", name: "Murree & Galiyat", country: "Pakistan", code: "MUR", from: 180, img: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=900&q=80", blurb: "Hill-station views, forest trails and relaxed weekend escapes." },
    { slug: "fairy-meadows", name: "Fairy Meadows", country: "Pakistan", code: "FRM", from: 390, img: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80", blurb: "A dramatic mountain landscape beneath Nanga Parbat." },
    { slug: "lahore", name: "Lahore", country: "Pakistan", code: "LHE", from: 160, img: "https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=900&q=80", blurb: "Mughal heritage, food streets and culture-rich city breaks." },
    { slug: "islamabad", name: "Islamabad", country: "Pakistan", code: "ISB", from: 175, img: "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=900&q=80", blurb: "Green avenues, Margalla viewpoints and calm city stays." },
    { slug: "neelum", name: "Neelum Valley", country: "Pakistan", code: "NLM", from: 260, img: "https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=900&q=80", blurb: "River bends, forested hills and scenic villages in Azad Kashmir." },
    { slug: "istanbul", name: "Istanbul", country: "Turkey", code: "IST", from: 540, img: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=900&q=80", blurb: "Bosphorus cruises, historic mosques and bazaars where two continents meet." },
    { slug: "cappadocia", name: "Cappadocia", country: "Turkey", code: "NAV", from: 890, img: "", blurb: "Hot air balloons over fairy chimneys and cave hotels." },
    { slug: "dubai", name: "Dubai", country: "UAE", code: "DXB", from: 680, img: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80", blurb: "Skyline views, desert safaris and world-class shopping." },
    { slug: "bangkok", name: "Bangkok", country: "Thailand", code: "BKK", from: 460, img: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=900&q=80", blurb: "Golden temples, river markets and street food." },
    { slug: "bali", name: "Ubud & Bali", country: "Indonesia", code: "DPS", from: 760, img: "", blurb: "Rice terraces, temples and beaches on the island of the gods." },
    { slug: "swiss-alps", name: "Swiss Alps", country: "Switzerland", code: "ZRH", from: 1450, img: "", blurb: "Alpine trains, glacier peaks and lakeside villages." },
    { slug: "kyoto", name: "Kyoto", country: "Japan", code: "KIX", from: 1290, img: "", blurb: "Ancient shrines, tea houses and cherry blossom gardens." },
    { slug: "santorini", name: "Santorini", country: "Greece", code: "JTR", from: 1180, img: "", blurb: "Whitewashed cliffs and caldera sunsets over the Aegean." },
    { slug: "makkah", name: "Makkah", country: "Saudi Arabia", code: "JED", from: 620, img: "", blurb: "Umrah journeys with stays close to Masjid al-Haram." },
    { slug: "madinah", name: "Madinah", country: "Saudi Arabia", code: "MED", from: 540, img: "", blurb: "Ziyarat and peaceful stays near Masjid an-Nabawi." }
  ];
  RR.destBySlug = (s) => RR.destinations.find((d) => d.slug === s);
  RR.destByCode = (c) => RR.destinations.find((d) => d.code === c);

  // ---------- Flights ----------
  RR.airlines = ["Indus Wings", "Skyline Air", "Gulf Connect", "Bosphorus Air"];
  // All flights on a route for one date, filtered by availability, seats and time slot
  RR.flightsOn = (fromCode, toCode, date, pax = 1, slot = "any") => {
    const d = RR.destByCode(toCode);
    if (!d) return [];
    return ["08:30", "14:10", "21:45"].map((t, i) => {
      const id = `${fromCode}-${toCode}-${i}`;
      const dur = 3 + Math.floor(RR.rnd("dur" + id) * 6);
      const arrH = (parseInt(t, 10) + dur) % 24;
      const price = Math.round((d.from * 0.35 + i * 40 + RR.rnd("fp" + id) * 60) / 5) * 5;
      return {
        id, from: fromCode, to: toCode,
        airline: RR.airlines[(i + fromCode.charCodeAt(0) + toCode.charCodeAt(1)) % RR.airlines.length],
        dep: t, arr: String(arrH).padStart(2, "0") + t.slice(2), durationH: dur,
        stops: i === 1 ? 1 : 0, priceUsd: price
      };
    })
      .filter((f) => RR.inSlot(f.dep, slot))
      .filter((f) => RR.isAvailable(f.id, date, 0.8) && RR.seatsLeft(f.id, date) >= pax);
  };

  // ---------- Hotels ----------
  const HOTEL_NAMES = ["Grand Reserve Hotel", "Azure Boutique Stay", "Heritage House", "Summit View Suites", "Riverside Retreat", "The Cedar Residence", "Vista Garden Hotel", "Pearl Courtyard"];
  const AMENITIES = ["Free Wi-Fi", "Breakfast included", "Pool", "Airport transfer", "Spa", "Gym"];
  RR.hotelsIn = (slug) => {
    const d = RR.destBySlug(slug);
    if (!d) return [];
    const n = 3 + Math.floor(RR.rnd("hn" + slug) * 3);
    return Array.from({ length: n }, (_, i) => {
      const id = `${slug}-h${i}`;
      const stars = 3 + ((i + Math.floor(RR.rnd("st" + id) * 3)) % 3);
      return {
        id, slug,
        name: `${d.name.split(" ")[0]} ${HOTEL_NAMES[i % HOTEL_NAMES.length]}`,
        address: `${d.name}, ${d.country}`,
        description: `A thoughtfully selected ${stars}-star stay in ${d.name}, with convenient access to local highlights. Designed for comfortable nights, easy arrivals and a relaxed base for exploring.`,
        checkIn: "14:00", checkOut: "11:00",
        highlights: ["Comfortable rooms", "Helpful front desk", "Convenient location", "Flexible stay options"],
        locationNote: `Sample location information for ${d.name}; exact property address and map pin would be verified before a real booking.`,
        roomOptions: [
          { name: "Standard room", detail: "1 double or twin bed · room only", multiplier: 1 },
          { name: "Deluxe room", detail: "Larger room · breakfast option", multiplier: 1.28 }
        ],
        policies: ["Check-in from 14:00", "Check-out by 11:00", "Guest ID required at check-in", "Cancellation terms need supplier confirmation"],
        stars,
        rating: (3.8 + RR.rnd("r" + id) * 1.1).toFixed(1),
        nightUsd: Math.round((d.from * 0.12 + stars * 25 + RR.rnd("hp" + id) * 30) / 5) * 5,
        amenities: AMENITIES.filter((_, k) => RR.rnd(id + k) > 0.4).slice(0, 4)
      };
    });
  };
  // Rooms free on EVERY night of the stay (0 = hotel removed from results)
  RR.hotelRooms = (hotel, checkin, checkout) => {
    const n = RR.nights(checkin, checkout);
    if (n < 1) return 0;
    let min = Infinity;
    for (let k = 0; k < n; k++) min = Math.min(min, RR.roomsLeft(hotel.id, RR.addDays(checkin, k)));
    return min === Infinity ? 0 : min;
  };
  RR.hotelsAvailable = (slug, checkin, checkout, rooms = 1) =>
    RR.hotelsIn(slug)
      .map((h) => ({ ...h, roomsLeft: RR.hotelRooms(h, checkin, checkout) }))
      .filter((h) => h.roomsLeft >= rooms);

  // ---------- Packages (tours & Umrah) ----------
  RR.packages = [
    { id: "tour-hunza", type: "tour", title: "Hunza Valley Explorer", dest: "hunza", nights: 5, priceUsd: 718, includes: ["Return flights", "Hotel stay", "Daily breakfast", "Local transfers"] },
    { id: "tour-skardu", type: "tour", title: "Skardu & Deosai Adventure", dest: "skardu", nights: 6, priceUsd: 820, includes: ["Return flights", "Jeep safari", "Hotel stay", "Guide"] },
    { id: "tour-naran", type: "tour", title: "Naran & Kaghan Lakes Escape", dest: "naran", nights: 4, priceUsd: 395, includes: ["Hotel stay", "Local transfers", "Lake Saif-ul-Malook visit", "Breakfast"] },
    { id: "tour-swat", type: "tour", title: "Swat Valley & Malam Jabba", dest: "swat", nights: 5, priceUsd: 460, includes: ["Hotel stay", "Valley sightseeing", "Local transfers", "Breakfast"] },
    { id: "tour-murree", type: "tour", title: "Murree & Galiyat Retreat", dest: "murree", nights: 3, priceUsd: 295, includes: ["Hotel stay", "Private transfers", "Viewpoint visits", "Breakfast"] },
    { id: "tour-neelum", type: "tour", title: "Neelum Valley Scenic Journey", dest: "neelum", nights: 5, priceUsd: 430, includes: ["Hotel stay", "Local transport", "Valley sightseeing", "Breakfast"] },
    { id: "tour-istanbul", type: "tour", title: "Istanbul & Cappadocia Classic", dest: "istanbul", nights: 7, priceUsd: 1190, includes: ["Return flights", "Hotel stay", "Bosphorus cruise", "Breakfast"] },
    { id: "tour-cappadocia", type: "tour", title: "Cappadocia Balloon Escape", dest: "cappadocia", nights: 4, priceUsd: 990, includes: ["Return flights", "Cave hotel", "Balloon ride", "Transfers"] },
    { id: "tour-dubai", type: "tour", title: "Dubai Desert & City", dest: "dubai", nights: 4, priceUsd: 690, includes: ["Return flights", "Hotel stay", "Desert safari", "City tour"] },
    { id: "tour-bangkok", type: "tour", title: "Bangkok Temples & Markets", dest: "bangkok", nights: 4, priceUsd: 560, includes: ["Return flights", "Hotel stay", "Temple tour", "Street food walk"] },
    { id: "tour-bali", type: "tour", title: "Ubud & Bali Retreat", dest: "bali", nights: 6, priceUsd: 1040, includes: ["Return flights", "Villa stay", "Rice terrace tour", "Transfers"] },
    { id: "tour-swiss", type: "tour", title: "Swiss Alps Panorama", dest: "swiss-alps", nights: 8, priceUsd: 2350, includes: ["Return flights", "Hotel stay", "Rail pass", "Breakfast"] },
    { id: "tour-kyoto", type: "tour", title: "Kyoto Temples & Gardens", dest: "kyoto", nights: 6, priceUsd: 1690, includes: ["Return flights", "Ryokan stay", "Guide", "Rail pass"] },
    { id: "umrah-economy", type: "umrah", title: "Umrah Economy", dest: "makkah", nights: 9, priceUsd: 1450, times: ["02:30", "23:00"], includes: ["Return flights", "Hotel near Haram", "Visa assistance", "Ziyarat guide"] },
    { id: "umrah-standard", type: "umrah", title: "Umrah Standard", dest: "makkah", nights: 10, priceUsd: 1990, times: ["02:30", "23:00"], includes: ["Return flights", "4-star hotel", "Visa assistance", "Ziyarat tour", "Meals"] },
    { id: "umrah-premium", type: "umrah", title: "Umrah Premium (Makkah + Madinah)", dest: "madinah", nights: 12, priceUsd: 2990, times: ["02:30", "23:00"], includes: ["Return flights", "5-star hotels", "Visa assistance", "Private transfers", "Ziyarat tour"] }
  ];
  RR.packageTimes = (p) => p.times || ["07:00", "13:00"];
  // Departure times with seats left for this date
  RR.departures = (pkg, date, pax = 1) =>
    RR.packageTimes(pkg).filter((t) => RR.isAvailable(pkg.id + "|" + t, date, 0.6) && RR.seatsLeft(pkg.id + t, date) >= pax);
  RR.packagesOn = (date, pax = 1, type = "", dest = "", slot = "any") =>
    RR.packages
      .filter((p) => (!type || p.type === type) && (!dest || p.dest === dest))
      .map((p) => ({ ...p, slots: RR.departures(p, date, pax).filter((t) => RR.inSlot(t, slot)) }))
      .filter((p) => p.slots.length > 0);

  // ---------- Special fares ----------
  RR.fares = [
    { from: "Karachi", fromCode: "KHI", to: "Istanbul", toCode: "IST", cls: "Economy Class · Round-trip", priceUsd: 540, img: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=900&q=80", alt: "Blue Mosque and skyline of Istanbul at dusk", featured: false },
    { from: "Lahore", fromCode: "LHE", to: "Dubai", toCode: "DXB", cls: "Business Class · One-way", priceUsd: 690, img: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80", alt: "Dubai skyline illuminated at night", featured: true },
    { from: "Islamabad", fromCode: "ISB", to: "Bangkok", toCode: "BKK", cls: "Economy Class · One-way", priceUsd: 460, img: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=900&q=80", alt: "Golden temple architecture in Bangkok along the river", featured: false }
  ];
})(window.RR);
