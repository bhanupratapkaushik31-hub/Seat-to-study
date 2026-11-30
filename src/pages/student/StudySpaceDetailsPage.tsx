import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Accessibility,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  MessageSquarePlus,
  Printer,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useStudySpace } from '../../context/StudySpaceContext';
import {
  STATUS_DESCRIPTIONS,
  formatRelativeTime,
  formatTimestamp,
  isStatusStale,
} from '../../utils/formatters';
import { getAlternativeRecommendations } from '../../utils/recommendations';
import { StatusBadge } from '../../components/StatusBadge';
import { ZoneBadge } from '../../components/ZoneBadge';
import { FacilityBadges, FacilityLegend } from '../../components/FacilityBadges';

export const StudySpaceDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { db, pinnedAreaIds, togglePinArea } = useStudySpace();

  const area = db.areas.find((a) => a.id === id);
  const isPinned = area ? pinnedAreaIds.includes(area.id) : false;

  if (!area) {
    return (
      <div className="rounded-md border border-[#E1E6EB] bg-white p-8 text-center">
        <h1 className="font-heading text-xl font-semibold text-[#17324D]">
          Study Area Not Found
        </h1>
        <p className="mt-2 text-sm text-[#687586]">
          This study space record may have been removed or renamed in the prototype directory.
        </p>
        <Link
          to="/student/spaces"
          className="mt-5 inline-flex items-center gap-2 rounded bg-[#17324D] px-4 py-2 text-xs font-medium text-white hover:bg-[#10253A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to All Study Areas
        </Link>
      </div>
    );
  }

  const stale = isStatusStale(
    area.availabilityStatus,
    area.lastCheckedAt,
    db.settings.staleThresholdMinutes
  );
  const statusMeta = STATUS_DESCRIPTIONS[area.availabilityStatus];
  const alternatives = getAlternativeRecommendations(area, db.areas);
  const isBusyOrModerate =
    area.availabilityStatus === 'Busy' || area.availabilityStatus === 'Moderate';

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Print */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          to={area.zoneType === 'Quiet Zone' ? '/student/quiet' : '/student/collaborative'}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#416784] hover:text-[#17324D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to {area.zoneType} directory</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => togglePinArea(area.id)}
            className={`tactile-btn inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium ${
              isPinned
                ? 'border-[#17324D] bg-[#17324D]/10 text-[#17324D]'
                : 'border-[#E1E6EB] bg-white text-[#202B36] hover:bg-[#F7F8FA]'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isPinned ? 'fill-[#17324D]' : ''}`} aria-hidden="true" />
            <span>{isPinned ? 'Pinned' : 'Pin Space'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="tactile-btn inline-flex items-center gap-1.5 rounded border border-[#E1E6EB] bg-white px-3 py-1.5 text-xs font-medium text-[#202B36] hover:bg-[#F7F8FA]"
          >
            <Printer className="h-3.5 w-3.5 text-[#416784]" aria-hidden="true" />
            <span>Print Space Sheet</span>
          </button>
          <Link
            to={`/student/feedback?areaId=${area.id}`}
            className="tactile-btn inline-flex items-center gap-1.5 rounded border border-[#17324D] bg-white px-3 py-1.5 text-xs font-medium text-[#17324D] hover:bg-[#17324D]/5"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Report an Issue</span>
          </Link>
        </div>
      </div>

      {/* Main Header & Status Card */}
      <section className="rounded-md border border-[#E1E6EB] bg-white p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E1E6EB] pb-5 md:flex-row md:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <ZoneBadge zoneType={area.zoneType} />
              <span
                className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium ${
                  area.verificationStatus === 'Verified'
                    ? 'border-[#3E8064]/30 bg-[#3E8064]/10 text-[#2D614B]'
                    : 'border-[#E1E6EB] bg-[#F7F8FA] text-[#687586]'
                }`}
              >
                {area.verificationStatus === 'Verified' ? (
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {area.verificationStatus}
              </span>
            </div>

            <h1 className="mt-3 font-heading text-2xl font-bold text-[#17324D]">{area.name}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-[#687586]">
              <MapPin className="h-4 w-4 shrink-0 text-[#416784]" aria-hidden="true" />
              <span>
                {area.floorSection} · Map Code <strong className="text-[#202B36]">{area.mapZoneCode}</strong>
              </span>
            </p>
          </div>

          <div className="rounded-md border border-[#E1E6EB] bg-[#F7F8FA] p-4 md:min-w-[290px]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#687586]">
              Indicative Availability
            </div>
            <div className="mt-2">
              <StatusBadge status={area.availabilityStatus} isStale={stale} />
            </div>
            <p className="mt-2 text-xs text-[#687586]">{statusMeta.detailDesc}</p>
            <div className="mt-3 flex items-start gap-1.5 border-t border-[#E1E6EB] pt-2.5 text-xs text-[#202B36] tabular-nums">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#416784]" aria-hidden="true" />
              <div>
                <div className="font-medium">
                  Last checked: {formatTimestamp(area.lastCheckedAt)}
                </div>
                {area.lastCheckedAt && (
                  <div className="text-[11px] text-[#687586]">
                    {formatRelativeTime(area.lastCheckedAt)}
                    {area.lastCheckedBy ? ` · Updated by ${area.lastCheckedBy}` : ''}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stale Data Alert */}
        {stale && (
          <div className="mt-4 flex items-start gap-2.5 rounded border border-[#B98536]/40 bg-[#B98536]/10 p-3.5 text-xs text-[#6E4B15]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B98536]" aria-hidden="true" />
            <div>
              <strong>Stale availability notice:</strong> This status has not been updated within
              the {db.settings.staleThresholdMinutes}-minute demonstration window. Occupancy may
              have changed substantially; please confirm on site.
            </div>
          </div>
        )}

        {/* Mandatory Indicative Disclaimer */}
        <div className="mt-4 flex items-start gap-2.5 rounded border border-[#416784]/25 bg-[#F7F8FA] p-3.5 text-xs text-[#202B36]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#17324D]" aria-hidden="true" />
          <p>
            Availability is indicative and may change. Please confirm locally when you arrive. This
            system does not reserve individual seats.
          </p>
        </div>
      </section>

      {/* Alternative Space Recommendations (Prominent when Busy or Moderate, helpful always) */}
      <section
        className={`rounded-md border p-6 ${
          area.availabilityStatus === 'Busy'
            ? 'border-[#B95B5B]/40 bg-white'
            : 'border-[#E1E6EB] bg-white'
        }`}
      >
        <div className="flex flex-col justify-between gap-2 border-b border-[#E1E6EB] pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-lg font-semibold text-[#17324D]">
              {area.availabilityStatus === 'Busy'
                ? `Recommended ${area.zoneType} Alternatives`
                : isBusyOrModerate
                  ? `Alternative ${area.zoneType} Options`
                  : `Other ${area.zoneType} Spaces`}
            </h2>
            <p className="mt-0.5 text-xs text-[#687586]">
              Strictly filtered to <strong>{area.zoneType}</strong> spaces matching your study
              purpose.
            </p>
          </div>
          {area.availabilityStatus === 'Busy' && (
            <span className="inline-flex items-center rounded border border-[#B95B5B]/30 bg-[#B95B5B]/10 px-2.5 py-1 text-xs font-medium text-[#8F4040]">
              Current area marked Busy
            </span>
          )}
        </div>

        {alternatives.length === 0 ? (
          <div className="mt-4 rounded border border-[#E1E6EB] bg-[#F7F8FA] p-4 text-sm text-[#687586]">
            <p className="font-medium text-[#202B36]">
              No other non-busy {area.zoneType.toLowerCase()} alternatives are currently listed.
            </p>
            <p className="mt-1 text-xs">
              All other registered areas of this category are currently marked Busy or unavailable.
              Consider checking the Library Directory or asking circulation staff for approved
              overflow study areas.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {alternatives.map(({ area: alt, reason }) => {
              const altStale = isStatusStale(
                alt.availabilityStatus,
                alt.lastCheckedAt,
                db.settings.staleThresholdMinutes
              );
              return (
                <div
                  key={alt.id}
                  className="interactive-lift flex flex-col justify-between rounded-md border border-[#E1E6EB] bg-[#F7F8FA] p-4"
                >
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#17324D]">{alt.name}</h3>
                        <p className="text-xs text-[#687586]">{alt.floorSection}</p>
                      </div>
                      <StatusBadge status={alt.availabilityStatus} isStale={altStale} size="sm" />
                    </div>

                    <p className="mt-2.5 text-xs leading-relaxed text-[#202B36]">{reason}</p>

                    <div className="mt-3">
                      <FacilityBadges
                        facilities={alt.facilities}
                        accessibilityVerified={alt.accessibilityVerified}
                        compact
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#E1E6EB] pt-3 text-xs">
                    <span className="text-[#687586] tabular-nums">
                      {alt.lastCheckedAt
                        ? `Checked ${formatRelativeTime(alt.lastCheckedAt)}`
                        : 'Last checked: Not available'}
                    </span>
                    <Link
                      to={`/student/spaces/${alt.id}`}
                      className="no-print inline-flex items-center gap-1 font-semibold text-[#17324D] hover:underline"
                    >
                      <span>Select Alternative</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Facility, Location & Expectations Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-md border border-[#E1E6EB] bg-white p-6">
          <h2 className="font-heading text-base font-semibold text-[#17324D]">
            Facilities &amp; Suitability
          </h2>
          <p className="mt-1 text-xs text-[#687586]">{area.description}</p>

          <div className="mt-4">
            <FacilityBadges
              facilities={area.facilities}
              accessibilityVerified={area.accessibilityVerified}
            />
          </div>

          <dl className="mt-5 divide-y divide-[#E1E6EB] border-t border-[#E1E6EB] text-xs">
            <div className="grid grid-cols-3 gap-2 py-2.5">
              <dt className="font-semibold text-[#687586]">Desk Setup</dt>
              <dd className="col-span-2 text-[#202B36]">{area.deskInfo}</dd>
            </div>
            <div className="grid grid-cols-3 gap-2 py-2.5">
              <dt className="font-semibold text-[#687586]">Lighting</dt>
              <dd className="col-span-2 text-[#202B36]">{area.lightingInfo}</dd>
            </div>
            <div className="grid grid-cols-3 gap-2 py-2.5">
              <dt className="font-semibold text-[#687586]">Power Access</dt>
              <dd className="col-span-2 text-[#202B36]">{area.powerInfo}</dd>
            </div>
            {area.groupCapacity && (
              <div className="grid grid-cols-3 gap-2 py-2.5">
                <dt className="flex items-center gap-1 font-semibold text-[#687586]">
                  <Users className="h-3.5 w-3.5 text-[#416784]" />
                  Group Capacity
                </dt>
                <dd className="col-span-2 text-[#202B36]">{area.groupCapacity}</dd>
              </div>
            )}
            <div className="grid grid-cols-3 gap-2 py-2.5">
              <dt className="flex items-center gap-1 font-semibold text-[#687586]">
                <Accessibility className="h-3.5 w-3.5 text-[#416784]" />
                Accessibility
              </dt>
              <dd className="col-span-2 text-[#687586]">
                {area.accessibilityVerified && area.accessibilityInfo
                  ? area.accessibilityInfo
                  : 'Accessibility route not yet verified with library facilities.'}
              </dd>
            </div>
          </dl>
        </section>

        <section className="flex flex-col justify-between rounded-md border border-[#E1E6EB] bg-white p-6">
          <div>
            <h2 className="font-heading text-base font-semibold text-[#17324D]">
              Location &amp; Usage Expectations
            </h2>

            <div className="mt-4 rounded border border-[#E1E6EB] bg-[#F7F8FA] p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#416784]">
                Illustrative Navigation Guidance
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#202B36]">
                {area.locationGuidance}
              </p>
            </div>

            <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-[#687586]">
              Expected Study Conduct
            </h3>
            <ul className="mt-2.5 space-y-2">
              {area.usageExpectations.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-[#202B36]">
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3E8064]"
                    aria-hidden="true"
                  />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>

            {area.importantNotes && (
              <div className="mt-5 rounded border border-[#E1E6EB] bg-[#F7F8FA] p-3 text-xs text-[#687586]">
                <strong className="text-[#202B36]">Important Note:</strong> {area.importantNotes}
              </div>
            )}
          </div>

          <div className="no-print mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E1E6EB] pt-4">
            <span className="text-xs text-[#687586]">
              Information inaccurate or zone signage unclear?
            </span>
            <Link
              to={`/student/feedback?areaId=${area.id}`}
              className="inline-flex items-center gap-1.5 rounded bg-[#17324D] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#10253A]"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Report an Issue</span>
            </Link>
          </div>
        </section>
      </div>

      <FacilityLegend />
    </div>
  );
};
