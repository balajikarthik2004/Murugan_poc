# Azhagan Murugan Temple — Devotee Portal (`devotee/`)

**Scope of this file:** this folder only. The public-facing devotee web app.
Parent blueprint: `../claude.md`. Sibling app: `../admin/claude.md`.
Deploy target: `azhagan-murugan.vercel.app`

---

## 1. What this app is

The public website for Azhagan Murugan Temple, Hosur — a hilltop Murugan temple
built on a ₹4 Crore budget, home to a **92-foot Murugan statue** consecrated
**June 8, 2025**, with **Maha Kumbhabhishekam on November 3, 2025**.

Address: Opposite the new Municipality, Bagalur Road, Thillai Nagar,
Hosur-635109, Tamil Nadu. Coordinates ~12.724°N, 77.825°E.

The app must convey: the **grandeur of the 92-ft statue**, the **hilltop
spiritual setting**, the **new modern construction**, and the blend of
**traditional Tamil temple architecture with modern amenities**.

**Mobile-first is non-negotiable — 70%+ of traffic will be mobile.**

### Deities to represent
Lord Muruga (primary), Saneeswaran (dedicated big sannadhi), Guru, Vinayagar,
Sivan, Dhurgai, Naga Devis, Nava Kirakam, and a small Vishnu shrine.

### Festivals that drive the calendar
Vaikasi Visakam, Skanda Sashti, Karthikai Deepam, Somawara, Thaipusam,
Panguni Uthiram, Aadi Krithigai, Maha Shivaratri, Vinayaka Chaturthi.

### Crowd reality the UI must reflect
Peak footfall during Sashti, Thaipusam, Karthikai. Daily local traffic from
Thillai Nagar, Brindavan Nagar, TNHB Phase 7. Weekend spikes from Bangalore
(33 km). The **hilltop location creates a natural bottleneck at entry** — crowd
information is a headline feature, not a footnote.

---

## 2. Tech stack (pinned)

| Layer | Package | Version |
|---|---|---|
| Framework | react, react-dom | ^18.3 |
| Build | vite | ^5.4 |
| Language | typescript | ^5.5 |
| Styling | tailwindcss | ^3.4 |
| Routing | react-router-dom | ^6.26 |
| State | zustand | ^4.5 |
| Animation | framer-motion | ^11.5 |
| Icons | lucide-react | ^0.441 |
| Date | date-fns | ^3.6 |
| i18n | react-i18next, i18next | ^15.0 |
| Forms | react-hook-form | ^7.53 |
| Validation | zod | ^3.23 |
| Toast | sonner | ^1.5 |
| QR | qrcode.react | ^3.1 |
| PDF | @react-pdf/renderer | ^3.4 |

No backend. Every data source is mock/simulated — see §6.

---

## 3. Folder structure

```
devotee/
├── public/
│   └── images/              # temple photos, deity art, og image
├── src/
│   ├── components/
│   │   ├── ui/              # Button, Card, Badge, Modal, Input, Tabs, Skeleton
│   │   ├── layout/          # Header, Footer, MobileNav, PageShell
│   │   ├── temple/          # TempleHero, DeityCard, VirtualTour, HistoryTimeline
│   │   ├── darshan/         # QueueStatus, SlotPicker, TokenForm, TokenCard
│   │   ├── events/          # FestivalCard, EventCalendar, Countdown
│   │   ├── donation/        # DonationForm, SevaSelector, Receipt, PaymentSimulator
│   │   └── common/          # LanguageSwitcher, LiveBadge, CrowdMeter, SectionTitle
│   ├── pages/               # one file per route (§4)
│   ├── hooks/               # useLanguage, useCrowdLevel, useCountdown, useMediaQuery
│   ├── context/             # LanguageContext, ThemeContext (a11y prefs)
│   ├── store/               # zustand: crowdStore, bookingStore, prefsStore
│   ├── lib/                 # mock service layer, formatters, cn()
│   ├── shared/              # types, constants, mock-data (mirrors admin/src/shared)
│   ├── i18n/                # en.json, ta.json, hi.json + config
│   ├── styles/              # index.css with Tailwind layers + tokens
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── tailwind.config.js
├── vite.config.ts
└── vercel.json              # SPA rewrite
```

> `src/shared/` is kept byte-identical with `admin/src/shared/`. Change it in one
> place, copy to the other. It holds every `interface` and every mock generator.

---

## 4. Routes

| Route | Page | Key components |
|---|---|---|
| `/` | Home | `TempleHero` (92-ft statue, parallax, Om particles), `LiveCrowdBadge`, `QuickActions`, `FestivalCountdown`, `DeityCarousel`, `TestimonialsSlider` |
| `/darshan` | Darshan Booking | `LiveQueueStatus`, `SlotPicker` (calendar + time grid), `TokenForm` (name, phone, count, priority), `QRPreview`, `BookingConfirmation` |
| `/darshan/status` | My Token | `TokenCard` with QR, live queue position, estimated entry time, cancel |
| `/crowd` | Live Crowd Status | `TempleLayoutMap` (interactive SVG zones), `ZoneDensityCards`, `BestTimeToVisit` chart, `ParkingStatus` widget |
| `/events` | Festivals & Events | `TamilCalendar`, `FestivalGrid`, `EventDetail` modal, `NotificationOptIn` |
| `/seva` | Seva Booking | `SevaGrid` with pricing, `DateTimePicker`, `DevoteeForm` (name, gothram, nakshatram), `PaymentSimulator` |
| `/donate` | Donations | `DonationTypeSelector`, `AmountPicker` (preset + custom), `DonorForm`, `PaymentSimulator`, 80G `ReceiptPreview` |
| `/annadanam` | Annadanam | `TodayMealCount`, `SponsorForm`, `UpcomingSchedule`, `ImpactCounter` |
| `/temple` | Temple Info | `HistoryTimeline`, `DeityGallery`, `ArchitectureShowcase`, `360VirtualTour`, Timings, DressCode, Rules |
| `/gallery` | Gallery | `MasonryGrid`, `LightboxViewer`, `CategoryFilter` (Temple / Festivals / Construction / Deities) |
| `/contact` | Contact & Directions | Map embed, `DirectionsAccordion` (Bangalore, Chennai, Coimbatore), `ContactForm`, office details |
| `/notifications` | My Alerts | `NotificationList`, `PreferenceToggle` |
| `/signin` | Devotee sign-in | Split layout, `DEMO_DEVOTEES` quick-fill, link to register |
| `/register` | Create account | Name/phone required; gothram and nakshatram optional |
| `/account` | Devotee dashboard | Totals offered, active token, recent activity, membership, live crowd |
| `/account/bookings` | Darshan & seva history | Year filter, tabbed by kind |
| `/account/donations` | Donation history | Grouped by Indian financial year, 80G receipts |
| `/account/membership` | Membership | Four tiers, meal credits, simulated upgrade |
| `/account/annadanam` | Annadanam | Sponsorships, tier meal credits, today's hall |
| `/account/profile` | Profile | Details, gothram/nakshatram, PAN, family members |
| `/account/alerts` | Alert preferences | What to send, and on which channel |

Every `/account/*` route renders inside `AccountShell`, which guards the route
and redirects to `/signin` with the intended path in `location.state`.

All routes lazy-loaded via `React.lazy` + `Suspense` with skeleton fallbacks.

---

## 5. Design system

### Tokens (CSS vars in `styles/index.css`, mapped into `tailwind.config.js`)

Five brand colours are fixed by the client. Everything else in the palette is a
tint or shade derived from them, so the two portals read as one system.

| Token | Hex | Usage |
|---|---|---|
| `temple-deep` | `#0B3026` | **Temple Green** — dark sections, footer, headings, selected nav |
| `ivory` | `#FAF7F1` | **Warm Ivory** — page background |
| `temple-gold` | `#D99628` | **Saffron Gold** — primary highlights, devotional accents |
| `temple-crimson` | `#E22E26` | **Critical Red** — alerts and warnings |
| `temple-green` | `#16834A` | **Success Green** — healthy / low-crowd / confirmed |
| `temple-saffron` | `#DB6A1E` | Derived — the "high" crowd tier, between gold and red |
| `ivory-hi` / `ivory-lo` | `#FFFDF9` / `#F2EDE2` | Raised cards / sunken wells |
| `line` | `#E6DFD1` | Hairline borders |
| `ink` / `ink-soft` / `ink-mute` | `#16241E` / `#4A5B53` / `#76847D` | Body, secondary, caption text |

Class names stay stable across the codebase — `temple-deep` is the dark green,
`temple-green` is the success green. Do not swap them.

### Typography

Two faces carry the site; a third is kept for machine strings only.

- **English display:** Lora — temple branding, section titles, card headings.
  Warm and calligraphic, and unlike a Didone it stays readable down to 14px,
  which matters because the hub sets a lot of small serif headings.
- **Body:** Inter.
- **Tamil display:** Noto Sans Tamil — headings, hero, deity names. Tamil has no
  serif display face here, so `:lang(ta)` headings fall back to the Tamil sans at
  a heavier weight rather than rendering in a mismatched serif.
- **Figures:** the `.num` utility — Inter with tabular lining numerals. Every
  amount, count, percentage, distance, clock time and calendar date wears it, so
  columns of rupees align and live counters do not jitter as they tick. Never
  set a figure in the display serif or the monospace.
- **Machine strings:** the `.code` utility — JetBrains Mono. Token numbers,
  receipt and order references, devotee IDs: anything a devotee reads aloud or
  types back. Nothing else.
- **Brand mark:** the temple's own Murugan artwork (`src/assets/logo.png`, 3 MB).
  Never ship that file to the browser — `public/brand/` holds pre-sized WebP and
  PNG derivatives, and `TempleLogo` picks the right one.

### Root scale
`--font-scale` in `styles/index.css` is `1` on phones and `0.9` from 768px up —
the density the interface was drawn at, equivalent to Chrome's 90% zoom. The
phone exception keeps form controls at 16px so iOS does not zoom on focus; a
`@media (pointer: coarse)` rule pins them regardless. The large-text toggle
lifts whichever base applies by roughly 15%.

### Principles
Warm, spiritual, inviting. Gold gradient accents. Subtle lotus/kolam decorative
patterns (inline SVG, low opacity). Smooth scroll animations via Framer Motion.
Large imagery. 8px spacing grid, 8px default radius, soft shadows.
Skeleton loaders for every async surface.

### Custom SVG icons to author
Om symbol, Vel (spear), Peacock, Lotus, Gopuram silhouette, Murugan silhouette.
Everything else comes from `lucide-react`.

---

## 6. Mock data strategy

All data lives in `src/shared/mock-data/`. Components must consume it through
`src/lib/` service functions (`getCrowdSnapshot()`, `bookToken()`, …) so the
whole app can be pointed at a real API later without touching a component.

- **Crowd:** `setInterval` tick with realistic fluctuation — peaks at 10 AM and
  6 PM, trough at 2 PM, festival multiplier applied from the event calendar.
- **Tokens:** 50–100/day, realistic Tamil names, Indian phone patterns,
  token format `AMT-2026-1127-0042`.
- **Donations:** 200+ seeded entries spanning 6 months.
- **Events:** actual 2026–2027 Tamil festival calendar dates.
- **Parking:** occupancy animated in sync with crowd level.
- **Payments:** `PaymentSimulator` — fake 2s processing, then success + receipt.
  Never integrate a real gateway in the prototype.

---

## 7. Core type contracts

Defined in `src/shared/types/`. Mirror exactly in the admin app.

`Zone`, `Camera`, `DarshanToken`, `TimeSlot`, `TempleEvent`, `Donation`,
`SevaBooking`, `ParkingSlot`, `CrowdAlert`, `Incident` — see `../claude.md` §8
for the authoritative field lists. Every entity with a user-visible name carries
both `name` and `nameTA`.

---

## 8. i18n rules

- Three locales: `en` (default), `ta`, `hi`. **English on a first visit** — it is
  the language the widest share of visitors can read, including the Bangalore
  weekend traffic — with Tamil one tap away in the switcher. The choice persists
  in `localStorage` under `amt.language`; `index.html` ships `lang="en"` and
  `prefsStore` rewrites `documentElement.lang` on every switch.
- No hardcoded user-facing strings in components — everything through `t()`.
- Keys namespaced by page: `home.hero.title`, `darshan.form.phone`, …
- Numbers, dates and currency formatted per locale via `date-fns` and
  `Intl.NumberFormat` with the `en-IN` locale (₹ with Indian digit grouping).

---

## 9. Accessibility requirements

- Screen-reader labels on every interactive element and all custom SVG.
- High-contrast mode toggle, large-text toggle — both persisted in `prefsStore`.
- Full keyboard navigation; visible focus rings; skip-to-content link.
- Respect `prefers-reduced-motion` — disable parallax and particles when set.
- Colour never the sole carrier of meaning (crowd levels carry text + icon too).

---

## 10. Build order

1. **Foundation** — scaffold, tokens, Tailwind config, `ui/` primitives, layout
   shell (Header, MobileNav, Footer), router with all routes stubbed, i18n wired.
2. **Home** — hero with 92-ft statue, parallax, particles, quick actions,
   countdown, deity carousel.
3. **Crowd** — interactive SVG temple-layout map, zone cards, best-time chart.
4. **Darshan** — slot picker → form → QR generation → confirmation → status page.
5. **Temple / Events** — info hub, deity gallery, history timeline, calendar.
6. **Donate / Seva / Annadanam** — forms, payment simulation, 80G receipts.
7. **Gallery / Contact / Notifications** — remaining pages.
8. **Polish** — lazy loading, code splitting, image optimisation, responsive
   sweep (mobile → tablet → desktop), a11y audit, Vercel deploy.

---

## 11. Conventions

- TypeScript strict. No `any` in committed code.
- Functional components, named exports; one component per file.
- Tailwind utility classes only — no CSS modules, no styled-components.
  Shared class strings go through a `cn()` helper (`clsx` + `tailwind-merge`).
- Framer Motion for transitions; keep variants in the component file.
- Currency always `₹` with Indian grouping (`₹1,00,000`).
- Dates rendered via `date-fns` with the active locale.
- Never ship a real payment, auth or SMS integration — simulate and label it.
