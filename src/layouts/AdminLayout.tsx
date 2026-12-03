import React, { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  BookOpen,
  CheckSquare,
  ExternalLink,
  History,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Monitor,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useStudySpace } from '../context/StudySpaceContext';
import { ArchitecturalLogoMark } from '../components/architectural/ArchitecturalVisuals';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/floor-monitor', label: 'Floor Monitor', icon: Monitor },
  { to: '/admin/bookings', label: 'Bookings', icon: BookOpen },
  { to: '/admin/availability', label: 'Availability', icon: CheckSquare },
  { to: '/admin/areas', label: 'Study Areas', icon: MapPin },
  { to: '/admin/feedback', label: 'Feedback', icon: MessageSquare },
  { to: '/admin/activity', label: 'Activity Log', icon: History },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export const AdminLayout: React.FC = () => {
  const { adminSession, logoutAdmin, db } = useStudySpace();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  if (!adminSession?.isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const pendingFeedbackCount = db.feedback.filter((f) => f.status === 'Pending').length;

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login');
  };

  const SidebarInner = (
    <div className="flex h-full flex-col justify-between p-4 text-[#F7F5EF] select-none">
      <div>
        <Link
          to="/admin"
          onClick={() => setMobileMenuOpen(false)}
          className="mb-6 flex items-center gap-3 rounded-xl p-1.5 focus:outline-none"
        >
          <ArchitecturalLogoMark size={38} darkSurface />
          <div>
            <p className="font-editorial text-lg font-semibold leading-none text-[#F7F5EF]">
              A Seat to Study
            </p>
            <p className="mt-1 text-[10px] font-semibold tracking-wider text-[#C5A46D] uppercase">
              Library Operations
            </p>
          </div>
        </Link>

        <nav className="space-y-1" aria-label="Admin Operations Navigation">
          {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[13px] transition-colors ${
                  isActive
                    ? 'bg-[#F7F5EF] font-semibold text-[#193B32] shadow-xs'
                    : 'font-medium text-[#DCE7DC]/80 hover:bg-[#1E352E] hover:text-[#F7F5EF]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#193B32]' : 'text-[#C5A46D]'
                      }`}
                    />
                    <span>{label}</span>
                  </span>
                  {to === '/admin/feedback' && pendingFeedbackCount > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                        isActive
                          ? 'bg-[#193B32] text-[#F7F5EF]'
                          : 'bg-[#C5A46D] text-[#193B32]'
                      }`}
                    >
                      {pendingFeedbackCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="rounded-xl border border-[#C5A46D]/25 bg-[#101C18] p-3.5 text-[11px] text-[#DCE7DC]/75">
        <div className="flex items-center gap-2 font-semibold text-[#F7F5EF]">
          <span className="h-2 w-2 rounded-full bg-[#39A879] shadow-[0_0_8px_#39A879]" />
          <span>System Online</span>
        </div>
        <p className="mt-1.5 leading-relaxed">
          Seat and area updates reflect immediately in the Student Portal (Demonstration Mode).
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-[#13211D] text-[#F7F5EF]">
      {/* Fixed Dark Forest Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 border-r border-white/10 bg-[#101D19] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{SidebarInner}</div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="no-print fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: -272 }}
              animate={{ x: 0 }}
              exit={{ x: -272 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 flex h-full w-68 max-w-[85vw] flex-col border-r border-white/10 bg-[#101D19]"
            >
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close admin menu"
                className="absolute top-4 right-4 rounded-lg p-1.5 text-[#DCE7DC] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
              {SidebarInner}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 border-b border-white/10 bg-[#13211D]/92 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open admin menu"
                className="inline-flex items-center justify-center rounded-xl border border-white/12 bg-[#1B2C26] p-2 text-[#F7F5EF] lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="hidden items-center gap-2 rounded-full border border-[#39A879]/35 bg-[#39A879]/12 px-3.5 py-1 text-[11px] font-semibold text-[#DCE7DC] sm:inline-flex">
                <span className="h-2 w-2 rounded-full bg-[#39A879]" />
                <span>System Online · Demo Operations</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/student"
                className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#1B2C26] px-3.5 py-1.5 text-xs font-semibold text-[#F7F5EF] hover:border-[#C5A46D]"
              >
                <span>Student Portal</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#C5A46D]" />
              </Link>

              <Link
                to="/admin/feedback"
                aria-label="Feedback alerts"
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-[#1B2C26] text-[#DCE7DC] hover:border-[#C5A46D]"
              >
                <Bell className="h-4 w-4" />
                {pendingFeedbackCount > 0 && (
                  <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[#C5A46D]" />
                )}
              </Link>

              <div className="hidden items-center gap-2 rounded-xl border border-white/12 bg-[#1B2C26] px-3 py-1.5 text-xs md:inline-flex">
                <ShieldCheck className="h-3.5 w-3.5 text-[#C5A46D]" />
                <span className="font-semibold text-[#F7F5EF]">{adminSession.displayName}</span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-[#C87972]/40 bg-[#C87972]/12 px-3 py-1.5 text-xs font-semibold text-[#F0B4AE] hover:bg-[#C87972]/22"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>

        <footer className="no-print border-t border-white/10 bg-[#101D19] px-4 py-3 text-center text-[11px] text-[#DCE7DC]/60">
          A Seat to Study · Library Operations Centre · Quiet Luxury Demonstration Environment
        </footer>
      </div>
    </div>
  );
};
