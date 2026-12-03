import { useState } from 'react';
import { Calendar, Clock, Search, XCircle } from 'lucide-react';
import { useSeatFinder } from '../../context/SeatFinderContext';

function formatDT(iso: string) {
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const STATUS_BADGE: Record<string, string> = {
  upcoming: 'border-[#C5A46D]/45 bg-[#C5A46D]/15 text-[#C5A46D]',
  active: 'border-[#39A879]/40 bg-[#39A879]/15 text-[#DCE7DC]',
  completed: 'border-white/15 bg-white/10 text-[#DCE7DC]/80',
  cancelled: 'border-[#C87972]/40 bg-[#C87972]/15 text-[#F0B4AE]',
};

export default function BookingManagementPage() {
  const { bookings, getSeat, getZone, adminCancelBooking } = useSeatFinder();
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  const filtered = bookings.filter((b) => {
    if (filterStatus !== 'all' && b.status !== filterStatus) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const seat = getSeat(b.seatId);
      return (
        b.bookingRef.toLowerCase().includes(q) ||
        b.studentName.toLowerCase().includes(q) ||
        (seat?.seatNumber.toLowerCase().includes(q) ?? false)
      );
    }
    return true;
  });

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const handleAdminCancel = (id: string) => {
    adminCancelBooking(id, cancelReason || 'Cancelled by library operations');
    setCancellingId(null);
    setCancelReason('');
  };

  return (
    <div className="animate-page-enter space-y-5">
      <div className="border-b border-white/10 pb-4">
        <span className="text-[10px] font-semibold tracking-widest text-[#C5A46D] uppercase">
          Reservation Operations
        </span>
        <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#F7F5EF]">
          Booking Management
        </h1>
      </div>

      <div className="ql-admin-panel flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap gap-1.5">
          {['all', 'upcoming', 'active', 'completed', 'cancelled'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilterStatus(s)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                filterStatus === s
                  ? 'bg-[#C5A46D] text-[#193B32]'
                  : 'bg-[#101D19] text-[#DCE7DC]/75 hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#DCE7DC]/55" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, seat, student..."
            className="w-full rounded-xl border border-white/12 bg-[#101D19] py-1.5 pr-3 pl-8 text-xs text-white focus:border-[#C5A46D] focus:outline-none"
          />
        </div>
      </div>

      <div className="ql-admin-panel overflow-hidden">
        {sorted.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#9EA7AC]">
            No reservation records match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-[#101D19]/70 text-[11px] font-semibold tracking-wider text-[#DCE7DC]/65 uppercase">
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Seat &amp; Zone</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Start</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {sorted.map((bk) => {
                  const seat = getSeat(bk.seatId);
                  const zone = seat ? getZone(seat.zoneId) : undefined;
                  return (
                    <tr key={bk.id} className="hover:bg-white/[0.03]">
                      <td className="px-4 py-3 font-semibold text-[#C5A46D]">
                        {bk.bookingRef}
                      </td>
                      <td className="px-4 py-3 font-medium text-white">{bk.studentName}</td>
                      <td className="px-4 py-3">
                        <span className="font-heading font-semibold text-white">
                          Seat {seat?.seatNumber || bk.seatId}
                        </span>
                        {zone && <span className="block text-[11px] text-[#9EA7AC]">{zone.name}</span>}
                      </td>
                      <td className="px-4 py-3 text-[#D3D8DC] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#39A879]" />
                          {bk.sessionDurationMins}m
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#9EA7AC] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#C6A66B]" />
                          {formatDT(bk.startTime)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded border px-2 py-0.5 font-heading text-[11px] font-bold capitalize ${
                            STATUS_BADGE[bk.status] || ''
                          }`}
                        >
                          {bk.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {(bk.status === 'upcoming' || bk.status === 'active') &&
                          (cancellingId === bk.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <input
                                value={cancelReason}
                                onChange={(e) => setCancelReason(e.target.value)}
                                placeholder="Reason"
                                className="w-28 rounded border border-white/15 bg-[#111416] px-2 py-1 text-xs text-white"
                              />
                              <button
                                type="button"
                                onClick={() => handleAdminCancel(bk.id)}
                                className="rounded bg-[#D86D6D] px-2.5 py-1 font-heading font-bold text-white"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setCancellingId(null)}
                                className="rounded border border-white/15 px-2 py-1 text-[#A6B0B5]"
                              >
                                Keep
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setCancellingId(bk.id);
                                setCancelReason('');
                              }}
                              className="inline-flex items-center gap-1 rounded border border-[#D86D6D]/40 bg-[#D86D6D]/10 px-2.5 py-1 font-heading font-semibold text-[#F0A0A0] hover:bg-[#D86D6D]/20"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>Cancel</span>
                            </button>
                          ))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
