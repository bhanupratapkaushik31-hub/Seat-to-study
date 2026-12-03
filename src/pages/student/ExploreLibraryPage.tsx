import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Laptop,
  MapPin,
  Users,
  VolumeX,
  Zap,
} from 'lucide-react';
import { ArchitecturalStudentShell } from '../../components/architectural/ArchitecturalStudentShell';
import { useSeatFinder } from '../../context/SeatFinderContext';
import type { Zone } from '../../types/seatFinder';

type ZoneCategoryFilter = 'all' | 'silent' | 'individual' | 'laptop' | 'group';

const ZONE_FILTERS: { id: ZoneCategoryFilter; label: string }[] = [
  { id: 'all', label: 'All Zones' },
  { id: 'silent', label: 'Silent Reading' },
  { id: 'individual', label: 'Individual Study' },
  { id: 'laptop', label: 'Laptop Zone' },
  { id: 'group', label: 'Group Discussion' },
];

function resolveZoneVisual(zone: Zone): {
  image: string;
  tag: string;
  category: ZoneCategoryFilter;
} {
  const lower = zone.name.toLowerCase();
  if (zone.allowsGroups || lower.includes('collab') || lower.includes('discussion')) {
    return {
      image: '/assets/luxury-collab-zone.jpg',
      tag: 'Collaborative',
      category: 'group',
    };
  }
  if (lower.includes('laptop') || lower.includes('charging')) {
    return {
      image: '/assets/luxury-focus-desk.jpg',
      tag: 'With Power Outlets',
      category: 'laptop',
    };
  }
  if (zone.isQuiet || lower.includes('silent') || lower.includes('reading')) {
    return {
      image: '/assets/luxury-library-hero.jpg',
      tag: 'Very Quiet',
      category: 'silent',
    };
  }
  return {
    image: '/assets/luxury-seat-nook.jpg',
    tag: 'Focused',
    category: 'individual',
  };
}

export const ExploreLibraryPage: React.FC = () => {
  const { floors, zones, seats, selectFloor, selectZone, selectSeat, markZoneExplored } =
    useSeatFinder();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<ZoneCategoryFilter>('all');

  const zoneCards = useMemo(() => {
    return zones
      .map((zone) => {
        const floor = floors.find((f) => f.id === zone.floorId);
        const zoneSeats = seats.filter((s) => s.zoneId === zone.id);
        const available = zoneSeats.filter((s) => s.status === 'available').length;
        const visual = resolveZoneVisual(zone);
        return {
          zone,
          floor,
          total: zoneSeats.length,
          available,
          ...visual,
        };
      })
      .filter((card) => (filter === 'all' ? true : card.category === filter));
  }, [zones, floors, seats, filter]);

  const handleExploreZone = (floorId: string, zoneId: string) => {
    selectFloor(floorId);
    selectZone(zoneId);
    markZoneExplored(zoneId);
    const firstAvail = seats.find((s) => s.zoneId === zoneId && s.status === 'available');
    const firstAny = seats.find((s) => s.zoneId === zoneId);
    selectSeat(firstAvail?.id ?? firstAny?.id ?? null);
    navigate('/student/seat-finder');
  };

  return (
    <ArchitecturalStudentShell>
      <div className="animate-page-enter space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#E5E0D5] pb-5 md:flex-row md:items-end">
          <div>
            <span className="text-[11px] font-semibold tracking-widest text-[#C5A46D] uppercase">
              Curated Study Environments
            </span>
            <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#193B32] sm:text-4xl">
              Explore Study Zones
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#777B75]">
              Choose a study environment calibrated to your focus—from daylight silent reading
              galleries to powered individual study desks and group discussion suites.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/student/seat-finder')}
            className="tactile-btn inline-flex items-center gap-2 rounded-xl bg-[#193B32] px-4 py-2.5 text-xs font-semibold text-[#F7F5EF] hover:bg-[#30483B]"
          >
            <MapPin className="h-4 w-4 text-[#C5A46D]" />
            <span>Open Full 3D Map</span>
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {ZONE_FILTERS.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`tactile-btn rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#193B32] bg-[#193B32] text-[#F7F5EF]'
                    : 'border-[#E5E0D5] bg-white text-[#30483B] hover:border-[#C5A46D]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Zone Cards Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {zoneCards.map(({ zone, floor, total, available, image, tag }, idx) => (
            <article
              key={zone.id}
              style={{ '--stagger': idx } as React.CSSProperties}
              className="ql-surface interactive-lift animate-card-enter flex flex-col overflow-hidden"
            >
              <div className="relative h-52 w-full overflow-hidden bg-[#193B32]">
                <img
                  src={image}
                  alt={zone.name}
                  className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#193B32]/75 via-transparent to-transparent" />
                <div className="absolute top-3 left-3 rounded-full border border-white/25 bg-[#193B32]/85 px-3 py-1 text-[11px] font-medium text-[#F7F5EF] backdrop-blur-xs">
                  {floor?.name || 'Library Floor'}
                </div>
                <div className="absolute right-3 bottom-3 rounded-full bg-[#F7F5EF] px-3 py-1 text-[11px] font-semibold text-[#193B32] shadow-xs">
                  {available} / {total} open
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-editorial text-xl font-semibold text-[#193B32]">
                      {zone.name}
                    </h2>
                    <span className="rounded-md bg-[#DCE7DC] px-2 py-0.5 text-[10px] font-semibold text-[#193B32]">
                      Zone {zone.code}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-[#777B75]">{zone.description}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#30483B]">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#DCE7DC] bg-[#EEF4EE] px-2.5 py-1 text-[#193B32]">
                      <CheckCircle2 className="h-3 w-3 text-[#193B32]" />
                      {tag}
                    </span>
                    {zone.isQuiet && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#E5E0D5] bg-[#F7F5EF] px-2.5 py-1">
                        <VolumeX className="h-3 w-3 text-[#C5A46D]" />
                        Silent
                      </span>
                    )}
                    {zone.allowsLaptops && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#E5E0D5] bg-[#F7F5EF] px-2.5 py-1">
                        <Laptop className="h-3 w-3 text-[#C5A46D]" />
                        Laptops
                      </span>
                    )}
                    {zone.allowsGroups && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#E5E0D5] bg-[#F7F5EF] px-2.5 py-1">
                        <Users className="h-3 w-3 text-[#C5A46D]" />
                        Groups
                      </span>
                    )}
                    {!zone.allowsGroups && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#E5E0D5] bg-[#F7F5EF] px-2.5 py-1">
                        <Zap className="h-3 w-3 text-[#C5A46D]" />
                        Power Ready
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleExploreZone(zone.floorId, zone.id)}
                  className="tactile-btn mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#193B32] px-4 py-2.5 text-xs font-semibold text-[#F7F5EF] hover:bg-[#30483B]"
                >
                  <span>Inspect Seats in Zone</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#C5A46D]" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </ArchitecturalStudentShell>
  );
};
