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
        <div className="border-b border-[#E5E0D5] pb-5">
          <span className="text-[11px] font-semibold tracking-widest text-[#C5A46D] uppercase">
            Student Profile
          </span>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#193B32] sm:text-4xl">
            Profile &amp; Preferences
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="ql-surface p-6 lg:col-span-5">
            <div className="flex items-center gap-4 border-b border-[#EFECE4] pb-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#193B32] font-editorial text-xl font-semibold text-[#C5A46D]">
                {gamification.avatarInitials}
              </div>
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#193B32]">
                  {gamification.studentName}
                </h2>
                <p className="text-xs font-semibold text-[#C5A46D]">
                  Level {gamification.levelNumber} · {gamification.levelTitle}
                </p>
                <p className="text-[11px] text-[#777B75] tabular-nums">
                  {gamification.focusPoints} Focus Points
                </p>
              </div>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#193B32]">
                  Display Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E0D5] bg-[#F7F5EF] px-3.5 py-2 text-sm text-[#193B32] focus:border-[#193B32] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-[#193B32]">
                  Preferred Study Zone
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {ZONE_PREFS.map((z) => (
                    <button
                      key={z}
                      type="button"
                      onClick={() => setPrefZone(z)}
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                        prefZone === z
                          ? 'border-[#193B32] bg-[#193B32] text-[#F7F5EF]'
                          : 'border-[#E5E0D5] bg-white text-[#30483B] hover:bg-[#F7F5EF]'
                      }`}
                    >
                      {z}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="tactile-btn inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#193B32] py-2.5 text-xs font-semibold text-[#F7F5EF] hover:bg-[#30483B]"
              >
                {saved ? <Check className="h-4 w-4 text-[#C5A46D]" /> : <Save className="h-4 w-4 text-[#C5A46D]" />}
                <span>{saved ? 'Preferences Saved' : 'Save Preferences'}</span>
              </button>
            </form>
          </section>

          <section className="ql-surface space-y-4 p-6 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
              <h2 className="font-editorial text-xl font-semibold text-[#193B32]">
                Reservation &amp; Session Ledger
              </h2>
              <Link
                to="/student/achievements"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#C5A46D] hover:text-[#193B32]"
              >
                <Award className="h-3.5 w-3.5" />
                <span>Achievements</span>
              </Link>
            </div>

            {currentStudentBookings.length === 0 ? (
              <p className="text-xs text-[#777B75]">
                No session bookings recorded yet in this browser. Explore the interactive map to
                reserve a desk.
              </p>
            ) : (
              <div className="space-y-2.5">
                {currentStudentBookings.slice(0, 6).map((bk) => (
                  <div
                    key={bk.id}
                    className="flex items-center justify-between rounded-xl border border-[#EFECE4] bg-[#F7F5EF] px-4 py-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="h-4 w-4 text-[#193B32]" />
                      <div>
                        <p className="font-semibold text-[#193B32]">
                          Seat {getSeat(bk.seatId)?.seatNumber || bk.seatId} ·{' '}
                          {bk.sessionDurationMins} mins
                        </p>
                        <p className="text-[11px] text-[#777B75]">{bk.bookingRef}</p>
                      </div>
                    </div>
                    <span className="rounded-full border border-[#E5E0D5] bg-white px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#30483B]">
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
