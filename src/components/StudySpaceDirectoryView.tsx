import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  LayoutGrid,
  ListFilter,
  Printer,
  RotateCcw,
  Search,
  Table as TableIcon,
  Users,
  VolumeX,
} from 'lucide-react';
import type { AvailabilityStatus, ZoneType } from '../types/studySpace';
import { useStudySpace } from '../context/StudySpaceContext';
import { formatRelativeTime, formatTimeOnly, isStatusStale } from '../utils/formatters';
import { sortStudyAreas } from '../utils/recommendations';
import { AreaCard } from './AreaCard';
import { FacilityBadges, FacilityLegend } from './FacilityBadges';
import { StatusBadge } from './StatusBadge';
import { ZoneBadge } from './ZoneBadge';

interface StudySpaceDirectoryViewProps {
  title: string;
  subtitle: string;
  initialZoneFilter?: 'all' | ZoneType;
  lockPreferenceBanner?: boolean;
}

export const StudySpaceDirectoryView: React.FC<StudySpaceDirectoryViewProps> = ({
  title,
  subtitle,
  initialZoneFilter = 'all',
  lockPreferenceBanner = true,
}) => {
  const { db } = useStudySpace();
  const [zoneFilter, setZoneFilter] = useState<'all' | ZoneType>(initialZoneFilter);
  const [statusFilter, setStatusFilter] = useState<'all' | AvailabilityStatus>('all');
  const [floorFilter, setFloorFilter] = useState<string>('all');
  const [powerOnly, setPowerOnly] = useState(false);
  const [lightingOnly, setLightingOnly] = useState(false);
  const [groupSuitableOnly, setGroupSuitableOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recommended' | 'recent' | 'name'>('recommended');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [showFilters, setShowFilters] = useState(false);

  const floorOptions = useMemo(() => {
    const unique = Array.from(new Set(db.areas.map((a) => a.floorSection)));
    return unique.sort();
  }, [db.areas]);

  const filteredAreas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matches = db.areas.filter((area) => {
      if (zoneFilter !== 'all' && area.zoneType !== zoneFilter) return false;
      if (statusFilter !== 'all' && area.availabilityStatus !== statusFilter) return false;
      if (floorFilter !== 'all' && area.floorSection !== floorFilter) return false;
      if (powerOnly && !area.facilities.power) return false;
      if (lightingOnly && !area.facilities.lighting) return false;
      if (groupSuitableOnly && !area.facilities.groupSeating) return false;

      if (q) {
        const haystack = [
          area.name,
          area.floorSection,
          area.zoneType,
          area.description,
          area.deskInfo,
          area.powerInfo,
          area.lightingInfo,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return sortStudyAreas(matches, sortBy);
  }, [
    db.areas,
    zoneFilter,
    statusFilter,
    floorFilter,
    powerOnly,
    lightingOnly,
    groupSuitableOnly,
    searchQuery,
    sortBy,
  ]);

  const clearFilters = () => {
    setZoneFilter('all');
    setStatusFilter('all');
    setFloorFilter('all');
    setPowerOnly(false);
    setLightingOnly(false);
    setGroupSuitableOnly(false);
    setSearchQuery('');
    setSortBy('recommended');
  };

  const hasActiveFilters =
    zoneFilter !== 'all' ||
    statusFilter !== 'all' ||
    floorFilter !== 'all' ||
    powerOnly ||
    lightingOnly ||
    groupSuitableOnly ||
    searchQuery.trim().length > 0;

  return (
    <div className="space-y-5">
      {/* Header & Print Button */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E1E6EB] pb-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-[#17324D]">{title}</h1>
          <p className="mt-1 text-sm text-[#687586]">{subtitle}</p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded border border-[#E1E6EB] bg-white px-3 py-2 text-xs font-medium text-[#202B36] hover:bg-[#F7F8FA]"
          >
            <Printer className="h-3.5 w-3.5 text-[#416784]" aria-hidden="true" />
            <span>Print Directory Guide</span>
          </button>
        </div>
      </div>

      {/* Study Preference Switcher Bar (Change preference without restarting) */}
      {lockPreferenceBanner && (
        <div className="no-print rounded-md border border-[#E1E6EB] bg-white p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#687586]">
                Study Preference:
              </span>
              <div className="inline-flex flex-wrap gap-1.5" role="group" aria-label="Study preference">
                <button
                  type="button"
                  onClick={() => setZoneFilter('Quiet Zone')}
                  className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
                    zoneFilter === 'Quiet Zone'
                      ? 'border-[#17324D] bg-[#17324D] text-white'
                      : 'border-[#E1E6EB] bg-[#F7F8FA] text-[#202B36] hover:bg-white'
                  }`}
                >
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  Quiet Individual Study
                </button>
                <button
                  type="button"
                  onClick={() => setZoneFilter('Collaborative Zone')}
                  className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
                    zoneFilter === 'Collaborative Zone'
                      ? 'border-[#17324D] bg-[#17324D] text-white'
                      : 'border-[#E1E6EB] bg-[#F7F8FA] text-[#202B36] hover:bg-white'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  Group Discussion
                </button>
                <button
                  type="button"
                  onClick={() => setZoneFilter('all')}
                  className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
                    zoneFilter === 'all'
                      ? 'border-[#17324D] bg-[#17324D] text-white'
                      : 'border-[#E1E6EB] bg-[#F7F8FA] text-[#202B36] hover:bg-white'
                  }`}
                >
                  All Study Spaces
                </button>
              </div>
            </div>

            <span className="text-xs text-[#687586] tabular-nums">
              Showing <strong className="text-[#202B36]">{filteredAreas.length}</strong> of{' '}
              {db.areas.length} sample areas
            </span>
          </div>
        </div>
      )}

      {/* Search, Sort, View Toggle & Filter Controls */}
      <div className="no-print space-y-3 rounded-md border border-[#E1E6EB] bg-white p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#687586]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by area name, section, desk, power, or lighting..."
              className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] py-2 pr-3 pl-9 text-sm text-[#202B36] placeholder-[#687586] focus:border-[#17324D] focus:bg-white focus:outline-none"
              aria-label="Search study spaces"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFilters((s) => !s)}
              className={`inline-flex items-center gap-1.5 rounded border px-3 py-2 text-xs font-medium transition-colors ${
                showFilters || hasActiveFilters
                  ? 'border-[#17324D] bg-[#17324D]/5 text-[#17324D]'
                  : 'border-[#E1E6EB] bg-white text-[#202B36] hover:bg-[#F7F8FA]'
              }`}
            >
              <ListFilter className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Filters</span>
            </button>

            <div className="flex items-center gap-1.5">
              <label htmlFor="sort-spaces" className="text-xs text-[#687586]">
                Sort:
              </label>
              <select
                id="sort-spaces"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'recommended' | 'recent' | 'name')}
                className="rounded border border-[#E1E6EB] bg-white px-2.5 py-2 text-xs font-medium text-[#202B36] focus:border-[#17324D] focus:outline-none"
              >
                <option value="recommended">Recommended</option>
                <option value="recent">Recently checked</option>
                <option value="name">Area name (A–Z)</option>
              </select>
            </div>

            <div
              className="inline-flex rounded border border-[#E1E6EB] bg-[#F7F8FA] p-0.5"
              role="group"
              aria-label="Directory layout view"
            >
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-medium ${
                  viewMode === 'cards'
                    ? 'bg-white text-[#17324D] shadow-xs'
                    : 'text-[#687586] hover:text-[#202B36]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cards</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-medium ${
                  viewMode === 'table'
                    ? 'bg-white text-[#17324D] shadow-xs'
                    : 'text-[#687586] hover:text-[#202B36]'
                }`}
              >
                <TableIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Table</span>
              </button>
            </div>
          </div>
        </div>

        {/* Expanded Filter Panel */}
        {showFilters && (
          <div className="animate-slide-down grid grid-cols-1 gap-3 border-t border-[#E1E6EB] pt-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="filter-status"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#687586]"
              >
                Availability Status
              </label>
              <select
                id="filter-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | AvailabilityStatus)}
                className="w-full rounded border border-[#E1E6EB] bg-white px-2.5 py-1.5 text-xs text-[#202B36] focus:border-[#17324D] focus:outline-none"
              >
                <option value="all">All statuses</option>
                <option value="Available">Available</option>
                <option value="Moderate">Moderate</option>
                <option value="Busy">Busy</option>
                <option value="Not Checked">Not Checked</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-floor"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#687586]"
              >
                Floor / Section (Illustrative)
              </label>
              <select
                id="filter-floor"
                value={floorFilter}
                onChange={(e) => setFloorFilter(e.target.value)}
                className="w-full rounded border border-[#E1E6EB] bg-white px-2.5 py-1.5 text-xs text-[#202B36] focus:border-[#17324D] focus:outline-none"
              >
                <option value="all">All illustrative sections</option>
                {floorOptions.map((fl) => (
                  <option key={fl} value={fl}>
                    {fl}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#687586]">
                Suitability & Facilities
              </span>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#202B36]">
                  <input
                    type="checkbox"
                    checked={powerOnly}
                    onChange={(e) => setPowerOnly(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-[#E1E6EB] text-[#17324D]"
                  />
                  Power access
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#202B36]">
                  <input
                    type="checkbox"
                    checked={lightingOnly}
                    onChange={(e) => setLightingOnly(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-[#E1E6EB] text-[#17324D]"
                  />
                  Study lighting
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#202B36]">
                  <input
                    type="checkbox"
                    checked={groupSuitableOnly}
                    onChange={(e) => setGroupSuitableOnly(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-[#E1E6EB] text-[#17324D]"
                  />
                  Group seating suitable
                </label>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-[#416784] hover:text-[#17324D]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset filters
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {filteredAreas.length === 0 ? (
        <div className="rounded-md border border-[#E1E6EB] bg-white p-8 text-center">
          <p className="text-sm font-semibold text-[#202B36]">No study areas match your filters</p>
          <p className="mt-1 text-xs text-[#687586]">
            Try clearing one or more facility filters or switching to All Study Spaces.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded bg-[#17324D] px-4 py-2 text-xs font-medium text-white hover:bg-[#10253A]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset All Filters
          </button>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredAreas.map((area, index) => (
            <AreaCard
              key={area.id}
              area={area}
              staleThresholdMinutes={db.settings.staleThresholdMinutes}
              index={index}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-md border border-[#E1E6EB] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E1E6EB] bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#687586]">
                  <th className="px-4 py-3">Study Area & Section</th>
                  <th className="px-4 py-3">Zone Type</th>
                  <th className="px-4 py-3">Indicative Status</th>
                  <th className="px-4 py-3">Last Checked</th>
                  <th className="px-4 py-3">Facilities</th>
                  <th className="px-4 py-3">Expectations / Capacity</th>
                  <th className="no-print px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E6EB]">
                {filteredAreas.map((area) => {
                  const stale = isStatusStale(
                    area.availabilityStatus,
                    area.lastCheckedAt,
                    db.settings.staleThresholdMinutes
                  );
                  return (
                    <tr key={area.id} className="hover:bg-[#F7F8FA]/70">
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-semibold text-[#202B36]">{area.name}</div>
                        <div className="mt-0.5 text-xs text-[#687586]">{area.floorSection}</div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <ZoneBadge zoneType={area.zoneType} size="sm" />
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <StatusBadge status={area.availabilityStatus} isStale={stale} size="sm" />
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs text-[#687586] tabular-nums">
                        {area.lastCheckedAt ? (
                          <div>
                            <div className="font-medium text-[#202B36]">
                              {formatTimeOnly(area.lastCheckedAt)}
                            </div>
                            <div>{formatRelativeTime(area.lastCheckedAt)}</div>
                          </div>
                        ) : (
                          <span>Not available</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <FacilityBadges
                          facilities={area.facilities}
                          accessibilityVerified={area.accessibilityVerified}
                          compact
                        />
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs text-[#687586]">
                        {area.groupCapacity ? (
                          <div>
                            <span className="font-medium text-[#202B36]">Group:</span>{' '}
                            {area.groupCapacity}
                          </div>
                        ) : (
                          <div>{area.usageExpectations[0] || 'Individual silent study'}</div>
                        )}
                      </td>
                      <td className="no-print px-4 py-3.5 align-top text-right">
                        <Link
                          to={`/student/spaces/${area.id}`}
                          className="inline-flex items-center gap-1 rounded bg-[#17324D] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#10253A]"
                        >
                          Details
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Facility Legend & Disclaimer */}
      <FacilityLegend />

      <div className="rounded-md border border-[#E1E6EB] bg-[#F7F8FA] px-4 py-3 text-xs text-[#687586]">
        <strong className="text-[#202B36]">Indicative Availability Notice:</strong> Area statuses
        are updated manually and reflect the last recorded check. Study Space Finder does not
        guarantee seat availability or reserve individual desks. Please confirm seat suitability on
        arrival.
      </div>
    </div>
  );
};
