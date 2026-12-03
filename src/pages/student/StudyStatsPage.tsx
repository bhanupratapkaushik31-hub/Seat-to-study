import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Calendar,
  Clock,
  Compass,
  Flame,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { CozyStudentShell } from '../../components/cozy/CozyStudentShell';
import { CheeringExplorerIllustration } from '../../components/cozy/CozyIllustrations';
import { useSeatFinder } from '../../context/SeatFinderContext';

export const StudyStatsPage: React.FC = () => {
  const { gamification, currentStudentBookings } = useSeatFinder();

  const weeklyHours = [
    { day: 'Mon', hrs: 2.5 },
    { day: 'Tue', hrs: 3.4 },
    { day: 'Wed', hrs: 2.1 },
    { day: 'Thu', hrs: 4.2 },
    { day: 'Fri', hrs: 3.8 },
    { day: 'Sat', hrs: 5.0, peak: true },
    { day: 'Sun', hrs: 3.0 },
  ];

  const monthlyTrend = [
    { week: 'Week 1', sessions: 4, pts: 140 },
    { week: 'Week 2', sessions: 6, pts: 210 },
    { week: 'Week 3', sessions: 8, pts: 260 },
    { week: 'This Week', sessions: Math.max(5, currentStudentBookings.length + 5), pts: gamification.focusPoints },
  ];

  const totalHours = (gamification.totalStudyMinutes / 60).toFixed(1);

  return (
    <CozyStudentShell>
      <div className="animate-page-enter space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-black text-[#283746]">Study Statistics</h1>
            <p className="text-xs text-[#5C6F82]">
              Illustrative study progress, session history, and weekly library habits.
            </p>
          </div>
          <Link
            to="/student/seat-finder"
            className="tactile-btn inline-flex items-center gap-1.5 rounded-2xl bg-[#356B91] px-4 py-2 font-heading text-xs font-extrabold text-white shadow-sm hover:bg-[#2A5778]"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Start New Focus Session</span>
          </Link>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-3xl border-2 border-[#A9D8F2] bg-[#F2F9FE] p-4 shadow-xs">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#A9D8F2] text-[#283746]">
              <Clock className="h-5 w-5" />
            </div>
            <p className="mt-2.5 text-xs font-bold text-[#4D6175]">Total Study Time</p>
            <p className="font-heading text-2xl font-black text-[#283746] tabular-nums">
              {totalHours} hrs
            </p>
          </div>

          <div className="rounded-3xl border-2 border-[#FFC9A8] bg-[#FFF8F4] p-4 shadow-xs">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFC9A8] text-[#9A4220]">
              <Flame className="h-5 w-5" />
            </div>
            <p className="mt-2.5 text-xs font-bold text-[#6E5346]">Study Streak</p>
            <p className="font-heading text-2xl font-black text-[#283746] tabular-nums">
              {gamification.studyStreakDays} Days
            </p>
          </div>

          <div className="rounded-3xl border-2 border-[#A9DDBD] bg-[#F2FBF6] p-4 shadow-xs">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#A9DDBD] text-[#216643]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <p className="mt-2.5 text-xs font-bold text-[#3D6A52]">Completed Sessions</p>
            <p className="font-heading text-2xl font-black text-[#283746] tabular-nums">
              {gamification.completedSessions}
            </p>
          </div>

          <div className="rounded-3xl border-2 border-[#FFE69A] bg-[#FFFDF4] p-4 shadow-xs">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFE69A] text-[#8F6014]">
              <Trophy className="h-5 w-5" />
            </div>
            <p className="mt-2.5 text-xs font-bold text-[#6E5C3A]">Focus Points</p>
            <p className="font-heading text-2xl font-black text-[#283746] tabular-nums">
              {gamification.focusPoints} pts
            </p>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Weekly Study Time Bar Chart */}
          <section className="cozy-card p-5 sm:p-6 lg:col-span-7">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-[#356B91]" />
                <h2 className="font-heading text-lg font-black text-[#283746]">
                  Weekly Study Time
                </h2>
              </div>
              <span className="rounded-full bg-[#EDF6FC] px-3 py-1 font-heading text-xs font-bold text-[#356B91]">
                24.0 hrs this week
              </span>
            </div>

            <div className="flex h-52 items-end justify-between gap-3 px-2 pt-4">
              {weeklyHours.map((item, idx) => {
                const heightPct = Math.round((item.hrs / 5.5) * 100);
                return (
                  <div key={item.day} className="group flex flex-1 flex-col items-center gap-2">
                    <span className="font-heading text-[11px] font-extrabold text-[#356B91]">
                      {item.hrs}h
                    </span>
                    <div className="flex h-36 w-full max-w-[42px] items-end rounded-2xl bg-[#F0F5FA] p-1">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${heightPct}%` }}
                        transition={{ duration: 0.6, delay: idx * 0.06 }}
                        className={`w-full rounded-xl ${
                          item.peak
                            ? 'bg-gradient-to-t from-[#56B985] to-[#A9DDBD]'
                            : 'bg-gradient-to-t from-[#356B91] to-[#A9D8F2]'
                        }`}
                      />
                    </div>
                    <span className="font-heading text-xs font-bold text-[#4D6175]">
                      {item.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Milestone Character Card + Favourite Study Zone */}
          <section className="cozy-card flex flex-col justify-between bg-gradient-to-br from-[#FFF7EC] to-[#F1F9FE] p-5 sm:p-6 lg:col-span-5">
            <div className="flex items-center gap-4">
              <CheeringExplorerIllustration className="h-28 w-28 shrink-0" />
              <div>
                <span className="rounded-full bg-[#FFE69A] px-2.5 py-0.5 font-heading text-[10px] font-extrabold text-[#6B4B10] uppercase">
                  Milestone Reached
                </span>
                <h2 className="mt-1 font-heading text-lg font-black text-[#283746]">
                  {gamification.studyStreakDays}-Day Streak!
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#5C6F82]">
                  Favourite study zone:{' '}
                  <strong className="text-[#356B91]">{gamification.preferredZoneType}</strong>.
                  You are {Math.max(0, gamification.levelTargetPoints - gamification.focusPoints)} pts away from your next level!
                </p>
              </div>
            </div>

            {/* Monthly Activity */}
            <div className="mt-5 rounded-2xl border border-[#DCE7F2] bg-white p-4">
              <div className="mb-2.5 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#8A6AD8]" />
                <h3 className="font-heading text-xs font-extrabold text-[#283746] uppercase">
                  Monthly Study Activity
                </h3>
              </div>
              <div className="space-y-2">
                {monthlyTrend.map((m) => (
                  <div key={m.week} className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#4D6175]">{m.week}</span>
                    <div className="mx-3 h-2 flex-1 overflow-hidden rounded-full bg-[#EFF4FA]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#D9CBF4] to-[#356B91]"
                        style={{ width: `${Math.min(100, (m.sessions / 12) * 100)}%` }}
                      />
                    </div>
                    <span className="font-heading font-extrabold text-[#283746] tabular-nums">
                      {m.sessions} sessions
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </CozyStudentShell>
  );
};
