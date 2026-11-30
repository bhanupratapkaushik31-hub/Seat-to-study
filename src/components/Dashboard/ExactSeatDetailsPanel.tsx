import React, { useState } from 'react';
import {
  Clock,
  Calendar,
  Zap,
  Wifi,
  Sun,
  VolumeX,
  Compass,
  Layers,
  AlertCircle,
} from 'lucide-react';
import { useSeatFinder } from '../../context/SeatFinderContext';
import type { Booking } from '../../types/seatFinder';

interface ExactSeatDetailsPanelProps {
  onBookingSuccess?: (booking: Booking) => void;
}

export const ExactSeatDetailsPanel: React.FC<ExactSeatDetailsPanelProps> = ({
  onBookingSuccess,
}) => {
  const {
    selectedSeatId,
    getSeat,
    createBooking,
    floors,
    zones,
  } = useSeatFinder();

  // If no seat is selected, default to Seat A03 as shown in the reference image
  const defaultSeatId = 'seat-A03';
  const activeSeat = (selectedSeatId ? getSeat(selectedSeatId) : null) || getSeat(defaultSeatId) || {
    id: 'seat-A03',
    zoneId: 'z-ga',
    seatNumber: 'A03',
    row: 0,
    col: 2,
    status: 'available' as const,
    facilities: { power: true, window: true, quiet: true, groupTable: false },
    deskType: 'individual' as const,
    lastUpdatedAt: new Date().toISOString(),
    lastUpdatedBy: 'admin' as const,
  };

  const [durationMins, setDurationMins] = useState<number>(60);
  const [startTime, setStartTime] = useState<string>('02:30 PM');
  const [endTime, setEndTime] = useState<string>('03:30 PM');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const durationOptions = [
    { label: '30 min', mins: 30, end: '03:00 PM' },
    { label: '1 hour', mins: 60, end: '03:30 PM' },
    { label: '2 hours', mins: 120, end: '04:30 PM' },
    { label: '3 hours', mins: 180, end: '05:30 PM' },
  ];

  const handleDurationSelect = (mins: number, endStr: string) => {
    setDurationMins(mins);
    setEndTime(endStr);
    setErrorMessage(null);
  };

  const handleBookSeat = () => {
    setErrorMessage(null);

    if (activeSeat.status !== 'available') {
      setErrorMessage(`Seat ${activeSeat.seatNumber} is currently ${activeSeat.status}. Please select an available seat.`);
      return;
    }

    const result = createBooking(activeSeat.id, durationMins);
    if (result.success && result.booking) {
      onBookingSuccess?.(result.booking);
    } else {
      setErrorMessage(result.error || 'Unable to book seat. Please verify availability.');
    }
  };

  const zone = zones.find((z) => z.id === activeSeat.zoneId) || zones[0];
  const floor = floors.find((f) => f.id === zone?.floorId) || floors[0];

  const isAvailable = activeSeat.status === 'available';

  return (
    <aside
      className="flex flex-col justify-between h-full rounded-2xl border border-[#192C50] bg-[#0A152E]/95 p-4 text-white shadow-xl select-none"
      style={{ width: '100%', maxWidth: '380px' }}
    >
      <div>
        {/* Header: Seat Number & Status Badge */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
          <h2 className="font-heading font-extrabold text-xl text-white tracking-tight">
            Seat {activeSeat.seatNumber}
          </h2>

          <div
            className={`px-3 py-1 rounded-full text-xs font-bold capitalize tracking-wide flex items-center gap-1.5 ${
              isAvailable
                ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                : activeSeat.status === 'occupied'
                ? 'bg-rose-500/15 border border-rose-500/40 text-rose-400'
                : 'bg-amber-500/15 border border-amber-500/40 text-amber-400'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isAvailable ? 'bg-emerald-400 animate-pulse' : activeSeat.status === 'occupied' ? 'bg-rose-400' : 'bg-amber-400'
              }`}
            />
            <span>{activeSeat.status}</span>
          </div>
        </div>

        {/* Realistic Desk Photograph */}
        <div className="relative w-full h-36 rounded-xl overflow-hidden border border-white/10 bg-slate-900 shadow-inner mb-3.5">
          <img
            src="/assets/seat-desk-photo.jpg"
            alt={`Seat ${activeSeat.seatNumber} window study workstation`}
            className="w-full h-full object-cover filter contrast-[1.02]"
            onError={(e) => {
              // Fallback styling if local image fails
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A152E]/80 via-transparent to-transparent" />
          <div className="absolute bottom-2 left-2 text-[10px] font-semibold text-slate-300 bg-black/60 px-2 py-0.5 rounded backdrop-blur-xs">
            Window Study Workstation
          </div>
        </div>

        {/* Facilities & Amenities List */}
        <div className="grid grid-cols-2 gap-y-2 gap-x-3 text-xs text-slate-300 mb-4 px-1">
          <div className="flex items-center gap-2">
            <Compass className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span className="truncate">{floor?.name || 'Ground Floor'}</span>
          </div>

          <div className="flex items-center gap-2">
            <Layers className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span className="truncate">{zone?.name || 'Silent Reading Zone'}</span>
          </div>

          <div className="flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Power Outlet</span>
          </div>

          <div className="flex items-center gap-2">
            <Wifi className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>Wi-Fi (1 Gbps)</span>
          </div>

          <div className="flex items-center gap-2">
            <Sun className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
            <span>Good Lighting</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm shrink-0">🪟</span>
            <span>Window Seat</span>
          </div>

          <div className="flex items-center gap-2 col-span-2">
            <VolumeX className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Quiet Environment</span>
          </div>
        </div>
      </div>

      {/* Book Your Seat Section */}
      <div className="pt-3 border-t border-white/10">
        <div className="flex items-center gap-2 mb-2.5">
          <Clock className="w-4 h-4 text-emerald-400" />
          <h3 className="font-heading font-bold text-sm text-white">Book Your Seat</h3>
        </div>

        {/* Duration Pills */}
        <div className="grid grid-cols-4 gap-1.5 mb-3">
          {durationOptions.map((opt) => {
            const isSelected = durationMins === opt.mins;
            return (
              <button
                key={opt.mins}
                type="button"
                onClick={() => handleDurationSelect(opt.mins, opt.end)}
                className={`py-1.5 px-1 rounded-xl text-xs font-bold transition-all text-center border ${
                  isSelected
                    ? 'bg-teal-900/60 border-teal-400 text-teal-300 shadow-[0_0_12px_rgba(45,212,191,0.3)]'
                    : 'bg-[#09152B] border-[#1D3256] text-slate-300 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Start & End Time Input Pickers */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="p-2 rounded-xl bg-[#081224] border border-[#192C50]">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block mb-0.5">
              Start Time
            </label>
            <input
              type="text"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full bg-transparent text-white font-bold text-xs focus:outline-none"
            />
          </div>

          <div className="p-2 rounded-xl bg-[#081224] border border-[#192C50] flex items-center justify-between">
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block mb-0.5">
                End Time
              </label>
              <input
                type="text"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full bg-transparent text-white font-bold text-xs focus:outline-none"
              />
            </div>
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </div>
        </div>

        {/* Error Notification if any */}
        {errorMessage && (
          <div className="mb-2 p-2 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-300 text-[11px] flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Prominent Green Book Button */}
        <button
          type="button"
          onClick={handleBookSeat}
          disabled={!isAvailable}
          className={`w-full py-2.5 px-4 rounded-xl font-heading font-extrabold text-sm tracking-wide flex items-center justify-center gap-2 transition-all duration-200 shadow-lg ${
            isAvailable
              ? 'bg-[#10B981] hover:bg-[#059669] text-white shadow-[0_0_18px_rgba(16,185,129,0.5)] hover:scale-[1.02] cursor-pointer'
              : 'bg-slate-700/60 text-slate-400 cursor-not-allowed border border-slate-600/40'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>{isAvailable ? 'Book This Seat' : `Seat is ${activeSeat.status}`}</span>
        </button>

        <p className="text-[10px] text-center text-slate-400 mt-2">
          {isAvailable
            ? 'Instant prototype reservation · Confirm on arrival'
            : 'Select any green seat on the map to reserve'}
        </p>
      </div>
    </aside>
  );
};
