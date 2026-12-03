import React, { useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BarChart3,
  Bell,
  Calendar,
  ChevronDown,
  Compass,
  Home,
  LayoutGrid,
  MapPin,
  Menu,
  MessageSquare,
  RotateCcw,
  Search,
  Shield,
  Sparkles,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { useSeatFinder } from '../../context/SeatFinderContext';
import {
  BadgeEmblem,
  CampusCornerIllustration,
  CozyBrandEmblem,
} from './CozyIllustrations';

const STUDENT_NAV = [
  { to: '/student', label: 'Home', icon: Home, end: true },
  { to: '/student/seat-finder', label: 'Explore Library', icon: Compass },
  { to: '/student/my-bookings', label: 'My Bookings', icon: Calendar },
  { to: '/student/stats', label: 'Study Stats', icon: BarChart3 },
  { to: '/student/achievements', label: 'Achievements', icon: Trophy },
  { to: '/student/feedback', label: 'Feedback', icon: MessageSquare },
];

export const CozyStudentShell: React.FC<{
  children: React.ReactNode;
  hideSearch?: boolean;
}> = ({ children, hideSearch = false }) => {
  const {
    seats,
    zones,
    floors,
    gamification,
    selectFloor,
    selectZone,
    selectSeat,
    recentAchievementUnlock,
    dismissAchievementUnlock,
    resetAll,
  } = useSeatFinder();

  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matchedZones = zones
      .filter((z) => z.name.toLowerCase().includes(q))
      .slice(0, 3)
      .map((z) => ({
        kind: 'zone' as const,
        id: z.id,
        title: z.name,
        subtitle: floors.find((f) => f.id === z.floorId)?.name || 'Library Floor',
        floorId: z.floorId,
        zoneId: z.id,
      }));
    const matchedSeats = seats
      .filter((s) => s.seatNumber.toLowerCase().includes(q))
      .slice(0, 5)
      .map((s) => {
        const z = zones.find((zn) => zn.id === s.zoneId);
        const f = floors.find((fl) => fl.id === z?.floorId);
        return {
          kind: 'seat' as const,
          id: s.id,
          title: `Seat ${s.seatNumber}`,
          subtitle: `${f?.name ?? 'Floor'} · ${z?.name ?? 'Zone'} (${s.status})`,
          floorId: z?.floorId || 'fl-g',
          zoneId: s.zoneId,
          seatId: s.id,
        };
      });
    return [...matchedZones, ...matchedSeats].slice(0, 6);
  }, [searchQuery, seats, zones, floors]);

  const handlePickResult = (item: (typeof searchResults)[number]) => {
    selectFloor(item.floorId);
    selectZone(item.zoneId);
    if (item.kind === 'seat') {
      selectSeat(item.seatId);
    }
    setSearchQuery('');
    setSearchFocused(false);
    navigate('/student/seat-finder');
  };

  const notifications = [
    {
      id: 'n1',
      title: 'Daily Quest Ready!',
      desc: 'Book a study seat today to earn +50 Focus Points.',
      time: 'Just now',
    },
    {
      id: 'n2',
      title: `${gamification.studyStreakDays}-Day Study Streak`,
      desc: 'Keep up your consistent library sessions!',
      time: 'Today',
    },
    {
      id: 'n3',
      title: 'Prototype Notice',
      desc: 'Seat availability and bookings use illustrative demo data.',
      time: 'Library Info',
    },
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-4 text-white select-none">
      <div>
        {/* Brand */}
        <Link
          to="/student"
          onClick={() => setMobileMenuOpen(false)}
          className="mb-6 flex items-center gap-3 rounded-2xl p-1.5 transition-transform hover:scale-[1.01] focus:outline-none"
        >
          <CozyBrandEmblem size={42} />
          <div className="min-w-0">
            <h1 className="font-heading text-base font-extrabold tracking-tight text-white">
              A Seat to Study
            </h1>
            <p className="text-[11px] font-semibold text-[#A9D8F2]">
              Smart Library Seat Finder
            </p>
          </div>
        </Link>

        {/* Nav Links */}
        <nav className="space-y-1.5" aria-label="Student Navigation">
          {STUDENT_NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `relative flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-bold transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#5EA8E0] to-[#87C6F4] text-[#17283D] shadow-[0_6px_18px_rgba(169,216,242,0.35)]'
                    : 'text-white/85 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#17283D]' : 'text-[#A9D8F2]'}`}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="cozy-nav-dot"
                      className="ml-auto h-2 w-2 rounded-full bg-[#17283D]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Secondary Quick Links */}
        <div className="mt-4 space-y-1 border-t border-white/12 pt-3">
          <Link
            to="/student/profile"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 rounded-xl px-4 py-2 text-xs font-semibold text-white/75 transition-colors hover:bg-white/10 hover:text-white"
          >
            <User className="h-3.5 w-3.5 text-[#FFE69A]" />
            <span>My Profile &amp; Preferences</span>
          </Link>
          <Link
            to="/student/directory"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 rounded-xl px-4 py-2 text-xs font-semibold text-white/75 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LayoutGrid className="h-3.5 w-3.5 text-[#A9DDBD]" />
            <span>Area Directory &amp; Print Guide</span>
          </Link>
        </div>
      </div>

      {/* Bottom Cozy Campus Illustration Card */}
      <div className="mt-4 rounded-2xl border border-white/15 bg-white/10 p-3.5 text-center backdrop-blur-xs">
        <div className="mx-auto mb-1.5 w-full max-w-[190px]">
          <CampusCornerIllustration className="animate-cozy-float h-auto w-full" />
        </div>
        <h2 className="font-heading text-xs font-extrabold tracking-wide text-[#FFE69A] uppercase">
          Study • Book • Focus
        </h2>
        <p className="mt-0.5 text-[11px] leading-snug text-white/80">
          Find your perfect study space at LPU Library
        </p>
        <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2 text-[10px]">
          <Link
            to="/student/how-availability-works"
            className="font-semibold text-[#A9D8F2] hover:underline"
          >
            How it works
          </Link>
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1 font-bold text-[#FFE69A] hover:underline"
          >
            <Shield className="h-3 w-3" />
            <span>Staff Admin</span>
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full text-[#283746]">
      {/* Fixed Desktop Sidebar */}
      <aside className="cozy-sidebar-bg no-print hidden w-[290px] shrink-0 lg:block xl:w-[310px]">
        <div className="sticky top-0 h-screen overflow-y-auto">{SidebarContent}</div>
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
              className="fixed inset-0 bg-[#283746]/40 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: -290 }}
              animate={{ x: 0 }}
              exit={{ x: -290 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="cozy-sidebar-bg relative z-10 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation"
                className="absolute top-3.5 right-3.5 rounded-xl bg-white/10 p-1.5 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
              {SidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Header */}
        <header className="no-print sticky top-0 z-30 border-b border-[#E5EEF6] bg-white/80 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="tactile-btn inline-flex items-center justify-center rounded-xl border border-[#DCE7F2] bg-white p-2 text-[#356B91] shadow-xs hover:bg-[#EDF6FC] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <Link to="/student" className="flex items-center gap-2 lg:hidden">
                <CozyBrandEmblem size={32} />
                <span className="font-heading text-sm font-extrabold text-[#283746]">
                  A Seat to Study
                </span>
              </Link>

              {/* Search Box */}
              {!hideSearch && (
                <div className="relative hidden w-72 sm:block md:w-80">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6B8096]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search seat, zone or floor..."
                    className="w-full rounded-2xl border border-[#DFEAF4] bg-[#F4F9FD] py-2 pr-4 pl-10 text-xs font-medium text-[#283746] placeholder-[#7B8FA3] transition-all focus:border-[#356B91] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#A9D8F2]/50"
                  />

                  <AnimatePresence>
                    {searchFocused && searchResults.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        className="absolute top-full right-0 left-0 z-50 mt-2 overflow-hidden rounded-2xl border border-[#DCE7F2] bg-white p-1.5 shadow-xl"
                      >
                        {searchResults.map((res) => (
                          <button
                            key={res.id}
                            type="button"
                            onMouseDown={() => handlePickResult(res)}
                            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-colors hover:bg-[#EDF6FC]"
                          >
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#356B91]" />
                            <div className="min-w-0">
                              <p className="truncate font-heading text-xs font-extrabold text-[#283746]">
                                {res.title}
                              </p>
                              <p className="truncate text-[11px] text-[#687A8D]">{res.subtitle}</p>
                            </div>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Quick XP pill */}
              <Link
                to="/student/achievements"
                className="hidden items-center gap-1.5 rounded-full border border-[#FFE69A] bg-[#FFF5E6] px-3 py-1.5 text-xs font-extrabold text-[#283746] shadow-xs transition-transform hover:scale-105 md:inline-flex"
                title="View your Focus Points & Level"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#E59D2C]" />
                <span>{gamification.focusPoints} pts</span>
                <span className="rounded-full bg-[#FFE69A] px-2 py-0.5 text-[10px] text-[#6B4B10]">
                  Lv. {gamification.levelNumber}
                </span>
              </Link>

              {/* Notification Centre */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((o) => !o);
                    setProfileOpen(false);
                  }}
                  aria-label="Notification Centre"
                  className="tactile-btn relative flex h-10 w-10 items-center justify-center rounded-2xl border border-[#DFEAF4] bg-[#F4F9FD] text-[#356B91] hover:bg-[#E6F3FC]"
                >
                  <Bell className="h-4 w-4" />
                  <span className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-[#E87979] ring-2 ring-white" />
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 6 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 4 }}
                      className="absolute right-0 z-50 mt-2 w-80 rounded-2xl border border-[#DCE7F2] bg-white p-3.5 shadow-2xl"
                    >
                      <div className="mb-2 flex items-center justify-between border-b border-[#EEF4F9] pb-2">
                        <span className="font-heading text-xs font-extrabold tracking-wide text-[#283746] uppercase">
                          Notification Centre
                        </span>
                        <span className="rounded-full bg-[#A9D8F2]/40 px-2 py-0.5 text-[10px] font-bold text-[#356B91]">
                          3 updates
                        </span>
                      </div>
                      <div className="space-y-2">
                        {notifications.map((n) => (
                          <div
                            key={n.id}
                            className="rounded-xl border border-[#EEF4F9] bg-[#FAFBFD] p-2.5 transition-colors hover:bg-[#F1F8FD]"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-heading text-xs font-extrabold text-[#283746]">
                                {n.title}
                              </p>
                              <span className="text-[10px] text-[#7A8DA1]">{n.time}</span>
                            </div>
                            <p className="mt-0.5 text-[11px] leading-snug text-[#5C6F82]">
                              {n.desc}
                            </p>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Profile Pill & Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((o) => !o);
                    setNotifOpen(false);
                  }}
                  className="tactile-btn flex items-center gap-2 rounded-full border border-[#DFEAF4] bg-white py-1 pr-3 pl-1.5 shadow-xs hover:border-[#A9D8F2] hover:bg-[#F7FBFF]"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-[#356B91] to-[#74BCE8] font-heading text-xs font-extrabold text-white">
                    {gamification.avatarInitials}
                  </span>
                  <span className="hidden font-heading text-xs font-bold text-[#283746] sm:inline">
                    {gamification.studentName}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#687A8D]" />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 6 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 4 }}
                      className="absolute right-0 z-50 mt-2 w-60 rounded-2xl border border-[#DCE7F2] bg-white p-2.5 shadow-2xl"
                    >
                      <div className="mb-2 rounded-xl bg-[#FFF5E6] p-2.5">
                        <p className="font-heading text-xs font-extrabold text-[#283746]">
                          {gamification.studentName}
                        </p>
                        <p className="text-[11px] font-semibold text-[#356B91]">
                          {gamification.levelTitle} · Level {gamification.levelNumber}
                        </p>
                      </div>

                      <div className="space-y-1">
                        <Link
                          to="/student/profile"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-[#283746] hover:bg-[#EDF6FC]"
                        >
                          <User className="h-3.5 w-3.5 text-[#356B91]" />
                          <span>Student Profile</span>
                        </Link>
                        <Link
                          to="/student/achievements"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-[#283746] hover:bg-[#EDF6FC]"
                        >
                          <Award className="h-3.5 w-3.5 text-[#E59D2C]" />
                          <span>My Achievements</span>
                        </Link>
                        <Link
                          to="/admin/login"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-[#356B91] hover:bg-[#EDF6FC]"
                        >
                          <Shield className="h-3.5 w-3.5" />
                          <span>Library Admin Portal</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            resetAll();
                            setProfileOpen(false);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-[#E87979] hover:bg-[#FFF0F0]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Reset Demo Data</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 pb-20 sm:px-6 lg:px-8 lg:pb-6">
          {children}
        </main>

        {/* Academic Prototype Disclaimer Footer */}
        <footer className="no-print border-t border-[#E5EEF6] bg-white/75 px-4 py-3 text-center text-[11px] text-[#5C6F82]">
          Demonstration Prototype — Seat availability and bookings use illustrative data unless verified through an approved library system.
        </footer>

        {/* Mobile Compact Bottom Bar */}
        <nav
          aria-label="Mobile Quick Navigation"
          className="no-print fixed right-0 bottom-0 left-0 z-40 flex items-center justify-around border-t border-[#DCE7F2] bg-white/95 py-1.5 backdrop-blur-md lg:hidden"
        >
          {STUDENT_NAV.slice(0, 5).map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1 text-[10px] font-bold transition-colors ${
                  isActive ? 'text-[#356B91]' : 'text-[#7A8DA1]'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{label.split(' ')[0]}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Achievement Unlocked Celebration Popup */}
      <AnimatePresence>
        {recentAchievementUnlock && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.92 }}
            className="fixed right-5 bottom-20 z-50 flex max-w-sm items-center gap-3.5 rounded-2xl border-2 border-[#FFE69A] bg-white p-4 shadow-2xl lg:bottom-6"
          >
            <BadgeEmblem iconKey={recentAchievementUnlock.iconKey} unlocked size={52} />
            <div className="min-w-0 flex-1">
              <span className="inline-block rounded-full bg-[#FFE69A] px-2 py-0.5 text-[10px] font-extrabold text-[#6B4B10] uppercase">
                Achievement Unlocked!
              </span>
              <p className="mt-0.5 font-heading text-sm font-extrabold text-[#283746]">
                {recentAchievementUnlock.title}
              </p>
              <p className="text-[11px] text-[#5C6F82]">
                +{recentAchievementUnlock.points} Focus Points awarded
              </p>
            </div>
            <button
              type="button"
              onClick={dismissAchievementUnlock}
              className="rounded-lg p-1 text-[#6B8096] hover:bg-[#F4F9FD]"
              aria-label="Dismiss achievement notification"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
