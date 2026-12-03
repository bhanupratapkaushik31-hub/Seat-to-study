import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { ArchitecturalStudentShell } from '../../components/architectural/ArchitecturalStudentShell';
import { useSeatFinder } from '../../context/SeatFinderContext';

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function BookingConfirmationPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const { bookings, getSeat, getZone, getFloor } = useSeatFinder();
  const navigate = useNavigate();

  const booking = bookings.find((b) => b.id === bookingId);
  const seat = booking ? getSeat(booking.seatId) : undefined;
  const zone = seat ? getZone(seat.zoneId) : undefined;
  const floor = zone ? getFloor(zone.floorId) : undefined;

  if (!booking || !seat) {
    return (
      <ArchitecturalStudentShell>
        <div className="ql-surface mx-auto max-w-md p-10 text-center">
          <h1 className="font-editorial text-2xl font-semibold text-[#193B32]">
            Booking Not Found
          </h1>
          <Link
            to="/student/seat-finder"
            className="mt-4 inline-block text-xs font-semibold text-[#C5A46D] underline"
          >
            Return to Interactive Map
          </Link>
        </div>
      </ArchitecturalStudentShell>
    );
  }

  return (
    <ArchitecturalStudentShell>
      <div className="animate-page-enter flex justify-center py-6">
        <div className="ql-surface w-full max-w-md p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCE7DC] text-[#193B32]">
            <CheckCircle2 className="h-6 w-6" />
          </span>

          <h1 className="mt-4 font-editorial text-3xl font-semibold text-[#193B32]">
            Reservation Confirmed
          </h1>
          <p className="mt-1 text-xs text-[#777B75]">
            Your library desk has been reserved for this study window.
          </p>

          <div className="mt-5 rounded-xl border border-[#C5A46D]/50 bg-[#F7F5EF] p-4">
            <p className="text-[10px] font-semibold tracking-widest text-[#C5A46D] uppercase">
              Booking Reference
            </p>
            <p className="mt-1 font-editorial text-2xl font-semibold tracking-wider text-[#193B32] tabular-nums">
              {booking.bookingRef}
            </p>
          </div>

          <div className="mt-4 space-y-2.5 rounded-xl border border-[#EFECE4] bg-[#FBF9F4] p-4 text-left text-xs">
            <div className="flex justify-between">
              <span className="text-[#777B75]">Seat &amp; Zone</span>
              <span className="font-semibold text-[#193B32]">
                {seat.seatNumber} · {zone?.name || 'Study Zone'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#777B75]">Floor</span>
              <span className="font-semibold text-[#193B32]">{floor?.name || 'Ground Floor'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#777B75]">Duration</span>
              <span className="font-semibold text-[#193B32]">{booking.sessionDurationMins} mins</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#777B75]">Start</span>
              <span className="font-semibold text-[#193B32] tabular-nums">
                {formatDateTime(booking.startTime)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#777B75]">Expected End</span>
              <span className="font-semibold text-[#30483B] tabular-nums">
                {formatDateTime(booking.endTime)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/student/my-bookings')}
              className="tactile-btn rounded-xl bg-[#193B32] py-2.5 text-xs font-semibold text-[#F7F5EF] hover:bg-[#30483B]"
            >
              Open My Bookings
            </button>
            <button
              type="button"
              onClick={() => navigate('/student/seat-finder')}
              className="tactile-btn rounded-xl border border-[#E5E0D5] bg-white py-2.5 text-xs font-semibold text-[#193B32] hover:bg-[#F7F5EF]"
            >
              Back to Interactive Map
            </button>
          </div>
        </div>
      </div>
    </ArchitecturalStudentShell>
  );
}
