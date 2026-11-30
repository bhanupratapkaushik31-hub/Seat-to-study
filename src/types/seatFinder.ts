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
  color: string; // hex for zone background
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
}

export interface ActiveSession {
  bookingId: string;
  seatId: string;
  startTime: string;
  expectedEndTime: string;
  graceExpiresAt: string;
}

export interface StudentGamificationProfile {
  studentName: string;
  avatarInitials: string;
  studyStreakDays: number;
  focusPoints: number;
  levelTitle: string;
  levelNumber: number;
  levelProgressPoints: number;
  levelTargetPoints: number;
  achievements: AchievementBadge[];
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  points: number;
  unlocked: boolean;
  unlockedAt?: string;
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
