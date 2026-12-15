/**
 * Azhagan Murugan Temple — shared domain types.
 * Mirrored byte-for-byte between devotee/src/shared and admin/src/shared.
 */

export type DensityLevel = 'low' | 'moderate' | 'high' | 'critical';
export type AlertLevel = 'yellow' | 'orange' | 'red';
export type Language = 'ta' | 'en' | 'hi';

/* ------------------------------------------------------------------ Zones */

export interface Zone {
  id: string;
  name: string;
  nameTA: string;
  nameHI: string;
  maxCapacity: number;
  currentCount: number;
  densityLevel: DensityLevel;
  /** Position on the temple layout map, in SVG viewBox units (0-1000 x 0-700). */
  coordinates: { x: number; y: number };
  /** Polygon points for the layout map, in the same viewBox units. */
  shape: string;
  /** Camera ids watching this zone. */
  cameraIds: string[];
  /** Alert thresholds as a fraction of maxCapacity. */
  thresholds: { yellow: number; orange: number; red: number };
  /** Devotees cleared per minute when flowing normally. */
  throughputPerMin: number;
  isGateControlled: boolean;
  gateOpen: boolean;
}

/* ---------------------------------------------------------------- Cameras */

export type CameraStatus = 'online' | 'offline' | 'maintenance';
export type CameraType = 'day' | 'night' | 'ptz';

export interface Camera {
  id: string;
  label: string;
  zoneId: string;
  status: CameraStatus;
  type: CameraType;
  feedUrl: string;
  posterUrl: string;
  lastPing: Date;
  signalQuality: number;
  uptimePct: number;
  isRecording: boolean;
}

export type AIDetectionKind =
  | 'crowd-density'
  | 'unattended-object'
  | 'perimeter-breach'
  | 'unusual-gathering';

export interface AIDetection {
  id: string;
  cameraId: string;
  kind: AIDetectionKind;
  confidence: number;
  /** Bounding box as percentages of the frame. */
  box: { x: number; y: number; w: number; h: number };
  label: string;
  detectedAt: Date;
}

/* ----------------------------------------------------------------- Tokens */

export type TokenStatus = 'booked' | 'checked-in' | 'completed' | 'expired' | 'cancelled';
export type TokenPriority = 'regular' | 'senior' | 'differently-abled' | 'vip';

export interface DarshanToken {
  id: string;
  tokenNumber: string;
  devotee: { name: string; phone: string; count: number };
  slotId: string;
  slotTime: string;
  visitDate?: string;
  mockPayment?: {
    method: 'upi' | 'card';
    amount: number;
    reference: string;
  };
  darshanKind?: import('../constants').DarshanKind;
  status: TokenStatus;
  qrCode: string;
  bookedAt: Date;
  checkedInAt?: Date;
  priority: TokenPriority;
  queuePosition?: number;
}

export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  maxCapacity: number;
  bookedCount: number;
  isBlocked: boolean;
  specialLabel?: string;
}

/* ----------------------------------------------------------------- Events */

export type EventType = 'festival' | 'special-pooja' | 'annadanam' | 'cultural' | 'maintenance';
export type ExpectedCrowd = 'normal' | 'high' | 'very-high' | 'extreme';

export interface TempleEvent {
  id: string;
  name: string;
  nameTA: string;
  nameHI: string;
  date: Date;
  endDate?: Date;
  type: EventType;
  description: string;
  descriptionTA: string;
  descriptionHI?: string;
  expectedCrowd: ExpectedCrowd;
  /** Multiplier applied to baseline crowd simulation on this day. */
  crowdMultiplier: number;
  specialTimings?: { open: string; close: string; evening?: { open: string; close: string } };
  imageUrl: string;
  volunteersNeeded?: number;
  volunteersAssigned?: number;
}

/* -------------------------------------------------------------- Donations */

export type DonationType =
  | 'hundi'
  | 'seva'
  | 'annadanam'
  | 'construction'
  | 'education'
  | 'general';
export type PaymentMethod = 'online' | 'cash' | 'cheque' | 'upi';

/** How often a gift repeats. Recurring gifts are simulated in the prototype. */
export type DonationFrequency = 'once' | 'monthly' | 'annual';

export interface Donation {
  eventId?: string;
  id: string;
  donorName: string;
  phone: string;
  email?: string;
  amount: number;
  type: DonationType;
  paymentMethod: PaymentMethod;
  receiptNumber: string;
  is80G: boolean;
  panNumber?: string;
  date: Date;
  city?: string;
  /* Fields below are captured by the devotee portal's donation flow. They are
     optional so the seeded admin data stays valid without a migration. */
  frequency?: DonationFrequency;
  /** Donor asked to be left off the public supporters list. */
  anonymous?: boolean;
  /** Sankalpam text — the person the offering is made for. */
  dedication?: string;
  /** Postal address, required on the 80G certificate. */
  address?: string;
}

/* ------------------------------------------------------------------- Seva */

export type SevaStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface SevaDefinition {
  id: string;
  name: string;
  nameTA: string;
  nameHI: string;
  description: string;
  descriptionTA: string;
  amount: number;
  durationMin: number;
  dailyCapacity: number;
  icon: string;
  isActive: boolean;
}

export interface SevaBooking {
  paymentMethod?: PaymentMethod;
  eventId?: string;
  id: string;
  sevaId: string;
  sevaType: string;
  devotee: { name: string; phone: string; gothram?: string; nakshatram?: string };
  date: Date;
  timeSlot: string;
  amount: number;
  status: SevaStatus;
  priestAssigned?: string;
  receiptNumber: string;
}

/* ---------------------------------------------------------------- Parking */

export type ParkingZone = 'two-wheeler' | 'car' | 'bus';
export type ParkingStatus = 'available' | 'occupied' | 'reserved' | 'blocked';

export interface ParkingSlot {
  id: string;
  zone: ParkingZone;
  slotNumber: string;
  status: ParkingStatus;
  vehicleNumber?: string;
  entryTime?: Date;
}

export interface VehicleLogEntry {
  id: string;
  vehicleNumber: string;
  zone: ParkingZone;
  slotNumber: string;
  entryTime: Date;
  exitTime?: Date;
}

/* ----------------------------------------------------------------- Alerts */

export interface CrowdAlert {
  id: string;
  zoneId: string;
  zoneName: string;
  level: AlertLevel;
  message: string;
  occupancyPct: number;
  triggeredAt: Date;
  resolvedAt?: Date;
  resolvedBy?: string;
  autoAction?: string;
}

export type IncidentType = 'medical' | 'crowd-surge' | 'lost-person' | 'theft' | 'fire' | 'other';
export type IncidentStatus = 'open' | 'responding' | 'resolved';

export interface Incident {
  id: string;
  type: IncidentType;
  description: string;
  zoneId: string;
  reportedBy: string;
  reportedAt: Date;
  status: IncidentStatus;
  assignedTeam?: string;
  resolvedAt?: Date;
  notes?: string[];
}

/* -------------------------------------------------------------- Annadanam */

export interface AnnadanamDay {
  date: Date;
  plannedMeals: number;
  servedMeals: number;
  sponsorName?: string;
  sponsorAmount?: number;
  volunteers: number;
  menu: string[];
}

/* ------------------------------------------------------------------ Staff */

export type StaffRole = 'super-admin' | 'crowd-officer' | 'accounts' | 'priest' | 'volunteer';

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  phone: string;
  email: string;
  department: string;
  shift: 'morning' | 'evening' | 'night' | 'off';
  isOnDuty: boolean;
  joinedAt: Date;
}

/* ---------------------------------------------------------- Notifications */

export type NotificationChannel = 'push' | 'sms' | 'in-app';
export type NotificationCategory = 'festival' | 'crowd' | 'darshan' | 'general' | 'emergency';

export interface DevoteeNotification {
  id: string;
  title: string;
  titleTA: string;
  body: string;
  bodyTA: string;
  category: NotificationCategory;
  channel: NotificationChannel;
  sentAt: Date;
  read: boolean;
  deliveredCount?: number;
}

/* --------------------------------------------------------------- Readings */

/** A point on any time-series chart (footfall, revenue, density). */
export interface SeriesPoint {
  label: string;
  value: number;
  secondary?: number;
}

export interface CrowdSnapshot {
  takenAt: Date;
  totalCount: number;
  overallDensity: DensityLevel;
  estimatedWaitMin: number;
  zones: Zone[];
}

/* ------------------------------------------------- Devotee accounts */

export * from './devotee';
