import type {
  AdminSession,
  PrototypeDatabase,
  StudyArea,
} from '../types/studySpace';

const DB_STORAGE_KEY = 'lpu_study_space_finder_db_v1';
const ADMIN_SESSION_KEY = 'lpu_study_space_finder_admin_session_v1';

function minutesAgoIso(minutes: number): string {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString();
}

export function createInitialSeedDatabase(): PrototypeDatabase {
  const areas: StudyArea[] = [
    {
      id: 'area-quiet-reading',
      name: 'Quiet Reading Area',
      floorSection: 'Illustrative Zone A · Level 1 (Sample)',
      mapZoneCode: 'Z-A1',
      zoneType: 'Quiet Zone',
      availabilityStatus: 'Moderate',
      lastCheckedAt: minutesAgoIso(12),
      lastCheckedBy: 'Library Desk Staff (Demo)',
      description:
        'Illustrative quiet study area intended for focused reading, exam preparation, and individual desk work.',
      locationGuidance:
        'Illustrative route: Enter main reading zone and proceed toward the quiet individual desk bays (Zone A1). Confirm exact signage on site.',
      deskInfo: 'Individual reading desks (sample data — verify on site)',
      lightingInfo: 'Overhead & task lighting available (sample data)',
      powerInfo: 'Wall and perimeter power outlets available (sample data)',
      groupCapacity: null,
      accessibilityInfo: null,
      accessibilityVerified: false,
      facilities: {
        desk: true,
        power: true,
        lighting: true,
        groupSeating: false,
        quietEnvironment: true,
      },
      usageExpectations: [
        'Maintain silent individual study; avoid voice calls and group conversations.',
        'Keep devices on silent mode and use headphones at low volume if needed.',
        'Do not leave belongings unattended to hold seats for extended periods without checking library policy.',
      ],
      importantNotes:
        'Sample prototype entry. Area name, exact power outlet count, and quiet-zone designation require verification with LPU Library Administration.',
      verificationStatus: 'Awaiting Library Verification',
    },
    {
      id: 'area-reference-section',
      name: 'Reference Section',
      floorSection: 'Illustrative Zone A · Level 1 (Sample)',
      mapZoneCode: 'Z-A2',
      zoneType: 'Quiet Zone',
      availabilityStatus: 'Available',
      lastCheckedAt: minutesAgoIso(18),
      lastCheckedBy: 'Library Desk Staff (Demo)',
      description:
        'Illustrative quiet reference-book study area suited for textbook reading, note review, and low-distraction solo work.',
      locationGuidance:
        'Illustrative route: Adjacent to the reference shelves in Zone A2, away from main entry corridors. Confirm exact location on site.',
      deskInfo: 'Standard reading tables for solo study (sample data)',
      lightingInfo: 'Consistent ceiling lighting (sample data)',
      powerInfo: 'Limited or unconfirmed power access (verify on site)',
      groupCapacity: null,
      accessibilityInfo: null,
      accessibilityVerified: false,
      facilities: {
        desk: true,
        power: false,
        lighting: true,
        groupSeating: false,
        quietEnvironment: true,
      },
      usageExpectations: [
        'Silent individual study only; suitable for reading and notebook work.',
        'Return reference volumes to designated trolleys or shelves per library rules.',
        'Ideal alternative when primary reading bays are busy and laptop charging is not immediately required.',
      ],
      importantNotes:
        'Sample prototype entry. Power outlet availability is marked unavailable in sample data; verify locally before settling for laptop work.',
      verificationStatus: 'Awaiting Library Verification',
    },
    {
      id: 'area-collaborative-study',
      name: 'Collaborative Study Area',
      floorSection: 'Illustrative Zone B · Level 2 (Sample)',
      mapZoneCode: 'Z-B1',
      zoneType: 'Collaborative Zone',
      availabilityStatus: 'Busy',
      lastCheckedAt: minutesAgoIso(24),
      lastCheckedBy: 'Reading-Room Supervisor (Demo)',
      description:
        'Illustrative shared study space designed for small student teams working together on coursework, coding, or presentation planning.',
      locationGuidance:
        'Illustrative route: Proceed to the designated collaborative wing (Zone B1), separated from silent reading rooms. Confirm signage on site.',
      deskInfo: 'Shared multi-seat tables (sample data)',
      lightingInfo: 'Bright general lighting (sample data)',
      powerInfo: 'Power access not confirmed in sample data (verify on site)',
      groupCapacity: '4–6 students per shared table (illustrative)',
      accessibilityInfo: null,
      accessibilityVerified: false,
      facilities: {
        desk: true,
        power: false,
        lighting: true,
        groupSeating: true,
        quietEnvironment: false,
      },
      usageExpectations: [
        'Moderate discussion and peer collaboration are permitted.',
        'Keep conversation volume considerate of neighbouring study groups.',
        'Prefer this zone over quiet reading rooms whenever working in pairs or small groups.',
      ],
      importantNotes:
        'Sample prototype entry. Group seating capacity and permitted noise boundaries require confirmation from library supervisors.',
      verificationStatus: 'Awaiting Library Verification',
    },
    {
      id: 'area-group-discussion',
      name: 'Group Discussion Area',
      floorSection: 'Illustrative Zone B · Level 2 (Sample)',
      mapZoneCode: 'Z-B2',
      zoneType: 'Collaborative Zone',
      availabilityStatus: 'Not Checked',
      lastCheckedAt: null,
      lastCheckedBy: null,
      description:
        'Illustrative discussion-friendly area intended for project team coordination, presentation practice, and laptop-supported group sessions.',
      locationGuidance:
        'Illustrative route: Located near the collaborative zone perimeter (Zone B2). Confirm approved access and route with library staff.',
      deskInfo: 'Group seating clusters (verify desk configuration on site)',
      lightingInfo: 'General overhead lighting (sample data)',
      powerInfo: 'Shared power outlets near seating clusters (sample data)',
      groupCapacity: '4–8 students per group cluster (illustrative)',
      accessibilityInfo: null,
      accessibilityVerified: false,
      facilities: {
        desk: false,
        power: true,
        lighting: true,
        groupSeating: true,
        quietEnvironment: false,
      },
      usageExpectations: [
        'Active academic discussion permitted within approved library guidelines.',
        'Be mindful of shared space during examination periods.',
        'Because status is currently Not Checked, verify occupancy on arrival.',
      ],
      importantNotes:
        'No recent availability check has been logged for this area. Status is intentionally shown as Not Checked without a fabricated timestamp.',
      verificationStatus: 'Awaiting Library Verification',
    },
  ];

  const activityLog = [
    {
      id: 'ACT-1003',
      timestamp: minutesAgoIso(12),
      actor: 'Library Desk Staff (Demo)',
      actionType: 'STATUS_UPDATED' as const,
      targetId: 'area-quiet-reading',
      targetName: 'Quiet Reading Area',
      summary: 'Demonstration seed update: Quiet Reading Area recorded as Moderate.',
      previousStatus: 'Available' as const,
      newStatus: 'Moderate' as const,
      note: 'Initial illustrative prototype record.',
    },
    {
      id: 'ACT-1002',
      timestamp: minutesAgoIso(18),
      actor: 'Library Desk Staff (Demo)',
      actionType: 'STATUS_UPDATED' as const,
      targetId: 'area-reference-section',
      targetName: 'Reference Section',
      summary: 'Demonstration seed update: Reference Section recorded as Available.',
      previousStatus: 'Moderate' as const,
      newStatus: 'Available' as const,
      note: 'Initial illustrative prototype record.',
    },
    {
      id: 'ACT-1001',
      timestamp: minutesAgoIso(24),
      actor: 'Reading-Room Supervisor (Demo)',
      actionType: 'STATUS_UPDATED' as const,
      targetId: 'area-collaborative-study',
      targetName: 'Collaborative Study Area',
      summary: 'Demonstration seed update: Collaborative Study Area recorded as Busy.',
      previousStatus: 'Moderate' as const,
      newStatus: 'Busy' as const,
      note: 'Initial illustrative prototype record.',
    },
  ];

  return {
    version: 1,
    areas,
    feedback: [],
    activityLog,
    settings: {
      staleThresholdMinutes: 60,
      demoAdminName: 'Library Desk Staff (Demo)',
      demoAdminEmail: 'staff.demo@lpu-prototype.edu',
    },
  };
}

export function loadDatabase(): PrototypeDatabase {
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (!raw) {
      const seed = createInitialSeedDatabase();
      saveDatabase(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as PrototypeDatabase;
    if (!parsed || !Array.isArray(parsed.areas)) {
      const seed = createInitialSeedDatabase();
      saveDatabase(seed);
      return seed;
    }
    return parsed;
  } catch {
    const seed = createInitialSeedDatabase();
    return seed;
  }
}

export function saveDatabase(db: PrototypeDatabase): void {
  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function resetDatabaseToSeed(): PrototypeDatabase {
  const seed = createInitialSeedDatabase();
  saveDatabase(seed);
  return seed;
}

export function loadAdminSession(): AdminSession | null {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminSession;
    return parsed?.isAuthenticated ? parsed : null;
  } catch {
    return null;
  }
}

export function saveAdminSession(session: AdminSession | null): void {
  try {
    if (!session) {
      localStorage.removeItem(ADMIN_SESSION_KEY);
    } else {
      localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore
  }
}
