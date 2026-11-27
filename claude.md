Azhagan Murugan Temple — Project Blueprint (claude.md)
Nov 27, 2026 · @Balaji
1. Project Overview
Build two production-grade web applications for Azhagan Murugan Temple, Hosur — a Devotee Portal (public-facing) and an Admin Portal (internal management) — as a prototype that demonstrates the full vision before production development begins.
Client context: The temple committee was impressed by the previous OMG Devi Temple project (omg-devi.vercel.app / omg-devi-admin.vercel.app) and awarded this project based on that work. The goal is to exceed that benchmark significantly.
Core differentiators for this project:
• Real-time crowd management and density monitoring
• CCTV integration dashboard with live feed simulation
• Digital queue/token system for darshan
• Smart parking management
• Festival and event management system
• Donation and seva booking platform
• Multi-language support (Tamil, English, Hindi)
Deployment: Both sites deploy to Vercel. Devotee portal at azhagan-murugan.vercel.app, Admin at azhagan-murugan-admin.vercel.app.
2. Temple Research & Analysis
Location: Hosur City, opposite the new Municipality, Bagalur Road, Thillai Nagar, Hosur-635109, Tamil Nadu, India. Coordinates: ~12.724°N, 77.825°E.
Key facts:
• ₹4 Crore budget construction project — a grand new Murugan temple
• First Murugan Temple built on a hill in Hosur (joining Shivan Hill Temple and Venkateshwara Hill Temple on Hosur's spiritual tourist map)
• 92-foot statue of Lord Murugan consecrated on June 8, 2025 — gained global attention as one of the tallest Murugan statues
• Maha Kumbhabhishekam held November 3, 2025 — thousands of devotees attended from Hosur and surrounding areas
• Facilities: good road connectivity, restrooms, spacious parking area
• Nearby temples: Hosur Shivan Temple (Bagalur Road, Brindavan Nagar), Sri Badhrakaliamman Devi, Chandira Choodeswarar Temple, Prithyengara Temple
Deities present: Lord Muruga (primary), Saneeswaran (dedicated big sannadhi), Guru, Vinayagar, Sivan, Dhurgai, Naga Devis, Nava Kirakam, and a small Vishnu shrine.
Festival calendar (key events for the app): Vaikasi Visakam, Sashti (Skanda Sashti), Karthikai Deepam, Somawara, Thaipusam, Panguni Uthiram, Aadi Krithigai, Maha Shivaratri, Vinayaka Chaturthi.
Crowd patterns: Peak footfall during Sashti, Thaipusam, and Karthikai. Regular daily traffic from local devotees in Thillai Nagar, Brindavan Nagar, and TNHB Phase 7 areas. Weekend spikes from Bangalore visitors (33 km distance). Temple hilltop location creates natural bottleneck at entry — crowd management is critical.
What the app must reflect: The grandeur of the 92-ft statue, the hilltop spiritual setting, the new modern construction, and the blend of traditional Tamil temple architecture with modern amenities.
3. Architecture — Monorepo Structure
azhagan-murugan/
├── packages/
│   └── shared/                  # Shared utilities, types, constants
│       ├── src/
│       │   ├── types/            # TypeScript interfaces (Temple, Event, Devotee, etc.)
│       │   ├── constants/        # Tamil month names, festival data, zone configs
│       │   ├── utils/            # Date formatting, crowd-level calculations
│       │   └── mock-data/        # Realistic mock data for prototype
│       └── package.json
├── apps/
│   ├── devotee/                  # Devotee Portal (public site)
│   │   ├── public/
│   │   │   ├── images/           # Temple photos, deity images, icons
│   │   │   └── fonts/            # Tamil + English fonts
│   │   ├── src/
│   │   │   ├── components/       # Reusable UI components
│   │   │   │   ├── ui/           # Button, Card, Badge, Modal, Tabs
│   │   │   │   ├── layout/       # Header, Footer, Sidebar, MobileNav
│   │   │   │   ├── temple/       # TempleHero, DeityCard, VirtualTour
│   │   │   │   ├── darshan/      # QueueStatus, TokenBooking, LiveCount
│   │   │   │   ├── events/       # FestivalCard, EventCalendar, Countdown
│   │   │   │   ├── donation/     # DonationForm, SevaSelector, Receipt
│   │   │   │   └── common/       # LanguageSwitcher, LiveBadge, CrowdMeter
│   │   │   ├── pages/            # Route-level page components
│   │   │   ├── hooks/            # useLanguage, useCrowdLevel, useCountdown
│   │   │   ├── context/          # LanguageContext, ThemeContext
│   │   │   ├── lib/              # API helpers, mock service layer
│   │   │   ├── i18n/             # Tamil, English, Hindi translations
│   │   │   └── styles/           # Global styles, Tailwind config
│   │   ├── index.html
│   │   ├── tailwind.config.js
│   │   └── vite.config.ts
│   └── admin/                    # Admin Portal (internal dashboard)
│       ├── src/
│       │   ├── components/
│       │   │   ├── ui/           # Admin-specific UI (DataTable, StatCard)
│       │   │   ├── dashboard/    # OverviewCards, CrowdHeatmap, AlertsFeed
│       │   │   ├── crowd/        # ZoneManager, DensityMap, FlowAnalytics
│       │   │   ├── cctv/         # CameraGrid, CameraPlayer, AlertPanel
│       │   │   ├── queue/        # TokenManager, QueueMonitor, SlotEditor
│       │   │   ├── events/       # EventManager, ScheduleEditor
│       │   │   ├── donations/    # DonationTracker, RevenueChart
│       │   │   ├── parking/      # ParkingMap, SlotStatus, VehicleLog
│       │   │   └── reports/      # ReportBuilder, ExportPanel
│       │   ├── pages/
│       │   ├── hooks/
│       │   ├── context/
│       │   └── lib/
│       ├── tailwind.config.js
│       └── vite.config.ts
├── package.json                  # Workspace root (npm workspaces)
└── turbo.json                    # Turborepo config (optional)
Both apps are independent React (Vite) + TailwindCSS projects sharing types and mock data through the packages/shared workspace.
4. Devotee Portal — Feature List
Feature
Description
Hero & Temple Showcase
Full-screen hero with the 92-ft Murugan statue, parallax scroll, animated "Om Muruga" particles, temple gallery with hilltop panorama shots
Live Crowd Status
Real-time crowd density indicator (Low / Moderate / High / Very High) with color-coded badge, estimated wait time for darshan, zone-wise breakdown
Digital Darshan Token
Book a darshan time-slot online, receive a QR-code token, view queue position in real time, estimated entry time
Virtual Darshan / 360° Tour
Immersive 360° view of the temple interior, deity close-ups, hilltop vista — for devotees who cannot visit physically
Festival & Events Calendar
Tamil calendar–synced festival list with countdowns, event details, special pooja timings, push notification opt-in
Seva & Pooja Booking
Browse available sevas (Abhishekam, Archana, Annadanam, etc.), select date/time, pay online (prototype: simulated), receive e-receipt
Online Donation
Hundi donation, specific-purpose donation (temple construction, Annadanam fund, education), recurring donation option, 80G receipt
Annadanam Tracker
See today's meal count, sponsor a meal, view upcoming Annadanam schedule
Temple Information Hub
History of Azhagan Murugan Temple, deity descriptions, significance of the 92-ft statue, temple architecture details, timings, dress code, rules
Parking Availability
Real-time parking slot count (Two-wheeler / Car / Bus zones), directions to nearest available lot
Devotee Notifications
Festival alerts, special darshan announcements, crowd advisories, temple closure notices
Multi-Language Support
Tamil (primary), English, Hindi — full i18n across all pages
Accessibility
Screen-reader support, high-contrast mode, large-text toggle, keyboard navigation
Contact & Directions
Google Maps embed, bus/train routes from Bangalore and surrounding cities, temple office contact, feedback form
5. Admin Portal — Feature List
5a. Dashboard & Analytics
Feature
Description
Command Center Overview
Single-screen dashboard showing live crowd count, active cameras, today's token count, donation total, parking occupancy, active alerts — all in real-time stat cards
Visitor Analytics
Daily/weekly/monthly footfall charts, peak-hour heatmaps, festival vs. regular-day comparison, year-over-year trends
Revenue Dashboard
Donation breakdown by type (Hundi, Seva, Annadanam), daily/monthly revenue, top donors list, 80G certificate generation tracker
5b. Crowd Management System (Core Feature)
Feature
Description
Live Crowd Density Map
Interactive temple-layout map with color-coded zones (Entry Gate, Queue Corridor, Sanctum, Pradakshina Path, Parking, Hilltop Steps). Each zone shows real-time person count and density level
Zone-wise Monitoring
Expandable zone cards showing current count, max capacity, % occupied, trend arrow (rising/falling), estimated time to clear
Crowd Flow Analytics
Animated flow visualization showing devotee movement patterns through the temple. Identifies bottlenecks at hilltop stairs, narrow corridors
Automated Alerts
Configurable thresholds per zone — Yellow (75%), Orange (85%), Red (95%) alerts. Push notifications to security staff when triggered
Gate Control Panel
Open/close entry gates digitally, divert crowd to alternate routes, emergency lockdown mode
Predictive Crowd Estimation
Based on token bookings, festival calendar, historical data — predict next-hour and next-day crowd levels
Incident Logger
Log crowd incidents (stampede risk, medical emergency, lost child), assign response team, track resolution
5c. CCTV Monitoring Dashboard (Core Feature)
Feature
Description
Camera Grid View
2×2, 3×3, or 4×4 grid layout showing all camera feeds simultaneously. Click to enlarge any feed to full screen
Camera Locations
Cameras mapped to zones: Main Gate (2), Hilltop Stairs (2), Queue Line (3), Sanctum Entrance (1), Parking Lot (2), Pradakshina Path (2), Annadanam Hall (1), Emergency Exit (1) — 14 cameras total
Feed Controls
Play/pause, snapshot capture, 1×/2×/4× playback speed for recorded footage, picture-in-picture mode
AI Alert Overlay
Simulated AI detection overlays — crowd density heat rectangles, unattended object alerts, perimeter breach alerts, unusual gathering detection
Recording & Playback
Timeline scrubber for recorded footage, bookmark incidents, export clips, 24h/48h/7d retention selector
Camera Health Monitor
Online/offline status per camera, uptime %, last-seen timestamp, signal-quality indicator
Night Vision Toggle
Switch between day/infrared modes (simulated in prototype)
5d. Queue & Token Management
Feature
Description
Token Dashboard
Today's total tokens issued vs. redeemed, hourly slot utilization chart, upcoming slot availability
Slot Configuration
Create/edit time slots, set capacity per slot, block slots for VIP/special darshan, festival-day expanded schedule
Queue Monitor
Live queue length per line, average wait time, throughput rate (devotees/hour), token scan log
VIP/Priority Management
Allocate priority tokens for elderly, differently-abled, pregnant women, VIP guests
5e. Other Admin Features
Feature
Description
Event Manager
Create/edit/delete festivals and events, set special timings, manage volunteer assignments, event-day crowd multiplier
Parking Management
Interactive parking lot map, real-time slot occupancy, vehicle entry/exit log, overflow lot activation
Donation Management
View all donations, generate receipts, 80G certificate batch generation, donor CRM with contact history
Seva Management
Configure available sevas, pricing, priest assignment, daily seva schedule, booking approvals
Annadanam Manager
Daily meal planning, inventory tracker, volunteer shifts, meal-count dashboard
Staff & Volunteer
Staff directory, shift scheduling, role-based access control, attendance log
Notifications Center
Compose and send push notifications to devotees, schedule announcements, template library
Reports & Export
Generate PDF/Excel reports for crowd data, revenue, footfall, incidents. Scheduled auto-reports to committee members
6. Design System
Color Palette
Token
Hex
Usage
--temple-gold
#D4A843
Primary accent — headers, CTAs, divine glow effects
--temple-crimson
#C0392B
Alerts, urgent badges, Shakti elements
--temple-saffron
#E67E22
Secondary accent — festivals, warm highlights
--temple-green
#27AE60
Success states, low-crowd indicators, confirmations
--deep-maroon
#4A0E0E
Dark backgrounds, admin sidebar, premium sections
--ivory
#FFF8F0
Page background — warm, temple-like ambiance
--charcoal
#2C2C2C
Body text
--slate
#64748B
Secondary text, captions
--admin-navy
#1A1A2E
Admin portal dark theme background
--admin-surface
#16213E
Admin cards, panels
--admin-accent
#0F3460
Admin interactive elements
Typography
• Tamil display: Noto Sans Tamil (Google Fonts) — headings, hero text, deity names
• English display: Playfair Display — elegant serif for temple branding
• Body text: Inter — clean, readable at all sizes
• Monospace (admin): JetBrains Mono — data tables, camera IDs, stats
Component Design Principles
• Devotee portal: Warm, spiritual, inviting. Gold gradient accents, subtle lotus/kolam decorative patterns, smooth scroll animations, large imagery. Mobile-first — 70%+ traffic will be mobile.
• Admin portal: Dark-themed command center aesthetic. Data-dense layouts, real-time badges with pulse animations, neon-accent status indicators (green/amber/red), compact typography for dashboards.
• Shared patterns: Rounded corners (8px default), subtle shadows, consistent 8px spacing grid, Framer Motion for page transitions, skeleton loaders for async data.
Iconography
• Lucide React for all UI icons
• Custom SVG icons for: Om symbol, Vel (spear), Peacock, Lotus, Temple gopuram silhouette, Murugan silhouette
7. Tech Stack
Layer
Package
Version
Purpose
Framework
React
^18.3
UI library
Build Tool
Vite
^5.4
Fast dev server, HMR, optimized builds
Language
TypeScript
^5.5
Type safety across both apps
Styling
TailwindCSS
^3.4
Utility-first CSS, responsive design
Routing
React Router
^6.26
Client-side routing, nested layouts
State
Zustand
^4.5
Lightweight global state (crowd data, auth, language)
Animation
Framer Motion
^11.5
Page transitions, micro-interactions, crowd-meter animations
Charts
Recharts
^2.12
Admin analytics — footfall charts, revenue graphs, crowd trends
Icons
Lucide React
^0.441
Consistent icon set across both portals
Date/Time
date-fns
^3.6
Tamil calendar calculations, festival countdowns, relative times
i18n
react-i18next
^15.0
Multi-language support (Tamil, English, Hindi)
Forms
React Hook Form
^7.53
Donation forms, seva booking, login — with Zod validation
Validation
Zod
^3.23
Schema validation for forms and mock API responses
Maps
@react-google-maps/api
^2.19
Temple location, parking lot map, zone overlay
Toast
Sonner
^1.5
Notification toasts — alerts, confirmations
Table
@tanstack/react-table
^8.20
Admin data tables — donations, tokens, incidents
PDF
@react-pdf/renderer
^3.4
Generate 80G receipts, donation certificates, reports
QR Code
qrcode.react
^3.1
Generate darshan tokens with QR codes
Deployment
Vercel
—
Zero-config deployment, preview URLs for each PR
Dev tooling: ESLint + Prettier, Husky pre-commit hooks, npm workspaces for monorepo.
8. Data Models (Key Entities)
// Temple Zone — for crowd management
interface Zone {
  id: string;
  name: string;              // "Main Gate", "Hilltop Stairs", "Sanctum"
  nameTA: string;            // Tamil name
  maxCapacity: number;
  currentCount: number;
  densityLevel: 'low' | 'moderate' | 'high' | 'critical';
  cameras: Camera[];
  coordinates: { x: number; y: number };  // Position on temple layout map
}

// Camera — for CCTV dashboard
interface Camera {
  id: string;
  label: string;             // "CAM-01 Main Gate North"
  zoneId: string;
  status: 'online' | 'offline' | 'maintenance';
  type: 'day' | 'night' | 'ptz';
  feedUrl: string;           // Simulated video source
  lastPing: Date;
  signalQuality: number;     // 0-100
}

// Darshan Token
interface DarshanToken {
  id: string;
  tokenNumber: string;       // "AMT-2026-1127-0042"
  devotee: { name: string; phone: string; count: number };
  slotId: string;
  slotTime: string;          // "10:00 AM - 10:30 AM"
  status: 'booked' | 'checked-in' | 'completed' | 'expired' | 'cancelled';
  qrCode: string;
  bookedAt: Date;
  priority: 'regular' | 'senior' | 'differently-abled' | 'vip';
}

// Time Slot
interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  maxCapacity: number;
  bookedCount: number;
  isBlocked: boolean;
  specialLabel?: string;     // "Festival Special", "VIP Darshan"
}

// Festival / Event
interface TempleEvent {
  id: string;
  name: string;
  nameTA: string;
  date: Date;
  endDate?: Date;
  type: 'festival' | 'special-pooja' | 'annadanam' | 'cultural' | 'maintenance';
  description: string;
  expectedCrowd: 'normal' | 'high' | 'very-high' | 'extreme';
  specialTimings?: { open: string; close: string };
  imageUrl: string;
}

// Donation
interface Donation {
  id: string;
  donorName: string;
  phone: string;
  email?: string;
  amount: number;
  type: 'hundi' | 'seva' | 'annadanam' | 'construction' | 'education' | 'general';
  paymentMethod: 'online' | 'cash' | 'cheque' | 'upi';
  receiptNumber: string;
  is80G: boolean;
  date: Date;
}

// Seva Booking
interface SevaBooking {
  id: string;
  sevaType: string;          // "Abhishekam", "Archana", "Annadanam Sponsorship"
  devotee: { name: string; phone: string; gothram?: string; nakshatram?: string };
  date: Date;
  timeSlot: string;
  amount: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  priestAssigned?: string;
}

// Parking
interface ParkingSlot {
  id: string;
  zone: 'two-wheeler' | 'car' | 'bus';
  slotNumber: string;
  status: 'available' | 'occupied' | 'reserved' | 'blocked';
  vehicleNumber?: string;
  entryTime?: Date;
}

// Crowd Alert
interface CrowdAlert {
  id: string;
  zoneId: string;
  level: 'yellow' | 'orange' | 'red';
  message: string;
  triggeredAt: Date;
  resolvedAt?: Date;
  resolvedBy?: string;
  autoAction?: string;       // "Gate 2 diverted", "Announcement triggered"
}

// Incident
interface Incident {
  id: string;
  type: 'medical' | 'crowd-surge' | 'lost-person' | 'theft' | 'fire' | 'other';
  description: string;
  zoneId: string;
  reportedBy: string;
  reportedAt: Date;
  status: 'open' | 'responding' | 'resolved';
  assignedTeam?: string;
  resolvedAt?: Date;
}
9. Page-by-Page Breakdown
Devotee Portal Routes
Route
Page
Key Components
/
Home
TempleHero (92-ft statue showcase), LiveCrowdBadge, QuickActions (Book Darshan, Donate, Today's Events), FestivalCountdown, DeityCarousel, TestimonialsSlider
/darshan
Darshan Booking
LiveQueueStatus, SlotPicker (calendar + time grid), TokenForm (name, phone, count, priority), QRPreview, BookingConfirmation
/darshan/status
My Token Status
TokenCard with QR, live queue position, estimated entry time, cancel option
/crowd
Live Crowd Status
TempleLayoutMap (interactive SVG with zone overlays), ZoneDensityCards, BestTimeToVisit chart, ParkingStatus mini-widget
/events
Festivals & Events
TamilCalendar, FestivalGrid (cards with images + countdown), EventDetail modal, NotificationOptIn
/seva
Seva Booking
SevaGrid (Abhishekam, Archana, etc. with pricing), DateTimePicker, DevoteeForm (name, gothram, nakshatram), PaymentSimulator
/donate
Donations
DonationTypeSelector, AmountPicker (preset + custom), DonorForm, PaymentSimulator, ReceiptPreview (80G)
/annadanam
Annadanam
TodayMealCount, SponsorForm, UpcomingSchedule, ImpactCounter ("10,000+ meals served")
/temple
Temple Info
HistoryTimeline, DeityGallery (Murugan, Saneeswaran, Vinayagar, etc.), ArchitectureShowcase, 360VirtualTour embed, Timings, DressCode, Rules
/gallery
Photo & Video Gallery
MasonryGrid, LightboxViewer, CategoryFilter (Temple, Festivals, Construction, Deities)
/contact
Contact & Directions
GoogleMap embed, DirectionsAccordion (from Bangalore, Chennai, Coimbatore), ContactForm, TempleOfficeDetails
/notifications
My Alerts
NotificationList, PreferenceToggle (festivals, crowd advisories, special events)
Admin Portal Routes
Route
Page
Key Components
/login
Admin Login
LoginForm (email + password), TempleLogoBackground, role-based redirect
/
Dashboard
StatCards (live crowd, tokens, revenue, cameras, parking), CrowdTrendMiniChart, AlertsFeed (last 10), QuickActions
/crowd
Crowd Management
TempleZoneMap (interactive, draggable), ZoneDetailPanel, DensityTrendChart, AlertThresholdConfig, GateControlPanel, PredictiveEstimation widget
/crowd/alerts
Crowd Alerts
AlertTimeline, ActiveAlertCards, AlertHistory table, ThresholdEditor
/crowd/incidents
Incident Log
IncidentTable (filterable), CreateIncidentForm, IncidentDetailDrawer, ResponseTeamAssignment
/cctv
CCTV Dashboard
CameraGrid (2×2/3×3/4×4 toggle), CameraPlayer (click-to-enlarge), CameraStatusBar, AIOverlayToggle, SnapshotCapture
/cctv/playback
Recording Playback
TimelineScrubber, CameraSelector, PlaybackControls, BookmarkManager, ClipExporter
/cctv/health
Camera Health
CameraStatusTable, UptimeChart, SignalQualityBars, MaintenanceScheduler
/queue
Queue & Tokens
TokenDashboard (issued vs redeemed chart), SlotUtilizationHeatmap, LiveQueueMonitor, TokenScanLog
/queue/slots
Slot Management
SlotConfigGrid, CreateSlotForm, BulkSlotEditor (festival mode), CapacityAdjuster
/events
Event Manager
EventCalendar (month/week view), CreateEventForm, EventDetailEditor, VolunteerAssignment, CrowdMultiplierSetter
/donations
Donation Tracker
DonationTable (sortable, filterable), RevenueChart (by type, by period), DonorProfile drawer, 80GBatchGenerator
/seva
Seva Manager
SevaConfigTable, PricingEditor, PriestAssignment, DailyScheduleView, BookingApprovalQueue
/annadanam
Annadanam Manager
MealPlannerCalendar, InventoryTracker, VolunteerShiftBoard, MealCountDashboard
/parking
Parking Management
InteractiveParkingMap (SVG with slot states), VehicleEntryExitLog, OccupancyChart, OverflowActivation
/staff
Staff & Volunteers
StaffDirectory, ShiftScheduler (drag-and-drop), RolePermissionMatrix, AttendanceLog
/notifications
Notification Center
ComposeNotification, ScheduleManager, TemplateLibrary, DeliveryLog
/reports
Reports & Export
ReportBuilder (select metrics, date range, format), ScheduledReports, ExportHistory
/settings
System Settings
AlertThresholds, CameraConfig, SlotDefaults, LanguageConfig, UserManagement, AuditLog
10. Build Plan — Phased Delivery
Phase 1: Foundation 
• Scaffold monorepo with Vite + React + TypeScript + TailwindCSS for both apps
• Set up shared package with types, constants, and mock data generators
• Build design system: color tokens, typography, base components (Button, Card, Badge, Modal, Input, Table)
• Implement layout shells for both portals (Header, Sidebar, Footer, responsive navigation)
• Set up React Router with all routes (empty pages)
• Configure i18n with Tamil/English/Hindi base translations
Phase 2: Devotee Portal Core 
• Home page with 92-ft statue hero, parallax effects, animated particle background
• Live Crowd Status page with interactive temple zone map (SVG)
• Darshan Token booking flow (slot picker → form → QR generation → confirmation)
• Temple Info page with deity gallery, history timeline, virtual tour placeholder
• Festival & Events calendar with countdown timers
• Donation and Seva booking pages with form flows
Phase 3: Admin Portal Core 
• Dashboard with real-time stat cards, mini-charts, and alerts feed
• Crowd Management — interactive zone map with live density indicators, alert system, gate controls, flow visualization
• CCTV Dashboard — camera grid (simulated feeds using placeholder videos), click-to-enlarge, status monitoring, AI overlay simulation, recording playback UI
• Queue & Token management dashboard with utilization charts
Phase 4: Admin Features & Polish
• Event manager, donation tracker, seva manager, annadanam manager
• Parking management with interactive lot map
• Staff/volunteer management with shift scheduler
• Notification composer and report builder
• Settings and configuration panels
Phase 5: Integration & Demo Polis
• Cross-link both portals (devotee crowd page reflects admin changes)
• Add realistic mock data with Tamil names, realistic donation amounts, actual festival dates
• Performance optimization: lazy loading, code splitting, image optimization
• Responsive testing: mobile, tablet, desktop for both portals
• Demo flow preparation: scripted walkthrough for client presentation
• Deploy both sites to Vercel with custom subdomain setup
Mock Data Strategy (Prototype)
Since this is a prototype, all data is simulated:
• Crowd data: setInterval updates with realistic fluctuation patterns (peak at 10 AM and 6 PM, low at 2 PM)
• CCTV feeds: Looping placeholder video clips with overlay animations. Static images with subtle pan/scan CSS animation as fallback
• Donations: Seeded with 200+ realistic entries spanning 6 months
• Tokens: Generate 50–100 tokens per day with realistic Tamil names and phone patterns
• Events: Actual 2026–2027 Tamil festival calendar dates
• Parking: Animated occupancy simulation synced to crowd levels
All mock data lives in packages/shared/src/mock-data/ and can be swapped for real API calls in production without touching component code.