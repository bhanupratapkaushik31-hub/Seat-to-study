import React, { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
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
import { DemoDataBanner } from '../components/DemoDataBanner';
import { PortalLogo } from '../components/PortalLogo';
import { useStudySpace } from '../context/StudySpaceContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview Dashboard', icon: LayoutDashboard, end: true },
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

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8FA] text-[#202B36]">
      <DemoDataBanner compact />

      <header className="no-print sticky top-0 z-30 border-b border-[#E1E6EB] bg-white">
        <div className="flex h-14 items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex items-center justify-center rounded border border-[#E1E6EB] p-1.5 text-[#202B36] hover:bg-[#F7F8FA] lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/admin">
              <PortalLogo subtitle="Library Operations · Admin Portal (Demo)" />
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/student"
              className="inline-flex items-center gap-1.5 rounded border border-[#E1E6EB] bg-white px-3 py-1.5 text-xs font-medium text-[#17324D] hover:bg-[#F7F8FA]"
            >
              <span>Student Portal</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#416784]" aria-hidden="true" />
            </Link>

            <div className="hidden items-center gap-2 rounded border border-[#E1E6EB] bg-[#F7F8FA] px-2.5 py-1 text-xs md:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5 text-[#3E8064]" aria-hidden="true" />
              <span className="font-medium text-[#202B36]">{adminSession.displayName}</span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded border border-[#E1E6EB] px-2.5 py-1.5 text-xs font-medium text-[#687586] hover:bg-[#F7F8FA] hover:text-[#B95B5B]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Desktop Admin Sidebar */}
        <aside className="no-print hidden w-64 shrink-0 border-r border-[#E1E6EB] bg-white lg:flex lg:flex-col">
          <div className="flex flex-1 flex-col justify-between p-3">
            <nav className="space-y-1" aria-label="Admin portal navigation">
              {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#17324D] text-white'
                        : 'text-[#687586] hover:bg-[#F7F8FA] hover:text-[#202B36]'
                    }`
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </span>
                  {to === '/admin/feedback' && pendingFeedbackCount > 0 && (
                    <span className="rounded bg-[#B98536] px-1.5 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                      {pendingFeedbackCount}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="mt-6 rounded border border-[#E1E6EB] bg-[#F7F8FA] p-3 text-xs text-[#687586]">
              <div className="flex items-center gap-1.5 font-semibold text-[#202B36]">
                <Activity className="h-3.5 w-3.5 text-[#416784]" aria-hidden="true" />
                <span>Prototype Mode</span>
              </div>
              <p className="mt-1 leading-relaxed">
                Changes made here update local demonstration storage and appear immediately in the
                Student Portal.
              </p>
            </div>
          </div>
        </aside>

        {/* Mobile Admin Drawer */}
        {mobileMenuOpen && (
          <div className="no-print fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#202B36]/40"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-[#E1E6EB] px-4 py-3.5">
                <PortalLogo subtitle="Admin Portal (Demo)" compact />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded p-1 text-[#687586]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 space-y-1 overflow-y-auto p-3">
                {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded px-3 py-2.5 text-sm font-medium ${
                        isActive
                          ? 'bg-[#17324D] text-white'
                          : 'text-[#687586] hover:bg-[#F7F8FA] hover:text-[#202B36]'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </span>
                    {to === '/admin/feedback' && pendingFeedbackCount > 0 && (
                      <span className="rounded bg-[#B98536] px-1.5 py-0.5 text-[11px] font-semibold text-white">
                        {pendingFeedbackCount}
                      </span>
                    )}
                  </NavLink>
                ))}
              </nav>
            </div>
          </div>
        )}

        <main
          key={location.pathname}
          className="animate-page-enter mx-auto w-full max-w-6xl min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};
