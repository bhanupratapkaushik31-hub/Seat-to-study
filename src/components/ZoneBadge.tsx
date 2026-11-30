import React from 'react';
import { Users, VolumeX } from 'lucide-react';
import type { ZoneType } from '../types/studySpace';

interface ZoneBadgeProps {
  zoneType: ZoneType;
  size?: 'sm' | 'md';
}

export const ZoneBadge: React.FC<ZoneBadgeProps> = ({ zoneType, size = 'md' }) => {
  const isQuiet = zoneType === 'Quiet Zone';
  const padding = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border font-medium ${padding} ${
        isQuiet
          ? 'border-[#17324D]/20 bg-[#17324D]/5 text-[#17324D]'
          : 'border-[#416784]/25 bg-[#416784]/10 text-[#2E4D66]'
      }`}
    >
      {isQuiet ? (
        <VolumeX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{zoneType}</span>
    </span>
  );
};
