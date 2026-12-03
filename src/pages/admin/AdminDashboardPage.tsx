import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Armchair,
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
    bookings,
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
  const activeBookingsCount = bookings.filter(
    (b) => b.status === 'active' || b.status === 'upcoming'
  ).length;

  const handleConfirmQuickUpdate = () => {
    if (!quickTarget) return;
    updateAreaStatus(quickTarget.area.id, quickTarget.nextStatus, 'Quick update from operations');
    setQuickTarget(null);
  };

  return (
    <div className="animate-page-enter space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-heading text-[10px] font-bold tracking-widest text-[#C6A66B] uppercase">
            Smart Building &amp; Operations Telemetry
          </span>
          <h1 className="font-editorial text-3xl font-semibold text-white">
            Library Digital Twin Control Centre
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/floor-monitor"
            className="tactile-btn inline-flex items-center gap-1.5 rounded-lg bg-[#56C8D8] px-4 py-2 font-heading text-xs font-bold text-[#111416] hover:bg-[#72D4E1]"
          >
            <Monitor className="h-3.5 w-3.5" />
            <span>Full Floor Monitor</span>
          </Link>
          <Link
            to="/admin/areas/new"
            className="tactile-btn inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#202629] px-4 py-2 font-heading text-xs font-semibold text-white hover:border-white/25"
          >
            <Plus className="h-3.5 w-3.5 text-[#C6A66B]" />
            <span>Add Study Area</span>
          </Link>
        </div>
      </div>

      {/* 6 Required Operational Metrics */}
      <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
        <div className="twin-panel p-4">
          <p className="text-[11px] font-semibold text-[#9EA7AC]">Total Study Areas</p>
          <p className="mt-1.5 font-heading text-2xl font-bold text-white tabular-nums">
            {db.areas.length}
          </p>
        </div>

        <div className="twin-panel p-4">
          <p className="text-[11px] font-semibold text-[#9EA7AC]">Total Seats</p>
          <p className="mt-1.5 font-heading text-2xl font-bold text-white tabular-nums">
            {totalCount}
          </p>
        </div>

        <div className="twin-panel p-4">
          <p className="text-[11px] font-semibold text-[#39A879]">Available Seats</p>
          <p className="mt-1.5 font-heading text-2xl font-bold text-[#39A879] tabular-nums">
            {availableCount}
          </p>
        </div>

        <div className="twin-panel p-4">
          <p className="text-[11px] font-semibold text-[#D86D6D]">Occupied Seats</p>
          <p className="mt-1.5 font-heading text-2xl font-bold text-[#D86D6D] tabular-nums">
            {occupiedCount}
          </p>
        </div>

        <div className="twin-panel p-4">
          <p className="text-[11px] font-semibold text-[#C6A66B]">Reserved Seats</p>
          <p className="mt-1.5 font-heading text-2xl font-bold text-[#C6A66B] tabular-nums">
            {reservedCount}
          </p>
        </div>

        <div className="twin-panel border-[#56C8D8]/30 p-4">
          <p className="text-[11px] font-semibold text-[#56C8D8]">Current Occupancy</p>
          <p className="mt-1.5 font-heading text-2xl font-bold text-[#56C8D8] tabular-nums">
            {occupancyPct}%
          </p>
        </div>
      </section>

      {/* Live Digital Twin + Floating Telemetry Side Panels */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="twin-panel p-4 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#56C8D8]" />
              <h2 className="font-heading text-sm font-bold text-white">
                Live Architectural Digital Twin
              </h2>
            </div>

            <div className="flex flex-wrap gap-1">
              {floors.map((fl) => (
                <button
                  key={fl.id}
                  type="button"
                  onClick={() => selectFloor(fl.id)}
                  className={`rounded-md px-2.5 py-1 font-heading text-[11px] font-semibold ${
                    (selectedFloorId || 'fl-g') === fl.id
                      ? 'bg-[#C6A66B] text-[#111416]'
                      : 'bg-[#111416] text-[#A6B0B5] hover:text-white'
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
          />
        </section>

        {/* Zone Utilization + Active Bookings Overlay Panel */}
        <aside className="twin-panel flex flex-col justify-between p-5 lg:col-span-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-heading text-sm font-bold text-white">Zone Utilization</h2>
              <span className="rounded bg-[#56C8D8]/15 px-2 py-0.5 font-heading text-[11px] font-bold text-[#56C8D8]">
                {activeBookingsCount} Active Bookings
              </span>
            </div>

            <div className="space-y-3">
              {zones
                .filter((z) => z.floorId === (selectedFloorId || 'fl-g'))
                .map((zone) => {
                  const zSeats = seats.filter((s) => s.zoneId === zone.id);
                  const zOcc = zSeats.filter((s) => s.status !== 'available').length;
                  const pct = zSeats.length ? Math.round((zOcc / zSeats.length) * 100) : 0;
                  return (
                    <div key={zone.id} className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="font-semibold text-[#E2E6E8]">{zone.name}</span>
                        <span className="text-[#9EA7AC] tabular-nums">
                          {zOcc}/{zSeats.length} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#56C8D8]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          <div className="mt-5 border-t border-white/10 pt-3">
            <div className="flex items-center justify-between text-xs text-[#9EA7AC]">
              <span>Recent Operations</span>
              <Link to="/admin/activity" className="font-semibold text-[#C6A66B] hover:underline">
                Full Log →
              </Link>
            </div>
            <div className="mt-2 space-y-1.5">
              {db.activityLog.slice(0, 3).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between rounded-lg bg-[#111416] px-2.5 py-2 text-[11px]"
                >
                  <span className="truncate font-medium text-white">{entry.targetName}</span>
                  <span className="shrink-0 text-[#9EA7AC]">
                    {formatRelativeTime(entry.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Area-Level Quick Update Table */}
      <section className="twin-panel overflow-hidden p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#C6A66B]" />
            <h2 className="font-heading text-sm font-bold text-white">
              Registered Study Areas — Manual Status Controls
            </h2>
          </div>
          <Link
            to="/admin/availability"
            className="font-heading text-xs font-semibold text-[#56C8D8] hover:underline"
          >
            Detailed Availability Console →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[11px] font-semibold tracking-wider text-[#8C969C] uppercase">
                <th className="py-2.5 pr-4">Study Area</th>
                <th className="py-2.5 pr-4">Zone</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 pr-4">Last Checked</th>
                <th className="py-2.5 text-right">Quick Update</th>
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
                    <td className="py-3 pr-4 font-heading font-semibold text-white">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#C6A66B]" />
                        {area.name}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-[#A6B0B5]">{area.zoneType}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 font-heading text-[11px] font-bold ${
                          area.availabilityStatus === 'Available'
                            ? 'bg-[#39A879]/20 text-[#39A879]'
                            : area.availabilityStatus === 'Moderate'
                              ? 'bg-[#C6A66B]/20 text-[#C6A66B]'
                              : area.availabilityStatus === 'Busy'
                                ? 'bg-[#D86D6D]/20 text-[#D86D6D]'
                                : 'bg-white/10 text-[#9EA7AC]'
                        }`}
                      >
                        <Armchair className="h-3 w-3" />
                        {area.availabilityStatus}
                        {stale && ' · Stale'}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-[#9EA7AC] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {area.lastCheckedAt ? formatTimeOnly(area.lastCheckedAt) : 'Not checked'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1">
                        {(['Available', 'Moderate', 'Busy', 'Not Checked'] as AvailabilityStatus[]).map(
                          (st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => setQuickTarget({ area, nextStatus: st })}
                              className={`rounded px-2.5 py-1 font-heading text-[11px] font-semibold transition-colors ${
                                area.availabilityStatus === st
                                  ? 'bg-[#56C8D8] text-[#111416]'
                                  : 'border border-white/10 bg-[#111416] text-[#A6B0B5] hover:text-white'
                              }`}
                            >
                              {st}
                            </button>
                          )
                        )}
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
