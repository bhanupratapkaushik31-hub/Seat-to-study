import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AdminSession,
  AvailabilityStatus,
  FeedbackCategory,
  FeedbackStatus,
  PrototypeDatabase,
  PrototypeSettings,
  StudyArea,
  StudentFeedback,
  ZoneType,
} from '../types/studySpace';
import {
  loadAdminSession,
  loadDatabase,
  resetDatabaseToSeed,
  saveAdminSession,
  saveDatabase,
} from '../services/storageService';

export interface ToastItem {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message?: string;
}

export type StudyPreferenceFilter = 'all' | ZoneType;

export interface AreaFormInput {
  name: string;
  floorSection: string;
  mapZoneCode: string;
  zoneType: ZoneType;
  description: string;
  locationGuidance: string;
  deskInfo: string;
  lightingInfo: string;
  powerInfo: string;
  groupCapacity: string | null;
  accessibilityInfo: string | null;
  accessibilityVerified: boolean;
  facilities: StudyArea['facilities'];
  usageExpectations: string[];
  importantNotes: string;
  verificationStatus: StudyArea['verificationStatus'];
  availabilityStatus?: AvailabilityStatus;
}

const PINNED_STORAGE_KEY = 'lpu_study_space_finder_pinned_v1';

interface StudySpaceContextValue {
  db: PrototypeDatabase;
  adminSession: AdminSession | null;
  studyPreference: StudyPreferenceFilter;
  setStudyPreference: (pref: StudyPreferenceFilter) => void;
  pinnedAreaIds: string[];
  togglePinArea: (areaId: string) => void;
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  updateAreaStatus: (areaId: string, newStatus: AvailabilityStatus, note?: string) => void;
  addArea: (input: AreaFormInput) => StudyArea;
  updateArea: (areaId: string, input: AreaFormInput) => void;
  deleteArea: (areaId: string) => void;
  submitFeedback: (input: {
    areaId: string;
    category: FeedbackCategory;
    description: string;
    rating: number | null;
  }) => StudentFeedback;
  updateFeedback: (
    feedbackId: string,
    updates: { status: FeedbackStatus; internalNote: string }
  ) => void;
  updateSettings: (updates: Partial<PrototypeSettings>) => void;
  simulateStaleTimestamp: (areaId: string, minutesAgo: number) => void;
  resetDemoData: () => void;
  loginAdmin: (email?: string, displayName?: string) => void;
  logoutAdmin: () => void;
}

const StudySpaceContext = createContext<StudySpaceContextValue | null>(null);

export const StudySpaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<PrototypeDatabase>(() => loadDatabase());
  const [adminSession, setAdminSession] = useState<AdminSession | null>(() => loadAdminSession());
  const [studyPreference, setStudyPreference] = useState<StudyPreferenceFilter>('all');
  const [pinnedAreaIds, setPinnedAreaIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(PINNED_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const togglePinArea = useCallback((areaId: string) => {
    setPinnedAreaIds((prev) => {
      const next = prev.includes(areaId)
        ? prev.filter((id) => id !== areaId)
        : [areaId, ...prev];
      try {
        localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'lpu_study_space_finder_db_v1') {
        setDb(loadDatabase());
      }
      if (e.key === 'lpu_study_space_finder_admin_session_v1') {
        setAdminSession(loadAdminSession());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const persistDb = useCallback((updater: (prev: PrototypeDatabase) => PrototypeDatabase) => {
    setDb((prev) => {
      const next = updater(prev);
      saveDatabase(next);
      return next;
    });
  }, []);

  const actorName = adminSession?.displayName || db.settings.demoAdminName || 'Library Staff (Demo)';

  const updateAreaStatus = useCallback(
    (areaId: string, newStatus: AvailabilityStatus, note?: string) => {
      const nowIso = new Date().toISOString();
      let targetAreaName = '';
      let prevStatus: AvailabilityStatus | undefined;

      persistDb((prev) => {
        const target = prev.areas.find((a) => a.id === areaId);
        if (!target) return prev;
        targetAreaName = target.name;
        prevStatus = target.availabilityStatus;

        const updatedAreas = prev.areas.map((area) => {
          if (area.id !== areaId) return area;
          return {
            ...area,
            availabilityStatus: newStatus,
            lastCheckedAt: newStatus === 'Not Checked' ? null : nowIso,
            lastCheckedBy: newStatus === 'Not Checked' ? null : actorName,
          };
        });

        const logEntry = {
          id: `ACT-${Date.now().toString().slice(-5)}`,
          timestamp: nowIso,
          actor: actorName,
          actionType: 'STATUS_UPDATED' as const,
          targetId: areaId,
          targetName: target.name,
          summary: `Updated ${target.name} status from ${target.availabilityStatus} to ${newStatus}.`,
          previousStatus: target.availabilityStatus,
          newStatus,
          note: note?.trim() || undefined,
        };

        return {
          ...prev,
          areas: updatedAreas,
          activityLog: [logEntry, ...prev.activityLog],
        };
      });

      if (targetAreaName) {
        addToast({
          type: 'success',
          title: 'Availability status updated',
          message: `${targetAreaName}: ${prevStatus} → ${newStatus}`,
        });
      }
    },
    [actorName, addToast, persistDb]
  );

  const addArea = useCallback(
    (input: AreaFormInput): StudyArea => {
      const nowIso = new Date().toISOString();
      const status = input.availabilityStatus ?? 'Not Checked';
      const newArea: StudyArea = {
        id: `area-${Date.now().toString(36)}`,
        name: input.name.trim(),
        floorSection: input.floorSection.trim(),
        mapZoneCode: input.mapZoneCode.trim() || 'Z-NEW',
        zoneType: input.zoneType,
        availabilityStatus: status,
        lastCheckedAt: status === 'Not Checked' ? null : nowIso,
        lastCheckedBy: status === 'Not Checked' ? null : actorName,
        description: input.description.trim(),
        locationGuidance: input.locationGuidance.trim(),
        deskInfo: input.deskInfo.trim(),
        lightingInfo: input.lightingInfo.trim(),
        powerInfo: input.powerInfo.trim(),
        groupCapacity: input.groupCapacity?.trim() || null,
        accessibilityInfo: input.accessibilityVerified ? input.accessibilityInfo?.trim() || null : null,
        accessibilityVerified: input.accessibilityVerified,
        facilities: input.facilities,
        usageExpectations: input.usageExpectations.filter((u) => u.trim().length > 0),
        importantNotes: input.importantNotes.trim(),
        verificationStatus: input.verificationStatus,
      };

      persistDb((prev) => ({
        ...prev,
        areas: [...prev.areas, newArea],
        activityLog: [
          {
            id: `ACT-${Date.now().toString().slice(-5)}`,
            timestamp: nowIso,
            actor: actorName,
            actionType: 'AREA_ADDED',
            targetId: newArea.id,
            targetName: newArea.name,
            summary: `Added new study area "${newArea.name}" (${newArea.zoneType}).`,
          },
          ...prev.activityLog,
        ],
      }));

      addToast({
        type: 'success',
        title: 'Study area added',
        message: `${newArea.name} is now listed in the prototype directory.`,
      });

      return newArea;
    },
    [actorName, addToast, persistDb]
  );

  const updateArea = useCallback(
    (areaId: string, input: AreaFormInput) => {
      const nowIso = new Date().toISOString();
      persistDb((prev) => {
        const existing = prev.areas.find((a) => a.id === areaId);
        if (!existing) return prev;

        const updatedAreas = prev.areas.map((area) => {
          if (area.id !== areaId) return area;
          return {
            ...area,
            name: input.name.trim(),
            floorSection: input.floorSection.trim(),
            mapZoneCode: input.mapZoneCode.trim() || area.mapZoneCode,
            zoneType: input.zoneType,
            description: input.description.trim(),
            locationGuidance: input.locationGuidance.trim(),
            deskInfo: input.deskInfo.trim(),
            lightingInfo: input.lightingInfo.trim(),
            powerInfo: input.powerInfo.trim(),
            groupCapacity: input.groupCapacity?.trim() || null,
            accessibilityInfo: input.accessibilityVerified ? input.accessibilityInfo?.trim() || null : null,
            accessibilityVerified: input.accessibilityVerified,
            facilities: input.facilities,
            usageExpectations: input.usageExpectations.filter((u) => u.trim().length > 0),
            importantNotes: input.importantNotes.trim(),
            verificationStatus: input.verificationStatus,
          };
        });

        return {
          ...prev,
          areas: updatedAreas,
          activityLog: [
            {
              id: `ACT-${Date.now().toString().slice(-5)}`,
              timestamp: nowIso,
              actor: actorName,
              actionType: 'AREA_EDITED',
              targetId: areaId,
              targetName: input.name.trim(),
              summary: `Updated area details and facility metadata for "${input.name.trim()}".`,
            },
            ...prev.activityLog,
          ],
        };
      });

      addToast({
        type: 'success',
        title: 'Study area updated',
        message: `Saved changes to ${input.name.trim()}.`,
      });
    },
    [actorName, addToast, persistDb]
  );

  const deleteArea = useCallback(
    (areaId: string) => {
      const nowIso = new Date().toISOString();
      let removedName = '';
      persistDb((prev) => {
        const target = prev.areas.find((a) => a.id === areaId);
        if (!target) return prev;
        removedName = target.name;
        return {
          ...prev,
          areas: prev.areas.filter((a) => a.id !== areaId),
          activityLog: [
            {
              id: `ACT-${Date.now().toString().slice(-5)}`,
              timestamp: nowIso,
              actor: actorName,
              actionType: 'AREA_DELETED',
              targetId: areaId,
              targetName: target.name,
              summary: `Removed study area "${target.name}" from the directory.`,
            },
            ...prev.activityLog,
          ],
        };
      });

      if (removedName) {
        addToast({
          type: 'info',
          title: 'Study area removed',
          message: `${removedName} has been deleted from the prototype directory.`,
        });
      }
    },
    [actorName, addToast, persistDb]
  );

  const submitFeedback = useCallback(
    (input: {
      areaId: string;
      category: FeedbackCategory;
      description: string;
      rating: number | null;
    }): StudentFeedback => {
      const nowIso = new Date().toISOString();
      const matchedArea = db.areas.find((a) => a.id === input.areaId);
      const areaName = matchedArea?.name || 'General Library Area';
      const newFeedback: StudentFeedback = {
        id: `FB-${(1000 + db.feedback.length + 1).toString()}`,
        areaId: input.areaId,
        areaName,
        category: input.category,
        description: input.description.trim(),
        rating: input.rating,
        submittedAt: nowIso,
        status: 'Pending',
        internalNote: '',
        reviewedBy: null,
        updatedAt: null,
      };

      persistDb((prev) => ({
        ...prev,
        feedback: [newFeedback, ...prev.feedback],
        activityLog: [
          {
            id: `ACT-${Date.now().toString().slice(-5)}`,
            timestamp: nowIso,
            actor: 'Anonymous Student User',
            actionType: 'FEEDBACK_SUBMITTED',
            targetId: newFeedback.id,
            targetName: areaName,
            summary: `Student reported "${input.category}" for ${areaName} (${newFeedback.id}).`,
          },
          ...prev.activityLog,
        ],
      }));

      addToast({
        type: 'success',
        title: 'Feedback submitted',
        message: `Reference ${newFeedback.id} recorded for staff review.`,
      });

      return newFeedback;
    },
    [addToast, db.areas, db.feedback.length, persistDb]
  );

  const updateFeedback = useCallback(
    (feedbackId: string, updates: { status: FeedbackStatus; internalNote: string }) => {
      const nowIso = new Date().toISOString();
      let targetLabel = '';
      persistDb((prev) => {
        const existing = prev.feedback.find((f) => f.id === feedbackId);
        if (!existing) return prev;
        targetLabel = `${existing.id} (${existing.areaName})`;

        return {
          ...prev,
          feedback: prev.feedback.map((item) =>
            item.id === feedbackId
              ? {
                  ...item,
                  status: updates.status,
                  internalNote: updates.internalNote,
                  reviewedBy: actorName,
                  updatedAt: nowIso,
                }
              : item
          ),
          activityLog: [
            {
              id: `ACT-${Date.now().toString().slice(-5)}`,
              timestamp: nowIso,
              actor: actorName,
              actionType: 'FEEDBACK_UPDATED',
              targetId: feedbackId,
              targetName: existing.areaName,
              summary: `Marked feedback ${feedbackId} (${existing.areaName}) as ${updates.status}.`,
              note: updates.internalNote.trim() || undefined,
            },
            ...prev.activityLog,
          ],
        };
      });

      if (targetLabel) {
        addToast({
          type: 'success',
          title: 'Feedback status updated',
          message: `${targetLabel} marked ${updates.status}.`,
        });
      }
    },
    [actorName, addToast, persistDb]
  );

  const updateSettings = useCallback(
    (updates: Partial<PrototypeSettings>) => {
      const nowIso = new Date().toISOString();
      persistDb((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...updates,
        },
        activityLog: [
          {
            id: `ACT-${Date.now().toString().slice(-5)}`,
            timestamp: nowIso,
            actor: actorName,
            actionType: 'SETTINGS_UPDATED',
            targetId: 'settings',
            targetName: 'Prototype Configuration',
            summary: `Updated prototype configuration (stale threshold: ${updates.staleThresholdMinutes ?? prev.settings.staleThresholdMinutes} mins).`,
          },
          ...prev.activityLog,
        ],
      }));
      addToast({
        type: 'success',
        title: 'Settings saved',
        message: 'Prototype configuration updated.',
      });
    },
    [actorName, addToast, persistDb]
  );

  const simulateStaleTimestamp = useCallback(
    (areaId: string, minutesAgo: number) => {
      const pastIso = new Date(Date.now() - minutesAgo * 60 * 1000).toISOString();
      const nowIso = new Date().toISOString();
      let areaName = '';
      persistDb((prev) => {
        const target = prev.areas.find((a) => a.id === areaId);
        if (!target) return prev;
        areaName = target.name;
        const nextStatus = target.availabilityStatus === 'Not Checked' ? 'Moderate' : target.availabilityStatus;
        return {
          ...prev,
          areas: prev.areas.map((a) =>
            a.id === areaId
              ? {
                  ...a,
                  availabilityStatus: nextStatus,
                  lastCheckedAt: pastIso,
                  lastCheckedBy: 'Simulated Stale Check (Demo)',
                }
              : a
          ),
          activityLog: [
            {
              id: `ACT-${Date.now().toString().slice(-5)}`,
              timestamp: nowIso,
              actor: actorName,
              actionType: 'SETTINGS_UPDATED',
              targetId: areaId,
              targetName: target.name,
              summary: `Demo test: backdated ${target.name} check timestamp by ${minutesAgo} mins to demonstrate stale-data warning.`,
            },
            ...prev.activityLog,
          ],
        };
      });
      if (areaName) {
        addToast({
          type: 'warning',
          title: 'Stale timestamp simulated',
          message: `${areaName} last-checked time set to ${minutesAgo} minutes ago.`,
        });
      }
    },
    [actorName, addToast, persistDb]
  );

  const resetDemoData = useCallback(() => {
    const fresh = resetDatabaseToSeed();
    setDb(fresh);
    addToast({
      type: 'info',
      title: 'Demonstration data reset',
      message: 'All study areas, feedback, and logs have been restored to initial seed records.',
    });
  }, [addToast]);

  const loginAdmin = useCallback((email?: string, displayName?: string) => {
    const session: AdminSession = {
      isAuthenticated: true,
      email: email?.trim() || 'staff.demo@lpu-prototype.edu',
      displayName: displayName?.trim() || 'Library Desk Staff (Demo)',
      role: 'Prototype Circulation & Supervisor Demo',
      loggedInAt: new Date().toISOString(),
    };
    saveAdminSession(session);
    setAdminSession(session);
  }, []);

  const logoutAdmin = useCallback(() => {
    saveAdminSession(null);
    setAdminSession(null);
  }, []);

  return (
    <StudySpaceContext.Provider
      value={{
        db,
        adminSession,
        studyPreference,
        setStudyPreference,
        pinnedAreaIds,
        togglePinArea,
        toasts,
        addToast,
        dismissToast,
        updateAreaStatus,
        addArea,
        updateArea,
        deleteArea,
        submitFeedback,
        updateFeedback,
        updateSettings,
        simulateStaleTimestamp,
        resetDemoData,
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </StudySpaceContext.Provider>
  );
};

export function useStudySpace(): StudySpaceContextValue {
  const ctx = useContext(StudySpaceContext);
  if (!ctx) {
    throw new Error('useStudySpace must be used within a StudySpaceProvider');
  }
  return ctx;
}
