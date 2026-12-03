import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, CheckCircle2, Flame, Hourglass, Lock, Sun } from 'lucide-react';
import { ArchitecturalStudentShell } from '../../components/architectural/ArchitecturalStudentShell';
import { useSeatFinder } from '../../context/SeatFinderContext';
import { STUDENT_LEVEL_TIERS } from '../../services/seatFinderStorage';
import type { AchievementBadge } from '../../types/seatFinder';

type BadgeCategoryFilter = 'all' | 'study' | 'booking' | 'streak' | 'special';

const BADGE_CATEGORY_MAP: Record<AchievementBadge['iconKey'], BadgeCategoryFilter> = {
  'first-booking': 'booking',
  'early-bird': 'special',
  'streak-5': 'streak',
  explorer: 'special',
  champion: 'study',
  consistent: 'study',
  scholar: 'study',
  master: 'special',
};

export const AchievementsPage: React.FC = () => {
  const { gamification } = useSeatFinder();
  const [filter, setFilter] = useState<BadgeCategoryFilter>('all');

  const filteredBadges = useMemo(() => {
    if (filter === 'all') return gamification.achievements;
    return gamification.achievements.filter(
      (b) => BADGE_CATEGORY_MAP[b.iconKey] === filter
    );
  }, [gamification.achievements, filter]);

  const pct = Math.min(
    100,
    Math.round((gamification.levelProgressPoints / Math.max(1, gamification.levelTargetPoints)) * 100)
  );

  const renderBadgeIcon = (badge: AchievementBadge) => {
    if (!badge.unlocked) return <Hourglass className="h-5 w-5 text-[#C5A46D]" />;
    if (badge.iconKey === 'streak-5') return <Flame className="h-5 w-5 text-[#C5A46D]" />;
    if (badge.iconKey === 'early-bird') return <Sun className="h-5 w-5 text-[#C5A46D]" />;
    return <Award className="h-5 w-5 text-[#C5A46D]" />;
  };

  return (
    <ArchitecturalStudentShell>
      <div className="animate-page-enter space-y-6">
        {/* Header + Level Card */}
        <div className="flex flex-col justify-between gap-5 border-b border-[#E5E0D5] pb-5 lg:flex-row lg:items-end">
          <div>
            <span className="text-[11px] font-semibold tracking-widest text-[#C5A46D] uppercase">
              Milestones &amp; Recognition
            </span>
            <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#193B32] sm:text-4xl">
              Achievements
            </h1>
            <p className="mt-1 text-sm text-[#777B75]">
              Complete quiet study goals, preserve daily continuity streaks, and earn milestones.
            </p>
          </div>

          <div className="ql-surface min-w-[290px] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#193B32] text-[#C5A46D]">
                  <Award className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold tracking-wider text-[#777B75] uppercase">
                    Your Standing
                  </p>
                  <p className="font-editorial text-lg font-semibold text-[#193B32]">
                    Lv. {gamification.levelNumber} · {gamification.levelTitle}
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#30483B] tabular-nums">
                {gamification.levelProgressPoints} / {gamification.levelTargetPoints} pts
              </span>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#EAE5DA]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-to-r from-[#C5A46D] to-[#193B32]"
              />
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'All Badges' },
              { id: 'study', label: 'Study' },
              { id: 'booking', label: 'Booking' },
              { id: 'streak', label: 'Streak' },
              { id: 'special', label: 'Special' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`tactile-btn rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                filter === item.id
                  ? 'border-[#193B32] bg-[#193B32] text-[#F7F5EF]'
                  : 'border-[#E5E0D5] bg-white text-[#30483B] hover:border-[#C5A46D]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Badges Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredBadges.map((badge, idx) => (
            <div
              key={badge.id}
              style={{ '--stagger': idx } as React.CSSProperties}
              className={`ql-surface interactive-lift animate-card-enter flex flex-col justify-between p-5 ${
                badge.unlocked ? '' : 'bg-[#FBF9F4] opacity-90'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-full border ${
                      badge.unlocked
                        ? 'border-[#C5A46D]/60 bg-[#F7F5EF]'
                        : 'border-[#E5E0D5] bg-white'
                    }`}
                  >
                    {renderBadgeIcon(badge)}
                  </span>
                  <span className="text-xs font-semibold text-[#C5A46D] tabular-nums">
                    +{badge.points} pts
                  </span>
                </div>

                <h2 className="mt-4 font-editorial text-xl font-semibold text-[#193B32]">
                  {badge.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#777B75]">{badge.description}</p>
              </div>

              <div className="mt-4 border-t border-[#EFECE4] pt-3">
                {badge.unlocked ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#193B32]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#39A879]" />
                    Completed
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B6B35]">
                    <Lock className="h-3.5 w-3.5 text-[#C5A46D]" />
                    In Progress ({badge.requirementLabel})
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Academic Tiers Overview */}
        <section className="ql-surface p-6">
          <h2 className="font-editorial text-xl font-semibold text-[#193B32]">
            Progression Tiers
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {STUDENT_LEVEL_TIERS.map((tier) => {
              const reached = gamification.focusPoints >= tier.minPoints;
              return (
                <span
                  key={tier.level}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    reached
                      ? 'border-[#193B32] bg-[#DCE7DC] text-[#193B32]'
                      : 'border-[#E5E0D5] bg-[#F7F5EF] text-[#777B75]'
                  }`}
                >
                  Lv.{tier.level} · {tier.title} ({tier.minPoints}+ pts)
                </span>
              );
            })}
          </div>
        </section>
      </div>
    </ArchitecturalStudentShell>
  );
};
