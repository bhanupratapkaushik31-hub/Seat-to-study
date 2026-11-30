import React from 'react';
import { Link } from 'react-router-dom';
import { ExactSidebar } from '../../components/Dashboard/ExactSidebar';
import { ExactHeader } from '../../components/Dashboard/ExactHeader';
import { Flame, Clock, BarChart3, TrendingUp, Award } from 'lucide-react';
import { useSeatFinder } from '../../context/SeatFinderContext';

export const StudyStatsPage: React.FC = () => {
  const { gamification } = useSeatFinder();

  const weeklyData = [
    { day: 'Mon', hours: 3.5, active: false },
    { day: 'Tue', hours: 4.2, active: false },
    { day: 'Wed', hours: 2.8, active: false },
    { day: 'Thu', hours: 5.0, active: false },
    { day: 'Fri', hours: 4.5, active: false },
    { day: 'Sat', hours: 6.2, active: true },
    { day: 'Sun', hours: 3.8, active: false },
  ];

  const maxHours = 7;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#070D1E] text-slate-100 font-sans">
      <div className="hidden lg:block w-[320px] shrink-0 h-full">
        <ExactSidebar />
      </div>

      <div className="flex-1 h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col justify-between">
        <div className="max-w-[1200px] w-full mx-auto space-y-6">
          <ExactHeader />

          <div>
            <h2 className="font-heading font-extrabold text-2xl text-white">
              Study Statistics &amp; Analytics
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Track your focus habits, weekly sessions, and progress across LPU Library.
            </p>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-[#0A152E] border border-[#192C50] shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400 mb-2">
                <Flame className="w-5 h-5 fill-orange-400" />
              </div>
              <p className="text-xs font-semibold text-slate-400">Current Streak</p>
              <p className="text-2xl font-bold text-white mt-0.5">
                {gamification?.studyStreakDays || 5} Days
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#0A152E] border border-[#192C50] shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-2">
                <Clock className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-slate-400">Total Study Time</p>
              <p className="text-2xl font-bold text-white mt-0.5">42.5 hrs</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#0A152E] border border-[#192C50] shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-2">
                <TrendingUp className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-slate-400">Avg Session</p>
              <p className="text-2xl font-bold text-white mt-0.5">1.8 hrs</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#0A152E] border border-[#192C50] shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-2">
                <Award className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-slate-400">Focus Points</p>
              <p className="text-2xl font-bold text-white mt-0.5">
                {gamification?.focusPoints || 320} pts
              </p>
            </div>
          </div>

          {/* Weekly Activity Bar Chart */}
          <div className="p-5 rounded-2xl bg-[#0A152E] border border-[#192C50] shadow-lg">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-6">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-sky-400" />
                <h3 className="font-heading font-bold text-base text-white">
                  Weekly Focus Hours
                </h3>
              </div>
              <span className="text-xs text-slate-400">Past 7 Days (30.0 hrs total)</span>
            </div>

            <div className="flex items-end justify-between gap-3 sm:gap-6 h-48 px-2 sm:px-6">
              {weeklyData.map((d) => {
                const heightPercent = Math.round((d.hours / maxHours) * 100);
                return (
                  <div key={d.day} className="flex-1 flex flex-col items-center gap-2 group">
                    <span className="text-[11px] font-bold text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity">
                      {d.hours}h
                    </span>
                    <div className="w-full max-w-[42px] bg-slate-800/80 rounded-t-xl overflow-hidden h-36 flex items-end p-1">
                      <div
                        className={`w-full rounded-t-lg transition-all duration-500 ${
                          d.active
                            ? 'bg-gradient-to-t from-blue-600 to-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.5)]'
                            : 'bg-gradient-to-t from-slate-700 to-slate-500 group-hover:from-blue-700 group-hover:to-blue-500'
                        }`}
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>
                    <span className={`text-xs font-bold ${d.active ? 'text-sky-300' : 'text-slate-400'}`}>
                      {d.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Favorite Study Environment */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#0A152E] border border-[#192C50]">
              <h4 className="font-bold text-sm text-white mb-2">Favorite Study Environment</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                You spend <strong className="text-emerald-400">72%</strong> of your library time in the{' '}
                <strong className="text-white">Ground Floor Silent Reading Zone</strong>, primarily booking window seats with power outlets.
              </p>
              <div className="mt-3">
                <Link
                  to="/student/seat-finder"
                  className="text-xs font-bold text-sky-400 hover:text-sky-300 transition-colors"
                >
                  Book your favorite spot →
                </Link>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#0A152E] border border-[#192C50]">
              <h4 className="font-bold text-sm text-white mb-2">Study Habit Recommendation</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Your highest focus streak occurs between <strong className="text-white">02:00 PM and 04:30 PM</strong>. Booking seats in advance during afternoon hours is recommended.
              </p>
              <div className="mt-3">
                <Link
                  to="/student/achievements"
                  className="text-xs font-bold text-amber-400 hover:text-amber-300 transition-colors"
                >
                  View unlocked achievements →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
