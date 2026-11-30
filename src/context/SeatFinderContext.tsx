import React, {
  createContext, useContext, useState, useCallback, useEffect, useRef
} from 'react';
import type {
  Floor, Zone, Seat, Booking, SeatFinderDatabase,
  SeatStatus, SeatPreferenceFilter, StudentGamificationProfile
} from '../types/seatFinder';
import {
  loadSeatFinderDatabase, saveSeatFinderDatabase,
  generateBookingRef, resetSeatFinderDatabase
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
  totalCount: number;

  // Student actions
  selectFloor: (id: string) => void;
  selectZone: (id: string | null) => void;
  selectSeat: (id: string | null) => void;
  setStudentName: (name: string) => void;
  setPreferenceFilter: (f: SeatPreferenceFilter) => void;
  createBooking: (seatId: string, durationMins: number) => { success: boolean; booking?: Booking; error?: string };
  cancelBooking: (bookingId: string, reason: string) => void;
  checkIn: (bookingId: string) => void;
  endSession: (bookingId: string) => void;
  awardFocusPoints: (pts: number) => void;
  unlockAchievement: (id: string) => void;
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

// ── Context ────────────────────────────────────────────────────────────────
const SeatFinderContext = createContext<SeatFinderContextValue | null>(null);

export function useSeatFinder(): SeatFinderContextValue {
  const ctx = useContext(SeatFinderContext);
  if (!ctx) throw new Error('useSeatFinder must be used inside SeatFinderProvider');
  return ctx;
}

// ── Provider ───────────────────────────────────────────────────────────────
export function SeatFinderProvider({ children }: { children: React.ReactNode }) {
  const [db, setDbRaw] = useState<SeatFinderDatabase>(() => loadSeatFinderDatabase());
  const [selectedFloorId, setSelectedFloorId] = useState<string | null>(null);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [currentStudentName, setStudentNameState] = useState('Demo Student');
  const [preferenceFilter, setPreferenceFilterState] = useState<SeatPreferenceFilter>({});
  const [remainingMs, setRemainingMs] = useState<Record<string, number>>({});
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Init selected floor to first active floor
  useEffect(() => {
    if (!selectedFloorId && db.floors.length > 0) {
      const first = [...db.floors].sort((a, b) => a.order - b.order).find(f => f.isActive);
      if (first) setSelectedFloorId(first.id);
    }
  }, [db.floors, selectedFloorId]);

  // ── Persist ──────────────────────────────────────────────────────────────
  const setDb = useCallback((updater: (prev: SeatFinderDatabase) => SeatFinderDatabase) => {
    setDbRaw(prev => {
      const next = updater(prev);
      saveSeatFinderDatabase(next);
      return next;
    });
  }, []);

  // ── Countdown ticker ─────────────────────────────────────────────────────
  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      const active = db.bookings.filter(b => b.status === 'active' && b.checkedInAt);
      if (active.length === 0) {
        setRemainingMs({});
        return;
      }
      const map: Record<string, number> = {};
      active.forEach(b => {
        const end = new Date(b.endTime).getTime();
        map[b.id] = Math.max(0, end - now);
      });
      setRemainingMs(map);
    };
    tick();
    tickRef.current = setInterval(tick, 1000);
    return () => { if (tickRef.current) clearInterval(tickRef.current); };
  }, [db.bookings]);

  // ── Auto-expire sessions ─────────────────────────────────────────────────
  useEffect(() => {
    const grace = 10 * 60 * 1000; // 10-minute grace
    const now = Date.now();
    const toExpire = db.bookings.filter(b => {
      if (b.status !== 'active') return false;
      const end = new Date(b.endTime).getTime();
      return now > end + grace;
    });
    if (toExpire.length === 0) return;
    setDb(prev => {
      const bookings = prev.bookings.map(b => {
        if (toExpire.find(e => e.id === b.id)) {
          return { ...b, status: 'completed' as const, endedAt: new Date().toISOString() };
        }
        return b;
      });
      const expiredSeatIds = new Set(toExpire.map(b => b.seatId));
      const seats = prev.seats.map(s => {
        if (expiredSeatIds.has(s.id) && s.status === 'reserved') {
          return { ...s, status: 'available' as const, lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'auto-expire' as const };
        }
        return s;
      });
      return { ...prev, bookings, seats };
    });
  }, []); // only on mount

  // ── Computed ─────────────────────────────────────────────────────────────
  const availableCount = db.seats.filter(s => s.status === 'available').length;
  const occupiedCount  = db.seats.filter(s => s.status === 'occupied').length;
  const reservedCount  = db.seats.filter(s => s.status === 'reserved').length;
  const totalCount     = db.seats.length;

  const currentStudentBookings = db.bookings.filter(b => b.studentName === currentStudentName);

  // ── Helpers ───────────────────────────────────────────────────────────────
  const getSeat  = useCallback((id: string) => db.seats.find(s => s.id === id), [db.seats]);
  const getZone  = useCallback((id: string) => db.zones.find(z => z.id === id), [db.zones]);
  const getFloor = useCallback((id: string) => db.floors.find(f => f.id === id), [db.floors]);

  const getZonesByFloor = useCallback(
    (floorId: string) => db.zones.filter(z => z.floorId === floorId),
    [db.zones]
  );

  const getSeatsByZone = useCallback(
    (zoneId: string, filter?: SeatPreferenceFilter) => {
      let seats = db.seats.filter(s => s.zoneId === zoneId);
      if (filter?.power) seats = seats.filter(s => s.facilities.power);
      if (filter?.window) seats = seats.filter(s => s.facilities.window);
      if (filter?.quiet) seats = seats.filter(s => s.facilities.quiet);
      if (filter?.group) seats = seats.filter(s => s.facilities.groupTable);
      return seats.sort((a, b) => a.seatNumber.localeCompare(b.seatNumber));
    },
    [db.seats]
  );

  const findBestSeat = useCallback((filter: SeatPreferenceFilter): Seat | null => {
    let candidates = db.seats.filter(s => s.status === 'available');
    if (filter.floorId) {
      const zoneIds = db.zones.filter(z => z.floorId === filter.floorId).map(z => z.id);
      candidates = candidates.filter(s => zoneIds.includes(s.zoneId));
    }
    if (filter.zoneId) candidates = candidates.filter(s => s.zoneId === filter.zoneId);
    if (filter.power)  candidates = candidates.filter(s => s.facilities.power);
    if (filter.window) candidates = candidates.filter(s => s.facilities.window);
    if (filter.quiet)  candidates = candidates.filter(s => s.facilities.quiet);
    if (filter.group)  candidates = candidates.filter(s => s.facilities.groupTable);
    return candidates[0] ?? null;
  }, [db.seats, db.zones]);

  // ── Student actions ───────────────────────────────────────────────────────
  const selectFloor = useCallback((id: string) => {
    setSelectedFloorId(id);
    setSelectedZoneId(null);
    setSelectedSeatId(null);
  }, []);

  const selectZone = useCallback((id: string | null) => {
    setSelectedZoneId(id);
    setSelectedSeatId(null);
  }, []);

  const selectSeat = useCallback((id: string | null) => {
    setSelectedSeatId(id);
  }, []);

  const setStudentName = useCallback((name: string) => {
    setStudentNameState(name);
  }, []);

  const setPreferenceFilter = useCallback((f: SeatPreferenceFilter) => {
    setPreferenceFilterState(f);
  }, []);

  const createBooking = useCallback((seatId: string, durationMins: number): { success: boolean; booking?: Booking; error?: string } => {
    const seat = db.seats.find(s => s.id === seatId);
    if (!seat) return { success: false, error: 'Seat not found.' };
    if (seat.status !== 'available') return { success: false, error: `This seat is currently ${seat.status}.` };

    // Check student doesn't already have an active/upcoming booking
    const conflict = db.bookings.find(
      b => b.studentName === currentStudentName && (b.status === 'upcoming' || b.status === 'active')
    );
    if (conflict) return { success: false, error: 'You already have an active or upcoming booking. Please end or cancel it first.' };

    const now = new Date();
    const endTime = new Date(now.getTime() + durationMins * 60000);
    const booking: Booking = {
      id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      seatId,
      studentName: currentStudentName,
      sessionDurationMins: durationMins,
      startTime: now.toISOString(),
      endTime: endTime.toISOString(),
      bookingRef: generateBookingRef(),
      status: 'upcoming',
      createdAt: now.toISOString(),
    };

    setDb(prev => ({
      ...prev,
      bookings: [...prev.bookings, booking],
      seats: prev.seats.map(s =>
        s.id === seatId ? { ...s, status: 'reserved', lastUpdatedAt: now.toISOString(), lastUpdatedBy: 'admin' } : s
      ),
    }));
    return { success: true, booking };
  }, [db, currentStudentName, setDb]);

  const cancelBooking = useCallback((bookingId: string, reason: string) => {
    setDb(prev => {
      const bk = prev.bookings.find(b => b.id === bookingId);
      if (!bk) return prev;
      return {
        ...prev,
        bookings: prev.bookings.map(b =>
          b.id === bookingId ? { ...b, status: 'cancelled', cancelReason: reason, endedAt: new Date().toISOString() } : b
        ),
        seats: prev.seats.map(s =>
          s.id === bk.seatId && s.status === 'reserved'
            ? { ...s, status: 'available', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' }
            : s
        ),
      };
    });
  }, [setDb]);

  const checkIn = useCallback((bookingId: string) => {
    setDb(prev => ({
      ...prev,
      bookings: prev.bookings.map(b =>
        b.id === bookingId
          ? { ...b, status: 'active', checkedInAt: new Date().toISOString() }
          : b
      ),
    }));
  }, [setDb]);

  const endSession = useCallback((bookingId: string) => {
    setDb(prev => {
      const bk = prev.bookings.find(b => b.id === bookingId);
      if (!bk) return prev;
      return {
        ...prev,
        bookings: prev.bookings.map(b =>
          b.id === bookingId ? { ...b, status: 'completed', endedAt: new Date().toISOString() } : b
        ),
        seats: prev.seats.map(s =>
          s.id === bk.seatId
            ? { ...s, status: 'available', lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'auto-expire' }
            : s
        ),
      };
    });
  }, [setDb]);

  const awardFocusPoints = useCallback((pts: number) => {
    setDb(prev => {
      const newPoints = prev.gamification.focusPoints + pts;
      const newProgress = prev.gamification.levelProgressPoints + pts;
      let newLevel = prev.gamification.levelNumber;
      let newTitle = prev.gamification.levelTitle;
      if (newProgress >= prev.gamification.levelTargetPoints) {
        newLevel += 1;
        newTitle = 'Library Master';
      }
      return {
        ...prev,
        gamification: {
          ...prev.gamification,
          focusPoints: newPoints,
          levelProgressPoints: newProgress,
          levelNumber: newLevel,
          levelTitle: newTitle,
        },
      };
    });
  }, [setDb]);

  const unlockAchievement = useCallback((id: string) => {
    setDb(prev => ({
      ...prev,
      gamification: {
        ...prev.gamification,
        achievements: prev.gamification.achievements.map(a =>
          a.id === id ? { ...a, unlocked: true, unlockedAt: new Date().toISOString() } : a
        ),
      },
    }));
  }, [setDb]);

  // ── Admin actions ─────────────────────────────────────────────────────────
  const updateSeatStatus = useCallback((seatId: string, status: SeatStatus, note?: string) => {
    setDb(prev => ({
      ...prev,
      seats: prev.seats.map(s =>
        s.id === seatId
          ? { ...s, status, maintenanceNote: note ?? s.maintenanceNote, lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' }
          : s
      ),
    }));
  }, [setDb]);

  const addFloor = useCallback((f: Omit<Floor, 'id'>) => {
    setDb(prev => ({ ...prev, floors: [...prev.floors, { ...f, id: `fl-${Date.now()}` }] }));
  }, [setDb]);

  const updateFloor = useCallback((id: string, updates: Partial<Floor>) => {
    setDb(prev => ({ ...prev, floors: prev.floors.map(f => f.id === id ? { ...f, ...updates } : f) }));
  }, [setDb]);

  const deleteFloor = useCallback((id: string) => {
    setDb(prev => ({
      ...prev,
      floors: prev.floors.filter(f => f.id !== id),
      zones: prev.zones.filter(z => z.floorId !== id),
      seats: prev.seats.filter(s => !prev.zones.filter(z => z.floorId === id).map(z => z.id).includes(s.zoneId)),
    }));
  }, [setDb]);

  const addZone = useCallback((z: Omit<Zone, 'id'>) => {
    setDb(prev => ({ ...prev, zones: [...prev.zones, { ...z, id: `z-${Date.now()}` }] }));
  }, [setDb]);

  const updateZone = useCallback((id: string, updates: Partial<Zone>) => {
    setDb(prev => ({ ...prev, zones: prev.zones.map(z => z.id === id ? { ...z, ...updates } : z) }));
  }, [setDb]);

  const deleteZone = useCallback((id: string) => {
    setDb(prev => ({
      ...prev,
      zones: prev.zones.filter(z => z.id !== id),
      seats: prev.seats.filter(s => s.zoneId !== id),
    }));
  }, [setDb]);

  const addSeat = useCallback((s: Omit<Seat, 'id' | 'lastUpdatedAt' | 'lastUpdatedBy'>) => {
    setDb(prev => ({
      ...prev,
      seats: [...prev.seats, { ...s, id: `seat-${Date.now()}`, lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' }],
    }));
  }, [setDb]);

  const updateSeat = useCallback((id: string, updates: Partial<Seat>) => {
    setDb(prev => ({
      ...prev,
      seats: prev.seats.map(s => s.id === id ? { ...s, ...updates, lastUpdatedAt: new Date().toISOString(), lastUpdatedBy: 'admin' } : s),
    }));
  }, [setDb]);

  const deleteSeat = useCallback((id: string) => {
    setDb(prev => ({ ...prev, seats: prev.seats.filter(s => s.id !== id) }));
  }, [setDb]);

  const adminCancelBooking = useCallback((bookingId: string, reason: string) => {
    cancelBooking(bookingId, reason);
  }, [cancelBooking]);

  const resetAll = useCallback(() => {
    const seed = resetSeatFinderDatabase();
    setDbRaw(seed);
    setSelectedFloorId(null);
    setSelectedZoneId(null);
    setSelectedSeatId(null);
  }, []);

  const value: SeatFinderContextValue = {
    floors: db.floors,
    zones: db.zones,
    seats: db.seats,
    bookings: db.bookings,
    selectedFloorId,
    selectedZoneId,
    selectedSeatId,
    currentStudentName,
    preferenceFilter,
    availableCount,
    occupiedCount,
    reservedCount,
    totalCount,
    selectFloor,
    selectZone,
    selectSeat,
    setStudentName,
    setPreferenceFilter,
    createBooking,
    cancelBooking,
    checkIn,
    endSession,
    currentStudentBookings,
    getSeat,
    getZone,
    getFloor,
    getSeatsByZone,
    getZonesByFloor,
    remainingMs,
    updateSeatStatus,
    addFloor, updateFloor, deleteFloor,
    addZone, updateZone, deleteZone,
    addSeat, updateSeat, deleteSeat,
    adminCancelBooking,
    resetAll,
    findBestSeat,
    gamification: db.gamification,
    awardFocusPoints,
    unlockAchievement,
  };

  return (
    <SeatFinderContext.Provider value={value}>
      {children}
    </SeatFinderContext.Provider>
  );
}
