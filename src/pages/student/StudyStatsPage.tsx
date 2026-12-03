import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Award, BarChart3, Calendar, Clock, Compass, Flame, ShieldCheck } from 'lucide-react';
import { ArchitecturalStudentShell } from '../../components/architectural/ArchitecturalStudentShell';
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
    { week: 'Week 1', sessions: 4 },
    { week: 'Week 2', sessions: 6 },
    { week: 'Week 3', sessions: 8 },
    { week: 'This Week', sessions: Math.max(5, currentStudentBookings.length + 5) },
  ];

  const totalHours = (gamification.totalStudyMinutes / 60).toFixed(1);

  return (
    <ArchitecturalStudentShell>
      <div className="animate-page-enter space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E2DDD2] pb-4">
          <div>
            <span className="font-heading text-[11px] font-bold tracking-widest text-[#927A55] uppercase">
              Focus Analytics
            </span>
            <h1 className="font-editorial text-3xl font-semibold text-[#111416]">
              Study Statistics
            </h1>
          </div>
          <Link
            to="/student/seat-finder"
            className="tactile-btn inline-flex items-center gap-1.5 rounded-lg bg-[#111416] px-4 py-2 font-heading text-xs font-bold tracking-wider text-[#F5F2EA] uppercase"
          >
            <Compass className="h-3.5 w-3.5 text-[#C6A66B]" />
            <span>Explore Library</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="arch-surface p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#5C666B]">
              <span>Total Study Time</span>
              <Clock className="h-4 w-4 text-[#927A55]" />
            </div>
            <p className="mt-2 font-heading text-2xl font-extrabold text-[#111416] tabular-nums">
              {totalHours} hrs
            </p>
          </div>

          <div className="arch-surface p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#5C666B]">
              <span>Study Streak</span>
              <Flame className="h-4 w-4 text-[#C6A66B]" />
            </div>
            <p className="mt-2 font-heading text-2xl font-extrabold text-[#111416] tabular-nums">
              {gamification.studyStreakDays} Days
            </p>
          </div>

          <div className="arch-surface p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#5C666B]">
              <span>Completed Sessions</span>
              <ShieldCheck className="h-4 w-4 text-[#39A879]" />
            </div>
            <p className="mt-2 font-heading text-2xl font-extrabold text-[#39A879] tabular-nums">
              {gamification.completedSessions}
            </p>
          </div>

          <div className="arch-surface p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#5C666B]">
              <span>Focus Points</span>
              <Award className="h-4 w-4 text-[#927A55]" />
            </div>
            <p className="mt-2 font-heading text-2xl font-extrabold text-[#111416] tabular-nums">
              {gamification.focusPoints} pts
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="arch-surface p-6 lg:col-span-7">
            <div className="mb-5 flex items-center justify-between border-b border-[#EAE6DC] pb-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#927A55]" />
                <h2 className="font-heading text-base font-bold text-[#111416]">
                  Weekly Focus Distribution
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#5C666B] tabular-nums">24.0 hrs</span>
            </div>

            <div className="flex h-52 items-end justify-between gap-3 px-2 pt-4">
              {weeklyHours.map((item, idx) => {
                const heightPct = Math.round((item.hrs / 5.5) * 100);
                return (
                  <div key={item.day} className="flex flex-1 flex-col items-center gap-2">
                    <span className="font-heading text-[11px] font-bold text-[#202629]">
                      {item.hrs}h
                    </span>
                    <div className="flex h-36 w-full max-w-[38px] items-end rounded-lg bg-[#F5F2EA] p-1">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${heightPct}%` }}
                        transition={{ duration: 0.55, delay: idx * 0.05 }}
                        className={`w-full rounded-md ${
                          item.peak ? 'bg-[#39A879]' : 'bg-[#202629]'
                        }`}
                      />
                    </div>
                    <span className="font-heading text-xs font-semibold text-[#414B50]">
                      {item.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="arch-surface flex flex-col justify-between p-6 lg:col-span-5">
            <div>
              <div className="mb-3 flex items-center gap-2 border-b border-[#EAE6DC] pb-3">
                <Calendar className="h-4 w-4 text-[#927A55]" />
                <h2 className="font-heading text-base font-bold text-[#111416]">
                  Monthly Session Cadence
                </h2>
              </div>
              <div className="space-y-3 pt-2">
                {monthlyTrend.map((m) => (
                  <div key={m.week} className="flex items-center justify-between text-xs">
                    <span className="w-20 font-medium text-[#414B50]">{m.week}</span>
                    <div className="mx-3 h-2 flex-1 overflow-hidden rounded-full bg-[#EFECE3]">
                      <div
                        className="h-full rounded-full bg-[#C6A66B]"
                        style={{ width: `${Math.min(100, (m.sessions / 12) * 100)}%` }}
                      />
                    </div>
                    <span className="font-heading font-bold text-[#111416] tabular-nums">
                      {m.sessions} sessions
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-[#EAE6DC] bg-[#FAF8F3] p-4 text-xs">
              <p className="font-heading font-bold text-[#111416]">
                Primary Zone: {gamification.preferredZoneType}
              </p>
              <p className="mt-1 text-[#5C666B]">
                Standing: {gamification.levelTitle} (Level {gamification.levelNumber}) —{' '}
                {Math.max(0, gamification.levelTargetPoints - gamification.focusPoints)} pts to next tier.
              </p>
            </div>
          </section>
        </div>
      </div>
    </ArchitecturalStudentShell>
  );
};
