import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Armchair,
  Clock,
  History,
  MapPin,
  MessageSquare,
  Monitor,
  Plus,
} from 'lucide-react';
import { useStudySpace } from '../../context/StudySpaceContext';
import { useSeatFinder } from '../../context/SeatFinderContext';
import type { AvailabilityStatus, StudyArea } from '../../types/studySpace';
import { formatRelativeTime, formatTimeOnly, isStatusStale } from '../../utils/formatters';
import { LibrarianManagerIllustration } from '../../components/cozy/CozyIllustrations';
import { IsometricLibraryWorld } from '../../components/cozy/IsometricLibraryWorld';
import { ConfirmDialog } from '../../components/ConfirmDialog';

export const AdminDashboardPage: React.FC = () => {
  const { db, updateAreaStatus } = useStudySpace();
  const {
    floors,
    zones,
    seats,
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

  const pendingFeedback = db.feedback.filter((f) => f.status === 'Pending').length;
  const recentActivity = db.activityLog.slice(0, 5);

  const handleConfirmQuickUpdate = () => {
    if (!quickTarget) return;
    updateAreaStatus(quickTarget.area.id, quickTarget.nextStatus, 'Quick update from dashboard');
    setQuickTarget(null);
  };

  return (
    <div className="animate-page-enter space-y-6">
      {/* Welcome Banner with Librarian Illustration */}
      <section className="relative overflow-hidden rounded-[28px] border-2 border-[#DCEAF6] bg-gradient-to-r from-[#E4F2FC] via-[#FFF6EB] to-[#EAF7F0] p-6 shadow-md sm:p-7">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-block rounded-full bg-white/85 px-3 py-1 font-heading text-xs font-extrabold text-[#356B91] shadow-xs">
              Library Operations Control Centre
            </span>
            <h1 className="mt-2.5 font-heading text-2xl font-black text-[#283746] sm:text-3xl">
              Welcome Back, Library Manager!
            </h1>
            <p className="mt-1.5 text-sm text-[#4D6175]">
              Monitor study areas, bookings and seat availability in real time across every floor.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <Link
                to="/admin/floor-monitor"
                className="tactile-btn inline-flex items-center gap-1.5 rounded-2xl bg-[#356B91] px-4 py-2 font-heading text-xs font-extrabold text-white shadow-sm hover:bg-[#2A5778]"
              >
                <Monitor className="h-3.5 w-3.5" />
                <span>Open Floor Monitor</span>
              </Link>
              <Link
                to="/admin/areas/new"
                className="tactile-btn inline-flex items-center gap-1.5 rounded-2xl border border-[#DCE7F2] bg-white px-4 py-2 font-heading text-xs font-extrabold text-[#283746] hover:bg-[#F4F9FD]"
              >
                <Plus className="h-3.5 w-3.5 text-[#56B985]" />
                <span>Add Study Area</span>
              </Link>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <LibrarianManagerIllustration className="h-40 w-auto" />
          </div>
        </div>
      </section>

      {/* 5 Colourful Metric Cards */}
      <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-3xl border-2 border-[#FFE69A] bg-[#FFFDF4] p-4 shadow-xs">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFE69A] text-[#8F6014]">
            <MapPin className="h-4 w-4" />
          </div>
          <p className="mt-2 text-xs font-bold text-[#6E5C3A]">Total Areas</p>
          <p className="font-heading text-2xl font-black text-[#283746] tabular-nums">
            {db.areas.length}
          </p>
        </div>

        <div className="rounded-3xl border-2 border-[#A9DDBD] bg-[#F2FBF6] p-4 shadow-xs">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A9DDBD] text-[#216643]">
            <Armchair className="h-4 w-4" />
          </div>
          <p className="mt-2 text-xs font-bold text-[#3D6A52]">Available Seats</p>
          <p className="font-heading text-2xl font-black text-[#56B985] tabular-nums">
            {availableCount}
          </p>
        </div>

        <div className="rounded-3xl border-2 border-[#F8D6D6] bg-[#FFF5F5] p-4 shadow-xs">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFC9A8] text-[#9A3B3B]">
            <Armchair className="h-4 w-4" />
          </div>
          <p className="mt-2 text-xs font-bold text-[#7A4A4A]">Occupied Seats</p>
          <p className="font-heading text-2xl font-black text-[#E87979] tabular-nums">
            {occupiedCount}
          </p>
        </div>

        <div className="rounded-3xl border-2 border-[#FAE4BE] bg-[#FFF9ED] p-4 shadow-xs">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFE69A] text-[#946312]">
            <Armchair className="h-4 w-4" />
          </div>
          <p className="mt-2 text-xs font-bold text-[#7A6338]">Reserved Seats</p>
          <p className="font-heading text-2xl font-black text-[#F0B95C] tabular-nums">
            {reservedCount}
          </p>
        </div>

        <div className="col-span-2 rounded-3xl border-2 border-[#D9CBF4] bg-[#FAF8FF] p-4 shadow-xs sm:col-span-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D9CBF4] text-[#533D8B]">
            <MessageSquare className="h-4 w-4" />
          </div>
          <p className="mt-2 text-xs font-bold text-[#5C4E7D]">Pending Feedback</p>
          <p className="font-heading text-2xl font-black text-[#283746] tabular-nums">
            {pendingFeedback}
          </p>
        </div>
      </section>

      {/* Live Floor Monitor Preview + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="cozy-card p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-lg font-black text-[#283746]">
                Live Floor Monitor
              </h2>
              <p className="text-xs text-[#5C6F82]">
                Miniature preview of Ground Floor Silent Reading Zone
              </p>
            </div>
            <Link
              to="/admin/floor-monitor"
              className="tactile-btn rounded-xl border border-[#DCE7F2] bg-[#F4F9FD] px-3 py-1.5 font-heading text-xs font-extrabold text-[#356B91] hover:bg-[#E7F3FC]"
            >
              View Full Map →
            </Link>
          </div>

          <IsometricLibraryWorld
            floors={floors}
            zones={zones}
            seats={seats}
            selectedFloorId={selectedFloorId || 'fl-g'}
            selectedZoneId={selectedZoneId || 'z-ga'}
            selectedSeatId={null}
            onSelectFloor={selectFloor}
            onSelectZone={selectZone}
            onSelectSeat={(seat) => selectSeat(seat.id)}
            showControls={false}
            compactPreview
          />
        </section>

        <section className="cozy-card p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-heading text-lg font-black text-[#283746]">Recent Activity</h2>
            <Link
              to="/admin/activity"
              className="font-heading text-xs font-bold text-[#356B91] hover:underline"
            >
              Full Log
            </Link>
          </div>

          <div className="space-y-2.5">
            {recentActivity.map((entry) => (
              <div
                key={entry.id}
                className="flex items-start gap-3 rounded-2xl border border-[#EEF4F9] bg-[#FAFBFD] p-3 text-xs"
              >
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#A9D8F2]/40 text-[#356B91]">
                  <History className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-heading font-extrabold text-[#283746]">{entry.targetName}</p>
                  <p className="text-[11px] text-[#5C6F82]">{entry.summary}</p>
                  <p className="mt-0.5 text-[10px] text-[#8595A6]">
                    {formatRelativeTime(entry.timestamp)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Quick Area Status Overview */}
      <section className="cozy-card overflow-hidden p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-lg font-black text-[#283746]">
              Study Area Quick Availability Controls
            </h2>
            <p className="text-xs text-[#5C6F82]">
              Update area-level occupancy indicators shown in the Student Directory.
            </p>
          </div>
          <Link
            to="/admin/availability"
            className="font-heading text-xs font-extrabold text-[#356B91] hover:underline"
          >
            Detailed Availability Manager →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5EEF6] text-[11px] font-bold tracking-wider text-[#687A8D] uppercase">
                <th className="py-2.5 pr-4">Study Area</th>
                <th className="py-2.5 pr-4">Zone</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 pr-4">Last Checked</th>
                <th className="py-2.5 text-right">Quick Set</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4F9]">
              {db.areas.map((area) => {
                const stale = isStatusStale(
                  area.availabilityStatus,
                  area.lastCheckedAt,
                  db.settings.staleThresholdMinutes
                );
                return (
                  <tr key={area.id} className="hover:bg-[#F7FBFF]">
                    <td className="py-3 pr-4 font-heading font-extrabold text-[#283746]">
                      {area.name}
                    </td>
                    <td className="py-3 pr-4 text-[#5C6F82]">{area.zoneType}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-heading text-[11px] font-extrabold ${
                          area.availabilityStatus === 'Available'
                            ? 'bg-[#E5F7EE] text-[#28734D]'
                            : area.availabilityStatus === 'Moderate'
                              ? 'bg-[#FFF5E2] text-[#A46B17]'
                              : area.availabilityStatus === 'Busy'
                                ? 'bg-[#FFF0F0] text-[#B44141]'
                                : 'bg-[#F1F5F9] text-[#64748B]'
                        }`}
                      >
                        {area.availabilityStatus}
                        {stale && ' (Stale)'}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-[#5C6F82] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-[#356B91]" />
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
                              className={`rounded-xl px-2.5 py-1 font-heading text-[11px] font-bold transition-colors ${
                                area.availabilityStatus === st
                                  ? 'bg-[#356B91] text-white'
                                  : 'border border-[#DCE7F2] bg-white text-[#4D6175] hover:bg-[#EDF6FC]'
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
