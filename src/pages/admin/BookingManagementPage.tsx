import { useState } from 'react';
import { Calendar, Clock, Search, XCircle } from 'lucide-react';
import { useSeatFinder } from '../../context/SeatFinderContext';
import { CozyEmptyStateIllustration } from '../../components/cozy/CozyIllustrations';

function formatDT(iso: string) {
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const STATUS_BADGE: Record<string, string> = {
  upcoming: 'bg-[#E6F3FC] text-[#356B91] border-[#A9D8F2]',
  active: 'bg-[#E5F7EE] text-[#28734D] border-[#56B985]',
  completed: 'bg-[#F3EEFC] text-[#5C459C] border-[#D9CBF4]',
  cancelled: 'bg-[#FFF0F0] text-[#B44141] border-[#E87979]',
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
    adminCancelBooking(id, cancelReason || 'Cancelled by library staff');
    setCancellingId(null);
    setCancelReason('');
  };

  return (
    <div className="animate-page-enter space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-black text-[#283746]">Booking Management</h1>
        <p className="text-xs text-[#5C6F82]">
          Review active sessions, upcoming reservations, and booking logs across the library.
        </p>
      </div>

      {/* Filters & Search */}
      <div className="cozy-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap gap-1.5">
          {['all', 'upcoming', 'active', 'completed', 'cancelled'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilterStatus(s)}
              className={`rounded-xl px-3.5 py-1.5 font-heading text-xs font-extrabold capitalize transition-colors ${
                filterStatus === s
                  ? 'bg-[#356B91] text-white'
                  : 'bg-[#F4F9FD] text-[#5C6F82] hover:bg-[#E7F3FC]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#687A8D]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ref, seat, student..."
            className="w-full rounded-xl border border-[#DCE7F2] bg-[#FAFBFD] py-1.5 pr-3 pl-8 text-xs focus:border-[#356B91] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="cozy-card overflow-hidden">
        {sorted.length === 0 ? (
          <div className="p-10 text-center">
            <CozyEmptyStateIllustration className="mx-auto h-24 w-40" />
            <p className="mt-2 font-heading text-sm font-extrabold text-[#283746]">
              No bookings match this filter
            </p>
            <p className="text-xs text-[#5C6F82]">
              Student reservations created in Explore Library appear here in real time.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5EEF6] bg-[#FAFBFD] text-[11px] font-bold tracking-wider text-[#687A8D] uppercase">
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Explorer</th>
                  <th className="px-4 py-3">Seat &amp; Zone</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Start Time</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF4F9]">
                {sorted.map((bk) => {
                  const seat = getSeat(bk.seatId);
                  const zone = seat ? getZone(seat.zoneId) : undefined;
                  return (
                    <tr key={bk.id} className="hover:bg-[#F7FBFF]">
                      <td className="px-4 py-3 font-heading font-extrabold text-[#356B91]">
                        {bk.bookingRef}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#283746]">{bk.studentName}</td>
                      <td className="px-4 py-3">
                        <span className="font-heading font-extrabold text-[#283746]">
                          Seat {seat?.seatNumber || bk.seatId}
                        </span>
                        {zone && <span className="block text-[11px] text-[#5C6F82]">{zone.name}</span>}
                      </td>
                      <td className="px-4 py-3 text-[#4D6175] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#56B985]" />
                          {bk.sessionDurationMins}m
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#4D6175] tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#F0B95C]" />
                          {formatDT(bk.startTime)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-heading text-[11px] font-extrabold capitalize ${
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
                                className="w-28 rounded-lg border border-[#DCE7F2] px-2 py-1 text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => handleAdminCancel(bk.id)}
                                className="rounded-lg bg-[#E87979] px-2.5 py-1 font-heading font-bold text-white"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setCancellingId(null)}
                                className="rounded-lg border border-[#DCE7F2] px-2 py-1 text-[#5C6F82]"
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
                              className="inline-flex items-center gap-1 rounded-xl border border-[#F5D6D6] bg-[#FFF5F5] px-3 py-1 font-heading font-bold text-[#C25555] hover:bg-[#FFE8E8]"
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
