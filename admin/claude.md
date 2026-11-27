# Azhagan Murugan Temple — Admin Portal (`admin/`)

**Scope of this file:** this folder only. The internal management / command-centre app.
Parent blueprint: `../claude.md`. Sibling app: `../devotee/claude.md`.
Deploy target: `azhagan-murugan-admin.vercel.app`

---

## 1. What this app is

The internal operations console for Azhagan Murugan Temple, Hosur. It is a
**dark-themed command centre**, not a marketing site. Temple staff, security and
the committee use it to run a hilltop temple whose **entry is a natural
bottleneck** and whose footfall spikes hard during Sashti, Thaipusam and
Karthikai.

The two features that win the client are **Crowd Management** and **CCTV
Monitoring**. Everything else supports them. Build those to a level that looks
like a real control room on a wall-mounted screen.

Desktop-first (control room / office laptop), but must stay usable on a tablet
for staff walking the grounds.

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
| Charts | recharts | ^2.12 |
| Tables | @tanstack/react-table | ^8.20 |
| Icons | lucide-react | ^0.441 |
| Date | date-fns | ^3.6 |
| Forms | react-hook-form | ^7.53 |
| Validation | zod | ^3.23 |
| Toast | sonner | ^1.5 |
| PDF | @react-pdf/renderer | ^3.4 |

No backend. Auth is a mock login with role-based redirect — see §9.

---

## 3. Folder structure

```
admin/
├── public/
│   └── feeds/               # looping placeholder clips + stills for CCTV sim
├── src/
│   ├── components/
│   │   ├── ui/              # DataTable, StatCard, Badge, Modal, Drawer, Tabs, Skeleton
│   │   ├── layout/          # Sidebar, Topbar, PageShell, CommandPalette
│   │   ├── dashboard/       # OverviewCards, CrowdTrendMiniChart, AlertsFeed
│   │   ├── crowd/           # TempleZoneMap, ZoneDetailPanel, DensityTrendChart,
│   │   │                    # AlertThresholdConfig, GateControlPanel, FlowAnalytics
│   │   ├── cctv/            # CameraGrid, CameraPlayer, AIOverlay, CameraStatusBar,
│   │   │                    # TimelineScrubber, BookmarkManager
│   │   ├── queue/           # TokenDashboard, QueueMonitor, SlotEditor, ScanLog
│   │   ├── events/          # EventManager, ScheduleEditor, VolunteerAssignment
│   │   ├── donations/       # DonationTable, RevenueChart, DonorDrawer, Batch80G
│   │   ├── parking/         # ParkingMap, SlotStatus, VehicleLog, OccupancyChart
│   │   └── reports/         # ReportBuilder, ExportPanel, ScheduledReports
│   ├── pages/               # one file per route (§4)
│   ├── hooks/               # useLiveTick, useZoneAlerts, useCameraFeed, useTable
│   ├── context/             # AuthContext, ThemeContext
│   ├── store/               # zustand: authStore, crowdStore, cctvStore, alertStore
│   ├── lib/                 # mock service layer, simulators, formatters, cn()
│   ├── shared/              # types, constants, mock-data (mirrors devotee/src/shared)
│   ├── styles/              # index.css with Tailwind layers + tokens
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── tailwind.config.js
├── vite.config.ts
└── vercel.json              # SPA rewrite
```

> `src/shared/` is kept byte-identical with `devotee/src/shared/`. Change it in
> one place, copy to the other. It holds every `interface` and every mock generator.

---

## 4. Routes

| Route | Page | Key components |
|---|---|---|
| `/login` | Admin Login | `LoginForm` (email + password), temple-logo background, role-based redirect |
| `/` | Dashboard | `StatCards` (live crowd, tokens, revenue, cameras, parking), `CrowdTrendMiniChart`, `AlertsFeed` (last 10), `QuickActions` |
| `/crowd` | Crowd Management | `TempleZoneMap` (interactive), `ZoneDetailPanel`, `DensityTrendChart`, `AlertThresholdConfig`, `GateControlPanel`, `PredictiveEstimation` |
| `/crowd/alerts` | Crowd Alerts | `AlertTimeline`, `ActiveAlertCards`, `AlertHistory` table, `ThresholdEditor` |
| `/crowd/incidents` | Incident Log | `IncidentTable` (filterable), `CreateIncidentForm`, `IncidentDetailDrawer`, `ResponseTeamAssignment` |
| `/cctv` | CCTV Dashboard | `CameraGrid` (2×2 / 3×3 / 4×4), `CameraPlayer` (click to enlarge), `CameraStatusBar`, `AIOverlayToggle`, `SnapshotCapture` |
| `/cctv/playback` | Recording Playback | `TimelineScrubber`, `CameraSelector`, `PlaybackControls`, `BookmarkManager`, `ClipExporter` |
| `/cctv/health` | Camera Health | `CameraStatusTable`, `UptimeChart`, `SignalQualityBars`, `MaintenanceScheduler` |
| `/queue` | Queue & Tokens | `TokenDashboard` (issued vs redeemed), `SlotUtilizationHeatmap`, `LiveQueueMonitor`, `TokenScanLog` |
| `/queue/slots` | Slot Management | `SlotConfigGrid`, `CreateSlotForm`, `BulkSlotEditor` (festival mode), `CapacityAdjuster` |
| `/events` | Event Manager | `EventCalendar` (month/week), `CreateEventForm`, `EventDetailEditor`, `VolunteerAssignment`, `CrowdMultiplierSetter` |
| `/donations` | Donation Tracker | `DonationTable` (sortable, filterable), `RevenueChart`, `DonorProfile` drawer, `80GBatchGenerator` |
| `/seva` | Seva Manager | `SevaConfigTable`, `PricingEditor`, `PriestAssignment`, `DailyScheduleView`, `BookingApprovalQueue` |
| `/annadanam` | Annadanam Manager | `MealPlannerCalendar`, `InventoryTracker`, `VolunteerShiftBoard`, `MealCountDashboard` |
| `/parking` | Parking Management | `InteractiveParkingMap` (SVG slot states), `VehicleEntryExitLog`, `OccupancyChart`, `OverflowActivation` |
| `/staff` | Staff & Volunteers | `StaffDirectory`, `ShiftScheduler` (drag-and-drop), `RolePermissionMatrix`, `AttendanceLog` |
| `/notifications` | Notification Center | `ComposeNotification`, `ScheduleManager`, `TemplateLibrary`, `DeliveryLog` |
| `/reports` | Reports & Export | `ReportBuilder` (metrics, date range, format), `ScheduledReports`, `ExportHistory` |
| `/settings` | System Settings | `AlertThresholds`, `CameraConfig`, `SlotDefaults`, `LanguageConfig`, `UserManagement`, `AuditLog` |

All routes except `/login` sit behind a `RequireAuth` guard and render inside the
sidebar shell. Lazy-loaded with skeleton fallbacks.

---

## 5. Design system

### Tokens

The client fixed five colours and said where each goes. Taken literally, that
makes the admin a **light workspace with a deep-green rail** — not the dark
command centre the parent blueprint described. Video surfaces (CCTV tiles, the
zone map) stay dark, because footage is unreadable on ivory.

| Token | Hex | Usage |
|---|---|---|
| `admin-rail` / `temple-deep` | `#0B3026` | **Temple Green** — sidebar and selected navigation |
| `admin-navy` | `#FAF7F1` | **Warm Ivory** — dashboard background (name kept from the dark build) |
| `admin-surface` | `#FFFFFF` | Cards and panels |
| `temple-gold` | `#D99628` | **Saffron Gold** — primary highlights, active nav marker |
| `temple-crimson` | `#E22E26` | **Critical Red** — security warnings and alerts |
| `temple-green` | `#16834A` | **Success Green** — live camera status, healthy occupancy |
| `temple-saffron` | `#DB6A1E` | Derived — the tier between gold and red |
| `admin-accent` / `admin-border` | `#F2EDE2` / `#E6DFD1` | Hover wells / hairlines |
| `admin-media` | `#06201A` | CCTV tiles and the zone map |
| `ink` / `ink-soft` / `ink-mute` | `#16241E` / `#3F4F48` / `#6B7B74` | Values, body, captions |

Saffron Gold appears in the rail **only** on the selected row, so it keeps its
meaning. Critical Red is held back for the genuinely bad number and is never
spent as an ordinary chart series.

### Typography
- **Display:** Playfair Display — login screen and brand lockup only
- **UI / body:** Inter — compact sizes (12–14px base in dense views)
- **Data:** JetBrains Mono — tables, camera IDs, counts, timestamps, token numbers

### Principles
Light, data-dense workspace with a Temple Green rail. Compact typography, 8px
grid, 8px radius, hairline borders rather than heavy cards. Every live surface
carries a `LIVE` badge with a pulsing dot in Success Green, so the client can
see at a glance that the data is moving. Stat cards carry their tone on a left
accent rail, leaving the number itself ink-black and readable across a room.

---

## 6. Crowd Management — build notes (core feature)

**Zones:** Entry Gate, Queue Corridor, Sanctum, Pradakshina Path, Hilltop Steps,
Parking, Annadanam Hall. Each has `maxCapacity`, `currentCount`, `densityLevel`
and `coordinates` for placement on the layout map.

- `TempleZoneMap` is a hand-authored SVG of the temple layout with a polygon per
  zone, filled by density colour, animating on each tick. Click a zone to open
  `ZoneDetailPanel`.
- Zone cards show: current count, max capacity, % occupied, trend arrow
  (rising / falling), estimated time to clear.
- `FlowAnalytics` animates devotee movement along paths between zones and
  highlights bottlenecks — the hilltop stairs and the narrow queue corridor.
- **Thresholds:** Yellow 75%, Orange 85%, Red 95%, configurable per zone. Crossing
  one pushes a `CrowdAlert` into `alertStore`, raises a Sonner toast and appends
  to `AlertsFeed`.
- `GateControlPanel` — open/close gates, divert to alternate route, emergency
  lockdown. Actions are simulated but must visibly change the map state.
- `PredictiveEstimation` — next-hour and next-day forecast derived from token
  bookings + festival calendar + historical curve.
- `IncidentLogger` — medical, crowd-surge, lost-person, theft, fire, other;
  assign response team; track open → responding → resolved.

---

## 7. CCTV Dashboard — build notes (core feature)

**14 cameras**, mapped to zones: Main Gate (2), Hilltop Stairs (2), Queue Line (3),
Sanctum Entrance (1), Parking Lot (2), Pradakshina Path (2), Annadanam Hall (1),
Emergency Exit (1).

- Feeds are **simulated**: looping placeholder clips from `public/feeds/`, with
  static stills under a slow CSS pan/scan as fallback. Each tile carries a camera
  ID in JetBrains Mono, a timestamp that ticks, and a REC dot.
- Grid toggles between 2×2, 3×3 and 4×4; click any tile to enlarge full screen.
- Controls: play/pause, snapshot capture, 1× / 2× / 4× playback speed, PiP.
- `AIOverlay` — simulated detection drawn over the feed: crowd-density heat
  rectangles, unattended-object alert, perimeter breach, unusual gathering.
  Toggleable per camera and globally.
- Playback: timeline scrubber, bookmark incidents, export clip (simulated),
  24h / 48h / 7d retention selector.
- Health: online / offline / maintenance, uptime %, last-seen, signal quality 0–100.
- Night-vision toggle — swap to a green-tinted infrared treatment via CSS filter.

---

## 8. Mock data strategy

All data lives in `src/shared/mock-data/`, consumed through `src/lib/` service
functions so the app can be pointed at a real API later without touching a
component.

- **Crowd:** `setInterval` tick, realistic fluctuation — peaks 10 AM and 6 PM,
  trough 2 PM, festival multiplier from the event calendar. Admin and devotee
  apps use the same generator so the two portals agree.
- **Cameras:** 14 fixed records; status flips occasionally to show the health
  page doing something real.
- **Donations:** 200+ seeded entries across 6 months, realistic Tamil donor names
  and Indian amounts.
- **Tokens:** 50–100/day, format `AMT-2026-1127-0042`.
- **Events:** actual 2026–2027 Tamil festival calendar dates.
- **Parking:** occupancy animated in sync with crowd level.

---

## 9. Mock auth

- `/login` accepts any well-formed email with a non-empty password. Seed a few
  known accounts with roles: `super-admin`, `crowd-officer`, `accounts`, `priest`.
- Role drives sidebar visibility and the `RolePermissionMatrix` in `/settings`.
- Session persisted in `localStorage` via `authStore`. No real credentials, no
  real tokens. Label it clearly as a prototype login.

---

## 10. Build order

1. **Foundation** — scaffold, tokens, Tailwind config, `ui/` primitives
   (`DataTable`, `StatCard`, `Badge`, `Drawer`, `Modal`), sidebar + topbar shell,
   router with all routes stubbed, mock auth guard.
2. **Dashboard** — stat cards, mini trend chart, alerts feed, quick actions.
3. **Crowd Management** — zone map, zone panel, trend chart, thresholds, gate
   controls, predictive widget, alerts page, incidents page.
4. **CCTV** — camera grid, enlarge, controls, AI overlay, playback, health.
5. **Queue & Tokens** — dashboard, utilisation heatmap, live monitor, slot config.
6. **Admin features** — events, donations, seva, annadanam, parking, staff.
7. **Notifications / Reports / Settings**.
8. **Polish** — lazy loading, code splitting, tablet sweep, demo script, deploy.

---

## 11. Conventions

- TypeScript strict. No `any` in committed code.
- Functional components, named exports; one component per file.
- Tailwind utility classes only. Shared class strings go through `cn()`
  (`clsx` + `tailwind-merge`).
- All tables use `@tanstack/react-table` through a single `DataTable` wrapper —
  sorting, filtering, pagination and CSV export implemented once.
- All charts use Recharts with a shared theme object; no inline hex in charts.
- Numbers in tables and stat cards use JetBrains Mono and tabular figures.
- Currency always `₹` with Indian grouping (`₹1,00,000`).
- Simulated destructive actions (lockdown, gate close, clip export) still ask for
  confirmation — the demo should show the guardrails.
- Never ship a real auth, payment or camera integration — simulate and label it.
