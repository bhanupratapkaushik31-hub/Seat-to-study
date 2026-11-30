import React, { useState } from 'react';
import { ExactSidebar } from '../../components/Dashboard/ExactSidebar';
import { ExactHeader } from '../../components/Dashboard/ExactHeader';
import { ExactStatsRow } from '../../components/Dashboard/ExactStatsRow';
import { ExactLibraryMap } from '../../components/Dashboard/ExactLibraryMap';
import { ExactSeatDetailsPanel } from '../../components/Dashboard/ExactSeatDetailsPanel';
import { ExactQuickActions } from '../../components/Dashboard/ExactQuickActions';
import { BookingSuccessModal } from '../../components/Dashboard/BookingSuccessModal';
import type { Booking } from '../../types/seatFinder';

export const SmartSeatFinderDashboard: React.FC = () => {
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [recommendationToast, setRecommendationToast] = useState(false);

  const handleBookingSuccess = (bk: Booking) => {
    setConfirmedBooking(bk);
  };

  const handleFindMeASeat = () => {
    setRecommendationToast(true);
    setTimeout(() => setRecommendationToast(false), 3000);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#070D1E] text-slate-100 font-sans">
      {/* 1. LEFT SIDEBAR (~325px on desktop) */}
      <div className="hidden lg:block w-[320px] shrink-0 h-full">
        <ExactSidebar />
      </div>

      {/* 2. MAIN DASHBOARD CONTENT AREA */}
      <div className="flex-1 h-full overflow-y-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col justify-between">
        <div className="max-w-[1400px] w-full mx-auto">
          {/* Top Header */}
          <ExactHeader />

          {/* Availability Statistics Row */}
          <ExactStatsRow />

          {/* Central Section: Library Map (~60%) + Seat Details Panel (~365px) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
            {/* Central 3D Interactive Floor Map */}
            <div className="xl:col-span-8 flex flex-col justify-between">
              <ExactLibraryMap />
            </div>

            {/* Right Seat Details Panel */}
            <div className="xl:col-span-4 flex flex-col">
              <ExactSeatDetailsPanel onBookingSuccess={handleBookingSuccess} />
            </div>
          </div>

          {/* Bottom Quick Actions */}
          <ExactQuickActions onFindMeASeat={handleFindMeASeat} />

          {/* Academic Prototype Notice */}
          <div className="mt-5 pb-2 text-center text-[11px] text-slate-300">
            Demonstration Prototype — Seat availability and bookings use illustrative data unless verified through an approved library system.
          </div>
        </div>
      </div>

      {/* Recommendation Toast */}
      {recommendationToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1D4ED8] text-white px-4 py-2.5 rounded-2xl shadow-2xl border border-blue-400/40 flex items-center gap-2 text-xs font-bold animate-in fade-in-50 slide-in-from-bottom-5">
          <span>⚡</span>
          <span>Matched you to a quiet window seat with power outlet!</span>
        </div>
      )}

      {/* Booking Confirmation Modal */}
      <BookingSuccessModal
        booking={confirmedBooking}
        onClose={() => setConfirmedBooking(null)}
      />
    </div>
  );
};
