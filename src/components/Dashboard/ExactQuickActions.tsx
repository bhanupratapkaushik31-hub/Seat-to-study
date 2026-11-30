import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Calendar, Map, Trophy } from 'lucide-react';
import { useSeatFinder } from '../../context/SeatFinderContext';

interface ExactQuickActionsProps {
  onFindMeASeat?: () => void;
}

export const ExactQuickActions: React.FC<ExactQuickActionsProps> = ({ onFindMeASeat }) => {
  const navigate = useNavigate();
  const { findBestSeat, selectSeat, selectFloor, selectZone } = useSeatFinder();

  const handleAutoRecommend = () => {
    const best = findBestSeat({ quiet: true });
    if (best) {
      selectFloor('fl-g');
      selectZone('z-ga');
      selectSeat(best.id);
      onFindMeASeat?.();
    } else {
      // Fallback to Seat A01 or A03
      selectSeat('seat-A03');
      onFindMeASeat?.();
    }
  };

  return (
    <div className="select-none mt-4">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
        Quick Actions
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* 1. Find Me a Seat (Auto-Recommendation) with Purple Gradient */}
        <button
          type="button"
          onClick={handleAutoRecommend}
          className="group p-3.5 rounded-2xl bg-gradient-to-r from-[#9333EA] via-[#7C3AED] to-[#4F46E5] text-white shadow-[0_0_20px_rgba(124,58,237,0.45)] border border-purple-400/30 flex items-center gap-3.5 hover:scale-[1.02] transition-all cursor-pointer text-left"
        >
          <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white shrink-0 shadow-inner group-hover:scale-110 transition-transform">
            <Zap className="w-5 h-5 fill-white text-white" />
          </div>
          <div className="min-w-0">
            <p className="font-heading font-extrabold text-sm text-white truncate">
              Find Me a Seat
            </p>
            <p className="text-[11px] font-medium text-purple-200 mt-0.5 truncate">
              (Auto-Recommendation)
            </p>
          </div>
        </button>

        {/* 2. My Bookings (Manage / Cancel) */}
        <button
          type="button"
          onClick={() => navigate('/student/my-bookings')}
          className="group p-3.5 rounded-2xl bg-[#09152B] hover:bg-[#0E1E3D] text-white border border-[#192D52] flex items-center gap-3.5 hover:border-blue-500/40 transition-all cursor-pointer text-left shadow-sm"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0 group-hover:scale-110 transition-transform">
            <Calendar className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-heading font-extrabold text-sm text-white truncate">
              My Bookings
            </p>
            <p className="text-[11px] font-medium text-slate-400 mt-0.5 truncate">
              (Manage / Cancel)
            </p>
          </div>
        </button>

        {/* 3. Library Map (Full Layout) */}
        <button
          type="button"
          onClick={() => navigate('/student/directory')}
          className="group p-3.5 rounded-2xl bg-[#09152B] hover:bg-[#0E1E3D] text-white border border-[#192D52] flex items-center gap-3.5 hover:border-sky-500/40 transition-all cursor-pointer text-left shadow-sm"
        >
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shrink-0 group-hover:scale-110 transition-transform">
            <Map className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-heading font-extrabold text-sm text-white truncate">
              Library Map
            </p>
            <p className="text-[11px] font-medium text-slate-400 mt-0.5 truncate">
              (Full Layout)
            </p>
          </div>
        </button>

        {/* 4. My Achievements (Earn Focus Points) */}
        <button
          type="button"
          onClick={() => navigate('/student/achievements')}
          className="group p-3.5 rounded-2xl bg-[#09152B] hover:bg-[#0E1E3D] text-white border border-[#192D52] flex items-center gap-3.5 hover:border-amber-500/40 transition-all cursor-pointer text-left shadow-sm"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0 group-hover:scale-110 transition-transform">
            <Trophy className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-heading font-extrabold text-sm text-white truncate">
              My Achievements
            </p>
            <p className="text-[11px] font-medium text-slate-400 mt-0.5 truncate">
              (Earn Focus Points)
            </p>
          </div>
        </button>
      </div>
    </div>
  );
};
