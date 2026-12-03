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
  upcoming: 'bg-[#FAF8F3] text-[#927A55] border-[#C6A66B]/60',
  active: 'bg-[#ECF8F2] text-[#28734D] border-[#39A879]/50',
  completed: 'bg-[#F0F2F4] text-[#202629] border-[#D0D5D8]',
  cancelled: 'bg-[#FDF1F1] text-[#B44141] border-[#D86D6D]/50',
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
      <div className="animate-page-enter space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E2DDD2] pb-4">
          <div>
            <span className="font-heading text-[11px] font-bold tracking-widest text-[#927A55] uppercase">
              Session Management
            </span>
            <h1 className="font-editorial text-3xl font-semibold text-[#111416]">
              My Bookings
            </h1>
          </div>
          <Link
            to="/student/seat-finder"
            className="tactile-btn inline-flex items-center gap-2 rounded-lg bg-[#111416] px-4 py-2.5 font-heading text-xs font-bold tracking-wider text-[#F5F2EA] uppercase hover:bg-[#202629]"
          >
            <Armchair className="h-4 w-4 text-[#C6A66B]" />
            <span>Reserve Desk</span>
          </Link>
        </div>

        {/* Status Tabs */}
        <div className="inline-flex flex-wrap gap-1 rounded-xl border border-[#E2DDD2] bg-white p-1">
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
                className={`rounded-lg px-3.5 py-1.5 font-heading text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#111416] text-[#F5F2EA]'
                    : 'text-[#414B50] hover:bg-[#F5F2EA]'
                }`}
              >
                {tab.label}
                {count > 0 && (
                  <span
                    className={`ml-1.5 rounded px-1.5 py-0.5 text-[10px] ${
                      active ? 'bg-[#C6A66B]/25 text-[#C6A66B]' : 'bg-[#F5F2EA] text-[#414B50]'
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
              <div className="arch-surface mx-auto max-w-lg p-10 text-center">
                <Armchair className="mx-auto h-8 w-8 text-[#927A55]" />
                <h2 className="mt-3 font-heading text-base font-bold text-[#111416]">
                  No reservations in this view
                </h2>
                <p className="mt-1 text-xs text-[#5C666B]">
                  Open the 3D Library Digital Twin to inspect available study desks and reserve a slot.
                </p>
                <Link
                  to="/student/seat-finder"
                  className="tactile-btn mt-4 inline-flex items-center gap-2 rounded-lg bg-[#111416] px-5 py-2.5 font-heading text-xs font-bold tracking-wider text-[#F5F2EA] uppercase"
                >
                  <span>Explore Library</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#C6A66B]" />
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
                      className="arch-surface interactive-lift flex flex-col justify-between p-5"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 border-b border-[#EAE6DC] pb-3">
                          <div>
                            <h3 className="font-heading text-lg font-bold text-[#111416]">
                              Seat {seat?.seatNumber || bk.seatId.replace('seat-', '')}
                            </h3>
                            <p className="text-[11px] font-medium text-[#5C666B] tabular-nums">
                              {bk.bookingRef}
                            </p>
                          </div>
                          <span
                            className={`rounded-md border px-2.5 py-0.5 font-heading text-[11px] font-bold capitalize ${
                              BADGE_STYLE[bk.status]
                            }`}
                          >
                            {bk.status}
                          </span>
                        </div>

                        <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-xl border border-[#EAE6DC] bg-[#FAF8F3] p-3 text-xs text-[#414B50]">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-[#927A55]" />
                            <span className="truncate">{floor?.name || 'Ground Floor'}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-[#39A879]" />
                            <span>{bk.sessionDurationMins} mins</span>
                          </div>
                          <div className="col-span-2 flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-[#927A55]" />
                            <span>
                              {zone?.name || 'Silent Reading'} · {formatDT(bk.startTime)} →{' '}
                              {formatDT(bk.endTime)}
                            </span>
                          </div>
                        </div>

                        {bk.status === 'active' && (
                          <div className="mt-3 flex items-center justify-between rounded-xl border border-[#39A879]/40 bg-[#ECF8F2] px-4 py-2.5">
                            <span className="font-heading text-xs font-bold text-[#28734D]">
                              Active Session Timer
                            </span>
                            <span className="font-heading text-lg font-extrabold text-[#111416] tabular-nums">
                              {formatMs(rem)}
                            </span>
                          </div>
                        )}

                        {bk.cancelReason && (
                          <p className="mt-2 text-xs text-[#8D5050] italic">
                            Note: {bk.cancelReason}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#EAE6DC] pt-3">
                        <button
                          type="button"
                          onClick={() => setViewingBooking(bk)}
                          className="tactile-btn inline-flex items-center gap-1.5 rounded-lg border border-[#E2DDD2] bg-white px-3 py-1.5 font-heading text-xs font-semibold text-[#202629] hover:bg-[#FAF8F3]"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#927A55]" />
                          <span>Details</span>
                        </button>

                        {bk.status === 'upcoming' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleCheckIn(bk.id)}
                              className="tactile-btn inline-flex items-center gap-1.5 rounded-lg bg-[#39A879] px-3.5 py-1.5 font-heading text-xs font-bold text-white hover:bg-[#319369]"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Check In</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCancellingId(bk.id);
                                setCancelReason('');
                              }}
                              className="tactile-btn inline-flex items-center gap-1.5 rounded-lg border border-[#D86D6D]/50 bg-[#FDF1F1] px-3 py-1.5 font-heading text-xs font-semibold text-[#B44141]"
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
                            className="tactile-btn inline-flex items-center gap-1.5 rounded-lg bg-[#111416] px-3.5 py-1.5 font-heading text-xs font-bold text-[#F5F2EA]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#39A879]" />
                            <span>End Session</span>
                          </button>
                        )}
                      </div>

                      {cancellingId === bk.id && (
                        <div className="mt-3 space-y-2 rounded-xl border border-[#C6A66B] bg-[#FAF8F3] p-3">
                          <p className="font-heading text-xs font-bold text-[#111416]">
                            Cancel reservation for Seat {seat?.seatNumber}?
                          </p>
                          <input
                            type="text"
                            placeholder="Optional reason"
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            className="w-full rounded-lg border border-[#E2DDD2] bg-white px-3 py-1.5 text-xs focus:outline-none"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleConfirmCancel(bk.id)}
                              className="rounded-lg bg-[#D86D6D] px-3 py-1.5 font-heading text-xs font-bold text-white"
                            >
                              Confirm Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => setCancellingId(null)}
                              className="rounded-lg border border-[#E2DDD2] bg-white px-3 py-1.5 font-heading text-xs font-semibold text-[#414B50]"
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111416]/55 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="arch-surface relative w-full max-w-md p-6"
            >
              <button
                type="button"
                onClick={() => setViewingBooking(null)}
                className="absolute top-4 right-4 rounded-lg p-1 text-[#5C666B] hover:bg-[#F5F2EA]"
                aria-label="Close details"
              >
                <X className="h-4 w-4" />
              </button>
              <h2 className="font-heading text-lg font-bold text-[#111416]">
                Reservation Record
              </h2>
              <p className="text-xs font-semibold text-[#927A55]">{viewingBooking.bookingRef}</p>
              <div className="mt-4 space-y-2.5 rounded-xl border border-[#EAE6DC] bg-[#FAF8F3] p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#5C666B]">Seat</span>
                  <span className="font-bold text-[#111416]">
                    {getSeat(viewingBooking.seatId)?.seatNumber || viewingBooking.seatId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C666B]">Status</span>
                  <span className="font-bold capitalize text-[#111416]">
                    {viewingBooking.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C666B]">Duration</span>
                  <span className="font-bold text-[#111416]">
                    {viewingBooking.sessionDurationMins} minutes
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C666B]">Start</span>
                  <span className="font-bold text-[#111416]">
                    {formatDT(viewingBooking.startTime)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C666B]">Expected End</span>
                  <span className="font-bold text-[#111416]">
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
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-[#39A879] bg-[#111416] px-4 py-2.5 font-heading text-xs font-semibold text-[#F5F2EA] shadow-xl"
          >
            {notice}
          </motion.div>
        )}
      </AnimatePresence>
    </ArchitecturalStudentShell>
  );
}
