import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Calendar, Clock, MapPin, X, ArrowRight } from 'lucide-react';
import type { Booking } from '../../types/seatFinder';

interface BookingSuccessModalProps {
  booking: Booking | null;
  onClose: () => void;
}

export const BookingSuccessModal: React.FC<BookingSuccessModalProps> = ({
  booking,
  onClose,
}) => {
  const navigate = useNavigate();

  if (!booking) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in-50"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-md rounded-3xl border border-[#1E3660] bg-[#09152B] p-6 text-white shadow-2xl animate-in zoom-in-95">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Close booking modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Success Icon */}
        <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.35)] mb-4">
          <Check className="w-7 h-7 stroke-[2.5]" />
        </div>

        <div className="text-center mb-5">
          <h2 className="font-heading font-extrabold text-xl text-white">
            Seat Reserved Successfully!
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Your study session is confirmed.
          </p>
        </div>

        {/* Booking Reference Pill */}
        <div className="p-3 rounded-2xl border border-blue-500/30 bg-blue-500/10 text-center mb-4">
          <p className="text-[10px] uppercase font-bold tracking-wider text-blue-300">
            Booking Reference
          </p>
          <p className="font-heading font-extrabold text-lg text-white tracking-widest mt-0.5">
            {booking.bookingRef}
          </p>
        </div>

        {/* Details Card */}
        <div className="p-3.5 rounded-2xl border border-white/10 bg-white/[0.03] space-y-2.5 text-xs text-slate-300 mb-5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-blue-400" />
              <span>Reserved Seat</span>
            </span>
            <span className="font-bold text-white">Seat {booking.seatId.replace('seat-', '')}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-slate-400">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              <span>Duration</span>
            </span>
            <span className="font-bold text-white">{booking.sessionDurationMins} Minutes</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-slate-400">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              <span>Reserved For</span>
            </span>
            <span className="font-bold text-white">Today ({new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})</span>
          </div>
        </div>

        {/* Academic Prototype Notice */}
        <div className="p-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-[11px] text-amber-200/90 text-center mb-5 leading-relaxed">
          Demonstration Prototype — Seat availability and bookings use illustrative data unless verified through an approved library system.
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate('/student/my-bookings');
            }}
            className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all"
          >
            <span>View in My Bookings</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-4 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-white font-bold text-xs transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
