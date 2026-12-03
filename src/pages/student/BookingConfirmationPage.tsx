import { Link, useNavigate, useParams } from 'react-router-dom';
import { CozyStudentShell } from '../../components/cozy/CozyStudentShell';
import { BookingCelebrationIllustration } from '../../components/cozy/CozyIllustrations';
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
      <CozyStudentShell>
        <div className="cozy-card mx-auto max-w-md p-10 text-center">
          <h1 className="font-heading text-xl font-black text-[#283746]">Booking not found</h1>
          <Link
            to="/student/seat-finder"
            className="mt-4 inline-block font-heading text-sm font-bold text-[#356B91] underline"
          >
            ← Back to Explore Library
          </Link>
        </div>
      </CozyStudentShell>
    );
  }

  return (
    <CozyStudentShell>
      <div className="animate-page-enter flex justify-center py-6">
        <div className="cozy-card w-full max-w-md p-7 text-center">
          <BookingCelebrationIllustration className="mx-auto h-36 w-52" />

          <span className="inline-block rounded-full bg-[#A9DDBD]/50 px-3 py-1 font-heading text-xs font-extrabold text-[#216643]">
            Awesome! Your study spot is reserved.
          </span>
          <h1 className="mt-2 font-heading text-2xl font-black text-[#283746]">
            Your Study Spot is Ready!
          </h1>

          <div className="mt-4 rounded-2xl border-2 border-[#A9D8F2] bg-[#F2F9FE] p-3">
            <p className="text-[10px] font-bold tracking-wider text-[#356B91] uppercase">
              Booking Reference
            </p>
            <p className="font-heading text-2xl font-black tracking-widest text-[#283746]">
              {booking.bookingRef}
            </p>
          </div>

          <div className="mt-4 space-y-2 rounded-2xl border border-[#E5EEF6] bg-[#FAFBFD] p-4 text-left text-xs">
            <div className="flex justify-between">
              <span className="text-[#5C6F82]">Seat</span>
              <span className="font-heading font-extrabold text-[#283746]">
                {seat.seatNumber} {zone ? `(${zone.name})` : ''}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C6F82]">Duration</span>
              <span className="font-heading font-extrabold text-[#283746]">
                {booking.sessionDurationMins} minutes
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C6F82]">Start</span>
              <span className="font-heading font-extrabold text-[#283746]">
                {formatDateTime(booking.startTime)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C6F82]">End</span>
              <span className="font-heading font-extrabold text-[#356B91]">
                {formatDateTime(booking.endTime)}
              </span>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-[#FFE69A] bg-[#FFF5E6] p-3 text-[11px] text-[#6B4B10]">
            Prototype Booking — Demonstration Only. Actual seat allocation is subject to library approval.
          </div>

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/student/my-bookings')}
              className="tactile-btn rounded-2xl bg-[#356B91] py-3 font-heading text-sm font-extrabold text-white shadow-sm hover:bg-[#2A5778]"
            >
              View My Bookings
            </button>
            <button
              type="button"
              onClick={() => navigate('/student/seat-finder')}
              className="tactile-btn rounded-2xl border border-[#DCE7F2] bg-white py-2.5 font-heading text-xs font-bold text-[#283746]"
            >
              Back to Explore Library
            </button>
          </div>
        </div>
      </div>
    </CozyStudentShell>
  );
}
