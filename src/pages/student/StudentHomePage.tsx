import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Clock,
  HelpCircle,
  Info,
  LayoutGrid,
  Map,
  MapPin,
  Sparkles,
  Users,
  VolumeX,
} from 'lucide-react';
import { useStudySpace } from '../../context/StudySpaceContext';
import { useSeatFinder } from '../../context/SeatFinderContext';
import { formatRelativeTime, formatTimeOnly, isStatusStale } from '../../utils/formatters';
import { StatusBadge } from '../../components/StatusBadge';
import { InteractiveMatchmaker } from '../../components/InteractiveMatchmaker';

export const StudentHomePage: React.FC = () => {
  const { db, setStudyPreference, pinnedAreaIds, togglePinArea } = useStudySpace();
  const {
    totalCount,
    availableCount,
    occupiedCount,
    reservedCount,
    setPreferenceFilter,
  } = useSeatFinder();
  const navigate = useNavigate();

  const quietAreas = db.areas.filter((a) => a.zoneType === 'Quiet Zone');
  const collabAreas = db.areas.filter((a) => a.zoneType === 'Collaborative Zone');
  const pinnedAreas = db.areas.filter((a) => pinnedAreaIds.includes(a.id));

  const latestChecked = [...db.areas]
    .filter((a) => a.lastCheckedAt !== null)
    .sort((a, b) => {
      const ta = a.lastCheckedAt ? new Date(a.lastCheckedAt).getTime() : 0;
      const tb = b.lastCheckedAt ? new Date(b.lastCheckedAt).getTime() : 0;
      return tb - ta;
    })[0];

  const handleSelectPreference = (type: 'Quiet Zone' | 'Collaborative Zone') => {
    setStudyPreference(type);
    navigate(type === 'Quiet Zone' ? '/student/quiet' : '/student/collaborative');
  };

  const handleSeatFilterNavigate = (filterKey: 'quiet' | 'power' | 'window' | 'group' | 'all') => {
    if (filterKey === 'quiet') setPreferenceFilter({ quiet: true });
    else if (filterKey === 'power') setPreferenceFilter({ power: true });
    else if (filterKey === 'window') setPreferenceFilter({ window: true });
    else if (filterKey === 'group') setPreferenceFilter({ group: true });
    else setPreferenceFilter({});
    navigate('/student/seat-finder');
  };

  return (
    <div className="space-y-6">
      {/* Smart Seat Finder Hero Card */}
      <section className="rounded-md border border-[#17324D]/25 bg-gradient-to-br from-[#17324D] to-[#254668] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded bg-white/10 px-2.5 py-1 text-xs font-semibold tracking-wide text-white/90 backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Smart Interactive Library Seat Finder
            </span>
            <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Welcome to your study space.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-200 sm:text-base">
              Explore available seats and find the environment that works best for you across all
              library floors.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col xl:flex-row">
            <button
              type="button"
              onClick={() => handleSeatFilterNavigate('all')}
              className="tactile-btn inline-flex items-center justify-center gap-2 rounded bg-white px-5 py-3 text-sm font-bold text-[#17324D] shadow-sm hover:bg-[#F7F8FA]"
            >
              <MapPin className="h-4 w-4 text-[#17324D]" />
              <span>Explore Available Seats</span>
            </button>
            <Link
              to="/student/my-bookings"
              className="tactile-btn inline-flex items-center justify-center gap-2 rounded border border-white/30 bg-white/10 px-4 py-3 text-sm font-semibold text-white hover:bg-white/20"
            >
              <span>My Bookings</span>
            </Link>
          </div>
        </div>

        {/* Dynamic Database Statistics */}
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/15 pt-5 sm:grid-cols-4">
          <div className="rounded border border-white/10 bg-white/5 p-3 text-center backdrop-blur-xs">
            <div className="font-heading text-2xl font-extrabold text-white sm:text-3xl">
              {totalCount}
            </div>
            <div className="mt-1 text-xs font-medium text-slate-300">Total Configured Seats</div>
          </div>
          <div className="rounded border border-emerald-400/30 bg-emerald-950/20 p-3 text-center backdrop-blur-xs">
            <div className="font-heading text-2xl font-extrabold text-emerald-300 sm:text-3xl">
              {availableCount}
            </div>
            <div className="mt-1 text-xs font-medium text-emerald-200">Available Now</div>
          </div>
          <div className="rounded border border-rose-400/30 bg-rose-950/20 p-3 text-center backdrop-blur-xs">
            <div className="font-heading text-2xl font-extrabold text-rose-300 sm:text-3xl">
              {occupiedCount}
            </div>
            <div className="mt-1 text-xs font-medium text-rose-200">Occupied</div>
          </div>
          <div className="rounded border border-amber-400/30 bg-amber-950/20 p-3 text-center backdrop-blur-xs">
            <div className="font-heading text-2xl font-extrabold text-amber-300 sm:text-3xl">
              {reservedCount}
            </div>
            <div className="mt-1 text-xs font-medium text-amber-200">Reserved</div>
          </div>
        </div>

        {/* Study Preferences Quick Filters */}
        <div className="mt-5 border-t border-white/15 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Study Preferences:
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {[
              { label: '🤫 Quiet Individual Study', key: 'quiet' as const },
              { label: '⚡ Laptop & Power Access', key: 'power' as const },
              { label: '🪟 Window Seating', key: 'window' as const },
              { label: '👥 Group Discussion', key: 'group' as const },
              { label: '📖 Reading & Reference', key: 'all' as const },
            ].map((pref) => (
              <button
                key={pref.label}
                type="button"
                onClick={() => handleSeatFilterNavigate(pref.key)}
                className="tactile-btn rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:border-white hover:bg-white hover:text-[#17324D]"
              >
                {pref.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Welcome Section */}
      <section className="rounded-md border border-[#E1E6EB] bg-white p-6 sm:p-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#416784]">
            LPU College Library · Study Space Finder
          </p>
          <h1 className="mt-2 font-heading text-2xl font-bold text-[#17324D] sm:text-3xl">
            Find the right space to study.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#687586] sm:text-base">
            Choose your study preference and discover suitable spaces in the LPU Library.
          </p>
        </div>

        {/* Two Interactive Selection Panels */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <button
            type="button"
            onClick={() => handleSelectPreference('Quiet Zone')}
            className="interactive-lift tactile-btn group flex flex-col justify-between rounded-md border border-[#E1E6EB] bg-[#F7F8FA] p-5 text-left hover:border-[#17324D] hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#17324D]/30"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded border border-[#17324D]/20 bg-white text-[#17324D] transition-colors group-hover:bg-[#17324D] group-hover:text-white">
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-medium text-[#687586] tabular-nums">
                  {quietAreas.length} sample quiet {quietAreas.length === 1 ? 'area' : 'areas'}
                </span>
              </div>
              <h2 className="mt-4 font-heading text-lg font-semibold text-[#17324D]">
                Quiet Individual Study
              </h2>
              <p className="mt-1.5 text-sm text-[#687586]">
                Find a quiet space for reading, revision and focused individual work.
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#E1E6EB] pt-3 text-xs font-semibold text-[#17324D]">
              <span>View quiet study spaces</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectPreference('Collaborative Zone')}
            className="interactive-lift tactile-btn group flex flex-col justify-between rounded-md border border-[#E1E6EB] bg-[#F7F8FA] p-5 text-left hover:border-[#17324D] hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#17324D]/30"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded border border-[#416784]/25 bg-white text-[#416784] transition-colors group-hover:bg-[#17324D] group-hover:text-white">
                  <Users className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-medium text-[#687586] tabular-nums">
                  {collabAreas.length} sample collaborative{' '}
                  {collabAreas.length === 1 ? 'area' : 'areas'}
                </span>
              </div>
              <h2 className="mt-4 font-heading text-lg font-semibold text-[#17324D]">
                Group Discussion
              </h2>
              <p className="mt-1.5 text-sm text-[#687586]">
                Find suitable spaces where collaborative discussion is permitted.
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#E1E6EB] pt-3 text-xs font-semibold text-[#17324D]">
              <span>View collaborative study spaces</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </div>
          </button>
        </div>

        {/* Secondary Action Links */}
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#E1E6EB] pt-5">
          <Link
            to="/student/spaces"
            className="tactile-btn inline-flex items-center gap-2 rounded bg-[#17324D] px-4 py-2 text-xs font-medium text-white hover:bg-[#10253A]"
          >
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Browse All Spaces</span>
          </Link>
          <Link
            to="/student/directory"
            className="tactile-btn inline-flex items-center gap-2 rounded border border-[#E1E6EB] bg-white px-4 py-2 text-xs font-medium text-[#202B36] hover:bg-[#F7F8FA]"
          >
            <Map className="h-3.5 w-3.5 text-[#416784]" aria-hidden="true" />
            <span>Library Directory Map</span>
          </Link>
          <Link
            to="/student/how-availability-works"
            className="tactile-btn inline-flex items-center gap-2 rounded border border-[#E1E6EB] bg-white px-4 py-2 text-xs font-medium text-[#202B36] hover:bg-[#F7F8FA]"
          >
            <HelpCircle className="h-3.5 w-3.5 text-[#416784]" aria-hidden="true" />
            <span>How Availability Works</span>
          </Link>
        </div>
      </section>

      {/* Pinned Spaces (shown when user pins any space) */}
      {pinnedAreas.length > 0 && (
        <section className="animate-slide-down rounded-md border border-[#17324D]/25 bg-white p-5">
          <div className="flex items-center justify-between border-b border-[#E1E6EB] pb-3">
            <div className="flex items-center gap-2">
              <Bookmark className="h-4 w-4 fill-[#17324D] text-[#17324D]" aria-hidden="true" />
              <h2 className="font-heading text-sm font-semibold text-[#17324D]">
                Your Pinned Study Spaces ({pinnedAreas.length})
              </h2>
            </div>
            <span className="text-xs text-[#687586]">Quick access saved locally</span>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pinnedAreas.map((area) => (
              <div
                key={area.id}
                className="interactive-lift flex items-center justify-between gap-3 rounded border border-[#E1E6EB] bg-[#F7F8FA] p-3"
              >
                <Link to={`/student/spaces/${area.id}`} className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-[#17324D] hover:underline">
                    {area.name}
                  </div>
                  <div className="mt-1">
                    <StatusBadge
                      status={area.availabilityStatus}
                      isStale={isStatusStale(
                        area.availabilityStatus,
                        area.lastCheckedAt,
                        db.settings.staleThresholdMinutes
                      )}
                      size="sm"
                    />
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => togglePinArea(area.id)}
                  className="rounded p-1.5 text-[#687586] hover:bg-white hover:text-[#B95B5B]"
                  title="Unpin space"
                  aria-label={`Unpin ${area.name}`}
                >
                  <Bookmark className="h-3.5 w-3.5 fill-[#17324D] text-[#17324D]" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Interactive Instant Matchmaker */}
      <InteractiveMatchmaker />

      {/* Current Indicative Snapshot + Disclaimer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-md border border-[#E1E6EB] bg-white p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E1E6EB] pb-3">
            <h2 className="font-heading text-base font-semibold text-[#202B36]">
              Illustrative Area Overview
            </h2>
            {latestChecked && (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#687586] tabular-nums">
                <Clock className="h-3.5 w-3.5 text-[#416784]" aria-hidden="true" />
                Most recent check: {formatTimeOnly(latestChecked.lastCheckedAt)} (
                {formatRelativeTime(latestChecked.lastCheckedAt)})
              </span>
            )}
          </div>

          <div className="divide-y divide-[#E1E6EB]">
            {db.areas.map((area, idx) => (
              <Link
                key={area.id}
                to={`/student/spaces/${area.id}`}
                style={{ '--stagger': idx } as React.CSSProperties}
                className="animate-card-enter flex flex-col justify-between gap-3 rounded px-2 py-3 transition-colors hover:bg-[#F7F8FA] sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <span className="text-sm font-semibold text-[#17324D]">{area.name}</span>
                  <p className="text-xs text-[#687586]">
                    {area.zoneType} · {area.floorSection}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <StatusBadge
                    status={area.availabilityStatus}
                    isStale={isStatusStale(
                      area.availabilityStatus,
                      area.lastCheckedAt,
                      db.settings.staleThresholdMinutes
                    )}
                    size="sm"
                  />
                  <span className="text-xs text-[#687586] tabular-nums">
                    {area.lastCheckedAt
                      ? `Checked ${formatTimeOnly(area.lastCheckedAt)}`
                      : 'Not available'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <aside className="flex flex-col justify-between rounded-md border border-[#E1E6EB] bg-white p-5">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-[#17324D]">
              <Info className="h-4 w-4 text-[#416784]" aria-hidden="true" />
              <span>Availability Disclaimer</span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#687586]">
              Availability is indicative and may change between manual staff checks. Every status
              displays the time it was last checked (or <em>Not available</em> if unchecked).
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-[#687586]">
              Study Space Finder does not track individual students, use live sensors, or reserve
              individual seats. Confirm local suitability upon arrival.
            </p>
          </div>

          <div className="mt-5 border-t border-[#E1E6EB] pt-3">
            <Link
              to="/student/feedback"
              className="text-xs font-medium text-[#416784] hover:text-[#17324D] hover:underline"
            >
              Spot an outdated status? Submit feedback →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
};
