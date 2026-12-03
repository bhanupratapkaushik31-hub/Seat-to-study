import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Eye,
  EyeOff,
  Laptop,
  Maximize2,
  RotateCcw,
  Users,
  VolumeX,
  ZoomIn,
  ZoomOut,
  BookOpen,
} from 'lucide-react';
import type { Floor, Seat, Zone } from '../../types/seatFinder';

interface IsometricLibraryWorldProps {
  floors: Floor[];
  zones: Zone[];
  seats: Seat[];
  selectedFloorId: string;
  selectedZoneId: string;
  selectedSeatId: string | null;
  onSelectFloor: (floorId: string) => void;
  onSelectZone: (zoneId: string) => void;
  onSelectSeat: (seat: Seat) => void;
  showControls?: boolean;
  compactPreview?: boolean;
}

const STATUS_STYLE: Record<
  Seat['status'],
  { pillBg: string; pillBorder: string; chairFill: string; label: string; desc: string }
> = {
  available: {
    pillBg: '#56B985',
    pillBorder: '#3B9666',
    chairFill: '#56B985',
    label: 'Available',
    desc: 'Ready to book',
  },
  occupied: {
    pillBg: '#E87979',
    pillBorder: '#C95656',
    chairFill: '#E87979',
    label: 'Occupied',
    desc: 'Currently in use',
  },
  reserved: {
    pillBg: '#F0B95C',
    pillBorder: '#D49A37',
    chairFill: '#F0B95C',
    label: 'Reserved',
    desc: 'Booked for later',
  },
  unavailable: {
    pillBg: '#A3AAB4',
    pillBorder: '#848C98',
    chairFill: '#A3AAB4',
    label: 'Unavailable',
    desc: 'Maintenance / Closed',
  },
};

export const IsometricLibraryWorld: React.FC<IsometricLibraryWorldProps> = ({
  floors,
  zones,
  seats,
  selectedFloorId,
  selectedZoneId,
  selectedSeatId,
  onSelectFloor,
  onSelectZone,
  onSelectSeat,
  showControls = true,
  compactPreview = false,
}) => {
  const [zoom, setZoom] = useState(1);
  const [is3D, setIs3D] = useState(true);
  const [showSeatNumbers, setShowSeatNumbers] = useState(true);
  const [hoveredSeatId, setHoveredSeatId] = useState<string | null>(null);

  const floorZones = useMemo(
    () => zones.filter((z) => z.floorId === selectedFloorId),
    [zones, selectedFloorId]
  );

  const activeZone = useMemo(
    () => floorZones.find((z) => z.id === selectedZoneId) || floorZones[0],
    [floorZones, selectedZoneId]
  );

  // Pick up to 24 seats for the miniature simulation world layout (3 rows x 8 cols)
  const displaySeats = useMemo(() => {
    if (!activeZone) return [];
    return seats
      .filter((s) => s.zoneId === activeZone.id)
      .sort((a, b) => a.seatNumber.localeCompare(b.seatNumber))
      .slice(0, 24);
  }, [seats, activeZone]);

  // Split seats into 3 rows of 8 (left 4 + right 4 across central green aisle)
  const rows = useMemo(() => {
    const chunked: Seat[][] = [[], [], []];
    displaySeats.forEach((seat, idx) => {
      const r = Math.floor(idx / 8);
      if (r < 3) chunked[r].push(seat);
    });
    return chunked;
  }, [displaySeats]);

  const zoneIcon = (zoneName: string) => {
    if (zoneName.includes('Silent')) return VolumeX;
    if (zoneName.includes('Laptop')) return Laptop;
    if (zoneName.includes('Group')) return Users;
    return BookOpen;
  };

  const floorTint =
    selectedFloorId === 'fl-g'
      ? { wall: '#FFF5E6', floor: '#F6DFC2', trim: '#A9DDBD' }
      : selectedFloorId === 'fl-1'
        ? { wall: '#EEF7FD', floor: '#F1DABF', trim: '#A9D8F2' }
        : { wall: '#F5F1FC', floor: '#EED6BD', trim: '#D9CBF4' };

  const isCollaborative = activeZone?.allowsGroups;

  return (
    <div className="flex flex-col select-none">
      {/* Floor Tabs & Zone Filter Row */}
      {showControls && (
        <div className="mb-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Floor Tabs */}
            <div className="inline-flex rounded-2xl border border-[#DCE7F2] bg-white p-1 shadow-xs">
              {floors
                .filter((f) => f.isActive)
                .sort((a, b) => a.order - b.order)
                .map((floor) => {
                  const active = floor.id === selectedFloorId;
                  return (
                    <button
                      key={floor.id}
                      type="button"
                      onClick={() => onSelectFloor(floor.id)}
                      className={`tactile-btn rounded-xl px-4 py-1.5 font-heading text-xs font-extrabold transition-all ${
                        active
                          ? 'bg-[#356B91] text-white shadow-sm'
                          : 'text-[#5C6F82] hover:bg-[#F2F7FC] hover:text-[#283746]'
                      }`}
                    >
                      {floor.name}
                    </button>
                  );
                })}
            </div>

            {/* Zone Indicator Pill */}
            {activeZone && (
              <div className="inline-flex items-center gap-2 rounded-full border border-[#DCE7F2] bg-[#FFF5E6] px-3.5 py-1.5 text-xs font-bold text-[#283746]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#56B985]" />
                <span>{activeZone.name}</span>
                <span className="text-[#687A8D]">
                  · {displaySeats.filter((s) => s.status === 'available').length}/{displaySeats.length} free
                </span>
              </div>
            )}
          </div>

          {/* Zone Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {floorZones.map((zone) => {
              const Icon = zoneIcon(zone.name);
              const active = zone.id === activeZone?.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onSelectZone(zone.id)}
                  className={`tactile-btn inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-heading text-xs font-bold transition-all ${
                    active
                      ? 'border-[#3B9666] bg-[#56B985] text-white shadow-sm'
                      : 'border-[#DCE7F2] bg-white text-[#4E6174] hover:border-[#A9D8F2] hover:bg-[#F3F9FE]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{zone.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Isometric 3D Simulation World Container */}
      <div
        className={`relative overflow-hidden rounded-3xl border-2 border-[#DCE7F2] bg-gradient-to-b from-[#E6F4FC] via-[#FFF6EA] to-[#EFE0C9] shadow-lg ${
          compactPreview ? 'h-[230px]' : 'min-h-[390px] sm:min-h-[440px]'
        }`}
      >
        {/* Left Floating Map Controls */}
        {showControls && (
          <div className="absolute top-4 left-4 z-30 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.35, Number((z + 0.12).toFixed(2))))}
              aria-label="Zoom In"
              title="Zoom In"
              className="tactile-btn flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE7F2] bg-white/95 text-[#356B91] shadow-md hover:bg-[#A9D8F2]/30"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.82, Number((z - 0.12).toFixed(2))))}
              aria-label="Zoom Out"
              title="Zoom Out"
              className="tactile-btn flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE7F2] bg-white/95 text-[#356B91] shadow-md hover:bg-[#A9D8F2]/30"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Reset View"
              title="Reset View"
              className="tactile-btn flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE7F2] bg-white/95 text-[#356B91] shadow-md hover:bg-[#A9D8F2]/30"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIs3D((v) => !v)}
              aria-label="Toggle 3D or 2D view"
              title="Toggle 3D / 2D"
              className={`tactile-btn flex h-9 w-9 items-center justify-center rounded-xl border font-heading text-xs font-black shadow-md transition-colors ${
                is3D
                  ? 'border-[#356B91] bg-[#356B91] text-white'
                  : 'border-[#DCE7F2] bg-white/95 text-[#356B91]'
              }`}
            >
              {is3D ? '3D' : '2D'}
            </button>
          </div>
        )}

        {/* Top-Right Fullscreen/Hint Tag */}
        {!compactPreview && (
          <div className="pointer-events-none absolute top-3.5 right-4 z-20 hidden items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-[11px] font-bold text-[#356B91] shadow-xs backdrop-blur-xs sm:inline-flex">
            <Maximize2 className="h-3 w-3" />
            <span>Click any seat marker to inspect &amp; book</span>
          </div>
        )}

        {/* Animated Floor / Zone World Stage */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${selectedFloorId}-${activeZone?.id}-${is3D ? '3d' : '2d'}`}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: zoom }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="relative flex h-full w-full items-center justify-center p-3 sm:p-5"
            style={{
              perspective: is3D ? '1050px' : 'none',
            }}
          >
            {/* Room Architecture Layer */}
            <div
              className="relative w-full max-w-[740px] rounded-3xl border-2 border-[#E3C9A6] shadow-[0_20px_45px_rgba(53,107,145,0.16)] transition-transform duration-300"
              style={{
                background: floorTint.floor,
                transform: is3D ? 'rotateX(12deg)' : 'rotateX(0deg)',
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Back Architectural Wall (Bookshelves + Zone Signage + Windows) */}
              <div
                className="relative flex items-center justify-between gap-3 rounded-t-[22px] border-b-4 border-[#DFC39F] px-4 py-3 sm:px-6"
                style={{ background: floorTint.wall }}
              >
                {/* Left Cozy Window + Bookshelf */}
                <div className="flex items-center gap-2.5">
                  <div className="hidden h-12 w-14 rounded-xl border-2 border-[#C8A67D] bg-gradient-to-b from-[#A9D8F2] to-[#E6F6FE] p-1 shadow-inner sm:block">
                    <div className="h-full w-full rounded-lg border border-white/70 bg-gradient-to-b from-transparent to-[#A9DDBD]/60" />
                  </div>
                  {/* Miniature Bookshelf */}
                  <div className="flex h-12 w-20 flex-col justify-between rounded-lg border-2 border-[#C89362] bg-[#E8BA8B] p-1 shadow-xs">
                    <div className="flex gap-0.5 rounded bg-[#FFF5E6] px-1 py-0.5">
                      <span className="h-3.5 w-2 rounded-xs bg-[#356B91]" />
                      <span className="h-3.5 w-2 rounded-xs bg-[#56B985]" />
                      <span className="h-3.5 w-2.5 rounded-xs bg-[#FFC9A8]" />
                      <span className="h-3.5 w-2 rounded-xs bg-[#D9CBF4]" />
                      <span className="h-3.5 w-2 rounded-xs bg-[#FFE69A]" />
                    </div>
                    <div className="flex gap-0.5 rounded bg-[#FFF5E6] px-1 py-0.5">
                      <span className="h-3.5 w-2.5 rounded-xs bg-[#E87979]" />
                      <span className="h-3.5 w-2 rounded-xs bg-[#A9D8F2]" />
                      <span className="h-3.5 w-2 rounded-xs bg-[#356B91]" />
                      <span className="h-3.5 w-2.5 rounded-xs bg-[#56B985]" />
                    </div>
                  </div>
                </div>

                {/* Central Warm Wooden Zone Signage */}
                <div className="flex items-center gap-2 rounded-xl border-2 border-[#C89362] bg-[#5C4433] px-3.5 py-1.5 text-center shadow-md">
                  <span className="h-2 w-2 rounded-full bg-[#FFE69A] shadow-[0_0_8px_#FFE69A]" />
                  <span className="font-heading text-[11px] font-extrabold tracking-wider text-[#FFF5E6] uppercase sm:text-xs">
                    {activeZone?.name || 'Silent Reading Zone'}
                  </span>
                </div>

                {/* Right Bookshelf & Reading Lamp */}
                <div className="flex items-center gap-2.5">
                  <div className="flex h-12 w-20 flex-col justify-between rounded-lg border-2 border-[#C89362] bg-[#E8BA8B] p-1 shadow-xs">
                    <div className="flex gap-0.5 rounded bg-[#FFF5E6] px-1 py-0.5">
                      <span className="h-3.5 w-2 rounded-xs bg-[#F0B95C]" />
                      <span className="h-3.5 w-2.5 rounded-xs bg-[#356B91]" />
                      <span className="h-3.5 w-2 rounded-xs bg-[#A9DDBD]" />
                      <span className="h-3.5 w-2 rounded-xs bg-[#FFC9A8]" />
                    </div>
                    <div className="flex gap-0.5 rounded bg-[#FFF5E6] px-1 py-0.5">
                      <span className="h-3.5 w-2 rounded-xs bg-[#D9CBF4]" />
                      <span className="h-3.5 w-2 rounded-xs bg-[#56B985]" />
                      <span className="h-3.5 w-2.5 rounded-xs bg-[#356B91]" />
                    </div>
                  </div>
                  {/* Corner Potted Plant */}
                  <div className="hidden h-10 w-10 items-center justify-center rounded-full bg-[#A9DDBD]/60 sm:flex">
                    <div className="h-6 w-6 rounded-full bg-[#56B985] shadow-inner ring-2 ring-[#A9DDBD]" />
                  </div>
                </div>
              </div>

              {/* Sunlit Floor & Interactive Study Desks */}
              <div className="relative px-3 py-4 sm:px-6 sm:py-5">
                {/* Left Reading Window Nook Strip */}
                <div className="pointer-events-none absolute top-2 bottom-2 left-1.5 hidden w-2 rounded-full bg-[#A9D8F2]/60 sm:block" />

                {/* 3 Rows of Study Desks with Plant-Lined Central Aisle */}
                <div className="space-y-4 sm:space-y-5">
                  {rows.map((rowSeats, rIdx) => {
                    const leftWing = rowSeats.slice(0, 4);
                    const rightWing = rowSeats.slice(4, 8);
                    return (
                      <div
                        key={rIdx}
                        className="grid grid-cols-11 items-center gap-1.5 sm:gap-2.5"
                      >
                        {/* Left Study Bay (4 desks) */}
                        <div
                          className={`col-span-5 grid grid-cols-4 gap-1.5 rounded-2xl border-b-4 border-[#C89362] bg-gradient-to-b from-[#F5CFA2] to-[#E6B580] px-2 py-2.5 shadow-md ${
                            isCollaborative ? 'rounded-full px-3' : ''
                          }`}
                        >
                          {leftWing.map((seat) => (
                            <SeatDeskNode
                              key={seat.id}
                              seat={seat}
                              isSelected={selectedSeatId === seat.id}
                              isHovered={hoveredSeatId === seat.id}
                              showNumber={showSeatNumbers}
                              compact={compactPreview}
                              onHover={setHoveredSeatId}
                              onClick={() => onSelectSeat(seat)}
                            />
                          ))}
                        </div>

                        {/* Central Plant Divider Aisle */}
                        <div className="col-span-1 flex flex-col items-center justify-center">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#D4B48E] bg-[#FFF5E6] shadow-xs sm:h-11 sm:w-11">
                            <div className="h-5 w-5 rounded-full bg-[#56B985] shadow-inner ring-2 ring-[#A9DDBD] sm:h-6 sm:w-6" />
                          </div>
                        </div>

                        {/* Right Study Bay (4 desks) */}
                        <div
                          className={`col-span-5 grid grid-cols-4 gap-1.5 rounded-2xl border-b-4 border-[#C89362] bg-gradient-to-b from-[#F5CFA2] to-[#E6B580] px-2 py-2.5 shadow-md ${
                            isCollaborative ? 'rounded-full px-3' : ''
                          }`}
                        >
                          {rightWing.map((seat) => (
                            <SeatDeskNode
                              key={seat.id}
                              seat={seat}
                              isSelected={selectedSeatId === seat.id}
                              isHovered={hoveredSeatId === seat.id}
                              showNumber={showSeatNumbers}
                              compact={compactPreview}
                              onHover={setHoveredSeatId}
                              onClick={() => onSelectSeat(seat)}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}

                  {displaySeats.length === 0 && (
                    <div className="rounded-2xl bg-white/80 py-10 text-center font-heading text-sm font-bold text-[#5C6F82]">
                      Looks like no seats are configured in this zone yet.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Legend + Show Seat Numbers Toggle */}
      {showControls && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5EEF6] bg-white px-4 py-2.5 shadow-xs">
          <div className="flex flex-wrap items-center gap-4">
            {(['available', 'occupied', 'reserved', 'unavailable'] as const).map((st) => {
              const info = STATUS_STYLE[st];
              return (
                <div key={st} className="flex items-center gap-1.5 text-xs">
                  <span
                    className="inline-block h-3.5 w-3.5 rounded-md border"
                    style={{ backgroundColor: info.pillBg, borderColor: info.pillBorder }}
                  />
                  <span className="font-heading font-extrabold text-[#283746]">{info.label}</span>
                  <span className="hidden text-[11px] text-[#687A8D] md:inline">
                    — {info.desc}
                  </span>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowSeatNumbers((v) => !v)}
            className="tactile-btn inline-flex items-center gap-2 rounded-full border border-[#DCE7F2] bg-[#F4F9FD] px-3 py-1 text-xs font-bold text-[#283746] hover:bg-[#E7F3FC]"
            role="switch"
            aria-checked={showSeatNumbers}
          >
            {showSeatNumbers ? (
              <Eye className="h-3.5 w-3.5 text-[#56B985]" />
            ) : (
              <EyeOff className="h-3.5 w-3.5 text-[#687A8D]" />
            )}
            <span>Show Seat Numbers</span>
            <span
              className={`inline-flex h-4 w-7 items-center rounded-full p-0.5 transition-colors ${
                showSeatNumbers ? 'justify-end bg-[#56B985]' : 'justify-start bg-[#CBD5E1]'
              }`}
            >
              <span className="h-3 w-3 rounded-full bg-white shadow-xs" />
            </span>
          </button>
        </div>
      )}
    </div>
  );
};

// ── Individual Interactive Seat Node on Desk ────────────────────────────────
const SeatDeskNode: React.FC<{
  seat: Seat;
  isSelected: boolean;
  isHovered: boolean;
  showNumber: boolean;
  compact: boolean;
  onHover: (id: string | null) => void;
  onClick: () => void;
}> = ({ seat, isSelected, isHovered, showNumber, compact, onHover, onClick }) => {
  const st = STATUS_STYLE[seat.status];

  return (
    <div className="relative flex flex-col items-center">
      {/* Hover Tooltip */}
      <AnimatePresence>
        {isHovered && !compact && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 2 }}
            className="pointer-events-none absolute bottom-full z-40 mb-1.5 rounded-xl border border-[#DCE7F2] bg-[#283746] px-2.5 py-1 text-center text-[10px] font-bold text-white shadow-xl whitespace-nowrap"
          >
            <div>
              {seat.seatNumber} · <span className="capitalize">{seat.status}</span>
            </div>
            <div className="text-[9px] font-normal text-[#A9D8F2]">
              {seat.facilities.power ? 'Power' : 'Standard'}
              {seat.facilities.window ? ' · Window' : ''}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Miniature Desk Item (Lamp / Laptop / Student Sitting if Occupied) */}
      <div className="mb-1 flex h-3.5 items-center justify-center gap-1">
        {seat.status === 'occupied' ? (
          <span
            className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border border-white bg-[#FFC9A8] shadow-xs"
            title="Student studying"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#356B91]" />
          </span>
        ) : (
          <span className="h-2 w-4 rounded-xs bg-white/80 shadow-xs" />
        )}
      </div>

      {/* Clickable Interactive Seat Pill Marker */}
      <motion.button
        type="button"
        onClick={onClick}
        onMouseEnter={() => onHover(seat.id)}
        onMouseLeave={() => onHover(null)}
        whileHover={{ scale: 1.1, y: -2 }}
        whileTap={{ scale: 0.95 }}
        aria-label={`Seat ${seat.seatNumber}, ${seat.status}`}
        aria-pressed={isSelected}
        className={`relative flex items-center justify-center rounded-lg border-2 font-heading font-extrabold text-white shadow-sm transition-shadow focus:outline-none ${
          compact ? 'h-5 min-w-[26px] px-1 text-[8px]' : 'h-7 min-w-[36px] px-1.5 text-[11px] sm:min-w-[44px]'
        } ${
          isSelected
            ? 'ring-3 ring-[#356B91] ring-offset-2 ring-offset-[#F5CFA2] shadow-[0_0_14px_rgba(53,107,145,0.65)]'
            : ''
        }`}
        style={{
          backgroundColor: st.pillBg,
          borderColor: isSelected ? '#FFFFFF' : st.pillBorder,
        }}
      >
        {showNumber ? seat.seatNumber : <span className="h-2 w-2 rounded-full bg-white/90" />}
      </motion.button>
    </div>
  );
};
