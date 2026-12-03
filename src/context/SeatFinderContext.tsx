import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import type {
  AchievementBadge,
  Booking,
  Floor,
  Seat,
  SeatFinderDatabase,
  SeatPreferenceFilter,
  SeatStatus,
  StudentGamificationProfile,
  Zone,
} from '../types/seatFinder';
import {
  computeLevelFromPoints,
  generateBookingRef,
  loadSeatFinderDatabase,
  resetSeatFinderDatabase,
  saveSeatFinderDatabase,
} from '../services/seatFinderStorage';

// ── Types ──────────────────────────────────────────────────────────────────
interface SeatFinderContextValue {
  // Data
  floors: Floor[];
  zones: Zone[];
  seats: Seat[];
  bookings: Booking[];
  gamification: StudentGamificationProfile;

  // Selection state
  selectedFloorId: string | null;
  selectedZoneId: string | null;
  selectedSeatId: string | null;
  currentStudentName: string;
  preferenceFilter: SeatPreferenceFilter;

  // Computed
  availableCount: number;
  occupiedCount: number;
  reservedCount: number;
  unavailableCount: number;
  totalCount: number;

  // Achievement unlock notification
  recentAchievementUnlock: AchievementBadge | null;
  dismissAchievementUnlock: () => void;

  // Student actions
  selectFloor: (id: string) => void;
  selectZone: (id: string | null) => void;
  selectSeat: (id: string | null) => void;
  setStudentName: (name: string) => void;
  updateStudentProfile: (updates: {
    studentName?: string;
    preferredZoneType?: StudentGamificationProfile['preferredZoneType'];
  }) => void;
  setPreferenceFilter: (f: SeatPreferenceFilter) => void;
  createBooking: (
    seatId: string,
    durationMins: number,
    customStartTimeIso?: string
  ) => { success: boolean; booking?: Booking; error?: string };
  cancelBooking: (bookingId: string, reason: string) => void;
  checkIn: (bookingId: string) => void;
  endSession: (bookingId: string) => void;
  recordFocusSession: (minutes: number) => void;
  markZoneExplored: (zoneId: string) => void;
  currentStudentBookings: Booking[];

  // Helpers
  getSeat: (id: string) => Seat | undefined;
  getZone: (id: string) => Zone | undefined;
  getFloor: (id: string) => Floor | undefined;
  getSeatsByZone: (zoneId: string, filter?: SeatPreferenceFilter) => Seat[];
  getZonesByFloor: (floorId: string) => Zone[];

  // Countdown ticker (remaining ms per active booking id)
  remainingMs: Record<string, number>;

  // Admin actions
  updateSeatStatus: (seatId: string, status: SeatStatus, note?: string) => void;
  addFloor: (f: Omit<Floor, 'id'>) => void;
  updateFloor: (id: string, updates: Partial<Floor>) => void;
  deleteFloor: (id: string) => void;
  addZone: (z: Omit<Zone, 'id'>) => void;
  updateZone: (id: string, updates: Partial<Zone>) => void;
  deleteZone: (id: string) => void;
  addSeat: (s: Omit<Seat, 'id' | 'lastUpdatedAt' | 'lastUpdatedBy'>) => void;
  updateSeat: (id: string, updates: Partial<Seat>) => void;
  deleteSeat: (id: string) => void;
  adminCancelBooking: (bookingId: string, reason: string) => void;
  resetAll: () => void;

  // Quick finder
  findBestSeat: (filter: SeatPreferenceFilter) => Seat | null;
}

const SeatFinderContext = createContext<SeatFinderContextValue | null>(null);

export function useSeatFinder(): SeatFinderContextValue {
  const ctx = useContext(SeatFinderContext);
  if (!ctx) throw new Error('useSeatFinder must be used inside SeatFinderProvider');
  return ctx;
}

// ── Provider ───────────────────────────────────────────────────────────────
export function SeatFinderProvider({ children }: { children: React.ReactNode }) {
  const [db, setDbRaw] = useState<SeatFinderDatabase>(() => loadSeatFinderDatabase());
  const [selectedFloorId, setSelectedFloorId] = useState<string | null>('fl-g');
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>('z-ga');
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>('seat-A03');
  const [preferenceFilter, setPreferenceFilterState] = useState<SeatPreferenceFilter>({});
  const [remainingMs, setRemainingMs] = useState<Record<string, number>>({});
  const [recentAchievementUnlock, setRecentAchievementUnlock] = useState<AchievementBadge | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentStudentName = db.gamification.studentName || 'Student';

  const setDb = useCallback((updater: (prev: SeatFinderDatabase) => SeatFinderDatabase) => {
    setDbRaw((prev) => {
      const next = updater(prev);
      saveSeatFinderDatabase(next);
      return next;
    });
  }, []);

  // Cross-tab sync between Student & Admin portals
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'lpu_seat_finder_db_v2') {
        setDbRaw(loadSeatFinderDatabase());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Init selected floor & zone cleanly
  useEffect(() => {
    if (!selectedFloorId && db.floors.length > 0) {
      const first = [...db.floors].sort((a, b) => a.order - b.order).find((f) => f.isActive);
      if (first) {
        setSelectedFloorId(first.id);
        const firstZone = db.zones.find((z) => z.floorId === first.id);
        if (firstZone) setSelectedZoneId(firstZone.id);
      }
    }
  }, [db.floors, db.zones, selectedFloorId]);

  // Countdown ticker for active sessions
  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      const active = db.bookings.filter((b) => b.status === 'active' && b.checkedInAt);
      if (active.length === 0) {
        setRemainingMs({});
        return;
      }
      const map: Record<string, number> = {};
      active.forEach((b) => {
        const end = new Date(b.endTime).getTime();
        map[b.id] = Math.max(0, end - now);
      });
      setRemainingMs(map);
    };
    tick();
    tickRef.current = setInterval(tick, 1000);
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [db.bookings]);

  // Auto-expire past grace window
  useEffect(() => {
    const grace = 10 * 60 * 1000;
    const now = Date.now();
    const toExpire = db.bookings.filter((b) => {
      if (b.status !== 'active') return false;
      const end = new Date(b.endTime).getTime();
      return now > end + grace;
    });
    if (toExpire.length === 0) return;

    setDb((prev) => {
      const bookings = prev.bookings.map((b) =>
        toExpire.find((e) => e.id === b.id)
          ? { ...b, status: 'completed' as const, endedAt: new Date().toISOString() }
          : b
      );
      const expiredSeatIds = new Set(toExpire.map((b) => b.seatId));
      const seats = prev.seats.map((s) =>
        expiredSeatIds.has(s.id) && (s.status === 'reserved' || s.status === 'occupied')
          ? {
              ...s,
              status: 'available' as const,
              lastUpdatedAt: new Date().toISOString(),
              lastUpdatedBy: 'auto-expire' as const,
            }
          : s
      );
      return { ...prev, bookings, seats };
    });
  }, [db.bookings, setDb]);

  // Computed counts
  const availableCount = db.seats.filter((s) => s.status === 'available').length;
  const occupiedCount = db.seats.filter((s) => s.status === 'occupied').length;
  const reservedCount = db.seats.filter((s) => s.status === 'reserved').length;
  const unavailableCount = db.seats.filter((s) => s.status === 'unavailable').length;
  const totalCount = db.seats.length;

  const currentStudentBookings = db.bookings.filter(
    (b) => b.studentName === currentStudentName || b.studentName === 'Demo Student' || b.studentName === 'Student'
  );

  // Helpers
  const getSeat = useCallback((id: string) => db.seats.find((s) => s.id === id), [db.seats]);
  const getZone = useCallback((id: string) => db.zones.find((z) => z.id === id), [db.zones]);
  const getFloor = useCallback((id: string) => db.floors.find((f) => f.id === id), [db.floors]);

  const getZonesByFloor = useCallback(
    (floorId: string) => db.zones.filter((z) => z.floorId === floorId),
    [db.zones]
  );

  const getSeatsByZone = useCallback(
    (zoneId: string, filter?: SeatPreferenceFilter) => {
      let seats = db.seats.filter((s) => s.zoneId === zoneId);
      if (filter?.power) seats = seats.filter((s) => s.facilities.power);
      if (filter?.window) seats = seats.filter((s) => s.facilities.window);
      if (filter?.quiet) seats = seats.filter((s) => s.facilities.quiet);
      if (filter?.group) seats = seats.filter((s) => s.facilities.groupTable);
      return seats.sort((a, b) => a.seatNumber.localeCompare(b.seatNumber));
    },
    [db.seats]
  );

  const findBestSeat = useCallback(
    (filter: SeatPreferenceFilter): Seat | null => {
      let candidates = db.seats.filter((s) => s.status === 'available');
      if (filter.floorId) {
        const zoneIds = db.zones.filter((z) => z.floorId === filter.floorId).map((z) => z.id);
        candidates = candidates.filter((s) => zoneIds.includes(s.zoneId));
      }
      if (filter.zoneId) candidates = candidates.filter((s) => s.zoneId === filter.zoneId);
      if (filter.power) candidates = candidates.filter((s) => s.facilities.power);
      if (filter.window) candidates = candidates.filter((s) => s.facilities.window);
      if (filter.quiet) candidates = candidates.filter((s) => s.facilities.quiet);
      if (filter.group) candidates = candidates.filter((s) => s.facilities.groupTable);
      // Prefer Ground Floor Silent Reading seats first when available
      const sorted = [...candidates].sort((a, b) => {
        if (a.zoneId === 'z-ga' && b.zoneId !== 'z-ga') return -1;
        if (b.zoneId === 'z-ga' && a.zoneId !== 'z-ga') return 1;
        return a.seatNumber.localeCompare(b.seatNumber);
      });
      return sorted[0] ?? null;
    },
    [db.seats, db.zones]
  );

  // Selection actions
  const selectFloor = useCallback(
    (id: string) => {
      setSelectedFloorId(id);
      const firstZone = db.zones.find((z) => z.floorId === id);
      setSelectedZoneId(firstZone ? firstZone.id : null);
      if (firstZone) {
        const firstAvail = db.seats.find((s) => s.zoneId === firstZone.id && s.status === 'available');
        const firstAny = db.seats.find((s) => s.zoneId === firstZone.id);
        setSelectedSeatId(firstAvail?.id ?? firstAny?.id ?? null);
      } else {
        setSelectedSeatId(null);
      }
    },
    [db.zones, db.seats]
  );

  const selectZone = useCallback(
    (id: string | null) => {
      setSelectedZoneId(id);
      if (id) {
        const firstAvail = db.seats.find((s) => s.zoneId === id && s.status === 'available');
        const firstAny = db.seats.find((s) => s.zoneId === id);
        setSelectedSeatId(firstAvail?.id ?? firstAny?.id ?? null);
      }
    },
    [db.seats]
  );

  const selectSeat = useCallback((id: string | null) => {
    setSelectedSeatId(id);
  }, []);

  const setStudentName = useCallback(
    (name: string) => {
      const clean = name.trim() || 'Student';
      const parts = clean.split(/\s+/);
      const initials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
          : clean.slice(0, 2).toUpperCase();
      setDb((prev) => ({
        ...prev,
        gamification: {
          ...prev.gamification,
          studentName: clean,
          avatarInitials: initials,
        },
      }));
    },
    [setDb]
  );

  const updateStudentProfile = useCallback(
    (updates: {
      studentName?: string;
      preferredZoneType?: StudentGamificationProfile['preferredZoneType'];
    }) => {
      setDb((prev) => {
        const nextName = updates.studentName?.trim() || prev.gamification.studentName;
        const parts = nextName.split(/\s+/);
        const initials =
          parts.length >= 2
            ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
            : nextName.slice(0, 2).toUpperCase();
        return {
          ...prev,
          gamification: {
            ...prev.gamification,
            studentName: nextName,
            avatarInitials: initials,
            preferredZoneType: updates.preferredZoneType ?? prev.gamification.preferredZoneType,
          },
        };
      });
    },
    [setDb]
  );

  const setPreferenceFilter = useCallback((f: SeatPreferenceFilter) => {
    setPreferenceFilterState(f);
  }, []);

  const dismissAchievementUnlock = useCallback(() => {
    setRecentAchievementUnlock(null);
  }, []);

  // Helper to apply XP & evaluate milestone unlocks cleanly inside a DB transition
  const applyGamificationProgress = (
    gam: StudentGamificationProfile,
    addedPoints: number,
    addedSessions: number,
    addedMinutes: number
  ): { nextGam: StudentGamificationProfile; newlyUnlocked: AchievementBadge | null } => {
    const newPoints = gam.focusPoints + addedPoints;
    const newSessions = gam.completedSessions + addedSessions;
    const newMinutes = gam.totalStudyMinutes + addedMinutes;
    const lvl = computeLevelFromPoints(newPoints);

    let newlyUnlocked: AchievementBadge | null = null;
    let bonusPoints = 0;

    const updatedAchievements = gam.achievements.map((ach) => {
      if (ach.unlocked) return ach;
      let shouldUnlock = false;
      if (ach.id === 'ach-focus-champion' && newPoints >= 500) shouldUnlock = true;
      if (ach.id === 'ach-consistent-learner' && newSessions >= 15) shouldUnlock = true;
      if (ach.id === 'ach-campus-scholar' && newMinutes >= 1500) shouldUnlock = true;
      if (ach.id === 'ach-master-explorer' && lvl.levelNumber >= 5) shouldUnlock = true;

      if (shouldUnlock) {
        const unlockedBadge = { ...ach, unlocked: true, unlockedAt: new Date().toISOString() };
        if (!newlyUnlocked) newlyUnlocked = unlockedBadge;
        bonusPoints += ach.points;
        return unlockedBadge;
      }
      return ach;
    });

    const finalPoints = newPoints + bonusPoints;
    const finalLevel = computeLevelFromPoints(finalPoints);

    return {
      nextGam: {
        ...gam,
        focusPoints: finalPoints,
        completedSessions: newSessions,
        totalStudyMinutes: newMinutes,
        ...finalLevel,
        achievements: updatedAchievements,
      },
      newlyUnlocked,
    };
  };

  const markZoneExplored = useCallback(
    (zoneId: string) => {
      setDb((prev) => {
        const alreadyVisited = prev.gamification.exploredZoneIds.includes(zoneId);
        const explored = alreadyVisited
          ? prev.gamification.exploredZoneIds
          : [...prev.gamification.exploredZoneIds, zoneId];

        let addedPts = 0;
        const nextQuests = prev.gamification.dailyQuests.map((q) => {
          if (q.id === 'quest-explore-zone' && !q.completed && explored.length >= 2) {
            addedPts = q.rewardPoints;
            return { ...q, progress: 1, completed: true };
          }
          return q;
        });

        if (alreadyVisited && addedPts === 0) return prev;

        const { nextGam } = applyGamificationProgress(
          { ...prev.gamification, exploredZoneIds: explored, dailyQuests: nextQuests },
          addedPts,
          0,
          0
        );
        return { ...prev, gamification: nextGam };
      });
    },
    [setDb]
  );

  // Create booking with conflict & duplicate validation
  const createBooking = useCallback(
    (
      seatId: string,
      durationMins: number,
      customStartTimeIso?: string
    ): { success: boolean; booking?: Booking; error?: string } => {
      const seat = db.seats.find((s) => s.id === seatId);
      if (!seat) return { success: false, error: 'Seat not found in library registry.' };
      if (seat.status !== 'available') {
        return {
          success: false,
          error: `Seat ${seat.seatNumber} is currently ${seat.status}. Please pick an available green seat.`,
        };
      }

      const start = customStartTimeIso ? new Date(customStartTimeIso) : new Date();
      const startMs = start.getTime();
      const endMs = startMs + durationMins * 60000;
      const endTime = new Date(endMs);

      // Prevent duplicate active/upcoming booking for the student
      const studentConflict = db.bookings.find(
        (b) =>
          (b.studentName === currentStudentName || b.studentName === 'Student') &&
          (b.status === 'upcoming' || b.status === 'active')
      );
      if (studentConflict) {
        return {
          success: false,
          error: `You already have an ${studentConflict.status} reservation (${studentConflict.bookingRef}). Check in, finish, or cancel it in My Bookings first.`,
        };
      }

      // Prevent overlapping time bookings on the same seat
      const seatOverlap = db.bookings.find((b) => {
        if (b.seatId !== seatId) return false;
        if (b.status !== 'upcoming' && b.status !== 'active') return false;
        const bStart = new Date(b.startTime).getTime();
        const bEnd = new Date(b.endTime).getTime();
        return startMs < bEnd && endMs > bStart;
      });
      if (seatOverlap) {
        return {
          success: false,
          error: `Seat ${seat.seatNumber} already has an overlapping booking during that time slot.`,
        };
      }

      const now = new Date();
      const booking: Booking = {
        id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        seatId,
        studentName: currentStudentName,
        sessionDurationMins: durationMins,
        startTime: start.toISOString(),
        endTime: endTime.toISOString(),
        bookingRef: generateBookingRef(),
        status: 'upcoming',
        createdAt: now.toISOString(),
      };

      setDb((prev) => {
        let questBonus = 0;
        const nextQuests = prev.gamification.dailyQuests.map((q) => {
          if (q.id === 'quest-book-seat' && !q.completed) {
            questBonus = q.rewardPoints;
            return { ...q, progress: 1, completed: true };
          }
          return q;
        });

        const { nextGam } = applyGamificationProgress(
          { ...prev.gamification, dailyQuests: nextQuests },
          questBonus,
          0,
          0
        );

        return {
          ...prev,
          bookings: [...prev.bookings, booking],
          seats: prev.seats.map((s) =>
            s.id === seatId
              ? { ...s, status: 'reserved', lastUpdatedAt: now.toISOString(), lastUpdatedBy: 'admin' }
              : s
          ),
          gamification: nextGam,
        };
      });

      return { success: true, booking };
    },
    [db.seats, db.bookings, currentStudentName, setDb]
  );

  const cancelBooking = useCallback(
    (bookingId: string, reason: string) => {
      setDb((prev) => {
        const bk = prev.bookings.find((b) => b.id === bookingId);
        if (!bk || bk.status === 'cancelled' || bk.status === 'completed') return prev;
        return {
          ...prev,
          bookings: prev.bookings.map((b) =>
            b.id === bookingId
              ? {
                  ...b,
                  status: 'cancelled',
                  cancelReason: reason,
                  endedAt: new Date().toISOString(),
                }
              : b
          ),
          seats: prev.seats.map((s) =>
            s.id === bk.seatId && (s.status === 'reserved' || s.status === 'occupied')
              ? {
                  ...s,
                  status: 'available',
                  lastUpdatedAt: new Date().toISOString(),
                  lastUpdatedBy: 'admin',
                }
              : s
          ),
        };
      });
    },
    [setDb]
  );

  const checkIn = useCallback(
    (bookingId: string) => {
      setDb((prev) => {
        const bk = prev.bookings.find((b) => b.id === bookingId);
        if (!bk || bk.status !== 'upcoming') return prev;
        const ptsToAward = bk.xpAwardedCheckIn ? 0 : 25;
        const { nextGam } = applyGamificationProgress(prev.gamification, ptsToAward, 0, 0);

        return {
          ...prev,
          bookings: prev.bookings.map((b) =>
            b.id === bookingId
              ? {
                  ...b,
                  status: 'active',
                  checkedInAt: new Date().toISOString(),
                  xpAwardedCheckIn: true,
                }
              : b
          ),
          seats: prev.seats.map((s) =>
            s.id === bk.seatId
              ? { ...s, status: 'occupied', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'system' }
              : s
          ),
          gamification: nextGam,
        };
      });
    },
    [setDb]
  );

  const endSession = useCallback(
    (bookingId: string) => {
      let unlockedBadgeToNotify: AchievementBadge | null = null;
      setDb((prev) => {
        const bk = prev.bookings.find((b) => b.id === bookingId);
        if (!bk || bk.status !== 'active') return prev;

        const sessionPts = bk.xpAwardedComplete ? 0 : bk.sessionDurationMins >= 60 ? 50 : 30;
        let questBonus = 0;

        const nextQuests = prev.gamification.dailyQuests.map((q) => {
          if (q.id === 'quest-complete-session' && !q.completed) {
            questBonus = q.rewardPoints;
            return { ...q, progress: 1, completed: true };
          }
          return q;
        });

        const { nextGam, newlyUnlocked } = applyGamificationProgress(
          { ...prev.gamification, dailyQuests: nextQuests },
          sessionPts + questBonus,
          bk.xpAwardedComplete ? 0 : 1,
          bk.xpAwardedComplete ? 0 : bk.sessionDurationMins
        );
        unlockedBadgeToNotify = newlyUnlocked;

        return {
          ...prev,
          bookings: prev.bookings.map((b) =>
            b.id === bookingId
              ? {
                  ...b,
                  status: 'completed',
                  endedAt: new Date().toISOString(),
                  xpAwardedComplete: true,
                }
              : b
          ),
          seats: prev.seats.map((s) =>
            s.id === bk.seatId
              ? {
                  ...s,
                  status: 'available',
                  lastUpdatedAt: new Date().toISOString(),
                  lastUpdatedBy: 'auto-expire',
                }
              : s
          ),
          gamification: nextGam,
        };
      });

      setTimeout(() => {
        if (unlockedBadgeToNotify) {
          setRecentAchievementUnlock(unlockedBadgeToNotify);
        }
      }, 150);
    },
    [setDb]
  );

  const recordFocusSession = useCallback(
    (minutes: number) => {
      if (minutes <= 0) return;
      let unlockedBadgeToNotify: AchievementBadge | null = null;
      const earnedPts = Math.max(15, Math.round(minutes * 1.5));

      setDb((prev) => {
        let questBonus = 0;
        const nextQuests = prev.gamification.dailyQuests.map((q) => {
          if (q.id === 'quest-complete-session' && !q.completed) {
            questBonus = q.rewardPoints;
            return { ...q, progress: 1, completed: true };
          }
          return q;
        });

        const { nextGam, newlyUnlocked } = applyGamificationProgress(
          { ...prev.gamification, dailyQuests: nextQuests },
          earnedPts + questBonus,
          1,
          minutes
        );
        unlockedBadgeToNotify = newlyUnlocked;

        return {
          ...prev,
          gamification: nextGam,
        };
      });

      setTimeout(() => {
        if (unlockedBadgeToNotify) {
          setRecentAchievementUnlock(unlockedBadgeToNotify);
        }
      }, 150);
    },
    [setDb]
  );

  // Admin actions
  const updateSeatStatus = useCallback(
    (seatId: string, status: SeatStatus, note?: string) => {
      setDb((prev) => ({
        ...prev,
        seats: prev.seats.map((s) =>
          s.id === seatId
            ? {
                ...s,
                status,
                maintenanceNote: note !== undefined ? note : s.maintenanceNote,
                lastUpdatedAt: new Date().toISOString(),
                lastUpdatedBy: 'admin',
              }
            : s
        ),
      }));
    },
    [setDb]
  );

  const addFloor = useCallback(
    (f: Omit<Floor, 'id'>) => {
      setDb((prev) => ({ ...prev, floors: [...prev.floors, { ...f, id: `fl-${Date.now()}` }] }));
    },
    [setDb]
  );

  const updateFloor = useCallback(
    (id: string, updates: Partial<Floor>) => {
      setDb((prev) => ({
        ...prev,
        floors: prev.floors.map((f) => (f.id === id ? { ...f, ...updates } : f)),
      }));
    },
    [setDb]
  );

  const deleteFloor = useCallback(
    (id: string) => {
      setDb((prev) => {
        const zIds = prev.zones.filter((z) => z.floorId === id).map((z) => z.id);
        return {
          ...prev,
          floors: prev.floors.filter((f) => f.id !== id),
          zones: prev.zones.filter((z) => z.floorId !== id),
          seats: prev.seats.filter((s) => !zIds.includes(s.zoneId)),
        };
      });
    },
    [setDb]
  );

  const addZone = useCallback(
    (z: Omit<Zone, 'id'>) => {
      setDb((prev) => ({ ...prev, zones: [...prev.zones, { ...z, id: `z-${Date.now()}` }] }));
    },
    [setDb]
  );

  const updateZone = useCallback(
    (id: string, updates: Partial<Zone>) => {
      setDb((prev) => ({
        ...prev,
        zones: prev.zones.map((z) => (z.id === id ? { ...z, ...updates } : z)),
      }));
    },
    [setDb]
  );

  const deleteZone = useCallback(
    (id: string) => {
      setDb((prev) => ({
        ...prev,
        zones: prev.zones.filter((z) => z.id !== id),
        seats: prev.seats.filter((s) => s.zoneId !== id),
      }));
    },
    [setDb]
  );

  const addSeat = useCallback(
    (s: Omit<Seat, 'id' | 'lastUpdatedAt' | 'lastUpdatedBy'>) => {
      setDb((prev) => ({
        ...prev,
        seats: [
          ...prev.seats,
          {
            ...s,
            id: `seat-${Date.now()}`,
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedBy: 'admin',
          },
        ],
      }));
    },
    [setDb]
  );

  const updateSeat = useCallback(
    (id: string, updates: Partial<Seat>) => {
      setDb((prev) => ({
        ...prev,
        seats: prev.seats.map((s) =>
          s.id === id
            ? { ...s, ...updates, lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' }
            : s
        ),
      }));
    },
    [setDb]
  );

  const deleteSeat = useCallback(
    (id: string) => {
      setDb((prev) => ({ ...prev, seats: prev.seats.filter((s) => s.id !== id) }));
    },
    [setDb]
  );

  const adminCancelBooking = useCallback(
    (bookingId: string, reason: string) => {
      cancelBooking(bookingId, reason);
    },
    [cancelBooking]
  );

  const resetAll = useCallback(() => {
    const seed = resetSeatFinderDatabase();
    setDbRaw(seed);
    setSelectedFloorId('fl-g');
    setSelectedZoneId('z-ga');
    setSelectedSeatId('seat-A03');
  }, []);

  const value: SeatFinderContextValue = {
    floors: db.floors,
    zones: db.zones,
    seats: db.seats,
    bookings: db.bookings,
    gamification: db.gamification,
    selectedFloorId,
    selectedZoneId,
    selectedSeatId,
    currentStudentName,
    preferenceFilter,
    availableCount,
    occupiedCount,
    reservedCount,
    unavailableCount,
    totalCount,
    recentAchievementUnlock,
    dismissAchievementUnlock,
    selectFloor,
    selectZone,
    selectSeat,
    setStudentName,
    updateStudentProfile,
    setPreferenceFilter,
    createBooking,
    cancelBooking,
    checkIn,
    endSession,
    recordFocusSession,
    markZoneExplored,
    currentStudentBookings,
    getSeat,
    getZone,
    getFloor,
    getSeatsByZone,
    getZonesByFloor,
    remainingMs,
    updateSeatStatus,
    addFloor,
    updateFloor,
    deleteFloor,
    addZone,
    updateZone,
    deleteZone,
    addSeat,
    updateSeat,
    deleteSeat,
    adminCancelBooking,
    resetAll,
    findBestSeat,
  };

  return <SeatFinderContext.Provider value={value}>{children}</SeatFinderContext.Provider>;
}
