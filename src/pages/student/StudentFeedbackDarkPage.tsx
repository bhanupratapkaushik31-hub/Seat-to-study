import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, MessageSquarePlus, Send, Star } from 'lucide-react';
import { ArchitecturalStudentShell } from '../../components/architectural/ArchitecturalStudentShell';
import { useStudySpace } from '../../context/StudySpaceContext';
import type { FeedbackCategory } from '../../types/studySpace';
import { formatTimestamp } from '../../utils/formatters';

const CATEGORIES: FeedbackCategory[] = [
  'Incorrect availability information',
  'Unclear zone label',
  'Facility information issue',
  'Location information issue',
  'Other',
];

export const StudentFeedbackDarkPage: React.FC = () => {
  const { db, submitFeedback } = useStudySpace();
  const [areaId, setAreaId] = useState(db.areas[0]?.id || '');
  const [category, setCategory] = useState<FeedbackCategory>('Facility information issue');
  const [seatCode, setSeatCode] = useState('');
  const [description, setDescription] = useState('');
  const [rating, setRating] = useState<number | null>(5);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!areaId) {
      setError('Please select a study area.');
      return;
    }
    if (description.trim().length < 6) {
      setError('Please enter at least 6 characters.');
      return;
    }
    setError('');
    submitFeedback({
      areaId,
      category,
      description: seatCode.trim() ? `[Seat ${seatCode.trim()}] ${description}` : description,
      rating,
    });
    setSubmitted(true);
    setDescription('');
    setSeatCode('');
  };

  return (
    <ArchitecturalStudentShell>
      <div className="animate-page-enter space-y-6">
        <div className="border-b border-[#E5E0D5] pb-5">
          <span className="text-[11px] font-semibold tracking-widest text-[#C5A46D] uppercase">
            Facility &amp; Occupancy Feedback
          </span>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#193B32] sm:text-4xl">
            Library Feedback
          </h1>
          <p className="mt-1 text-sm text-[#777B75]">
            Share observations about seat availability, lighting, power outlets, or acoustic comfort.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="ql-surface p-6 lg:col-span-7">
            {submitted ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#193B32]" />
                <h2 className="mt-3 font-editorial text-2xl font-semibold text-[#193B32]">
                  Feedback Logged
                </h2>
                <p className="mt-1 text-xs text-[#777B75]">
                  Thank you. Library operations staff can review your anonymous report immediately.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="tactile-btn mt-4 rounded-xl bg-[#193B32] px-5 py-2.5 text-xs font-semibold text-[#F7F5EF]"
                >
                  Submit Another Report
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#193B32]">
                      Study Area
                    </label>
                    <select
                      value={areaId}
                      onChange={(e) => setAreaId(e.target.value)}
                      className="w-full rounded-xl border border-[#E5E0D5] bg-[#F7F5EF] px-3 py-2 text-xs font-medium text-[#193B32] focus:border-[#193B32] focus:bg-white focus:outline-none"
                    >
                      {db.areas.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} ({a.mapZoneCode})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#193B32]">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                      className="w-full rounded-xl border border-[#E5E0D5] bg-[#F7F5EF] px-3 py-2 text-xs font-medium text-[#193B32] focus:border-[#193B32] focus:bg-white focus:outline-none"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#193B32]">
                    Seat Identifier (Optional)
                  </label>
                  <input
                    type="text"
                    value={seatCode}
                    onChange={(e) => setSeatCode(e.target.value)}
                    placeholder="e.g. A03, B06"
                    className="w-full rounded-xl border border-[#E5E0D5] bg-[#F7F5EF] px-3 py-2 text-xs text-[#193B32] focus:border-[#193B32] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#193B32]">
                    Observations
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe occupancy mismatch, power issue, or lighting feedback..."
                    className="w-full resize-none rounded-xl border border-[#E5E0D5] bg-[#F7F5EF] p-3 text-xs text-[#193B32] focus:border-[#193B32] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-[#193B32]">
                    Environment Rating
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRating(s)}
                        className={`rounded-xl border p-2 ${
                          rating && rating >= s
                            ? 'border-[#C5A46D] bg-[#F7F5EF] text-[#C5A46D]'
                            : 'border-[#E5E0D5] bg-white text-[#D6D3CC]'
                        }`}
                      >
                        <Star className={`h-4 w-4 ${rating && rating >= s ? 'fill-[#C5A46D]' : ''}`} />
                      </button>
                    ))}
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 rounded-xl border border-[#C87972]/50 bg-[#C87972]/12 p-2.5 text-xs text-[#9F4F49]">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="tactile-btn inline-flex items-center gap-2 rounded-xl bg-[#193B32] px-5 py-2.5 text-xs font-semibold text-[#F7F5EF] hover:bg-[#30483B]"
                >
                  <Send className="h-3.5 w-3.5 text-[#C5A46D]" />
                  <span>Submit Feedback</span>
                </button>
              </form>
            )}
          </section>

          <aside className="ql-surface p-6 lg:col-span-5">
            <div className="mb-3 flex items-center gap-2 border-b border-[#EFECE4] pb-3">
              <MessageSquarePlus className="h-4 w-4 text-[#C5A46D]" />
              <h2 className="font-editorial text-xl font-semibold text-[#193B32]">
                Recent Reports ({db.feedback.length})
              </h2>
            </div>

            <div className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
              {db.feedback.map((item) => {
                const area = db.areas.find((a) => a.id === item.areaId);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#EFECE4] bg-[#F7F5EF] p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#193B32]">
                        {area?.name || 'Study Area'}
                      </span>
                      <span className="rounded-full border border-[#E5E0D5] bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#30483B]">
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] font-semibold text-[#C5A46D]">{item.category}</p>
                    <p className="mt-1 text-[11px] text-[#30483B]">{item.description}</p>
                    <p className="mt-1 text-[10px] text-[#777B75]">
                      {formatTimestamp(item.submittedAt)}
                    </p>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </ArchitecturalStudentShell>
  );
};
