import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  History,
  MessageSquare,
  Plus,
  Settings,
  Trash2,
} from 'lucide-react';
import { useStudySpace } from '../../context/StudySpaceContext';
import type { ActivityActionType } from '../../types/studySpace';
import { formatTimestamp } from '../../utils/formatters';

const ACTION_LABELS: Record<ActivityActionType, string> = {
  STATUS_UPDATED: 'Status Updated',
  AREA_ADDED: 'Area Added',
  AREA_EDITED: 'Area Edited',
  AREA_DELETED: 'Area Deleted',
  FEEDBACK_SUBMITTED: 'Feedback Submitted',
  FEEDBACK_UPDATED: 'Feedback Reviewed',
  SETTINGS_UPDATED: 'Settings Changed',
};

const ACTION_ICON = (t: ActivityActionType) => {
  if (t === 'STATUS_UPDATED') return { Icon: CheckCircle2, bg: 'bg-[#A9DDBD] text-[#216643]' };
  if (t === 'AREA_ADDED') return { Icon: Plus, bg: 'bg-[#A9D8F2] text-[#283746]' };
  if (t === 'AREA_EDITED') return { Icon: Edit3, bg: 'bg-[#FFE69A] text-[#7A5410]' };
  if (t === 'AREA_DELETED') return { Icon: Trash2, bg: 'bg-[#FFC9A8] text-[#9A3B3B]' };
  if (t === 'FEEDBACK_SUBMITTED' || t === 'FEEDBACK_UPDATED')
    return { Icon: MessageSquare, bg: 'bg-[#D9CBF4] text-[#533D8B]' };
  return { Icon: Settings, bg: 'bg-[#E2E8F0] text-[#475569]' };
};

export const ActivityLogPage: React.FC = () => {
  const { db } = useStudySpace();
  const [actionFilter, setActionFilter] = useState<'all' | ActivityActionType>('all');

  const filtered = useMemo(() => {
    if (actionFilter === 'all') return db.activityLog;
    return db.activityLog.filter((item) => item.actionType === actionFilter);
  }, [db.activityLog, actionFilter]);

  return (
    <div className="animate-page-enter space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-2xl font-black text-[#283746]">Activity Timeline</h1>
          <p className="text-xs text-[#5C6F82]">
            Chronological log of availability updates, area edits, and student feedback reviews.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="log-filter" className="font-heading text-xs font-bold text-[#5C6F82]">
            Filter:
          </label>
          <select
            id="log-filter"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value as 'all' | ActivityActionType)}
            className="rounded-2xl border border-[#DCE7F2] bg-white px-3.5 py-2 font-heading text-xs font-bold text-[#283746] focus:border-[#356B91] focus:outline-none"
          >
            <option value="all">All Events ({db.activityLog.length})</option>
            {Object.entries(ACTION_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="cozy-card p-5 sm:p-6">
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#5C6F82]">
            <History className="mx-auto mb-2 h-7 w-7 text-[#94A3B8]" />
            No activity records match the selected event filter.
          </div>
        ) : (
          <div className="relative space-y-4 before:absolute before:top-3 before:bottom-3 before:left-4.5 before:w-0.5 before:bg-[#E5EEF6]">
            {filtered.map((entry) => {
              const { Icon, bg } = ACTION_ICON(entry.actionType);
              return (
                <div key={entry.id} className="relative flex items-start gap-4 pl-1">
                  <span
                    className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl shadow-xs ${bg}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="flex-1 rounded-2xl border border-[#EEF4F9] bg-[#FAFBFD] p-3.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-heading font-extrabold text-[#283746]">
                          {entry.targetName}
                        </span>
                        <span className="rounded-full bg-white px-2.5 py-0.5 font-heading text-[10px] font-bold text-[#356B91]">
                          {ACTION_LABELS[entry.actionType]}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#687A8D] tabular-nums">
                        {formatTimestamp(entry.timestamp)}
                      </span>
                    </div>
                    <p className="mt-1 text-[#4D6175]">{entry.summary}</p>
                    {entry.note && (
                      <p className="mt-1 text-[11px] text-[#687A8D] italic">Note: {entry.note}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
