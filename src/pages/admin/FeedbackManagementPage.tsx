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
    if (status === 'Pending') return 'border-[#C5A46D]/45 bg-[#C5A46D]/15 text-[#C5A46D]';
    if (status === 'Reviewed') return 'border-[#DCE7DC]/35 bg-[#DCE7DC]/12 text-[#DCE7DC]';
    return 'border-[#39A879]/40 bg-[#39A879]/15 text-[#39A879]';
  };

  return (
    <div className="animate-page-enter space-y-5">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-[10px] font-semibold tracking-widest text-[#C5A46D] uppercase">
            Student Reports
          </span>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#F7F5EF]">
            Feedback Management
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'Pending', 'Reviewed', 'Resolved'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                statusFilter === st
                  ? 'bg-[#C5A46D] text-[#193B32]'
                  : 'border border-white/10 bg-[#1B2C26] text-[#DCE7DC]/80 hover:text-white'
              }`}
            >
              {st === 'all' ? `All (${db.feedback.length})` : st}
            </button>
          ))}
        </div>
      </div>

      <div className="ql-admin-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-[#101D19]/70 text-[11px] font-semibold tracking-wider text-[#DCE7DC]/65 uppercase">
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Study Area</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Message</th>
                <th className="px-4 py-3">Submitted</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-[#9EA7AC]">
                    <MessageSquare className="mx-auto mb-2 h-6 w-6" />
                    No feedback records found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.03]">
                    <td className="px-4 py-3.5 font-semibold text-[#C5A46D] tabular-nums">
                      {item.id}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-white">{item.areaName}</td>
                    <td className="px-4 py-3.5 text-[#A6B0B5]">{item.category}</td>
                    <td className="max-w-xs px-4 py-3.5 text-[#D7DDE0]">
                      <p className="line-clamp-2">{item.description}</p>
                    </td>
                    <td className="px-4 py-3.5 text-[#9EA7AC] tabular-nums">
                      {formatTimestamp(item.submittedAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded border px-2 py-0.5 font-heading text-[11px] font-bold ${badgeClass(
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
                        className="inline-flex items-center gap-1 rounded-xl border border-white/12 bg-[#101D19] px-3 py-1.5 text-[11px] font-semibold text-[#C5A46D] hover:border-[#C5A46D]"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedFeedback(null)}
        >
          <div
            className="animate-modal-in w-full max-w-lg rounded-2xl border border-white/15 bg-[#192D27] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div>
                <h2 className="font-heading text-base font-bold text-white">
                  Feedback {selectedFeedback.id}
                </h2>
                <p className="text-xs text-[#9EA7AC]">
                  {selectedFeedback.areaName} · {selectedFeedback.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFeedback(null)}
                className="rounded-lg p-1 text-[#A6B0B5] hover:text-white"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 px-6 py-4 text-xs">
              <div className="flex items-center justify-between text-[#9EA7AC]">
                <span>Submitted: {formatTimestamp(selectedFeedback.submittedAt)}</span>
                {selectedFeedback.rating !== null && (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#C6A66B]">
                    <Star className="h-3.5 w-3.5 fill-[#C6A66B]" />
                    {selectedFeedback.rating}/5
                  </span>
                )}
              </div>

              <div className="rounded-xl border border-white/10 bg-[#111416] p-4 text-sm text-[#F5F2EA]">
                {selectedFeedback.description}
              </div>

              <div>
                <label
                  htmlFor="internal-note"
                  className="mb-1.5 block font-heading text-xs font-semibold text-[#D7DDE0]"
                >
                  Internal Staff Note
                </label>
                <textarea
                  id="internal-note"
                  rows={3}
                  value={internalNote}
                  onChange={(e) => setInternalNote(e.target.value)}
                  placeholder="Record verification action taken..."
                  className="w-full rounded-xl border border-white/12 bg-[#111416] px-3 py-2 text-xs text-white focus:border-[#56C8D8] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 rounded-b-2xl border-t border-white/10 bg-[#161A1D] px-6 py-3.5">
              <button
                type="button"
                onClick={() => setSelectedFeedback(null)}
                className="rounded-lg border border-white/12 px-3.5 py-1.5 font-heading text-xs text-[#A6B0B5]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleAction('Reviewed')}
                className="rounded-lg border border-[#56C8D8]/40 bg-[#56C8D8]/15 px-3.5 py-1.5 font-heading text-xs font-semibold text-[#56C8D8]"
              >
                Mark Reviewed
              </button>
              <button
                type="button"
                onClick={() => handleAction('Resolved')}
                className="inline-flex items-center gap-1 rounded-lg bg-[#39A879] px-4 py-1.5 font-heading text-xs font-bold text-white"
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
