import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  LayoutGrid,
  Map,
  MapPin,
  MessageSquarePlus,
  Search,
  Users,
  VolumeX,
  X,
} from 'lucide-react';
import { useStudySpace } from '../context/StudySpaceContext';
import { StatusBadge } from './StatusBadge';

interface QuickCommandModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QuickCommandModal: React.FC<QuickCommandModalProps> = ({ isOpen, onClose }) => {
  const { db } = useStudySpace();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const quickActions = useMemo(
    () => [
      { id: 'act-seat-finder', label: 'Interactive Seat Finder (Floor Map)', path: '/student/seat-finder', icon: MapPin },
      { id: 'act-my-bookings', label: 'My Seat Bookings & Active Timers', path: '/student/my-bookings', icon: BookOpen },
      { id: 'act-quiet', label: 'Quiet Individual Study', path: '/student/quiet', icon: VolumeX },
      { id: 'act-group', label: 'Group Discussion Spaces', path: '/student/collaborative', icon: Users },
      { id: 'act-all', label: 'Browse All Study Areas', path: '/student/spaces', icon: LayoutGrid },
      { id: 'act-map', label: 'Library Directory & Map', path: '/student/directory', icon: Map },
      { id: 'act-find', label: 'Guided Space Finder', path: '/student/find', icon: Compass },
      { id: 'act-fb', label: 'Report an Issue / Feedback', path: '/student/feedback', icon: MessageSquarePlus },
    ],
    []
  );

  const filteredAreas = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return db.areas;
    return db.areas.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.zoneType.toLowerCase().includes(q) ||
        a.floorSection.toLowerCase().includes(q) ||
        a.availabilityStatus.toLowerCase().includes(q)
    );
  }, [db.areas, query]);

  const filteredActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return quickActions;
    return quickActions.filter((act) => act.label.toLowerCase().includes(q));
  }, [quickActions, query]);

  const combinedItems = useMemo(() => {
    return [
      ...filteredAreas.map((a) => ({ kind: 'area' as const, area: a, path: `/student/spaces/${a.id}` })),
      ...filteredActions.map((act) => ({ kind: 'action' as const, action: act, path: act.path })),
    ];
  }, [filteredActions, filteredAreas]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((idx) => (combinedItems.length ? (idx + 1) % combinedItems.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((idx) =>
        combinedItems.length ? (idx - 1 + combinedItems.length) % combinedItems.length : 0
      );
    } else if (e.key === 'Enter' && combinedItems[activeIndex]) {
      e.preventDefault();
      navigate(combinedItems[activeIndex].path);
      onClose();
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-[#202B36]/45 px-4 pt-16 backdrop-blur-[1px] sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Quick study space finder"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-xl overflow-hidden rounded-md border border-[#E1E6EB] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-2.5 border-b border-[#E1E6EB] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[#416784]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a study area, zone, or tool..."
            className="w-full bg-transparent text-sm text-[#202B36] placeholder-[#687586] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#687586] hover:bg-[#F7F8FA] hover:text-[#202B36]"
            aria-label="Close quick jump"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {combinedItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#687586]">
              No study spaces or pages match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="space-y-1">
              {filteredAreas.length > 0 && (
                <div className="px-2.5 pt-1 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#687586]">
                  Study Areas
                </div>
              )}
              {filteredAreas.map((area, idx) => {
                const isSelected = activeIndex === idx;
                return (
                  <button
                    key={area.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      navigate(`/student/spaces/${area.id}`);
                      onClose();
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded px-3 py-2.5 text-left transition-colors ${
                      isSelected ? 'bg-[#17324D]/8 text-[#17324D]' : 'hover:bg-[#F7F8FA]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[#202B36]">
                        {area.name}
                      </div>
                      <div className="truncate text-xs text-[#687586]">
                        {area.zoneType} · {area.floorSection}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <StatusBadge status={area.availabilityStatus} size="sm" />
                      <ArrowRight className="h-3.5 w-3.5 text-[#687586]" />
                    </div>
                  </button>
                );
              })}

              {filteredActions.length > 0 && (
                <div className="px-2.5 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#687586]">
                  Quick Navigation
                </div>
              )}
              {filteredActions.map((act, idx) => {
                const combinedIdx = filteredAreas.length + idx;
                const isSelected = activeIndex === combinedIdx;
                const Icon = act.icon;
                return (
                  <button
                    key={act.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(combinedIdx)}
                    onClick={() => {
                      navigate(act.path);
                      onClose();
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded px-3 py-2 text-left text-xs font-medium transition-colors ${
                      isSelected
                        ? 'bg-[#17324D]/8 text-[#17324D]'
                        : 'text-[#202B36] hover:bg-[#F7F8FA]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="h-3.5 w-3.5 text-[#416784]" />
                      <span>{act.label}</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#687586]" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#E1E6EB] bg-[#F7F8FA] px-4 py-2 text-[11px] text-[#687586]">
          <span>Use ↑ ↓ arrows and Enter to open</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
};
