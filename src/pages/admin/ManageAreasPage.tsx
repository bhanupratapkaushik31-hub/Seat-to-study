import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckSquare,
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
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E1E6EB] pb-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-[#17324D]">
            Manage Study Areas
          </h1>
          <p className="mt-1 text-sm text-[#687586]">
            Add, edit, verify, or remove library study spaces, facilities, and zone classifications.
          </p>
        </div>

        <Link
          to="/admin/areas/new"
          className="inline-flex items-center gap-1.5 rounded bg-[#17324D] px-4 py-2 text-xs font-medium text-white hover:bg-[#10253A]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Study Area</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-md border border-[#E1E6EB] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#687586]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by area name, section, or map code..."
            className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] py-2 pr-3 pl-9 text-sm text-[#202B36] focus:border-[#17324D] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(['all', 'Quiet Zone', 'Collaborative Zone'] as const).map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZoneFilter(z)}
              className={`rounded border px-3 py-1.5 text-xs font-medium ${
                zoneFilter === z
                  ? 'border-[#17324D] bg-[#17324D] text-white'
                  : 'border-[#E1E6EB] bg-white text-[#687586] hover:text-[#202B36]'
              }`}
            >
              {z === 'all' ? 'All Zones' : z}
            </button>
          ))}
        </div>
      </div>

      {/* Areas Table */}
      <div className="overflow-hidden rounded-md border border-[#E1E6EB] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E1E6EB] bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#687586]">
                <th className="px-4 py-3">Area &amp; Section</th>
                <th className="px-4 py-3">Zone Type</th>
                <th className="px-4 py-3">Status &amp; Last Check</th>
                <th className="px-4 py-3">Facilities</th>
                <th className="px-4 py-3">Verification</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E1E6EB]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-[#687586]">
                    No study areas match your search criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((area) => {
                  const stale = isStatusStale(
                    area.availabilityStatus,
                    area.lastCheckedAt,
                    db.settings.staleThresholdMinutes
                  );
                  return (
                    <tr key={area.id} className="hover:bg-[#F7F8FA]/60">
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-semibold text-[#17324D]">
                          {area.name}{' '}
                          <span className="ml-1 rounded bg-[#F7F8FA] px-1.5 py-0.5 text-[10px] font-medium text-[#687586] tabular-nums">
                            {area.mapZoneCode}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[#687586]">{area.floorSection}</div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <ZoneBadge zoneType={area.zoneType} size="sm" />
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <StatusBadge status={area.availabilityStatus} isStale={stale} size="sm" />
                        <div className="mt-1 text-[11px] text-[#687586] tabular-nums">
                          {area.lastCheckedAt
                            ? `Checked ${formatTimeOnly(area.lastCheckedAt)}`
                            : 'Not available'}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <FacilityBadges
                          facilities={area.facilities}
                          accessibilityVerified={area.accessibilityVerified}
                          compact
                        />
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                            area.verificationStatus === 'Verified'
                              ? 'text-[#3E8064]'
                              : 'text-[#687586]'
                          }`}
                        >
                          {area.verificationStatus === 'Verified' ? (
                            <ShieldCheck className="h-3.5 w-3.5" />
                          ) : (
                            <ShieldAlert className="h-3.5 w-3.5" />
                          )}
                          {area.verificationStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 align-top text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/admin/availability?areaId=${area.id}`}
                            className="inline-flex items-center gap-1 rounded border border-[#E1E6EB] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#17324D] hover:bg-[#F7F8FA]"
                            title="Update availability status"
                          >
                            <CheckSquare className="h-3 w-3" />
                            <span>Status</span>
                          </Link>
                          <Link
                            to={`/admin/areas/${area.id}/edit`}
                            className="inline-flex items-center gap-1 rounded border border-[#E1E6EB] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#202B36] hover:bg-[#F7F8FA]"
                          >
                            <Edit3 className="h-3 w-3" />
                            <span>Edit</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(area)}
                            className="inline-flex items-center gap-1 rounded border border-[#E1E6EB] bg-white px-2 py-1.5 text-[11px] font-medium text-[#B95B5B] hover:bg-[#B95B5B]/10"
                            aria-label={`Delete ${area.name}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        isOpen={deleteTarget !== null}
        title="Delete Study Area"
        description={`Are you sure you want to remove "${deleteTarget?.name}" from the directory? This action will be recorded in the activity log.`}
        confirmLabel="Delete Area"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
