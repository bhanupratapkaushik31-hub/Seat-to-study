import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Award, BarChart3, Calendar, Clock, Compass, Flame, ShieldCheck, Target } from 'lucide-react';
import { ArchitecturalStudentShell } from '../../components/architectural/ArchitecturalStudentShell';
import { useSeatFinder } from '../../context/SeatFinderContext';

export const StudyStatsPage: React.FC = () => {
  const { gamification, currentStudentBookings, getSeat } = useSeatFinder();
  const [timeframe, setTimeframe] = useState<'week' | 'month'>('month');
  const [goalHours, setGoalHours] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('lpu_weekly_goal_hours_v1');
      return saved ? Number(saved) : 20;
    } catch {
      return 20;
    }
  });
  const [editingGoal, setEditingGoal] = useState(false);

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

  const totalHoursNum = Number((gamification.totalStudyMinutes / 60).toFixed(1));
  const goalPct = Math.min(100, Math.round((totalHoursNum / Math.max(1, goalHours)) * 100));

  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - goalPct / 100);

  const updateGoal = (next: number) => {
    setGoalHours(next);
    try {
      localStorage.setItem('lpu_weekly_goal_hours_v1', String(next));
    } catch {
      // Ignore storage error
    }
    setEditingGoal(false);
  };

  return (
    <ArchitecturalStudentShell>
      <div className="animate-page-enter space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E0D5] pb-5">
          <div>
            <span className="text-[11px] font-semibold tracking-widest text-[#C5A46D] uppercase">
              Focus &amp; Attendance Telemetry
            </span>
            <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#193B32] sm:text-4xl">
              Study Analytics
            </h1>
            <p className="mt-1 text-sm text-[#777B75]">
              Track your study hours, weekly consistency, and library utilization habits.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <select
              aria-label="Analytics timeframe"
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as 'week' | 'month')}
              className="rounded-xl border border-[#E5E0D5] bg-white px-3.5 py-2 text-xs font-semibold text-[#193B32] focus:border-[#193B32] focus:outline-none"
            >
              <option value="month">This Month</option>
              <option value="week">This Week</option>
            </select>

            <Link
              to="/student/seat-finder"
              className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-[#193B32] px-4 py-2 text-xs font-semibold text-[#F7F5EF] hover:bg-[#30483B]"
            >
              <Compass className="h-3.5 w-3.5 text-[#C5A46D]" />
              <span>Explore Library</span>
            </Link>
          </div>
        </div>

        {/* 4 Summary Metrics */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="ql-surface p-5">
            <div className="flex items-center justify-between text-xs font-medium text-[#777B75]">
              <span>Total Study Time</span>
              <Clock className="h-4 w-4 text-[#C5A46D]" />
            </div>
            <p className="mt-2 font-editorial text-3xl font-semibold text-[#193B32] tabular-nums">
              {totalHoursNum} hrs
            </p>
          </div>

          <div className="ql-surface p-5">
            <div className="flex items-center justify-between text-xs font-medium text-[#777B75]">
              <span>Completed Sessions</span>
              <ShieldCheck className="h-4 w-4 text-[#193B32]" />
            </div>
            <p className="mt-2 font-editorial text-3xl font-semibold text-[#193B32] tabular-nums">
              {gamification.completedSessions}
            </p>
          </div>

          <div className="ql-surface p-5">
            <div className="flex items-center justify-between text-xs font-medium text-[#777B75]">
              <span>Study Streak</span>
              <Flame className="h-4 w-4 text-[#C5A46D]" />
            </div>
            <p className="mt-2 font-editorial text-3xl font-semibold text-[#193B32] tabular-nums">
              {gamification.studyStreakDays} Days
            </p>
          </div>

          <div className="ql-surface p-5">
            <div className="flex items-center justify-between text-xs font-medium text-[#777B75]">
              <span>Focus Points</span>
              <Award className="h-4 w-4 text-[#C5A46D]" />
            </div>
            <p className="mt-2 font-editorial text-3xl font-semibold text-[#193B32] tabular-nums">
              {gamification.focusPoints} pts
            </p>
          </div>
        </div>

        {/* Charts Row: Weekly Activity + Study Goal Ring */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="ql-surface p-6 lg:col-span-7">
            <div className="mb-5 flex items-center justify-between border-b border-[#EFECE4] pb-3.5">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#C5A46D]" />
                <h2 className="font-editorial text-xl font-semibold text-[#193B32]">
                  {timeframe === 'week' ? 'Weekly Study Time' : 'Weekly Study Distribution'}
                </h2>
              </div>
              <span className="rounded-full bg-[#EEF4EE] px-3 py-1 text-xs font-semibold text-[#193B32] tabular-nums">
                24.0 hrs logged
              </span>
            </div>

            <div className="flex h-56 items-end justify-between gap-3 px-2 pt-4">
              {weeklyHours.map((item, idx) => {
                const heightPct = Math.round((item.hrs / 5.5) * 100);
                return (
                  <div key={item.day} className="flex flex-1 flex-col items-center gap-2">
                    <span className="text-[11px] font-semibold text-[#30483B] tabular-nums">
                      {item.hrs}h
                    </span>
                    <div className="flex h-40 w-full max-w-[38px] items-end rounded-xl bg-[#F7F5EF] p-1">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${heightPct}%` }}
                        transition={{ duration: 0.55, delay: idx * 0.05 }}
                        className={`w-full rounded-lg ${
                          item.peak ? 'bg-[#C5A46D]' : 'bg-[#193B32]'
                        }`}
                      />
                    </div>
                    <span className="text-xs font-medium text-[#777B75]">{item.day}</span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Study Goal Ring */}
          <section className="ql-surface flex flex-col justify-between p-6 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3.5">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-[#C5A46D]" />
                <h2 className="font-editorial text-xl font-semibold text-[#193B32]">
                  Study Goal
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingGoal((v) => !v)}
                className="text-xs font-semibold text-[#C5A46D] hover:text-[#193B32]"
              >
                {editingGoal ? 'Done' : 'Set New Goal'}
              </button>
            </div>

            <div className="my-5 flex flex-col items-center justify-center">
              <div className="relative flex h-36 w-36 items-center justify-center">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 112 112">
                  <circle
                    cx="56"
                    cy="56"
                    r={ringRadius}
                    fill="none"
                    stroke="#EAE5DA"
                    strokeWidth="9"
                  />
                  <circle
                    cx="56"
                    cy="56"
                    r={ringRadius}
                    fill="none"
                    stroke="#193B32"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-editorial text-3xl font-semibold text-[#193B32] tabular-nums">
                    {goalPct}%
                  </span>
                </div>
              </div>
              <p className="mt-3 text-sm font-semibold text-[#193B32] tabular-nums">
                {totalHoursNum} / {goalHours} hrs
              </p>
              <p className="text-xs text-[#777B75]">
                Preferred environment: {gamification.preferredZoneType}
              </p>
            </div>

            {editingGoal && (
              <div className="mb-3 flex flex-wrap justify-center gap-2">
                {[10, 15, 20, 25, 30].map((hr) => (
                  <button
                    key={hr}
                    type="button"
                    onClick={() => updateGoal(hr)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                      goalHours === hr
                        ? 'border-[#193B32] bg-[#193B32] text-[#F7F5EF]'
                        : 'border-[#E5E0D5] bg-[#F7F5EF] text-[#30483B]'
                    }`}
                  >
                    {hr} hrs
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setEditingGoal((v) => !v)}
              className="tactile-btn w-full rounded-xl bg-[#193B32] py-2.5 text-xs font-semibold text-[#F7F5EF] hover:bg-[#30483B]"
            >
              {editingGoal ? 'Save Target' : 'Set New Goal'}
            </button>
          </section>
        </div>

        {/* Monthly Activity + Study History */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="ql-surface p-6 lg:col-span-5">
            <div className="mb-3 flex items-center gap-2 border-b border-[#EFECE4] pb-3">
              <Calendar className="h-4 w-4 text-[#C5A46D]" />
              <h2 className="font-editorial text-xl font-semibold text-[#193B32]">
                Monthly Activity
              </h2>
            </div>
            <div className="space-y-3 pt-2">
              {monthlyTrend.map((m) => (
                <div key={m.week} className="flex items-center justify-between text-xs">
                  <span className="w-20 font-medium text-[#777B75]">{m.week}</span>
                  <div className="mx-3 h-2 flex-1 overflow-hidden rounded-full bg-[#EFECE4]">
                    <div
                      className="h-full rounded-full bg-[#C5A46D]"
                      style={{ width: `${Math.min(100, (m.sessions / 12) * 100)}%` }}
                    />
                  </div>
                  <span className="font-semibold text-[#193B32] tabular-nums">
                    {m.sessions} sessions
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="ql-surface p-6 lg:col-span-7">
            <div className="mb-3 flex items-center justify-between border-b border-[#EFECE4] pb-3">
              <h2 className="font-editorial text-xl font-semibold text-[#193B32]">
                Recent Study History
              </h2>
              <Link
                to="/student/my-bookings"
                className="text-xs font-semibold text-[#C5A46D] hover:text-[#193B32]"
              >
                All Sessions
              </Link>
            </div>

            {currentStudentBookings.length === 0 ? (
              <p className="py-4 text-xs text-[#777B75]">
                Complete a library reservation or Focus Mode block to view recorded study history.
              </p>
            ) : (
              <div className="divide-y divide-[#EFECE4] text-xs">
                {currentStudentBookings.slice(0, 5).map((bk) => (
                  <div key={bk.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="font-semibold text-[#193B32]">
                        Seat {getSeat(bk.seatId)?.seatNumber || bk.seatId} · {bk.sessionDurationMins} mins
                      </p>
                      <p className="text-[11px] text-[#777B75]">{bk.bookingRef}</p>
                    </div>
                    <span className="rounded-full border border-[#E5E0D5] bg-[#F7F5EF] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#30483B]">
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
