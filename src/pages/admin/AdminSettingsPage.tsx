import React, { useState } from 'react';
import { Clock, RotateCcw, Save } from 'lucide-react';
import { useStudySpace } from '../../context/StudySpaceContext';
import { ConfirmDialog } from '../../components/ConfirmDialog';

export const AdminSettingsPage: React.FC = () => {
  const { db, updateSettings, simulateStaleTimestamp, resetDemoData } = useStudySpace();
  const [threshold, setThreshold] = useState(db.settings.staleThresholdMinutes);
  const [adminName, setAdminName] = useState(db.settings.demoAdminName);
  const [staleTargetAreaId, setStaleTargetAreaId] = useState(db.areas[0]?.id || '');
  const [resetOpen, setResetOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const safeMinutes = Math.max(5, Math.min(1440, Number(threshold) || 60));
    updateSettings({
      staleThresholdMinutes: safeMinutes,
      demoAdminName: adminName.trim() || 'Library Desk Staff (Demo)',
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="border-b border-[#E1E6EB] pb-4">
        <h1 className="font-heading text-2xl font-semibold text-[#17324D]">
          Prototype Admin Settings
        </h1>
        <p className="mt-1 text-sm text-[#687586]">
          Configure demonstration freshness thresholds, staff label, and evaluation tools.
        </p>
      </div>

      {/* Freshness & Staff Settings */}
      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-md border border-[#E1E6EB] bg-white p-6"
      >
        <h2 className="font-heading text-base font-semibold text-[#17324D]">
          Availability Freshness &amp; Operator Identity
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="stale-threshold"
              className="mb-1 block text-xs font-semibold text-[#202B36]"
            >
              Stale Warning Threshold (minutes)
            </label>
            <input
              id="stale-threshold"
              type="number"
              min={5}
              max={1440}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-sm tabular-nums focus:border-[#17324D] focus:bg-white focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-[#687586]">
              Areas unchecked longer than this duration show a Stale update warning.
            </p>
          </div>

          <div>
            <label htmlFor="demo-actor" className="mb-1 block text-xs font-semibold text-[#202B36]">
              Demo Staff Display Name
            </label>
            <input
              id="demo-actor"
              type="text"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              className="w-full rounded border border-[#E1E6EB] bg-[#F7F8FA] px-3 py-2 text-sm focus:border-[#17324D] focus:bg-white focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-[#687586]">
              Recorded in Activity Log and last-checked metadata on updates.
            </p>
          </div>
        </div>

        <div className="flex justify-end border-t border-[#E1E6EB] pt-4">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded bg-[#17324D] px-4 py-2 text-xs font-medium text-white hover:bg-[#10253A]"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Settings</span>
          </button>
        </div>
      </form>

      {/* Evaluation Helpers */}
      <section className="space-y-4 rounded-md border border-[#E1E6EB] bg-white p-6">
        <h2 className="font-heading text-base font-semibold text-[#17324D]">
          Live Evaluation &amp; Demonstration Utilities
        </h2>
        <p className="text-xs text-[#687586]">
          Use these prototype controls during faculty evaluation to demonstrate stale-timestamp
          warnings or reset all sample data cleanly.
        </p>

        <div className="rounded border border-[#E1E6EB] bg-[#F7F8FA] p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex-1">
              <label
                htmlFor="stale-area-select"
                className="mb-1 block text-xs font-semibold text-[#202B36]"
              >
                Simulate Outdated Check (95 minutes ago)
              </label>
              <select
                id="stale-area-select"
                value={staleTargetAreaId}
                onChange={(e) => setStaleTargetAreaId(e.target.value)}
                className="w-full rounded border border-[#E1E6EB] bg-white px-3 py-2 text-xs text-[#202B36]"
              >
                {db.areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.availabilityStatus})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => staleTargetAreaId && simulateStaleTimestamp(staleTargetAreaId, 95)}
              className="inline-flex items-center gap-1.5 rounded border border-[#B98536] bg-white px-3.5 py-2 text-xs font-medium text-[#8D6220] hover:bg-[#B98536]/10"
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Simulate Stale Warning</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E1E6EB] pt-4">
          <div className="text-xs text-[#687586]">
            Restore the 4 initial illustrative areas, clear feedback, and reset activity log.
          </div>
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex items-center gap-1.5 rounded border border-[#B95B5B]/50 bg-white px-3.5 py-2 text-xs font-medium text-[#B95B5B] hover:bg-[#B95B5B]/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Prototype Data</span>
          </button>
        </div>
      </section>

      <ConfirmDialog
        isOpen={resetOpen}
        title="Reset Demonstration Data"
        description="This will restore all study areas, feedback records, and activity logs to the initial seed dataset."
        confirmLabel="Reset to Initial Seed"
        variant="danger"
        onConfirm={() => {
          resetDemoData();
          setResetOpen(false);
        }}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
};
