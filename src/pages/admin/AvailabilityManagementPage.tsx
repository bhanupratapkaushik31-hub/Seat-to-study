import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, Info } from 'lucide-react';
import { useStudySpace } from '../../context/StudySpaceContext';
import type { AvailabilityStatus, StudyArea } from '../../types/studySpace';
import { formatRelativeTime, formatTimestamp, isStatusStale } from '../../utils/formatters';
import { ConfirmDialog } from '../../components/ConfirmDialog';

const ALL_STATUSES: { value: AvailabilityStatus; activeCls: string }[] = [
  { value: 'Available', activeCls: 'border-[#39A879] bg-[#39A879] text-white' },
  { value: 'Moderate', activeCls: 'border-[#C6A66B] bg-[#C6A66B] text-[#111416]' },
  { value: 'Busy', activeCls: 'border-[#D86D6D] bg-[#D86D6D] text-white' },
  { value: 'Not Checked', activeCls: 'border-[#6E777C] bg-[#6E777C] text-white' },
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
      <div className="border-b border-white/10 pb-4">
        <span className="font-heading text-[10px] font-bold tracking-widest text-[#C6A66B] uppercase">
          Manual Operations Checks
        </span>
        <h1 className="font-editorial text-3xl font-semibold text-white">
          Availability Management
        </h1>
      </div>

      <div className="twin-panel flex items-start gap-2.5 p-4 text-xs text-[#A6B0B5]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#56C8D8]" />
        <p>
          Freshness threshold:{' '}
          <strong className="text-white">{db.settings.staleThresholdMinutes} minutes</strong>.
          Areas exceeding this window display a stale warning across portals.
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
              className={`twin-panel p-5 ${
                isHighlighted
                  ? 'border-[#56C8D8]/60 ring-1 ring-[#56C8D8]/30'
                  : stale
                    ? 'border-[#C6A66B]/60'
                    : ''
              }`}
            >
              <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 md:flex-row md:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-base font-bold text-white">{area.name}</h2>
                    <span className="rounded bg-white/10 px-2 py-0.5 font-heading text-[10px] font-bold text-[#C6A66B]">
                      {area.zoneType}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#9EA7AC]">{area.floorSection}</p>
                </div>

                <div className="flex flex-col items-start gap-1 md:items-end">
                  <span className="rounded border border-white/15 bg-[#111416] px-2.5 py-0.5 font-heading text-xs font-bold text-[#56C8D8]">
                    {area.availabilityStatus}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-[#9EA7AC] tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    <span>
                      {area.lastCheckedAt
                        ? `Checked ${formatTimestamp(area.lastCheckedAt)} (${formatRelativeTime(area.lastCheckedAt)})`
                        : 'Last checked: Not available'}
                    </span>
                  </div>
                </div>
              </div>

              {stale && (
                <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#C6A66B]/40 bg-[#C6A66B]/10 px-3 py-2 text-xs text-[#E8D2A6]">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-[#C6A66B]" />
                  <span>
                    Exceeds {db.settings.staleThresholdMinutes}-minute freshness window.
                  </span>
                </div>
              )}

              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-6">
                  <span className="mb-1.5 block font-heading text-[11px] font-semibold tracking-wider text-[#9EA7AC] uppercase">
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
                        className={`tactile-btn rounded-lg border px-3 py-2 font-heading text-xs font-semibold transition-colors ${
                          draftStatus === opt.value
                            ? opt.activeCls
                            : 'border-white/10 bg-[#111416] text-[#A6B0B5] hover:text-white'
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
                    className="mb-1.5 block font-heading text-[11px] font-semibold tracking-wider text-[#9EA7AC] uppercase"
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
                    className="w-full rounded-lg border border-white/12 bg-[#111416] px-3 py-2 text-xs text-white focus:border-[#56C8D8] focus:outline-none"
                  />
                </div>

                <div className="lg:col-span-2">
                  <button
                    type="button"
                    onClick={() => handleRequestUpdate(area)}
                    className={`tactile-btn inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-2 font-heading text-xs font-bold ${
                      hasChanged
                        ? 'bg-[#56C8D8] text-[#111416]'
                        : 'border border-white/15 bg-[#111416] text-white hover:border-[#56C8D8]'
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
        title="Confirm Availability Update"
        description="Confirming will update the Student Portal immediately and log this check."
        confirmLabel="Confirm Status Update"
        details={
          pendingConfirm && (
            <div className="space-y-1.5">
              <div>
                <span>Study Area:</span> <strong>{pendingConfirm.area.name}</strong>
              </div>
              <div>
                <span>New Status:</span> <strong>{pendingConfirm.nextStatus}</strong>
              </div>
              <div>
                <span>Recorded By:</span>{' '}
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
