import type { AvailabilityStatus } from '../types/studySpace';

export const STATUS_DESCRIPTIONS: Record<AvailabilityStatus, { label: string; shortDesc: string; detailDesc: string }> = {
  Available: {
    label: 'Available',
    shortDesc: 'Appears available according to the last recorded update.',
    detailDesc: 'Appears available according to the last recorded update. Confirm local seat suitability on arrival.',
  },
  Moderate: {
    label: 'Moderate',
    shortDesc: 'Some availability may remain; confirm on arrival.',
    detailDesc: 'Some seats may remain, though availability can change quickly. Consider checking alternatives of the same zone type.',
  },
  Busy: {
    label: 'Busy',
    shortDesc: 'The area is currently marked busy according to the last recorded update.',
    detailDesc: 'Marked busy at the last check. Review suggested alternatives of the same study type before walking here.',
  },
  'Not Checked': {
    label: 'Not Checked',
    shortDesc: 'No verified recent update is available.',
    detailDesc: 'No recent manual check has been recorded for this area. Confirm availability directly on site.',
  },
};

export function formatTimestamp(isoString: string | null): string {
  if (!isoString) return 'Not available';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Not available';

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatTimeOnly(isoString: string | null): string {
  if (!isoString) return 'Not available';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Not available';

  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatRelativeTime(isoString: string | null): string {
  if (!isoString) return 'No recent check recorded';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Not available';

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'Just now';
  if (diffMins === 1) return '1 min ago';
  if (diffMins < 60) return `${diffMins} mins ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours === 1) return '1 hr ago';
  if (diffHours < 24) return `${diffHours} hrs ago`;

  const diffDays = Math.floor(diffHours / 24);
  return diffDays === 1 ? '1 day ago' : `${diffDays} days ago`;
}

export function isStatusStale(
  status: AvailabilityStatus,
  lastCheckedAt: string | null,
  staleThresholdMinutes: number
): boolean {
  if (status === 'Not Checked' || !lastCheckedAt) {
    return false;
  }
  const timestamp = new Date(lastCheckedAt).getTime();
  if (Number.isNaN(timestamp)) return false;
  const ageMinutes = (Date.now() - timestamp) / 60000;
  return ageMinutes > staleThresholdMinutes;
}

export function getMinutesSinceCheck(lastCheckedAt: string | null): number | null {
  if (!lastCheckedAt) return null;
  const timestamp = new Date(lastCheckedAt).getTime();
  if (Number.isNaN(timestamp)) return null;
  return Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
}
