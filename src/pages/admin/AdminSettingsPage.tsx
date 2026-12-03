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
      <div className="border-b border-white/10 pb-4">
        <span className="text-[10px] font-semibold tracking-widest text-[#C5A46D] uppercase">
          System Configuration
        </span>
        <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#F7F5EF]">
          Admin Settings
        </h1>
      </div>

      <form onSubmit={handleSave} className="ql-admin-panel space-y-4 p-6">
        <div className="flex items-center gap-2.5">
          <Sliders className="h-4 w-4 text-[#C5A46D]" />
          <h2 className="font-editorial text-xl font-semibold text-[#F7F5EF]">
            Availability Freshness &amp; Staff Identity
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="stale-threshold"
              className="mb-1.5 block font-heading text-xs font-semibold text-[#D7DDE0]"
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
              className="w-full rounded-lg border border-white/12 bg-[#111416] px-3 py-2 text-xs text-white tabular-nums focus:border-[#56C8D8] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="demo-actor"
              className="mb-1.5 block font-heading text-xs font-semibold text-[#D7DDE0]"
            >
              Staff Display Name
            </label>
            <input
              id="demo-actor"
              type="text"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              className="w-full rounded-lg border border-white/12 bg-[#111416] px-3 py-2 text-xs text-white focus:border-[#56C8D8] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-white/10 pt-4">
          <button
            type="submit"
            className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-[#C5A46D] px-4 py-2 text-xs font-semibold text-[#193B32]"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Settings</span>
          </button>
        </div>
      </form>

      <section className="ql-admin-panel space-y-4 p-6">
        <div className="flex items-center gap-2.5">
          <Wrench className="h-4 w-4 text-[#C5A46D]" />
          <h2 className="font-editorial text-xl font-semibold text-[#F7F5EF]">
            Prototype Evaluation Tools
          </h2>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#101D19] p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex-1">
              <label
                htmlFor="stale-area-select"
                className="mb-1 block font-heading text-xs font-semibold text-[#D7DDE0]"
              >
                Simulate Outdated Check (95 minutes ago)
              </label>
              <select
                id="stale-area-select"
                value={staleTargetAreaId}
                onChange={(e) => setStaleTargetAreaId(e.target.value)}
                className="w-full rounded-lg border border-white/12 bg-[#202629] px-3 py-2 text-xs text-white"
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
              className="tactile-btn inline-flex items-center gap-1.5 rounded-lg border border-[#C6A66B]/40 bg-[#C6A66B]/15 px-3.5 py-2 font-heading text-xs font-semibold text-[#C6A66B]"
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Simulate Stale Warning</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <p className="text-xs text-[#9EA7AC]">
            Restore initial study areas, 480 sample seats, bookings, and standing telemetry.
          </p>
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="tactile-btn inline-flex items-center gap-1.5 rounded-lg border border-[#D86D6D]/40 bg-[#D86D6D]/10 px-4 py-2 font-heading text-xs font-semibold text-[#F0A0A0]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Prototype Data</span>
          </button>
        </div>
      </section>

      <ConfirmDialog
        isOpen={resetOpen}
        title="Reset Demonstration Data"
        description="Restore all study areas, floor seats, bookings, feedback, and explorer points to the initial seed state."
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
