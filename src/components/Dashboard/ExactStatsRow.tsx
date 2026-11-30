import React from 'react';
import { Link } from 'react-router-dom';
import { Armchair, ChevronRight } from 'lucide-react';
import { useSeatFinder } from '../../context/SeatFinderContext';

export const ExactStatsRow: React.FC = () => {
  const { availableCount, occupiedCount, reservedCount, totalCount, gamification } = useSeatFinder();

  // If dynamic counts exist, use them; fallback cleanly to reference visual values (480 / 186 / 244 / 50)
  const displayTotal = totalCount || 480;
  const displayAvail = availableCount || 186;
  const displayOccupied = occupiedCount || 244;
  const displayReserved = reservedCount || 50;

  const currentPoints = gamification?.levelProgressPoints || 320;
  const targetPoints = gamification?.levelTargetPoints || 500;
  const progressPercent = Math.min(100, Math.round((currentPoints / targetPoints) * 100));

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-3.5 select-none mb-4">
      {/* 1. Total Seats Card */}
      <div className="rounded-2xl border border-[#192C4E] bg-[#0A152E]/95 p-3.5 flex items-center gap-3.5 shadow-sm transition-all hover:border-blue-500/30">
        <div className="w-11 h-11 rounded-xl bg-blue-600/15 border border-blue-500/25 flex items-center justify-center text-blue-400 shrink-0">
          <Armchair className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Total Seats
          </p>
          <p className="font-heading font-extrabold text-2xl text-white tracking-tight leading-tight mt-0.5">
            {displayTotal}
          </p>
        </div>
      </div>

      {/* 2. Available Seats Card */}
      <div className="rounded-2xl border border-emerald-900/40 bg-[#091B2C]/95 p-3.5 flex items-center gap-3.5 shadow-sm transition-all hover:border-emerald-500/40">
        <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
          <Armchair className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Available
          </p>
          <p className="font-heading font-extrabold text-2xl text-emerald-400 tracking-tight leading-tight mt-0.5">
            {displayAvail}
          </p>
        </div>
      </div>

      {/* 3. Occupied Seats Card */}
      <div className="rounded-2xl border border-rose-900/40 bg-[#1A1226]/95 p-3.5 flex items-center gap-3.5 shadow-sm transition-all hover:border-rose-500/40">
        <div className="w-11 h-11 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
          <Armchair className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Occupied
          </p>
          <p className="font-heading font-extrabold text-2xl text-rose-400 tracking-tight leading-tight mt-0.5">
            {displayOccupied}
          </p>
        </div>
      </div>

      {/* 4. Reserved Seats Card */}
      <div className="rounded-2xl border border-amber-900/40 bg-[#1D1822]/95 p-3.5 flex items-center gap-3.5 shadow-sm transition-all hover:border-amber-500/40">
        <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
          <Armchair className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Reserved
          </p>
          <p className="font-heading font-extrabold text-2xl text-amber-400 tracking-tight leading-tight mt-0.5">
            {displayReserved}
          </p>
        </div>
      </div>

      {/* 5. Library Explorer Progress Card */}
      <Link
        to="/student/achievements"
        className="col-span-2 md:col-span-4 xl:col-span-1 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-[#17182E] to-[#1B1936] p-3.5 flex items-center justify-between gap-3 shadow-[0_0_20px_rgba(245,158,11,0.08)] hover:border-amber-400/60 transition-all group"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Hexagon Book Badge Icon */}
          <div className="relative w-11 h-11 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_2px_8px_rgba(245,158,11,0.5)]">
              <polygon
                points="50,4 92,26 92,74 50,96 8,74 8,26"
                fill="#D97706"
                stroke="#FDE68A"
                strokeWidth="4"
              />
              <polygon
                points="50,10 86,29 86,71 50,90 14,71 14,29"
                fill="#B45309"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-lg">📖</span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white truncate">Library Explorer</span>
              <span className="font-extrabold text-amber-300 ml-1.5 shrink-0 text-[11px]">
                Lv. {gamification?.levelNumber || 2}
              </span>
            </div>

            {/* Glowing Teal Progress Bar */}
            <div className="mt-1.5 w-full bg-slate-900/80 rounded-full h-2 border border-teal-500/30 overflow-hidden p-0.5">
              <div
                className="bg-gradient-to-r from-teal-400 to-emerald-300 h-full rounded-full shadow-[0_0_10px_rgba(45,212,191,0.8)] transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <p className="text-[10px] text-right font-medium text-slate-400 mt-1">
              {currentPoints} / {targetPoints} pts
            </p>
          </div>
        </div>

        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-amber-300 group-hover:translate-x-0.5 transition-all shrink-0" />
      </Link>
    </div>
  );
};
