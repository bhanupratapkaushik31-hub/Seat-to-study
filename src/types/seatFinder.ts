// ============================================================
// A Seat to Study — Seat Finder Data Models
// Prototype Demonstration Only
// ============================================================

export type SeatStatus = 'available' | 'occupied' | 'reserved' | 'unavailable';
export type BookingStatus = 'upcoming' | 'active' | 'completed' | 'cancelled';
export type ZoneCode = 'A' | 'B' | 'C' | 'D';

export interface Floor {
  id: string;
  name: string;
  order: number;
  isActive: boolean;
  description: string;
}

export interface Zone {
  id: string;
  floorId: string;
  name: string;
  code: ZoneCode;
  color: string;
  description: string;
  isQuiet: boolean;
  allowsLaptops: boolean;
  allowsGroups: boolean;
}

export interface SeatFacilities {
  power: boolean;
  window: boolean;
  quiet: boolean;
  groupTable: boolean;
}

export interface Seat {
  id: string;
  zoneId: string;
  seatNumber: string; // e.g. "A01"
  row: number;
  col: number;
  status: SeatStatus;
  facilities: SeatFacilities;
  deskType: 'individual' | 'shared' | 'standing';
  lastUpdatedAt: string; // ISO timestamp
  lastUpdatedBy: 'admin' | 'system' | 'auto-expire';
  maintenanceNote?: string;
}

export interface Booking {
  id: string;
  seatId: string;
  studentName: string;
  sessionDurationMins: number;
  startTime: string; // ISO
  endTime: string;   // ISO (startTime + duration)
  bookingRef: string; // STS-2026-XXXXX
  status: BookingStatus;
  checkedInAt?: string;
  endedAt?: string;
  cancelReason?: string;
  createdAt: string;
  xpAwardedCheckIn?: boolean;
  xpAwardedComplete?: boolean;
}

export interface ActiveSession {
  bookingId: string;
  seatId: string;
  startTime: string;
  expectedEndTime: string;
  graceExpiresAt: string;
}

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  rewardPoints: number;
  progress: number;
  target: number;
  completed: boolean;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  requirementLabel: string;
  iconKey: 'first-booking' | 'early-bird' | 'streak-5' | 'explorer' | 'champion' | 'consistent' | 'scholar' | 'master';
  points: number;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface StudentLevelTier {
  level: number;
  title: string;
  minPoints: number;
  nextPoints: number;
}

export interface StudentGamificationProfile {
  studentName: string;
  avatarInitials: string;
  studyStreakDays: number;
  focusPoints: number;
  completedSessions: number;
  totalStudyMinutes: number;
  preferredZoneType: 'Silent Reading' | 'Individual Study' | 'Laptop Zone' | 'Group Discussion';
  exploredZoneIds: string[];
  levelTitle: string;
  levelNumber: number;
  levelProgressPoints: number;
  levelTargetPoints: number;
  achievements: AchievementBadge[];
  dailyQuests: DailyQuest[];
}

export interface SeatFinderDatabase {
  floors: Floor[];
  zones: Zone[];
  seats: Seat[];
  bookings: Booking[];
  gamification: StudentGamificationProfile;
  lastSeedVersion: number;
}

export interface SeatPreferenceFilter {
  power?: boolean;
  window?: boolean;
  quiet?: boolean;
  group?: boolean;
  floorId?: string;
  zoneId?: string;
  deskType?: Seat['deskType'];
  durationMins?: number;
}
