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
        <div className="border-b border-[#E2DDD2] pb-4">
          <span className="font-heading text-[11px] font-bold tracking-widest text-[#927A55] uppercase">
            Facility &amp; Accuracy Reporting
          </span>
          <h1 className="font-editorial text-3xl font-semibold text-[#111416]">
            Library Feedback
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="arch-surface p-6 lg:col-span-7">
            {submitted ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#39A879]" />
                <h2 className="mt-3 font-heading text-lg font-bold text-[#111416]">
                  Feedback Logged
                </h2>
                <p className="mt-1 text-xs text-[#5C666B]">
                  Thank you. Library operations staff can review your anonymous report immediately.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="tactile-btn mt-4 rounded-lg bg-[#111416] px-5 py-2 font-heading text-xs font-bold text-[#F5F2EA]"
                >
                  Submit Another Report
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block font-heading text-xs font-bold text-[#111416]">
                      Study Area
                    </label>
                    <select
                      value={areaId}
                      onChange={(e) => setAreaId(e.target.value)}
                      className="w-full rounded-lg border border-[#E2DDD2] bg-[#FAF8F3] px-3 py-2 text-xs font-medium text-[#111416] focus:border-[#927A55] focus:bg-white focus:outline-none"
                    >
                      {db.areas.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} ({a.mapZoneCode})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block font-heading text-xs font-bold text-[#111416]">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                      className="w-full rounded-lg border border-[#E2DDD2] bg-[#FAF8F3] px-3 py-2 text-xs font-medium text-[#111416] focus:border-[#927A55] focus:bg-white focus:outline-none"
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
                  <label className="mb-1.5 block font-heading text-xs font-bold text-[#111416]">
                    Seat Identifier (Optional)
                  </label>
                  <input
                    type="text"
                    value={seatCode}
                    onChange={(e) => setSeatCode(e.target.value)}
                    placeholder="e.g. A03, B06"
                    className="w-full rounded-lg border border-[#E2DDD2] bg-[#FAF8F3] px-3 py-2 text-xs text-[#111416] focus:border-[#927A55] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-heading text-xs font-bold text-[#111416]">
                    Observations
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe occupancy mismatch, power issue, or signage feedback..."
                    className="w-full resize-none rounded-lg border border-[#E2DDD2] bg-[#FAF8F3] p-3 text-xs text-[#111416] focus:border-[#927A55] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <span className="mb-1.5 block font-heading text-xs font-bold text-[#111416]">
                    Environment Rating
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRating(s)}
                        className={`rounded-lg border p-1.5 ${
                          rating && rating >= s
                            ? 'border-[#C6A66B] bg-[#FAF8F3] text-[#C6A66B]'
                            : 'border-[#E2DDD2] bg-white text-[#CBD5E1]'
                        }`}
                      >
                        <Star className={`h-4 w-4 ${rating && rating >= s ? 'fill-[#C6A66B]' : ''}`} />
                      </button>
                    ))}
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 rounded-lg border border-[#D86D6D]/50 bg-[#FDF1F1] p-2.5 text-xs text-[#B44141]">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="tactile-btn inline-flex items-center gap-2 rounded-lg bg-[#111416] px-5 py-2.5 font-heading text-xs font-bold tracking-wider text-[#F5F2EA] uppercase hover:bg-[#202629]"
                >
                  <Send className="h-3.5 w-3.5 text-[#C6A66B]" />
                  <span>Submit Feedback</span>
                </button>
              </form>
            )}
          </section>

          <aside className="arch-surface p-6 lg:col-span-5">
            <div className="mb-3 flex items-center gap-2 border-b border-[#EAE6DC] pb-3">
              <MessageSquarePlus className="h-4 w-4 text-[#927A55]" />
              <h2 className="font-heading text-base font-bold text-[#111416]">
                Submitted Reports ({db.feedback.length})
              </h2>
            </div>

            <div className="max-h-[400px] space-y-2.5 overflow-y-auto pr-1">
              {db.feedback.map((item) => {
                const area = db.areas.find((a) => a.id === item.areaId);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#EAE6DC] bg-[#FAF8F3] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading font-bold text-[#111416]">
                        {area?.name || 'Study Area'}
                      </span>
                      <span className="rounded border border-[#E2DDD2] bg-white px-2 py-0.5 font-heading text-[10px] font-bold text-[#202629]">
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] font-semibold text-[#927A55]">{item.category}</p>
                    <p className="mt-1 text-[11px] text-[#414B50]">{item.description}</p>
                    <p className="mt-1 text-[10px] text-[#6A7479]">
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
