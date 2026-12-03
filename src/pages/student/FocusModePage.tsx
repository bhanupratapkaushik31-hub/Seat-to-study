import React, { useEffect, useState } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw, Sparkles, Target } from 'lucide-react';
import { ArchitecturalStudentShell } from '../../components/architectural/ArchitecturalStudentShell';
import { useSeatFinder } from '../../context/SeatFinderContext';
import { useStudySpace } from '../../context/StudySpaceContext';

type FocusTab = 'pomodoro' | 'timer' | 'custom';

const FOCUS_DAILY_KEY = 'lpu_focus_daily_log_v1';

interface DailyFocusLog {
  dateKey: string;
  minutes: number;
  sessions: number;
  goalHours: number;
}

function loadTodayLog(): DailyFocusLog {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const raw = localStorage.getItem(FOCUS_DAILY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DailyFocusLog;
      if (parsed.dateKey === today) return parsed;
    }
  } catch {
    // Ignore storage read failure
  }
  return { dateKey: today, minutes: 0, sessions: 0, goalHours: 3 };
}

export const FocusModePage: React.FC = () => {
  const { recordFocusSession, gamification } = useSeatFinder();
  const { addToast } = useStudySpace();

  const [tab, setTab] = useState<FocusTab>('pomodoro');
  const [customMins, setCustomMins] = useState(35);
  const targetMinutes = tab === 'pomodoro' ? 25 : tab === 'timer' ? 45 : customMins;

  const [secondsLeft, setSecondsLeft] = useState(targetMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [todayLog, setTodayLog] = useState<DailyFocusLog>(() => loadTodayLog());

  useEffect(() => {
    setIsRunning(false);
    setSecondsLeft(targetMinutes * 60);
  }, [targetMinutes]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning]);

  const persistDailyLog = (next: DailyFocusLog) => {
    setTodayLog(next);
    try {
      localStorage.setItem(FOCUS_DAILY_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write errors
    }
  };

  const handleCompleteFocus = () => {
    const elapsedSecs = Math.max(60, targetMinutes * 60 - secondsLeft);
    const completedMins = Math.max(5, Math.round(elapsedSecs / 60));
    recordFocusSession(completedMins);
    persistDailyLog({
      ...todayLog,
      minutes: todayLog.minutes + completedMins,
      sessions: todayLog.sessions + 1,
    });
    setIsRunning(false);
    setSecondsLeft(targetMinutes * 60);
    addToast({
      type: 'success',
      title: 'Focus Session Recorded',
      message: `${completedMins} minutes added to your study analytics & achievements.`,
    });
  };

  const totalSecs = Math.max(1, targetMinutes * 60);
  const progressRatio = (totalSecs - secondsLeft) / totalSecs;
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secsDisplay = String(secondsLeft % 60).padStart(2, '0');

  return (
    <ArchitecturalStudentShell darkFocusMode>
      <div className="animate-page-enter relative overflow-hidden rounded-3xl border border-white/10 bg-[#13211D] shadow-2xl">
        {/* Ambient architectural desk photography background */}
        <img
          src="/assets/luxury-focus-desk.jpg"
          alt="Serene quiet study desk bathed in soft daylight"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-28"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#13211D]/92 via-[#193B32]/82 to-[#13211D]/94" />

        <div className="relative z-10 space-y-8 p-6 sm:p-10">
          {/* Header & Mode Switcher */}
          <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
            <div>
              <h1 className="font-editorial text-3xl font-semibold text-[#F7F5EF] sm:text-4xl">
                Focus Mode
              </h1>
              <p className="mt-1 text-sm text-[#DCE7DC]/80">
                A distraction-free study environment calibrated for deep work.
              </p>
            </div>

            <div className="inline-flex rounded-full border border-white/15 bg-[#11221D]/85 p-1 backdrop-blur-sm">
              {(
                [
                  { id: 'pomodoro', label: 'Pomodoro' },
                  { id: 'timer', label: 'Timer (45m)' },
                  { id: 'custom', label: 'Custom' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    tab === item.id
                      ? 'bg-[#C5A46D] text-[#193B32]'
                      : 'text-[#DCE7DC]/80 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {tab === 'custom' && (
            <div className="mx-auto flex max-w-md items-center gap-4 rounded-2xl border border-white/12 bg-[#11221D]/75 px-5 py-3">
              <label htmlFor="custom-focus-mins" className="text-xs font-medium text-[#DCE7DC]">
                Duration: <span className="font-semibold text-[#C5A46D]">{customMins} min</span>
              </label>
              <input
                id="custom-focus-mins"
                type="range"
                min={10}
                max={120}
                step={5}
                value={customMins}
                onChange={(e) => setCustomMins(Number(e.target.value))}
                className="flex-1 accent-[#C5A46D]"
              />
            </div>
          )}

          {/* Main Grid */}
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Circular Countdown Clock */}
            <div className="flex flex-col items-center justify-center lg:col-span-7">
              <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 240 240">
                  <circle
                    cx="120"
                    cy="120"
                    r={radius}
                    fill="rgba(17, 34, 29, 0.55)"
                    stroke="rgba(220, 231, 220, 0.14)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="120"
                    cy="120"
                    r={radius}
                    fill="none"
                    stroke="#C5A46D"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-700"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-editorial text-5xl font-semibold tracking-tight text-[#F7F5EF] tabular-nums sm:text-6xl">
                    {minsDisplay}:{secsDisplay}
                  </span>
                  <span className="mt-2 text-xs font-medium tracking-wider text-[#C5A46D] uppercase">
                    {isRunning ? 'Session Active' : 'Focus Session'}
                  </span>
                </div>
              </div>

              {/* Playback Controls */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsRunning(false);
                    setSecondsLeft(targetMinutes * 60);
                  }}
                  aria-label="Reset focus timer"
                  className="tactile-btn flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#1B2C26]/85 text-[#F7F5EF] hover:border-[#C5A46D]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsRunning((r) => !r)}
                  className="tactile-btn inline-flex items-center gap-2 rounded-full bg-[#C5A46D] px-7 py-3 text-xs font-bold tracking-wide text-[#193B32] shadow-lg hover:bg-[#D2B47E]"
                >
                  {isRunning ? (
                    <>
                      <Pause className="h-4 w-4" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      <span>Start Focus</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCompleteFocus}
                  className="tactile-btn inline-flex items-center gap-1.5 rounded-full border border-[#DCE7DC]/25 bg-[#1B2C26]/85 px-4 py-2.5 text-xs font-semibold text-[#DCE7DC] hover:border-[#C5A46D] hover:text-white"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#C5A46D]" />
                  <span>Log Session</span>
                </button>
              </div>
            </div>

            {/* Today's Focus Telemetry & Editorial Quote */}
            <div className="space-y-5 lg:col-span-5">
              <div className="ql-admin-panel p-6">
                <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                  <h2 className="font-editorial text-xl font-semibold text-[#F7F5EF]">
                    Today&apos;s Focus
                  </h2>
                  <Target className="h-4 w-4 text-[#C5A46D]" />
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[#DCE7DC]/75">Study Time</span>
                    <span className="font-semibold text-[#F7F5EF] tabular-nums">
                      {(todayLog.minutes / 60).toFixed(1)} hrs
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#DCE7DC]/75">Completed Focus Sessions</span>
                    <span className="font-semibold text-[#F7F5EF] tabular-nums">
                      {todayLog.sessions}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#DCE7DC]/75">Daily Goal</span>
                    <div className="flex items-center gap-2">
                      <select
                        aria-label="Daily focus hour goal"
                        value={todayLog.goalHours}
                        onChange={(e) =>
                          persistDailyLog({ ...todayLog, goalHours: Number(e.target.value) })
                        }
                        className="rounded-lg border border-white/15 bg-[#13211D] px-2 py-1 text-xs font-semibold text-[#C5A46D] focus:outline-none"
                      >
                        {[2, 3, 4, 5, 6].map((hr) => (
                          <option key={hr} value={hr}>
                            {hr} hrs
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/10 pt-3">
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#C5A46D]">
                      <Sparkles className="h-3.5 w-3.5" />
                      Total Academic Standing
                    </span>
                    <span className="text-xs font-semibold text-[#F7F5EF] tabular-nums">
                      {gamification.focusPoints} pts · Lv. {gamification.levelNumber}
                    </span>
                  </div>
                </div>
              </div>

              <blockquote className="rounded-2xl border border-[#C5A46D]/25 bg-[#11221D]/70 p-6 text-center">
                <p className="font-editorial text-lg italic leading-relaxed text-[#F7F5EF]/95">
                  &ldquo;Small consistent focus leads to big results.&rdquo;
                </p>
                <footer className="mt-2 text-[11px] font-medium tracking-wider text-[#C5A46D] uppercase">
                  LPU Central Library · Quiet Luxury Study Mode
                </footer>
              </blockquote>
            </div>
          </div>
        </div>
      </div>
    </ArchitecturalStudentShell>
  );
};
