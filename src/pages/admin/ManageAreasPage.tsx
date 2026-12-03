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
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { ArchitecturalCadDeskPreview } from '../../components/architectural/ArchitecturalVisuals';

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
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-[#C5A46D] uppercase">
            Spatial Directory
          </span>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#F7F5EF]">
            Manage Study Areas
          </h1>
        </div>

        <Link
          to="/admin/areas/new"
          className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-[#C5A46D] px-4 py-2 text-xs font-semibold text-[#193B32] hover:bg-[#D2B47E]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Study Area</span>
        </Link>
      </div>

      <div className="ql-admin-panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#DCE7DC]/55" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by area name, floor section, or code..."
            className="w-full rounded-xl border border-white/12 bg-[#101D19] py-2 pr-3 pl-9 text-xs text-white focus:border-[#C5A46D] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'Quiet Zone', 'Collaborative Zone'] as const).map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZoneFilter(z)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                zoneFilter === z
                  ? 'bg-[#C5A46D] text-[#193B32]'
                  : 'bg-[#101D19] text-[#DCE7DC]/75 hover:text-white'
              }`}
            >
              {z === 'all' ? 'All Zones' : z}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="ql-admin-panel p-10 text-center text-sm text-[#DCE7DC]/70">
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
              <article key={area.id} className="ql-admin-panel flex flex-col justify-between p-5">
                <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
                  <div className="h-28 overflow-hidden rounded-xl border border-white/10 sm:col-span-5">
                    <ArchitecturalCadDeskPreview
                      seatNumber={area.mapZoneCode}
                      hasPower={area.facilities.power}
                      hasWindow={area.zoneType === 'Quiet Zone'}
                      isQuiet={area.facilities.quietEnvironment}
                      isGroup={area.facilities.groupSeating}
                    />
                  </div>

                  <div className="space-y-2 sm:col-span-7">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h2 className="font-heading text-base font-bold text-white">{area.name}</h2>
                      <span className="rounded-full border border-white/15 bg-[#101D19] px-2.5 py-0.5 text-[10px] font-semibold text-[#C5A46D]">
                        {area.availabilityStatus}
                        {stale && ' · Stale'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded bg-white/10 px-2 py-0.5 font-semibold text-[#C6A66B]">
                        {area.zoneType}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#A6B0B5]">
                        {area.verificationStatus === 'Verified' ? (
                          <ShieldCheck className="h-3.5 w-3.5 text-[#39A879]" />
                        ) : (
                          <ShieldAlert className="h-3.5 w-3.5 text-[#C6A66B]" />
                        )}
                        {area.verificationStatus}
                      </span>
                    </div>

                    <p className="text-xs text-[#9EA7AC]">{area.floorSection}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#9EA7AC] tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-[#56C8D8]" />
                    {area.lastCheckedAt
                      ? `Updated ${formatTimeOnly(area.lastCheckedAt)}`
                      : 'Not checked'}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Link
                      to={`/admin/availability?areaId=${area.id}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/12 bg-[#101D19] px-3 py-1.5 text-xs font-semibold text-[#C5A46D]"
                    >
                      <CheckSquare className="h-3.5 w-3.5" />
                      <span>Status</span>
                    </Link>
                    <Link
                      to={`/admin/areas/${area.id}/edit`}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/12 bg-[#101D19] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(area)}
                      aria-label={`Delete ${area.name}`}
                      className="inline-flex items-center rounded-lg border border-[#D86D6D]/35 bg-[#D86D6D]/10 p-1.5 text-[#F0A0A0]"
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
        description={`Remove "${deleteTarget?.name}" from the directory? This action is logged.`}
        confirmLabel="Delete Area"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
