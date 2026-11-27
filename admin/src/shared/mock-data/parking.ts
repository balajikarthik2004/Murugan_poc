import { PARKING_CONFIG } from '../constants';
import type { ParkingSlot, ParkingZone, SeriesPoint, VehicleLogEntry } from '../types';
import { createRng, randomInt, startOfDay } from '../utils';
import { vehicleNumber } from './names';
import { totalPopulationAt } from './crowd';

/**
 * Parking occupancy is derived from the live crowd number so the parking map
 * and the crowd map never contradict each other.
 */

const SLOT_PREFIX: Record<ParkingZone, string> = {
  'two-wheeler': 'TW',
  car: 'C',
  bus: 'B',
};

/** Vehicles per devotee, by zone — most local devotees arrive two to a bike. */
const VEHICLES_PER_DEVOTEE: Record<ParkingZone, number> = {
  'two-wheeler': 0.26,
  car: 0.055,
  bus: 0.0022,
};

export function buildParkingSlots(date: Date = new Date()): ParkingSlot[] {
  const rng = createRng(Math.floor(date.getTime() / 60000));
  const population = totalPopulationAt(date);
  const slots: ParkingSlot[] = [];

  (Object.keys(PARKING_CONFIG) as ParkingZone[]).forEach((zone) => {
    const config = PARKING_CONFIG[zone];
    const demand = Math.round(population * VEHICLES_PER_DEVOTEE[zone]);
    const occupied = Math.min(demand, config.total);
    // A few slots are always reserved for VIP / temple vehicles, a few blocked.
    const reserved = zone === 'car' ? 8 : zone === 'bus' ? 2 : 10;
    const blocked = zone === 'two-wheeler' ? 6 : 2;

    for (let i = 0; i < config.total; i += 1) {
      const slotNumber = `${SLOT_PREFIX[zone]}-${String(i + 1).padStart(3, '0')}`;
      let status: ParkingSlot['status'] = 'available';
      if (i < occupied) status = 'occupied';
      else if (i >= config.total - reserved) status = 'reserved';
      else if (i >= config.total - reserved - blocked) status = 'blocked';

      const slot: ParkingSlot = { id: `${zone}-${i}`, zone, slotNumber, status };
      if (status === 'occupied') {
        slot.vehicleNumber = vehicleNumber(rng);
        const entry = new Date(date);
        entry.setMinutes(entry.getMinutes() - randomInt(rng, 5, 180));
        slot.entryTime = entry;
      }
      slots.push(slot);
    }
  });

  return slots;
}

export function parkingSummary(date: Date = new Date()) {
  const slots = buildParkingSlots(date);
  return (Object.keys(PARKING_CONFIG) as ParkingZone[]).map((zone) => {
    const zoneSlots = slots.filter((s) => s.zone === zone);
    const occupied = zoneSlots.filter((s) => s.status === 'occupied').length;
    const available = zoneSlots.filter((s) => s.status === 'available').length;
    return {
      zone,
      label: PARKING_CONFIG[zone].label,
      labelTA: PARKING_CONFIG[zone].labelTA,
      total: zoneSlots.length,
      occupied,
      available,
      reserved: zoneSlots.filter((s) => s.status === 'reserved').length,
      blocked: zoneSlots.filter((s) => s.status === 'blocked').length,
      occupancyPct: Math.round((occupied / zoneSlots.length) * 100),
    };
  });
}

/** True when the main lots are nearly full and the overflow lot should open. */
export function needsOverflow(date: Date = new Date()): boolean {
  return parkingSummary(date).some((z) => z.zone !== 'bus' && z.occupancyPct >= 92);
}

/** Vehicle entry/exit log for the admin parking page. */
export function vehicleLog(date: Date = new Date(), limit = 60): VehicleLogEntry[] {
  const rng = createRng(startOfDay(date).getTime() / 1000 + 11);
  const zones: ParkingZone[] = ['two-wheeler', 'two-wheeler', 'two-wheeler', 'car', 'car', 'bus'];
  const out: VehicleLogEntry[] = [];

  for (let i = 0; i < limit; i += 1) {
    const zone = zones[Math.floor(rng() * zones.length)];
    const entryTime = new Date(date);
    entryTime.setHours(randomInt(rng, 5, 20), randomInt(rng, 0, 59), 0, 0);
    const hasExited = rng() > 0.45;
    const exitTime = hasExited
      ? new Date(entryTime.getTime() + randomInt(rng, 25, 160) * 60000)
      : undefined;

    out.push({
      id: `veh-${i}`,
      vehicleNumber: vehicleNumber(rng),
      zone,
      slotNumber: `${SLOT_PREFIX[zone]}-${String(randomInt(rng, 1, PARKING_CONFIG[zone].total)).padStart(3, '0')}`,
      entryTime,
      exitTime,
    });
  }
  return out.sort((a, b) => b.entryTime.getTime() - a.entryTime.getTime());
}

/** Hourly parking occupancy curve for charts. */
export function parkingCurve(date: Date = new Date()): SeriesPoint[] {
  const points: SeriesPoint[] = [];
  const twoWheelerTotal = PARKING_CONFIG['two-wheeler'].total;
  const carTotal = PARKING_CONFIG.car.total;

  for (let hour = 5; hour <= 21; hour += 1) {
    const at = new Date(date);
    at.setHours(hour, 0, 0, 0);
    const population = totalPopulationAt(at);
    points.push({
      label: `${String(hour).padStart(2, '0')}:00`,
      value: Math.min(
        100,
        Math.round((population * VEHICLES_PER_DEVOTEE['two-wheeler'] * 100) / twoWheelerTotal),
      ),
      secondary: Math.min(
        100,
        Math.round((population * VEHICLES_PER_DEVOTEE.car * 100) / carTotal),
      ),
    });
  }
  return points;
}
