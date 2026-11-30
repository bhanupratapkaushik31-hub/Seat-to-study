import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSeatFinder } from '../../context/SeatFinderContext';

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function BookingConfirmationPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const { bookings, getSeat, getZone } = useSeatFinder();
  const navigate = useNavigate();

  const booking = bookings.find(b => b.id === bookingId);
  const seat = booking ? getSeat(booking.seatId) : undefined;
  const zone = seat ? getZone(seat.zoneId) : undefined;

  if (!booking || !seat) {
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>❓</div>
        <div style={{ fontSize: 18, fontWeight: 600, color: '#202B36', fontFamily: 'Manrope, Inter, sans-serif' }}>Booking not found</div>
        <Link to="/student/seat-finder" style={{ color: '#17324D', fontSize: 14 }}>← Back to Seat Finder</Link>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100%',
      background: '#F7F8FA',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'center',
      padding: '40px 20px',
    }}>
      <div style={{
        background: '#fff',
        border: '1px solid #E1E6EB',
        borderRadius: 16,
        padding: '40px 36px',
        maxWidth: 480,
        width: '100%',
        textAlign: 'center',
        animation: 'scaleIn 0.4s cubic-bezier(0.34,1.56,0.64,1)',
        boxShadow: '0 4px 32px rgba(23,50,77,0.08)',
      }}>
        {/* Success icon */}
        <div style={{
          width: 72,
          height: 72,
          borderRadius: '50%',
          background: '#D1FAE5',
          border: '3px solid #3E8064',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 32,
          margin: '0 auto 20px',
          animation: 'scaleIn 0.5s 0.1s cubic-bezier(0.34,1.56,0.64,1) both',
        }}>✓</div>

        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#202B36', marginBottom: 6, fontFamily: 'Manrope, Inter, sans-serif' }}>
          Seat Reserved!
        </h1>
        <p style={{ fontSize: 14, color: '#687586', fontFamily: 'Inter, sans-serif', marginBottom: 28 }}>
          Your seat has been reserved for this study session.
        </p>

        {/* Booking reference */}
        <div style={{
          background: '#F7F8FA',
          border: '1.5px solid #17324D',
          borderRadius: 10,
          padding: '14px 20px',
          marginBottom: 24,
        }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#687586', fontFamily: 'Inter, sans-serif', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>
            Booking Reference
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#17324D', fontFamily: 'Inter, sans-serif', letterSpacing: '1px' }}>
            {booking.bookingRef}
          </div>
        </div>

        {/* Details */}
        <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
          <DetailRow label="Seat" value={`${seat.seatNumber}${zone ? ` — Zone ${zone.code} (${zone.name})` : ''}`} />
          <DetailRow label="Start time" value={formatDateTime(booking.startTime)} />
          <DetailRow label="End time" value={formatDateTime(booking.endTime)} />
          <DetailRow label="Duration" value={`${booking.sessionDurationMins} minutes`} />
          <DetailRow label="Name" value={booking.studentName} />
          <DetailRow label="Status" value="Upcoming — awaiting check-in" />
        </div>

        {/* Prototype notice */}
        <div style={{
          background: '#FEF9EC',
          border: '1px solid #C28B39',
          borderRadius: 8,
          padding: '10px 14px',
          fontSize: 12,
          color: '#78350F',
          marginBottom: 24,
          textAlign: 'center',
          fontFamily: 'Inter, sans-serif',
          lineHeight: 1.5,
        }}>
          Prototype Booking — Demonstration Only.<br />
          Actual seat allocation is subject to library approval.
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10, flexDirection: 'column' }}>
          <button
            onClick={() => navigate('/student/my-bookings')}
            style={{
              padding: '12px 0',
              background: '#17324D',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              fontWeight: 700,
              fontSize: 14,
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            View My Bookings
          </button>
          <button
            onClick={() => navigate('/student/seat-finder')}
            style={{
              padding: '12px 0',
              background: '#fff',
              color: '#17324D',
              border: '1.5px solid #E1E6EB',
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 14,
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            Back to Seat Finder
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontFamily: 'Inter, sans-serif', borderBottom: '1px solid #F0F2F5', paddingBottom: 8 }}>
      <span style={{ color: '#687586' }}>{label}</span>
      <span style={{ color: '#202B36', fontWeight: 600, textAlign: 'right', maxWidth: '60%' }}>{value}</span>
    </div>
  );
}
