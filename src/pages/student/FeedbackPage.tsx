import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Info, MessageSquarePlus, Star } from 'lucide-react';
import { useStudySpace } from '../../context/StudySpaceContext';
import type { FeedbackCategory, StudentFeedback } from '../../types/studySpace';

const FEEDBACK_CATEGORIES: FeedbackCategory[] = [
  'Incorrect availability information',
  'Unclear zone label',
  'Facility information issue',
  'Location information issue',
  'Other',
];

export const FeedbackPage: React.FC = () => {
  const { db, submitFeedback } = useStudySpace();
  const [searchParams] = useSearchParams();
  const paramAreaId = searchParams.get('areaId');
  const initialAreaId = paramAreaId || db.areas[0]?.id || '';

  const [areaId, setAreaId] = useState(initialAreaId);

  useEffect(() => {
    if (paramAreaId) {
      setAreaId(paramAreaId);
      setSubmittedRecord(null);
    }
  }, [paramAreaId]);
  const [category, setCategory] = useState<FeedbackCategory>('Incorrect availability information');
  const [description, setDescription] = useState('');
  const [rating, setRating] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<StudentFeedback | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!areaId) {
      setError('Please select a study area.');
      return;
    }
    if (description.trim().length < 8) {
      setError('Please enter a brief description (at least 8 characters) so staff can act on it.');
      return;
    }
    setError('');
    const record = submitFeedback({
      areaId,
      category,
      description,
      rating,
    });
    setSubmittedRecord(record);
    setDescription('');
    setRating(null);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="border-b border-[#E1E6EB] pb-4">
        <h1 className="font-heading text-2xl font-semibold text-[#17324D]">
          Report an Issue or Share Feedback
        </h1>
        <p className="mt-1 text-sm text-[#687586]">
          Help keep study-space labels, availability indicators, and facility details accurate.
        </p>
      </div>

      {/* Privacy Notice */}
      <div className="flex items-start gap-2.5 rounded-md border border-[#E1E6EB] bg-white p-4 text-xs text-[#687586]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#416784]" aria-hidden="true" />
        <p>
          <strong className="text-[#202B36]">Anonymous feedback:</strong> No student names,
          ID numbers, or personal identifiers are collected. Submitted items appear in the Library
          Admin Feedback Management queue for review.
        </p>
      </div>

      {submittedRecord ? (
        <div className="rounded-md border border-[#3E8064]/40 bg-white p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#3E8064]" aria-hidden="true" />
            <div className="space-y-2">
              <h2 className="font-heading text-lg font-semibold text-[#202B36]">
                Feedback Recorded ({submittedRecord.id})
              </h2>
              <p className="text-sm text-[#687586]">
                Thank you. Your report for{' '}
                <strong className="text-[#202B36]">{submittedRecord.areaName}</strong> under{' '}
                <strong className="text-[#202B36]">{submittedRecord.category}</strong> has been
                logged with status <strong>Pending</strong> for library staff review.
              </p>
              <div className="flex flex-wrap gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setSubmittedRecord(null)}
                  className="rounded bg-[#17324D] px-4 py-2 text-xs font-medium text-white hover:bg-[#10253A]"
                >
                  Submit Another Report
                </button>
                <Link
                  to="/student/spaces"
                  className="rounded border border-[#E1E6EB] bg-white px-4 py-2 text-xs font-medium text-[#202B36] hover:bg-[#F7F8FA]"
                >
                  Return to Study Directory
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-md border border-[#E1E6EB] bg-white p-6"
          noValidate
        >
          {error && (
            <div
              role="alert"
              className="rounded border border-[#B95B5B]/40 bg-[#B95B5B]/10 px-3.5 py-2.5 text-xs font-medium text-[#8F4040]"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="feedback-area"
              className="mb-1.5 block text-xs font-semibold text-[#202B36]"
            >
              Study Area <span className="text-[#B95B5B]">*</span>
            </label>
            <select
              id="feedback-area"
              value={areaId}
              onChange={(e) => setAreaId(e.target.value)}
              className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-sm text-[#202B36] focus:border-[#17324D] focus:bg-white focus:outline-none"
            >
              <option value="">Select a study area</option>
              {db.areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name} ({area.zoneType} · {area.availabilityStatus})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="feedback-category"
              className="mb-1.5 block text-xs font-semibold text-[#202B36]"
            >
              Feedback Category <span className="text-[#B95B5B]">*</span>
            </label>
            <select
              id="feedback-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
              className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-sm text-[#202B36] focus:border-[#17324D] focus:bg-white focus:outline-none"
            >
              {FEEDBACK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="feedback-description"
              className="mb-1.5 block text-xs font-semibold text-[#202B36]"
            >
              Feedback Description <span className="text-[#B95B5B]">*</span>
            </label>
            <textarea
              id="feedback-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what you observed on site (e.g., Quiet Reading Area is actually full, power sockets at wall desks are not working, or zone label was unclear)..."
              className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-sm text-[#202B36] placeholder-[#687586] focus:border-[#17324D] focus:bg-white focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-[#687586]">
              Do not include personal details, student IDs, or names.
            </p>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-[#202B36]">
              How helpful was the space information? (Optional)
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(rating === value ? null : value)}
                  className={`inline-flex items-center gap-1 rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
                    rating === value
                      ? 'border-[#17324D] bg-[#17324D] text-white'
                      : 'border-[#E1E6EB] bg-[#F7F8FA] text-[#202B36] hover:bg-white'
                  }`}
                >
                  <Star className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{value}</span>
                </button>
              ))}
              {rating !== null && (
                <span className="text-xs text-[#687586]">Selected {rating}/5</span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#E1E6EB] pt-4">
            <Link
              to="/student/spaces"
              className="rounded border border-[#E1E6EB] px-4 py-2 text-xs font-medium text-[#687586] hover:bg-[#F7F8FA]"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded bg-[#17324D] px-5 py-2 text-xs font-medium text-white hover:bg-[#10253A]"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Submit Feedback</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
