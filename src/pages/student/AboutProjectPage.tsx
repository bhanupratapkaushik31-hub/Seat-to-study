import React from 'react';
import { Building2, Compass, ShieldAlert, Users } from 'lucide-react';

const CONTRIBUTORS = [
  {
    name: 'Bhanu Pratap Kaushik',
    role: 'Product Coordination & Presentation Lead',
    focus: 'Stakeholder coordination, evaluation planning, and product presentation.',
  },
  {
    name: 'Shubham Kumar',
    role: 'Documentation & Information Architecture Lead',
    focus: 'Directory structure, clarity guidelines, and content organization.',
  },
  {
    name: 'Abhishek Kumar',
    role: 'User Research, UX Design & Engineering Lead',
    focus: 'User research synthesis, interface design, full-stack prototype engineering, and usability testing.',
  },
];

export const AboutProjectPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="border-b border-[#E1E6EB] pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#416784]">
          Lovely Professional University · Campus Library Initiative
        </p>
        <h1 className="mt-1 font-heading text-2xl font-semibold text-[#17324D]">
          About A Seat to Study
        </h1>
        <p className="mt-1 text-sm text-[#687586]">
          Discovering and Sharing Suitable Study Spaces — Study Space Finder
        </p>
      </div>

      {/* Product Overview */}
      <section className="rounded-md border border-[#E1E6EB] bg-white p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#17324D]">
          <Compass className="h-4 w-4 text-[#416784]" aria-hidden="true" />
          <span>Product Purpose</span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[#202B36]">
          <strong>A Seat to Study (Study Space Finder)</strong> is designed for students at{' '}
          <strong>Lovely Professional University, Phagwara, Punjab</strong> to quickly understand
          which library zones fit their task before walking across multiple sections.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[#687586]">
          An empty seat is not always a suitable seat. By clearly separating{' '}
          <strong>Quiet Individual Study</strong> and <strong>Group Discussion</strong> zones,
          pairing area-level availability indicators with last-checked timestamps, listing basic
          facilities, and suggesting same-type alternatives when a space is busy, the platform helps
          students save time with honest, privacy-first information.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#E1E6EB] pt-4 text-xs sm:grid-cols-3">
          <div>
            <span className="font-semibold text-[#687586]">Target Site</span>
            <p className="mt-0.5 font-medium text-[#202B36]">LPU College Library</p>
          </div>
          <div>
            <span className="font-semibold text-[#687586]">Core Approach</span>
            <p className="mt-0.5 font-medium text-[#202B36]">
              Zone clarity, facilities &amp; manual updates
            </p>
          </div>
          <div>
            <span className="font-semibold text-[#687586]">Privacy Commitment</span>
            <p className="mt-0.5 font-medium text-[#202B36]">
              No sensors, cameras, or student tracking
            </p>
          </div>
        </div>
      </section>

      {/* Contributors */}
      <section className="rounded-md border border-[#E1E6EB] bg-white p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#17324D]">
          <Users className="h-4 w-4 text-[#416784]" aria-hidden="true" />
          <span>Product Builders &amp; Contributors</span>
        </div>

        <div className="mt-4 divide-y divide-[#E1E6EB] border-t border-[#E1E6EB]">
          {CONTRIBUTORS.map((member) => (
            <div key={member.name} className="py-4">
              <h2 className="text-sm font-semibold text-[#202B36]">{member.name}</h2>
              <p className="text-xs font-medium text-[#416784]">{member.role}</p>
              <p className="mt-1 text-xs text-[#687586]">{member.focus}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Prototype Transparency */}
      <section className="rounded-md border border-[#E1E6EB] bg-white p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#17324D]">
          <ShieldAlert className="h-4 w-4 text-[#B98536]" aria-hidden="true" />
          <span>Prototype Transparency &amp; Scope</span>
        </div>
        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#687586]">
          <li>
            • This web application is an interactive concept prototype demonstrating the proposed
            Study Space Finder workflow.
          </li>
          <li>
            • Default area names, section labels, facility indicators, and availability statuses are
            illustrative sample records awaiting confirmation with LPU Library Administration.
          </li>
          <li>
            • No individual seat booking, sensor telemetry, or personal data collection is
            performed.
          </li>
        </ul>
      </section>

      <div className="flex items-center gap-2 text-xs text-[#687586]">
        <Building2 className="h-4 w-4 text-[#416784]" aria-hidden="true" />
        <span>Lovely Professional University, Phagwara, Punjab, India</span>
      </div>
    </div>
  );
};
