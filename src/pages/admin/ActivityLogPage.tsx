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
  if (t === 'STATUS_UPDATED') return { Icon: CheckCircle2, cls: 'bg-[#39A879]/20 text-[#39A879]' };
  if (t === 'AREA_ADDED') return { Icon: Plus, cls: 'bg-[#56C8D8]/20 text-[#56C8D8]' };
  if (t === 'AREA_EDITED') return { Icon: Edit3, cls: 'bg-[#C6A66B]/20 text-[#C6A66B]' };
  if (t === 'AREA_DELETED') return { Icon: Trash2, cls: 'bg-[#D86D6D]/20 text-[#D86D6D]' };
  if (t === 'FEEDBACK_SUBMITTED' || t === 'FEEDBACK_UPDATED')
    return { Icon: MessageSquare, cls: 'bg-[#56C8D8]/20 text-[#56C8D8]' };
  return { Icon: Settings, cls: 'bg-white/10 text-[#D7DDE0]' };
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
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-[#C5A46D] uppercase">
            Audit Trail
          </span>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#F7F5EF]">
            Activity Log
          </h1>
        </div>

        <select
          id="log-filter"
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value as 'all' | ActivityActionType)}
          className="rounded-xl border border-white/12 bg-[#1B2C26] px-3.5 py-2 text-xs font-semibold text-white focus:border-[#C5A46D] focus:outline-none"
        >
          <option value="all">All Events ({db.activityLog.length})</option>
          {Object.entries(ACTION_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="ql-admin-panel p-5 sm:p-6">
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#9EA7AC]">
            <History className="mx-auto mb-2 h-6 w-6" />
            No activity records match the selected event filter.
          </div>
        ) : (
          <div className="relative space-y-4 before:absolute before:top-3 before:bottom-3 before:left-4 before:w-px before:bg-white/10">
            {filtered.map((entry) => {
              const { Icon, cls } = ACTION_ICON(entry.actionType);
              return (
                <div key={entry.id} className="relative flex items-start gap-4">
                  <span
                    className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 ${cls}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="flex-1 rounded-xl border border-white/10 bg-[#101D19] p-3.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-heading font-bold text-white">
                          {entry.targetName}
                        </span>
                        <span className="rounded bg-white/10 px-2 py-0.5 font-heading text-[10px] font-semibold text-[#C6A66B]">
                          {ACTION_LABELS[entry.actionType]}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#8C969C] tabular-nums">
                        {formatTimestamp(entry.timestamp)}
                      </span>
                    </div>
                    <p className="mt-1 text-[#D3D8DC]">{entry.summary}</p>
                    {entry.note && (
                      <p className="mt-1 text-[11px] text-[#9EA7AC] italic">Note: {entry.note}</p>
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
