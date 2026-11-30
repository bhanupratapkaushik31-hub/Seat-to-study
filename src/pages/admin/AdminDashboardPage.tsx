import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckSquare,
  Clock,
  History,
  Info,
  MapPin,
  MessageSquare,
  Monitor,
} from 'lucide-react';
import { useStudySpace } from '../../context/StudySpaceContext';
import type { AvailabilityStatus, StudyArea } from '../../types/studySpace';
import { formatRelativeTime, formatTimeOnly, isStatusStale } from '../../utils/formatters';
import { StatusBadge } from '../../components/StatusBadge';
import { ZoneBadge } from '../../components/ZoneBadge';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useCountUp } from '../../hooks/useCountUp';

export const AdminDashboardPage: React.FC = () => {
  const { db, updateAreaStatus, adminSession } = useStudySpace();
  const [quickTarget, setQuickTarget] = useState<{
    area: StudyArea;
    nextStatus: AvailabilityStatus;
  } | null>(null);

  const counts = {
    total: db.areas.length,
    available: db.areas.filter((a) => a.availabilityStatus === 'Available').length,
    moderate: db.areas.filter((a) => a.availabilityStatus === 'Moderate').length,
    busy: db.areas.filter((a) => a.availabilityStatus === 'Busy').length,
    notChecked: db.areas.filter((a) => a.availabilityStatus === 'Not Checked').length,
    pendingFeedback: db.feedback.filter((f) => f.status === 'Pending').length,
    staleCount: db.areas.filter((a) =>
      isStatusStale(a.availabilityStatus, a.lastCheckedAt, db.settings.staleThresholdMinutes)
    ).length,
  };

  const animTotal = useCountUp(counts.total);
  const animAvailable = useCountUp(counts.available);
  const animModerate = useCountUp(counts.moderate);
  const animBusy = useCountUp(counts.busy);
  const animNotChecked = useCountUp(counts.notChecked);
  const animPendingFeedback = useCountUp(counts.pendingFeedback);

  const recentUpdates = db.activityLog
    .filter((entry) => entry.actionType === 'STATUS_UPDATED')
    .slice(0, 4);

  const handleConfirmQuickUpdate = () => {
    if (!quickTarget) return;
    updateAreaStatus(quickTarget.area.id, quickTarget.nextStatus, 'Quick update from dashboard');
    setQuickTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E1E6EB] pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#416784]">
            Demonstration Operational Data
          </p>
          <h1 className="mt-1 font-heading text-2xl font-semibold text-[#17324D]">
            Library Admin Overview
          </h1>
          <p className="mt-1 text-sm text-[#687586]">
            Live prototype summary across registered study areas, manual status updates, and
            student feedback.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/floor-monitor"
            className="inline-flex items-center gap-1.5 rounded bg-[#17324D] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#10253A]"
          >
            <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Interactive Floor Monitor</span>
          </Link>
          <Link
            to="/admin/bookings"
            className="inline-flex items-center gap-1.5 rounded border border-[#E1E6EB] bg-white px-3.5 py-2 text-xs font-medium text-[#202B36] hover:bg-[#F7F8FA]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#416784]" aria-hidden="true" />
            <span>Booking Management</span>
          </Link>
          <Link
            to="/admin/availability"
            className="inline-flex items-center gap-1.5 rounded border border-[#E1E6EB] bg-white px-3.5 py-2 text-xs font-medium text-[#202B36] hover:bg-[#F7F8FA]"
          >
            <CheckSquare className="h-3.5 w-3.5 text-[#416784]" aria-hidden="true" />
            <span>Update Availability</span>
          </Link>
          <Link
            to="/admin/areas/new"
            className="inline-flex items-center gap-1.5 rounded border border-[#E1E6EB] bg-white px-3.5 py-2 text-xs font-medium text-[#202B36] hover:bg-[#F7F8FA]"
          >
            <MapPin className="h-3.5 w-3.5 text-[#416784]" aria-hidden="true" />
            <span>Add Study Area</span>
          </Link>
        </div>
      </div>

      {/* KPI Metrics Grid (Calculated directly from database) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="interactive-lift rounded-md border border-[#E1E6EB] bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#687586]">
            Total Areas
          </p>
          <p className="mt-2 font-heading text-2xl font-bold text-[#17324D] tabular-nums">
            {animTotal}
          </p>
        </div>
        <div className="interactive-lift rounded-md border border-[#E1E6EB] bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#3E8064]">
            Available
          </p>
          <p className="mt-2 font-heading text-2xl font-bold text-[#2D614B] tabular-nums">
            {animAvailable}
          </p>
        </div>
        <div className="interactive-lift rounded-md border border-[#E1E6EB] bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B98536]">
            Moderate
          </p>
          <p className="mt-2 font-heading text-2xl font-bold text-[#8D6220] tabular-nums">
            {animModerate}
          </p>
        </div>
        <div className="interactive-lift rounded-md border border-[#E1E6EB] bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B95B5B]">
            Busy
          </p>
          <p className="mt-2 font-heading text-2xl font-bold text-[#8F4040] tabular-nums">
            {animBusy}
          </p>
        </div>
        <div className="interactive-lift rounded-md border border-[#E1E6EB] bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#858D98]">
            Not Checked
          </p>
          <p className="mt-2 font-heading text-2xl font-bold text-[#555E69] tabular-nums">
            {animNotChecked}
          </p>
        </div>
        <div className="interactive-lift rounded-md border border-[#E1E6EB] bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#416784]">
            Pending Feedback
          </p>
          <p className="mt-2 font-heading text-2xl font-bold text-[#17324D] tabular-nums">
            {animPendingFeedback}
          </p>
        </div>
      </div>

      {/* Stale warning if any */}
      {counts.staleCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#B98536]/40 bg-[#B98536]/10 px-4 py-3 text-xs text-[#6E4B15]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#B98536]" aria-hidden="true" />
            <span>
              <strong>{counts.staleCount}</strong> study{' '}
              {counts.staleCount === 1 ? 'area has' : 'areas have'} exceeded the{' '}
              {db.settings.staleThresholdMinutes}-minute update window and show a stale-data
              warning to students.
            </span>
          </div>
          <Link
            to="/admin/availability"
            className="font-semibold text-[#17324D] underline underline-offset-2"
          >
            Review Availability →
          </Link>
        </div>
      )}

      {/* Area Status Overview with Quick Update */}
      <section className="overflow-hidden rounded-md border border-[#E1E6EB] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E1E6EB] px-5 py-3.5">
          <div>
            <h2 className="font-heading text-base font-semibold text-[#17324D]">
              Area Status Overview &amp; Quick Update
            </h2>
            <p className="text-xs text-[#687586]">
              Select a status to trigger a confirmed update. All changes sync immediately to the
              Student Portal.
            </p>
          </div>
          <Link
            to="/admin/areas"
            className="text-xs font-medium text-[#416784] hover:text-[#17324D]"
          >
            Manage All Areas →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E1E6EB] bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#687586]">
                <th className="px-4 py-3">Study Area</th>
                <th className="px-4 py-3">Zone</th>
                <th className="px-4 py-3">Current Status</th>
                <th className="px-4 py-3">Last Checked</th>
                <th className="px-4 py-3">Quick Status Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E1E6EB]">
              {db.areas.map((area) => {
                const stale = isStatusStale(
                  area.availabilityStatus,
                  area.lastCheckedAt,
                  db.settings.staleThresholdMinutes
                );
                return (
                  <tr key={area.id} className="hover:bg-[#F7F8FA]/60">
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/areas/${area.id}/edit`}
                        className="font-semibold text-[#17324D] hover:underline"
                      >
                        {area.name}
                      </Link>
                      <div className="text-[11px] text-[#687586]">{area.floorSection}</div>
                    </td>
                    <td className="px-4 py-3">
                      <ZoneBadge zoneType={area.zoneType} size="sm" />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={area.availabilityStatus} isStale={stale} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-[#687586] tabular-nums">
                      {area.lastCheckedAt ? (
                        <div>
                          <div className="font-medium text-[#202B36]">
                            {formatTimeOnly(area.lastCheckedAt)}
                          </div>
                          <div className="text-[11px]">{formatRelativeTime(area.lastCheckedAt)}</div>
                        </div>
                      ) : (
                        <span>Not available</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {(['Available', 'Moderate', 'Busy', 'Not Checked'] as AvailabilityStatus[]).map(
                          (st) => (
                            <button
                              key={st}
                              type="button"
                              disabled={area.availabilityStatus === st}
                              onClick={() => setQuickTarget({ area, nextStatus: st })}
                              className={`rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                                area.availabilityStatus === st
                                  ? 'cursor-default border-[#17324D] bg-[#17324D] text-white'
                                  : 'border-[#E1E6EB] bg-white text-[#202B36] hover:bg-[#F7F8FA]'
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

      {/* Bottom Grid: Recent Activity + Recent Status Updates + Feedback */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-md border border-[#E1E6EB] bg-white p-5">
          <div className="flex items-center justify-between border-b border-[#E1E6EB] pb-3">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#416784]" aria-hidden="true" />
              <h2 className="font-heading text-base font-semibold text-[#17324D]">
                Recent Activity
              </h2>
            </div>
            <Link
              to="/admin/activity"
              className="text-xs font-medium text-[#416784] hover:text-[#17324D]"
            >
              View full log →
            </Link>
          </div>

          <div className="mt-3 divide-y divide-[#E1E6EB]">
            {db.activityLog.slice(0, 5).map((entry) => (
              <div key={entry.id} className="py-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[#202B36]">{entry.summary}</span>
                  <span className="shrink-0 text-[11px] text-[#687586] tabular-nums">
                    {formatRelativeTime(entry.timestamp)}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#687586]">Actor: {entry.actor}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-md border border-[#E1E6EB] bg-white p-5">
          <div className="flex items-center justify-between border-b border-[#E1E6EB] pb-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#416784]" aria-hidden="true" />
              <h2 className="font-heading text-base font-semibold text-[#17324D]">
                Latest Student Feedback
              </h2>
            </div>
            <Link
              to="/admin/feedback"
              className="text-xs font-medium text-[#416784] hover:text-[#17324D]"
            >
              Manage queue →
            </Link>
          </div>

          {db.feedback.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#687586]">
              No student feedback has been submitted in this session yet.
              <div className="mt-2">
                <Link
                  to="/student/feedback"
                  className="inline-flex items-center gap-1 font-medium text-[#17324D] hover:underline"
                >
                  Test feedback flow in Student Portal
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-3 divide-y divide-[#E1E6EB]">
              {db.feedback.slice(0, 4).map((fb) => (
                <div key={fb.id} className="py-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#202B36]">
                      {fb.id} · {fb.areaName}
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${
                        fb.status === 'Pending'
                          ? 'border-[#B98536]/35 bg-[#B98536]/10 text-[#8D6220]'
                          : fb.status === 'Reviewed'
                            ? 'border-[#416784]/30 bg-[#416784]/10 text-[#2E4D66]'
                            : 'border-[#3E8064]/30 bg-[#3E8064]/10 text-[#2D614B]'
                      }`}
                    >
                      {fb.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[#687586] line-clamp-1">{fb.description}</p>
                </div>
              ))}
            </div>
          )}

          {recentUpdates.length > 0 && (
            <div className="mt-4 flex items-center gap-2 border-t border-[#E1E6EB] pt-3 text-[11px] text-[#687586]">
              <Clock className="h-3.5 w-3.5 text-[#416784]" />
              <span>
                Last status update: <strong>{recentUpdates[0].targetName}</strong> (
                {formatRelativeTime(recentUpdates[0].timestamp)})
              </span>
            </div>
          )}
        </section>
      </div>

      <div className="flex items-center gap-2 text-xs text-[#687586]">
        <Info className="h-3.5 w-3.5 text-[#416784]" />
        <span>
          All counts and logs above are demonstration operational data computed from local
          prototype records.
        </span>
      </div>

      {/* Confirmation Dialog for Quick Update */}
      <ConfirmDialog
        isOpen={quickTarget !== null}
        title="Confirm Availability Status Update"
        description="Please verify this manual area-level availability change before publishing to the Student Portal."
        confirmLabel="Confirm & Publish Update"
        details={
          quickTarget && (
            <div className="space-y-1.5">
              <div>
                <span className="text-[#687586]">Area:</span>{' '}
                <strong>{quickTarget.area.name}</strong>
              </div>
              <div>
                <span className="text-[#687586]">Transition:</span>{' '}
                <strong>{quickTarget.area.availabilityStatus}</strong> →{' '}
                <strong className="text-[#17324D]">{quickTarget.nextStatus}</strong>
              </div>
              <div>
                <span className="text-[#687586]">Updated by:</span>{' '}
                <strong>{adminSession?.displayName || db.settings.demoAdminName}</strong>
              </div>
              <div>
                <span className="text-[#687586]">Timestamp:</span>{' '}
                <strong>
                  {quickTarget.nextStatus === 'Not Checked'
                    ? 'Cleared (Not available)'
                    : 'Current system date & time'}
                </strong>
              </div>
            </div>
          )
        }
        onConfirm={handleConfirmQuickUpdate}
        onCancel={() => setQuickTarget(null)}
      />
    </div>
  );
};
