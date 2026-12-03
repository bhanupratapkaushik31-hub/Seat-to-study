import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, Info } from 'lucide-react';
import { useStudySpace } from '../../context/StudySpaceContext';
import type { AvailabilityStatus, StudyArea } from '../../types/studySpace';
import { formatRelativeTime, formatTimestamp, isStatusStale } from '../../utils/formatters';
import { StatusBadge } from '../../components/StatusBadge';
import { ZoneBadge } from '../../components/ZoneBadge';
import { ConfirmDialog } from '../../components/ConfirmDialog';

const ALL_STATUSES: { value: AvailabilityStatus; activeCls: string }[] = [
  { value: 'Available', activeCls: 'border-[#3B9666] bg-[#56B985] text-white' },
  { value: 'Moderate', activeCls: 'border-[#D49A37] bg-[#F0B95C] text-white' },
  { value: 'Busy', activeCls: 'border-[#C95656] bg-[#E87979] text-white' },
  { value: 'Not Checked', activeCls: 'border-[#848C98] bg-[#A3AAB4] text-white' },
];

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
    <div className="animate-page-enter space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-black text-[#283746]">
          Availability Management
        </h1>
        <p className="text-xs text-[#5C6F82]">
          Record manual area-level availability checks. Every update syncs live to the Student Portal.
        </p>
      </div>

      <div className="cozy-card flex items-start gap-2.5 bg-[#F2F9FE] p-4 text-xs text-[#4D6175]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#356B91]" />
        <p>
          Freshness threshold:{' '}
          <strong className="text-[#283746]">{db.settings.staleThresholdMinutes} minutes</strong>.
          Areas unchecked past this window display a stale warning.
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
              className={`cozy-card p-5 transition-all ${
                isHighlighted
                  ? 'border-[#356B91] ring-2 ring-[#A9D8F2]'
                  : stale
                    ? 'border-[#F0B95C]'
                    : ''
              }`}
            >
              <div className="flex flex-col justify-between gap-3 border-b border-[#EEF4F9] pb-4 md:flex-row md:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-lg font-black text-[#283746]">{area.name}</h2>
                    <ZoneBadge zoneType={area.zoneType} size="sm" />
                  </div>
                  <p className="mt-0.5 text-xs text-[#5C6F82]">{area.floorSection}</p>
                </div>

                <div className="flex flex-col items-start gap-1 md:items-end">
                  <StatusBadge status={area.availabilityStatus} isStale={stale} />
                  <div className="flex items-center gap-1.5 text-xs text-[#5C6F82] tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-[#356B91]" />
                    <span>
                      {area.lastCheckedAt
                        ? `Checked ${formatTimestamp(area.lastCheckedAt)} (${formatRelativeTime(area.lastCheckedAt)})`
                        : 'Last checked: Not available'}
                    </span>
                  </div>
                </div>
              </div>

              {stale && (
                <div className="mt-3 flex items-center gap-2 rounded-2xl border border-[#F0B95C] bg-[#FFF8EB] px-3.5 py-2 text-xs font-semibold text-[#8A5A12]">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-[#F0B95C]" />
                  <span>
                    Exceeds {db.settings.staleThresholdMinutes}-minute freshness window. Please re-verify.
                  </span>
                </div>
              )}

              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-6">
                  <span className="mb-1.5 block font-heading text-[11px] font-extrabold tracking-wider text-[#687A8D] uppercase">
                    Select Status
                  </span>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {ALL_STATUSES.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setSelectedStatuses((prev) => ({
                            ...prev,
                            [area.id]: opt.value,
                          }))
                        }
                        className={`tactile-btn rounded-2xl border-2 px-3 py-2 font-heading text-xs font-extrabold transition-all ${
                          draftStatus === opt.value
                            ? opt.activeCls
                            : 'border-[#E6EEF6] bg-[#FAFBFD] text-[#4D6175] hover:border-[#A9D8F2]'
                        }`}
                      >
                        {opt.value}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-4">
                  <label
                    htmlFor={`note-${area.id}`}
                    className="mb-1.5 block font-heading text-[11px] font-extrabold tracking-wider text-[#687A8D] uppercase"
                  >
                    Observation Note
                  </label>
                  <input
                    id={`note-${area.id}`}
                    type="text"
                    value={notesByArea[area.id] || ''}
                    onChange={(e) =>
                      setNotesByArea((prev) => ({ ...prev, [area.id]: e.target.value }))
                    }
                    placeholder="Optional note..."
                    className="w-full rounded-2xl border border-[#DCE7F2] bg-[#FAFBFD] px-3.5 py-2 text-xs text-[#283746] focus:border-[#356B91] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="lg:col-span-2">
                  <button
                    type="button"
                    onClick={() => handleRequestUpdate(area)}
                    className={`tactile-btn inline-flex w-full items-center justify-center gap-1.5 rounded-2xl py-2.5 font-heading text-xs font-extrabold transition-colors ${
                      hasChanged
                        ? 'bg-[#356B91] text-white shadow-sm hover:bg-[#2A5778]'
                        : 'border-2 border-[#356B91] bg-white text-[#356B91] hover:bg-[#EDF6FC]'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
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
        description="Confirming will update the Student Portal immediately and log this check."
        confirmLabel="Confirm Status Update"
        details={
          pendingConfirm && (
            <div className="space-y-1.5">
              <div>
                <span className="text-[#687586]">Study Area:</span>{' '}
                <strong>{pendingConfirm.area.name}</strong>
              </div>
              <div>
                <span className="text-[#687586]">New Status:</span>{' '}
                <strong className="text-[#356B91]">{pendingConfirm.nextStatus}</strong>
              </div>
              <div>
                <span className="text-[#687586]">Recorded By:</span>{' '}
                <strong>{adminSession?.displayName || db.settings.demoAdminName}</strong>
              </div>
            </div>
          )
        }
        onConfirm={handleConfirm}
        onCancel={() => setPendingConfirm(null)}
      />
    </div>
  );
};
