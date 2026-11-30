import React from 'react';
import { Info } from 'lucide-react';

export const DemoDataBanner: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div
    className={`border-b border-[#E1E6EB] bg-[#EDF2F7] text-[#202B36] ${
      compact ? 'px-4 py-1.5 text-xs' : 'px-4 py-2 text-xs'
    }`}
  >
    <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <Info className="h-3.5 w-3.5 shrink-0 text-[#17324D]" aria-hidden="true" />
        <span className="font-medium text-[#17324D]">
          DEMO DATA — Illustrative locations and availability. Subject to library verification.
        </span>
      </div>
      <span className="text-[11px] text-[#687586]">
        LPU Library Study Space Finder · Indicative status · No sensors or seat booking
      </span>
    </div>
  </div>
);
