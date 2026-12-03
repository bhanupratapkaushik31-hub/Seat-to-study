import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  Sparkles,
  Sun,
  Users,
  VolumeX,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import { CozyStudentShell } from '../../components/cozy/CozyStudentShell';
import { IsometricLibraryWorld } from '../../components/cozy/IsometricLibraryWorld';
import {
  BookingCelebrationIllustration,
  CozyDeskCornerPreview,
} from '../../components/cozy/CozyIllustrations';
import { useSeatFinder } from '../../context/SeatFinderContext';
import type { Booking, Seat } from '../../types/seatFinder';

const DURATIONS = [
  { label: '30 min', mins: 30 },
  { label: '1 hour', mins: 60 },
  { label: '2 hours', mins: 120 },
  { label: '3 hours', mins: 180 },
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
    findBestSeat,
    availableCount,
    occupiedCount,
    reservedCount,
  } = useSeatFinder();

  const [durationMins, setDurationMins] = useState(60);
  const [startTimeStr, setStartTimeStr] = useState(() => toTimeInputValue(new Date()));
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const activeFloorId = selectedFloorId || floors[0]?.id || 'fl-g';
  const floorZones = useMemo(
    () => zones.filter((z) => z.floorId === activeFloorId),
    [zones, activeFloorId]
  );
  const activeZoneId =
    floorZones.find((z) => z.id === selectedZoneId)?.id || floorZones[0]?.id || 'z-ga';

  // Ensure initial seat selected
  const activeSeat: Seat | undefined = useMemo(() => {
    if (selectedSeatId) {
      const found = getSeat(selectedSeatId);
      if (found) return found;
    }
    return (
      seats.find((s) => s.zoneId === activeZoneId && s.status === 'available') ||
      seats.find((s) => s.zoneId === activeZoneId)
    );
  }, [selectedSeatId, getSeat, seats, activeZoneId]);

  const activeZone = zones.find((z) => z.id === (activeSeat?.zoneId || activeZoneId));
  const activeFloor = floors.find((f) => f.id === (activeZone?.floorId || activeFloorId));

  useEffect(() => {
    if (activeZoneId) {
      markZoneExplored(activeZoneId);
    }
  }, [activeZoneId, markZoneExplored]);

  // Compute start & end date objects
  const { startDate, endDate } = useMemo(() => {
    const [hh, mm] = startTimeStr.split(':').map(Number);
    const start = new Date();
    if (!Number.isNaN(hh) && !Number.isNaN(mm)) {
      start.setHours(hh, mm, 0, 0);
    }
    const end = new Date(start.getTime() + durationMins * 60000);
    return { startDate: start, endDate: end };
  }, [startTimeStr, durationMins]);

  const handleSeatClick = (seat: Seat) => {
    setBookingError(null);
    selectSeat(seat.id);
    setMobileSheetOpen(true);
  };

  const handleQuickRecommend = () => {
    const best = findBestSeat({ floorId: activeFloorId, power: true }) || findBestSeat({});
    if (best) {
      const z = zones.find((zn) => zn.id === best.zoneId);
      if (z) {
        selectFloor(z.floorId);
        selectZone(z.id);
      }
      selectSeat(best.id);
      setBookingError(null);
      setMobileSheetOpen(true);
    }
  };

  const handleReserve = () => {
    if (!activeSeat) return;
    setBookingError(null);
    const result = createBooking(activeSeat.id, durationMins, startDate.toISOString());
    if (result.success && result.booking) {
      setConfirmedBooking(result.booking);
      setMobileSheetOpen(false);
    } else {
      setBookingError(result.error || 'Could not reserve this spot. Please try another seat.');
    }
  };

  const statusPillStyle = (st: Seat['status']) => {
    if (st === 'available') return 'bg-[#56B985] text-white';
    if (st === 'occupied') return 'bg-[#E87979] text-white';
    if (st === 'reserved') return 'bg-[#F0B95C] text-white';
    return 'bg-[#A3AAB4] text-white';
  };

  const SeatDetailsBody = activeSeat ? (
    <div className="flex h-full flex-col justify-between space-y-4">
      <div className="space-y-3.5">
        {/* Top Seat Heading & Status */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-[#687A8D] uppercase">
              Selected Study Spot
            </p>
            <h2 className="font-heading text-2xl font-black text-[#283746]">
              Seat {activeSeat.seatNumber}
            </h2>
          </div>
          <span
            className={`rounded-full px-3.5 py-1 font-heading text-xs font-extrabold capitalize shadow-xs ${statusPillStyle(
              activeSeat.status
            )}`}
          >
            {activeSeat.status}
          </span>
        </div>

        {/* Dynamic Cozy Seat Illustration */}
        <div className="overflow-hidden rounded-2xl border-2 border-[#E5EEF6] bg-[#FFF5E6] shadow-inner">
          <CozyDeskCornerPreview
            facilities={activeSeat.facilities}
            seatNumber={activeSeat.seatNumber}
          />
        </div>

        {/* Facilities Icon List */}
        <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#E6EEF6] bg-[#FAFBFD] p-3 text-xs font-semibold text-[#283746]">
          <div className="flex items-center gap-2">
            <Compass className="h-3.5 w-3.5 shrink-0 text-[#356B91]" />
            <span className="truncate">{activeFloor?.name || 'Ground Floor'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 shrink-0 text-[#356B91]" />
            <span className="truncate">{activeZone?.name || 'Silent Reading'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap
              className={`h-3.5 w-3.5 shrink-0 ${
                activeSeat.facilities.power ? 'text-[#56B985]' : 'text-[#A3AAB4]'
              }`}
            />
            <span>{activeSeat.facilities.power ? 'Power Outlet' : 'No Outlet'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Wifi className="h-3.5 w-3.5 shrink-0 text-[#356B91]" />
            <span>Campus Wi-Fi</span>
          </div>
          <div className="flex items-center gap-2">
            <Sun className="h-3.5 w-3.5 shrink-0 text-[#F0B95C]" />
            <span>Good Lighting</span>
          </div>
          <div className="flex items-center gap-2">
            {activeSeat.facilities.groupTable ? (
              <Users className="h-3.5 w-3.5 shrink-0 text-[#8A6AD8]" />
            ) : (
              <VolumeX
                className={`h-3.5 w-3.5 shrink-0 ${
                  activeSeat.facilities.quiet ? 'text-[#56B985]' : 'text-[#F0B95C]'
                }`}
              />
            )}
            <span>
              {activeSeat.facilities.groupTable
                ? 'Group Table'
                : activeSeat.facilities.quiet
                  ? 'Quiet Environment'
                  : 'Low Conversation'}
            </span>
          </div>
        </div>
      </div>

      {/* Book Your Seat Form */}
      <div className="rounded-2xl border-2 border-[#E4EEF7] bg-[#F7FBFF] p-3.5">
        <div className="mb-2.5 flex items-center gap-2">
          <Clock className="h-4 w-4 text-[#356B91]" />
          <h3 className="font-heading text-sm font-black text-[#283746]">Book Your Seat</h3>
        </div>

        {/* Duration Buttons */}
        <div className="mb-3 grid grid-cols-4 gap-1.5">
          {DURATIONS.map((d) => {
            const selected = durationMins === d.mins;
            return (
              <button
                key={d.mins}
                type="button"
                onClick={() => {
                  setDurationMins(d.mins);
                  setBookingError(null);
                }}
                className={`tactile-btn rounded-xl border-2 py-1.5 font-heading text-xs font-extrabold transition-all ${
                  selected
                    ? 'border-[#3B9666] bg-[#56B985] text-white shadow-sm'
                    : 'border-[#DCE7F2] bg-white text-[#4E6174] hover:border-[#A9D8F2]'
                }`}
              >
                {d.label}
              </button>
            );
          })}
        </div>

        {/* Start & End Time Pickers */}
        <div className="mb-3 grid grid-cols-2 gap-2">
          <label className="rounded-xl border border-[#DCE7F2] bg-white px-2.5 py-1.5">
            <span className="block text-[10px] font-bold text-[#687A8D] uppercase">
              Start Time
            </span>
            <input
              type="time"
              value={startTimeStr}
              onChange={(e) => {
                setStartTimeStr(e.target.value);
                setBookingError(null);
              }}
              className="w-full bg-transparent font-heading text-xs font-extrabold text-[#283746] focus:outline-none"
            />
          </label>
          <div className="flex items-center justify-between rounded-xl border border-[#DCE7F2] bg-white px-2.5 py-1.5">
            <div>
              <span className="block text-[10px] font-bold text-[#687A8D] uppercase">
                End Time
              </span>
              <span className="font-heading text-xs font-extrabold text-[#356B91]">
                {formatClock(endDate)}
              </span>
            </div>
            <Calendar className="h-3.5 w-3.5 text-[#687A8D]" />
          </div>
        </div>

        {/* Error notice */}
        {bookingError && (
          <div className="mb-2.5 flex items-start gap-2 rounded-xl border border-[#E87979]/50 bg-[#FFF0F0] p-2.5 text-[11px] font-semibold text-[#B44141]">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{bookingError}</span>
          </div>
        )}

        {/* Reserve Button */}
        <button
          type="button"
          onClick={handleReserve}
          disabled={activeSeat.status !== 'available'}
          className={`tactile-btn flex w-full items-center justify-center gap-2 rounded-2xl py-3 font-heading text-sm font-black shadow-md transition-all ${
            activeSeat.status === 'available'
              ? 'bg-gradient-to-r from-[#56B985] to-[#43A370] text-white hover:brightness-105'
              : 'cursor-not-allowed bg-[#D6DEE6] text-[#6A798A]'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>
            {activeSeat.status === 'available'
              ? 'Reserve My Spot!'
              : `Seat is ${activeSeat.status}`}
          </span>
        </button>

        {activeSeat.maintenanceNote && (
          <p className="mt-2 text-center text-[11px] font-semibold text-[#8A6D3B]">
            Staff note: {activeSeat.maintenanceNote}
          </p>
        )}
      </div>
    </div>
  ) : (
    <div className="py-12 text-center font-heading text-sm font-bold text-[#687A8D]">
      Select any seat on the floor map to inspect details.
    </div>
  );

  return (
    <CozyStudentShell>
      <div className="animate-page-enter space-y-4">
        {/* Top Title + Live Counters + Auto-Recommendation Button */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-black text-[#283746]">Explore Library</h1>
            <p className="text-xs text-[#5C6F82]">
              Pick a floor and study zone, then click any seat in our miniature 3D campus map.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden items-center gap-3 rounded-2xl border border-[#E5EEF6] bg-white px-3.5 py-2 text-xs font-bold shadow-xs sm:inline-flex">
              <span className="text-[#56B985]">{availableCount} free</span>
              <span className="text-[#DCE7F2]">|</span>
              <span className="text-[#E87979]">{occupiedCount} busy</span>
              <span className="text-[#DCE7F2]">|</span>
              <span className="text-[#F0B95C]">{reservedCount} reserved</span>
            </div>

            <button
              type="button"
              onClick={handleQuickRecommend}
              className="tactile-btn inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#8A6AD8] to-[#5694C2] px-4 py-2 font-heading text-xs font-extrabold text-white shadow-sm hover:brightness-105"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Find My Perfect Seat</span>
            </button>
          </div>
        </div>

        {/* Main Split: 3D Library Map (~65%) + Right Seat Details Panel (~365px) */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <IsometricLibraryWorld
              floors={floors}
              zones={zones}
              seats={seats}
              selectedFloorId={activeFloorId}
              selectedZoneId={activeZoneId}
              selectedSeatId={activeSeat?.id || null}
              onSelectFloor={(fId) => selectFloor(fId)}
              onSelectZone={(zId) => selectZone(zId)}
              onSelectSeat={handleSeatClick}
            />
          </div>

          {/* Desktop Right Seat Details Panel */}
          <aside className="cozy-card hidden p-5 lg:col-span-4 lg:block">{SeatDetailsBody}</aside>
        </div>
      </div>

      {/* Mobile Bottom Sheet for Seat Details */}
      <AnimatePresence>
        {mobileSheetOpen && activeSeat && (
          <div className="fixed inset-0 z-50 flex items-end lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSheetOpen(false)}
              className="fixed inset-0 bg-[#283746]/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 max-h-[88vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl"
            >
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[#DCE7F2]" />
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="absolute top-4 right-4 rounded-xl bg-[#F4F9FD] p-1.5 text-[#5C6F82]"
                aria-label="Close seat details"
              >
                <X className="h-4 w-4" />
              </button>
              {SeatDetailsBody}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Booking Confirmation Modal ("Your Study Spot is Ready!") */}
      <AnimatePresence>
        {confirmedBooking && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#283746]/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="relative w-full max-w-md rounded-[28px] border-2 border-[#A9DDBD] bg-white p-6 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setConfirmedBooking(null)}
                aria-label="Close confirmation"
                className="absolute top-4 right-4 rounded-xl bg-[#F4F9FD] p-1.5 text-[#5C6F82] hover:bg-[#E7F3FC]"
              >
                <X className="h-4 w-4" />
              </button>

              <BookingCelebrationIllustration className="mx-auto h-36 w-52" />

              <span className="inline-block rounded-full bg-[#A9DDBD]/50 px-3 py-1 font-heading text-xs font-extrabold text-[#216643]">
                Awesome! Your study spot is reserved.
              </span>
              <h2 className="mt-2 font-heading text-2xl font-black text-[#283746]">
                Your Study Spot is Ready!
              </h2>

              <div className="mt-4 rounded-2xl border-2 border-[#A9D8F2] bg-[#F2F9FE] p-3">
                <p className="text-[10px] font-bold tracking-wider text-[#356B91] uppercase">
                  Booking Reference
                </p>
                <p className="font-heading text-xl font-black tracking-widest text-[#283746]">
                  {confirmedBooking.bookingRef}
                </p>
              </div>

              <div className="mt-4 space-y-2 rounded-2xl border border-[#E5EEF6] bg-[#FAFBFD] p-3.5 text-left text-xs">
                <div className="flex justify-between">
                  <span className="text-[#5C6F82]">Seat Number</span>
                  <span className="font-heading font-extrabold text-[#283746]">
                    {getSeat(confirmedBooking.seatId)?.seatNumber || confirmedBooking.seatId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C6F82]">Duration</span>
                  <span className="font-heading font-extrabold text-[#283746]">
                    {confirmedBooking.sessionDurationMins} minutes
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C6F82]">Start Time</span>
                  <span className="font-heading font-extrabold text-[#283746]">
                    {formatClock(new Date(confirmedBooking.startTime))}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C6F82]">End Time</span>
                  <span className="font-heading font-extrabold text-[#356B91]">
                    {formatClock(new Date(confirmedBooking.endTime))}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-[11px] text-[#5C6F82]">
                Demonstration Prototype — Actual seat allocation is subject to library approval.
              </p>

              <div className="mt-4 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedBooking(null);
                    navigate('/student/my-bookings');
                  }}
                  className="tactile-btn flex-1 rounded-2xl bg-[#356B91] py-2.5 font-heading text-xs font-extrabold text-white shadow-sm hover:bg-[#2B5878]"
                >
                  Open My Bookings
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmedBooking(null)}
                  className="tactile-btn rounded-2xl border border-[#DCE7F2] bg-white px-5 py-2.5 font-heading text-xs font-extrabold text-[#283746] hover:bg-[#F4F9FD]"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </CozyStudentShell>
  );
}
