import { useState } from 'react';
import { useSeatFinder } from '../../context/SeatFinderContext';

function formatDT(iso: string) {
  return new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

const STATUS_STYLES: Record<string, { bg: string; color: string }> = {
  upcoming:  { bg: '#EFF6FF', color: '#1D4ED8' },
  active:    { bg: '#D1FAE5', color: '#065F46' },
  completed: { bg: '#F3F4F6', color: '#374151' },
  cancelled: { bg: '#FEE2E2', color: '#991B1B' },
};

export default function BookingManagementPage() {
  const { bookings, getSeat, getZone, adminCancelBooking } = useSeatFinder();
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  const filtered = filterStatus === 'all' ? bookings : bookings.filter(b => b.status === filterStatus);
  const sorted = [...filtered].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleAdminCancel = (id: string) => {
    adminCancelBooking(id, cancelReason || 'Cancelled by admin');
    setCancellingId(null);
    setCancelReason('');
  };

  return (
    <div style={{ padding: 24, background: '#F7F8FA', minHeight: '100%' }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#202B36', margin: 0, fontFamily: 'Manrope, Inter, sans-serif' }}>
          Booking Management
        </h1>
        <p style={{ fontSize: 14, color: '#687586', margin: '4px 0 0', fontFamily: 'Inter, sans-serif' }}>
          {bookings.length} total bookings across all students.
        </p>
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: '#fff', border: '1px solid #E1E6EB', borderRadius: 10, padding: 4, width: 'fit-content', flexWrap: 'wrap' }}>
        {['all', 'upcoming', 'active', 'completed', 'cancelled'].map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            style={{
              padding: '7px 16px', borderRadius: 7, border: 'none',
              background: filterStatus === s ? '#17324D' : 'transparent',
              color: filterStatus === s ? '#fff' : '#687586',
              fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
              textTransform: 'capitalize',
            }}
          >{s}</button>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: '#fff', border: '1px solid #E1E6EB', borderRadius: 12, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'Inter, sans-serif' }}>
          <thead>
            <tr style={{ background: '#F7F8FA', borderBottom: '1px solid #E1E6EB' }}>
              {['Reference', 'Student', 'Seat', 'Duration', 'Start', 'Status', 'Actions'].map(h => (
                <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#687586', textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#858D98', fontSize: 14 }}>
                  No bookings match the filter.
                </td>
              </tr>
            ) : sorted.map((bk, i) => {
              const seat = getSeat(bk.seatId);
              const zone = seat ? getZone(seat.zoneId) : undefined;
              const ss = STATUS_STYLES[bk.status] ?? STATUS_STYLES.cancelled;
              return (
                <tr key={bk.id} style={{ borderBottom: i < sorted.length - 1 ? '1px solid #F0F2F5' : 'none' }}>
                  <td style={{ padding: '10px 14px', fontSize: 12, fontWeight: 700, color: '#17324D', whiteSpace: 'nowrap' }}>{bk.bookingRef}</td>
                  <td style={{ padding: '10px 14px', fontSize: 13, color: '#202B36' }}>{bk.studentName}</td>
                  <td style={{ padding: '10px 14px', fontSize: 13, color: '#202B36' }}>
                    {seat?.seatNumber ?? bk.seatId}
                    {zone && <span style={{ fontSize: 11, color: '#858D98', display: 'block' }}>Zone {zone.code}</span>}
                  </td>
                  <td style={{ padding: '10px 14px', fontSize: 13, color: '#687586', whiteSpace: 'nowrap' }}>{bk.sessionDurationMins} min</td>
                  <td style={{ padding: '10px 14px', fontSize: 12, color: '#687586', whiteSpace: 'nowrap' }}>{formatDT(bk.startTime)}</td>
                  <td style={{ padding: '10px 14px' }}>
                    <span style={{ padding: '3px 10px', borderRadius: 20, background: ss.bg, color: ss.color, fontSize: 11, fontWeight: 700, textTransform: 'capitalize' }}>
                      {bk.status}
                    </span>
                  </td>
                  <td style={{ padding: '10px 14px' }}>
                    {(bk.status === 'upcoming' || bk.status === 'active') && (
                      cancellingId === bk.id ? (
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                          <input
                            value={cancelReason}
                            onChange={e => setCancelReason(e.target.value)}
                            placeholder="Reason"
                            style={{ padding: '4px 8px', border: '1px solid #E1E6EB', borderRadius: 5, fontSize: 12, fontFamily: 'Inter, sans-serif', outline: 'none' }}
                          />
                          <button onClick={() => handleAdminCancel(bk.id)} style={{ padding: '4px 10px', background: '#B95B5B', color: '#fff', border: 'none', borderRadius: 5, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>Cancel</button>
                          <button onClick={() => setCancellingId(null)} style={{ padding: '4px 10px', background: '#fff', color: '#687586', border: '1px solid #E1E6EB', borderRadius: 5, fontSize: 12, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>Abort</button>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setCancellingId(bk.id); setCancelReason(''); }}
                          style={{ padding: '5px 12px', background: '#fff', color: '#B95B5B', border: '1px solid #B95B5B', borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}
                        >Cancel</button>
                      )
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
