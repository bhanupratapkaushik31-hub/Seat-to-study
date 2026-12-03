import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Compass, Save, ShieldCheck, Trophy } from 'lucide-react';
import { CozyStudentShell } from '../../components/cozy/CozyStudentShell';
import {
  BadgeEmblem,
  CheeringExplorerIllustration,
} from '../../components/cozy/CozyIllustrations';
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
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateStudentProfile({ studentName: displayName, preferredZoneType: prefZone });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  const unlockedBadges = gamification.achievements.filter((a) => a.unlocked);

  return (
    <CozyStudentShell>
      <div className="animate-page-enter space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-black text-[#283746]">
            Explorer Profile &amp; Preferences
          </h1>
          <p className="text-xs text-[#5C6F82]">
            Customize your local display name, favourite study zone, and review your library history.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Identity & Form */}
          <div className="cozy-card p-6 lg:col-span-5">
            <div className="flex items-center gap-4 border-b border-[#EEF4F9] pb-5">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-tr from-[#356B91] to-[#74BCE8] font-heading text-xl font-black text-white shadow-md">
                {gamification.avatarInitials}
              </div>
              <div>
                <h2 className="font-heading text-xl font-black text-[#283746]">
                  {gamification.studentName}
                </h2>
                <p className="text-xs font-bold text-[#356B91]">
                  Level {gamification.levelNumber} · {gamification.levelTitle}
                </p>
                <p className="mt-0.5 text-[11px] text-[#5C6F82]">
                  {gamification.focusPoints} total Focus Points
                </p>
              </div>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block font-heading text-xs font-extrabold text-[#283746]">
                  Display Name (Local Demo Only)
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-2xl border border-[#DCE7F2] bg-[#FAFBFD] px-3.5 py-2.5 text-sm font-semibold text-[#283746] focus:border-[#356B91] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-heading text-xs font-extrabold text-[#283746]">
                  Preferred Study Environment
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {ZONE_PREFS.map((z) => (
                    <button
                      key={z}
                      type="button"
                      onClick={() => setPrefZone(z)}
                      className={`tactile-btn rounded-2xl border-2 px-3 py-2 text-left font-heading text-xs font-bold transition-all ${
                        prefZone === z
                          ? 'border-[#356B91] bg-[#EBF5FC] text-[#283746]'
                          : 'border-[#E6EEF6] bg-white text-[#5C6F82]'
                      }`}
                    >
                      {z}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="tactile-btn inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#56B985] py-2.5 font-heading text-sm font-extrabold text-white shadow-sm hover:brightness-105"
              >
                {savedBanner ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                <span>{savedBanner ? 'Preferences Saved!' : 'Save Profile Preferences'}</span>
              </button>
            </form>
          </div>

          {/* Right Badges & History */}
          <div className="space-y-5 lg:col-span-7">
            <section className="cozy-card flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-[#FFF7EC] to-[#EFF8FD] p-5">
              <div className="flex items-center gap-3">
                <CheeringExplorerIllustration className="h-24 w-24 shrink-0" />
                <div>
                  <h3 className="font-heading text-base font-black text-[#283746]">
                    Unlocked Badges ({unlockedBadges.length})
                  </h3>
                  <p className="text-xs text-[#5C6F82]">
                    {gamification.completedSessions} sessions completed · {gamification.studyStreakDays}-day streak
                  </p>
                </div>
              </div>
              <Link
                to="/student/achievements"
                className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2 font-heading text-xs font-extrabold text-[#356B91] shadow-xs"
              >
                <Trophy className="h-3.5 w-3.5 text-[#F0B95C]" />
                <span>View Gallery</span>
              </Link>
            </section>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {unlockedBadges.slice(0, 4).map((b) => (
                <div
                  key={b.id}
                  className="cozy-card flex flex-col items-center p-3 text-center"
                >
                  <BadgeEmblem iconKey={b.iconKey} unlocked size={48} />
                  <p className="mt-2 font-heading text-xs font-extrabold text-[#283746]">
                    {b.title}
                  </p>
                </div>
              ))}
            </div>

            <section className="cozy-card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-heading text-base font-black text-[#283746]">
                  Recent Study History
                </h3>
                <Link
                  to="/student/my-bookings"
                  className="inline-flex items-center gap-1 font-heading text-xs font-bold text-[#356B91] hover:underline"
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Manage Bookings</span>
                </Link>
              </div>
              {currentStudentBookings.length === 0 ? (
                <p className="text-xs text-[#5C6F82]">
                  No session bookings yet in this browser. Visit Explore Library to reserve your first spot!
                </p>
              ) : (
                <div className="space-y-2">
                  {currentStudentBookings.slice(0, 4).map((bk) => (
                    <div
                      key={bk.id}
                      className="flex items-center justify-between rounded-2xl border border-[#EEF4F9] bg-[#FAFBFD] px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <ShieldCheck className="h-4 w-4 text-[#56B985]" />
                        <div>
                          <p className="font-heading font-extrabold text-[#283746]">
                            Seat {getSeat(bk.seatId)?.seatNumber || bk.seatId} · {bk.sessionDurationMins}m
                          </p>
                          <p className="text-[11px] text-[#687A8D]">{bk.bookingRef}</p>
                        </div>
                      </div>
                      <span className="rounded-full bg-white px-2.5 py-0.5 font-heading text-[11px] font-bold capitalize text-[#356B91]">
                        {bk.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </CozyStudentShell>
  );
};
