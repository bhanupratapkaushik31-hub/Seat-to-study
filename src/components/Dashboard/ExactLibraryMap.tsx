import React, { useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Headphones,
  Armchair,
  ChevronDown,
} from 'lucide-react';
import { useSeatFinder } from '../../context/SeatFinderContext';
import type { Seat } from '../../types/seatFinder';

interface ExactLibraryMapProps {
  onSeatSelect?: (seat: Seat) => void;
}

export const ExactLibraryMap: React.FC<ExactLibraryMapProps> = ({ onSeatSelect }) => {
  const {
    seats,
    selectedSeatId,
    selectSeat,
    floors,
    selectedFloorId,
    selectFloor,
    zones,
    selectedZoneId,
    selectZone,
  } = useSeatFinder();

  const [zoomLevel, setZoomLevel] = useState(1);
  const [is3DMode, setIs3DMode] = useState(true);
  const [showSeatNumbers, setShowSeatNumbers] = useState(true);
  const [zoneDropdownOpen, setZoneDropdownOpen] = useState(false);

  // Exact normalized layout coordinates for the 24 seats in 3 rows on the 3D map:
  // Row A: top ~29.5%
  // Row B: top ~53.5%
  // Row C: top ~76.5%
  // Columns Left (0-3): left 22%, 29%, 36%, 43%
  // Columns Right (4-7): left 58%, 65%, 72%, 79%
  const seatCoordinates: Record<string, { left: number; top: number }> = {
    A01: { left: 22.0, top: 29.5 },
    A02: { left: 29.0, top: 29.5 },
    A03: { left: 36.0, top: 29.5 },
    A04: { left: 43.0, top: 29.5 },
    A05: { left: 58.0, top: 29.5 },
    A06: { left: 65.0, top: 29.5 },
    A07: { left: 72.0, top: 29.5 },
    A08: { left: 79.0, top: 29.5 },

    B01: { left: 22.0, top: 53.5 },
    B02: { left: 29.0, top: 53.5 },
    B03: { left: 36.0, top: 53.5 },
    B04: { left: 43.0, top: 53.5 },
    B05: { left: 58.0, top: 53.5 },
    B06: { left: 65.0, top: 53.5 },
    B07: { left: 72.0, top: 53.5 },
    B08: { left: 79.0, top: 53.5 },

    C01: { left: 22.0, top: 76.5 },
    C02: { left: 29.0, top: 76.5 },
    C03: { left: 36.0, top: 76.5 },
    C04: { left: 43.0, top: 76.5 },
    C05: { left: 58.0, top: 76.5 },
    C06: { left: 65.0, top: 76.5 },
    C07: { left: 72.0, top: 76.5 },
    C08: { left: 79.0, top: 76.5 },
  };

  // Status Color map
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-[#10B981] hover:bg-[#059669] text-white shadow-[0_0_12px_rgba(16,185,129,0.4)] border-[#34D399]';
      case 'occupied':
        return 'bg-[#EF4444] hover:bg-[#DC2626] text-white shadow-[0_0_10px_rgba(239,68,68,0.35)] border-[#F87171]';
      case 'reserved':
        return 'bg-[#F59E0B] hover:bg-[#D97706] text-white shadow-[0_0_10px_rgba(245,158,11,0.35)] border-[#FBBF24]';
      default:
        return 'bg-[#6B7280] text-slate-300 border-[#9CA3AF]';
    }
  };

  const handleSeatClick = (seat: Seat) => {
    selectSeat(seat.id);
    onSeatSelect?.(seat);
  };

  const currentFloorId = selectedFloorId || 'fl-g';
  const groundFloorSeats = seats.filter((s) => s.zoneId === 'z-ga' || s.seatNumber.startsWith('A') || s.seatNumber.startsWith('B') || s.seatNumber.startsWith('C'));

  return (
    <div className="flex flex-col select-none">
      {/* Top Controls: Floor Tabs & Zone Dropdown */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        {/* Floor Switcher */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#09142A] border border-[#16274B]">
          {floors.map((floor) => {
            const isActive = floor.id === currentFloorId;
            return (
              <button
                key={floor.id}
                type="button"
                onClick={() => selectFloor(floor.id)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
                  isActive
                    ? 'bg-[#7DD3FC] text-[#081730] shadow-[0_0_14px_rgba(125,211,252,0.45)]'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                {floor.name}
              </button>
            );
          })}
        </div>

        {/* Zone Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setZoneDropdownOpen(!zoneDropdownOpen)}
            className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl border border-[#16274B] bg-[#09142A] hover:bg-[#0E1E3D] text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <Headphones className="w-3.5 h-3.5 text-blue-400" />
            <span>
              {zones.find((z) => z.id === selectedZoneId)?.name || 'Silent Reading Zone'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {zoneDropdownOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#1F3660] bg-[#0B162E] p-1.5 text-white shadow-2xl z-50 animate-in fade-in-50 zoom-in-95">
              {zones.slice(0, 4).map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => {
                    selectZone(z.id);
                    setZoneDropdownOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white transition-colors flex items-center justify-between"
                >
                  <span>{z.name}</span>
                  <span className="text-[10px] text-blue-400 font-semibold uppercase">
                    Zone {z.code}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Central Interactive 3D Map Container */}
      <div className="relative rounded-2xl border border-[#1A2E54] bg-[#081226] overflow-hidden shadow-2xl aspect-[570/298] min-h-[360px] flex items-center justify-center">
        {/* Zoom & View Controls Overlay */}
        <div className="absolute top-4 left-4 z-20 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.min(1.5, z + 0.15))}
            className="w-8 h-8 rounded-lg bg-[#0C1A38]/90 hover:bg-[#152B5C] border border-[#233F72] text-white flex items-center justify-center shadow-lg transition-colors focus:outline-none"
            title="Zoom In"
            aria-label="Zoom in on floor map"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.max(0.85, z - 0.15))}
            className="w-8 h-8 rounded-lg bg-[#0C1A38]/90 hover:bg-[#152B5C] border border-[#233F72] text-white flex items-center justify-center shadow-lg transition-colors focus:outline-none"
            title="Zoom Out"
            aria-label="Zoom out on floor map"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomLevel(1)}
            className="w-8 h-8 rounded-lg bg-[#0C1A38]/90 hover:bg-[#152B5C] border border-[#233F72] text-white flex items-center justify-center shadow-lg transition-colors focus:outline-none"
            title="Reset View"
            aria-label="Reset floor map zoom"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIs3DMode(!is3DMode)}
            className={`w-8 h-8 rounded-lg border font-bold text-[11px] flex items-center justify-center shadow-lg transition-all focus:outline-none ${
              is3DMode
                ? 'bg-blue-600 text-white border-blue-400 shadow-[0_0_10px_rgba(37,99,235,0.5)]'
                : 'bg-[#0C1A38]/90 text-slate-300 border-[#233F72] hover:bg-[#152B5C]'
            }`}
            title="Toggle 3D View"
          >
            3D
          </button>
        </div>

        {/* 3D Floor Illustration & Clickable Interactive Seat Grid */}
        <div
          className="relative w-full h-full transition-transform duration-300 ease-out origin-center"
          style={{ transform: `scale(${zoomLevel})` }}
        >
          {/* Architectural 3D Library Floor Background */}
          <img
            src="/assets/library-3d-map.jpg"
            alt="Library 3D Floor Plan - Silent Reading Zone"
            className="w-full h-full object-cover pointer-events-none select-none filter contrast-[1.03]"
          />

          {/* Interactive Seat Markers Overlaid Directly on the Tables */}
          {Object.entries(seatCoordinates).map(([num, pos]) => {
            const seat = groundFloorSeats.find((s) => s.seatNumber === num) || {
              id: `seat-${num}`,
              zoneId: 'z-ga',
              seatNumber: num,
              status: num === 'A02' || num === 'A06' || num === 'B03' || num === 'B08' || num === 'C04' ? 'occupied' : num === 'A05' || num === 'B06' || num === 'C08' ? 'reserved' : 'available',
              row: 0,
              col: 0,
              facilities: { power: true, window: true, quiet: true, groupTable: false },
              deskType: 'individual' as const,
              lastUpdatedAt: new Date().toISOString(),
              lastUpdatedBy: 'admin' as const,
            };

            const isSelected = selectedSeatId === seat.id || selectedSeatId === `seat-${num}` || (selectedSeatId === null && num === 'A03');
            const colorClasses = getStatusColor(seat.status);

            return (
              <button
                key={num}
                type="button"
                onClick={() => handleSeatClick(seat)}
                style={{
                  position: 'absolute',
                  left: `${pos.left}%`,
                  top: `${pos.top}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`group z-10 transition-all duration-200 focus:outline-none ${
                  isSelected
                    ? 'ring-2 ring-sky-300 ring-offset-2 ring-offset-slate-950 scale-110 shadow-[0_0_18px_rgba(56,189,248,0.85)] z-30'
                    : 'hover:scale-108 hover:z-20'
                }`}
                title={`Seat ${num} (${seat.status})`}
                aria-label={`Seat ${num} - ${seat.status}`}
              >
                {/* Pill Shape Matching Reference Image */}
                <div
                  className={`border font-extrabold flex items-center justify-center transition-all ${colorClasses} ${
                    showSeatNumbers
                      ? 'px-2 py-0.5 min-w-[32px] sm:min-w-[38px] h-5 sm:h-6 rounded-md text-[10px] sm:text-[11px] tracking-tight'
                      : 'w-4 h-4 rounded-full p-0 text-[0px]'
                  }`}
                >
                  {showSeatNumbers && num}
                </div>

                {/* Subtle Hover Tooltip */}
                <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900/95 text-white text-[10px] font-semibold px-2 py-1 rounded-md border border-white/20 whitespace-nowrap shadow-xl z-40">
                  Seat {num} · <span className="capitalize">{seat.status}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Map Legend & Show Seat Numbers Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4 mt-3 px-1 py-1 text-xs">
        {/* Legend */}
        <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-[#10B981] flex items-center justify-center text-white text-[10px]">
              <Armchair className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-bold text-white text-[11px]">Available</span>
              <span className="text-slate-400 text-[10px] hidden sm:inline ml-1.5">— Book instantly</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-[#EF4444] flex items-center justify-center text-white text-[10px]">
              <Armchair className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-bold text-white text-[11px]">Occupied</span>
              <span className="text-slate-400 text-[10px] hidden sm:inline ml-1.5">— Currently in use</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-[#F59E0B] flex items-center justify-center text-white text-[10px]">
              <Armchair className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-bold text-white text-[11px]">Reserved</span>
              <span className="text-slate-400 text-[10px] hidden sm:inline ml-1.5">— Booked for later</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-[#6B7280] flex items-center justify-center text-white text-[10px]">
              <Armchair className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="font-bold text-white text-[11px]">Unavailable</span>
              <span className="text-slate-400 text-[10px] hidden sm:inline ml-1.5">— Maintenance / Closed</span>
            </div>
          </div>
        </div>

        {/* Show Seat Numbers Toggle */}
        <div className="flex items-center gap-2.5 ml-auto">
          <span className="text-[11px] font-semibold text-slate-300">Show Seat Numbers</span>
          <button
            type="button"
            onClick={() => setShowSeatNumbers(!showSeatNumbers)}
            className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none flex items-center ${
              showSeatNumbers ? 'bg-emerald-500 justify-end' : 'bg-slate-700 justify-start'
            }`}
            role="switch"
            aria-checked={showSeatNumbers}
            aria-label="Toggle seat numbers visibility"
          >
            <div className="w-4 h-4 rounded-full bg-white shadow-md transform transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};
