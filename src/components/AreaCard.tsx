import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Clock,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { StudyArea } from '../types/studySpace';
import { useStudySpace } from '../context/StudySpaceContext';
import { formatRelativeTime, formatTimeOnly, isStatusStale } from '../utils/formatters';
import { StatusBadge } from './StatusBadge';
import { ZoneBadge } from './ZoneBadge';
import { FacilityBadges } from './FacilityBadges';

interface AreaCardProps {
  area: StudyArea;
  staleThresholdMinutes: number;
  detailsBasePath?: string;
  index?: number;
}

export const AreaCard: React.FC<AreaCardProps> = ({
  area,
  staleThresholdMinutes,
  detailsBasePath = '/student/spaces',
  index = 0,
}) => {
  const { pinnedAreaIds, togglePinArea } = useStudySpace();
  const isPinned = pinnedAreaIds.includes(area.id);
  const stale = isStatusStale(area.availabilityStatus, area.lastCheckedAt, staleThresholdMinutes);

  return (
    <article
      style={{ '--stagger': index } as React.CSSProperties}
      className="animate-card-enter interactive-lift flex flex-col justify-between rounded-md border border-[#E1E6EB] bg-white p-5 hover:border-[#416784]/70 print-break-inside-avoid"
    >
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-semibold text-[#202B36]">{area.name}</h3>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#687586]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#416784]" aria-hidden="true" />
              <span className="truncate">{area.floorSection}</span>
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <ZoneBadge zoneType={area.zoneType} size="sm" />
            <button
              type="button"
              onClick={() => togglePinArea(area.id)}
              title={isPinned ? 'Remove from pinned spaces' : 'Pin space to Home'}
              aria-label={isPinned ? `Unpin ${area.name}` : `Pin ${area.name}`}
              className={`no-print tactile-btn rounded border p-1.5 transition-colors ${
                isPinned
                  ? 'animate-pop border-[#17324D]/30 bg-[#17324D]/10 text-[#17324D]'
                  : 'border-[#E1E6EB] bg-[#F7F8FA] text-[#687586] hover:bg-white hover:text-[#17324D]'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isPinned ? 'fill-[#17324D]' : ''}`} />
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2.5">
          <StatusBadge status={area.availabilityStatus} isStale={stale} size="sm" />
          <div className="flex items-center gap-1 text-xs text-[#687586] tabular-nums">
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {area.lastCheckedAt
                ? `Checked ${formatTimeOnly(area.lastCheckedAt)} (${formatRelativeTime(area.lastCheckedAt)})`
                : 'Last checked: Not available'}
            </span>
          </div>
        </div>

        <p className="mt-3 text-sm text-[#687586] line-clamp-2">{area.description}</p>

        <div className="mt-3.5">
          <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-[#687586]">
            Facilities
          </p>
          <FacilityBadges
            facilities={area.facilities}
            accessibilityVerified={area.accessibilityVerified}
            compact
          />
        </div>

        {area.groupCapacity && (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-[#202B36]">
            <Users className="h-3.5 w-3.5 text-[#416784]" aria-hidden="true" />
            <span>
              <span className="font-medium">Group capacity:</span> {area.groupCapacity}
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#E1E6EB] pt-3.5">
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-medium ${
            area.verificationStatus === 'Verified' ? 'text-[#3E8064]' : 'text-[#687586]'
          }`}
        >
          {area.verificationStatus === 'Verified' ? (
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {area.verificationStatus}
        </span>

        <Link
          to={`${detailsBasePath}/${area.id}`}
          className="tactile-btn group inline-flex items-center gap-1.5 rounded bg-[#17324D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#10253A] no-print"
        >
          <span>View Details</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
};
