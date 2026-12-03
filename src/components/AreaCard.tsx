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
      className="ql-surface animate-card-enter interactive-lift flex flex-col justify-between p-5 hover:border-[#C5A46D]/70 print-break-inside-avoid"
    >
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="font-editorial text-lg font-semibold text-[#193B32]">{area.name}</h3>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#777B75]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C5A46D]" aria-hidden="true" />
              <span className="truncate">{area.floorSection}</span>
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <ZoneBadge zoneType={area.zoneType} size="sm" />
            <button
              type="button"
              onClick={() => togglePinArea(area.id)}
              title={isPinned ? 'Remove from pinned spaces' : 'Pin space'}
              aria-label={isPinned ? `Unpin ${area.name}` : `Pin ${area.name}`}
              className={`no-print tactile-btn rounded-lg border p-1.5 transition-colors ${
                isPinned
                  ? 'border-[#193B32]/30 bg-[#DCE7DC] text-[#193B32]'
                  : 'border-[#E5E0D5] bg-[#F7F5EF] text-[#777B75] hover:bg-white hover:text-[#193B32]'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isPinned ? 'fill-[#193B32]' : ''}`} />
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EFECE4] bg-[#F7F5EF] px-3 py-2.5">
          <StatusBadge status={area.availabilityStatus} isStale={stale} size="sm" />
          <div className="flex items-center gap-1 text-[11px] text-[#777B75] tabular-nums">
            <Clock className="h-3.5 w-3.5 shrink-0 text-[#C5A46D]" aria-hidden="true" />
            <span>
              {area.lastCheckedAt
                ? `Checked ${formatTimeOnly(area.lastCheckedAt)} (${formatRelativeTime(area.lastCheckedAt)})`
                : 'Last checked: Not available'}
            </span>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#777B75] line-clamp-2">{area.description}</p>

        <div className="mt-3.5">
          <p className="mb-1.5 text-[10px] font-semibold tracking-wider text-[#777B75] uppercase">
            Facilities
          </p>
          <FacilityBadges
            facilities={area.facilities}
            accessibilityVerified={area.accessibilityVerified}
            compact
          />
        </div>

        {area.groupCapacity && (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-[#30483B]">
            <Users className="h-3.5 w-3.5 text-[#C5A46D]" aria-hidden="true" />
            <span>
              <span className="font-medium">Group capacity:</span> {area.groupCapacity}
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#EFECE4] pt-3.5">
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-medium ${
            area.verificationStatus === 'Verified' ? 'text-[#193B32]' : 'text-[#777B75]'
          }`}
        >
          {area.verificationStatus === 'Verified' ? (
            <ShieldCheck className="h-3.5 w-3.5 text-[#C5A46D]" aria-hidden="true" />
          ) : (
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {area.verificationStatus}
        </span>

        <Link
          to={`${detailsBasePath}/${area.id}`}
          className="tactile-btn group inline-flex items-center gap-1.5 rounded-xl bg-[#193B32] px-3.5 py-1.5 text-xs font-semibold text-[#F7F5EF] hover:bg-[#30483B] no-print"
        >
          <span>View Details</span>
          <ArrowRight className="h-3.5 w-3.5 text-[#C5A46D] transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
};
