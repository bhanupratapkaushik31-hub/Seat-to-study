export type ZoneType = 'Quiet Zone' | 'Collaborative Zone';

export type AvailabilityStatus = 'Available' | 'Moderate' | 'Busy' | 'Not Checked';

export type VerificationStatus = 'Awaiting Library Verification' | 'Verified';

export interface FacilityFlags {
  desk: boolean;
  power: boolean;
  lighting: boolean;
  groupSeating: boolean;
  quietEnvironment: boolean;
}

export interface StudyArea {
  id: string;
  name: string;
  floorSection: string;
  mapZoneCode: string;
  zoneType: ZoneType;
  availabilityStatus: AvailabilityStatus;
  lastCheckedAt: string | null;
  lastCheckedBy: string | null;
  description: string;
  locationGuidance: string;
  deskInfo: string;
  lightingInfo: string;
  powerInfo: string;
  groupCapacity: string | null;
  accessibilityInfo: string | null;
  accessibilityVerified: boolean;
  facilities: FacilityFlags;
  usageExpectations: string[];
  importantNotes: string;
  verificationStatus: VerificationStatus;
}

export type FeedbackCategory =
  | 'Incorrect availability information'
  | 'Unclear zone label'
  | 'Facility information issue'
  | 'Location information issue'
  | 'Other';

export type FeedbackStatus = 'Pending' | 'Reviewed' | 'Resolved';

export interface StudentFeedback {
  id: string;
  areaId: string;
  areaName: string;
  category: FeedbackCategory;
  description: string;
  rating: number | null;
  submittedAt: string;
  status: FeedbackStatus;
  internalNote: string;
  reviewedBy: string | null;
  updatedAt: string | null;
}

export type ActivityActionType =
  | 'STATUS_UPDATED'
  | 'AREA_ADDED'
  | 'AREA_EDITED'
  | 'AREA_DELETED'
  | 'FEEDBACK_SUBMITTED'
  | 'FEEDBACK_UPDATED'
  | 'SETTINGS_UPDATED';

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  actionType: ActivityActionType;
  targetId: string;
  targetName: string;
  summary: string;
  previousStatus?: AvailabilityStatus;
  newStatus?: AvailabilityStatus;
  note?: string;
}

export interface PrototypeSettings {
  staleThresholdMinutes: number;
  demoAdminName: string;
  demoAdminEmail: string;
}

export interface AdminSession {
  isAuthenticated: boolean;
  email: string;
  displayName: string;
  role: string;
  loggedInAt: string;
}

export interface PrototypeDatabase {
  version: number;
  areas: StudyArea[];
  feedback: StudentFeedback[];
  activityLog: ActivityLogEntry[];
  settings: PrototypeSettings;
}
