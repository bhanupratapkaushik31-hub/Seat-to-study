import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Clock, Info, ShieldCheck } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { STATUS_DESCRIPTIONS } from '../../utils/formatters';
import { useStudySpace } from '../../context/StudySpaceContext';
import type { AvailabilityStatus } from '../../types/studySpace';

const ORDERED_STATUSES: AvailabilityStatus[] = ['Available', 'Moderate', 'Busy', 'Not Checked'];

export const HowAvailabilityWorksPage: React.FC = () => {
  const { db } = useStudySpace();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="border-b border-[#E1E6EB] pb-4">
        <h1 className="font-heading text-2xl font-semibold text-[#17324D]">
          How Availability Works
        </h1>
        <p className="mt-1 text-sm text-[#687586]">
          Transparent area-level availability indicators without sensors, cameras, or false
          real-time promises.
        </p>
      </div>

      {/* Status Definitions */}
      <section className="rounded-md border border-[#E1E6EB] bg-white p-6">
        <h2 className="font-heading text-base font-semibold text-[#17324D]">
          Area-Level Availability Labels
        </h2>
        <p className="mt-1 text-xs text-[#687586]">
          Each label describes an entire study zone rather than exact free-seat counts.
        </p>

        <div className="mt-4 divide-y divide-[#E1E6EB] border-t border-[#E1E6EB]">
          {ORDERED_STATUSES.map((status) => (
            <div
              key={status}
              className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-[160px]">
                <StatusBadge status={status} />
              </div>
              <p className="flex-1 text-sm text-[#202B36]">
                {STATUS_DESCRIPTIONS[status].shortDesc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Design Principles Behind Availability */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="rounded-md border border-[#E1E6EB] bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#17324D]">
            <Clock className="h-4 w-4 text-[#416784]" aria-hidden="true" />
            <span>Last-Checked Timestamp</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#687586]">
            Every availability status (except <em>Not Checked</em>) displays the exact date and time
            a library staff member recorded the check. If no recent verification exists, the label
            shows <strong>Not Checked</strong> rather than guessing.
          </p>
        </section>

        <section className="rounded-md border border-[#E1E6EB] bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#17324D]">
            <AlertTriangle className="h-4 w-4 text-[#B98536]" aria-hidden="true" />
            <span>Stale Information Warning</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#687586]">
            In this prototype, if an area has not been updated for more than{' '}
            <strong className="text-[#202B36]">{db.settings.staleThresholdMinutes} minutes</strong>,
            a visible <em>Stale update</em> badge warns students not to treat older observations as
            current occupancy.
          </p>
        </section>

        <section className="rounded-md border border-[#E1E6EB] bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#17324D]">
            <ShieldCheck className="h-4 w-4 text-[#3E8064]" aria-hidden="true" />
            <span>Privacy-First &amp; Low-Cost</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#687586]">
            Study Space Finder avoids seat-level sensors, facial recognition, and student tracking.
            Library staff or supervisors update area status manually in seconds via the Admin
            Portal.
          </p>
        </section>

        <section className="rounded-md border border-[#E1E6EB] bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#17324D]">
            <Info className="h-4 w-4 text-[#416784]" aria-hidden="true" />
            <span>No Seat Booking</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#687586]">
            Reservation systems introduce no-shows, complex enforcement, and staff overhead. This
            platform focuses strictly on discovery, zone clarity, and same-type alternatives.
          </p>
        </section>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E1E6EB] bg-white p-5">
        <span className="text-xs text-[#687586]">
          Ready to browse spaces or check current demonstration updates?
        </span>
        <div className="flex gap-2">
          <Link
            to="/student/spaces"
            className="rounded bg-[#17324D] px-4 py-2 text-xs font-medium text-white hover:bg-[#10253A]"
          >
            Browse All Spaces
          </Link>
          <Link
            to="/student/feedback"
            className="rounded border border-[#E1E6EB] bg-white px-4 py-2 text-xs font-medium text-[#202B36] hover:bg-[#F7F8FA]"
          >
            Report Inaccurate Status
          </Link>
        </div>
      </div>
    </div>
  );
};
