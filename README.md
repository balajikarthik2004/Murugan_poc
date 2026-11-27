# Azhagan Murugan Temple — Hosur

Prototype of two production-grade web applications for Azhagan Murugan Temple, Hosur —
home to the **92-foot Lord Muruga statue** consecrated on 8 June 2025.

| Folder | App | Dev port | Deploy target |
|---|---|---|---|
| [`devotee/`](devotee/) | Devotee Portal (public) | `5173` | `azhagan-murugan.vercel.app` |
| [`admin/`](admin/) | Admin Command Center (internal) | `5174` | `azhagan-murugan-admin.vercel.app` |

Each folder is a **standalone Vite app** with its own `claude.md` spec:
[`devotee/claude.md`](devotee/claude.md) · [`admin/claude.md`](admin/claude.md).
The master brief lives in [`claude.md`](claude.md).

---

## Run it

```bash
cd devotee && npm install && npm run dev     # http://localhost:5173
cd admin   && npm install && npm run dev     # http://localhost:5174
```

Build and preview:

```bash
npm run build && npm run preview
```

**Admin login:** any valid email + any password. Four seeded accounts appear on the
login screen (`admin@`, `crowd@`, `accounts@`, `priest@` `azhaganmurugan.org`), each
with a different role that changes what the sidebar shows.

---

## The shared layer

`devotee/src/shared/` and `admin/src/shared/` are **byte-identical copies** holding every
type, constant and mock generator. Both portals run the *same seeded crowd simulation*,
so the public "Live Crowd" page and the admin command centre never disagree about the
numbers.

After editing one, copy it across and confirm:

```bash
cp -r devotee/src/shared admin/src/
diff -r devotee/src/shared admin/src/shared && echo IDENTICAL
```

> Kept as duplicated folders rather than an npm workspace so each app stays a
> self-contained, zero-config Vercel deployment. Moving to `packages/shared` later is a
> mechanical change — nothing imports across the folder boundary.

---

## What is simulated

Everything. There is no backend, no database and no third-party integration.

| Area | How it behaves |
|---|---|
| Crowd density | Seeded simulation, ticking every 3–4s. Peaks ~10 AM and ~6 PM, trough ~2 PM, weekend uplift, festival multipliers from the real event calendar |
| CCTV | 14 cameras. Feeds are **generated scenes** — gradient plates with silhouettes whose count tracks each zone's live density, plus scanlines, REC dot and a ticking timestamp |
| AI overlays | Simulated detections (crowd density, unattended object, perimeter breach, unusual gathering) that drift between renders |
| Payments | 2-second fake processing, then a generated receipt. **No gateway is contacted** |
| Admin auth | `localStorage` session, no credentials verified |
| Notifications | Composed and logged, never delivered |
| Donations | 240 seeded receipts across six months |
| Tokens | 50–100/day, format `AMT-2026-1127-0042` |

Every simulated destructive action (gate hold, emergency lockdown, clip export) still
asks for confirmation — the demo should show the guardrails.

---

## Core differentiators

**Crowd management** — interactive SVG temple map (hill runs bottom→top, entry→sanctum),
seven zones with live counts and density colour, animated flow lines that mark the two
real bottlenecks (hill steps, queue corridor), per-zone configurable thresholds
(yellow 75% / orange 85% / red 95%), gate controls that visibly back devotees up behind a
held gate, emergency lockdown, and next-hour/next-day prediction blending the day curve,
booked tokens and the festival calendar.

**CCTV** — 2×2 / 3×3 / 4×4 grid, click-to-enlarge, play/pause, 1×/2×/4×, night-vision
(IR-tinted CSS filter), toggleable AI overlay, timeline scrubber with bookmarks, and a
health page with uptime and signal-quality tracking.

---

## Verification status

Both apps: TypeScript strict `--noEmit` clean, production build clean.
All **30 routes** headless-rendered (Chrome DevTools Protocol) with zero console errors,
zero exceptions and zero failed requests.

---

## Known gaps before production

- **Festival dates** in `shared/mock-data/events.ts` follow the published 2026–27 Tamil
  panchangam and are accurate to within a day, but tithi-based dates shift with sunrise at
  Hosur. **Confirm against the temple's own panchangam before go-live** (flagged in-file).
- **No photography.** The hero, gallery and event cards use generated SVG/gradient
  artwork. Each is marked in-file with where to drop real images.
- 360° virtual tour is a placeholder.
- Tamil and Hindi translations are complete across the UI but should be reviewed by a
  native speaker before launch.
