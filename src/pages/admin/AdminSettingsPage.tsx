import React, { useState } from 'react';
import { Clock, RotateCcw, Save, Sliders, Wrench } from 'lucide-react';
import { useStudySpace } from '../../context/StudySpaceContext';
import { useSeatFinder } from '../../context/SeatFinderContext';
import { ConfirmDialog } from '../../components/ConfirmDialog';

export const AdminSettingsPage: React.FC = () => {
  const { db, updateSettings, simulateStaleTimestamp, resetDemoData } = useStudySpace();
  const { resetAll: resetSeatFinder } = useSeatFinder();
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
    <div className="animate-page-enter mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-black text-[#283746]">Admin Settings</h1>
        <p className="text-xs text-[#5C6F82]">
          Configure demonstration freshness thresholds, staff label, and evaluation helpers.
        </p>
      </div>

      {/* Freshness & Operator Identity */}
      <form onSubmit={handleSave} className="cozy-card space-y-4 p-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A9D8F2] text-[#283746]">
            <Sliders className="h-4 w-4" />
          </span>
          <h2 className="font-heading text-base font-black text-[#283746]">
            Availability Freshness &amp; Staff Profile
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="stale-threshold"
              className="mb-1.5 block font-heading text-xs font-extrabold text-[#283746]"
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
              className="w-full rounded-2xl border border-[#DCE7F2] bg-[#FAFBFD] px-3.5 py-2.5 text-sm font-semibold tabular-nums focus:border-[#356B91] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="demo-actor"
              className="mb-1.5 block font-heading text-xs font-extrabold text-[#283746]"
            >
              Staff Display Name
            </label>
            <input
              id="demo-actor"
              type="text"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              className="w-full rounded-2xl border border-[#DCE7F2] bg-[#FAFBFD] px-3.5 py-2.5 text-sm font-semibold focus:border-[#356B91] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-[#EEF4F9] pt-4">
          <button
            type="submit"
            className="tactile-btn inline-flex items-center gap-1.5 rounded-2xl bg-[#356B91] px-5 py-2.5 font-heading text-xs font-extrabold text-white shadow-sm hover:bg-[#2A5778]"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Settings</span>
          </button>
        </div>
      </form>

      {/* Evaluation Utilities */}
      <section className="cozy-card space-y-4 p-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFE69A] text-[#7A5410]">
            <Wrench className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-heading text-base font-black text-[#283746]">
              Demonstration Utilities
            </h2>
            <p className="text-xs text-[#5C6F82]">
              Test stale-timestamp warnings or reset prototype seats &amp; bookings cleanly.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5EEF6] bg-[#FAFBFD] p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex-1">
              <label
                htmlFor="stale-area-select"
                className="mb-1 block font-heading text-xs font-extrabold text-[#283746]"
              >
                Simulate Outdated Check (95 minutes ago)
              </label>
              <select
                id="stale-area-select"
                value={staleTargetAreaId}
                onChange={(e) => setStaleTargetAreaId(e.target.value)}
                className="w-full rounded-xl border border-[#DCE7F2] bg-white px-3 py-2 text-xs font-semibold text-[#283746]"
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
              className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-[#F0B95C] bg-[#FFF8EB] px-4 py-2 font-heading text-xs font-extrabold text-[#946312]"
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Simulate Stale Warning</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF4F9] pt-4">
          <p className="text-xs text-[#5C6F82]">
            Restore all initial seed areas, 480 sample seats, bookings, and XP progress.
          </p>
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-[#F5D6D6] bg-[#FFF5F5] px-4 py-2 font-heading text-xs font-extrabold text-[#C25555]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Prototype Data</span>
          </button>
        </div>
      </section>

      <ConfirmDialog
        isOpen={resetOpen}
        title="Reset Demonstration Data"
        description="This restores all study areas, floor seats, bookings, feedback, and explorer XP to the initial seed dataset."
        confirmLabel="Reset to Initial Seed"
        variant="danger"
        onConfirm={() => {
          resetDemoData();
          resetSeatFinder();
          setResetOpen(false);
        }}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
};
