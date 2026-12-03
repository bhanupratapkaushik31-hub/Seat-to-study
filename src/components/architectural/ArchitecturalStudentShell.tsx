import React, { useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Bell,
  ChevronDown,
  MapPin,
  Menu,
  MessageSquare,
  RotateCcw,
  Search,
  Shield,
  User,
  X,
} from 'lucide-react';
import { useSeatFinder } from '../../context/SeatFinderContext';
import { ArchitecturalLogoMark } from './ArchitecturalVisuals';

const TOP_NAV = [
  { to: '/student', label: 'Dashboard', end: true },
  { to: '/student/seat-finder', label: 'Explore Library' },
  { to: '/student/my-bookings', label: 'My Bookings' },
  { to: '/student/stats', label: 'Analytics' },
  { to: '/student/achievements', label: 'Milestones' },
  { to: '/student/directory', label: 'Directory' },
];

export const ArchitecturalStudentShell: React.FC<{
  children: React.ReactNode;
  darkTwinMode?: boolean;
}> = ({ children, darkTwinMode = false }) => {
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
  const [mobileOpen, setMobileOpen] = useState(false);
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
      title: 'Digital Twin Synchronized',
      desc: 'Floor occupancy telemetry across Ground, First & Second levels is active.',
      time: 'Live',
    },
    {
      id: 'n2',
      title: `${gamification.studyStreakDays}-Day Focus Continuity`,
      desc: `Current standing: ${gamification.levelTitle} (${gamification.focusPoints} pts).`,
      time: 'Today',
    },
    {
      id: 'n3',
      title: 'Illustrative Availability',
      desc: 'Seat availability and reservations use prototype data pending library integration.',
      time: 'Notice',
    },
  ];

  const shellBg = darkTwinMode
    ? 'bg-[#111416] text-[#F5F2EA]'
    : 'bg-[#F5F2EA] text-[#111416]';
  const headerBg = darkTwinMode
    ? 'border-white/10 bg-[#111416]/90 text-[#F5F2EA]'
    : 'border-[#E2DDD2] bg-white/95 text-[#111416]';

  return (
    <div className={`flex min-h-screen flex-col transition-colors duration-300 ${shellBg}`}>
      {/* Architectural Top Bar */}
      <header className={`no-print sticky top-0 z-40 border-b backdrop-blur-md ${headerBg}`}>
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left: Brand + Mobile Toggle */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className={`inline-flex items-center justify-center rounded-lg border p-2 lg:hidden ${
                darkTwinMode
                  ? 'border-white/15 bg-[#202629] text-[#F5F2EA]'
                  : 'border-[#E2DDD2] bg-[#FAF8F3] text-[#111416]'
              }`}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <Link to="/student" className="flex items-center gap-3 focus:outline-none">
              <ArchitecturalLogoMark size={36} darkSurface={darkTwinMode} />
              <div className="leading-tight">
                <span className="block font-heading text-sm font-bold tracking-tight">
                  A Seat to Study
                </span>
                <span
                  className={`block text-[11px] font-medium ${
                    darkTwinMode ? 'text-[#9EA7AC]' : 'text-[#5C666B]'
                  }`}
                >
                  Smart Library Seat Finder
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Minimalist Architectural Nav */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary Navigation">
            {TOP_NAV.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 font-heading text-xs font-semibold transition-colors ${
                    isActive
                      ? darkTwinMode
                        ? 'bg-[#202629] text-[#56C8D8] ring-1 ring-[#56C8D8]/40'
                        : 'bg-[#111416] text-[#F5F2EA]'
                      : darkTwinMode
                        ? 'text-[#A6B0B5] hover:bg-white/5 hover:text-white'
                        : 'text-[#414B50] hover:bg-[#EDE9DF] hover:text-[#111416]'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right: Search, Points/Level, Notifications, Profile */}
          <div className="flex items-center gap-2.5">
            {/* Compact Search */}
            <div className="relative hidden md:block md:w-52 xl:w-64">
              <Search
                className={`pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 ${
                  darkTwinMode ? 'text-[#879298]' : 'text-[#6A7479]'
                }`}
              />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search seat or zone..."
                className={`w-full rounded-lg border py-1.5 pr-3 pl-8 text-xs focus:outline-none ${
                  darkTwinMode
                    ? 'border-white/12 bg-[#202629] text-white placeholder-[#7C868C] focus:border-[#56C8D8]'
                    : 'border-[#E2DDD2] bg-[#FAF8F3] text-[#111416] placeholder-[#788287] focus:border-[#927A55] focus:bg-white'
                }`}
              />

              <AnimatePresence>
                {searchFocused && searchResults.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 2 }}
                    className={`absolute top-full right-0 left-0 z-50 mt-1.5 overflow-hidden rounded-xl border p-1 shadow-2xl ${
                      darkTwinMode
                        ? 'border-white/15 bg-[#202629] text-white'
                        : 'border-[#E2DDD2] bg-white text-[#111416]'
                    }`}
                  >
                    {searchResults.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onMouseDown={() => handlePickResult(res)}
                        className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs ${
                          darkTwinMode ? 'hover:bg-white/10' : 'hover:bg-[#F5F2EA]'
                        }`}
                      >
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C6A66B]" />
                        <div className="min-w-0">
                          <p className="truncate font-heading font-semibold">{res.title}</p>
                          <p className="truncate text-[10px] opacity-70">{res.subtitle}</p>
                        </div>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Focus Points & Level Pill */}
            <Link
              to="/student/achievements"
              className={`hidden items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-semibold sm:inline-flex ${
                darkTwinMode
                  ? 'border-[#C6A66B]/30 bg-[#202629] text-[#F5F2EA]'
                  : 'border-[#E2DDD2] bg-[#FAF8F3] text-[#202629]'
              }`}
              title="Focus Points & Standing"
            >
              <Award className="h-3.5 w-3.5 text-[#C6A66B]" />
              <span className="tabular-nums">{gamification.focusPoints} pts</span>
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                  darkTwinMode
                    ? 'bg-[#C6A66B]/20 text-[#C6A66B]'
                    : 'bg-[#111416] text-[#F5F2EA]'
                }`}
              >
                L{gamification.levelNumber}
              </span>
            </Link>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className={`relative flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                  darkTwinMode
                    ? 'border-white/12 bg-[#202629] text-[#D7DDE0] hover:border-white/25'
                    : 'border-[#E2DDD2] bg-[#FAF8F3] text-[#202629] hover:bg-white'
                }`}
              >
                <Bell className="h-4 w-4" />
                <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[#39A879]" />
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className={`absolute right-0 z-50 mt-2 w-80 rounded-xl border p-3.5 shadow-2xl ${
                      darkTwinMode
                        ? 'border-white/15 bg-[#202629] text-[#F5F2EA]'
                        : 'border-[#E2DDD2] bg-white text-[#111416]'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between border-b border-current/10 pb-2">
                      <span className="font-heading text-xs font-bold tracking-wider uppercase">
                        System Notices
                      </span>
                      <span className="text-[10px] font-semibold text-[#C6A66B]">Live</span>
                    </div>
                    <div className="space-y-2">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`rounded-lg border p-2.5 text-xs ${
                            darkTwinMode
                              ? 'border-white/10 bg-[#111416]'
                              : 'border-[#EAE6DC] bg-[#FAF8F3]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-heading font-semibold">{n.title}</span>
                            <span className="text-[10px] opacity-60">{n.time}</span>
                          </div>
                          <p className="mt-0.5 text-[11px] opacity-75">{n.desc}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className={`flex items-center gap-2 rounded-lg border py-1 pr-2.5 pl-1.5 text-xs font-semibold transition-colors ${
                  darkTwinMode
                    ? 'border-white/12 bg-[#202629] text-[#F5F2EA] hover:border-white/25'
                    : 'border-[#E2DDD2] bg-white text-[#111416] hover:bg-[#FAF8F3]'
                }`}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#111416] font-heading text-[11px] font-bold text-[#C6A66B] ring-1 ring-[#C6A66B]/40">
                  {gamification.avatarInitials}
                </span>
                <span className="hidden sm:inline">{gamification.studentName}</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className={`absolute right-0 z-50 mt-2 w-60 rounded-xl border p-2 shadow-2xl ${
                      darkTwinMode
                        ? 'border-white/15 bg-[#202629] text-[#F5F2EA]'
                        : 'border-[#E2DDD2] bg-white text-[#111416]'
                    }`}
                  >
                    <div
                      className={`mb-1.5 rounded-lg p-2.5 ${
                        darkTwinMode ? 'bg-[#111416]' : 'bg-[#F5F2EA]'
                      }`}
                    >
                      <p className="font-heading text-xs font-bold">{gamification.studentName}</p>
                      <p className="text-[11px] text-[#927A55]">
                        {gamification.levelTitle} · {gamification.focusPoints} pts
                      </p>
                    </div>

                    <div className="space-y-0.5 text-xs">
                      <Link
                        to="/student/profile"
                        onClick={() => setProfileOpen(false)}
                        className={`flex items-center gap-2 rounded-lg px-2.5 py-2 font-medium ${
                          darkTwinMode ? 'hover:bg-white/10' : 'hover:bg-[#F5F2EA]'
                        }`}
                      >
                        <User className="h-3.5 w-3.5 text-[#C6A66B]" />
                        <span>Profile &amp; Preferences</span>
                      </Link>
                      <Link
                        to="/student/feedback"
                        onClick={() => setProfileOpen(false)}
                        className={`flex items-center gap-2 rounded-lg px-2.5 py-2 font-medium ${
                          darkTwinMode ? 'hover:bg-white/10' : 'hover:bg-[#F5F2EA]'
                        }`}
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-[#56C8D8]" />
                        <span>Submit Feedback</span>
                      </Link>
                      <Link
                        to="/admin/login"
                        onClick={() => setProfileOpen(false)}
                        className={`flex items-center gap-2 rounded-lg px-2.5 py-2 font-semibold text-[#C6A66B] ${
                          darkTwinMode ? 'hover:bg-white/10' : 'hover:bg-[#F5F2EA]'
                        }`}
                      >
                        <Shield className="h-3.5 w-3.5" />
                        <span>Operations Centre (Admin)</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          resetAll();
                          setProfileOpen(false);
                        }}
                        className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left font-medium text-[#D86D6D] ${
                          darkTwinMode ? 'hover:bg-white/10' : 'hover:bg-[#FFF5F5]'
                        }`}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reset Prototype State</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className={`overflow-hidden border-t lg:hidden ${
                darkTwinMode ? 'border-white/10 bg-[#181C1F]' : 'border-[#E2DDD2] bg-white'
              }`}
            >
              <div className="grid grid-cols-2 gap-1.5 p-3">
                {TOP_NAV.map(({ to, label, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `rounded-lg px-3 py-2 font-heading text-xs font-semibold ${
                        isActive
                          ? 'bg-[#111416] text-[#C6A66B]'
                          : darkTwinMode
                            ? 'text-[#B5BDC1]'
                            : 'text-[#414B50]'
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                ))}
                <Link
                  to="/student/feedback"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 font-heading text-xs font-semibold text-[#927A55]"
                >
                  Feedback
                </Link>
                <Link
                  to="/admin/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 font-heading text-xs font-semibold text-[#56C8D8]"
                >
                  Operations Centre
                </Link>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>

      {/* Subtle Institutional Footer */}
      <footer
        className={`no-print border-t px-4 py-3.5 text-xs ${
          darkTwinMode
            ? 'border-white/10 bg-[#111416] text-[#858F94]'
            : 'border-[#E2DDD2] bg-[#FAF8F3] text-[#5C666B]'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <span>
            Lovely Professional University · A Seat to Study (Architectural Digital Twin Prototype)
          </span>
          <span>
            Indicative occupancy data for demonstration; official allocations subject to library administration.
          </span>
        </div>
      </footer>

      {/* Milestone Notification Banner */}
      <AnimatePresence>
        {recentAchievementUnlock && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed right-5 bottom-5 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-[#C6A66B] bg-[#111416] p-4 text-[#F5F2EA] shadow-2xl"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#C6A66B]/20 text-[#C6A66B]">
              <Award className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-heading text-[10px] font-bold tracking-wider text-[#C6A66B] uppercase">
                Milestone Achieved
              </p>
              <p className="font-heading text-sm font-bold">{recentAchievementUnlock.title}</p>
              <p className="text-[11px] text-[#A6B0B5]">
                +{recentAchievementUnlock.points} Focus Points
              </p>
            </div>
            <button
              type="button"
              onClick={dismissAchievementUnlock}
              className="rounded p-1 text-[#A6B0B5] hover:text-white"
              aria-label="Close milestone notice"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
