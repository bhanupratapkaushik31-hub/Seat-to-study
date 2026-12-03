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
    return filteredAreas.find((a) => a.id === activeAreaId) || filteredAreas[0] || null;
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
    <div className="animate-page-enter space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E0D5] pb-5 sm:flex-row sm:items-end">
        <div>
          <span className="text-[11px] font-semibold tracking-widest text-[#C5A46D] uppercase">
            LPU Library Wayfinding &amp; Spatial Registry
          </span>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#193B32]">
            Library Directory
          </h1>
          <p className="mt-1 text-sm text-[#777B75]">
            Inspect floor sections, seating rules, power access, and wayfinding guidance across the campus library.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-[#E5E0D5] bg-white px-4 py-2 text-xs font-semibold text-[#193B32] hover:border-[#C5A46D]"
        >
          <Printer className="h-3.5 w-3.5 text-[#C5A46D]" aria-hidden="true" />
          <span>Print Pocket Map</span>
        </button>
      </div>

      {/* Prototype / Illustrative Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#C5A46D]/45 bg-[#C5A46D]/10 p-4 text-xs text-[#6B5021]">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A46D]" aria-hidden="true" />
        <div>
          <p className="font-semibold text-[#193B32]">
            Demonstration Directory — Synced with Library Admin Console
          </p>
          <p className="mt-0.5 leading-relaxed">
            Section codes, capacity figures, and status timestamps reflect local demonstration state updated through the Admin Portal.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="no-print ql-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="dir-section" className="mr-2 text-xs font-medium text-[#777B75]">
              Floor / Wing:
            </label>
            <select
              id="dir-section"
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="rounded-xl border border-[#E5E0D5] bg-[#F7F5EF] px-3 py-1.5 text-xs font-medium text-[#193B32] focus:border-[#193B32] focus:outline-none"
            >
              <option value="all">All Library Wings</option>
              {sections.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'Quiet Zone', 'Collaborative Zone'] as const).map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setZoneFilter(z)}
                className={`tactile-btn rounded-full border px-3 py-1.5 text-xs font-semibold ${
                  zoneFilter === z
                    ? 'border-[#193B32] bg-[#193B32] text-[#F7F5EF]'
                    : 'border-[#E5E0D5] bg-white text-[#777B75] hover:text-[#193B32]'
                }`}
              >
                {z === 'all' ? 'All Zones' : z === 'Quiet Zone' ? 'Quiet Zones' : 'Collaborative Zones'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#777B75]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border-2 border-[#193B32] bg-[#DCE7DC]" />
            Quiet Zone
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border-2 border-dashed border-[#C5A46D] bg-[#C5A46D]/15" />
            Collaborative Zone
          </span>
        </div>
      </div>

      {/* Interactive Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {groupedBySection.length === 0 ? (
            <div className="ql-surface p-8 text-center text-sm text-[#777B75]">
              No areas match the selected section and zone filter.
            </div>
          ) : (
            groupedBySection.map(([sectionName, sectionAreas]) => (
              <div key={sectionName} className="ql-surface p-5 print-break-inside-avoid">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE4] pb-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#C5A46D]" aria-hidden="true" />
                    <h2 className="font-editorial text-xl font-semibold text-[#193B32]">
                      {sectionName}
                    </h2>
                  </div>
                  <span className="text-xs text-[#777B75] tabular-nums">
                    {sectionAreas.length} {sectionAreas.length === 1 ? 'area' : 'areas'}
                  </span>
                </div>

                <div className="mt-4 rounded-xl border border-[#EFECE4] bg-[#F7F5EF] p-4">
                  <div className="mb-3 flex items-center justify-between text-[11px] text-[#777B75]">
                    <span className="inline-flex items-center gap-1 font-medium text-[#30483B]">
                      <Compass className="h-3.5 w-3.5 text-[#C5A46D]" />
                      Select a zone to inspect navigation details
                    </span>
                    <span>Central Entry →</span>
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
                          className={`interactive-lift flex flex-col justify-between rounded-xl bg-white p-4 text-left ${
                            isQuiet
                              ? 'border-2 border-[#193B32]/65'
                              : 'border-2 border-dashed border-[#C5A46D]'
                          } ${isSelected ? 'ring-3 ring-[#C5A46D]/35 shadow-sm' : ''}`}
                        >
                          <div className="w-full">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="rounded-lg bg-[#193B32] px-2 py-0.5 text-[11px] font-bold text-[#F7F5EF] tabular-nums">
                                  {area.mapZoneCode}
                                </span>
                                <h3 className="font-heading text-sm font-semibold text-[#193B32]">
                                  {area.name}
                                </h3>
                              </div>
                              {isQuiet ? (
                                <VolumeX className="h-4 w-4 shrink-0 text-[#193B32]" />
                              ) : (
                                <Users className="h-4 w-4 shrink-0 text-[#C5A46D]" />
                              )}
                            </div>

                            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                              <StatusBadge
                                status={area.availabilityStatus}
                                isStale={stale}
                                size="sm"
                              />
                              <span className="text-[11px] text-[#777B75] tabular-nums">
                                {area.lastCheckedAt
                                  ? `Checked ${formatTimeOnly(area.lastCheckedAt)}`
                                  : 'Not checked'}
                              </span>
                            </div>
                          </div>

                          <div className="mt-3 flex w-full items-center justify-between border-t border-[#EFECE4] pt-2.5">
                            <ZoneBadge zoneType={area.zoneType} size="sm" />
                            <span className="text-[11px] font-semibold text-[#193B32]">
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

        {/* Live Inspector */}
        <aside className="no-print lg:col-span-4">
          {activeArea ? (
            <div key={activeArea.id} className="ql-surface sticky top-20 p-5">
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-[#193B32] px-2.5 py-0.5 text-xs font-bold text-[#C5A46D] tabular-nums">
                  {activeArea.mapZoneCode}
                </span>
                <ZoneBadge zoneType={activeArea.zoneType} size="sm" />
              </div>

              <h2 className="mt-3 font-editorial text-2xl font-semibold text-[#193B32]">
                {activeArea.name}
              </h2>
              <p className="text-xs text-[#777B75]">{activeArea.floorSection}</p>

              <div className="mt-3 rounded-xl border border-[#EFECE4] bg-[#F7F5EF] p-3">
                <StatusBadge
                  status={activeArea.availabilityStatus}
                  isStale={isStatusStale(
                    activeArea.availabilityStatus,
                    activeArea.lastCheckedAt,
                    db.settings.staleThresholdMinutes
                  )}
                  size="sm"
                />
                <p className="mt-1.5 text-[11px] text-[#777B75] tabular-nums">
                  {activeArea.lastCheckedAt
                    ? `Checked ${formatTimeOnly(activeArea.lastCheckedAt)} (${formatRelativeTime(activeArea.lastCheckedAt)})`
                    : 'Last checked: Not available'}
                </p>
              </div>

              <div className="mt-4">
                <h3 className="text-[11px] font-semibold tracking-wider text-[#C5A46D] uppercase">
                  Wayfinding Guidance
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#30483B]">
                  {activeArea.locationGuidance}
                </p>
              </div>

              <div className="mt-4">
                <h3 className="mb-1.5 text-[11px] font-semibold tracking-wider text-[#C5A46D] uppercase">
                  Facilities
                </h3>
                <FacilityBadges
                  facilities={activeArea.facilities}
                  accessibilityVerified={activeArea.accessibilityVerified}
                  compact
                />
              </div>

              <div className="mt-5 flex flex-col gap-2 border-t border-[#EFECE4] pt-4">
                <Link
                  to={`/student/spaces/${activeArea.id}`}
                  className="tactile-btn inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#193B32] px-3 py-2.5 text-xs font-semibold text-[#F7F5EF] hover:bg-[#30483B]"
                >
                  <span>View Area Details</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#C5A46D]" />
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
                  className="tactile-btn inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E5E0D5] bg-white px-3 py-2 text-xs font-semibold text-[#193B32] hover:bg-[#F7F5EF]"
                >
                  {copiedId === activeArea.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#193B32]" />
                      <span className="text-[#193B32]">Directions Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#C5A46D]" />
                      <span>Copy Directions</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="ql-surface p-5 text-xs text-[#777B75]">
              Select a study zone on the left to inspect its details.
            </div>
          )}
        </aside>
      </div>

      {/* Directory Table */}
      <section className="ql-surface overflow-hidden">
        <div className="border-b border-[#EFECE4] px-5 py-3.5">
          <h2 className="font-editorial text-xl font-semibold text-[#193B32]">
            Structured Area Directory
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#EFECE4] bg-[#F7F5EF] text-[11px] font-semibold tracking-wider text-[#777B75] uppercase">
                <th className="px-4 py-2.5">Code</th>
                <th className="px-4 py-2.5">Area Name</th>
                <th className="px-4 py-2.5">Wing</th>
                <th className="px-4 py-2.5">Category</th>
                <th className="px-4 py-2.5">Wayfinding</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4]">
              {filteredAreas.map((area) => (
                <tr key={area.id} className="hover:bg-[#F7F5EF]/60">
                  <td className="px-4 py-3 font-semibold text-[#193B32] tabular-nums">
                    {area.mapZoneCode}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#193B32]">
                    <Link to={`/student/spaces/${area.id}`} className="hover:text-[#C5A46D]">
                      {area.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-[#777B75]">{area.floorSection}</td>
                  <td className="px-4 py-3">
                    <ZoneBadge zoneType={area.zoneType} size="sm" />
                  </td>
                  <td className="px-4 py-3 text-[#777B75]">{area.locationGuidance}</td>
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
