import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Compass,
  Copy,
  MapPin,
  Printer,
  Users,
  VolumeX,
} from 'lucide-react';
import { useStudySpace } from '../../context/StudySpaceContext';
import type { ZoneType } from '../../types/studySpace';
import { formatRelativeTime, formatTimeOnly, isStatusStale } from '../../utils/formatters';
import { StatusBadge } from '../../components/StatusBadge';
import { ZoneBadge } from '../../components/ZoneBadge';
import { FacilityBadges } from '../../components/FacilityBadges';

export const LibraryDirectoryPage: React.FC = () => {
  const { db } = useStudySpace();
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [zoneFilter, setZoneFilter] = useState<'all' | ZoneType>('all');
  const [activeAreaId, setActiveAreaId] = useState<string>(db.areas[0]?.id || '');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sections = useMemo(() => {
    return Array.from(new Set(db.areas.map((a) => a.floorSection))).sort();
  }, [db.areas]);

  const filteredAreas = useMemo(() => {
    return db.areas.filter((area) => {
      if (selectedSection !== 'all' && area.floorSection !== selectedSection) return false;
      if (zoneFilter !== 'all' && area.zoneType !== zoneFilter) return false;
      return true;
    });
  }, [db.areas, selectedSection, zoneFilter]);

  const activeArea = useMemo(() => {
    return (
      filteredAreas.find((a) => a.id === activeAreaId) ||
      filteredAreas[0] ||
      null
    );
  }, [filteredAreas, activeAreaId]);

  const groupedBySection = useMemo(() => {
    const map = new Map<string, typeof filteredAreas>();
    for (const area of filteredAreas) {
      const existing = map.get(area.floorSection) ?? [];
      existing.push(area);
      map.set(area.floorSection, existing);
    }
    return Array.from(map.entries());
  }, [filteredAreas]);

  const handleCopyDirections = async (areaName: string, guidance: string, id: string) => {
    try {
      await navigator.clipboard.writeText(`${areaName} — ${guidance}`);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E1E6EB] pb-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-[#17324D]">
            Library Space Directory &amp; Illustrative Map
          </h1>
          <p className="mt-1 text-sm text-[#687586]">
            Click any zone block on the interactive schematic to inspect wayfinding steps and
            facilities.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print tactile-btn inline-flex items-center gap-1.5 rounded border border-[#E1E6EB] bg-white px-3 py-2 text-xs font-medium text-[#202B36] hover:bg-[#F7F8FA]"
        >
          <Printer className="h-3.5 w-3.5 text-[#416784]" aria-hidden="true" />
          <span>Print Pocket Map Fallback</span>
        </button>
      </div>

      {/* Mandatory Illustrative Map Notice */}
      <div className="flex items-start gap-3 rounded-md border border-[#B98536]/40 bg-[#B98536]/10 p-4 text-xs text-[#6E4B15]">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B98536]" aria-hidden="true" />
        <div>
          <p className="font-semibold text-[#202B36]">
            Illustrative Prototype Map — Verify with Library Administration
          </p>
          <p className="mt-0.5 leading-relaxed">
            Section labels, zone codes, and spatial blocks below are illustrative representations
            that library administrators can update once verified.
          </p>
        </div>
      </div>

      {/* Section & Zone Selectors */}
      <div className="no-print flex flex-col gap-3 rounded-md border border-[#E1E6EB] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="dir-section" className="mr-2 text-xs font-medium text-[#687586]">
              Floor / Section:
            </label>
            <select
              id="dir-section"
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="rounded border border-[#E1E6EB] bg-[#F7F8FA] px-2.5 py-1.5 text-xs font-medium text-[#202B36] focus:border-[#17324D] focus:outline-none"
            >
              <option value="all">All Illustrative Sections</option>
              {sections.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            {(['all', 'Quiet Zone', 'Collaborative Zone'] as const).map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setZoneFilter(z)}
                className={`tactile-btn rounded border px-2.5 py-1.5 text-xs font-medium ${
                  zoneFilter === z
                    ? 'border-[#17324D] bg-[#17324D] text-white'
                    : 'border-[#E1E6EB] bg-white text-[#687586] hover:text-[#202B36]'
                }`}
              >
                {z === 'all' ? 'All Zones' : z === 'Quiet Zone' ? 'Quiet Zones' : 'Collaborative Zones'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#687586]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border-2 border-[#17324D] bg-[#17324D]/10" />
            Quiet Zone (solid)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border-2 border-dashed border-[#416784] bg-[#416784]/10" />
            Collaborative Zone (dashed)
          </span>
        </div>
      </div>

      {/* Interactive Split: Schematic + Live Zone Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {groupedBySection.length === 0 ? (
            <div className="rounded-md border border-[#E1E6EB] bg-white p-6 text-center text-sm text-[#687586]">
              No areas match the selected section and zone filter.
            </div>
          ) : (
            groupedBySection.map(([sectionName, sectionAreas]) => (
              <div
                key={sectionName}
                className="rounded-md border border-[#E1E6EB] bg-white p-5 print-break-inside-avoid"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E1E6EB] pb-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#17324D]" aria-hidden="true" />
                    <h2 className="font-heading text-base font-semibold text-[#17324D]">
                      {sectionName}
                    </h2>
                  </div>
                  <span className="text-xs text-[#687586] tabular-nums">
                    {sectionAreas.length} {sectionAreas.length === 1 ? 'area' : 'areas'} mapped
                  </span>
                </div>

                <div className="mt-4 rounded border border-[#E1E6EB] bg-[#F7F8FA] p-4">
                  <div className="mb-3 flex items-center justify-between text-[11px] text-[#687586]">
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Compass className="h-3.5 w-3.5 text-[#416784]" />
                      Click any zone block to inspect route
                    </span>
                    <span>Entry Reference →</span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {sectionAreas.map((area) => {
                      const isQuiet = area.zoneType === 'Quiet Zone';
                      const isSelected = activeArea?.id === area.id;
                      const stale = isStatusStale(
                        area.availabilityStatus,
                        area.lastCheckedAt,
                        db.settings.staleThresholdMinutes
                      );
                      return (
                        <button
                          key={area.id}
                          type="button"
                          onClick={() => setActiveAreaId(area.id)}
                          className={`interactive-lift flex flex-col justify-between rounded-md bg-white p-4 text-left ${
                            isQuiet
                              ? 'border-2 border-[#17324D]/75'
                              : 'border-2 border-dashed border-[#416784]'
                          } ${isSelected ? 'ring-3 ring-[#17324D]/25 shadow-sm' : ''}`}
                        >
                          <div className="w-full">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="rounded bg-[#17324D] px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                                  {area.mapZoneCode}
                                </span>
                                <h3 className="text-sm font-semibold text-[#202B36]">
                                  {area.name}
                                </h3>
                              </div>
                              {isQuiet ? (
                                <VolumeX
                                  className="h-4 w-4 shrink-0 text-[#17324D]"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Users
                                  className="h-4 w-4 shrink-0 text-[#416784]"
                                  aria-hidden="true"
                                />
                              )}
                            </div>

                            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                              <StatusBadge
                                status={area.availabilityStatus}
                                isStale={stale}
                                size="sm"
                              />
                              <span className="text-[11px] text-[#687586] tabular-nums">
                                {area.lastCheckedAt
                                  ? `Checked ${formatTimeOnly(area.lastCheckedAt)}`
                                  : 'Not available'}
                              </span>
                            </div>
                          </div>

                          <div className="mt-3 flex w-full items-center justify-between border-t border-[#E1E6EB] pt-2.5">
                            <ZoneBadge zoneType={area.zoneType} size="sm" />
                            <span className="text-[11px] font-semibold text-[#17324D]">
                              {isSelected ? 'Selected' : 'Inspect →'}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Live Zone Inspector Side Panel */}
        <aside className="no-print lg:col-span-4">
          {activeArea ? (
            <div
              key={activeArea.id}
              className="animate-slide-down sticky top-20 rounded-md border border-[#E1E6EB] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <span className="rounded bg-[#17324D] px-2 py-0.5 text-xs font-bold text-white tabular-nums">
                  {activeArea.mapZoneCode}
                </span>
                <ZoneBadge zoneType={activeArea.zoneType} size="sm" />
              </div>

              <h2 className="mt-3 font-heading text-lg font-semibold text-[#17324D]">
                {activeArea.name}
              </h2>
              <p className="text-xs text-[#687586]">{activeArea.floorSection}</p>

              <div className="mt-3 rounded border border-[#E1E6EB] bg-[#F7F8FA] p-3">
                <StatusBadge
                  status={activeArea.availabilityStatus}
                  isStale={isStatusStale(
                    activeArea.availabilityStatus,
                    activeArea.lastCheckedAt,
                    db.settings.staleThresholdMinutes
                  )}
                  size="sm"
                />
                <p className="mt-1.5 text-[11px] text-[#687586] tabular-nums">
                  {activeArea.lastCheckedAt
                    ? `Checked ${formatTimeOnly(activeArea.lastCheckedAt)} (${formatRelativeTime(activeArea.lastCheckedAt)})`
                    : 'Last checked: Not available'}
                </p>
              </div>

              <div className="mt-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#416784]">
                  Wayfinding Guidance
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#202B36]">
                  {activeArea.locationGuidance}
                </p>
              </div>

              <div className="mt-4">
                <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#416784]">
                  Facilities
                </h3>
                <FacilityBadges
                  facilities={activeArea.facilities}
                  accessibilityVerified={activeArea.accessibilityVerified}
                  compact
                />
              </div>

              <div className="mt-5 flex flex-col gap-2 border-t border-[#E1E6EB] pt-4">
                <Link
                  to={`/student/spaces/${activeArea.id}`}
                  className="tactile-btn inline-flex w-full items-center justify-center gap-1.5 rounded bg-[#17324D] px-3 py-2 text-xs font-medium text-white hover:bg-[#10253A]"
                >
                  <span>View Full Area Details</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyDirections(
                      activeArea.name,
                      activeArea.locationGuidance,
                      activeArea.id
                    )
                  }
                  className="tactile-btn inline-flex w-full items-center justify-center gap-1.5 rounded border border-[#E1E6EB] bg-white px-3 py-2 text-xs font-medium text-[#202B36] hover:bg-[#F7F8FA]"
                >
                  {copiedId === activeArea.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#3E8064]" />
                      <span className="text-[#3E8064]">Directions Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#416784]" />
                      <span>Copy Directions</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-md border border-[#E1E6EB] bg-white p-5 text-xs text-[#687586]">
              Select a study zone on the left to inspect its details.
            </div>
          )}
        </aside>
      </div>

      {/* Structured Directory Table */}
      <section className="overflow-hidden rounded-md border border-[#E1E6EB] bg-white">
        <div className="border-b border-[#E1E6EB] px-5 py-3.5">
          <h2 className="font-heading text-base font-semibold text-[#17324D]">
            Structured Area Directory
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E1E6EB] bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#687586]">
                <th className="px-4 py-2.5">Code</th>
                <th className="px-4 py-2.5">Area Name</th>
                <th className="px-4 py-2.5">Illustrative Section</th>
                <th className="px-4 py-2.5">Zone Category</th>
                <th className="px-4 py-2.5">Navigation Notes</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E1E6EB]">
              {filteredAreas.map((area) => (
                <tr key={area.id} className="hover:bg-[#F7F8FA]/60">
                  <td className="px-4 py-3 font-semibold text-[#17324D] tabular-nums">
                    {area.mapZoneCode}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#202B36]">
                    <Link to={`/student/spaces/${area.id}`} className="hover:underline">
                      {area.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-[#687586]">{area.floorSection}</td>
                  <td className="px-4 py-3">
                    <ZoneBadge zoneType={area.zoneType} size="sm" />
                  </td>
                  <td className="px-4 py-3 text-[#687586]">{area.locationGuidance}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={area.availabilityStatus} size="sm" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
