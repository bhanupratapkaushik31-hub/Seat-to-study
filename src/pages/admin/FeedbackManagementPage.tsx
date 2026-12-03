import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, MessageSquare, Star, X } from 'lucide-react';
import { useStudySpace } from '../../context/StudySpaceContext';
import type { FeedbackStatus, StudentFeedback } from '../../types/studySpace';
import { formatTimestamp } from '../../utils/formatters';

export const FeedbackManagementPage: React.FC = () => {
  const { db, updateFeedback } = useStudySpace();
  const [statusFilter, setStatusFilter] = useState<'all' | FeedbackStatus>('all');
  const [selectedFeedback, setSelectedFeedback] = useState<StudentFeedback | null>(null);
  const [internalNote, setInternalNote] = useState('');

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return db.feedback;
    return db.feedback.filter((f) => f.status === statusFilter);
  }, [db.feedback, statusFilter]);

  const openModal = (item: StudentFeedback) => {
    setSelectedFeedback(item);
    setInternalNote(item.internalNote || '');
  };

  const handleAction = (nextStatus: FeedbackStatus) => {
    if (!selectedFeedback) return;
    updateFeedback(selectedFeedback.id, {
      status: nextStatus,
      internalNote,
    });
    setSelectedFeedback(null);
  };

  const badgeClass = (status: FeedbackStatus) => {
    if (status === 'Pending') return 'border-[#F0B95C] bg-[#FFF5E2] text-[#946312]';
    if (status === 'Reviewed') return 'border-[#A9D8F2] bg-[#E6F3FC] text-[#356B91]';
    return 'border-[#A9DDBD] bg-[#E5F7EE] text-[#216643]';
  };

  return (
    <div className="animate-page-enter space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-2xl font-black text-[#283746]">Feedback Management</h1>
          <p className="text-xs text-[#5C6F82]">
            Review anonymous student reports regarding availability accuracy, noise, or facilities.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'Pending', 'Reviewed', 'Resolved'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3.5 py-1.5 font-heading text-xs font-extrabold transition-colors ${
                statusFilter === st
                  ? 'bg-[#356B91] text-white'
                  : 'border border-[#DCE7F2] bg-white text-[#5C6F82] hover:text-[#283746]'
              }`}
            >
              {st === 'all' ? `All (${db.feedback.length})` : st}
            </button>
          ))}
        </div>
      </div>

      <div className="cozy-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5EEF6] bg-[#FAFBFD] text-[11px] font-bold tracking-wider text-[#687A8D] uppercase">
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Study Area</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Message</th>
                <th className="px-4 py-3">Submitted</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4F9]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-[#5C6F82]">
                    <MessageSquare className="mx-auto mb-2 h-6 w-6 text-[#94A3B8]" />
                    <p className="font-heading font-bold text-[#283746]">No feedback records found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F7FBFF]">
                    <td className="px-4 py-3.5 font-heading font-extrabold text-[#356B91] tabular-nums">
                      {item.id}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#283746]">{item.areaName}</td>
                    <td className="px-4 py-3.5 text-[#5C6F82]">{item.category}</td>
                    <td className="max-w-xs px-4 py-3.5 text-[#283746]">
                      <p className="line-clamp-2">{item.description}</p>
                    </td>
                    <td className="px-4 py-3.5 text-[#5C6F82] tabular-nums">
                      {formatTimestamp(item.submittedAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 font-heading text-[11px] font-extrabold ${badgeClass(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openModal(item)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#DCE7F2] bg-white px-3 py-1.5 font-heading text-[11px] font-extrabold text-[#356B91] hover:bg-[#EDF6FC]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Review</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedFeedback && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#283746]/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedFeedback(null)}
        >
          <div
            className="animate-modal-in w-full max-w-lg rounded-3xl border-2 border-[#DCE7F2] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EEF4F9] px-6 py-4">
              <div>
                <h2 className="font-heading text-lg font-black text-[#283746]">
                  Feedback {selectedFeedback.id}
                </h2>
                <p className="text-xs text-[#5C6F82]">
                  {selectedFeedback.areaName} · {selectedFeedback.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFeedback(null)}
                className="rounded-xl bg-[#F4F9FD] p-1.5 text-[#5C6F82]"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 px-6 py-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[#5C6F82]">
                <span>Submitted: {formatTimestamp(selectedFeedback.submittedAt)}</span>
                {selectedFeedback.rating !== null && (
                  <span className="inline-flex items-center gap-1 font-bold text-[#283746]">
                    <Star className="h-3.5 w-3.5 fill-[#F0B95C] text-[#F0B95C]" />
                    Rating: {selectedFeedback.rating}/5
                  </span>
                )}
              </div>

              <div className="rounded-2xl border border-[#E5EEF6] bg-[#FAFBFD] p-4 text-sm text-[#283746]">
                {selectedFeedback.description}
              </div>

              <div>
                <label
                  htmlFor="internal-note"
                  className="mb-1.5 block font-heading text-xs font-extrabold text-[#283746]"
                >
                  Internal Staff Note
                </label>
                <textarea
                  id="internal-note"
                  rows={3}
                  value={internalNote}
                  onChange={(e) => setInternalNote(e.target.value)}
                  placeholder="Record verification action taken..."
                  className="w-full rounded-2xl border border-[#DCE7F2] bg-[#FAFBFD] px-3.5 py-2 text-xs text-[#283746] focus:border-[#356B91] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#EEF4F9] bg-[#FAFBFD] px-6 py-3.5 rounded-b-3xl">
              <button
                type="button"
                onClick={() => setSelectedFeedback(null)}
                className="rounded-xl border border-[#DCE7F2] bg-white px-3.5 py-1.5 font-heading text-xs font-bold text-[#5C6F82]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleAction('Reviewed')}
                className="rounded-xl border-2 border-[#356B91] bg-white px-3.5 py-1.5 font-heading text-xs font-extrabold text-[#356B91]"
              >
                Mark Reviewed
              </button>
              <button
                type="button"
                onClick={() => handleAction('Resolved')}
                className="inline-flex items-center gap-1 rounded-xl bg-[#56B985] px-4 py-1.5 font-heading text-xs font-extrabold text-white"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Mark Resolved</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
