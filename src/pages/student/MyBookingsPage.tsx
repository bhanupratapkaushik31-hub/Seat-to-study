import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Armchair,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  MapPin,
  X,
  XCircle,
} from 'lucide-react';
import { CozyStudentShell } from '../../components/cozy/CozyStudentShell';
import { CozyEmptyStateIllustration } from '../../components/cozy/CozyIllustrations';
import { useSeatFinder } from '../../context/SeatFinderContext';
import type { Booking, BookingStatus } from '../../types/seatFinder';

type TabKey = BookingStatus | 'all';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'all', label: 'All Bookings' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

function formatDT(iso: string) {
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatMs(ms: number): string {
  if (ms <= 0) return '00:00:00';
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const BADGE_STYLE: Record<BookingStatus, string> = {
  upcoming: 'bg-[#E6F3FC] text-[#356B91] border-[#A9D8F2]',
  active: 'bg-[#E5F7EE] text-[#28734D] border-[#56B985]',
  completed: 'bg-[#F3EEFC] text-[#5C459C] border-[#D9CBF4]',
  cancelled: 'bg-[#FFF0F0] text-[#B44141] border-[#E87979]',
};

export default function MyBookingsPage() {
  const {
    currentStudentBookings,
    getSeat,
    getZone,
    getFloor,
    remainingMs,
    checkIn,
    endSession,
    cancelBooking,
  } = useSeatFinder();

  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [viewingBooking, setViewingBooking] = useState<Booking | null>(null);
  const [sessionToast, setSessionToast] = useState<string | null>(null);

  const filtered =
    activeTab === 'all'
      ? currentStudentBookings
      : currentStudentBookings.filter((b) => b.status === activeTab);

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const handleCheckIn = (bookingId: string) => {
    checkIn(bookingId);
    setSessionToast('Checked in! Earned +25 Focus Points.');
    setTimeout(() => setSessionToast(null), 3200);
  };

  const handleEndSession = (bookingId: string) => {
    endSession(bookingId);
    setSessionToast('Your focus session has ended. Great work! Focus Points awarded.');
    setTimeout(() => setSessionToast(null), 3600);
  };

  const handleConfirmCancel = (bookingId: string) => {
    cancelBooking(bookingId, cancelReason.trim() || 'Cancelled by student');
    setCancellingId(null);
    setCancelReason('');
  };

  return (
    <CozyStudentShell>
      <div className="animate-page-enter space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-black text-[#283746]">My Bookings</h1>
            <p className="text-xs text-[#5C6F82]">
              Check in when you arrive, track your active focus timer, or cancel upcoming spots.
            </p>
          </div>
          <Link
            to="/student/seat-finder"
            className="tactile-btn inline-flex items-center gap-2 rounded-2xl bg-[#356B91] px-4 py-2.5 font-heading text-xs font-extrabold text-white shadow-sm hover:bg-[#2A5778]"
          >
            <Armchair className="h-4 w-4" />
            <span>Reserve Another Spot</span>
          </Link>
        </div>

        {/* Animated Tabs */}
        <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#DCE7F2] bg-white p-1.5 shadow-xs">
          {TABS.map((tab) => {
            const count =
              tab.key === 'all'
                ? currentStudentBookings.length
                : currentStudentBookings.filter((b) => b.status === tab.key).length;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`relative rounded-xl px-4 py-1.5 font-heading text-xs font-extrabold transition-colors ${
                  active ? 'text-white' : 'text-[#5C6F82] hover:text-[#283746]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="bookings-tab-pill"
                    className="absolute inset-0 rounded-xl bg-[#356B91]"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <span>{tab.label}</span>
                  {count > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                        active ? 'bg-white/25 text-white' : 'bg-[#EDF4FA] text-[#356B91]'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bookings Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {sorted.length === 0 ? (
              <div className="cozy-card mx-auto max-w-lg p-10 text-center">
                <CozyEmptyStateIllustration className="mx-auto h-28 w-44" />
                <h2 className="mt-3 font-heading text-lg font-black text-[#283746]">
                  No reservations in this tab yet
                </h2>
                <p className="mt-1 text-xs text-[#5C6F82]">
                  Explore our cozy 3D library world to pick your next study corner.
                </p>
                <Link
                  to="/student/seat-finder"
                  className="tactile-btn mt-4 inline-flex items-center gap-2 rounded-2xl bg-[#56B985] px-5 py-2.5 font-heading text-xs font-extrabold text-white shadow-sm hover:brightness-105"
                >
                  <span>Explore Library</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {sorted.map((bk) => {
                  const seat = getSeat(bk.seatId);
                  const zone = seat ? getZone(seat.zoneId) : undefined;
                  const floor = zone ? getFloor(zone.floorId) : undefined;
                  const rem = bk.status === 'active' ? remainingMs[bk.id] ?? 0 : 0;

                  return (
                    <div
                      key={bk.id}
                      className="cozy-card interactive-lift flex flex-col justify-between p-5"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF5E6] text-[#356B91] shadow-inner">
                              <Armchair className="h-6 w-6" />
                            </div>
                            <div>
                              <h3 className="font-heading text-lg font-black text-[#283746]">
                                Seat {seat?.seatNumber || bk.seatId.replace('seat-', '')}
                              </h3>
                              <p className="text-[11px] font-semibold text-[#687A8D] tabular-nums">
                                Ref: {bk.bookingRef}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`rounded-full border px-3 py-1 font-heading text-xs font-extrabold capitalize ${
                              BADGE_STYLE[bk.status]
                            }`}
                          >
                            {bk.status}
                          </span>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-[#FAFBFD] p-3 text-xs text-[#4D6175]">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-[#356B91]" />
                            <span className="truncate">{floor?.name || 'Ground Floor'}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-[#56B985]" />
                            <span>{bk.sessionDurationMins} mins</span>
                          </div>
                          <div className="col-span-2 flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-[#F0B95C]" />
                            <span>
                              {zone?.name || 'Silent Reading'} · {formatDT(bk.startTime)} →{' '}
                              {formatDT(bk.endTime)}
                            </span>
                          </div>
                        </div>

                        {/* Live Active Countdown */}
                        {bk.status === 'active' && (
                          <div className="mt-3 flex items-center justify-between rounded-2xl border-2 border-[#A9DDBD] bg-[#F1FBF6] px-4 py-2.5">
                            <span className="font-heading text-xs font-extrabold text-[#276B48]">
                              Focus Timer Remaining
                            </span>
                            <span className="font-heading text-xl font-black text-[#56B985] tabular-nums">
                              {formatMs(rem)}
                            </span>
                          </div>
                        )}

                        {bk.cancelReason && (
                          <p className="mt-2 text-xs text-[#8D6161] italic">
                            Note: {bk.cancelReason}
                          </p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#EEF4F9] pt-3">
                        <button
                          type="button"
                          onClick={() => setViewingBooking(bk)}
                          className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-[#DCE7F2] bg-white px-3 py-1.5 font-heading text-xs font-bold text-[#283746] hover:bg-[#F4F9FD]"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#356B91]" />
                          <span>View Booking</span>
                        </button>

                        {bk.status === 'upcoming' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleCheckIn(bk.id)}
                              className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-[#56B985] px-3.5 py-1.5 font-heading text-xs font-extrabold text-white shadow-xs hover:brightness-105"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Check In (+25 pts)</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCancellingId(bk.id);
                                setCancelReason('');
                              }}
                              className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-[#E87979]/40 bg-[#FFF5F5] px-3 py-1.5 font-heading text-xs font-bold text-[#C25555] hover:bg-[#FFE8E8]"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>Cancel Booking</span>
                            </button>
                          </>
                        )}

                        {bk.status === 'active' && (
                          <button
                            type="button"
                            onClick={() => handleEndSession(bk.id)}
                            className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-[#356B91] px-4 py-1.5 font-heading text-xs font-extrabold text-white shadow-xs hover:bg-[#2A5778]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>End Session (+XP)</span>
                          </button>
                        )}
                      </div>

                      {cancellingId === bk.id && (
                        <div className="mt-3 space-y-2 rounded-2xl border border-[#F0B95C] bg-[#FFF8EB] p-3">
                          <p className="font-heading text-xs font-extrabold text-[#283746]">
                            Cancel reservation for Seat {seat?.seatNumber}?
                          </p>
                          <input
                            type="text"
                            placeholder="Reason (optional)"
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            className="w-full rounded-xl border border-[#DCE7F2] bg-white px-3 py-1.5 text-xs focus:outline-none"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleConfirmCancel(bk.id)}
                              className="rounded-xl bg-[#E87979] px-3 py-1.5 font-heading text-xs font-extrabold text-white"
                            >
                              Confirm Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => setCancellingId(null)}
                              className="rounded-xl border border-[#DCE7F2] bg-white px-3 py-1.5 font-heading text-xs font-bold text-[#5C6F82]"
                            >
                              Keep Spot
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* View Booking Details Modal */}
      <AnimatePresence>
        {viewingBooking && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#283746]/45 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="relative w-full max-w-md rounded-3xl border-2 border-[#DCE7F2] bg-white p-6 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setViewingBooking(null)}
                className="absolute top-4 right-4 rounded-xl bg-[#F4F9FD] p-1.5 text-[#5C6F82]"
                aria-label="Close booking details"
              >
                <X className="h-4 w-4" />
              </button>
              <h2 className="font-heading text-xl font-black text-[#283746]">
                Reservation Details
              </h2>
              <p className="mt-1 text-xs font-semibold text-[#356B91]">
                {viewingBooking.bookingRef}
              </p>
              <div className="mt-4 space-y-2.5 rounded-2xl bg-[#FAFBFD] p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#5C6F82]">Seat</span>
                  <span className="font-bold text-[#283746]">
                    {getSeat(viewingBooking.seatId)?.seatNumber || viewingBooking.seatId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C6F82]">Status</span>
                  <span className="font-bold capitalize text-[#283746]">
                    {viewingBooking.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C6F82]">Duration</span>
                  <span className="font-bold text-[#283746]">
                    {viewingBooking.sessionDurationMins} minutes
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C6F82]">Start</span>
                  <span className="font-bold text-[#283746]">
                    {formatDT(viewingBooking.startTime)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C6F82]">End</span>
                  <span className="font-bold text-[#283746]">
                    {formatDT(viewingBooking.endTime)}
                  </span>
                </div>
              </div>
              <p className="mt-3 text-center text-[11px] text-[#687A8D]">
                Prototype Booking — Demonstration Only. Actual seat allocation is subject to library approval.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Session XP Toast */}
      <AnimatePresence>
        {sessionToast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full border-2 border-[#A9DDBD] bg-white px-5 py-2.5 font-heading text-xs font-extrabold text-[#216643] shadow-xl lg:bottom-6"
          >
            {sessionToast}
          </motion.div>
        )}
      </AnimatePresence>
    </CozyStudentShell>
  );
}
