import React, { useState } from 'react';
import { CheckCircle2, MessageSquarePlus, Send, Star, AlertCircle } from 'lucide-react';
import { CozyStudentShell } from '../../components/cozy/CozyStudentShell';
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
      setError('Please pick a study area.');
      return;
    }
    if (description.trim().length < 6) {
      setError('Please add a brief note (at least 6 characters) so library staff can help.');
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
    <CozyStudentShell>
      <div className="animate-page-enter space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-black text-[#283746]">
            Library Feedback &amp; Reporting
          </h1>
          <p className="text-xs text-[#5C6F82]">
            Spot an outdated status, loose power socket, or unclear zone sign? Let library staff know anonymously.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Submission Form */}
          <div className="cozy-card p-6 lg:col-span-7">
            {submitted ? (
              <div className="py-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#A9DDBD] text-[#216643]">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="mt-3 font-heading text-xl font-black text-[#283746]">
                  Thank you for helping fellow explorers!
                </h2>
                <p className="mx-auto mt-1 max-w-sm text-xs text-[#5C6F82]">
                  Your anonymous report has been logged for Library Staff review in the Admin Portal.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="tactile-btn mt-5 rounded-2xl bg-[#356B91] px-5 py-2.5 font-heading text-xs font-extrabold text-white"
                >
                  Send Another Note
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block font-heading text-xs font-extrabold text-[#283746]">
                      Study Area
                    </label>
                    <select
                      value={areaId}
                      onChange={(e) => setAreaId(e.target.value)}
                      className="w-full rounded-2xl border border-[#DCE7F2] bg-[#FAFBFD] px-3.5 py-2.5 text-xs font-semibold text-[#283746] focus:border-[#356B91] focus:bg-white focus:outline-none"
                    >
                      {db.areas.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} ({a.mapZoneCode})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block font-heading text-xs font-extrabold text-[#283746]">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                      className="w-full rounded-2xl border border-[#DCE7F2] bg-[#FAFBFD] px-3.5 py-2.5 text-xs font-semibold text-[#283746] focus:border-[#356B91] focus:bg-white focus:outline-none"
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
                  <label className="mb-1.5 block font-heading text-xs font-extrabold text-[#283746]">
                    Seat Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={seatCode}
                    onChange={(e) => setSeatCode(e.target.value)}
                    placeholder="e.g. A03, B06"
                    className="w-full rounded-2xl border border-[#DCE7F2] bg-[#FAFBFD] px-3.5 py-2 text-xs font-semibold text-[#283746] focus:border-[#356B91] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-heading text-xs font-extrabold text-[#283746]">
                    What did you notice?
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Share details so staff can verify or fix this area..."
                    className="w-full resize-none rounded-2xl border border-[#DCE7F2] bg-[#FAFBFD] p-3.5 text-xs text-[#283746] focus:border-[#356B91] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <span className="mb-1.5 block font-heading text-xs font-extrabold text-[#283746]">
                    Experience Rating
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRating(s)}
                        className={`rounded-xl border p-2 transition-colors ${
                          rating && rating >= s
                            ? 'border-[#FFE69A] bg-[#FFF5E6] text-[#E59D2C]'
                            : 'border-[#E6EEF6] bg-white text-[#CBD5E1]'
                        }`}
                      >
                        <Star className={`h-4 w-4 ${rating && rating >= s ? 'fill-[#F0B95C]' : ''}`} />
                      </button>
                    ))}
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 rounded-xl border border-[#E87979]/50 bg-[#FFF0F0] p-2.5 text-xs font-semibold text-[#B44141]">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="tactile-btn inline-flex items-center gap-2 rounded-2xl bg-[#356B91] px-6 py-2.5 font-heading text-xs font-extrabold text-white shadow-sm hover:bg-[#2A5778]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Submit Feedback</span>
                </button>
              </form>
            )}
          </div>

          {/* Track Submitted Feedback */}
          <div className="cozy-card p-6 lg:col-span-5">
            <div className="mb-3 flex items-center gap-2">
              <MessageSquarePlus className="h-4 w-4 text-[#356B91]" />
              <h2 className="font-heading text-base font-black text-[#283746]">
                Recent Community Reports ({db.feedback.length})
              </h2>
            </div>

            <div className="max-h-[400px] space-y-2.5 overflow-y-auto pr-1">
              {db.feedback.map((item) => {
                const area = db.areas.find((a) => a.id === item.areaId);
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#E6EEF6] bg-[#FAFBFD] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading font-extrabold text-[#283746]">
                        {area?.name || 'Study Area'}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-heading text-[10px] font-extrabold ${
                          item.status === 'Resolved'
                            ? 'bg-[#A9DDBD] text-[#216643]'
                            : item.status === 'Reviewed'
                              ? 'bg-[#A9D8F2] text-[#283746]'
                              : 'bg-[#FFE69A] text-[#6B4B10]'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] font-semibold text-[#356B91]">{item.category}</p>
                    <p className="mt-1 text-[11px] text-[#5C6F82]">{item.description}</p>
                    <p className="mt-1 text-[10px] text-[#8595A6]">
                      {formatTimestamp(item.submittedAt)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </CozyStudentShell>
  );
};
