import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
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
  { key: 'available', label: 'Available now' },
  { key: 'quiet', label: 'Quiet zones' },
  { key: 'power', label: 'Power outlets' },
  { key: 'window', label: 'Window seats' },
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

export default function SeatFinderPage() {
  const navigate = useNavigate();
  const {
    floors,
    zones,
    seats,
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

  // Apply architectural filters cleanly to seat list passed to Digital Twin
  const filteredSeats = useMemo(() => {
    if (activeFilters.length === 0) return seats;
    return seats.filter((s) => {
      if (activeFilters.includes('available') && s.status !== 'available') return false;
      if (activeFilters.includes('quiet') && !s.facilities.quiet) return false;
      if (activeFilters.includes('power') && !s.facilities.power) return false;
      if (activeFilters.includes('window') && !s.facilities.window) return false;
      if (activeFilters.includes('individual') && s.deskType !== 'individual') return false;
      if (activeFilters.includes('group') && !s.facilities.groupTable) return false;
      return true;
    });
  }, [seats, activeFilters]);

  const activeSeat: Seat | undefined = useMemo(() => {
    if (selectedSeatId) {
      const found = getSeat(selectedSeatId);
      if (found) return found;
    }
    return (
      filteredSeats.find((s) => s.zoneId === activeZoneId && s.status === 'available') ||
      filteredSeats.find((s) => s.zoneId === activeZoneId) ||
      seats.find((s) => s.zoneId === activeZoneId)
    );
  }, [selectedSeatId, getSeat, filteredSeats, seats, activeZoneId]);

  const activeZone = zones.find((z) => z.id === (activeSeat?.zoneId || activeZoneId));
  const activeFloor = floors.find((f) => f.id === (activeZone?.floorId || activeFloorId));

  useEffect(() => {
    if (activeZoneId) markZoneExplored(activeZoneId);
  }, [activeZoneId, markZoneExplored]);

  const { startDate, endDate } = useMemo(() => {
    const [hh, mm] = startTimeStr.split(':').map(Number);
    const start = new Date();
    if (!Number.isNaN(hh) && !Number.isNaN(mm)) {
      start.setHours(hh, mm, 0, 0);
    }
    const end = new Date(start.getTime() + durationMins * 60000);
    return { startDate: start, endDate: end };
  }, [startTimeStr, durationMins]);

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
    if (st === 'available') return { cls: 'bg-[#39A879]/20 text-[#39A879] border-[#39A879]/40', label: 'Available' };
    if (st === 'occupied') return { cls: 'bg-[#D86D6D]/20 text-[#D86D6D] border-[#D86D6D]/40', label: 'Occupied' };
    if (st === 'reserved') return { cls: 'bg-[#C6A66B]/20 text-[#C6A66B] border-[#C6A66B]/40', label: 'Reserved' };
    return { cls: 'bg-[#6E777C]/20 text-[#B5BDC1] border-[#6E777C]/40', label: 'Unavailable' };
  };

  const BookingPanelContent = activeSeat ? (
    <div className="flex h-full flex-col justify-between space-y-4 text-[#F5F2EA]">
      <div className="space-y-3.5">
        {/* Seat Header */}
        <div className="flex items-start justify-between border-b border-white/10 pb-3">
          <div>
            <span className="font-heading text-[10px] font-bold tracking-widest text-[#C6A66B] uppercase">
              Digital Twin Inspection
            </span>
            <h2 className="mt-0.5 font-heading text-2xl font-bold text-white">
              Seat {activeSeat.seatNumber}
            </h2>
          </div>
          <span
            className={`rounded-md border px-2.5 py-1 font-heading text-[11px] font-bold ${
              statusMeta(activeSeat.status).cls
            }`}
          >
            {statusMeta(activeSeat.status).label}
          </span>
        </div>

        {/* CAD Desk Architectural Schematic */}
        <div className="h-28 overflow-hidden rounded-xl border border-white/10">
          <ArchitecturalCadDeskPreview
            seatNumber={activeSeat.seatNumber}
            hasWindow={activeSeat.facilities.window}
            hasPower={activeSeat.facilities.power}
            isQuiet={activeSeat.facilities.quiet}
            isGroup={activeSeat.facilities.groupTable}
          />
        </div>

        {/* Architectural Specs */}
        <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#111416]/70 p-3 text-xs text-[#D3D8DC]">
          <div className="flex items-center gap-2">
            <Compass className="h-3.5 w-3.5 text-[#C6A66B]" />
            <span className="truncate">{activeFloor?.name || 'Ground Floor'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-[#56C8D8]" />
            <span className="truncate">{activeZone?.name || 'Silent Reading'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap
              className={`h-3.5 w-3.5 ${
                activeSeat.facilities.power ? 'text-[#C6A66B]' : 'text-[#5C666B]'
              }`}
            />
            <span>{activeSeat.facilities.power ? 'Power Outlet' : 'No Power'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Wifi className="h-3.5 w-3.5 text-[#56C8D8]" />
            <span>Campus Wi-Fi</span>
          </div>
          <div className="flex items-center gap-2">
            <Sun className="h-3.5 w-3.5 text-[#C6A66B]" />
            <span>{activeSeat.facilities.window ? 'Window Daylight' : 'Task Lighting'}</span>
          </div>
          <div className="flex items-center gap-2">
            {activeSeat.facilities.groupTable ? (
              <Users className="h-3.5 w-3.5 text-[#56C8D8]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#39A879]" />
            )}
            <span>
              {activeSeat.facilities.groupTable
                ? 'Group Table'
                : activeSeat.facilities.quiet
                  ? 'Silent Acoustic'
                  : 'Low Conversation'}
            </span>
          </div>
        </div>
      </div>

      {/* Booking Timeline & Confirmation */}
      <div className="rounded-xl border border-white/10 bg-[#111416]/80 p-3.5">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-heading text-xs font-bold tracking-wider text-[#F5F2EA] uppercase">
            <Clock className="h-3.5 w-3.5 text-[#56C8D8]" />
            Reservation Timeline
          </span>
          <span className="text-[11px] text-[#9EA7AC]">
            {activeSeat.status === 'available' ? 'Available now' : 'Check slots'}
          </span>
        </div>

        {/* Duration Selector */}
        <div className="mb-3 grid grid-cols-4 gap-1.5">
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
                className={`tactile-btn rounded-lg border py-1.5 font-heading text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#56C8D8] bg-[#56C8D8]/20 text-[#56C8D8]'
                    : 'border-white/10 bg-[#202629] text-[#A6B0B5] hover:text-white'
                }`}
              >
                {d.label}
              </button>
            );
          })}
        </div>

        {/* Start / Expected End */}
        <div className="mb-3 grid grid-cols-2 gap-2">
          <label className="rounded-lg border border-white/10 bg-[#202629] px-2.5 py-1.5">
            <span className="block text-[10px] font-semibold tracking-wider text-[#8C969C] uppercase">
              Start Time
            </span>
            <input
              type="time"
              value={startTimeStr}
              onChange={(e) => {
                setStartTimeStr(e.target.value);
                setBookingError(null);
              }}
              className="w-full bg-transparent font-heading text-xs font-bold text-white focus:outline-none"
            />
          </label>

          <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#202629] px-2.5 py-1.5">
            <div>
              <span className="block text-[10px] font-semibold tracking-wider text-[#8C969C] uppercase">
                Expected End
              </span>
              <span className="font-heading text-xs font-bold text-[#56C8D8]">
                {formatClock(endDate)}
              </span>
            </div>
            <Calendar className="h-3.5 w-3.5 text-[#8C969C]" />
          </div>
        </div>

        {/* Timeline Visual Progress Bar */}
        <div className="mb-3 space-y-1">
          <div className="flex justify-between text-[10px] text-[#9EA7AC] tabular-nums">
            <span>{formatClock(startDate)}</span>
            <span>{durationMins} min window</span>
            <span>{formatClock(endDate)}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#39A879] to-[#56C8D8]"
              style={{ width: `${Math.min(100, (durationMins / 180) * 100)}%` }}
            />
          </div>
        </div>

        {bookingError && (
          <div className="mb-2.5 flex items-start gap-2 rounded-lg border border-[#D86D6D]/50 bg-[#D86D6D]/15 p-2 text-[11px] text-[#F2B3B3]">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{bookingError}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleConfirmReservation}
          disabled={activeSeat.status !== 'available'}
          className={`tactile-btn flex w-full items-center justify-center gap-2 rounded-lg py-2.5 font-heading text-xs font-bold tracking-wider uppercase transition-all ${
            activeSeat.status === 'available'
              ? 'bg-[#39A879] text-white hover:bg-[#319369]'
              : 'cursor-not-allowed bg-[#2B3236] text-[#7D878C]'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>
            {activeSeat.status === 'available'
              ? 'CONFIRM RESERVATION'
              : `Desk ${activeSeat.status}`}
          </span>
        </button>

        {activeSeat.maintenanceNote && (
          <p className="mt-2 text-center text-[11px] text-[#C6A66B]">
            Note: {activeSeat.maintenanceNote}
          </p>
        )}
      </div>
    </div>
  ) : (
    <div className="py-12 text-center text-xs text-[#9EA7AC]">
      Click any desk beacon inside the 3D Digital Twin to inspect details.
    </div>
  );

  return (
    <ArchitecturalStudentShell darkTwinMode>
      <div className="animate-page-enter space-y-4">
        {/* Header & Filter Strip */}
        <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 lg:flex-row lg:items-center">
          <div>
            <span className="font-heading text-[10px] font-bold tracking-widest text-[#C6A66B] uppercase">
              Interactive 3D Architectural Environment
            </span>
            <h1 className="font-editorial text-2xl font-semibold text-[#F5F2EA] sm:text-3xl">
              Explore Library Digital Twin
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#9EA7AC]">
              <Filter className="h-3.5 w-3.5 text-[#C6A66B]" />
              Filters:
            </span>
            {FILTER_CHIPS.map((chip) => {
              const on = activeFilters.includes(chip.key);
              return (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => toggleFilter(chip.key)}
                  className={`tactile-btn rounded-lg border px-2.5 py-1 font-heading text-[11px] font-semibold transition-colors ${
                    on
                      ? 'border-[#C6A66B] bg-[#C6A66B]/20 text-[#C6A66B]'
                      : 'border-white/10 bg-[#202629] text-[#A6B0B5] hover:border-white/25 hover:text-white'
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
                className="px-2 text-[11px] font-semibold text-[#D86D6D] hover:underline"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Main Digital Twin Stage + Floating Right Booking Panel */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <LibraryDigitalTwin3D
              floors={floors}
              zones={zones}
              seats={filteredSeats}
              selectedFloorId={activeFloorId}
              selectedZoneId={activeZoneId}
              selectedSeatId={activeSeat?.id || null}
              onSelectFloor={selectFloor}
              onSelectZone={selectZone}
              onSelectSeat={handleSeatPick}
            />
          </div>

          <aside className="twin-panel hidden p-5 lg:col-span-4 lg:block">
            {BookingPanelContent}
          </aside>
        </div>

        {/* Mobile Trigger Bar */}
        {activeSeat && (
          <div className="fixed right-4 bottom-4 left-4 z-30 lg:hidden">
            <button
              type="button"
              onClick={() => setMobilePanelOpen(true)}
              className="flex w-full items-center justify-between rounded-xl border border-[#56C8D8]/40 bg-[#202629]/95 px-4 py-3 text-left text-white shadow-2xl backdrop-blur-md"
            >
              <div>
                <p className="font-heading text-xs font-bold">
                  Seat {activeSeat.seatNumber} · {activeZone?.name}
                </p>
                <p className="text-[11px] text-[#9EA7AC] capitalize">{activeSeat.status}</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#39A879] px-3 py-1.5 font-heading text-xs font-bold">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Inspect / Book
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Mobile Drawer Sheet */}
      <AnimatePresence>
        {mobilePanelOpen && activeSeat && (
          <div className="fixed inset-0 z-50 flex items-end lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobilePanelOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 max-h-[88vh] w-full overflow-y-auto rounded-t-2xl border-t border-white/15 bg-[#202629] p-5 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setMobilePanelOpen(false)}
                className="absolute top-4 right-4 rounded-lg bg-white/10 p-1.5 text-[#D8DEE2]"
                aria-label="Close panel"
              >
                <X className="h-4 w-4" />
              </button>
              {BookingPanelContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Sophisticated Architectural Confirmation Modal */}
      <AnimatePresence>
        {confirmedBooking && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-md rounded-2xl border border-[#C6A66B]/40 bg-[#202629] p-6 text-[#F5F2EA] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#39A879]/20 text-[#39A879]">
                    <CheckCircle2 className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-heading text-xs font-bold tracking-wider text-[#39A879] uppercase">
                      Reservation Confirmed
                    </p>
                    <h2 className="font-heading text-lg font-bold text-white">
                      Seat {getSeat(confirmedBooking.seatId)?.seatNumber} Reserved
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmedBooking(null)}
                  className="rounded-lg p-1 text-[#9EA7AC] hover:text-white"
                  aria-label="Close confirmation"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="my-4 rounded-xl border border-[#C6A66B]/30 bg-[#111416] p-3.5 text-center">
                <p className="text-[10px] font-semibold tracking-widest text-[#C6A66B] uppercase">
                  Booking Reference
                </p>
                <p className="mt-1 font-heading text-xl font-bold tracking-widest text-white tabular-nums">
                  {confirmedBooking.bookingRef}
                </p>
              </div>

              <div className="space-y-2 rounded-xl border border-white/10 bg-[#111416]/60 p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#9EA7AC]">Duration</span>
                  <span className="font-semibold text-white">
                    {confirmedBooking.sessionDurationMins} minutes
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9EA7AC]">Start Time</span>
                  <span className="font-semibold text-white tabular-nums">
                    {formatClock(new Date(confirmedBooking.startTime))}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9EA7AC]">Expected End</span>
                  <span className="font-semibold text-[#56C8D8] tabular-nums">
                    {formatClock(new Date(confirmedBooking.endTime))}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-center text-[11px] text-[#9EA7AC]">
                Demonstration Prototype — Actual seat allocation is subject to library approval.
              </p>

              <div className="mt-4 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedBooking(null);
                    navigate('/student/my-bookings');
                  }}
                  className="tactile-btn flex-1 rounded-lg bg-[#C6A66B] py-2.5 font-heading text-xs font-bold tracking-wider text-[#111416] uppercase hover:bg-[#D4B67D]"
                >
                  Open My Bookings
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmedBooking(null)}
                  className="tactile-btn rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 font-heading text-xs font-semibold text-white hover:bg-white/10"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </ArchitecturalStudentShell>
  );
}
