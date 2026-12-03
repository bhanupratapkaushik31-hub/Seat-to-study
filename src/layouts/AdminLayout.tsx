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
  { to: '/admin', label: 'Operations Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/floor-monitor', label: 'Floor Monitor', icon: Monitor },
  { to: '/admin/bookings', label: 'Booking Management', icon: BookOpen },
  { to: '/admin/availability', label: 'Availability Management', icon: CheckSquare },
  { to: '/admin/areas', label: 'Manage Study Areas', icon: MapPin },
  { to: '/admin/feedback', label: 'Feedback Management', icon: MessageSquare },
  { to: '/admin/activity', label: 'Activity Log', icon: History },
  { to: '/admin/settings', label: 'Admin Settings', icon: Settings },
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
    <div className="flex h-full flex-col justify-between p-4 text-[#F5F2EA] select-none">
      <div>
        <Link
          to="/admin"
          onClick={() => setMobileMenuOpen(false)}
          className="mb-6 flex items-center gap-3 rounded-xl p-1.5 focus:outline-none"
        >
          <ArchitecturalLogoMark size={38} darkSurface />
          <div>
            <h1 className="font-heading text-sm font-bold tracking-tight text-white">
              A Seat to Study
            </h1>
            <p className="text-[11px] font-medium text-[#C6A66B]">Library Operations Centre</p>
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
                `flex items-center justify-between rounded-xl px-3.5 py-2.5 font-heading text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#202629] text-[#56C8D8] ring-1 ring-[#56C8D8]/35'
                    : 'text-[#A6B0B5] hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </span>
              {to === '/admin/feedback' && pendingFeedbackCount > 0 && (
                <span className="rounded bg-[#C6A66B] px-1.5 py-0.5 text-[10px] font-bold text-[#111416] tabular-nums">
                  {pendingFeedbackCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="rounded-xl border border-white/10 bg-[#111416] p-3.5 text-[11px] text-[#9EA7AC]">
        <div className="flex items-center gap-2 font-heading font-semibold text-[#F5F2EA]">
          <span className="h-2 w-2 rounded-full bg-[#39A879] shadow-[0_0_8px_#39A879]" />
          <span>Live System Status</span>
        </div>
        <p className="mt-1.5 leading-relaxed">
          Status modifications sync immediately with the Student Digital Twin portal.
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-[#111416] text-[#F5F2EA]">
      {/* Fixed Graphite Operations Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 border-r border-white/10 bg-[#161A1D] lg:block xl:w-72">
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
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-white/10 bg-[#161A1D]"
            >
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close admin menu"
                className="absolute top-4 right-4 rounded-lg p-1.5 text-[#A6B0B5] hover:text-white"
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
        <header className="no-print sticky top-0 z-30 border-b border-white/10 bg-[#111416]/90 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open admin menu"
                className="inline-flex items-center justify-center rounded-lg border border-white/12 bg-[#202629] p-2 text-[#F5F2EA] lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="hidden items-center gap-2 rounded-lg border border-[#39A879]/35 bg-[#39A879]/10 px-3 py-1 text-[11px] font-semibold text-[#39A879] sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-[#39A879]" />
                <span>Live System Status: Operational (Demo)</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/student"
                className="tactile-btn inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#202629] px-3 py-1.5 font-heading text-xs font-semibold text-[#F5F2EA] hover:border-white/25"
              >
                <span>Student Portal</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#56C8D8]" />
              </Link>

              <Link
                to="/admin/feedback"
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#202629] text-[#D7DDE0]"
              >
                <Bell className="h-4 w-4" />
                {pendingFeedbackCount > 0 && (
                  <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[#C6A66B]" />
                )}
              </Link>

              <div className="hidden items-center gap-2 rounded-lg border border-white/12 bg-[#202629] px-3 py-1.5 text-xs md:inline-flex">
                <ShieldCheck className="h-3.5 w-3.5 text-[#39A879]" />
                <span className="font-heading font-semibold text-white">
                  {adminSession.displayName}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="tactile-btn inline-flex items-center gap-1.5 rounded-lg border border-[#D86D6D]/35 bg-[#D86D6D]/10 px-3 py-1.5 font-heading text-xs font-semibold text-[#F0A0A0] hover:bg-[#D86D6D]/20"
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

        <footer className="no-print border-t border-white/10 bg-[#111416] px-4 py-3 text-center text-[11px] text-[#7D878C]">
          A Seat to Study · Library Operations Digital Twin · Illustrative Demonstration Environment
        </footer>
      </div>
    </div>
  );
};
