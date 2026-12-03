import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, HelpCircle, MinusCircle } from 'lucide-react';
import type { AvailabilityStatus } from '../types/studySpace';

interface StatusBadgeProps {
  status: AvailabilityStatus;
  isStale?: boolean;
  size?: 'sm' | 'md';
}

const STATUS_STYLES: Record<
  AvailabilityStatus,
  {
    bg: string;
    border: string;
    text: string;
    dot: string;
    Icon: React.FC<{ className?: string }>;
  }
> = {
  Available: {
    bg: 'bg-[#DCE7DC]/75',
    border: 'border-[#30483B]/25',
    text: 'text-[#193B32]',
    dot: 'bg-[#193B32]',
    Icon: CheckCircle2,
  },
  Moderate: {
    bg: 'bg-[#C5A46D]/18',
    border: 'border-[#C5A46D]/45',
    text: 'text-[#8B6B35]',
    dot: 'bg-[#C5A46D]',
    Icon: Clock,
  },
  Busy: {
    bg: 'bg-[#C87972]/15',
    border: 'border-[#C87972]/40',
    text: 'text-[#9F4F49]',
    dot: 'bg-[#C87972]',
    Icon: MinusCircle,
  },
  'Not Checked': {
    bg: 'bg-[#F7F5EF]',
    border: 'border-[#E5E0D5]',
    text: 'text-[#777B75]',
    dot: 'bg-[#777B75]',
    Icon: HelpCircle,
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  isStale = false,
  size = 'md',
}) => {
  const style = STATUS_STYLES[status];
  const padding = size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs';

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border font-semibold transition-colors ${style.bg} ${style.border} ${style.text} ${padding}`}
      >
        <span className="relative flex h-2 w-2 items-center justify-center" aria-hidden="true">
          {status === 'Available' && !isStale && (
            <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#193B32]/50" />
          )}
          <span className={`relative h-1.5 w-1.5 rounded-full ${style.dot}`} />
        </span>
        <span>{status}</span>
      </span>
      {isStale && (
        <span
          className="inline-flex items-center gap-1 rounded-full border border-[#C5A46D]/40 bg-[#C5A46D]/12 px-2 py-0.5 text-[10px] font-medium text-[#8B6B35]"
          title="Last checked time exceeds the configured freshness window"
        >
          <AlertTriangle className="h-3 w-3" />
          Stale update
        </span>
      )}
    </span>
  );
};
