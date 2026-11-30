import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  Compass,
  HelpCircle,
  Home,
  Info,
  Layers,
  LayoutGrid,
  Map,
  MapPin,
  Menu,
  MessageSquarePlus,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Shield,
  User,
  Users,
  VolumeX,
  X,
} from 'lucide-react';
import { DemoDataBanner } from '../components/DemoDataBanner';
import { PortalLogo } from '../components/PortalLogo';
import { QuickCommandModal } from '../components/QuickCommandModal';
import { useStudySpace } from '../context/StudySpaceContext';

const NAV_ITEMS = [
  { to: '/student', label: 'Home', icon: Home, end: true },
  { to: '/student/seat-finder', label: 'Find a Seat', icon: MapPin },
  { to: '/student/my-bookings', label: 'My Bookings', icon: BookOpen },
  { to: '/student/find', label: 'Study Space Directory', icon: Compass },
  { to: '/student/quiet', label: 'Quiet Study', icon: VolumeX },
  { to: '/student/collaborative', label: 'Collaborative Study', icon: Users },
  { to: '/student/spaces', label: 'All Study Areas', icon: LayoutGrid },
  { to: '/student/directory', label: 'Library Map', icon: Map },
  { to: '/student/feedback', label: 'Feedback', icon: MessageSquarePlus },
  { to: '/student/how-availability-works', label: 'How It Works', icon: Layers },
  { to: '/student/about', label: 'About', icon: Info },
];

export const StudentLayout: React.FC = () => {
  const { db } = useStudySpace();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8FA] text-[#202B36]">
      <DemoDataBanner />

      {/* Top Navigation */}
      <header className="no-print sticky top-0 z-30 border-b border-[#E1E6EB] bg-white/95 backdrop-blur-xs">
        <div className="flex h-14 items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="tactile-btn inline-flex items-center justify-center rounded border border-[#E1E6EB] p-1.5 text-[#202B36] hover:bg-[#F7F8FA] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="tactile-btn hidden items-center justify-center rounded border border-[#E1E6EB] p-1.5 text-[#687586] hover:bg-[#F7F8FA] hover:text-[#202B36] lg:inline-flex"
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            <Link to="/student" className="focus:outline-none">
              <PortalLogo subtitle="Study Space Finder · Student Portal" />
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setQuickOpen(true)}
              className="tactile-btn inline-flex items-center gap-2 rounded border border-[#E1E6EB] bg-[#F7F8FA] px-2.5 py-1.5 text-xs text-[#687586] hover:border-[#416784]/50 hover:bg-white hover:text-[#17324D]"
              title="Quick jump to any space or tool (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5 text-[#416784]" aria-hidden="true" />
              <span className="hidden sm:inline">Quick Find...</span>
              <kbd className="hidden rounded border border-[#E1E6EB] bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#687586] md:inline-block">
                Ctrl K
              </kbd>
            </button>

            <nav className="hidden items-center gap-1 xl:flex" aria-label="Quick links">
              <Link
                to="/student/spaces"
                className="rounded px-2.5 py-1.5 text-xs font-medium text-[#687586] transition-colors hover:bg-[#F7F8FA] hover:text-[#17324D]"
              >
                Directory
              </Link>
              <Link
                to="/student/directory"
                className="rounded px-2.5 py-1.5 text-xs font-medium text-[#687586] transition-colors hover:bg-[#F7F8FA] hover:text-[#17324D]"
              >
                Library Map
              </Link>
            </nav>

            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="tactile-btn inline-flex items-center gap-1.5 rounded border border-[#E1E6EB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#202B36] hover:bg-[#F7F8FA]"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#416784]" aria-hidden="true" />
              <span className="hidden sm:inline">Help</span>
            </button>

            <div
              className="hidden items-center gap-2 rounded border border-[#E1E6EB] bg-[#F7F8FA] px-2.5 py-1 text-xs text-[#202B36] sm:inline-flex"
              title="Anonymous student session — no personal data is collected"
            >
              <User className="h-3.5 w-3.5 text-[#416784]" aria-hidden="true" />
              <span className="font-medium">Student</span>
            </div>

            <Link
              to="/"
              className="tactile-btn rounded border border-[#E1E6EB] px-2.5 py-1.5 text-xs font-medium text-[#687586] hover:bg-[#F7F8FA] hover:text-[#17324D]"
              title="Switch Portal"
            >
              Portals
            </Link>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside
          className={`no-print hidden shrink-0 border-r border-[#E1E6EB] bg-white transition-all duration-200 lg:flex lg:flex-col ${
            sidebarCollapsed ? 'w-16' : 'w-64'
          }`}
        >
          <div className="flex flex-1 flex-col justify-between p-3">
            <nav className="space-y-1" aria-label="Student portal navigation">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  title={sidebarCollapsed ? label : undefined}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded px-3 py-2 text-sm font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-[#17324D] text-white shadow-xs'
                        : 'text-[#687586] hover:translate-x-0.5 hover:bg-[#F7F8FA] hover:text-[#202B36]'
                    } ${sidebarCollapsed ? 'justify-center px-2 hover:translate-x-0' : ''}`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {!sidebarCollapsed && <span className="truncate">{label}</span>}
                </NavLink>
              ))}
            </nav>

            {!sidebarCollapsed && (
              <div className="mt-6 space-y-3 border-t border-[#E1E6EB] pt-4">
                <div className="rounded border border-[#E1E6EB] bg-[#F7F8FA] p-3 text-xs text-[#687586]">
                  <p className="font-semibold text-[#202B36]">No seat reservation</p>
                  <p className="mt-1 leading-relaxed">
                    Availability is indicative across {db.areas.length} sample areas. Confirm seats
                    on arrival.
                  </p>
                </div>

                <Link
                  to="/admin/login"
                  className="tactile-btn flex items-center justify-between rounded border border-[#E1E6EB] px-3 py-2 text-xs font-medium text-[#416784] hover:bg-[#F7F8FA] hover:text-[#17324D]"
                >
                  <span className="flex items-center gap-2">
                    <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                    Library Staff Portal
                  </span>
                  <span>→</span>
                </Link>
              </div>
            )}
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="no-print fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#202B36]/40 backdrop-blur-[1px]"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="animate-page-enter relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-[#E1E6EB] px-4 py-3.5">
                <PortalLogo subtitle="Student Portal" compact />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded p-1 text-[#687586] hover:bg-[#F7F8FA]"
                  aria-label="Close navigation menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 space-y-1 overflow-y-auto p-3">
                {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded px-3 py-2.5 text-sm font-medium ${
                        isActive
                          ? 'bg-[#17324D] text-white'
                          : 'text-[#687586] hover:bg-[#F7F8FA] hover:text-[#202B36]'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </nav>
              <div className="border-t border-[#E1E6EB] p-3">
                <Link
                  to="/admin/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded border border-[#E1E6EB] px-3 py-2 text-xs font-medium text-[#416784]"
                >
                  <span className="flex items-center gap-2">
                    <Shield className="h-3.5 w-3.5" />
                    Library Admin Portal
                  </span>
                  <span>→</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex min-w-0 flex-1 flex-col">
          <main
            key={location.pathname}
            className="animate-page-enter flex-1"
            style={{ minHeight: 0 }}
          >
            <div className={location.pathname.startsWith('/student/seat-finder') ? 'h-full' : 'mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8'}>
              <Outlet />
            </div>
          </main>

          <footer className="no-print border-t border-[#E1E6EB] bg-white px-4 py-4 text-xs text-[#687586] sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5 text-[#416784]" aria-hidden="true" />
                <span>Lovely Professional University · Study Space Finder</span>
              </div>
              <span>Interactive Library Discovery Platform · Illustrative sample data</span>
            </div>
          </footer>
        </div>
      </div>

      {/* Help Modal */}
      {helpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#202B36]/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="help-modal-title"
          onClick={() => setHelpOpen(false)}
        >
          <div
            className="animate-modal-in w-full max-w-lg rounded-md border border-[#E1E6EB] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E1E6EB] px-5 py-4">
              <h2 id="help-modal-title" className="text-base font-semibold text-[#202B36]">
                Using Study Space Finder
              </h2>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="rounded p-1 text-[#687586] hover:bg-[#F7F8FA]"
                aria-label="Close help"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3 px-5 py-4 text-sm text-[#687586]">
              <p>
                <strong className="text-[#202B36]">1. Pick your study task:</strong> Select{' '}
                <em>Quiet Individual Study</em> for silent reading and solo work, or{' '}
                <em>Group Discussion</em> for collaborative tables.
              </p>
              <p>
                <strong className="text-[#202B36]">2. Quick Jump anytime:</strong> Press{' '}
                <kbd className="rounded border border-[#E1E6EB] bg-[#F7F8FA] px-1.5 py-0.5 text-xs text-[#202B36]">
                  Ctrl + K
                </kbd>{' '}
                to search or jump directly to any library area.
              </p>
              <p>
                <strong className="text-[#202B36]">3. Review alternatives if busy:</strong> When an
                area is Busy or Moderate, open its details to see same-category alternatives before
                walking there.
              </p>
              <p>
                <strong className="text-[#202B36]">4. Pin favorites &amp; report mismatches:</strong>{' '}
                Bookmark go-to areas to your Home screen, or report outdated labels anonymously.
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-[#E1E6EB] bg-[#F7F8FA] px-5 py-3">
              <Link
                to="/student/how-availability-works"
                onClick={() => setHelpOpen(false)}
                className="text-xs font-medium text-[#17324D] underline underline-offset-2"
              >
                Read full Availability Guide
              </Link>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="tactile-btn rounded bg-[#17324D] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#10253A]"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      <QuickCommandModal isOpen={quickOpen} onClose={() => setQuickOpen(false)} />
    </div>
  );
};
