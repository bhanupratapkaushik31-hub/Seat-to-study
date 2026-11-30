import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  Shield,
  Users,
} from 'lucide-react';
import { DemoDataBanner } from '../components/DemoDataBanner';
import { PortalLogo } from '../components/PortalLogo';
import { useStudySpace } from '../context/StudySpaceContext';
import { useCountUp } from '../hooks/useCountUp';

export const PortalGatewayPage: React.FC = () => {
  const { db, adminSession } = useStudySpace();

  const totalAreas = useCountUp(db.areas.length);
  const availableCount = useCountUp(
    db.areas.filter((a) => a.availabilityStatus === 'Available').length
  );
  const pendingFeedback = useCountUp(
    db.feedback.filter((f) => f.status === 'Pending').length
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8FA] text-[#202B36]">
      <DemoDataBanner />

      <header className="border-b border-[#E1E6EB] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <PortalLogo subtitle="Discovering and Sharing Suitable Study Spaces" />
          <div className="hidden items-center gap-2 text-xs text-[#687586] sm:flex">
            <Building2 className="h-4 w-4 text-[#416784]" aria-hidden="true" />
            <span>Lovely Professional University · Campus Library Portal</span>
          </div>
        </div>
      </header>

      <main className="animate-page-enter mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#416784]">
            Lovely Professional University · LPU College Library
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#17324D] sm:text-4xl">
            Study Space Finder
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#687586]">
            Discover quiet individual study areas and collaborative discussion zones, compare
            facilities at a glance, and check indicative area-level availability before walking
            across library sections.
          </p>
        </div>

        {/* Two Portal Cards */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Student Portal */}
          <section
            style={{ '--stagger': 0 } as React.CSSProperties}
            className="animate-card-enter interactive-lift flex flex-col justify-between rounded-md border border-[#E1E6EB] bg-white p-6 hover:border-[#17324D]/45"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded border border-[#17324D]/20 bg-[#17324D]/5 px-2.5 py-1 text-xs font-semibold text-[#17324D]">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Primary Interface
                </span>
                <span className="text-xs text-[#687586] tabular-nums">
                  {totalAreas} sample areas · {availableCount} available
                </span>
              </div>

              <h2 className="mt-4 font-heading text-xl font-semibold text-[#202B36]">
                Student Portal
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#687586]">
                Select whether you are studying alone or in a group, compare facilities and
                last-checked statuses, view same-type alternatives when an area is busy, and report
                outdated labels.
              </p>

              <ul className="mt-4 space-y-2 text-xs text-[#687586]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#3E8064]" />
                  <span>Quiet Individual Study &amp; Group Discussion filters</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#3E8064]" />
                  <span>Instant suitability matcher &amp; pinned favorite spaces</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#3E8064]" />
                  <span>Interactive library directory &amp; print-friendly fallback</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 border-t border-[#E1E6EB] pt-5">
              <Link
                to="/student"
                className="tactile-btn group inline-flex w-full items-center justify-center gap-2 rounded bg-[#17324D] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#10253A]"
              >
                <span>Enter Student Portal</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </section>

          {/* Library Admin Portal */}
          <section
            style={{ '--stagger': 1 } as React.CSSProperties}
            className="animate-card-enter interactive-lift flex flex-col justify-between rounded-md border border-[#E1E6EB] bg-white p-6 hover:border-[#416784]/55"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded border border-[#416784]/25 bg-[#416784]/10 px-2.5 py-1 text-xs font-semibold text-[#2E4D66]">
                  <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                  Operations &amp; Staff Demo
                </span>
                <span className="text-xs text-[#687586] tabular-nums">
                  {pendingFeedback} pending feedback
                </span>
              </div>

              <h2 className="mt-4 font-heading text-xl font-semibold text-[#202B36]">
                Library Admin Portal
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#687586]">
                Simulated staff and supervisor interface for manual area-level availability updates,
                study area directory management, facility verification, and student feedback review.
              </p>

              <ul className="mt-4 space-y-2 text-xs text-[#687586]">
                <li className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-[#416784]" />
                  <span>Manual status updates with confirmation &amp; automatic timestamp</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-[#416784]" />
                  <span>Add, edit, or verify study areas, facilities, and zone rules</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-[#416784]" />
                  <span>Review student feedback &amp; inspect chronological activity log</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 border-t border-[#E1E6EB] pt-5">
              <Link
                to={adminSession?.isAuthenticated ? '/admin' : '/admin/login'}
                className="tactile-btn group inline-flex w-full items-center justify-center gap-2 rounded border border-[#17324D] bg-white px-4 py-2.5 text-sm font-medium text-[#17324D] hover:bg-[#17324D]/5"
              >
                <span>
                  {adminSession?.isAuthenticated
                    ? 'Continue to Admin Dashboard'
                    : 'Enter Library Admin Portal'}
                </span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </section>
        </div>

        {/* Key Scope & Integrity Callout */}
        <div className="mt-8 grid grid-cols-1 gap-4 rounded-md border border-[#E1E6EB] bg-white p-5 sm:grid-cols-3">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#17324D]">
              Interactive Seat Finder
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#687586]">
              Visual floor plan with railway-style seat availability, session countdowns, and
              instant prototype reservation (demonstration extension).
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#17324D]">
              Honest Availability
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#687586]">
              Every status is indicative, paired with its last-checked timestamp, and flagged if it
              exceeds the freshness window. No invasive camera or biometric sensors.
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#17324D]">
              Contributors
            </h3>
            <p className="mt-1 flex items-start gap-1.5 text-xs leading-relaxed text-[#687586]">
              <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#416784]" />
              <span>
                Built by Bhanu Pratap Kaushik, Shubham Kumar, and Abhishek Kumar for LPU students.
              </span>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
