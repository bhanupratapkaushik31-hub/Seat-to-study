import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, Info } from 'lucide-react';
import { useStudySpace } from '../../context/StudySpaceContext';
import type { AvailabilityStatus, StudyArea } from '../../types/studySpace';
import { formatRelativeTime, formatTimestamp, isStatusStale } from '../../utils/formatters';
import { StatusBadge } from '../../components/StatusBadge';
import { ZoneBadge } from '../../components/ZoneBadge';
import { ConfirmDialog } from '../../components/ConfirmDialog';

const ALL_STATUSES: AvailabilityStatus[] = ['Available', 'Moderate', 'Busy', 'Not Checked'];

export const AvailabilityManagementPage: React.FC = () => {
  const { db, updateAreaStatus, adminSession } = useStudySpace();
  const [searchParams] = useSearchParams();
  const highlightedId = searchParams.get('areaId');

  const [selectedStatuses, setSelectedStatuses] = useState<Record<string, AvailabilityStatus>>({});
  const [notesByArea, setNotesByArea] = useState<Record<string, string>>({});
  const [pendingConfirm, setPendingConfirm] = useState<{
    area: StudyArea;
    nextStatus: AvailabilityStatus;
    note: string;
  } | null>(null);

  useEffect(() => {
    const initial: Record<string, AvailabilityStatus> = {};
    for (const area of db.areas) {
      initial[area.id] = area.availabilityStatus;
    }
    setSelectedStatuses(initial);
  }, [db.areas]);

  const handleRequestUpdate = (area: StudyArea) => {
    const nextStatus = selectedStatuses[area.id] ?? area.availabilityStatus;
    const note = notesByArea[area.id] || '';
    setPendingConfirm({ area, nextStatus, note });
  };

  const handleConfirm = () => {
    if (!pendingConfirm) return;
    updateAreaStatus(pendingConfirm.area.id, pendingConfirm.nextStatus, pendingConfirm.note);
    setNotesByArea((prev) => ({ ...prev, [pendingConfirm.area.id]: '' }));
    setPendingConfirm(null);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E1E6EB] pb-4">
        <h1 className="font-heading text-2xl font-semibold text-[#17324D]">
          Manual Availability Management
        </h1>
        <p className="mt-1 text-sm text-[#687586]">
          Record area-level availability checks. Every confirmed update logs date, time, staff
          actor, previous status, and new status.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-md border border-[#E1E6EB] bg-white p-4 text-xs text-[#687586]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#416784]" aria-hidden="true" />
        <p>
          Stale-information threshold is currently set to{' '}
          <strong className="text-[#202B36]">{db.settings.staleThresholdMinutes} minutes</strong>.
          Areas not checked within this window display a stale warning on both Student and Admin
          interfaces. Choosing <strong>Not Checked</strong> clears the last-checked timestamp so no
          misleading time is shown.
        </p>
      </div>

      <div className="space-y-4">
        {db.areas.map((area) => {
          const stale = isStatusStale(
            area.availabilityStatus,
            area.lastCheckedAt,
            db.settings.staleThresholdMinutes
          );
          const draftStatus = selectedStatuses[area.id] ?? area.availabilityStatus;
          const hasChanged = draftStatus !== area.availabilityStatus;
          const isHighlighted = highlightedId === area.id;

          return (
            <section
              key={area.id}
              className={`rounded-md border bg-white p-5 transition-colors ${
                isHighlighted
                  ? 'border-[#17324D] ring-1 ring-[#17324D]/20'
                  : stale
                    ? 'border-[#B98536]/60'
                    : 'border-[#E1E6EB]'
              }`}
            >
              <div className="flex flex-col justify-between gap-4 border-b border-[#E1E6EB] pb-4 md:flex-row md:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-base font-semibold text-[#17324D]">
                      {area.name}
                    </h2>
                    <ZoneBadge zoneType={area.zoneType} size="sm" />
                  </div>
                  <p className="mt-0.5 text-xs text-[#687586]">{area.floorSection}</p>
                </div>

                <div className="flex flex-col items-start gap-1 md:items-end">
                  <StatusBadge status={area.availabilityStatus} isStale={stale} />
                  <div className="flex items-center gap-1.5 text-xs text-[#687586] tabular-nums">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {area.lastCheckedAt
                        ? `Last checked: ${formatTimestamp(area.lastCheckedAt)} (${formatRelativeTime(area.lastCheckedAt)})`
                        : 'Last checked: Not available'}
                    </span>
                  </div>
                  {area.lastCheckedBy && (
                    <span className="text-[11px] text-[#687586]">
                      Updated by: {area.lastCheckedBy}
                    </span>
                  )}
                </div>
              </div>

              {stale && (
                <div className="mt-3 flex items-center gap-2 rounded border border-[#B98536]/40 bg-[#B98536]/10 px-3 py-2 text-xs text-[#6E4B15]">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#B98536]" />
                  <span>
                    This area has not been checked in over {db.settings.staleThresholdMinutes}{' '}
                    minutes. Please re-verify and update.
                  </span>
                </div>
              )}

              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-6">
                  <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#687586]">
                    Select New Status
                  </span>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {ALL_STATUSES.map((statusOption) => (
                      <button
                        key={statusOption}
                        type="button"
                        onClick={() =>
                          setSelectedStatuses((prev) => ({
                            ...prev,
                            [area.id]: statusOption,
                          }))
                        }
                        className={`rounded border px-3 py-2 text-xs font-medium transition-colors ${
                          draftStatus === statusOption
                            ? 'border-[#17324D] bg-[#17324D] text-white'
                            : 'border-[#E1E6EB] bg-[#F7F8FA] text-[#202B36] hover:bg-white'
                        }`}
                      >
                        {statusOption}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-4">
                  <label
                    htmlFor={`note-${area.id}`}
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#687586]"
                  >
                    Optional Observation Note
                  </label>
                  <input
                    id={`note-${area.id}`}
                    type="text"
                    value={notesByArea[area.id] || ''}
                    onChange={(e) =>
                      setNotesByArea((prev) => ({ ...prev, [area.id]: e.target.value }))
                    }
                    placeholder="e.g., Peak pre-exam crowding checked at desk"
                    className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-xs text-[#202B36] focus:border-[#17324D] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="lg:col-span-2">
                  <button
                    type="button"
                    onClick={() => handleRequestUpdate(area)}
                    className={`inline-flex w-full items-center justify-center gap-1.5 rounded px-3 py-2 text-xs font-semibold transition-colors ${
                      hasChanged
                        ? 'bg-[#17324D] text-white hover:bg-[#10253A]'
                        : 'border border-[#17324D] bg-white text-[#17324D] hover:bg-[#17324D]/5'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{hasChanged ? 'Save Update' : 'Re-confirm'}</span>
                  </button>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <ConfirmDialog
        isOpen={pendingConfirm !== null}
        title="Confirm Manual Availability Update"
        description="Review the status change below. Confirming will update the Student Portal immediately and record this check in the Activity Log."
        confirmLabel="Confirm Status Update"
        details={
          pendingConfirm && (
            <div className="space-y-1.5">
              <div>
                <span className="text-[#687586]">Study Area:</span>{' '}
                <strong>{pendingConfirm.area.name}</strong>
              </div>
              <div>
                <span className="text-[#687586]">Previous Status:</span>{' '}
                <strong>{pendingConfirm.area.availabilityStatus}</strong>
              </div>
              <div>
                <span className="text-[#687586]">New Status:</span>{' '}
                <strong className="text-[#17324D]">{pendingConfirm.nextStatus}</strong>
              </div>
              <div>
                <span className="text-[#687586]">Recorded By:</span>{' '}
                <strong>{adminSession?.displayName || db.settings.demoAdminName}</strong>
              </div>
              {pendingConfirm.note && (
                <div>
                  <span className="text-[#687586]">Note:</span> {pendingConfirm.note}
                </div>
              )}
            </div>
          )
        }
        onConfirm={handleConfirm}
        onCancel={() => setPendingConfirm(null)}
      />
    </div>
  );
};
