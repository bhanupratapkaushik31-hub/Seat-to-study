import React from 'react';
import { Users, VolumeX } from 'lucide-react';
import type { ZoneType } from '../types/studySpace';

interface ZoneBadgeProps {
  zoneType: ZoneType;
  size?: 'sm' | 'md';
}

export const ZoneBadge: React.FC<ZoneBadgeProps> = ({ zoneType, size = 'md' }) => {
  const isQuiet = zoneType === 'Quiet Zone';
  const padding = size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${padding} ${
        isQuiet
          ? 'border-[#193B32]/20 bg-[#DCE7DC]/60 text-[#193B32]'
          : 'border-[#C5A46D]/35 bg-[#C5A46D]/12 text-[#8B6B35]'
      }`}
    >
      {isQuiet ? (
        <VolumeX className="h-3 w-3 shrink-0" aria-hidden="true" />
      ) : (
        <Users className="h-3 w-3 shrink-0" aria-hidden="true" />
      )}
      <span>{zoneType}</span>
    </span>
  );
};
