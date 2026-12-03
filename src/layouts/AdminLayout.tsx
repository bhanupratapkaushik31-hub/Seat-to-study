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
import {
  CampusCornerIllustration,
  CozyBrandEmblem,
} from '../components/cozy/CozyIllustrations';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/floor-monitor', label: 'Floor Monitor', icon: Monitor },
  { to: '/admin/bookings', label: 'Booking Management', icon: BookOpen },
  { to: '/admin/availability', label: 'Availability Management', icon: CheckSquare },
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
    <div className="flex h-full flex-col justify-between p-4 text-white select-none">
      <div>
        <Link
          to="/admin"
          onClick={() => setMobileMenuOpen(false)}
          className="mb-6 flex items-center gap-3 rounded-2xl p-1.5 focus:outline-none"
        >
          <CozyBrandEmblem size={42} />
          <div>
            <h1 className="font-heading text-base font-extrabold tracking-tight text-white">
              A Seat to Study
            </h1>
            <p className="text-[11px] font-semibold text-[#FFE69A]">Library Admin</p>
          </div>
        </Link>

        <nav className="space-y-1.5" aria-label="Admin Portal Navigation">
          {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `relative flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm font-bold transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#5EA8E0] to-[#87C6F4] text-[#17283D] shadow-[0_6px_18px_rgba(169,216,242,0.35)]'
                    : 'text-white/85 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#17283D]' : 'text-[#A9D8F2]'}`}
                    />
                    <span>{label}</span>
                  </span>
                  {to === '/admin/feedback' && pendingFeedbackCount > 0 && (
                    <span className="rounded-full bg-[#FFE69A] px-2 py-0.5 text-[10px] font-black text-[#6B4B10]">
                      {pendingFeedbackCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-4 rounded-2xl border border-white/15 bg-white/10 p-3 text-center backdrop-blur-xs">
        <CampusCornerIllustration className="mx-auto h-24 w-auto" />
        <p className="mt-1 font-heading text-[11px] font-extrabold text-[#FFE69A] uppercase">
          Staff Control Center
        </p>
        <p className="text-[10px] text-white/75">
          All updates sync immediately with the Student Portal.
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full text-[#283746]">
      {/* Fixed Desktop Sidebar */}
      <aside className="cozy-sidebar-bg no-print hidden w-[285px] shrink-0 lg:block xl:w-[305px]">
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
              className="fixed inset-0 bg-[#283746]/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: -285 }}
              animate={{ x: 0 }}
              exit={{ x: -285 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="cozy-sidebar-bg relative z-10 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close admin menu"
                className="absolute top-3.5 right-3.5 rounded-xl bg-white/10 p-1.5 text-white"
              >
                <X className="h-4 w-4" />
              </button>
              {SidebarInner}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 border-b border-[#E5EEF6] bg-white/80 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open admin navigation"
                className="tactile-btn inline-flex items-center justify-center rounded-xl border border-[#DCE7F2] bg-white p-2 text-[#356B91] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <span className="hidden rounded-full border border-[#FFE69A] bg-[#FFF5E6] px-3 py-1 font-heading text-xs font-extrabold text-[#6B4B10] sm:inline-flex">
                Demonstration Operational Mode
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/student"
                className="tactile-btn inline-flex items-center gap-1.5 rounded-2xl border border-[#DCE7F2] bg-white px-3.5 py-2 font-heading text-xs font-extrabold text-[#356B91] shadow-xs hover:bg-[#EDF6FC]"
              >
                <span>Student World</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>

              <Link
                to="/admin/feedback"
                aria-label="Pending feedback notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-2xl border border-[#DCE7F2] bg-[#F4F9FD] text-[#356B91]"
              >
                <Bell className="h-4 w-4" />
                {pendingFeedbackCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-[#E87979] ring-2 ring-white" />
                )}
              </Link>

              <div className="hidden items-center gap-2 rounded-full border border-[#DCE7F2] bg-white py-1 pr-3 pl-1.5 shadow-xs sm:inline-flex">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#56B985] text-white">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <span className="font-heading text-xs font-extrabold text-[#283746]">
                  {adminSession.displayName}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="tactile-btn inline-flex items-center gap-1.5 rounded-2xl border border-[#F5D6D6] bg-[#FFF5F5] px-3 py-2 font-heading text-xs font-extrabold text-[#C25555] hover:bg-[#FFEAEA]"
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

        <footer className="no-print border-t border-[#E5EEF6] bg-white/75 px-4 py-3 text-center text-[11px] text-[#5C6F82]">
          Demonstration Prototype — Seat availability and bookings use illustrative data unless verified through an approved library system.
        </footer>
      </div>
    </div>
  );
};
