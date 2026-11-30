import type {
  Floor, Zone, Seat, SeatFinderDatabase, SeatStatus, StudentGamificationProfile
} from '../types/seatFinder';

const SEAT_FINDER_KEY = 'lpu_seat_finder_db_v2';
const SEED_VERSION = 5;

// ── Reference generator ────────────────────────────────────────────────────
export function generateBookingRef(): string {
  const digits = Math.floor(10000 + Math.random() * 90000);
  return `STS-2026-${digits}`;
}

// ── Seed data ──────────────────────────────────────────────────────────────
function buildSeedDatabase(): SeatFinderDatabase {
  const floors: Floor[] = [
    { id: 'fl-g', name: 'Ground Floor', order: 0, isActive: true, description: 'Silent reading and main entrance level study halls.' },
    { id: 'fl-1', name: 'First Floor',  order: 1, isActive: true, description: 'Individual focus study and laptop charging zones.' },
    { id: 'fl-2', name: 'Second Floor', order: 2, isActive: true, description: 'Collaborative discussion and group workspaces.' },
  ];

  const zones: Zone[] = [
    // Ground Floor
    { id: 'z-ga', floorId: 'fl-g', name: 'Silent Reading Zone',      code: 'A', color: '#0C1A38', description: 'Strictly quiet, individual carrels with natural window lighting.', isQuiet: true,  allowsLaptops: true,  allowsGroups: false },
    { id: 'z-gb', floorId: 'fl-g', name: 'Individual Study Zone',    code: 'B', color: '#0E1F3D', description: 'Individual focus work with dual monitors & power.',              isQuiet: true,  allowsLaptops: true,  allowsGroups: false },
    { id: 'z-gc', floorId: 'fl-g', name: 'Laptop & Charging Zone',   code: 'C', color: '#0F2444', description: 'Dedicated power outlets and USB-C ports at every desk.',         isQuiet: false, allowsLaptops: true,  allowsGroups: false },
    { id: 'z-gd', floorId: 'fl-g', name: 'Collaborative Study Zone', code: 'D', color: '#11294C', description: 'Collaborative group study tables and whiteboard bays.',          isQuiet: false, allowsLaptops: true,  allowsGroups: true  },

    // First Floor
    { id: 'z-1a', floorId: 'fl-1', name: 'Silent Reading Zone',      code: 'A', color: '#0C1A38', description: 'Quiet individual study & reference archive.',                   isQuiet: true,  allowsLaptops: true,  allowsGroups: false },
    { id: 'z-1b', floorId: 'fl-1', name: 'Individual Study Zone',    code: 'B', color: '#0E1F3D', description: 'Solo research cubicles.',                                         isQuiet: true,  allowsLaptops: true,  allowsGroups: false },
    { id: 'z-1c', floorId: 'fl-1', name: 'Laptop & Charging Zone',   code: 'C', color: '#0F2444', description: 'High-speed gigabit Wi-Fi and power banks.',                      isQuiet: false, allowsLaptops: true,  allowsGroups: false },
    { id: 'z-1d', floorId: 'fl-1', name: 'Collaborative Study Zone', code: 'D', color: '#11294C', description: 'Interactive project pods.',                                      isQuiet: false, allowsLaptops: true,  allowsGroups: true  },

    // Second Floor
    { id: 'z-2a', floorId: 'fl-2', name: 'Silent Reading Zone',      code: 'A', color: '#0C1A38', description: 'Upper quiet mezzanine.',                                         isQuiet: true,  allowsLaptops: true,  allowsGroups: false },
    { id: 'z-2b', floorId: 'fl-2', name: 'Individual Study Zone',    code: 'B', color: '#0E1F3D', description: 'Panoramic garden-view reading desks.',                           isQuiet: true,  allowsLaptops: true,  allowsGroups: false },
    { id: 'z-2c', floorId: 'fl-2', name: 'Laptop & Charging Zone',   code: 'C', color: '#0F2444', description: 'Multimedia workstations.',                                        isQuiet: false, allowsLaptops: true,  allowsGroups: false },
    { id: 'z-2d', floorId: 'fl-2', name: 'Collaborative Study Zone', code: 'D', color: '#11294C', description: 'Large conference discussion tables.',                            isQuiet: false, allowsLaptops: true,  allowsGroups: true  },
  ];

  // Ground Floor: Silent Reading Zone — EXACT 24 SEATS from the reference image:
  // Row A: A01 (avail), A02 (occ), A03 (avail), A04 (avail) | A05 (res), A06 (occ), A07 (avail), A08 (avail)
  // Row B: B01 (avail), B02 (avail), B03 (occ), B04 (avail) | B05 (avail), B06 (res), B07 (avail), B08 (occ)
  // Row C: C01 (avail), C02 (avail), C03 (avail), C04 (occ) | C05 (avail), C06 (avail), C07 (avail), C08 (res)
  const silentReadingSeats: Seat[] = [
    // Row A (col 0-7)
    { id: 'seat-A01', zoneId: 'z-ga', seatNumber: 'A01', row: 0, col: 0, status: 'available', facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-A02', zoneId: 'z-ga', seatNumber: 'A02', row: 0, col: 1, status: 'occupied',  facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-A03', zoneId: 'z-ga', seatNumber: 'A03', row: 0, col: 2, status: 'available', facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-A04', zoneId: 'z-ga', seatNumber: 'A04', row: 0, col: 3, status: 'available', facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-A05', zoneId: 'z-ga', seatNumber: 'A05', row: 0, col: 4, status: 'reserved',  facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-A06', zoneId: 'z-ga', seatNumber: 'A06', row: 0, col: 5, status: 'occupied',  facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-A07', zoneId: 'z-ga', seatNumber: 'A07', row: 0, col: 6, status: 'available', facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-A08', zoneId: 'z-ga', seatNumber: 'A08', row: 0, col: 7, status: 'available', facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },

    // Row B (col 0-7)
    { id: 'seat-B01', zoneId: 'z-ga', seatNumber: 'B01', row: 1, col: 0, status: 'available', facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-B02', zoneId: 'z-ga', seatNumber: 'B02', row: 1, col: 1, status: 'available', facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-B03', zoneId: 'z-ga', seatNumber: 'B03', row: 1, col: 2, status: 'occupied',  facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-B04', zoneId: 'z-ga', seatNumber: 'B04', row: 1, col: 3, status: 'available', facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-B05', zoneId: 'z-ga', seatNumber: 'B05', row: 1, col: 4, status: 'available', facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-B06', zoneId: 'z-ga', seatNumber: 'B06', row: 1, col: 5, status: 'reserved',  facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-B07', zoneId: 'z-ga', seatNumber: 'B07', row: 1, col: 6, status: 'available', facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-B08', zoneId: 'z-ga', seatNumber: 'B08', row: 1, col: 7, status: 'occupied',  facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },

    // Row C (col 0-7)
    { id: 'seat-C01', zoneId: 'z-ga', seatNumber: 'C01', row: 2, col: 0, status: 'available', facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-C02', zoneId: 'z-ga', seatNumber: 'C02', row: 2, col: 1, status: 'available', facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-C03', zoneId: 'z-ga', seatNumber: 'C03', row: 2, col: 2, status: 'available', facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-C04', zoneId: 'z-ga', seatNumber: 'C04', row: 2, col: 3, status: 'occupied',  facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-C05', zoneId: 'z-ga', seatNumber: 'C05', row: 2, col: 4, status: 'available', facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-C06', zoneId: 'z-ga', seatNumber: 'C06', row: 2, col: 5, status: 'available', facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-C07', zoneId: 'z-ga', seatNumber: 'C07', row: 2, col: 6, status: 'available', facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-C08', zoneId: 'z-ga', seatNumber: 'C08', row: 2, col: 7, status: 'reserved',  facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
  ];

  // Helper to generate additional simulated floor seats to achieve the exact 480 total seats matching the reference dashboard
  const generateSimulatedSeats = (): Seat[] => {
    const list: Seat[] = [];
    const otherZones = zones.filter(z => z.id !== 'z-ga');
    
    // Exact counts to match reference dashboard totals:
    // Total: 480 | Available: 186 | Occupied: 244 | Reserved: 50
    // Currently in silentReadingSeats:
    // Available: 16 | Occupied: 5 | Reserved: 3 (total 24)
    // Needed in remaining 456 seats:
    // Available: 170 | Occupied: 239 | Reserved: 47 (total 456)
    let neededAvail = 170;
    let neededOcc = 239;
    let neededRes = 47;

    otherZones.forEach((zone, zoneIdx) => {
      const seatsInThisZone = zoneIdx === otherZones.length - 1 
        ? (neededAvail + neededOcc + neededRes) 
        : Math.floor(456 / otherZones.length);

      for (let i = 1; i <= seatsInThisZone; i++) {
        let status: SeatStatus = 'available';
        if (neededOcc > 0 && (i % 2 === 0 || neededAvail <= 0)) {
          status = 'occupied';
          neededOcc--;
        } else if (neededRes > 0 && i % 9 === 0) {
          status = 'reserved';
          neededRes--;
        } else if (neededAvail > 0) {
          status = 'available';
          neededAvail--;
        } else if (neededOcc > 0) {
          status = 'occupied';
          neededOcc--;
        }

        const num = String(i).padStart(2, '0');
        list.push({
          id: `seat-${zone.id}-${num}`,
          zoneId: zone.id,
          seatNumber: `${zone.code}${num}`,
          row: Math.floor((i - 1) / 8),
          col: (i - 1) % 8,
          status,
          facilities: {
            power: zone.allowsLaptops,
            window: i % 4 === 1,
            quiet: zone.isQuiet,
            groupTable: zone.allowsGroups,
          },
          deskType: zone.allowsGroups ? 'shared' : 'individual',
          lastUpdatedAt: new Date(Date.now() - Math.random() * 3600000).toISOString(),
          lastUpdatedBy: 'admin',
        });
      }
    });

    return list;
  };

  const allSeats: Seat[] = [...silentReadingSeats, ...generateSimulatedSeats()];

  const gamification: StudentGamificationProfile = {
    studentName: 'Student',
    avatarInitials: 'SS',
    studyStreakDays: 5,
    focusPoints: 320,
    levelTitle: 'Focus Learner',
    levelNumber: 2,
    levelProgressPoints: 320,
    levelTargetPoints: 500,
    achievements: [
      { id: 'ach-1', title: 'First Seat Booked', description: 'Reserved your first study seat at LPU Library', icon: '🌟', points: 50, unlocked: true, unlockedAt: '2026-11-25T10:00:00Z' },
      { id: 'ach-2', title: '5-Day Study Streak', description: 'Maintained a daily focus streak for 5 consecutive days', icon: '🔥', points: 100, unlocked: true, unlockedAt: '2026-11-29T14:30:00Z' },
      { id: 'ach-3', title: 'Focus Master', description: 'Completed a deep study session exceeding 2 hours', icon: '🎯', points: 80, unlocked: true, unlockedAt: '2026-11-28T16:00:00Z' },
      { id: 'ach-4', title: 'Night Owl', description: 'Studied in the Silent Reading Zone after 8:00 PM', icon: '🦉', points: 90, unlocked: true, unlockedAt: '2026-11-27T20:45:00Z' },
      { id: 'ach-5', title: 'Weekend Scholar', description: 'Clocked over 4 hours of study over the weekend', icon: '📚', points: 120, unlocked: false },
      { id: 'ach-6', title: 'Century Club', description: 'Accumulate 100 total study hours across campus', icon: '👑', points: 250, unlocked: false },
    ],
  };

  return { floors, zones, seats: allSeats, bookings: [], gamification, lastSeedVersion: SEED_VERSION };
}

// ── Persistence ────────────────────────────────────────────────────────────
export function loadSeatFinderDatabase(): SeatFinderDatabase {
  try {
    const raw = localStorage.getItem(SEAT_FINDER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SeatFinderDatabase;
      if (parsed.lastSeedVersion === SEED_VERSION) return parsed;
    }
  } catch { /* ignore */ }
  const seed = buildSeedDatabase();
  saveSeatFinderDatabase(seed);
  return seed;
}

export function saveSeatFinderDatabase(db: SeatFinderDatabase): void {
  try {
    localStorage.setItem(SEAT_FINDER_KEY, JSON.stringify(db));
  } catch { /* ignore */ }
}

export function resetSeatFinderDatabase(): SeatFinderDatabase {
  const seed = buildSeedDatabase();
  saveSeatFinderDatabase(seed);
  return seed;
}
