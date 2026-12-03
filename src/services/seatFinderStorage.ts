import type {
  AchievementBadge,
  DailyQuest,
  Floor,
  Seat,
  SeatFinderDatabase,
  SeatStatus,
  StudentGamificationProfile,
  StudentLevelTier,
  Zone,
} from '../types/seatFinder';

const SEAT_FINDER_KEY = 'lpu_seat_finder_db_v2';
const SEED_VERSION = 6;

// ── Level Progression Tiers ────────────────────────────────────────────────
export const STUDENT_LEVEL_TIERS: StudentLevelTier[] = [
  { level: 1, title: 'New Explorer',   minPoints: 0,    nextPoints: 150 },
  { level: 2, title: 'Focus Learner',  minPoints: 150,  nextPoints: 500 },
  { level: 3, title: 'Study Rookie',   minPoints: 500,  nextPoints: 750 },
  { level: 4, title: 'Focus Seeker',   minPoints: 750,  nextPoints: 1050 },
  { level: 5, title: 'Library Pro',    minPoints: 1050, nextPoints: 1400 },
  { level: 6, title: 'Focus Champion', minPoints: 1400, nextPoints: 1800 },
  { level: 7, title: 'Master Explorer', minPoints: 1800, nextPoints: 2500 },
];

export function computeLevelFromPoints(points: number): {
  levelNumber: number;
  levelTitle: string;
  levelProgressPoints: number;
  levelTargetPoints: number;
} {
  let current = STUDENT_LEVEL_TIERS[0];
  for (const tier of STUDENT_LEVEL_TIERS) {
    if (points >= tier.minPoints) {
      current = tier;
    }
  }
  return {
    levelNumber: current.level,
    levelTitle: current.title,
    levelProgressPoints: points,
    levelTargetPoints: current.nextPoints,
  };
}

// ── Reference generator ────────────────────────────────────────────────────
export function generateBookingRef(): string {
  const digits = Math.floor(10000 + Math.random() * 90000);
  return `STS-2026-${digits}`;
}

export function defaultAchievements(): AchievementBadge[] {
  return [
    {
      id: 'ach-first-booking',
      title: 'First Booking',
      description: 'Reserved your very first study spot in LPU Library.',
      requirementLabel: '1 booking',
      iconKey: 'first-booking',
      points: 50,
      unlocked: true,
      unlockedAt: '2026-11-25T10:00:00Z',
    },
    {
      id: 'ach-early-bird',
      title: 'Early Bird',
      description: 'Checked in to a morning focus session before 10:00 AM.',
      requirementLabel: 'Morning check-in',
      iconKey: 'early-bird',
      points: 60,
      unlocked: true,
      unlockedAt: '2026-11-27T08:45:00Z',
    },
    {
      id: 'ach-streak-5',
      title: '5-Day Streak',
      description: 'Kept your campus study streak active for 5 days in a row.',
      requirementLabel: '5 days',
      iconKey: 'streak-5',
      points: 100,
      unlocked: true,
      unlockedAt: '2026-11-29T14:30:00Z',
    },
    {
      id: 'ach-library-explorer',
      title: 'Library Explorer',
      description: 'Explored multiple quiet and collaborative study zones.',
      requirementLabel: '3 zones visited',
      iconKey: 'explorer',
      points: 80,
      unlocked: true,
      unlockedAt: '2026-11-28T16:00:00Z',
    },
    {
      id: 'ach-focus-champion',
      title: 'Focus Champion',
      description: 'Accumulate 500 Focus Points across legitimate study sessions.',
      requirementLabel: '500 pts',
      iconKey: 'champion',
      points: 120,
      unlocked: false,
    },
    {
      id: 'ach-consistent-learner',
      title: 'Consistent Learner',
      description: 'Complete 15 verified library study sessions.',
      requirementLabel: '15 sessions',
      iconKey: 'consistent',
      points: 150,
      unlocked: false,
    },
    {
      id: 'ach-campus-scholar',
      title: 'Campus Scholar',
      description: 'Spend 25+ hours studying inside library reading zones.',
      requirementLabel: '25 hours',
      iconKey: 'scholar',
      points: 180,
      unlocked: false,
    },
    {
      id: 'ach-master-explorer',
      title: 'Master Explorer',
      description: 'Reach Level 5 and master every floor of the library.',
      requirementLabel: 'Level 5',
      iconKey: 'master',
      points: 250,
      unlocked: false,
    },
  ];
}

export function defaultDailyQuests(): DailyQuest[] {
  return [
    {
      id: 'quest-book-seat',
      title: 'Book a study seat',
      description: 'Reserve any available study spot on the interactive floor map',
      rewardPoints: 50,
      progress: 0,
      target: 1,
      completed: false,
    },
    {
      id: 'quest-complete-session',
      title: 'Complete 1 study session',
      description: 'Check in to a reserved seat and finish your focus session',
      rewardPoints: 100,
      progress: 0,
      target: 1,
      completed: false,
    },
    {
      id: 'quest-explore-zone',
      title: 'Explore a new study zone',
      description: 'Inspect Silent Reading, Laptop Zone, or Group Discussion areas',
      rewardPoints: 30,
      progress: 0,
      target: 1,
      completed: false,
    },
  ];
}

// ── Seed data ──────────────────────────────────────────────────────────────
function buildSeedDatabase(): SeatFinderDatabase {
  const floors: Floor[] = [
    {
      id: 'fl-g',
      name: 'Ground Floor',
      order: 0,
      isActive: true,
      description: 'Sunlit silent reading halls, accessible desks, and quiet focus bays.',
    },
    {
      id: 'fl-1',
      name: 'First Floor',
      order: 1,
      isActive: true,
      description: 'Individual focus carrels, laptop workstations, and power charging rows.',
    },
    {
      id: 'fl-2',
      name: 'Second Floor',
      order: 2,
      isActive: true,
      description: 'Collaborative team tables, discussion booths, and panoramic window bays.',
    },
  ];

  const zones: Zone[] = [
    // Ground Floor
    { id: 'z-ga', floorId: 'fl-g', name: 'Silent Reading',     code: 'A', color: '#E8F4FC', description: 'Strictly quiet individual desks with natural daylight.',    isQuiet: true,  allowsLaptops: true,  allowsGroups: false },
    { id: 'z-gb', floorId: 'fl-g', name: 'Individual Study',   code: 'B', color: '#EAF7F0', description: 'Calm solo desks with task lamps and reading shelves.',     isQuiet: true,  allowsLaptops: true,  allowsGroups: false },
    { id: 'z-gc', floorId: 'fl-g', name: 'Laptop Zone',        code: 'C', color: '#FFF6E8', description: 'Every desk equipped with AC & USB-C charging outlets.',    isQuiet: false, allowsLaptops: true,  allowsGroups: false },
    { id: 'z-gd', floorId: 'fl-g', name: 'Group Discussion',   code: 'D', color: '#F3EEFC', description: 'Friendly multi-seat tables where discussion is welcome.',  isQuiet: false, allowsLaptops: true,  allowsGroups: true  },

    // First Floor
    { id: 'z-1a', floorId: 'fl-1', name: 'Silent Reading',     code: 'A', color: '#E8F4FC', description: 'Quiet textbook study & exam prep hall.',                   isQuiet: true,  allowsLaptops: true,  allowsGroups: false },
    { id: 'z-1b', floorId: 'fl-1', name: 'Individual Study',   code: 'B', color: '#EAF7F0', description: 'Partitioned solo study booths for deep focus.',            isQuiet: true,  allowsLaptops: true,  allowsGroups: false },
    { id: 'z-1c', floorId: 'fl-1', name: 'Laptop Zone',        code: 'C', color: '#FFF6E8', description: 'High-speed Wi-Fi and full wall-power benches.',            isQuiet: false, allowsLaptops: true,  allowsGroups: false },
    { id: 'z-1d', floorId: 'fl-1', name: 'Group Discussion',   code: 'D', color: '#F3EEFC', description: 'Project collaboration tables near reference wings.',       isQuiet: false, allowsLaptops: true,  allowsGroups: true  },

    // Second Floor
    { id: 'z-2a', floorId: 'fl-2', name: 'Silent Reading',     code: 'A', color: '#E8F4FC', description: 'Upper mezzanine silent reading corner.',                   isQuiet: true,  allowsLaptops: true,  allowsGroups: false },
    { id: 'z-2b', floorId: 'fl-2', name: 'Individual Study',   code: 'B', color: '#EAF7F0', description: 'Panoramic window desks overlooking campus greenery.',      isQuiet: true,  allowsLaptops: true,  allowsGroups: false },
    { id: 'z-2c', floorId: 'fl-2', name: 'Laptop Zone',        code: 'C', color: '#FFF6E8', description: 'Wide coding & multimedia laptop desks.',                   isQuiet: false, allowsLaptops: true,  allowsGroups: false },
    { id: 'z-2d', floorId: 'fl-2', name: 'Group Discussion',   code: 'D', color: '#F3EEFC', description: 'Spacious collaborative tables for team study sessions.',   isQuiet: false, allowsLaptops: true,  allowsGroups: true  },
  ];

  // Primary 24 interactive seats on Ground Floor - Silent Reading (matches reference map layout)
  const silentReadingSeats: Seat[] = [
    // Row A
    { id: 'seat-A01', zoneId: 'z-ga', seatNumber: 'A01', row: 0, col: 0, status: 'available', facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-A02', zoneId: 'z-ga', seatNumber: 'A02', row: 0, col: 1, status: 'occupied',  facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-A03', zoneId: 'z-ga', seatNumber: 'A03', row: 0, col: 2, status: 'available', facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-A04', zoneId: 'z-ga', seatNumber: 'A04', row: 0, col: 3, status: 'available', facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-A05', zoneId: 'z-ga', seatNumber: 'A05', row: 0, col: 4, status: 'reserved',  facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-A06', zoneId: 'z-ga', seatNumber: 'A06', row: 0, col: 5, status: 'occupied',  facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-A07', zoneId: 'z-ga', seatNumber: 'A07', row: 0, col: 6, status: 'available', facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-A08', zoneId: 'z-ga', seatNumber: 'A08', row: 0, col: 7, status: 'available', facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },

    // Row B
    { id: 'seat-B01', zoneId: 'z-ga', seatNumber: 'B01', row: 1, col: 0, status: 'available', facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-B02', zoneId: 'z-ga', seatNumber: 'B02', row: 1, col: 1, status: 'available', facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-B03', zoneId: 'z-ga', seatNumber: 'B03', row: 1, col: 2, status: 'occupied',  facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-B04', zoneId: 'z-ga', seatNumber: 'B04', row: 1, col: 3, status: 'available', facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-B05', zoneId: 'z-ga', seatNumber: 'B05', row: 1, col: 4, status: 'available', facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-B06', zoneId: 'z-ga', seatNumber: 'B06', row: 1, col: 5, status: 'reserved',  facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-B07', zoneId: 'z-ga', seatNumber: 'B07', row: 1, col: 6, status: 'available', facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-B08', zoneId: 'z-ga', seatNumber: 'B08', row: 1, col: 7, status: 'occupied',  facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },

    // Row C
    { id: 'seat-C01', zoneId: 'z-ga', seatNumber: 'C01', row: 2, col: 0, status: 'available', facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-C02', zoneId: 'z-ga', seatNumber: 'C02', row: 2, col: 1, status: 'available', facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-C03', zoneId: 'z-ga', seatNumber: 'C03', row: 2, col: 2, status: 'available', facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-C04', zoneId: 'z-ga', seatNumber: 'C04', row: 2, col: 3, status: 'occupied',  facilities: { power: true, window: true, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-C05', zoneId: 'z-ga', seatNumber: 'C05', row: 2, col: 4, status: 'available', facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-C06', zoneId: 'z-ga', seatNumber: 'C06', row: 2, col: 5, status: 'available', facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-C07', zoneId: 'z-ga', seatNumber: 'C07', row: 2, col: 6, status: 'available', facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
    { id: 'seat-C08', zoneId: 'z-ga', seatNumber: 'C08', row: 2, col: 7, status: 'reserved',  facilities: { power: true, window: false, quiet: true, groupTable: false }, deskType: 'individual', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' },
  ];

  // Generate remaining seats across the other 11 zones so total configured seats = 480
  // (186 Available, 244 Occupied, 50 Reserved)
  const generateSimulatedSeats = (): Seat[] => {
    const list: Seat[] = [];
    const otherZones = zones.filter((z) => z.id !== 'z-ga');

    let neededAvail = 170;
    let neededOcc = 239;
    let neededRes = 47;

    otherZones.forEach((zone, zoneIdx) => {
      const seatsInThisZone =
        zoneIdx === otherZones.length - 1
          ? neededAvail + neededOcc + neededRes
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

        // First 24 seats of each zone get neat A01..C08 labels for the 3D map view
        let seatLabel: string;
        if (i <= 8) seatLabel = `A${String(i).padStart(2, '0')}`;
        else if (i <= 16) seatLabel = `B${String(i - 8).padStart(2, '0')}`;
        else if (i <= 24) seatLabel = `C${String(i - 16).padStart(2, '0')}`;
        else seatLabel = `${zone.code}${String(i).padStart(2, '0')}`;

        list.push({
          id: `seat-${zone.id}-${String(i).padStart(2, '0')}`,
          zoneId: zone.id,
          seatNumber: seatLabel,
          row: Math.floor((i - 1) / 8),
          col: (i - 1) % 8,
          status,
          facilities: {
            power: zone.allowsLaptops || i % 2 === 1,
            window: (i - 1) % 8 < 4,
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
  const levelInfo = computeLevelFromPoints(320);

  const gamification: StudentGamificationProfile = {
    studentName: 'Student',
    avatarInitials: 'SS',
    studyStreakDays: 5,
    focusPoints: 320,
    completedSessions: 12,
    totalStudyMinutes: 1240,
    preferredZoneType: 'Silent Reading',
    exploredZoneIds: ['z-ga'],
    ...levelInfo,
    achievements: defaultAchievements(),
    dailyQuests: defaultDailyQuests(),
  };

  return {
    floors,
    zones,
    seats: allSeats,
    bookings: [],
    gamification,
    lastSeedVersion: SEED_VERSION,
  };
}

// ── Persistence (Preserves existing saved bookings/seats seamlessly) ───────
export function loadSeatFinderDatabase(): SeatFinderDatabase {
  try {
    const raw = localStorage.getItem(SEAT_FINDER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SeatFinderDatabase>;
      if (parsed.floors && parsed.zones && parsed.seats && parsed.seats.length > 0) {
        const existingGam = parsed.gamification as Partial<StudentGamificationProfile> | undefined;
        const pts = existingGam?.focusPoints ?? 320;
        const lvl = computeLevelFromPoints(pts);

        // Migrate achievements smoothly without erasing user's unlocked progress
        const mergedAchievements = defaultAchievements().map((defAch) => {
          const oldMatch = existingGam?.achievements?.find(
            (a) => a.id === defAch.id || a.title.toLowerCase() === defAch.title.toLowerCase()
          );
          return oldMatch
            ? { ...defAch, unlocked: oldMatch.unlocked, unlockedAt: oldMatch.unlockedAt }
            : defAch;
        });

        const mergedGam: StudentGamificationProfile = {
          studentName: existingGam?.studentName ?? 'Student',
          avatarInitials: existingGam?.avatarInitials ?? 'SS',
          studyStreakDays: existingGam?.studyStreakDays ?? 5,
          focusPoints: pts,
          completedSessions: existingGam?.completedSessions ?? 12,
          totalStudyMinutes: existingGam?.totalStudyMinutes ?? 1240,
          preferredZoneType: existingGam?.preferredZoneType ?? 'Silent Reading',
          exploredZoneIds: existingGam?.exploredZoneIds ?? ['z-ga'],
          ...lvl,
          achievements: mergedAchievements,
          dailyQuests: existingGam?.dailyQuests ?? defaultDailyQuests(),
        };

        return {
          floors: parsed.floors,
          zones: parsed.zones,
          seats: parsed.seats,
          bookings: parsed.bookings ?? [],
          gamification: mergedGam,
          lastSeedVersion: SEED_VERSION,
        };
      }
    }
  } catch {
    /* ignore */
  }
  const seed = buildSeedDatabase();
  saveSeatFinderDatabase(seed);
  return seed;
}

export function saveSeatFinderDatabase(db: SeatFinderDatabase): void {
  try {
    localStorage.setItem(SEAT_FINDER_KEY, JSON.stringify(db));
  } catch {
    /* ignore */
  }
}

export function resetSeatFinderDatabase(): SeatFinderDatabase {
  const seed = buildSeedDatabase();
  saveSeatFinderDatabase(seed);
  return seed;
}
