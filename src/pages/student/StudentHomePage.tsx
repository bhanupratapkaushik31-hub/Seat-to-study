import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Armchair,
  Award,
  CheckCircle2,
  Compass,
  Flame,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { ArchitecturalStudentShell } from '../../components/architectural/ArchitecturalStudentShell';
import { ArchitecturalLibraryHeroVisual } from '../../components/architectural/ArchitecturalVisuals';
import { useSeatFinder } from '../../context/SeatFinderContext';

export const StudentHomePage: React.FC = () => {
  const {
    floors,
    zones,
    seats,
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

  const occupancyPct = totalCount > 0 ? Math.round(((occupiedCount + reservedCount) / totalCount) * 100) : 0;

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
        {/* 1. Architectural Hero Banner */}
        <section className="arch-surface overflow-hidden">
          <div className="grid grid-cols-1 items-center lg:grid-cols-12">
            <div className="space-y-5 p-7 sm:p-10 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C6A66B]/50 bg-[#FAF8F3] px-3 py-1 text-[11px] font-semibold tracking-wider text-[#927A55] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#39A879]" />
                <span>Lovely Professional University · Library Twin</span>
              </div>

              <h1 className="font-editorial text-3xl font-semibold leading-tight text-[#111416] sm:text-5xl">
                Find Your Space. Focus on What Matters.
              </h1>

              <p className="max-w-lg text-sm leading-relaxed text-[#414B50] sm:text-base">
                Discover available study spaces across your university library. Navigate floor
                wings, inspect quiet and collaborative desks in 3D, and reserve with precision.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/student/seat-finder"
                  className="tactile-btn inline-flex items-center gap-2 rounded-lg bg-[#111416] px-5 py-3 font-heading text-xs font-bold tracking-wider text-[#F5F2EA] uppercase shadow-sm hover:bg-[#202629]"
                >
                  <Compass className="h-4 w-4 text-[#C6A66B]" />
                  <span>EXPLORE LIBRARY</span>
                </Link>

                <button
                  type="button"
                  onClick={handleFindAvailableSeat}
                  className="tactile-btn inline-flex items-center gap-2 rounded-lg border border-[#C6A66B] bg-[#FAF8F3] px-5 py-3 font-heading text-xs font-bold tracking-wider text-[#111416] uppercase hover:bg-[#F5F2EA]"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#39A879]" />
                  <span>FIND AVAILABLE SEAT</span>
                </button>
              </div>
            </div>

            <div className="bg-[#111416] p-4 sm:p-6 lg:col-span-6">
              <div className="relative overflow-hidden rounded-xl border border-white/10">
                <ArchitecturalLibraryHeroVisual className="h-auto w-full" />
                <div className="absolute right-3 bottom-3 flex items-center gap-2 rounded-lg border border-white/15 bg-[#111416]/85 px-3 py-1.5 text-[11px] text-[#F5F2EA] backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-[#56C8D8]" />
                  <span className="font-heading font-semibold">
                    Live Twin Utilization: {occupancyPct}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Four Statistical Cards */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="arch-surface interactive-lift p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#5C666B]">
              <span>Total Library Seats</span>
              <Armchair className="h-4 w-4 text-[#414B50]" />
            </div>
            <p className="mt-2 font-heading text-3xl font-extrabold text-[#111416] tabular-nums">
              {totalCount}
            </p>
            <p className="mt-1 text-[11px] text-[#6A7479]">Configured across {floors.length} floors</p>
          </div>

          <div className="arch-surface interactive-lift p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#39A879]">
              <span>Available Seats</span>
              <span className="h-2.5 w-2.5 rounded-full bg-[#39A879]" />
            </div>
            <p className="mt-2 font-heading text-3xl font-extrabold text-[#39A879] tabular-nums">
              {availableCount}
            </p>
            <p className="mt-1 text-[11px] text-[#6A7479]">Ready for immediate reservation</p>
          </div>

          <div className="arch-surface interactive-lift p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#D86D6D]">
              <span>Occupied Seats</span>
              <span className="h-2.5 w-2.5 rounded-full bg-[#D86D6D]" />
            </div>
            <p className="mt-2 font-heading text-3xl font-extrabold text-[#D86D6D] tabular-nums">
              {occupiedCount}
            </p>
            <p className="mt-1 text-[11px] text-[#6A7479]">Currently active study sessions</p>
          </div>

          <div className="arch-surface interactive-lift p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#927A55]">
              <span>Active Reservations</span>
              <span className="h-2.5 w-2.5 rounded-full bg-[#C6A66B]" />
            </div>
            <p className="mt-2 font-heading text-3xl font-extrabold text-[#927A55] tabular-nums">
              {reservedCount}
            </p>
            <p className="mt-1 text-[11px] text-[#6A7479]">Upcoming scheduled check-ins</p>
          </div>
        </section>

        {/* 3. Live Library Occupancy + Explorer Telemetry */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Floor-by-Floor Architectural Occupancy */}
          <section className="arch-surface p-6 lg:col-span-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE6DC] pb-3.5">
              <div>
                <h2 className="font-heading text-base font-bold text-[#111416]">
                  Live Library Occupancy by Floor
                </h2>
                <p className="text-xs text-[#5C666B]">
                  Select any floor level to enter its 3D Digital Twin environment.
                </p>
              </div>
              <Link
                to="/student/seat-finder"
                className="inline-flex items-center gap-1 font-heading text-xs font-bold text-[#927A55] hover:text-[#111416]"
              >
                <span>Open 3D Twin</span>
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
                  const total = floorSeats.length || 1;
                  const availPct = Math.round((avail / total) * 100);

                  return (
                    <div
                      key={floor.id}
                      className="rounded-xl border border-[#EAE6DC] bg-[#FAF8F3] p-4 transition-colors hover:border-[#C6A66B]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <Layers className="h-4 w-4 text-[#927A55]" />
                          <div>
                            <h3 className="font-heading text-sm font-bold text-[#111416]">
                              {floor.name}
                            </h3>
                            <p className="text-[11px] text-[#5C666B]">{floor.description}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-heading text-xs font-bold text-[#39A879] tabular-nums">
                            {avail} / {floorSeats.length} open ({availPct}%)
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              selectFloor(floor.id);
                              navigate('/student/seat-finder');
                            }}
                            className="tactile-btn rounded-lg bg-[#111416] px-3 py-1.5 font-heading text-[11px] font-semibold text-[#F5F2EA] hover:bg-[#202629]"
                          >
                            Inspect Floor
                          </button>
                        </div>
                      </div>

                      {/* Segmented Utilization Bar */}
                      <div className="mt-3 flex h-2 w-full overflow-hidden rounded-full bg-[#E6E1D6]">
                        <div
                          className="bg-[#39A879]"
                          style={{ width: `${(avail / total) * 100}%` }}
                          title={`Available: ${avail}`}
                        />
                        <div
                          className="bg-[#C6A66B]"
                          style={{ width: `${(res / total) * 100}%` }}
                          title={`Reserved: ${res}`}
                        />
                        <div
                          className="bg-[#D86D6D]"
                          style={{ width: `${(occ / total) * 100}%` }}
                          title={`Occupied: ${occ}`}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </section>

          {/* Explorer Progress & Quests Summary */}
          <aside className="arch-surface flex flex-col justify-between p-6 lg:col-span-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#EAE6DC] pb-3.5">
                <h2 className="font-heading text-base font-bold text-[#111416]">
                  Focus Standing
                </h2>
                <Link
                  to="/student/achievements"
                  className="font-heading text-xs font-bold text-[#927A55] hover:underline"
                >
                  Milestones →
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#EAE6DC] bg-[#FAF8F3] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5C666B]">
                    <Award className="h-3.5 w-3.5 text-[#C6A66B]" />
                    <span>Points</span>
                  </div>
                  <p className="mt-1 font-heading text-xl font-extrabold text-[#111416] tabular-nums">
                    {gamification.focusPoints}
                  </p>
                </div>

                <div className="rounded-xl border border-[#EAE6DC] bg-[#FAF8F3] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5C666B]">
                    <Flame className="h-3.5 w-3.5 text-[#927A55]" />
                    <span>Streak</span>
                  </div>
                  <p className="mt-1 font-heading text-xl font-extrabold text-[#111416] tabular-nums">
                    {gamification.studyStreakDays} Days
                  </p>
                </div>
              </div>

              {/* Daily Objectives */}
              <div className="space-y-2 pt-1">
                <p className="font-heading text-[11px] font-bold tracking-wider text-[#5C666B] uppercase">
                  Active Objectives
                </p>
                {gamification.dailyQuests.map((q) => (
                  <div
                    key={q.id}
                    className="flex items-center justify-between rounded-lg border border-[#EAE6DC] bg-white px-3 py-2 text-xs"
                  >
                    <span className="flex items-center gap-2 font-medium text-[#202629]">
                      <ShieldCheck
                        className={`h-3.5 w-3.5 ${
                          q.completed ? 'text-[#39A879]' : 'text-[#A3AAB4]'
                        }`}
                      />
                      <span>{q.title}</span>
                    </span>
                    <span
                      className={`font-heading text-[11px] font-bold ${
                        q.completed ? 'text-[#39A879]' : 'text-[#927A55]'
                      }`}
                    >
                      {q.completed ? 'Verified' : `+${q.rewardPoints} pts`}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 border-t border-[#EAE6DC] pt-4 text-xs text-[#5C666B]">
              <Link
                to="/student/directory"
                className="font-heading font-bold text-[#111416] hover:text-[#927A55]"
              >
                View Printable Area Directory →
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </ArchitecturalStudentShell>
  );
};
