import React from 'react';
import { ExactSidebar } from '../../components/Dashboard/ExactSidebar';
import { ExactHeader } from '../../components/Dashboard/ExactHeader';
import { Trophy, CheckCircle2, Lock } from 'lucide-react';
import { useSeatFinder } from '../../context/SeatFinderContext';

export const AchievementsPage: React.FC = () => {
  const { gamification } = useSeatFinder();

  const achievements = gamification?.achievements || [
    { id: 'ach-1', title: 'First Seat Booked', description: 'Reserved your first study seat at LPU Library', icon: '🌟', points: 50, unlocked: true },
    { id: 'ach-2', title: '5-Day Study Streak', description: 'Maintained a daily focus streak for 5 consecutive days', icon: '🔥', points: 100, unlocked: true },
    { id: 'ach-3', title: 'Focus Master', description: 'Completed a deep study session exceeding 2 hours', icon: '🎯', points: 80, unlocked: true },
    { id: 'ach-4', title: 'Night Owl', description: 'Studied in the Silent Reading Zone after 8:00 PM', icon: '🦉', points: 90, unlocked: true },
    { id: 'ach-5', title: 'Weekend Scholar', description: 'Clocked over 4 hours of study over the weekend', icon: '📚', points: 120, unlocked: false },
    { id: 'ach-6', title: 'Century Club', description: 'Accumulate 100 total study hours across campus', icon: '👑', points: 250, unlocked: false },
  ];

  const currentPoints = gamification?.levelProgressPoints || 320;
  const targetPoints = gamification?.levelTargetPoints || 500;
  const progressPercent = Math.min(100, Math.round((currentPoints / targetPoints) * 100));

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
              Student Focus &amp; Achievements
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Earn focus points by completing scheduled study sessions and unlocking campus library badges.
            </p>
          </div>

          {/* Level Progress Hero Card */}
          <div className="p-6 rounded-3xl border border-amber-500/30 bg-gradient-to-r from-[#171830] via-[#1F1D3D] to-[#171830] shadow-[0_0_25px_rgba(245,158,11,0.12)]">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4 text-center sm:text-left">
                {/* Hexagon Golden Emblem */}
                <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_4px_12px_rgba(245,158,11,0.6)]">
                    <polygon
                      points="50,4 92,26 92,74 50,96 8,74 8,26"
                      fill="#D97706"
                      stroke="#FDE68A"
                      strokeWidth="4"
                    />
                    <polygon
                      points="50,10 86,29 86,71 50,90 14,71 14,29"
                      fill="#B45309"
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-2xl">📖</span>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-heading font-extrabold text-xl text-white">
                      Library Explorer
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold">
                      Level {gamification?.levelNumber || 2}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    Next Rank: <strong className="text-white">Library Master (Level 3)</strong>
                  </p>
                </div>
              </div>

              <div className="w-full sm:w-64 text-center sm:text-right">
                <p className="text-xs font-bold text-amber-300">
                  {currentPoints} / {targetPoints} Focus Points
                </p>
                <div className="mt-2 w-full bg-slate-900/90 rounded-full h-2.5 border border-teal-500/30 overflow-hidden p-0.5">
                  <div
                    className="bg-gradient-to-r from-teal-400 to-emerald-300 h-full rounded-full shadow-[0_0_12px_rgba(45,212,191,0.8)] transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  {targetPoints - currentPoints} points needed for level up
                </p>
              </div>
            </div>
          </div>

          {/* Badges Grid */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>Available Badges ({achievements.filter(a => a.unlocked).length} / {achievements.length} Unlocked)</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {achievements.map((badge) => (
                <div
                  key={badge.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    badge.unlocked
                      ? 'bg-[#0A1630] border-emerald-500/30 hover:border-emerald-500/60 shadow-sm'
                      : 'bg-[#081022] border-white/5 opacity-70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl shadow-inner">
                      {badge.icon}
                    </div>

                    <div className="text-right">
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                        badge.unlocked
                          ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}>
                        +{badge.points} pts
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 mb-1">
                    {badge.unlocked ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    )}
                    <h5 className="font-bold text-sm text-white truncate">{badge.title}</h5>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    {badge.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
