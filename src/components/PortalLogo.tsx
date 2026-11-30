import React from 'react';
import { BookOpen } from 'lucide-react';

interface PortalLogoProps {
  subtitle?: string;
  compact?: boolean;
}

export const PortalLogo: React.FC<PortalLogoProps> = ({
  subtitle = 'Study Space Finder',
  compact = false,
}) => (
  <div className="group flex items-center gap-2.5">
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[#17324D]/20 bg-[#17324D] text-white transition-transform duration-200 group-hover:scale-105">
      <BookOpen className="h-4 w-4" aria-hidden="true" />
    </div>
    <div className="min-w-0">
      <div className="flex items-center gap-1.5">
        <span className="truncate font-heading text-sm font-bold tracking-tight text-[#17324D]">
          A SEAT TO STUDY
        </span>
        {!compact && (
          <span className="hidden rounded border border-[#E1E6EB] bg-[#F7F8FA] px-1.5 py-0.5 text-[10px] font-semibold text-[#416784] sm:inline-block">
            LPU
          </span>
        )}
      </div>
      <p className="truncate text-[11px] font-medium text-[#687586]">{subtitle}</p>
    </div>
  </div>
);
