/**
 * Mock service layer for the admin portal.
 *
 * Mirrors the devotee app's service boundary: components never import the mock
 * generators directly, so a real API can be dropped in behind these functions.
 */

import {
  ALERT_HISTORY,
  CAMERAS,
  DONATIONS,
  INCIDENTS,
  NOTIFICATIONS,
  SEVA_BOOKINGS,
  STAFF,
  activeAlerts,
  annadanamForDay,
  annadanamSchedule,
  buildParkingSlots,
  buildSnapshot,
  cameraUptimeSeries,
  commandCenterStats,
  dailyCurve,
  dailyFootfall,
  detectionsFor,
  donationsOnDay,
  footfallHistory,
  needsOverflow,
  parkingCurve,
  parkingSummary,
  pendingSevaApprovals,
  predictCrowd,
  queueLines,
  revenueByMonth,
  revenueByType,
  revenueHistory,
  slotsForDay,
  tokenHistory,
  tokensForDay,
  topDonors,
  totalDonations,
  vehicleLog,
  EVENTS_BY_DATE,
  eventsOnDay,
  type CrowdSnapshot,
  type Incident,
  type IncidentType,
  type Zone,
} from '@shared/index';

/* ------------------------------------------------------------------ Crowd */

export function getSnapshot(
  date: Date = new Date(),
  gateState: Record<string, boolean> = {},
): CrowdSnapshot {
  return buildSnapshot(date, gateState);
}

export function getDailyCurve(date: Date = new Date()) {
  return dailyCurve(date);
}

export function getFootfallHistory(days: number) {
  return footfallHistory(days);
}

export function getTodayFootfall(date: Date = new Date()) {
  return dailyFootfall(date);
}

export function getPrediction(date: Date = new Date(), bookedNextHour = 0) {
  return predictCrowd(date, bookedNextHour);
}

export function getZoneById(snapshot: CrowdSnapshot, id: string): Zone | undefined {
  return snapshot.zones.find((z) => z.id === id);
}

/* ----------------------------------------------------------------- Alerts */

export function getAlertHistory() {
  return ALERT_HISTORY;
}

export function getActiveAlerts() {
  return activeAlerts();
}

/* -------------------------------------------------------------- Incidents */

export function getIncidents() {
  return INCIDENTS;
}

export function createIncident(input: {
  type: IncidentType;
  description: string;
  zoneId: string;
  reportedBy: string;
}): Incident {
  return {
    id: `inc-live-${Date.now()}`,
    type: input.type,
    description: input.description,
    zoneId: input.zoneId,
    reportedBy: input.reportedBy,
    reportedAt: new Date(),
    status: 'open',
  };
}

/* ---------------------------------------------------------------- Cameras */

export function getCameras() {
  return CAMERAS;
}

export function getDetections(cameraId: string, density: number) {
  return detectionsFor(cameraId, density);
}

export function getCameraUptime() {
  return cameraUptimeSeries();
}

/* ------------------------------------------------------------ Queue/Token */

export function getTokens(date: Date = new Date()) {
  return tokensForDay(date);
}

export function getSlots(date: Date = new Date()) {
  return slotsForDay(date);
}

export function getTokenHistory(days: number) {
  return tokenHistory(days);
}

export function getQueueLines(date: Date = new Date()) {
  return queueLines(date);
}

/* -------------------------------------------------------------- Donations */

export function getDonations() {
  return DONATIONS;
}

export function getDonationsToday(date: Date = new Date()) {
  return donationsOnDay(date);
}

export function getRevenueByType() {
  return revenueByType();
}

export function getRevenueHistory(days: number) {
  return revenueHistory(days);
}

export function getRevenueByMonth() {
  return revenueByMonth();
}

export function getTopDonors(limit = 10) {
  return topDonors(limit);
}

export function getTotalRevenue() {
  return totalDonations();
}

/* ------------------------------------------------------------------- Seva */

export function getSevaBookings() {
  return SEVA_BOOKINGS;
}

export function getPendingSevaApprovals() {
  return pendingSevaApprovals();
}

/* -------------------------------------------------------------- Annadanam */

export function getAnnadanamToday(date: Date = new Date()) {
  return annadanamForDay(date);
}

export function getAnnadanamSchedule(days = 14) {
  return annadanamSchedule(days);
}

/* ---------------------------------------------------------------- Parking */

export function getParkingSlots(date: Date = new Date()) {
  return buildParkingSlots(date);
}

export function getParkingSummary(date: Date = new Date()) {
  return parkingSummary(date);
}

export function getParkingCurve(date: Date = new Date()) {
  return parkingCurve(date);
}

export function getVehicleLog(date: Date = new Date(), limit = 60) {
  return vehicleLog(date, limit);
}

export function getNeedsOverflow(date: Date = new Date()) {
  return needsOverflow(date);
}

/* ------------------------------------------------------------------ Staff */

export function getStaff() {
  return STAFF;
}

/* ----------------------------------------------------------------- Events */

export function getEvents() {
  return EVENTS_BY_DATE;
}

export function getEventsOnDay(day: Date) {
  return eventsOnDay(day);
}

/* ---------------------------------------------------------- Notifications */

export function getNotifications() {
  return NOTIFICATIONS;
}

/* ------------------------------------------------------------ Dashboard */

export function getCommandCenterStats(date: Date = new Date()) {
  return commandCenterStats(date);
}
