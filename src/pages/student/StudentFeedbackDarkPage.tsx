import React, { useState } from 'react';
import { ExactSidebar } from '../../components/Dashboard/ExactSidebar';
import { ExactHeader } from '../../components/Dashboard/ExactHeader';
import { CheckCircle2, Send, Star, AlertCircle } from 'lucide-react';
import { useStudySpace } from '../../context/StudySpaceContext';

export const StudentFeedbackDarkPage: React.FC = () => {
  const { db, submitFeedback } = useStudySpace();
  const areaId = db.areas[0]?.id || 'area-1';
  const [category, setCategory] = useState<'Incorrect availability information' | 'Unclear zone label' | 'Facility information issue' | 'Location information issue' | 'Other'>('Facility information issue');
  const [seatNumber, setSeatNumber] = useState('A03');
  const [description, setDescription] = useState('');
  const [rating, setRating] = useState<number | null>(5);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim().length < 5) {
      setError('Please provide a brief note (at least 5 characters).');
      return;
    }
    setError(null);
    submitFeedback({
      areaId,
      category,
      description: `[Seat ${seatNumber}] ${description}`,
      rating,
    });
    setSubmitted(true);
    setTimeout(() => {
      setDescription('');
      setSubmitted(false);
    }, 4000);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#070D1E] text-slate-100 font-sans">
      <div className="hidden lg:block w-[320px] shrink-0 h-full">
        <ExactSidebar />
      </div>

      <div className="flex-1 h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col justify-between">
        <div className="max-w-[1000px] w-full mx-auto space-y-6">
          <ExactHeader />

          <div>
            <h2 className="font-heading font-extrabold text-2xl text-white">
              Student Feedback &amp; Issue Reporting
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Help library staff maintain accurate seat facilities, quiet zones, and power outlets.
            </p>
          </div>

          <div className="p-6 rounded-3xl border border-[#192C50] bg-[#0A152E] shadow-xl">
            {submitted ? (
              <div className="text-center py-12 space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto text-2xl">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-white">Feedback Submitted!</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Thank you for helping keep the LPU Library seat finder reliable for fellow students. Staff has logged your report.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                      Feedback Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as any)}
                      className="w-full p-2.5 rounded-xl bg-[#081224] border border-[#1E3255] text-white text-xs font-semibold focus:outline-none focus:border-blue-500"
                    >
                      <option value="Facility information issue">Facility information issue (Power / Wi-Fi)</option>
                      <option value="Incorrect availability information">Incorrect availability information</option>
                      <option value="Unclear zone label">Unclear zone label / Noise issue</option>
                      <option value="Location information issue">Location information issue</option>
                      <option value="Other">Other suggestion / comment</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                      Seat Identifier (Optional)
                    </label>
                    <input
                      type="text"
                      value={seatNumber}
                      onChange={(e) => setSeatNumber(e.target.value)}
                      placeholder="e.g. A03, B06, C01"
                      className="w-full p-2.5 rounded-xl bg-[#081224] border border-[#1E3255] text-white text-xs font-semibold focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Description &amp; Details
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe what you observed (e.g. power socket on Seat A03 loose, or noise in silent zone)..."
                    className="w-full p-3 rounded-xl bg-[#081224] border border-[#1E3255] text-white text-xs leading-relaxed focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>

                {/* Rating */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Study Space Experience Rating
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className={`p-1.5 rounded-lg border transition-all ${
                          rating && rating >= star
                            ? 'text-amber-400 border-amber-400/40 bg-amber-400/10'
                            : 'text-slate-600 border-white/5 bg-white/[0.02]'
                        }`}
                      >
                        <Star className={`w-4 h-4 ${rating && rating >= star ? 'fill-amber-400' : ''}`} />
                      </button>
                    ))}
                    <span className="text-xs text-slate-400 ml-2">
                      {rating === 5 ? '5/5 — Excellent Focus' : `${rating}/5`}
                    </span>
                  </div>
                </div>

                {error && (
                  <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    className="py-2.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Anonymous Report</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
