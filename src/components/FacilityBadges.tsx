import React from 'react';
import { Accessibility, Armchair, LampDesk, Plug, Users, VolumeX } from 'lucide-react';
import type { FacilityFlags } from '../types/studySpace';

interface FacilityBadgesProps {
  facilities: FacilityFlags;
  accessibilityVerified?: boolean;
  compact?: boolean;
}

export const FacilityBadges: React.FC<FacilityBadgesProps> = ({
  facilities,
  accessibilityVerified = false,
  compact = false,
}) => {
  const items: Array<{
    key: string;
    active: boolean;
    label: string;
    Icon: React.FC<{ className?: string }>;
  }> = [
    { key: 'desk', active: facilities.desk, label: 'Desk', Icon: Armchair },
    { key: 'power', active: facilities.power, label: 'Power', Icon: Plug },
    { key: 'lighting', active: facilities.lighting, label: 'Lighting', Icon: LampDesk },
    { key: 'group', active: facilities.groupSeating, label: 'Group Seating', Icon: Users },
    { key: 'quiet', active: facilities.quietEnvironment, label: 'Quiet Env.', Icon: VolumeX },
  ];

  const activeItems = items.filter((item) => item.active);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {activeItems.map(({ key, label, Icon }) => (
        <span
          key={key}
          title={`${label} (Illustrative sample data — verify on site unless marked Verified)`}
          className={`inline-flex items-center gap-1 rounded border border-[#E1E6EB] bg-[#F7F8FA] text-[#202B36] ${
            compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
          }`}
        >
          <Icon className="h-3.5 w-3.5 text-[#416784]" aria-hidden="true" />
          <span>{label}</span>
        </span>
      ))}
      {accessibilityVerified && (
        <span
          title="Accessibility route verified"
          className={`inline-flex items-center gap-1 rounded border border-[#3E8064]/30 bg-[#3E8064]/10 text-[#2D614B] ${
            compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
          }`}
        >
          <Accessibility className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Step-free (Verified)</span>
        </span>
      )}
    </div>
  );
};

export const FacilityLegend: React.FC = () => (
  <div className="rounded-md border border-[#E1E6EB] bg-white px-4 py-3 text-xs text-[#687586]">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="font-semibold text-[#202B36]">Facility Legend:</span>
        <span className="inline-flex items-center gap-1">
          <Armchair className="h-3.5 w-3.5 text-[#416784]" /> Desk
        </span>
        <span className="inline-flex items-center gap-1">
          <Plug className="h-3.5 w-3.5 text-[#416784]" /> Power Outlet
        </span>
        <span className="inline-flex items-center gap-1">
          <LampDesk className="h-3.5 w-3.5 text-[#416784]" /> Lighting
        </span>
        <span className="inline-flex items-center gap-1">
          <Users className="h-3.5 w-3.5 text-[#416784]" /> Group Seating
        </span>
        <span className="inline-flex items-center gap-1">
          <VolumeX className="h-3.5 w-3.5 text-[#416784]" /> Quiet Environment
        </span>
        <span className="inline-flex items-center gap-1">
          <Accessibility className="h-3.5 w-3.5 text-[#3E8064]" /> Accessibility (shown only when verified)
        </span>
      </div>
      <span className="text-[11px] text-[#687586]">
        Sample facility flags require on-site confirmation unless marked Verified.
      </span>
    </div>
  </div>
);
