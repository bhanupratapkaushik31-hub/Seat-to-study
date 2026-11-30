import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Clock, Plug, Sparkles, Users, VolumeX } from 'lucide-react';
import { useStudySpace } from '../context/StudySpaceContext';
import type { ZoneType } from '../types/studySpace';
import { formatRelativeTime, formatTimeOnly, isStatusStale } from '../utils/formatters';
import { sortStudyAreas } from '../utils/recommendations';
import { StatusBadge } from './StatusBadge';
import { FacilityBadges } from './FacilityBadges';

export const InteractiveMatchmaker: React.FC = () => {
  const { db } = useStudySpace();
  const [mode, setMode] = useState<ZoneType>('Quiet Zone');
  const [needPower, setNeedPower] = useState<boolean>(false);
  const [needDesk, setNeedDesk] = useState<boolean>(true);

  const rankedMatches = useMemo(() => {
    const zoneMatches = db.areas.filter((a) => a.zoneType === mode);
    const ordered = sortStudyAreas(zoneMatches, 'recommended');

    return ordered
      .map((area) => {
        let score = 0;
        const reasons: string[] = [];

        if (area.availabilityStatus === 'Available') {
          score += 3;
          reasons.push('Currently marked Available');
        } else if (area.availabilityStatus === 'Moderate') {
          score += 2;
          reasons.push('Marked Moderate (some availability may remain)');
        } else if (area.availabilityStatus === 'Not Checked') {
          score += 1;
          reasons.push('Status Not Checked — confirm on site');
        } else {
          reasons.push('Marked Busy');
        }

        if (needPower) {
          if (area.facilities.power) {
            score += 2;
            reasons.push('Has power outlets');
          } else {
            score -= 1;
          }
        }

        if (needDesk) {
          if (area.facilities.desk) {
            score += 1;
            reasons.push('Includes study desks');
          }
        }

        return { area, score, reasons };
      })
      .sort((a, b) => b.score - a.score);
  }, [db.areas, mode, needPower, needDesk]);

  const topPick = rankedMatches[0];
  const backupPick = rankedMatches[1];

  return (
    <section className="rounded-md border border-[#E1E6EB] bg-white p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-2 border-b border-[#E1E6EB] pb-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#416784]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Interactive Quick Match</span>
          </div>
          <h2 className="mt-1 font-heading text-base font-semibold text-[#17324D]">
            Instant Suitability Matcher
          </h2>
        </div>
        <span className="text-xs text-[#687586]">
          Toggle your needs to see the best-fitting space live
        </span>
      </div>

      {/* Controls */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
        <div className="space-y-3 lg:col-span-5">
          <div>
            <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#687586]">
              1. Study Task
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('Quiet Zone')}
                className={`tactile-btn flex items-center justify-center gap-1.5 rounded border px-3 py-2 text-xs font-medium ${
                  mode === 'Quiet Zone'
                    ? 'border-[#17324D] bg-[#17324D] text-white'
                    : 'border-[#E1E6EB] bg-[#F7F8FA] text-[#202B36] hover:bg-white'
                }`}
              >
                <VolumeX className="h-3.5 w-3.5" />
                Quiet Solo
              </button>
              <button
                type="button"
                onClick={() => setMode('Collaborative Zone')}
                className={`tactile-btn flex items-center justify-center gap-1.5 rounded border px-3 py-2 text-xs font-medium ${
                  mode === 'Collaborative Zone'
                    ? 'border-[#17324D] bg-[#17324D] text-white'
                    : 'border-[#E1E6EB] bg-[#F7F8FA] text-[#202B36] hover:bg-white'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                Group Work
              </button>
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#687586]">
              2. Requirements
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setNeedPower((p) => !p)}
                className={`tactile-btn inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium ${
                  needPower
                    ? 'border-[#17324D] bg-[#17324D]/10 text-[#17324D]'
                    : 'border-[#E1E6EB] bg-[#F7F8FA] text-[#687586] hover:text-[#202B36]'
                }`}
              >
                <Plug className="h-3.5 w-3.5" />
                <span>Need Power Outlet</span>
                {needPower && <Check className="h-3 w-3" />}
              </button>

              <button
                type="button"
                onClick={() => setNeedDesk((d) => !d)}
                className={`tactile-btn inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium ${
                  needDesk
                    ? 'border-[#17324D] bg-[#17324D]/10 text-[#17324D]'
                    : 'border-[#E1E6EB] bg-[#F7F8FA] text-[#687586] hover:text-[#202B36]'
                }`}
              >
                <span>Need Desk</span>
                {needDesk && <Check className="h-3 w-3" />}
              </button>
            </div>
          </div>
        </div>

        {/* Live Match Result */}
        <div className="lg:col-span-7">
          {topPick ? (
            <div
              key={`${topPick.area.id}-${mode}-${needPower}-${needDesk}`}
              className="animate-slide-down rounded-md border border-[#17324D]/25 bg-[#F7F8FA] p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="inline-block rounded bg-[#17324D] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                    Best Match
                  </span>
                  <h3 className="mt-1.5 text-base font-semibold text-[#17324D]">
                    {topPick.area.name}
                  </h3>
                  <p className="text-xs text-[#687586]">{topPick.area.floorSection}</p>
                </div>
                <StatusBadge
                  status={topPick.area.availabilityStatus}
                  isStale={isStatusStale(
                    topPick.area.availabilityStatus,
                    topPick.area.lastCheckedAt,
                    db.settings.staleThresholdMinutes
                  )}
                  size="sm"
                />
              </div>

              <p className="mt-2.5 text-xs text-[#202B36]">
                {topPick.reasons.join(' · ')}.
              </p>

              <div className="mt-3">
                <FacilityBadges
                  facilities={topPick.area.facilities}
                  accessibilityVerified={topPick.area.accessibilityVerified}
                  compact
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E1E6EB] pt-3">
                <span className="inline-flex items-center gap-1 text-xs text-[#687586] tabular-nums">
                  <Clock className="h-3.5 w-3.5" />
                  {topPick.area.lastCheckedAt
                    ? `Checked ${formatTimeOnly(topPick.area.lastCheckedAt)} (${formatRelativeTime(topPick.area.lastCheckedAt)})`
                    : 'Last checked: Not available'}
                </span>

                <div className="flex items-center gap-3">
                  {backupPick && (
                    <Link
                      to={`/student/spaces/${backupPick.area.id}`}
                      className="text-xs font-medium text-[#416784] hover:text-[#17324D] hover:underline"
                    >
                      Alt: {backupPick.area.name}
                    </Link>
                  )}
                  <Link
                    to={`/student/spaces/${topPick.area.id}`}
                    className="tactile-btn inline-flex items-center gap-1.5 rounded bg-[#17324D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#10253A]"
                  >
                    <span>Open Space</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded border border-[#E1E6EB] bg-[#F7F8FA] p-4 text-xs text-[#687586]">
              No spaces available for the selected study mode.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
