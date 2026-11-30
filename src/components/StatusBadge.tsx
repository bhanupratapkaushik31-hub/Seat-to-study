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
    bg: 'bg-[#3E8064]/10',
    border: 'border-[#3E8064]/30',
    text: 'text-[#2D614B]',
    dot: 'bg-[#3E8064]',
    Icon: CheckCircle2,
  },
  Moderate: {
    bg: 'bg-[#B98536]/12',
    border: 'border-[#B98536]/35',
    text: 'text-[#8D6220]',
    dot: 'bg-[#B98536]',
    Icon: Clock,
  },
  Busy: {
    bg: 'bg-[#B95B5B]/10',
    border: 'border-[#B95B5B]/30',
    text: 'text-[#8F4040]',
    dot: 'bg-[#B95B5B]',
    Icon: MinusCircle,
  },
  'Not Checked': {
    bg: 'bg-[#858D98]/12',
    border: 'border-[#858D98]/30',
    text: 'text-[#555E69]',
    dot: 'bg-[#858D98]',
    Icon: HelpCircle,
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  isStale = false,
  size = 'md',
}) => {
  const style = STATUS_STYLES[status];
  const padding = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span
        className={`inline-flex items-center gap-1.5 rounded border font-medium transition-colors ${style.bg} ${style.border} ${style.text} ${padding}`}
      >
        <span className="relative flex h-2 w-2 items-center justify-center" aria-hidden="true">
          {status === 'Available' && !isStale && (
            <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#3E8064]" />
          )}
          <span className={`relative h-1.5 w-1.5 rounded-full ${style.dot}`} />
        </span>
        <span>{status}</span>
      </span>
      {isStale && (
        <span
          className="inline-flex items-center gap-1 rounded border border-[#B98536]/40 bg-[#B98536]/10 px-2 py-0.5 text-[11px] font-medium text-[#8D6220]"
          title="Last checked time exceeds the configured freshness window"
        >
          <AlertTriangle className="h-3 w-3" />
          Stale update
        </span>
      )}
    </span>
  );
};
