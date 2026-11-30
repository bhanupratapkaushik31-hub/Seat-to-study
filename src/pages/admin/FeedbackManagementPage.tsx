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
    if (status === 'Pending') {
      return 'border-[#B98536]/35 bg-[#B98536]/10 text-[#8D6220]';
    }
    if (status === 'Reviewed') {
      return 'border-[#416784]/30 bg-[#416784]/10 text-[#2E4D66]';
    }
    return 'border-[#3E8064]/30 bg-[#3E8064]/10 text-[#2D614B]';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E1E6EB] pb-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-[#17324D]">
            Feedback Management
          </h1>
          <p className="mt-1 text-sm text-[#687586]">
            Review anonymous student reports regarding availability accuracy, zone labels, or
            facilities.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'Pending', 'Reviewed', 'Resolved'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded border px-3 py-1.5 text-xs font-medium ${
                statusFilter === st
                  ? 'border-[#17324D] bg-[#17324D] text-white'
                  : 'border-[#E1E6EB] bg-white text-[#687586] hover:text-[#202B36]'
              }`}
            >
              {st === 'all' ? `All (${db.feedback.length})` : st}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-md border border-[#E1E6EB] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E1E6EB] bg-[#F7F8FA] text-[11px] font-semibold uppercase tracking-wider text-[#687586]">
                <th className="px-4 py-3">Feedback ID</th>
                <th className="px-4 py-3">Study Area</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Message</th>
                <th className="px-4 py-3">Submission Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E1E6EB]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-[#687586]">
                    <MessageSquare className="mx-auto mb-2 h-6 w-6 text-[#858D98]" />
                    <p className="font-medium text-[#202B36]">No feedback records found</p>
                    <p className="mt-1 text-xs">
                      Reports submitted from the Student Portal appear here automatically.
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F7F8FA]/60">
                    <td className="px-4 py-3.5 font-semibold text-[#17324D] tabular-nums">
                      {item.id}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#202B36]">{item.areaName}</td>
                    <td className="px-4 py-3.5 text-[#687586]">{item.category}</td>
                    <td className="max-w-xs px-4 py-3.5 text-[#202B36]">
                      <p className="line-clamp-2">{item.description}</p>
                    </td>
                    <td className="px-4 py-3.5 text-[#687586] tabular-nums">
                      {formatTimestamp(item.submittedAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded border px-2 py-0.5 text-[11px] font-medium ${badgeClass(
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
                        className="inline-flex items-center gap-1 rounded border border-[#E1E6EB] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#17324D] hover:bg-[#F7F8FA]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Open</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Feedback Review Modal */}
      {selectedFeedback && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#202B36]/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fb-modal-title"
          onClick={() => setSelectedFeedback(null)}
        >
          <div
            className="animate-modal-in w-full max-w-lg rounded-md border border-[#E1E6EB] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E1E6EB] px-5 py-4">
              <div>
                <h2 id="fb-modal-title" className="text-base font-semibold text-[#17324D]">
                  Feedback {selectedFeedback.id}
                </h2>
                <p className="text-xs text-[#687586]">
                  {selectedFeedback.areaName} · {selectedFeedback.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFeedback(null)}
                className="rounded p-1 text-[#687586] hover:bg-[#F7F8FA]"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 px-5 py-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[#687586]">
                <span>Submitted: {formatTimestamp(selectedFeedback.submittedAt)}</span>
                {selectedFeedback.rating !== null && (
                  <span className="inline-flex items-center gap-1 font-medium text-[#202B36]">
                    <Star className="h-3.5 w-3.5 text-[#B98536]" />
                    Rating: {selectedFeedback.rating}/5
                  </span>
                )}
              </div>

              <div className="rounded border border-[#E1E6EB] bg-[#F7F8FA] p-3.5 text-sm text-[#202B36]">
                {selectedFeedback.description}
              </div>

              <div>
                <label
                  htmlFor="internal-note"
                  className="mb-1.5 block text-xs font-semibold text-[#202B36]"
                >
                  Internal Staff Note
                </label>
                <textarea
                  id="internal-note"
                  rows={3}
                  value={internalNote}
                  onChange={(e) => setInternalNote(e.target.value)}
                  placeholder="Record verification action taken or follow-up notes..."
                  className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-xs text-[#202B36] focus:border-[#17324D] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#E1E6EB] bg-[#F7F8FA] px-5 py-3">
              <button
                type="button"
                onClick={() => setSelectedFeedback(null)}
                className="rounded border border-[#E1E6EB] bg-white px-3 py-1.5 text-xs font-medium text-[#687586] hover:bg-[#F7F8FA]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleAction('Reviewed')}
                className="rounded border border-[#17324D] bg-white px-3.5 py-1.5 text-xs font-medium text-[#17324D] hover:bg-[#17324D]/5"
              >
                Mark as Reviewed
              </button>
              <button
                type="button"
                onClick={() => handleAction('Resolved')}
                className="inline-flex items-center gap-1 rounded bg-[#3E8064] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#2F644D]"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Mark as Resolved
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
