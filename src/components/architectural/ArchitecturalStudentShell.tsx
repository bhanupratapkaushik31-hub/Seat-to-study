import React, { useMemo, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BarChart3,
  Bell,
  BookMarked,
  BookOpen,
  CalendarCheck,
  ChevronDown,
  Compass,
  Home,
  MapPin,
  Menu,
  MessageSquare,
  RotateCcw,
  Search,
  Shield,
  Timer,
  User,
  X,
} from 'lucide-react';
import { useSeatFinder } from '../../context/SeatFinderContext';
import { ArchitecturalLogoMark, BotanicalSidebarAccent } from './ArchitecturalVisuals';

interface NavEntry {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

const STUDENT_NAV: NavEntry[] = [
  { to: '/student', label: 'Home', icon: Home, end: true },
  { to: '/student/explore', label: 'Explore Library', icon: Compass },
  { to: '/student/seat-finder', label: 'Interactive Map', icon: MapPin },
  { to: '/student/my-bookings', label: 'My Bookings', icon: CalendarCheck },
  { to: '/student/stats', label: 'Study Analytics', icon: BarChart3 },
  { to: '/student/achievements', label: 'Achievements', icon: Award },
  { to: '/student/directory', label: 'Library Directory', icon: BookOpen },
  { to: '/student/focus', label: 'Focus Mode', icon: Timer },
  { to: '/student/feedback', label: 'Feedback', icon: MessageSquare },
  { to: '/student/profile', label: 'Profile', icon: User },
];

export const ArchitecturalStudentShell: React.FC<{
  children: React.ReactNode;
  darkFocusMode?: boolean;
}> = ({ children, darkFocusMode = false }) => {
  const {
    seats,
    zones,
    floors,
    gamification,
    currentStudentBookings,
    selectFloor,
    selectZone,
    selectSeat,
    recentAchievementUnlock,
    dismissAchievementUnlock,
    resetAll,
  } = useSeatFinder();

  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const isHomeRoute = location.pathname === '/' || location.pathname === '/student';
  const activeUpcomingCount = currentStudentBookings.filter(
    (b) => b.status === 'active' || b.status === 'upcoming'
  ).length;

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
      title: 'Live Floor Map Ready',
      desc: 'Inspect real-time seat states across Ground, First, and Second floors.',
      time: 'Live',
    },
    {
      id: 'n2',
      title: `${gamification.studyStreakDays}-Day Study Continuity`,
      desc: `${gamification.levelTitle} · ${gamification.focusPoints} Focus Points accumulated.`,
      time: 'Today',
    },
    {
      id: 'n3',
      title: 'Demonstration Data Mode',
      desc: 'All bookings & occupancy sync locally in browser storage without a live server.',
      time: 'Notice',
    },
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#193B32] text-[#F7F5EF] select-none">
      <div className="px-4 pt-5">
        <Link
          to="/student"
          onClick={() => setMobileOpen(false)}
          className="mb-6 flex items-center gap-3 rounded-xl px-2 py-1 focus:outline-none"
        >
          <ArchitecturalLogoMark size={38} darkSurface />
          <div>
            <p className="font-editorial text-lg font-semibold leading-none tracking-tight text-[#F7F5EF]">
              A Seat to Study
            </p>
            <p className="mt-1 text-[10px] font-medium tracking-wider text-[#C5A46D] uppercase">
              Smart Library Seat Finder
            </p>
          </div>
        </Link>

        <nav className="space-y-1" aria-label="Student Portal Navigation">
          {STUDENT_NAV.map((item) => {
            const Icon = item.icon;
            const customActive =
              item.to === '/student' ? isHomeRoute : undefined;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => {
                  const active = customActive !== undefined ? customActive : isActive;
                  return `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[13px] transition-all duration-150 ${
                    active
                      ? 'bg-[#F7F5EF] font-semibold text-[#193B32] shadow-xs'
                      : 'font-medium text-[#DCE7DC]/85 hover:bg-[#30483B]/75 hover:text-[#FFFFFF]'
                  }`;
                }}
              >
                {({ isActive }) => {
                  const active = customActive !== undefined ? customActive : isActive;
                  return (
                    <>
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-[#193B32]' : 'text-[#C5A46D]'
                          }`}
                        />
                        <span>{item.label}</span>
                      </span>
                      {item.to === '/student/my-bookings' && activeUpcomingCount > 0 && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                            active
                              ? 'bg-[#193B32] text-[#F7F5EF]'
                              : 'bg-[#C5A46D] text-[#193B32]'
                          }`}
                        >
                          {activeUpcomingCount}
                        </span>
                      )}
                    </>
                  );
                }}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Editorial Note & Botanical Detail */}
      <div className="relative overflow-hidden px-4 pt-3 pb-4">
        <div className="rounded-xl border border-[#C5A46D]/25 bg-[#143028] p-3.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[#C5A46D]">Study · Book · Focus</span>
            <BookMarked className="h-3.5 w-3.5 text-[#C5A46D]" />
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-[#DCE7DC]/80">
            Lovely Professional University Central Library · Quiet Luxury Twin
          </p>
          <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2">
            <span className="text-[10px] font-medium text-[#DCE7DC]/70">Demo Mode Active</span>
            <Link
              to="/admin/login"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C5A46D] hover:text-[#F7F5EF]"
            >
              <Shield className="h-3 w-3" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
        <div className="mt-2 -mb-4">
          <BotanicalSidebarAccent />
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={`flex min-h-screen w-full transition-colors duration-200 ${
        darkFocusMode ? 'bg-[#13211D] text-[#F7F5EF]' : 'bg-[#F7F5EF] text-[#193B32]'
      }`}
    >
      {/* Desktop Forest Green Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 border-r border-[#122B24] bg-[#193B32] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="no-print fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#193B32]/55 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: -272 }}
              animate={{ x: 0 }}
              exit={{ x: -272 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 flex h-full w-68 max-w-[85vw] flex-col bg-[#193B32] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation drawer"
                className="absolute top-4 right-4 z-20 rounded-lg p-1.5 text-[#DCE7DC] hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="h-full overflow-y-auto">{SidebarContent}</div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Editorial Bar */}
        <header
          className={`no-print sticky top-0 z-30 border-b px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8 ${
            darkFocusMode
              ? 'border-white/10 bg-[#13211D]/90 text-[#F7F5EF]'
              : 'border-[#E5E0D5] bg-[#FFFFFF]/92 text-[#193B32]'
          }`}
        >
          <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3">
            <div className="flex flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation drawer"
                className={`rounded-lg border p-2 lg:hidden ${
                  darkFocusMode
                    ? 'border-white/15 bg-[#1B2C26] text-[#F7F5EF]'
                    : 'border-[#E5E0D5] bg-[#F7F5EF] text-[#193B32]'
                }`}
              >
                <Menu className="h-4 w-4" />
              </button>

              {/* Search Seats / Zones */}
              <div className="relative w-full max-w-md">
                <Search
                  className={`pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 ${
                    darkFocusMode ? 'text-[#DCE7DC]/60' : 'text-[#777B75]'
                  }`}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search seats, zones or floors..."
                  aria-label="Search seats, zones or floors"
                  className={`w-full rounded-xl border py-2 pr-3 pl-9 text-xs transition-colors focus:outline-none ${
                    darkFocusMode
                      ? 'border-white/12 bg-[#1B2C26] text-[#F7F5EF] placeholder:text-[#DCE7DC]/50 focus:border-[#C5A46D]'
                      : 'border-[#E5E0D5] bg-[#F7F5EF] text-[#193B32] placeholder:text-[#777B75] focus:border-[#193B32] focus:bg-white'
                  }`}
                />

                {searchFocused && searchResults.length > 0 && (
                  <div className="absolute top-full left-0 z-50 mt-2 w-full rounded-xl border border-[#E5E0D5] bg-white p-1.5 text-[#193B32] shadow-xl">
                    {searchResults.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onMouseDown={() => handlePickResult(item)}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs hover:bg-[#F7F5EF]"
                      >
                        <div>
                          <p className="font-semibold text-[#193B32]">{item.title}</p>
                          <p className="text-[11px] text-[#777B75]">{item.subtitle}</p>
                        </div>
                        <span className="text-[10px] font-semibold tracking-wider text-[#C5A46D] uppercase">
                          {item.kind}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Telemetry Cluster */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Notification Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((p) => !p);
                    setProfileOpen(false);
                  }}
                  aria-label="Notifications"
                  className={`relative rounded-xl border p-2 transition-colors ${
                    darkFocusMode
                      ? 'border-white/12 bg-[#1B2C26] text-[#F7F5EF] hover:border-[#C5A46D]'
                      : 'border-[#E5E0D5] bg-[#F7F5EF] text-[#193B32] hover:border-[#C5A46D]'
                  }`}
                >
                  <Bell className="h-4 w-4" />
                  <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#C87972]" />
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      className="absolute right-0 z-50 mt-2 w-80 rounded-2xl border border-[#E5E0D5] bg-white p-3.5 text-[#193B32] shadow-xl"
                    >
                      <div className="mb-2 flex items-center justify-between border-b border-[#EFECE4] pb-2">
                        <span className="text-xs font-semibold text-[#193B32]">
                          Library Telemetry
                        </span>
                        <button
                          type="button"
                          onClick={() => setNotifOpen(false)}
                          className="text-[#777B75] hover:text-[#193B32]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="space-y-2">
                        {notifications.map((n) => (
                          <div key={n.id} className="rounded-xl bg-[#F7F5EF] p-2.5">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-[#193B32]">{n.title}</span>
                              <span className="text-[10px] font-semibold text-[#C5A46D]">
                                {n.time}
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] leading-relaxed text-[#777B75]">{n.desc}</p>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Focus Points */}
              <Link
                to="/student/achievements"
                className={`hidden items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold sm:inline-flex ${
                  darkFocusMode
                    ? 'border-[#C5A46D]/35 bg-[#1B2C26] text-[#F7F5EF]'
                    : 'border-[#C5A46D]/45 bg-[#F7F5EF] text-[#193B32]'
                }`}
              >
                <span className="text-[#C5A46D]">★</span>
                <span className="tabular-nums">{gamification.focusPoints} pts</span>
              </Link>

              {/* Level Badge */}
              <Link
                to="/student/achievements"
                className="hidden items-center rounded-xl bg-[#193B32] px-2.5 py-1.5 text-[11px] font-semibold text-[#F7F5EF] ring-1 ring-[#C5A46D]/40 md:inline-flex"
              >
                Lv. {gamification.levelNumber}
              </Link>

              {/* Student Profile Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((p) => !p);
                    setNotifOpen(false);
                  }}
                  className={`flex items-center gap-2 rounded-xl border px-2 py-1 text-left transition-colors ${
                    darkFocusMode
                      ? 'border-white/15 bg-[#1B2C26] text-[#F7F5EF]'
                      : 'border-[#E5E0D5] bg-[#F7F5EF] text-[#193B32] hover:border-[#C5A46D]'
                  }`}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#193B32] text-[11px] font-bold text-[#C5A46D]">
                    {gamification.avatarInitials}
                  </span>
                  <span className="hidden text-xs font-semibold sm:inline">
                    {gamification.studentName}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      className="absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-[#E5E0D5] bg-white p-1.5 text-[#193B32] shadow-xl"
                    >
                      <div className="border-b border-[#EFECE4] px-3 py-2">
                        <p className="text-xs font-semibold text-[#193B32]">
                          {gamification.studentName}
                        </p>
                        <p className="text-[11px] text-[#777B75]">
                          {gamification.levelTitle} · {gamification.studyStreakDays}d streak
                        </p>
                      </div>
                      <Link
                        to="/student/profile"
                        onClick={() => setProfileOpen(false)}
                        className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#30483B] hover:bg-[#F7F5EF]"
                      >
                        <User className="h-3.5 w-3.5" />
                        <span>Student Profile</span>
                      </Link>
                      <Link
                        to="/student/focus"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#30483B] hover:bg-[#F7F5EF]"
                      >
                        <Timer className="h-3.5 w-3.5" />
                        <span>Focus Mode Timer</span>
                      </Link>
                      <Link
                        to="/admin/login"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#30483B] hover:bg-[#F7F5EF]"
                      >
                        <Shield className="h-3.5 w-3.5 text-[#C5A46D]" />
                        <span>Library Admin Portal</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          resetAll();
                          setProfileOpen(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#C87972] hover:bg-[#C87972]/10"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reset Demo Session</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        {/* Recent Achievement Notification */}
        <AnimatePresence>
          {recentAchievementUnlock && (
            <div className="no-print mx-auto mt-4 w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C5A46D]/60 bg-[#FFFFFF] px-4 py-3 text-xs text-[#193B32] shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCE7DC] text-[#193B32]">
                    <Award className="h-4 w-4 text-[#C5A46D]" />
                  </span>
                  <div>
                    <p className="font-semibold text-[#193B32]">
                      Milestone Reached: {recentAchievementUnlock.title}
                    </p>
                    <p className="text-[11px] text-[#777B75]">
                      +{recentAchievementUnlock.points} Focus Points added to your academic record.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={dismissAchievementUnlock}
                  className="rounded-lg border border-[#E5E0D5] px-3 py-1.5 text-[11px] font-semibold text-[#193B32] hover:bg-[#F7F5EF]"
                >
                  Dismiss
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Main View */}
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
};
