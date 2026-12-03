import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Filter,
  Layers,
  SlidersHorizontal,
  Sun,
  Users,
  VolumeX,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import { ArchitecturalStudentShell } from '../../components/architectural/ArchitecturalStudentShell';
import { ArchitecturalCadDeskPreview } from '../../components/architectural/ArchitecturalVisuals';
import { LibraryDigitalTwin3D } from '../../components/digitalTwin/LibraryDigitalTwin3D';
import { useSeatFinder } from '../../context/SeatFinderContext';
import type { Booking, Seat } from '../../types/seatFinder';

const DURATIONS = [
  { label: '30 min', mins: 30 },
  { label: '1 hour', mins: 60 },
  { label: '2 hours', mins: 120 },
  { label: '3 hours', mins: 180 },
];

type FilterKey = 'available' | 'quiet' | 'power' | 'window' | 'individual' | 'group';

const FILTER_CHIPS: { key: FilterKey; label: string }[] = [
  { key: 'available', label: 'Available seats' },
  { key: 'window', label: 'Window seats' },
  { key: 'power', label: 'Power outlets' },
  { key: 'quiet', label: 'Quiet areas' },
  { key: 'individual', label: 'Individual desks' },
  { key: 'group', label: 'Group seating' },
];

function formatClock(date: Date): string {
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function toTimeInputValue(date: Date): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

function toDateInputValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function SeatFinderPage() {
  const navigate = useNavigate();
  const {
    floors,
    zones,
    seats,
    bookings,
    selectedFloorId,
    selectedZoneId,
    selectedSeatId,
    selectFloor,
    selectZone,
    selectSeat,
    getSeat,
    createBooking,
    markZoneExplored,
  } = useSeatFinder();

  const [activeFilters, setActiveFilters] = useState<FilterKey[]>([]);
  const [durationMins, setDurationMins] = useState(60);
  const [bookingDateStr, setBookingDateStr] = useState(() => toDateInputValue(new Date()));
  const [startTimeStr, setStartTimeStr] = useState(() => toTimeInputValue(new Date()));
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);

  const activeFloorId = selectedFloorId || floors[0]?.id || 'fl-g';
  const floorZones = useMemo(
    () => zones.filter((z) => z.floorId === activeFloorId),
    [zones, activeFloorId]
  );
  const activeZoneId =
    floorZones.find((z) => z.id === selectedZoneId)?.id || floorZones[0]?.id || 'z-ga';

  // Compute matching seats without hiding spatial floor context
  const matchingSeatIds = useMemo(() => {
    if (activeFilters.length === 0) return undefined;
    const set = new Set<string>();
    seats.forEach((s) => {
      if (activeFilters.includes('available') && s.status !== 'available') return;
      if (activeFilters.includes('quiet') && !s.facilities.quiet) return;
      if (activeFilters.includes('power') && !s.facilities.power) return;
      if (activeFilters.includes('window') && !s.facilities.window) return;
      if (activeFilters.includes('individual') && s.deskType !== 'individual') return;
      if (activeFilters.includes('group') && !s.facilities.groupTable) return;
      set.add(s.id);
    });
    return set;
  }, [seats, activeFilters]);

  const activeSeat: Seat | undefined = useMemo(() => {
    if (selectedSeatId) {
      const found = getSeat(selectedSeatId);
      if (found) return found;
    }
    return (
      seats.find(
        (s) =>
          s.zoneId === activeZoneId &&
          s.status === 'available' &&
          (!matchingSeatIds || matchingSeatIds.has(s.id))
      ) ||
      seats.find((s) => s.zoneId === activeZoneId)
    );
  }, [selectedSeatId, getSeat, seats, activeZoneId, matchingSeatIds]);

  const activeZone = zones.find((z) => z.id === (activeSeat?.zoneId || activeZoneId));
  const activeFloor = floors.find((f) => f.id === (activeZone?.floorId || activeFloorId));

  useEffect(() => {
    if (activeZoneId) markZoneExplored(activeZoneId);
  }, [activeZoneId, markZoneExplored]);

  const { startDate, endDate } = useMemo(() => {
    const [yy, mo, dd] = bookingDateStr.split('-').map(Number);
    const [hh, mm] = startTimeStr.split(':').map(Number);
    const start = new Date();
    if (!Number.isNaN(yy) && !Number.isNaN(mo) && !Number.isNaN(dd)) {
      start.setFullYear(yy, mo - 1, dd);
    }
    if (!Number.isNaN(hh) && !Number.isNaN(mm)) {
      start.setHours(hh, mm, 0, 0);
    }
    const end = new Date(start.getTime() + durationMins * 60000);
    return { startDate: start, endDate: end };
  }, [bookingDateStr, startTimeStr, durationMins]);

  // Expected availability calculation for inspected seat
  const expectedAvailabilityLabel = useMemo(() => {
    if (!activeSeat) return '—';
    if (activeSeat.status === 'available') return 'Available immediately';
    if (activeSeat.status === 'unavailable') return 'Temporarily closed / maintenance';

    const activeSlot = bookings.find(
      (b) => b.seatId === activeSeat.id && (b.status === 'active' || b.status === 'upcoming')
    );
    if (activeSlot) {
      return `Expected free ~${formatClock(new Date(activeSlot.endTime))}`;
    }
    return activeSeat.status === 'occupied'
      ? 'Estimated free in ~45 mins'
      : 'Reserved for upcoming slot';
  }, [activeSeat, bookings]);

  const toggleFilter = (key: FilterKey) => {
    setActiveFilters((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleSeatPick = (seat: Seat) => {
    setBookingError(null);
    selectSeat(seat.id);
    setMobilePanelOpen(true);
  };

  const handleConfirmReservation = () => {
    if (!activeSeat) return;
    setBookingError(null);
    const res = createBooking(activeSeat.id, durationMins, startDate.toISOString());
    if (res.success && res.booking) {
      setConfirmedBooking(res.booking);
      setMobilePanelOpen(false);
    } else {
      setBookingError(res.error || 'Reservation conflict detected.');
    }
  };

  const statusMeta = (st: Seat['status']) => {
    if (st === 'available')
      return {
        cls: 'border-[#39A879]/35 bg-[#DCE7DC] text-[#193B32]',
        label: 'Available',
      };
    if (st === 'occupied')
      return {
        cls: 'border-[#C87972]/40 bg-[#C87972]/15 text-[#9F4F49]',
        label: 'Occupied',
      };
    if (st === 'reserved')
      return {
        cls: 'border-[#C5A46D]/45 bg-[#C5A46D]/18 text-[#8B6B35]',
        label: 'Reserved',
      };
    return {
      cls: 'border-[#E5E0D5] bg-[#F7F5EF] text-[#777B75]',
      label: 'Unavailable',
    };
  };

  const BookingPanelContent = activeSeat ? (
    <div className="flex h-full flex-col justify-between space-y-4 text-[#193B32]">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#EFECE4] pb-3">
          <div>
            <span className="text-[10px] font-semibold tracking-widest text-[#C5A46D] uppercase">
              Reserve a Study Seat
            </span>
            <h2 className="mt-0.5 font-editorial text-2xl font-semibold text-[#193B32]">
              Seat {activeSeat.seatNumber}
            </h2>
          </div>
          <span
            className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
              statusMeta(activeSeat.status).cls
            }`}
          >
            {statusMeta(activeSeat.status).label}
          </span>
        </div>

        {/* Desk Architectural Interior Preview */}
        <div className="h-32 overflow-hidden rounded-xl border border-[#E5E0D5]">
          <ArchitecturalCadDeskPreview
            seatNumber={activeSeat.seatNumber}
            hasWindow={activeSeat.facilities.window}
            hasPower={activeSeat.facilities.power}
            isQuiet={activeSeat.facilities.quiet}
            isGroup={activeSeat.facilities.groupTable}
          />
        </div>

        {/* Seat Details & Facilities */}
        <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-[#EFECE4] bg-[#F7F5EF] p-3 text-xs text-[#30483B]">
          <div className="flex items-center gap-2">
            <Compass className="h-3.5 w-3.5 shrink-0 text-[#C5A46D]" />
            <span className="truncate font-medium">{activeFloor?.name || 'Ground Floor'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 shrink-0 text-[#193B32]" />
            <span className="truncate font-medium">{activeZone?.name || 'Silent Reading'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap
              className={`h-3.5 w-3.5 shrink-0 ${
                activeSeat.facilities.power ? 'text-[#C5A46D]' : 'text-[#777B75]/50'
              }`}
            />
            <span>{activeSeat.facilities.power ? 'Power Outlet' : 'No Power'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Wifi className="h-3.5 w-3.5 shrink-0 text-[#193B32]" />
            <span>Campus Wi-Fi</span>
          </div>
          <div className="flex items-center gap-2">
            <Sun className="h-3.5 w-3.5 shrink-0 text-[#C5A46D]" />
            <span>{activeSeat.facilities.window ? 'Window Seat' : 'Ambient Lighting'}</span>
          </div>
          <div className="flex items-center gap-2">
            {activeSeat.facilities.groupTable ? (
              <Users className="h-3.5 w-3.5 shrink-0 text-[#193B32]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 shrink-0 text-[#193B32]" />
            )}
            <span>
              {activeSeat.facilities.groupTable
                ? 'Group Seating'
                : activeSeat.facilities.quiet
                  ? 'Quiet Zone'
                  : 'Low Talk Zone'}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[#DCE7DC] bg-[#EEF4EE] px-3.5 py-2 text-xs">
          <span className="font-medium text-[#30483B]">Expected Availability</span>
          <span className="font-semibold text-[#193B32]">{expectedAvailabilityLabel}</span>
        </div>
      </div>

      {/* Booking Controls */}
      <div className="space-y-3 rounded-xl border border-[#EFECE4] bg-[#FBF9F4] p-4">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-[#193B32]">
            <Clock className="h-3.5 w-3.5 text-[#C5A46D]" />
            Select Duration &amp; Time
          </span>
          <span className="text-[11px] font-medium text-[#777B75]">
            {durationMins >= 60 ? `${durationMins / 60} hr` : `${durationMins} min`}
          </span>
        </div>

        {/* Duration Pills */}
        <div className="grid grid-cols-4 gap-1.5">
          {DURATIONS.map((d) => {
            const active = durationMins === d.mins;
            return (
              <button
                key={d.mins}
                type="button"
                onClick={() => {
                  setDurationMins(d.mins);
                  setBookingError(null);
                }}
                className={`tactile-btn rounded-xl border py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#193B32] bg-[#193B32] text-[#F7F5EF]'
                    : 'border-[#E5E0D5] bg-white text-[#30483B] hover:border-[#C5A46D]'
                }`}
              >
                {d.label}
              </button>
            );
          })}
        </div>

        {/* Date & Time Inputs */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="rounded-xl border border-[#E5E0D5] bg-white px-3 py-1.5">
            <span className="block text-[10px] font-semibold tracking-wider text-[#777B75] uppercase">
              Date
            </span>
            <input
              type="date"
              value={bookingDateStr}
              min={toDateInputValue(new Date())}
              onChange={(e) => {
                setBookingDateStr(e.target.value);
                setBookingError(null);
              }}
              className="w-full bg-transparent text-xs font-semibold text-[#193B32] focus:outline-none"
            />
          </label>

          <label className="rounded-xl border border-[#E5E0D5] bg-white px-3 py-1.5">
            <span className="block text-[10px] font-semibold tracking-wider text-[#777B75] uppercase">
              Start Time
            </span>
            <input
              type="time"
              value={startTimeStr}
              onChange={(e) => {
                setStartTimeStr(e.target.value);
                setBookingError(null);
              }}
              className="w-full bg-transparent text-xs font-semibold text-[#193B32] focus:outline-none"
            />
          </label>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[#E5E0D5] bg-white px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 text-[#777B75]">
            <Calendar className="h-3.5 w-3.5 text-[#C5A46D]" />
            Expected End
          </span>
          <span className="font-semibold text-[#193B32] tabular-nums">
            {formatClock(endDate)}
          </span>
        </div>

        {bookingError && (
          <div className="flex items-start gap-2 rounded-xl border border-[#C87972]/50 bg-[#C87972]/12 p-2.5 text-[11px] text-[#9F4F49]">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{bookingError}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleConfirmReservation}
          disabled={activeSeat.status !== 'available'}
          className={`tactile-btn flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-semibold transition-all ${
            activeSeat.status === 'available'
              ? 'bg-[#193B32] text-[#F7F5EF] shadow-xs hover:bg-[#30483B]'
              : 'cursor-not-allowed bg-[#E5E0D5] text-[#777B75]'
          }`}
        >
          <span>
            {activeSeat.status === 'available'
              ? 'Confirm Reservation'
              : `Seat Currently ${activeSeat.status}`}
          </span>
          {activeSeat.status === 'available' && <ArrowRight className="h-3.5 w-3.5 text-[#C5A46D]" />}
        </button>

        {activeSeat.maintenanceNote && (
          <p className="text-center text-[11px] text-[#8B6B35]">
            Admin note: {activeSeat.maintenanceNote}
          </p>
        )}
      </div>
    </div>
  ) : (
    <div className="py-12 text-center text-xs text-[#777B75]">
      Select any seat indicator inside the 3D view or Floor Plan to inspect &amp; book.
    </div>
  );

  return (
    <ArchitecturalStudentShell>
      <div className="animate-page-enter space-y-5">
        {/* Header & Filters */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E5E0D5] pb-5 lg:flex-row lg:items-end">
          <div>
            <span className="text-[11px] font-semibold tracking-widest text-[#C5A46D] uppercase">
              Interactive 3D &amp; Architectural Floor Plan
            </span>
            <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#193B32] sm:text-4xl">
              Explore Library
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-[#777B75]">
              <Filter className="h-3.5 w-3.5 text-[#C5A46D]" />
              Filter:
            </span>
            {FILTER_CHIPS.map((chip) => {
              const on = activeFilters.includes(chip.key);
              return (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => toggleFilter(chip.key)}
                  className={`tactile-btn rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    on
                      ? 'border-[#193B32] bg-[#193B32] text-[#F7F5EF]'
                      : 'border-[#E5E0D5] bg-white text-[#30483B] hover:border-[#C5A46D]'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
            {activeFilters.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveFilters([])}
                className="px-2 text-xs font-semibold text-[#C87972] hover:underline"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Main 3D / 2D Interactive Map + Seat Details Reservation Card */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <LibraryDigitalTwin3D
              floors={floors}
              zones={zones}
              seats={seats}
              selectedFloorId={activeFloorId}
              selectedZoneId={activeZoneId}
              selectedSeatId={activeSeat?.id || null}
              onSelectFloor={selectFloor}
              onSelectZone={selectZone}
              onSelectSeat={handleSeatPick}
              surfaceVariant="light"
              matchingSeatIds={matchingSeatIds}
            />
          </div>

          <aside className="ql-surface hidden p-5 lg:col-span-4 lg:block">
            {BookingPanelContent}
          </aside>
        </div>

        {/* Mobile Floating Drawer Trigger */}
        {activeSeat && (
          <div className="fixed right-4 bottom-4 left-4 z-30 lg:hidden">
            <button
              type="button"
              onClick={() => setMobilePanelOpen(true)}
              className="flex w-full items-center justify-between rounded-2xl border border-[#C5A46D]/60 bg-[#193B32] px-4 py-3 text-left text-[#F7F5EF] shadow-xl"
            >
              <div>
                <p className="text-xs font-semibold">
                  Seat {activeSeat.seatNumber} · {activeZone?.name}
                </p>
                <p className="text-[11px] text-[#DCE7DC]/80 capitalize">{activeSeat.status}</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-xl bg-[#C5A46D] px-3.5 py-1.5 text-xs font-semibold text-[#193B32]">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Inspect / Book
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Mobile Bottom Sheet */}
      <AnimatePresence>
        {mobilePanelOpen && activeSeat && (
          <div className="fixed inset-0 z-50 flex items-end lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobilePanelOpen(false)}
              className="fixed inset-0 bg-[#193B32]/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 max-h-[88vh] w-full overflow-y-auto rounded-t-3xl border-t border-[#E5E0D5] bg-white p-5 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setMobilePanelOpen(false)}
                className="absolute top-4 right-4 rounded-xl bg-[#F7F5EF] p-2 text-[#193B32]"
                aria-label="Close reservation drawer"
              >
                <X className="h-4 w-4" />
              </button>
              {BookingPanelContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Quiet Luxury Booking Confirmation Modal */}
      <AnimatePresence>
        {confirmedBooking && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#193B32]/55 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="w-full max-w-md rounded-2xl border border-[#C5A46D]/60 bg-white p-6 text-[#193B32] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DCE7DC] text-[#193B32]">
                    <CheckCircle2 className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[10px] font-semibold tracking-widest text-[#C5A46D] uppercase">
                      Reservation Confirmed
                    </p>
                    <h2 className="font-editorial text-xl font-semibold text-[#193B32]">
                      Seat {getSeat(confirmedBooking.seatId)?.seatNumber} Reserved
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmedBooking(null)}
                  className="rounded-lg p-1 text-[#777B75] hover:text-[#193B32]"
                  aria-label="Close confirmation"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="my-4 rounded-xl border border-[#C5A46D]/40 bg-[#F7F5EF] p-4 text-center">
                <p className="text-[10px] font-semibold tracking-widest text-[#C5A46D] uppercase">
                  Booking Reference
                </p>
                <p className="mt-1 font-editorial text-2xl font-semibold tracking-wider text-[#193B32] tabular-nums">
                  {confirmedBooking.bookingRef}
                </p>
              </div>

              <div className="space-y-2 rounded-xl border border-[#EFECE4] bg-[#FBF9F4] p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#777B75]">Duration</span>
                  <span className="font-semibold text-[#193B32]">
                    {confirmedBooking.sessionDurationMins} minutes
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#777B75]">Start Time</span>
                  <span className="font-semibold text-[#193B32] tabular-nums">
                    {formatClock(new Date(confirmedBooking.startTime))}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#777B75]">Expected End</span>
                  <span className="font-semibold text-[#30483B] tabular-nums">
                    {formatClock(new Date(confirmedBooking.endTime))}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const id = confirmedBooking.id;
                    setConfirmedBooking(null);
                    navigate(`/student/booking-confirm/${id}`);
                  }}
                  className="tactile-btn flex-1 rounded-xl bg-[#193B32] py-2.5 text-xs font-semibold text-[#F7F5EF] hover:bg-[#30483B]"
                >
                  View Pass &amp; Check In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedBooking(null);
                    navigate('/student/my-bookings');
                  }}
                  className="tactile-btn rounded-xl border border-[#E5E0D5] bg-white px-4 py-2.5 text-xs font-semibold text-[#193B32] hover:bg-[#F7F5EF]"
                >
                  My Bookings
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </ArchitecturalStudentShell>
  );
}
