import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Flame, Star, Award, Shield, RotateCcw, Check } from 'lucide-react';
import { useSeatFinder } from '../../context/SeatFinderContext';

interface ExactHeaderProps {
  onNotificationClick?: () => void;
}

export const ExactHeader: React.FC<ExactHeaderProps> = () => {
  const { gamification, resetAll } = useSeatFinder();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);

  const notifications = [
    { id: 1, title: 'Seat Reserved Successfully', desc: 'Seat A03 is booked for 02:30 PM today.', time: '10m ago' },
    { id: 2, title: '5-Day Streak Unlocked! 🔥', desc: 'You earned 100 focus points for consistent daily study.', time: '1h ago' },
    { id: 3, title: 'Quiet Hours in Effect', desc: 'Ground Floor Silent Reading Zone strict quiet until 10:00 PM.', time: '3h ago' },
  ];

  const handleReset = () => {
    resetAll();
    setResetConfirm(true);
    setTimeout(() => {
      setResetConfirm(false);
      setProfileOpen(false);
    }, 1200);
  };

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 pb-4 select-none">
      {/* Left: Greeting */}
      <div>
        <div className="flex items-center gap-2">
          <span className="text-xl">👋</span>
          <h1 className="font-heading font-extrabold text-xl sm:text-2xl text-white tracking-tight">
            Hi, {gamification?.studentName || 'Student'}!
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
          Ready to find your study spot today?
        </p>
      </div>

      {/* Middle & Right: Gamification Badges & Profile Controls */}
      <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
        {/* Study Streak Pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#1E3255] bg-[#0C172E] text-white shadow-sm">
          <div className="w-6 h-6 rounded-lg bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400">
            <Flame className="w-3.5 h-3.5 fill-orange-400 text-orange-400" />
          </div>
          <div className="text-left">
            <p className="text-[10px] uppercase font-semibold tracking-wider text-slate-400 leading-none">
              Study Streak
            </p>
            <p className="text-xs font-bold text-white leading-tight mt-0.5">
              {gamification?.studyStreakDays || 5} Days
            </p>
          </div>
        </div>

        {/* Focus Points Pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#1E3255] bg-[#0C172E] text-white shadow-sm">
          <div className="w-6 h-6 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          </div>
          <div className="text-left">
            <p className="text-[10px] uppercase font-semibold tracking-wider text-slate-400 leading-none">
              Focus Points
            </p>
            <p className="text-xs font-bold text-white leading-tight mt-0.5">
              {gamification?.focusPoints || 320} pts
            </p>
          </div>
        </div>

        {/* Your Level Pill */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#1E3255] bg-[#0C172E] text-white shadow-sm">
          <div className="w-6 h-6 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Award className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-left">
            <p className="text-[10px] uppercase font-semibold tracking-wider text-slate-400 leading-none">
              Your Level
            </p>
            <p className="text-xs font-bold text-white leading-tight mt-0.5">
              {gamification?.levelTitle || 'Focus Learner'}
            </p>
          </div>
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            type="button"
            onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
            className="relative w-9 h-9 rounded-xl border border-[#1E3255] bg-[#0C172E] hover:bg-[#142345] text-slate-300 hover:text-white flex items-center justify-center transition-colors focus:outline-none"
            title="Notifications"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-[#070F20]" />
          </button>

          {/* Notifications Dropdown */}
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[#1F3660] bg-[#0B162E] p-3 text-white shadow-2xl z-50 animate-in fade-in-50 zoom-in-95">
              <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Recent Alerts
                </span>
                <span className="text-[10px] text-blue-400 font-medium">3 unread</span>
              </div>
              <div className="space-y-2">
                {notifications.map((n) => (
                  <div key={n.id} className="p-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] transition-colors border border-white/5">
                    <p className="text-xs font-semibold text-white">{n.title}</p>
                    <p className="text-[11px] text-slate-400 leading-snug mt-0.5">{n.desc}</p>
                    <span className="text-[10px] text-slate-500 mt-1 block">{n.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Student Profile Avatar */}
        <div className="relative">
          <button
            type="button"
            onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
            className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-sky-400 text-white font-extrabold text-xs flex items-center justify-center shadow-[0_0_12px_rgba(56,189,248,0.4)] border border-sky-300/40 hover:scale-105 transition-transform focus:outline-none"
            title="Profile Menu"
            aria-label="Student profile settings"
          >
            {gamification?.avatarInitials || 'SS'}
          </button>

          {/* Profile Dropdown */}
          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#1F3660] bg-[#0B162E] p-3 text-white shadow-2xl z-50 animate-in fade-in-50 zoom-in-95">
              <div className="border-b border-white/10 pb-2.5 mb-2">
                <p className="text-xs font-bold text-white">Student Portal Session</p>
                <p className="text-[11px] text-slate-400">Lovely Professional University</p>
              </div>

              <div className="space-y-1">
                <Link
                  to="/student/my-bookings"
                  onClick={() => setProfileOpen(false)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <span>My Active Bookings</span>
                </Link>

                <Link
                  to="/student/achievements"
                  onClick={() => setProfileOpen(false)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <span>My Focus Badges</span>
                </Link>

                <Link
                  to="/admin/login"
                  onClick={() => setProfileOpen(false)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-blue-400 hover:bg-blue-500/10 hover:text-blue-300 transition-colors"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Library Admin Mode</span>
                </Link>

                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Demo Data</span>
                  </span>
                  {resetConfirm && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
