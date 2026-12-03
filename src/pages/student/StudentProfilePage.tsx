import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Check, Save, ShieldCheck } from 'lucide-react';
import { ArchitecturalStudentShell } from '../../components/architectural/ArchitecturalStudentShell';
import { useSeatFinder } from '../../context/SeatFinderContext';
import type { StudentGamificationProfile } from '../../types/seatFinder';

const ZONE_PREFS: StudentGamificationProfile['preferredZoneType'][] = [
  'Silent Reading',
  'Individual Study',
  'Laptop Zone',
  'Group Discussion',
];

export const StudentProfilePage: React.FC = () => {
  const { gamification, updateStudentProfile, currentStudentBookings, getSeat } = useSeatFinder();
  const [displayName, setDisplayName] = useState(gamification.studentName);
  const [prefZone, setPrefZone] = useState(gamification.preferredZoneType);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateStudentProfile({ studentName: displayName, preferredZoneType: prefZone });
    setSaved(true);
    setTimeout(() => setSaved(false), 2400);
  };

  return (
    <ArchitecturalStudentShell>
      <div className="animate-page-enter space-y-6">
        <div className="border-b border-[#E2DDD2] pb-4">
          <span className="font-heading text-[11px] font-bold tracking-widest text-[#927A55] uppercase">
            Student Account
          </span>
          <h1 className="font-editorial text-3xl font-semibold text-[#111416]">
            Profile &amp; Study Preferences
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="arch-surface p-6 lg:col-span-5">
            <div className="flex items-center gap-4 border-b border-[#EAE6DC] pb-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#111416] font-heading text-lg font-bold text-[#C6A66B]">
                {gamification.avatarInitials}
              </div>
              <div>
                <h2 className="font-heading text-lg font-bold text-[#111416]">
                  {gamification.studentName}
                </h2>
                <p className="text-xs font-semibold text-[#927A55]">
                  Level {gamification.levelNumber} · {gamification.levelTitle}
                </p>
                <p className="text-[11px] text-[#5C666B] tabular-nums">
                  {gamification.focusPoints} Focus Points
                </p>
              </div>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block font-heading text-xs font-bold text-[#111416]">
                  Display Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-lg border border-[#E2DDD2] bg-[#FAF8F3] px-3 py-2 text-sm text-[#111416] focus:border-[#927A55] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <span className="mb-1.5 block font-heading text-xs font-bold text-[#111416]">
                  Preferred Study Zone
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {ZONE_PREFS.map((z) => (
                    <button
                      key={z}
                      type="button"
                      onClick={() => setPrefZone(z)}
                      className={`rounded-lg border px-3 py-2 text-left font-heading text-xs font-semibold transition-colors ${
                        prefZone === z
                          ? 'border-[#111416] bg-[#111416] text-[#F5F2EA]'
                          : 'border-[#E2DDD2] bg-white text-[#414B50] hover:bg-[#FAF8F3]'
                      }`}
                    >
                      {z}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="tactile-btn inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#39A879] py-2.5 font-heading text-xs font-bold tracking-wider text-white uppercase hover:bg-[#319369]"
              >
                {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                <span>{saved ? 'Saved Preferences' : 'Save Changes'}</span>
              </button>
            </form>
          </section>

          <section className="arch-surface space-y-4 p-6 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-[#EAE6DC] pb-3">
              <h2 className="font-heading text-base font-bold text-[#111416]">
                Session &amp; Milestone History
              </h2>
              <Link
                to="/student/achievements"
                className="inline-flex items-center gap-1 font-heading text-xs font-bold text-[#927A55] hover:underline"
              >
                <Award className="h-3.5 w-3.5" />
                <span>All Milestones</span>
              </Link>
            </div>

            {currentStudentBookings.length === 0 ? (
              <p className="text-xs text-[#5C666B]">
                No session bookings recorded yet in this browser. Explore the 3D Library Twin to reserve a desk.
              </p>
            ) : (
              <div className="space-y-2.5">
                {currentStudentBookings.slice(0, 6).map((bk) => (
                  <div
                    key={bk.id}
                    className="flex items-center justify-between rounded-xl border border-[#EAE6DC] bg-[#FAF8F3] px-4 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="h-4 w-4 text-[#39A879]" />
                      <div>
                        <p className="font-heading font-bold text-[#111416]">
                          Seat {getSeat(bk.seatId)?.seatNumber || bk.seatId} · {bk.sessionDurationMins} mins
                        </p>
                        <p className="text-[11px] text-[#5C666B]">{bk.bookingRef}</p>
                      </div>
                    </div>
                    <span className="rounded border border-[#E2DDD2] bg-white px-2.5 py-0.5 font-heading text-[11px] font-semibold capitalize text-[#202629]">
                      {bk.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </ArchitecturalStudentShell>
  );
};
