import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExactSidebar } from '../../components/Dashboard/ExactSidebar';
import { ExactHeader } from '../../components/Dashboard/ExactHeader';
import { useSeatFinder } from '../../context/SeatFinderContext';
import { Calendar, Clock, MapPin, CheckCircle2, ArrowRight } from 'lucide-react';
import type { BookingStatus } from '../../types/seatFinder';

type Tab = BookingStatus | 'all';
const TABS: { key: Tab; label: string }[] = [
  { key: 'all',       label: 'All Bookings' },
  { key: 'upcoming',  label: 'Upcoming' },
  { key: 'active',    label: 'Active Now' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

function formatDT(iso: string) {
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric', month: 'short',
    hour: '2-digit', minute: '2-digit',
  });
}

function formatMs(ms: number): string {
  if (ms <= 0) return '00:00:00';
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

export default function MyBookingsPage() {
  const { currentStudentBookings, getSeat, getZone, remainingMs, checkIn, endSession, cancelBooking } = useSeatFinder();
  const [activeTab, setActiveTab] = useState<Tab>('all');
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  const filtered = activeTab === 'all'
    ? currentStudentBookings
    : currentStudentBookings.filter(b => b.status === activeTab);

  const sorted = [...filtered].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleCancel = (bookingId: string) => {
    cancelBooking(bookingId, cancelReason || 'Cancelled by student');
    setCancellingId(null);
    setCancelReason('');
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#070D1E] text-slate-100 font-sans">
      <div className="hidden lg:block w-[320px] shrink-0 h-full">
        <ExactSidebar />
      </div>

      <div className="flex-1 h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col justify-between">
        <div className="max-w-[1200px] w-full mx-auto space-y-6">
          <ExactHeader />

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h2 className="font-heading font-extrabold text-2xl text-white">
                My Bookings &amp; Active Timers
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Manage your reservations, view live countdown clocks, or cancel upcoming seats.
              </p>
            </div>

            <Link
              to="/student/seat-finder"
              className="py-2 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg transition-all"
            >
              <span>+ Book Another Seat</span>
            </Link>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2 p-1 rounded-2xl bg-[#0A152E] border border-[#192C50] w-fit flex-wrap">
            {TABS.map((tab) => {
              const count = tab.key === 'all'
                ? currentStudentBookings.length
                : currentStudentBookings.filter((b) => b.status === tab.key).length;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-[0_0_12px_rgba(37,99,235,0.4)]'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {count > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] ${
                        isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Bookings List */}
          {sorted.length === 0 ? (
            <div className="text-center py-16 px-4 rounded-3xl border border-white/5 bg-[#09142A]/50 max-w-xl mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-blue-600/15 border border-blue-500/20 flex items-center justify-center text-blue-400 mx-auto mb-4 text-2xl">
                📋
              </div>
              <h3 className="text-base font-bold text-white mb-1">No bookings found</h3>
              <p className="text-xs text-slate-400 mb-5 leading-relaxed">
                {activeTab === 'all'
                  ? "You don't have any seat reservations yet. Explore the interactive library map to book your favorite spot."
                  : `You have no ${activeTab} reservations.`}
              </p>
              <Link
                to="/student/seat-finder"
                className="inline-flex items-center gap-2 py-2 px-5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all"
              >
                <span>Find an Available Seat</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3.5">
              {sorted.map((booking) => {
                const seat = getSeat(booking.seatId);
                const zone = seat ? getZone(seat.zoneId) : undefined;
                const remaining = booking.status === 'active' ? (remainingMs[booking.id] ?? 0) : 0;

                return (
                  <div
                    key={booking.id}
                    className="p-5 rounded-2xl border border-[#192C50] bg-[#0A152E] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:border-blue-500/30"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-heading font-extrabold text-lg text-white">
                          Seat {seat?.seatNumber || booking.seatId.replace('seat-', '')}
                        </span>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${
                            booking.status === 'active'
                              ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-400'
                              : booking.status === 'upcoming'
                              ? 'bg-blue-500/15 border border-blue-500/40 text-blue-400'
                              : booking.status === 'completed'
                              ? 'bg-slate-700/50 text-slate-300'
                              : 'bg-rose-500/15 border border-rose-500/40 text-rose-400'
                          }`}
                        >
                          ● {booking.status}
                        </span>

                        <span className="text-xs text-slate-400 font-mono">
                          {booking.bookingRef}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-slate-300 flex-wrap">
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-blue-400" />
                          <span>{zone?.name || 'Silent Reading Zone'}</span>
                        </span>

                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{booking.sessionDurationMins} Minutes</span>
                        </span>

                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-amber-400" />
                          <span>{formatDT(booking.startTime)} → {formatDT(booking.endTime)}</span>
                        </span>
                      </div>

                      {/* Active Countdown Timer */}
                      {booking.status === 'active' && (
                        <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 flex items-center gap-3 mt-2">
                          <Clock className="w-4 h-4 text-emerald-400 animate-spin" />
                          <div>
                            <span className="text-[11px] text-slate-400 block">Session Time Remaining:</span>
                            <span className="font-mono text-xl font-extrabold text-emerald-300 tracking-wider">
                              {formatMs(remaining)}
                            </span>
                          </div>
                        </div>
                      )}

                      {booking.cancelReason && (
                        <p className="text-xs text-slate-400 italic">
                          Cancellation note: {booking.cancelReason}
                        </p>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {booking.status === 'upcoming' && (
                        <>
                          <button
                            type="button"
                            onClick={() => checkIn(booking.id)}
                            className="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition-all"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Check In</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => { setCancellingId(booking.id); setCancelReason(''); }}
                            className="py-2 px-4 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 font-bold text-xs transition-colors"
                          >
                            Cancel
                          </button>
                        </>
                      )}

                      {booking.status === 'active' && (
                        <button
                          type="button"
                          onClick={() => endSession(booking.id)}
                          className="py-2 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md transition-all"
                        >
                          End Session Now
                        </button>
                      )}
                    </div>

                    {/* Cancellation Confirmation Popover */}
                    {cancellingId === booking.id && (
                      <div className="w-full mt-3 p-3.5 rounded-xl border border-rose-500/30 bg-rose-950/40 space-y-2">
                        <p className="text-xs font-bold text-rose-300">
                          Are you sure you want to cancel this reservation?
                        </p>
                        <input
                          type="text"
                          placeholder="Reason (optional)"
                          value={cancelReason}
                          onChange={(e) => setCancelReason(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleCancel(booking.id)}
                            className="py-1 px-3 rounded-lg bg-rose-600 text-white font-bold text-xs"
                          >
                            Confirm Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => setCancellingId(null)}
                            className="py-1 px-3 rounded-lg border border-white/20 text-slate-300 text-xs"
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
        </div>
      </div>
    </div>
  );
}
