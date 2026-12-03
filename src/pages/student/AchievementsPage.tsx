import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Lock, Sparkles, Trophy } from 'lucide-react';
import { CozyStudentShell } from '../../components/cozy/CozyStudentShell';
import {
  BadgeEmblem,
  CheeringExplorerIllustration,
} from '../../components/cozy/CozyIllustrations';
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

  const earnedCardBg = [
    'from-[#FFFDF3] to-[#FFF2C9] border-[#FFE69A]',
    'from-[#F4FCF8] to-[#DCF5E7] border-[#A9DDBD]',
    'from-[#FFF7F3] to-[#FFE2D1] border-[#FFC9A8]',
    'from-[#F2F9FE] to-[#DCEFFB] border-[#A9D8F2]',
  ];

  return (
    <CozyStudentShell>
      <div className="animate-page-enter space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-black text-[#283746]">My Achievements</h1>
          <p className="text-xs text-[#5C6F82]">
            Complete goals, earn badges and level up!
          </p>
        </div>

        {/* Hero Level Banner with Cheering Explorer Character */}
        <section className="relative overflow-hidden rounded-[28px] border-2 border-[#E3D9F8] bg-gradient-to-r from-[#FFF7EC] via-[#FFFFFF] to-[#EEF7FD] p-5 shadow-md sm:p-6">
          <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-12">
            <div className="flex justify-center md:col-span-3">
              <CheeringExplorerIllustration className="h-36 w-36" />
            </div>

            <div className="space-y-3 md:col-span-9">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFE69A] text-[#946312] shadow-xs">
                    <Trophy className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-heading text-xs font-extrabold tracking-wider text-[#356B91] uppercase">
                      Level {gamification.levelNumber}
                    </p>
                    <h2 className="font-heading text-xl font-black text-[#283746]">
                      {gamification.levelTitle}
                    </h2>
                  </div>
                </div>

                <span className="rounded-full border border-[#FFE69A] bg-[#FFF5E6] px-3.5 py-1 font-heading text-xs font-extrabold text-[#283746] tabular-nums">
                  {gamification.levelProgressPoints} / {gamification.levelTargetPoints} pts
                </span>
              </div>

              <div className="h-4 w-full overflow-hidden rounded-full border border-[#DCE7F2] bg-[#F1F6FA] p-0.5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-[#56B985] via-[#78C7A6] to-[#356B91]"
                />
              </div>

              {/* Level Roadmap Pills */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {STUDENT_LEVEL_TIERS.map((tier) => {
                  const reached = gamification.focusPoints >= tier.minPoints;
                  return (
                    <span
                      key={tier.level}
                      className={`rounded-full px-2.5 py-0.5 font-heading text-[10px] font-extrabold ${
                        reached
                          ? 'bg-[#A9DDBD] text-[#1F5E3F]'
                          : 'bg-[#EEF3F8] text-[#7B8B9C]'
                      }`}
                    >
                      Lv.{tier.level} {tier.title}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Earned Badges */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#F0B95C]" />
            <h2 className="font-heading text-lg font-black text-[#283746]">
              Earned Badges ({unlocked.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {unlocked.map((badge, idx) => (
              <motion.div
                key={badge.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ y: -4 }}
                className={`rounded-3xl border-2 bg-gradient-to-b p-5 text-center shadow-sm ${
                  earnedCardBg[idx % earnedCardBg.length]
                }`}
              >
                <div className="mx-auto flex justify-center">
                  <BadgeEmblem iconKey={badge.iconKey} unlocked size={64} />
                </div>
                <h3 className="mt-3 font-heading text-base font-black text-[#283746]">
                  {badge.title}
                </h3>
                <p className="mt-1 text-xs leading-snug text-[#5C6F82]">{badge.description}</p>
                <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 font-heading text-xs font-extrabold text-[#3B9666] shadow-xs">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Unlocked · +{badge.points} pts</span>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Locked Badges */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#8592A2]" />
            <h2 className="font-heading text-lg font-black text-[#283746]">
              Locked Badges ({locked.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {locked.map((badge, idx) => (
              <motion.div
                key={badge.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="rounded-3xl border-2 border-[#E2E8F0] bg-white/85 p-5 text-center shadow-xs"
              >
                <div className="mx-auto flex justify-center opacity-80">
                  <BadgeEmblem iconKey={badge.iconKey} unlocked={false} size={60} />
                </div>
                <h3 className="mt-3 font-heading text-base font-extrabold text-[#4E5F71]">
                  {badge.title}
                </h3>
                <p className="mt-1 text-xs leading-snug text-[#738396]">{badge.description}</p>
                <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#F1F5F9] px-3 py-1 font-heading text-xs font-bold text-[#64748B]">
                  <Lock className="h-3 w-3" />
                  <span>{badge.requirementLabel}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </CozyStudentShell>
  );
};
