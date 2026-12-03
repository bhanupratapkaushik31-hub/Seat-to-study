import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckSquare,
  Clock,
  Edit3,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useStudySpace } from '../../context/StudySpaceContext';
import type { StudyArea, ZoneType } from '../../types/studySpace';
import { formatTimeOnly, isStatusStale } from '../../utils/formatters';
import { StatusBadge } from '../../components/StatusBadge';
import { ZoneBadge } from '../../components/ZoneBadge';
import { FacilityBadges } from '../../components/FacilityBadges';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { CozyDeskCornerPreview } from '../../components/cozy/CozyIllustrations';

export const ManageAreasPage: React.FC = () => {
  const { db, deleteArea } = useStudySpace();
  const [search, setSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState<'all' | ZoneType>('all');
  const [deleteTarget, setDeleteTarget] = useState<StudyArea | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.areas.filter((area) => {
      if (zoneFilter !== 'all' && area.zoneType !== zoneFilter) return false;
      if (q) {
        return (
          area.name.toLowerCase().includes(q) ||
          area.floorSection.toLowerCase().includes(q) ||
          area.mapZoneCode.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [db.areas, search, zoneFilter]);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteArea(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="animate-page-enter space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-2xl font-black text-[#283746]">Manage Study Areas</h1>
          <p className="text-xs text-[#5C6F82]">
            Add, edit, or verify library study zones, facilities, and occupancy rules.
          </p>
        </div>

        <Link
          to="/admin/areas/new"
          className="tactile-btn inline-flex items-center gap-1.5 rounded-2xl bg-[#356B91] px-4 py-2.5 font-heading text-xs font-extrabold text-white shadow-sm hover:bg-[#2A5778]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Study Area</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="cozy-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#687A8D]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by area name, section, or map code..."
            className="w-full rounded-2xl border border-[#DCE7F2] bg-[#FAFBFD] py-2 pr-3 pl-10 text-xs font-medium text-[#283746] focus:border-[#356B91] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'Quiet Zone', 'Collaborative Zone'] as const).map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZoneFilter(z)}
              className={`rounded-xl px-3.5 py-1.5 font-heading text-xs font-extrabold transition-colors ${
                zoneFilter === z
                  ? 'bg-[#356B91] text-white'
                  : 'bg-[#F4F9FD] text-[#5C6F82] hover:bg-[#E7F3FC]'
              }`}
            >
              {z === 'all' ? 'All Zones' : z}
            </button>
          ))}
        </div>
      </div>

      {/* Illustrated Area Cards Grid */}
      {filtered.length === 0 ? (
        <div className="cozy-card p-10 text-center text-sm font-semibold text-[#5C6F82]">
          No study areas match your search criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((area) => {
            const stale = isStatusStale(
              area.availabilityStatus,
              area.lastCheckedAt,
              db.settings.staleThresholdMinutes
            );
            return (
              <article
                key={area.id}
                className="cozy-card interactive-lift flex flex-col justify-between p-5"
              >
                <div>
                  <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
                    <div className="overflow-hidden rounded-2xl border border-[#E6EEF6] bg-[#FFF5E6] sm:col-span-5">
                      <CozyDeskCornerPreview
                        seatNumber={area.mapZoneCode}
                        facilities={{
                          power: area.facilities.power,
                          window: area.zoneType === 'Quiet Zone',
                          quiet: area.facilities.quietEnvironment,
                          groupTable: area.facilities.groupSeating,
                        }}
                      />
                    </div>

                    <div className="space-y-2 sm:col-span-7">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h2 className="font-heading text-lg font-black text-[#283746]">
                          {area.name}
                        </h2>
                        <StatusBadge status={area.availabilityStatus} isStale={stale} size="sm" />
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <ZoneBadge zoneType={area.zoneType} size="sm" />
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5C6F82]">
                          {area.verificationStatus === 'Verified' ? (
                            <ShieldCheck className="h-3.5 w-3.5 text-[#56B985]" />
                          ) : (
                            <ShieldAlert className="h-3.5 w-3.5 text-[#F0B95C]" />
                          )}
                          {area.verificationStatus}
                        </span>
                      </div>

                      <p className="text-xs text-[#5C6F82]">{area.floorSection}</p>

                      <div className="pt-1">
                        <FacilityBadges
                          facilities={area.facilities}
                          accessibilityVerified={area.accessibilityVerified}
                          compact
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF4F9] pt-3">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#687A8D] tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-[#356B91]" />
                    {area.lastCheckedAt
                      ? `Updated ${formatTimeOnly(area.lastCheckedAt)}`
                      : 'Not checked'}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Link
                      to={`/admin/availability?areaId=${area.id}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#DCE7F2] bg-[#F4F9FD] px-3 py-1.5 font-heading text-xs font-extrabold text-[#356B91] hover:bg-[#E7F3FC]"
                    >
                      <CheckSquare className="h-3.5 w-3.5" />
                      <span>Status</span>
                    </Link>
                    <Link
                      to={`/admin/areas/${area.id}/edit`}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#DCE7F2] bg-white px-3 py-1.5 font-heading text-xs font-extrabold text-[#283746] hover:bg-[#FAFBFD]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(area)}
                      aria-label={`Delete ${area.name}`}
                      className="inline-flex items-center rounded-xl border border-[#F5D6D6] bg-[#FFF5F5] p-1.5 text-[#C25555] hover:bg-[#FFE8E8]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={deleteTarget !== null}
        title="Delete Study Area"
        description={`Remove "${deleteTarget?.name}" from the directory? This action is recorded in the Activity Log.`}
        confirmLabel="Delete Area"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
