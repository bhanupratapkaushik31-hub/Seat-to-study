import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Armchair,
  ArrowRight,
  Clock,
  Layers,
  MapPin,
  Monitor,
  Plus,
} from 'lucide-react';
import { useStudySpace } from '../../context/StudySpaceContext';
import { useSeatFinder } from '../../context/SeatFinderContext';
import type { AvailabilityStatus, StudyArea } from '../../types/studySpace';
import { formatRelativeTime, formatTimeOnly, isStatusStale } from '../../utils/formatters';
import { LibraryDigitalTwin3D } from '../../components/digitalTwin/LibraryDigitalTwin3D';
import { ConfirmDialog } from '../../components/ConfirmDialog';

export const AdminDashboardPage: React.FC = () => {
  const { db, updateAreaStatus } = useStudySpace();
  const {
    floors,
    zones,
    seats,
    totalCount,
    availableCount,
    occupiedCount,
    reservedCount,
    selectedFloorId,
    selectedZoneId,
    selectFloor,
    selectZone,
    selectSeat,
  } = useSeatFinder();

  const [quickTarget, setQuickTarget] = useState<{
    area: StudyArea;
    nextStatus: AvailabilityStatus;
  } | null>(null);

  const occupancyPct =
    totalCount > 0 ? Math.round(((occupiedCount + reservedCount) / totalCount) * 100) : 0;

  const ringR = 54;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - occupancyPct / 100);

  const handleConfirmQuickUpdate = () => {
    if (!quickTarget) return;
    updateAreaStatus(quickTarget.area.id, quickTarget.nextStatus, 'Quick update from operations');
    setQuickTarget(null);
  };

  return (
    <div className="animate-page-enter space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-[#C5A46D] uppercase">
            Real-Time Monitoring &amp; Control
          </span>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#F7F5EF]">
            Library Operations Centre
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/floor-monitor"
            className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-[#C5A46D] px-4 py-2 text-xs font-semibold text-[#193B32] hover:bg-[#D2B47E]"
          >
            <Monitor className="h-3.5 w-3.5" />
            <span>Open Digital Twin</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/admin/areas/new"
            className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#1B2C26] px-4 py-2 text-xs font-semibold text-[#F7F5EF] hover:border-[#C5A46D]"
          >
            <Plus className="h-3.5 w-3.5 text-[#C5A46D]" />
            <span>Add Study Area</span>
          </Link>
        </div>
      </div>

      {/* 5 Top Metrics */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <div className="ql-admin-panel p-4">
          <p className="text-[11px] font-medium text-[#DCE7DC]/75">Total Areas</p>
          <p className="mt-1.5 font-editorial text-3xl font-semibold text-[#F7F5EF] tabular-nums">
            {db.areas.length}
          </p>
        </div>

        <div className="ql-admin-panel p-4">
          <p className="text-[11px] font-medium text-[#DCE7DC]/75">Total Seats</p>
          <p className="mt-1.5 font-editorial text-3xl font-semibold text-[#F7F5EF] tabular-nums">
            {totalCount}
          </p>
        </div>

        <div className="ql-admin-panel p-4">
          <p className="text-[11px] font-medium text-[#DCE7DC]">Available</p>
          <p className="mt-1.5 font-editorial text-3xl font-semibold text-[#39A879] tabular-nums">
            {availableCount}
          </p>
        </div>

        <div className="ql-admin-panel p-4">
          <p className="text-[11px] font-medium text-[#F0B4AE]">Occupied</p>
          <p className="mt-1.5 font-editorial text-3xl font-semibold text-[#C87972] tabular-nums">
            {occupiedCount}
          </p>
        </div>

        <div className="ql-admin-panel col-span-2 p-4 sm:col-span-1">
          <p className="text-[11px] font-medium text-[#C5A46D]">Reserved</p>
          <p className="mt-1.5 font-editorial text-3xl font-semibold text-[#C5A46D] tabular-nums">
            {reservedCount}
          </p>
        </div>
      </section>

      {/* Live Occupancy Ring + Seat Utilization by Floor */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="ql-admin-panel p-6 lg:col-span-5">
          <h2 className="font-editorial text-xl font-semibold text-[#F7F5EF]">
            Live Occupancy
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-6">
            <div className="relative flex h-36 w-36 items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 132 132">
                <circle
                  cx="66"
                  cy="66"
                  r={ringR}
                  fill="none"
                  stroke="rgba(220,231,220,0.12)"
                  strokeWidth="12"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={ringR}
                  fill="none"
                  stroke="#39A879"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={ringC}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-editorial text-3xl font-semibold text-[#F7F5EF] tabular-nums">
                  {occupancyPct}%
                </span>
                <span className="text-[10px] text-[#DCE7DC]/70">Occupancy</span>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[#DCE7DC]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#39A879]" />
                  Available
                </span>
                <span className="font-semibold text-[#F7F5EF] tabular-nums">{availableCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[#DCE7DC]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C87972]" />
                  Occupied
                </span>
                <span className="font-semibold text-[#F7F5EF] tabular-nums">{occupiedCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[#DCE7DC]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C5A46D]" />
                  Reserved
                </span>
                <span className="font-semibold text-[#F7F5EF] tabular-nums">{reservedCount}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="ql-admin-panel flex flex-col justify-between p-6 lg:col-span-7">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-semibold text-[#F7F5EF]">
                Seat Utilization (by Floor)
              </h2>
              <Link
                to="/admin/activity"
                className="text-xs font-semibold text-[#C5A46D] hover:underline"
              >
                Activity Log →
              </Link>
            </div>

            <div className="mt-5 space-y-4">
              {floors
                .filter((f) => f.isActive)
                .sort((a, b) => a.order - b.order)
                .map((fl) => {
                  const flZones = zones.filter((z) => z.floorId === fl.id).map((z) => z.id);
                  const flSeats = seats.filter((s) => flZones.includes(s.zoneId));
                  const used = flSeats.filter(
                    (s) => s.status === 'occupied' || s.status === 'reserved'
                  ).length;
                  const pct = flSeats.length ? Math.round((used / flSeats.length) * 100) : 0;

                  return (
                    <div key={fl.id} className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="font-semibold text-[#F7F5EF]">{fl.name}</span>
                        <span className="text-[#C5A46D] tabular-nums">
                          {used} / {flSeats.length} desks ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#39A879] to-[#DCE7DC]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-[#DCE7DC]/75">
            <span>Recent Log: {db.activityLog[0]?.summary || 'System initialized'}</span>
            <span>{formatRelativeTime(db.activityLog[0]?.timestamp || new Date().toISOString())}</span>
          </div>
        </section>
      </div>

      {/* Embedded Live Architectural Digital Twin */}
      <section className="ql-admin-panel p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#C5A46D]" />
            <h2 className="font-editorial text-xl font-semibold text-[#F7F5EF]">
              Library Digital Twin (Live Overview)
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {floors.map((fl) => (
              <button
                key={fl.id}
                type="button"
                onClick={() => selectFloor(fl.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  (selectedFloorId || 'fl-g') === fl.id
                    ? 'bg-[#C5A46D] text-[#193B32]'
                    : 'bg-[#101D19] text-[#DCE7DC]/80 hover:text-white'
                }`}
              >
                {fl.name}
              </button>
            ))}
          </div>
        </div>

        <LibraryDigitalTwin3D
          floors={floors}
          zones={zones}
          seats={seats}
          selectedFloorId={selectedFloorId || 'fl-g'}
          selectedZoneId={selectedZoneId || 'z-ga'}
          selectedSeatId={null}
          onSelectFloor={selectFloor}
          onSelectZone={selectZone}
          onSelectSeat={(seat) => selectSeat(seat.id)}
          heightClass="h-[340px]"
          compactMode
          surfaceVariant="dark"
        />
      </section>

      {/* Registered Study Areas Quick Controls */}
      <section className="ql-admin-panel overflow-hidden p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#C5A46D]" />
            <h2 className="font-editorial text-xl font-semibold text-[#F7F5EF]">
              Study Areas — Manual Availability Controls
            </h2>
          </div>
          <Link
            to="/admin/availability"
            className="text-xs font-semibold text-[#C5A46D] hover:underline"
          >
            Detailed Availability Console →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[11px] font-semibold tracking-wider text-[#DCE7DC]/65 uppercase">
                <th className="py-2.5 pr-4">Study Area</th>
                <th className="py-2.5 pr-4">Category</th>
                <th className="py-2.5 pr-4">Current Status</th>
                <th className="py-2.5 pr-4">Last Checked</th>
                <th className="py-2.5 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {db.areas.map((area) => {
                const stale = isStatusStale(
                  area.availabilityStatus,
                  area.lastCheckedAt,
                  db.settings.staleThresholdMinutes
                );
                return (
                  <tr key={area.id} className="hover:bg-white/[0.03]">
                    <td className="py-3 pr-4 font-semibold text-[#F7F5EF]">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#C5A46D]" />
                        {area.name}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-[#DCE7DC]/75">{area.zoneType}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          area.availabilityStatus === 'Available'
                            ? 'bg-[#39A879]/20 text-[#DCE7DC]'
                            : area.availabilityStatus === 'Moderate'
                              ? 'bg-[#C5A46D]/20 text-[#C5A46D]'
                              : area.availabilityStatus === 'Busy'
                                ? 'bg-[#C87972]/20 text-[#F0B4AE]'
                                : 'bg-white/10 text-[#DCE7DC]/70'
                        }`}
                      >
                        <Armchair className="h-3 w-3" />
                        {area.availabilityStatus}
                        {stale && ' · Stale'}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-[#DCE7DC]/70 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {area.lastCheckedAt ? formatTimeOnly(area.lastCheckedAt) : 'Not checked'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1">
                        {(
                          ['Available', 'Moderate', 'Busy', 'Not Checked'] as AvailabilityStatus[]
                        ).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setQuickTarget({ area, nextStatus: st })}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                              area.availabilityStatus === st
                                ? 'bg-[#C5A46D] text-[#193B32]'
                                : 'border border-white/10 bg-[#101D19] text-[#DCE7DC]/75 hover:text-white'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmDialog
        isOpen={!!quickTarget}
        title="Confirm Availability Update"
        description={
          quickTarget
            ? `Update "${quickTarget.area.name}" from ${quickTarget.area.availabilityStatus} to ${quickTarget.nextStatus}?`
            : ''
        }
        confirmLabel="Confirm Update"
        onConfirm={handleConfirmQuickUpdate}
        onCancel={() => setQuickTarget(null)}
      />
    </div>
  );
};
