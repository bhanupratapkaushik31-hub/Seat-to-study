import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Flame,
  ShieldCheck,
  Sparkles,
  Trophy,
  Armchair,
} from 'lucide-react';
import { CozyStudentShell } from '../../components/cozy/CozyStudentShell';
import { WelcomeExplorerIllustration } from '../../components/cozy/CozyIllustrations';
import { useSeatFinder } from '../../context/SeatFinderContext';
import { useStudySpace } from '../../context/StudySpaceContext';

export const StudentHomePage: React.FC = () => {
  const {
    gamification,
    totalCount,
    availableCount,
    occupiedCount,
    reservedCount,
    findBestSeat,
    selectFloor,
    selectZone,
    selectSeat,
    zones,
  } = useSeatFinder();
  const { db } = useStudySpace();
  const navigate = useNavigate();

  const levelPct = Math.min(
    100,
    Math.round((gamification.levelProgressPoints / gamification.levelTargetPoints) * 100)
  );

  const handleFindMyPerfectSeat = () => {
    const prefQuiet =
      gamification.preferredZoneType === 'Silent Reading' ||
      gamification.preferredZoneType === 'Individual Study';
    const prefGroup = gamification.preferredZoneType === 'Group Discussion';
    const best =
      findBestSeat({
        quiet: prefQuiet || undefined,
        group: prefGroup || undefined,
        power: true,
        window: true,
      }) || findBestSeat({});

    if (best) {
      const z = zones.find((zn) => zn.id === best.zoneId);
      if (z) {
        selectFloor(z.floorId);
        selectZone(z.id);
      }
      selectSeat(best.id);
    }
    navigate('/student/seat-finder?recommended=1');
  };

  return (
    <CozyStudentShell>
      <div className="animate-page-enter space-y-6">
        {/* 1. Large Illustrated Welcome Banner */}
        <section className="relative overflow-hidden rounded-[28px] border-2 border-[#DCEAF6] bg-gradient-to-br from-[#DDF0FB] via-[#FFF6E9] to-[#E5F6EE] p-6 shadow-[0_14px_34px_-10px_rgba(53,107,145,0.18)] sm:p-8">
          {/* Soft decorative background shapes */}
          <div className="pointer-events-none absolute -top-12 -right-12 h-48 w-48 rounded-full bg-[#FFE69A]/40 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 left-1/3 h-40 w-40 rounded-full bg-[#D9CBF4]/40 blur-2xl" />

          <div className="relative grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A9D8F2] bg-white/85 px-3.5 py-1 font-heading text-xs font-extrabold text-[#356B91] shadow-xs">
                <Sparkles className="h-3.5 w-3.5 text-[#F0B95C]" />
                <span>Cozy Campus World · LPU College Library</span>
              </span>

              <h1 className="mt-3 font-heading text-2xl font-black tracking-tight text-[#283746] sm:text-4xl">
                Hey, Explorer! Ready for a productive day?
              </h1>
              <p className="mt-2 max-w-xl text-sm font-medium text-[#4D6175] sm:text-base">
                Welcome back, <strong className="text-[#356B91]">{gamification.studentName}</strong>
                . Your perfect study corner is just a click away.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/student/seat-finder"
                  className="tactile-btn inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#356B91] to-[#5694C2] px-6 py-3 font-heading text-sm font-extrabold text-white shadow-[0_10px_22px_-6px_rgba(53,107,145,0.5)] hover:brightness-105"
                >
                  <Compass className="h-4 w-4" />
                  <span>Explore Library</span>
                </Link>

                <button
                  type="button"
                  onClick={handleFindMyPerfectSeat}
                  className="tactile-btn inline-flex items-center gap-2 rounded-2xl border-2 border-[#DCE7F2] bg-white px-5 py-3 font-heading text-sm font-extrabold text-[#283746] shadow-xs hover:border-[#56B985] hover:bg-[#F3FBF7]"
                >
                  <Sparkles className="h-4 w-4 text-[#56B985]" />
                  <span>Find My Perfect Seat</span>
                </button>
              </div>
            </div>

            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <WelcomeExplorerIllustration className="h-auto w-full max-w-[300px]" />
            </div>
          </div>
        </section>

        {/* 2. Student Progress Game Cards */}
        <section aria-label="Student Progress" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <motion.div
            whileHover={{ y: -3 }}
            className="rounded-3xl border-2 border-[#FFE69A] bg-gradient-to-br from-[#FFFDF5] to-[#FFF4D6] p-4 shadow-sm"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFE69A] text-[#8F6014] shadow-inner">
                <Trophy className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#6E5C3A]">Focus Points</p>
                <p className="font-heading text-2xl font-black text-[#283746] tabular-nums">
                  {gamification.focusPoints} pts
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -3 }}
            className="rounded-3xl border-2 border-[#FFC9A8] bg-gradient-to-br from-[#FFF9F5] to-[#FFE8D9] p-4 shadow-sm"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFC9A8] text-[#A84723] shadow-inner">
                <Flame className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#7A5140]">Study Streak</p>
                <p className="font-heading text-2xl font-black text-[#283746] tabular-nums">
                  {gamification.studyStreakDays} Days
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -3 }}
            className="rounded-3xl border-2 border-[#D9CBF4] bg-gradient-to-br from-[#FAF8FF] to-[#EDE5FC] p-4 shadow-sm"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#D9CBF4] text-[#533D8B] shadow-inner">
                <Award className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-xs font-bold text-[#5C4E7D]">Current Level</p>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-[#533D8B]">
                    Lvl. {gamification.levelNumber}
                  </span>
                </div>
                <p className="truncate font-heading text-lg font-black text-[#283746]">
                  {gamification.levelTitle}
                </p>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/80">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${levelPct}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-[#56B985] to-[#356B91]"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -3 }}
            className="rounded-3xl border-2 border-[#A9DDBD] bg-gradient-to-br from-[#F6FCF9] to-[#DFF5E8] p-4 shadow-sm"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#A9DDBD] text-[#226B46] shadow-inner">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#3D6A52]">Completed</p>
                <p className="font-heading text-2xl font-black text-[#283746] tabular-nums">
                  {gamification.completedSessions} Sessions
                </p>
              </div>
            </div>
          </motion.div>
        </section>

        {/* 3. Daily Quests + Live Library Availability Pulse */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Daily Quests */}
          <section className="cozy-card p-5 sm:p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-heading text-lg font-black text-[#283746]">Daily Quest</h2>
                <p className="text-xs text-[#5C6F82]">
                  Earn legitimate Focus Points by reserving, checking in, and exploring zones.
                </p>
              </div>
              <Link
                to="/student/achievements"
                className="inline-flex items-center gap-1 rounded-full bg-[#FFF5E6] px-3 py-1 font-heading text-xs font-extrabold text-[#356B91] hover:bg-[#FFE69A]/60"
              >
                <span>All Badges</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {gamification.dailyQuests.map((quest) => (
                <div
                  key={quest.id}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition-colors ${
                    quest.completed
                      ? 'border-[#A9DDBD] bg-[#F2FBF6]'
                      : 'border-[#E6EEF6] bg-[#FAFBFD] hover:border-[#A9D8F2]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                        quest.completed
                          ? 'bg-[#56B985] text-white'
                          : 'border-2 border-[#D2E0EE] bg-white text-[#7A8DA1]'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-heading text-sm font-extrabold text-[#283746]">
                        {quest.title}
                      </p>
                      <p className="text-xs text-[#5C6F82]">{quest.description}</p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 font-heading text-xs font-extrabold ${
                      quest.completed
                        ? 'bg-[#A9DDBD] text-[#1D5C3C]'
                        : 'bg-[#FFF5E6] text-[#B87A14]'
                    }`}
                  >
                    {quest.completed ? 'Claimed!' : `+${quest.rewardPoints} pts`}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Live Library Seat & Study Area Snapshot */}
          <section className="cozy-card flex flex-col justify-between p-5 sm:p-6 lg:col-span-5">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-heading text-lg font-black text-[#283746]">
                    Library Availability
                  </h2>
                  <p className="text-xs text-[#5C6F82]">
                    Dynamic snapshot across {totalCount} illustrative seats &amp; {db.areas.length} zones
                  </p>
                </div>
                <Armchair className="h-5 w-5 text-[#356B91]" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-[#DCEEFB] bg-[#F2F9FE] p-3">
                  <p className="text-[11px] font-bold text-[#356B91] uppercase">Total Seats</p>
                  <p className="mt-0.5 font-heading text-2xl font-black text-[#283746] tabular-nums">
                    {totalCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#CBEFD9] bg-[#F1FBF6] p-3">
                  <p className="text-[11px] font-bold text-[#3C9466] uppercase">Available</p>
                  <p className="mt-0.5 font-heading text-2xl font-black text-[#56B985] tabular-nums">
                    {availableCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#F8D6D6] bg-[#FFF5F5] p-3">
                  <p className="text-[11px] font-bold text-[#C25555] uppercase">Occupied</p>
                  <p className="mt-0.5 font-heading text-2xl font-black text-[#E87979] tabular-nums">
                    {occupiedCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#FAE4BE] bg-[#FFF9ED] p-3">
                  <p className="text-[11px] font-bold text-[#B37C1E] uppercase">Reserved</p>
                  <p className="mt-0.5 font-heading text-2xl font-black text-[#F0B95C] tabular-nums">
                    {reservedCount}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#EEF4F9] pt-4">
              <Link
                to="/student/seat-finder"
                className="inline-flex items-center gap-1.5 font-heading text-xs font-extrabold text-[#356B91] hover:underline"
              >
                <span>Open 3D Library Map</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/student/spaces"
                className="rounded-xl bg-[#F4F9FD] px-3 py-1.5 font-heading text-xs font-bold text-[#283746] hover:bg-[#E7F3FC]"
              >
                Area Directory
              </Link>
            </div>
          </section>
        </div>
      </div>
    </CozyStudentShell>
  );
};
