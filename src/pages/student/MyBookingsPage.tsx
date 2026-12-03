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
import { ArchitecturalStudentShell } from '../../components/architectural/ArchitecturalStudentShell';
import { useSeatFinder } from '../../context/SeatFinderContext';
import type { Booking, BookingStatus } from '../../types/seatFinder';

type TabKey = BookingStatus | 'all';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'all', label: 'All Reservations' },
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
  upcoming: 'border-[#C5A46D]/45 bg-[#C5A46D]/15 text-[#8B6B35]',
  active: 'border-[#30483B]/30 bg-[#DCE7DC] text-[#193B32]',
  completed: 'border-[#E5E0D5] bg-[#F7F5EF] text-[#30483B]',
  cancelled: 'border-[#C87972]/45 bg-[#C87972]/15 text-[#9F4F49]',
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
  const [notice, setNotice] = useState<string | null>(null);

  const filtered =
    activeTab === 'all'
      ? currentStudentBookings
      : currentStudentBookings.filter((b) => b.status === activeTab);

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const handleCheckIn = (bookingId: string) => {
    checkIn(bookingId);
    setNotice('Checked in successfully. +25 Focus Points recorded.');
    setTimeout(() => setNotice(null), 3200);
  };

  const handleEndSession = (bookingId: string) => {
    endSession(bookingId);
    setNotice('Focus session completed. Desk released and Focus Points updated.');
    setTimeout(() => setNotice(null), 3500);
  };

  const handleConfirmCancel = (bookingId: string) => {
    cancelBooking(bookingId, cancelReason.trim() || 'Cancelled by student');
    setCancellingId(null);
    setCancelReason('');
  };

  return (
    <ArchitecturalStudentShell>
      <div className="animate-page-enter space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E0D5] pb-5">
          <div>
            <span className="text-[11px] font-semibold tracking-widest text-[#C5A46D] uppercase">
              Reservation Ledger
            </span>
            <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#193B32] sm:text-4xl">
              My Bookings
            </h1>
          </div>
          <Link
            to="/student/seat-finder"
            className="tactile-btn inline-flex items-center gap-2 rounded-xl bg-[#193B32] px-4 py-2.5 text-xs font-semibold text-[#F7F5EF] hover:bg-[#30483B]"
          >
            <Armchair className="h-4 w-4 text-[#C5A46D]" />
            <span>Reserve a Seat</span>
          </Link>
        </div>

        {/* Status Tabs */}
        <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#E5E0D5] bg-white p-1.5">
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
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#193B32] text-[#F7F5EF]'
                    : 'text-[#777B75] hover:bg-[#F7F5EF] hover:text-[#193B32]'
                }`}
              >
                {tab.label}
                {count > 0 && (
                  <span
                    className={`ml-2 rounded-full px-2 py-0.5 text-[10px] tabular-nums ${
                      active ? 'bg-[#C5A46D] text-[#193B32]' : 'bg-[#F7F5EF] text-[#30483B]'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bookings Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            {sorted.length === 0 ? (
              <div className="ql-surface mx-auto max-w-lg p-10 text-center">
                <Armchair className="mx-auto h-8 w-8 text-[#C5A46D]" />
                <h2 className="mt-3 font-editorial text-2xl font-semibold text-[#193B32]">
                  No reservations in this view
                </h2>
                <p className="mt-1.5 text-xs text-[#777B75]">
                  Open the Interactive Floor Map to inspect open study seats and reserve a desk.
                </p>
                <Link
                  to="/student/seat-finder"
                  className="tactile-btn mt-5 inline-flex items-center gap-2 rounded-xl bg-[#193B32] px-5 py-2.5 text-xs font-semibold text-[#F7F5EF] hover:bg-[#30483B]"
                >
                  <span>Explore Library</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#C5A46D]" />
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
                      className="ql-surface interactive-lift flex flex-col justify-between p-5"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 border-b border-[#EFECE4] pb-3">
                          <div>
                            <h3 className="font-editorial text-2xl font-semibold text-[#193B32]">
                              Seat {seat?.seatNumber || bk.seatId.replace('seat-', '')}
                            </h3>
                            <p className="text-[11px] font-medium text-[#777B75] tabular-nums">
                              {bk.bookingRef}
                            </p>
                          </div>
                          <span
                            className={`rounded-full border px-3 py-1 text-[11px] font-semibold capitalize ${
                              BADGE_STYLE[bk.status]
                            }`}
                          >
                            {bk.status}
                          </span>
                        </div>

                        <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-xl border border-[#EFECE4] bg-[#F7F5EF] p-3 text-xs text-[#30483B]">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-[#C5A46D]" />
                            <span className="truncate">{floor?.name || 'Ground Floor'}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-[#193B32]" />
                            <span>{bk.sessionDurationMins} mins</span>
                          </div>
                          <div className="col-span-2 flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-[#C5A46D]" />
                            <span>
                              {zone?.name || 'Silent Reading'} · {formatDT(bk.startTime)} →{' '}
                              {formatDT(bk.endTime)}
                            </span>
                          </div>
                        </div>

                        {bk.status === 'active' && (
                          <div className="mt-3 flex items-center justify-between rounded-xl border border-[#DCE7DC] bg-[#EEF4EE] px-4 py-2.5">
                            <span className="text-xs font-semibold text-[#193B32]">
                              Active Study Countdown
                            </span>
                            <span className="font-editorial text-xl font-semibold text-[#193B32] tabular-nums">
                              {formatMs(rem)}
                            </span>
                          </div>
                        )}

                        {bk.cancelReason && (
                          <p className="mt-2.5 text-xs text-[#9F4F49] italic">
                            Note: {bk.cancelReason}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#EFECE4] pt-3">
                        <button
                          type="button"
                          onClick={() => setViewingBooking(bk)}
                          className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-[#E5E0D5] bg-white px-3 py-1.5 text-xs font-semibold text-[#193B32] hover:bg-[#F7F5EF]"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#C5A46D]" />
                          <span>Details</span>
                        </button>

                        {bk.status === 'upcoming' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleCheckIn(bk.id)}
                              className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-[#193B32] px-3.5 py-1.5 text-xs font-semibold text-[#F7F5EF] hover:bg-[#30483B]"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-[#C5A46D]" />
                              <span>Check In</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCancellingId(bk.id);
                                setCancelReason('');
                              }}
                              className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-[#C87972]/45 bg-[#C87972]/12 px-3 py-1.5 text-xs font-semibold text-[#9F4F49] hover:bg-[#C87972]/20"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>Cancel</span>
                            </button>
                          </>
                        )}

                        {bk.status === 'active' && (
                          <button
                            type="button"
                            onClick={() => handleEndSession(bk.id)}
                            className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-[#193B32] px-3.5 py-1.5 text-xs font-semibold text-[#F7F5EF] hover:bg-[#30483B]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#C5A46D]" />
                            <span>Complete Session</span>
                          </button>
                        )}
                      </div>

                      {cancellingId === bk.id && (
                        <div className="mt-3 space-y-2 rounded-xl border border-[#C5A46D]/60 bg-[#F7F5EF] p-3">
                          <p className="text-xs font-semibold text-[#193B32]">
                            Cancel reservation for Seat {seat?.seatNumber}?
                          </p>
                          <input
                            type="text"
                            placeholder="Optional cancellation note"
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            className="w-full rounded-lg border border-[#E5E0D5] bg-white px-3 py-1.5 text-xs text-[#193B32] focus:outline-none"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleConfirmCancel(bk.id)}
                              className="rounded-lg bg-[#C87972] px-3 py-1.5 text-xs font-semibold text-white"
                            >
                              Confirm Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => setCancellingId(null)}
                              className="rounded-lg border border-[#E5E0D5] bg-white px-3 py-1.5 text-xs font-semibold text-[#30483B]"
                            >
                              Keep Reservation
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

      {/* Details Modal */}
      <AnimatePresence>
        {viewingBooking && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#193B32]/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="ql-surface relative w-full max-w-md p-6"
            >
              <button
                type="button"
                onClick={() => setViewingBooking(null)}
                className="absolute top-4 right-4 rounded-lg p-1.5 text-[#777B75] hover:bg-[#F7F5EF] hover:text-[#193B32]"
                aria-label="Close details"
              >
                <X className="h-4 w-4" />
              </button>
              <h2 className="font-editorial text-2xl font-semibold text-[#193B32]">
                Reservation Record
              </h2>
              <p className="text-xs font-semibold text-[#C5A46D]">{viewingBooking.bookingRef}</p>
              <div className="mt-4 space-y-2.5 rounded-xl border border-[#EFECE4] bg-[#F7F5EF] p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#777B75]">Seat</span>
                  <span className="font-semibold text-[#193B32]">
                    {getSeat(viewingBooking.seatId)?.seatNumber || viewingBooking.seatId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#777B75]">Status</span>
                  <span className="font-semibold capitalize text-[#193B32]">
                    {viewingBooking.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#777B75]">Duration</span>
                  <span className="font-semibold text-[#193B32]">
                    {viewingBooking.sessionDurationMins} minutes
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#777B75]">Start</span>
                  <span className="font-semibold text-[#193B32]">
                    {formatDT(viewingBooking.startTime)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#777B75]">Expected End</span>
                  <span className="font-semibold text-[#193B32]">
                    {formatDT(viewingBooking.endTime)}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Notice */}
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-[#C5A46D]/60 bg-[#193B32] px-5 py-3 text-xs font-semibold text-[#F7F5EF] shadow-xl"
          >
            {notice}
          </motion.div>
        )}
      </AnimatePresence>
    </ArchitecturalStudentShell>
  );
}
