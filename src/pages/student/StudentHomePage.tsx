import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Armchair,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Compass,
  Flame,
  Layers,
  MapPin,
  Sparkles,
  Timer,
} from 'lucide-react';
import { ArchitecturalStudentShell } from '../../components/architectural/ArchitecturalStudentShell';
import { useSeatFinder } from '../../context/SeatFinderContext';

export const StudentHomePage: React.FC = () => {
  const {
    floors,
    zones,
    seats,
    currentStudentBookings,
    gamification,
    totalCount,
    availableCount,
    occupiedCount,
    reservedCount,
    findBestSeat,
    selectFloor,
    selectZone,
    selectSeat,
  } = useSeatFinder();
  const navigate = useNavigate();

  const occupancyPct =
    totalCount > 0 ? Math.round(((occupiedCount + reservedCount) / totalCount) * 100) : 0;

  const nextReservation =
    currentStudentBookings.find((b) => b.status === 'active') ||
    currentStudentBookings.find((b) => b.status === 'upcoming') ||
    null;

  const nextSeat = nextReservation ? seats.find((s) => s.id === nextReservation.seatId) : null;
  const nextZone = nextSeat ? zones.find((z) => z.id === nextSeat.zoneId) : null;
  const nextFloor = nextZone ? floors.find((f) => f.id === nextZone.floorId) : null;

  const recentActivities = [...currentStudentBookings]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  const handleFindAvailableSeat = () => {
    const best =
      findBestSeat({ quiet: true, power: true, window: true }) || findBestSeat({});
    if (best) {
      const z = zones.find((zn) => zn.id === best.zoneId);
      if (z) {
        selectFloor(z.floorId);
        selectZone(z.id);
      }
      selectSeat(best.id);
    }
    navigate('/student/seat-finder');
  };

  return (
    <ArchitecturalStudentShell>
      <div className="animate-page-enter space-y-6">
        {/* 1. Editorial Architectural Hero Card */}
        <section className="relative overflow-hidden rounded-2xl border border-[#E5E0D5] bg-[#193B32] shadow-md">
          <img
            src="/assets/luxury-library-hero.jpg"
            alt="Architectural university library interior with curved oak bookshelves"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#142F28]/94 via-[#193B32]/82 to-[#193B32]/25" />

          <div className="relative z-10 grid grid-cols-1 items-end gap-6 p-7 sm:p-10 lg:grid-cols-12 lg:py-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/45 bg-[#112A23]/80 px-3.5 py-1 text-[11px] font-medium tracking-wide text-[#F7F5EF] backdrop-blur-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-[#DCE7DC]" />
                <span>Welcome back, {gamification.studentName}</span>
              </div>

              <h1 className="font-editorial text-3xl leading-[1.12] font-semibold text-[#F7F5EF] sm:text-5xl">
                Find Your Space.
                <br />
                Focus on What Matters.
              </h1>

              <p className="max-w-lg text-sm leading-relaxed text-[#DCE7DC]/90 sm:text-[15px]">
                Discover and reserve the perfect study spot at the Lovely Professional University
                Central Library. Inspect floors, natural daylight nooks, and quiet zones live.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/student/explore"
                  className="tactile-btn inline-flex items-center gap-2 rounded-xl bg-[#C5A46D] px-5 py-3 text-xs font-semibold tracking-wide text-[#193B32] shadow-sm hover:bg-[#D2B47E]"
                >
                  <Compass className="h-4 w-4" />
                  <span>Explore Library</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>

                <button
                  type="button"
                  onClick={handleFindAvailableSeat}
                  className="tactile-btn inline-flex items-center gap-2 rounded-xl border border-[#F7F5EF]/30 bg-[#193B32]/75 px-5 py-3 text-xs font-semibold tracking-wide text-[#F7F5EF] backdrop-blur-xs hover:bg-[#30483B]"
                >
                  <MapPin className="h-4 w-4 text-[#C5A46D]" />
                  <span>Find My Seat</span>
                </button>
              </div>
            </div>

            <div className="flex justify-start lg:col-span-5 lg:justify-end">
              <div className="rounded-xl border border-[#C5A46D]/35 bg-[#142F28]/85 px-4 py-3 text-[#F7F5EF] backdrop-blur-sm">
                <p className="text-[10px] font-semibold tracking-widest text-[#C5A46D] uppercase">
                  Total Library Occupancy
                </p>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <span className="font-editorial text-3xl font-semibold tabular-nums">
                    {occupancyPct}%
                  </span>
                  <span className="text-xs text-[#DCE7DC]/80">
                    {availableCount} desks open right now
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Four Summary Metric Cards */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="ql-surface interactive-lift flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F7F5EF] text-[#193B32]">
              <Armchair className="h-5 w-5 text-[#C5A46D]" />
            </div>
            <div>
              <p className="font-editorial text-2xl font-semibold text-[#193B32] tabular-nums sm:text-3xl">
                {totalCount}
              </p>
              <p className="text-xs font-medium text-[#777B75]">Total Seats</p>
            </div>
          </div>

          <div className="ql-surface interactive-lift flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DCE7DC]/70 text-[#193B32]">
              <Armchair className="h-5 w-5 text-[#193B32]" />
            </div>
            <div>
              <p className="font-editorial text-2xl font-semibold text-[#193B32] tabular-nums sm:text-3xl">
                {availableCount}
              </p>
              <p className="text-xs font-medium text-[#777B75]">Available</p>
            </div>
          </div>

          <div className="ql-surface interactive-lift flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C87972]/15 text-[#C87972]">
              <Armchair className="h-5 w-5 text-[#C87972]" />
            </div>
            <div>
              <p className="font-editorial text-2xl font-semibold text-[#C87972] tabular-nums sm:text-3xl">
                {occupiedCount}
              </p>
              <p className="text-xs font-medium text-[#777B75]">Occupied</p>
            </div>
          </div>

          <div className="ql-surface interactive-lift flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C5A46D]/18 text-[#9E7C44]">
              <Armchair className="h-5 w-5 text-[#C5A46D]" />
            </div>
            <div>
              <p className="font-editorial text-2xl font-semibold text-[#9E7C44] tabular-nums sm:text-3xl">
                {reservedCount}
              </p>
              <p className="text-xs font-medium text-[#777B75]">Reserved</p>
            </div>
          </div>
        </section>

        {/* 3. Asymmetrical Editorial Workspace: Floor Availability + Reservation & Focus Standing */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 7 Columns: Available Seats Overview + Recent Activity */}
          <div className="space-y-6 lg:col-span-7">
            <section className="ql-surface p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE4] pb-3.5">
                <div>
                  <h2 className="font-editorial text-xl font-semibold text-[#193B32]">
                    Available Seats by Floor
                  </h2>
                  <p className="text-xs text-[#777B75]">
                    Select a floor level to inspect its interactive 3D &amp; schematic seat layout.
                  </p>
                </div>
                <Link
                  to="/student/seat-finder"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#193B32] hover:text-[#C5A46D]"
                >
                  <span>Open Map</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="space-y-4">
                {floors
                  .filter((f) => f.isActive)
                  .sort((a, b) => a.order - b.order)
                  .map((floor) => {
                    const floorZIds = zones.filter((z) => z.floorId === floor.id).map((z) => z.id);
                    const floorSeats = seats.filter((s) => floorZIds.includes(s.zoneId));
                    const avail = floorSeats.filter((s) => s.status === 'available').length;
                    const occ = floorSeats.filter((s) => s.status === 'occupied').length;
                    const res = floorSeats.filter((s) => s.status === 'reserved').length;
                    const pct =
                      floorSeats.length > 0 ? Math.round(((occ + res) / floorSeats.length) * 100) : 0;

                    return (
                      <div
                        key={floor.id}
                        className="ql-surface-ivory flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <Layers className="h-4 w-4 text-[#C5A46D]" />
                            <h3 className="font-heading text-sm font-semibold text-[#193B32]">
                              {floor.name}
                            </h3>
                            <span className="rounded-full bg-[#DCE7DC] px-2 py-0.5 text-[10px] font-semibold text-[#193B32]">
                              {avail} Open
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#777B75]">{floor.description}</p>
                          <div className="mt-2.5 flex items-center gap-3">
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E5E0D5]">
                              <div
                                className="h-full rounded-full bg-[#193B32] transition-all duration-500"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[11px] font-semibold text-[#30483B] tabular-nums">
                              {pct}% full
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            selectFloor(floor.id);
                            navigate('/student/seat-finder');
                          }}
                          className="tactile-btn shrink-0 rounded-xl border border-[#E5E0D5] bg-white px-4 py-2 text-xs font-semibold text-[#193B32] hover:border-[#193B32] hover:bg-[#193B32] hover:text-[#F7F5EF]"
                        >
                          Inspect Floor
                        </button>
                      </div>
                    );
                  })}
              </div>
            </section>

            {/* Recent Activity */}
            <section className="ql-surface p-6">
              <div className="mb-3 flex items-center justify-between border-b border-[#EFECE4] pb-3">
                <h2 className="font-editorial text-xl font-semibold text-[#193B32]">
                  Recent Activity
                </h2>
                <Link
                  to="/student/my-bookings"
                  className="text-xs font-semibold text-[#777B75] hover:text-[#193B32]"
                >
                  View History
                </Link>
              </div>

              {recentActivities.length === 0 ? (
                <p className="py-4 text-xs text-[#777B75]">
                  No reservations recorded yet. Reserve a seat on the interactive floor map to begin.
                </p>
              ) : (
                <div className="divide-y divide-[#EFECE4]">
                  {recentActivities.map((bk) => {
                    const seatObj = seats.find((s) => s.id === bk.seatId);
                    const zoneObj = seatObj ? zones.find((z) => z.id === seatObj.zoneId) : null;
                    return (
                      <div key={bk.id} className="flex items-center justify-between gap-3 py-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${
                              bk.status === 'active' || bk.status === 'completed'
                                ? 'bg-[#193B32]'
                                : bk.status === 'upcoming'
                                  ? 'bg-[#C5A46D]'
                                  : 'bg-[#C87972]'
                            }`}
                          />
                          <div>
                            <p className="text-xs font-semibold text-[#193B32]">
                              Seat {seatObj?.seatNumber || '—'} · {zoneObj?.name || 'Study Zone'}
                            </p>
                            <p className="text-[11px] text-[#777B75]">
                              {bk.bookingRef} · {bk.sessionDurationMins} min session
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full border border-[#E5E0D5] bg-[#F7F5EF] px-2.5 py-0.5 text-[10px] font-semibold capitalize text-[#30483B]">
                          {bk.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Right 5 Columns: Upcoming Reservation, Streak & Focus Points, Focus Mode CTA */}
          <div className="space-y-6 lg:col-span-5">
            {/* Upcoming Reservation Card */}
            <section className="ql-surface p-6">
              <div className="mb-3 flex items-center justify-between border-b border-[#EFECE4] pb-3">
                <h2 className="font-editorial text-xl font-semibold text-[#193B32]">
                  Upcoming Reservation
                </h2>
                <CalendarClock className="h-4 w-4 text-[#C5A46D]" />
              </div>

              {nextReservation ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between rounded-xl border border-[#DCE7DC] bg-[#EEF4EE] p-4">
                    <div>
                      <span className="text-[10px] font-semibold tracking-wider text-[#30483B] uppercase">
                        {nextReservation.status === 'active' ? 'Checked In · Active' : 'Reserved Desk'}
                      </span>
                      <p className="mt-0.5 font-editorial text-2xl font-semibold text-[#193B32]">
                        Seat {nextSeat?.seatNumber || '—'}
                      </p>
                      <p className="text-xs text-[#30483B]">
                        {nextFloor?.name} · {nextZone?.name}
                      </p>
                    </div>
                    <span className="rounded-xl bg-[#193B32] px-3 py-1.5 text-xs font-semibold text-[#F7F5EF]">
                      {nextReservation.sessionDurationMins}m
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#777B75]">
                    <span>Reference: {nextReservation.bookingRef}</span>
                    <span>
                      {new Date(nextReservation.startTime).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <Link
                    to="/student/my-bookings"
                    className="tactile-btn flex w-full items-center justify-center gap-2 rounded-xl bg-[#193B32] px-4 py-2.5 text-xs font-semibold text-[#F7F5EF] hover:bg-[#30483B]"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#C5A46D]" />
                    <span>Manage Reservation</span>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-xl bg-[#F7F5EF] p-4 text-xs leading-relaxed text-[#777B75]">
                    You have no upcoming seat reservation today. Browse available desks and reserve
                    a quiet corner in seconds.
                  </div>
                  <button
                    type="button"
                    onClick={handleFindAvailableSeat}
                    className="tactile-btn flex w-full items-center justify-center gap-2 rounded-xl bg-[#193B32] px-4 py-2.5 text-xs font-semibold text-[#F7F5EF] hover:bg-[#30483B]"
                  >
                    <MapPin className="h-4 w-4 text-[#C5A46D]" />
                    <span>Reserve a Study Desk</span>
                  </button>
                </div>
              )}
            </section>

            {/* Study Streak & Focus Points */}
            <section className="ql-surface p-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#EFECE4] bg-[#F7F5EF] p-4">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#777B75]">
                    <Flame className="h-4 w-4 text-[#C5A46D]" />
                    <span>Study Streak</span>
                  </div>
                  <p className="mt-2 font-editorial text-2xl font-semibold text-[#193B32] tabular-nums">
                    {gamification.studyStreakDays} Days
                  </p>
                </div>

                <div className="rounded-xl border border-[#EFECE4] bg-[#F7F5EF] p-4">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#777B75]">
                    <Sparkles className="h-4 w-4 text-[#C5A46D]" />
                    <span>Focus Points</span>
                  </div>
                  <p className="mt-2 font-editorial text-2xl font-semibold text-[#193B32] tabular-nums">
                    {gamification.focusPoints} pts
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#193B32]">
                    Lv. {gamification.levelNumber} · {gamification.levelTitle}
                  </span>
                  <span className="text-[#777B75] tabular-nums">
                    {gamification.levelProgressPoints} / {gamification.levelTargetPoints}
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#EAE5DA]">
                  <div
                    className="h-full rounded-full bg-[#C5A46D] transition-all duration-500"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          (gamification.levelProgressPoints /
                            Math.max(1, gamification.levelTargetPoints)) *
                            100
                        )
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </section>

            {/* Focus Mode Entry Card */}
            <section className="relative overflow-hidden rounded-2xl border border-[#193B32] bg-[#193B32] p-6 text-[#F7F5EF]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-semibold tracking-widest text-[#C5A46D] uppercase">
                    Distraction-Free Study
                  </span>
                  <h3 className="mt-1 font-editorial text-xl font-semibold">
                    Quiet Focus Timer
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#DCE7DC]/80">
                    Launch an uncluttered Pomodoro or custom focus session linked to your study analytics.
                  </p>
                </div>
                <Timer className="h-5 w-5 shrink-0 text-[#C5A46D]" />
              </div>
              <Link
                to="/student/focus"
                className="tactile-btn mt-4 inline-flex items-center gap-2 rounded-xl bg-[#F7F5EF] px-4 py-2 text-xs font-semibold text-[#193B32] hover:bg-white"
              >
                <span>Enter Focus Mode</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </section>
          </div>
        </div>
      </div>
    </ArchitecturalStudentShell>
  );
};
