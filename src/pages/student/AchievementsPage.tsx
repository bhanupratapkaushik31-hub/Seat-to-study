import React from 'react';
import { motion } from 'framer-motion';
import { Award, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { ArchitecturalStudentShell } from '../../components/architectural/ArchitecturalStudentShell';
import { useSeatFinder } from '../../context/SeatFinderContext';
import { STUDENT_LEVEL_TIERS } from '../../services/seatFinderStorage';

export const AchievementsPage: React.FC = () => {
  const { gamification } = useSeatFinder();
  const unlocked = gamification.achievements.filter((a) => a.unlocked);
  const locked = gamification.achievements.filter((a) => !a.unlocked);

  const pct = Math.min(
    100,
    Math.round((gamification.levelProgressPoints / gamification.levelTargetPoints) * 100)
  );

  return (
    <ArchitecturalStudentShell>
      <div className="animate-page-enter space-y-6">
        <div className="border-b border-[#E2DDD2] pb-4">
          <span className="font-heading text-[11px] font-bold tracking-widest text-[#927A55] uppercase">
            Academic Progression
          </span>
          <h1 className="font-editorial text-3xl font-semibold text-[#111416]">
            Milestones &amp; Recognition
          </h1>
          <p className="mt-1 text-xs text-[#5C666B]">
            Points are awarded solely upon verified check-ins, completed study sessions, and floor exploration.
          </p>
        </div>

        {/* Standing Progress Card */}
        <section className="arch-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#111416] text-[#C6A66B]">
                <Award className="h-6 w-6" />
              </span>
              <div>
                <p className="font-heading text-xs font-bold tracking-wider text-[#927A55] uppercase">
                  Level {gamification.levelNumber}
                </p>
                <h2 className="font-heading text-xl font-bold text-[#111416]">
                  {gamification.levelTitle}
                </h2>
              </div>
            </div>

            <div className="text-right">
              <span className="font-heading text-lg font-extrabold text-[#111416] tabular-nums">
                {gamification.levelProgressPoints} / {gamification.levelTargetPoints} pts
              </span>
            </div>
          </div>

          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#EFECE3]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.75, ease: 'easeOut' }}
              className="h-full rounded-full bg-gradient-to-r from-[#927A55] via-[#C6A66B] to-[#39A879]"
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {STUDENT_LEVEL_TIERS.map((tier) => {
              const reached = gamification.focusPoints >= tier.minPoints;
              return (
                <span
                  key={tier.level}
                  className={`rounded-md border px-2.5 py-1 font-heading text-[11px] font-semibold ${
                    reached
                      ? 'border-[#C6A66B]/60 bg-[#FAF8F3] text-[#111416]'
                      : 'border-[#EAE6DC] bg-white text-[#8C9498]'
                  }`}
                >
                  L{tier.level} · {tier.title}
                </span>
              );
            })}
          </div>
        </section>

        {/* Earned Milestones */}
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 font-heading text-base font-bold text-[#111416]">
            <ShieldCheck className="h-4 w-4 text-[#39A879]" />
            <span>Earned Milestones ({unlocked.length})</span>
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {unlocked.map((badge) => (
              <div
                key={badge.id}
                className="arch-surface interactive-lift flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ECF8F2] text-[#39A879]">
                      <CheckCircle2 className="h-5 w-5" />
                    </span>
                    <span className="font-heading text-xs font-bold text-[#927A55]">
                      +{badge.points} pts
                    </span>
                  </div>
                  <h3 className="mt-3 font-heading text-sm font-bold text-[#111416]">
                    {badge.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C666B]">
                    {badge.description}
                  </p>
                </div>
                <p className="mt-3 border-t border-[#EAE6DC] pt-2.5 text-[11px] font-semibold text-[#39A879]">
                  Verified Unlock
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Remaining Milestones */}
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 font-heading text-base font-bold text-[#414B50]">
            <Lock className="h-4 w-4 text-[#8C9498]" />
            <span>Upcoming Milestones ({locked.length})</span>
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {locked.map((badge) => (
              <div
                key={badge.id}
                className="arch-surface-ivory flex flex-col justify-between p-5 opacity-85"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAE6DC] text-[#5C666B]">
                      <Lock className="h-4 w-4" />
                    </span>
                    <span className="font-heading text-xs font-semibold text-[#5C666B]">
                      +{badge.points} pts
                    </span>
                  </div>
                  <h3 className="mt-3 font-heading text-sm font-bold text-[#202629]">
                    {badge.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C666B]">
                    {badge.description}
                  </p>
                </div>
                <p className="mt-3 border-t border-[#E2DDD2] pt-2.5 text-[11px] font-semibold text-[#6A7479]">
                  Requirement: {badge.requirementLabel}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </ArchitecturalStudentShell>
  );
};
