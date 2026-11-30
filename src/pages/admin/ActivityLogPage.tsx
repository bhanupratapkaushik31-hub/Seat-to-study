import React, { useMemo, useState } from 'react';
import { History } from 'lucide-react';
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

export const ActivityLogPage: React.FC = () => {
  const { db } = useStudySpace();
  const [actionFilter, setActionFilter] = useState<'all' | ActivityActionType>('all');

  const filtered = useMemo(() => {
    if (actionFilter === 'all') return db.activityLog;
    return db.activityLog.filter((item) => item.actionType === actionFilter);
  }, [db.activityLog, actionFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E1E6EB] pb-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-[#17324D]">Activity Log</h1>
          <p className="mt-1 text-sm text-[#687586]">
            Chronological record of status updates, area changes, and feedback actions.
          </p>
        </div>

        <div>
          <label htmlFor="log-filter" className="mr-2 text-xs font-medium text-[#687586]">
            Event Type:
          </label>
          <select
            id="log-filter"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value as 'all' | ActivityActionType)}
            className="rounded border border-[#E1E6EB] bg-white px-3 py-1.5 text-xs font-medium text-[#202B36] focus:border-[#17324D] focus:outline-none"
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

      <div className="overflow-hidden rounded-md border border-[#E1E6EB] bg-white">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#687586]">
            <History className="mx-auto mb-2 h-6 w-6 text-[#858D98]" />
            No activity records match the selected event filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E1E6EB] bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#687586]">
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Details</th>
                  <th className="px-4 py-3">Actor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E6EB]">
                {filtered.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#F7F8FA]/60">
                    <td className="whitespace-nowrap px-4 py-3 text-[#687586] tabular-nums">
                      {formatTimestamp(entry.timestamp)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded border border-[#E1E6EB] bg-[#F7F8FA] px-2 py-0.5 text-[11px] font-medium text-[#17324D]">
                        {ACTION_LABELS[entry.actionType]}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#202B36]">{entry.targetName}</td>
                    <td className="px-4 py-3 text-[#202B36]">
                      <div>{entry.summary}</div>
                      {entry.note && (
                        <div className="mt-0.5 text-[11px] text-[#687586]">
                          Note: {entry.note}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[#687586]">{entry.actor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
