import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Home,
  Calendar,
  BarChart2,
  Trophy,
  MessageSquare,
  BookOpen,
} from 'lucide-react';

interface ExactSidebarProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export const ExactSidebar: React.FC<ExactSidebarProps> = () => {
  const navItems = [
    { to: '/student/seat-finder', label: 'Find a Seat', icon: Home },
    { to: '/student/my-bookings', label: 'My Bookings', icon: Calendar },
    { to: '/student/stats', label: 'Study Stats', icon: BarChart2 },
    { to: '/student/achievements', label: 'Achievements', icon: Trophy },
    { to: '/student/feedback', label: 'Feedback', icon: MessageSquare },
  ];

  return (
    <aside
      className="flex flex-col justify-between h-full bg-[#070F20] border-r border-[#152342] text-white p-5 select-none"
      style={{ width: '100%', maxWidth: '320px', minWidth: '260px' }}
    >
      <div>
        {/* Top Product Identity */}
        <Link to="/student/seat-finder" className="flex items-center gap-3 group focus:outline-none mb-7">
          <div className="w-10 h-10 rounded-xl border border-white/20 bg-white/5 flex items-center justify-center text-white shadow-sm group-hover:border-sky-400/50 transition-colors">
            <BookOpen className="w-5 h-5 stroke-[1.8]" />
          </div>
          <div>
            <h1 className="font-heading font-bold text-base leading-tight tracking-tight text-white flex items-center gap-1.5">
              A Seat to Study
            </h1>
            <p className="text-[11px] font-medium text-slate-400 tracking-wide mt-0.5">
              Smart Library Seat Finder
            </p>
          </div>
        </Link>

        {/* Navigation Items */}
        <nav className="space-y-1.5" aria-label="Main sidebar navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#1D4ED8] to-[#2563EB] text-white shadow-[0_0_18px_rgba(37,99,235,0.45)] border border-blue-400/30'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={`w-4 h-4 transition-transform duration-150 ${
                      isActive ? 'text-white scale-110' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom Decorative Illustration Card */}
      <div className="pt-4 border-t border-[#152342]">
        <div className="rounded-2xl border border-[#192A50] bg-gradient-to-b from-[#0C1630] to-[#081022] p-4 text-center relative overflow-hidden shadow-md">
          {/* Decorative Illustration */}
          <div className="relative mx-auto w-36 h-20 mb-2.5 flex items-center justify-center">
            <img
              src="/assets/sidebar-illustration.jpg"
              alt="Study, Book, Focus"
              className="max-h-full max-w-full object-contain rounded-lg filter drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]"
              onError={(e) => {
                // Fallback icon representation if asset fails
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>

          <h2 className="text-xs font-bold tracking-wide text-white uppercase">
            Study • Book • Focus
          </h2>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Find your perfect study space at LPU Library
          </p>

          <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-500">
            <span>Lovely Professional University</span>
            <Link
              to="/admin/login"
              className="text-blue-400 hover:text-blue-300 transition-colors font-medium"
            >
              Staff Portal →
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
};
