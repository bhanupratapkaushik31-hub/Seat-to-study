import type { AvailabilityStatus, StudyArea } from '../types/studySpace';

const STATUS_PRIORITY: Record<AvailabilityStatus, number> = {
  Available: 0,
  Moderate: 1,
  'Not Checked': 2,
  Busy: 3,
};

export interface AlternativeRecommendation {
  area: StudyArea;
  reason: string;
}

/**
 * Returns same-category alternative study areas, strictly preserving zone type
 * (Quiet Zone -> Quiet Zone only; Collaborative Zone -> Collaborative Zone only).
 */
export function getAlternativeRecommendations(
  currentArea: StudyArea,
  allAreas: StudyArea[]
): AlternativeRecommendation[] {
  const sameCategoryOthers = allAreas.filter(
    (area) => area.id !== currentArea.id && area.zoneType === currentArea.zoneType
  );

  // Exclude other areas that are also Busy unless no better option exists?
  // Prompt: "When a student opens an area marked BUSY, show suitable alternative spaces of the same study type... If no suitable alternative exists, communicate that clearly."
  // Prioritize Available, then Moderate, then Not Checked. Never recommend a Busy area as a "suitable" relief option.
  const candidates = sameCategoryOthers
    .filter((area) => area.availabilityStatus !== 'Busy')
    .sort((a, b) => {
      const statusDiff = STATUS_PRIORITY[a.availabilityStatus] - STATUS_PRIORITY[b.availabilityStatus];
      if (statusDiff !== 0) return statusDiff;
      const timeA = a.lastCheckedAt ? new Date(a.lastCheckedAt).getTime() : 0;
      const timeB = b.lastCheckedAt ? new Date(b.lastCheckedAt).getTime() : 0;
      return timeB - timeA;
    });

  return candidates.map((area) => {
    const sharedFacilities: string[] = [];
    if (currentArea.facilities.power && area.facilities.power) sharedFacilities.push('power access');
    if (currentArea.facilities.desk && area.facilities.desk) sharedFacilities.push('individual desks');
    if (currentArea.facilities.lighting && area.facilities.lighting) sharedFacilities.push('study lighting');
    if (currentArea.facilities.groupSeating && area.facilities.groupSeating) sharedFacilities.push('group seating');

    let statusNote = '';
    if (area.availabilityStatus === 'Available') {
      statusNote = 'Currently marked Available';
    } else if (area.availabilityStatus === 'Moderate') {
      statusNote = 'Currently marked Moderate (some seats may remain)';
    } else {
      statusNote = 'Status is Not Checked — verify availability on site';
    }

    const facilityNote =
      sharedFacilities.length > 0
        ? `Matches ${currentArea.zoneType.toLowerCase()} needs with ${sharedFacilities.join(', ')}.`
        : `Matches ${currentArea.zoneType.toLowerCase()} expectations.`;

    return {
      area,
      reason: `${statusNote}. ${facilityNote}`,
    };
  });
}

export function sortStudyAreas(
  areas: StudyArea[],
  sortBy: 'recommended' | 'recent' | 'name'
): StudyArea[] {
  const copy = [...areas];
  if (sortBy === 'name') {
    return copy.sort((a, b) => a.name.localeCompare(b.name));
  }
  if (sortBy === 'recent') {
    return copy.sort((a, b) => {
      const timeA = a.lastCheckedAt ? new Date(a.lastCheckedAt).getTime() : -1;
      const timeB = b.lastCheckedAt ? new Date(b.lastCheckedAt).getTime() : -1;
      return timeB - timeA;
    });
  }
  // Recommended: Available first, then Moderate, then Not Checked, then Busy, tie-broken by recency
  return copy.sort((a, b) => {
    const statusDiff = STATUS_PRIORITY[a.availabilityStatus] - STATUS_PRIORITY[b.availabilityStatus];
    if (statusDiff !== 0) return statusDiff;
    const timeA = a.lastCheckedAt ? new Date(a.lastCheckedAt).getTime() : 0;
    const timeB = b.lastCheckedAt ? new Date(b.lastCheckedAt).getTime() : 0;
    return timeB - timeA;
  });
}
