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
  const { bookings, getSeat, getZone } = useSeatFinder();
  const navigate = useNavigate();

  const booking = bookings.find((b) => b.id === bookingId);
  const seat = booking ? getSeat(booking.seatId) : undefined;
  const zone = seat ? getZone(seat.zoneId) : undefined;

  if (!booking || !seat) {
    return (
      <ArchitecturalStudentShell>
        <div className="arch-surface mx-auto max-w-md p-10 text-center">
          <h1 className="font-heading text-lg font-bold text-[#111416]">Booking Not Found</h1>
          <Link
            to="/student/seat-finder"
            className="mt-4 inline-block font-heading text-xs font-bold text-[#927A55] underline"
          >
            Return to Explore Library
          </Link>
        </div>
      </ArchitecturalStudentShell>
    );
  }

  return (
    <ArchitecturalStudentShell>
      <div className="animate-page-enter flex justify-center py-6">
        <div className="arch-surface w-full max-w-md p-7 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#ECF8F2] text-[#39A879]">
            <CheckCircle2 className="h-6 w-6" />
          </span>

          <h1 className="mt-3 font-editorial text-2xl font-semibold text-[#111416]">
            Reservation Confirmed
          </h1>
          <p className="mt-1 text-xs text-[#5C666B]">
            Your desk allocation has been recorded for demonstration.
          </p>

          <div className="mt-4 rounded-xl border border-[#C6A66B]/50 bg-[#FAF8F3] p-3.5">
            <p className="text-[10px] font-bold tracking-widest text-[#927A55] uppercase">
              Booking Reference
            </p>
            <p className="mt-1 font-heading text-xl font-extrabold tracking-widest text-[#111416]">
              {booking.bookingRef}
            </p>
          </div>

          <div className="mt-4 space-y-2 rounded-xl border border-[#EAE6DC] bg-white p-4 text-left text-xs">
            <div className="flex justify-between">
              <span className="text-[#5C666B]">Seat</span>
              <span className="font-bold text-[#111416]">
                {seat.seatNumber} {zone ? `(${zone.name})` : ''}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C666B]">Duration</span>
              <span className="font-bold text-[#111416]">{booking.sessionDurationMins} mins</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C666B]">Start</span>
              <span className="font-bold text-[#111416]">{formatDateTime(booking.startTime)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C666B]">Expected End</span>
              <span className="font-bold text-[#39A879]">{formatDateTime(booking.endTime)}</span>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => navigate('/student/my-bookings')}
              className="tactile-btn rounded-lg bg-[#111416] py-2.5 font-heading text-xs font-bold tracking-wider text-[#F5F2EA] uppercase"
            >
              Open My Bookings
            </button>
            <button
              type="button"
              onClick={() => navigate('/student/seat-finder')}
              className="tactile-btn rounded-lg border border-[#E2DDD2] bg-white py-2 font-heading text-xs font-semibold text-[#202629]"
            >
              Back to Explore Library
            </button>
          </div>
        </div>
      </div>
    </ArchitecturalStudentShell>
  );
}
