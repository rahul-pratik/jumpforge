<<<<<<< HEAD
import React, { useState } from 'react';
import { Workout, HabitLog, CommunityPost } from '../../type';
import { Moon, Utensils, Check, Calendar as CalendarIcon, Droplets, Flame, Clock, Plus, ChevronRight, Share2 } from 'lucide-react';
import { ShareLogModal } from '../modals/ShareLogModal';
import posthog from '../../lib/posthog';

interface HabitsViewProps {
  upcomingWorkouts: Workout[];
  todayHabitLog?: HabitLog;
  allHabitLogs?: HabitLog[];
  onUpdateHabitLog: (updatedLog: HabitLog) => void;
  onToggleWorkoutCompletion: (workoutId: string) => void;
  onShareToCommunity?: (postData: Partial<CommunityPost>) => void;
}

export const HabitsView: React.FC<HabitsViewProps> = ({
  upcomingWorkouts,
  todayHabitLog,
  allHabitLogs = [],
  onUpdateHabitLog,
  onToggleWorkoutCompletion,
  onShareToCommunity,
}) => {
  // Local state for interactive sleep and nutrition tracking
  const [sleepHours, setSleepHours] = useState<number>(todayHabitLog?.sleepHours || 8.0);
  const [sleepQuality, setSleepQuality] = useState<'Poor' | 'Fair' | 'Good' | 'Optimal'>(
    todayHabitLog?.sleepQuality || 'Good'
  );
  const [calories, setCalories] = useState<number>(todayHabitLog?.nutritionCalories || 2800);
  const [protein, setProtein] = useState<number>(todayHabitLog?.proteinGrams || 185);
  const [hydration, setHydration] = useState<number>(todayHabitLog?.hydrationLiters || 3.5);

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareModalText, setShareModalText] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  const handleSaveHabits = () => {
    const updated: HabitLog = {
      date: todayStr,
      sleepHours: Number(sleepHours),
      sleepQuality,
      nutritionCalories: Number(calories),
      proteinGrams: Number(protein),
      hydrationLiters: Number(hydration),
      sleepTargetMet: sleepHours >= 7.5,
      nutritionTargetMet: calories >= 2600 && protein >= 160,
    };
    onUpdateHabitLog(updated);
    posthog.capture('habit_log_saved', {
      sleep_hours: Number(sleepHours),
      sleep_quality: sleepQuality,
      sleep_target_met: sleepHours >= 7.5,
      nutrition_target_met: calories >= 2600 && protein >= 160,
    });
  };

  // Helper to compute streak for a specific predicate function across logs sorted by date
  const computeHabitStreak = (checkMet: (log: HabitLog) => boolean, liveMetToday: boolean) => {
    // Map existing logs, overriding today's log if present with live values
    const logMap = new Map<string, boolean>();
    allHabitLogs.forEach((l) => {
      logMap.set(l.date, checkMet(l));
    });
    logMap.set(todayStr, liveMetToday);

    let streak = 0;
    const curr = new Date();

    // Check backwards day by day from today
    for (let i = 0; i < 90; i++) {
      const dStr = curr.toISOString().split('T')[0];
      const isMet = logMap.get(dStr);
      
      if (isMet) {
        streak++;
      } else if (i === 0) {
        // Today isn't saved as met yet, check yesterday to see if active streak carries over
        curr.setDate(curr.getDate() - 1);
        continue;
      } else {
        break;
      }
      curr.setDate(curr.getDate() - 1);
    }
    return streak;
  };

  const isSleepOnTrack = sleepHours >= 7.5;
  const isNutritionOnTrack = calories >= 2600 && protein >= 160;
  const isHydrationOnTrack = hydration >= 3.5;

  const sleepStreak = computeHabitStreak((l) => l.sleepHours >= 7.5 || l.sleepTargetMet, isSleepOnTrack);
  const nutritionStreak = computeHabitStreak(
    (l) => l.nutritionCalories >= 2600 && l.proteinGrams >= 160,
    isNutritionOnTrack
  );
  const hydrationStreak = computeHabitStreak((l) => l.hydrationLiters >= 3.5, isHydrationOnTrack);
  const masterStreak = computeHabitStreak(
    (l) => (l.sleepHours >= 7.5 || l.sleepTargetMet) && l.nutritionCalories >= 2600 && l.proteinGrams >= 160 && l.hydrationLiters >= 3.5,
    isSleepOnTrack && isNutritionOnTrack && isHydrationOnTrack
  );

  return (
    <div className="space-y-5 pb-20 pt-2 px-4 max-w-md mx-auto">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold font-display uppercase tracking-wider text-white">
          Habits & Routine
        </h1>
        <p className="text-xs text-neutral-400 mt-0.5">
          Consistency engine for training recovery, sleep, and nutrition.
        </p>
      </div>

      {/* Habit Consistency Streaks Overview Card */}
      <div className="bg-gradient-to-br from-neutral-950 via-neutral-900 to-black border border-neutral-800 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-neutral-850 pb-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-bold font-display uppercase tracking-wider text-white">
                Active Consistency Streaks
              </h2>
              <span className="text-[10px] text-neutral-400 font-mono">Daily habit tracking record</span>
            </div>
          </div>
          <span className="text-[10px] font-mono font-bold text-orange-400 bg-orange-500/10 border border-orange-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
            <Flame className="w-3 h-3 fill-orange-400" />
            <span>{masterStreak} DAYS ALL-MET</span>
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1 text-center font-mono">
          <div className="bg-black/60 border border-neutral-800 p-2.5 rounded-xl">
            <div className="flex items-center justify-center gap-1 text-blue-400 mb-0.5">
              <Moon className="w-3 h-3" />
              <span className="text-[10px] uppercase font-bold text-neutral-400">Sleep</span>
            </div>
            <span className="text-base font-bold text-white block">{sleepStreak}</span>
            <span className="text-[9px] text-neutral-500">Days Active</span>
          </div>

          <div className="bg-black/60 border border-neutral-800 p-2.5 rounded-xl">
            <div className="flex items-center justify-center gap-1 text-emerald-400 mb-0.5">
              <Utensils className="w-3 h-3" />
              <span className="text-[10px] uppercase font-bold text-neutral-400">Nutrition</span>
            </div>
            <span className="text-base font-bold text-white block">{nutritionStreak}</span>
            <span className="text-[9px] text-neutral-500">Days Active</span>
          </div>

          <div className="bg-black/60 border border-neutral-800 p-2.5 rounded-xl">
            <div className="flex items-center justify-center gap-1 text-cyan-400 mb-0.5">
              <Droplets className="w-3 h-3" />
              <span className="text-[10px] uppercase font-bold text-neutral-400">Hydration</span>
            </div>
            <span className="text-base font-bold text-white block">{hydrationStreak}</span>
            <span className="text-[9px] text-neutral-500">Days Active</span>
          </div>
        </div>
      </div>

      {/* Sleep Tracking Card */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 space-y-3 shadow-xl">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white">
              <Moon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-bold font-display uppercase tracking-wider text-white">
                Today's Sleep Tracking
              </h2>
              <span className="text-[10px] text-neutral-400 font-mono">
                Target: 7.5+ Hours • <span className="text-orange-400 font-bold">{sleepStreak}d streak</span>
              </span>
            </div>
          </div>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded border font-semibold ${
              isSleepOnTrack
                ? 'bg-white text-black border-white'
                : 'bg-neutral-900 text-neutral-400 border-neutral-800'
            }`}
          >
            {isSleepOnTrack ? 'SLEEP ON TRACK ✓' : 'NEEDS REST'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
              Hours Slept
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.5"
                value={sleepHours}
                onChange={(e) => setSleepHours(Number(e.target.value))}
                className="w-full bg-black border border-neutral-800 rounded-xl px-3 py-2 text-lg font-mono font-bold text-white focus:outline-none focus:border-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
              Quality Rating
            </label>
            <select
              value={sleepQuality}
              onChange={(e) => setSleepQuality(e.target.value as any)}
              className="w-full bg-black border border-neutral-800 rounded-xl px-2.5 py-2.5 text-xs text-white focus:outline-none focus:border-white"
            >
              <option value="Poor">Poor</option>
              <option value="Fair">Fair</option>
              <option value="Good">Good</option>
              <option value="Optimal">Optimal</option>
            </select>
          </div>
        </div>
      </div>

      {/* Nutrition & Hydration Tracking Card */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 space-y-3 shadow-xl">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white">
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-bold font-display uppercase tracking-wider text-white">
                Today's Nutrition Tracking
              </h2>
              <span className="text-[10px] text-neutral-400 font-mono">Target: 2600 kcal / 160g Protein</span>
            </div>
          </div>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded border font-semibold ${
              isNutritionOnTrack
                ? 'bg-white text-black border-white'
                : 'bg-neutral-900 text-neutral-400 border-neutral-800'
            }`}
          >
            {isNutritionOnTrack ? 'NUTRITION ON TRACK ✓' : 'LOG FOOD'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
              Calories (kcal)
            </label>
            <input
              type="number"
              step="50"
              value={calories}
              onChange={(e) => setCalories(Number(e.target.value))}
              className="w-full bg-black border border-neutral-800 rounded-xl px-2.5 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-white"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
              Protein (g)
            </label>
            <input
              type="number"
              step="5"
              value={protein}
              onChange={(e) => setProtein(Number(e.target.value))}
              className="w-full bg-black border border-neutral-800 rounded-xl px-2.5 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-white"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
              Water (L)
            </label>
            <input
              type="number"
              step="0.5"
              value={hydration}
              onChange={(e) => setHydration(Number(e.target.value))}
              className="w-full bg-black border border-neutral-800 rounded-xl px-2.5 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-white"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 mt-2">
          <button
            onClick={handleSaveHabits}
            className="w-full py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all shadow-sm cursor-pointer"
          >
            Save Today's Habit Logs
          </button>

          {onShareToCommunity && (
            <button
              type="button"
              onClick={() => {
                handleSaveHabits();
                const text = `🥗 Logged recovery & nutrition for ${todayStr}: ${sleepHours} hrs sleep (${sleepQuality}) & ${calories} kcal fuel with ${protein}g protein!`;
                setShareModalText(text);
                setIsShareModalOpen(true);
              }}
              className="w-full py-2.5 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
            >
              <Share2 className="w-3.5 h-3.5 text-white" />
              <span>Share Recovery & Nutrition Log to Community</span>
            </button>
          )}
        </div>
      </div>

      {/* Share Log Modal */}
      {onShareToCommunity && (
        <ShareLogModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          defaultText={shareModalText}
          metricTag="Nutrition & Recovery Log"
          onPublish={(postData) => {
            onShareToCommunity(postData);
            setIsShareModalOpen(false);
          }}
        />
      )}

      {/* Upcoming Workouts for the Week */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 space-y-3 shadow-xl">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2.5">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-white" />
            <h2 className="text-xs font-bold font-display uppercase tracking-wider text-white">
              Upcoming Training Schedule
            </h2>
          </div>
          <span className="text-[10px] font-mono text-neutral-400">Next 7 Days</span>
        </div>

        <div className="space-y-2">
          {upcomingWorkouts.length > 0 ? (
            upcomingWorkouts.map((w) => (
              <div
                key={w.id}
                onClick={() => onToggleWorkoutCompletion(w.id)}
                className="bg-neutral-900/70 hover:bg-neutral-900 border border-neutral-800 rounded-xl p-3 flex items-center justify-between cursor-pointer transition-all"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black border border-neutral-800 text-neutral-300">
                      {w.date}
                    </span>
                    <span className="text-xs font-bold text-white font-display">{w.title}</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 mt-1">
                    {w.category} • {w.durationMinutes} mins • {w.exercises.length} exercises
                  </p>
                </div>

                <div
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold border ${
                    w.completed
                      ? 'bg-white text-black border-white'
                      : 'bg-black text-neutral-400 border-neutral-800'
                  }`}
                >
                  {w.completed ? 'DONE ✓' : 'SCHEDULED'}
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-neutral-400 py-3 text-center">No upcoming workouts scheduled for this week.</p>
          )}
        </div>
      </div>
    </div>
  );
=======
import React, { useState } from 'react';
import { Workout, HabitLog, CommunityPost } from '../../type';
import { Moon, Utensils, Check, Calendar as CalendarIcon, Droplets, Flame, Clock, Plus, ChevronRight, Share2 } from 'lucide-react';
import { ShareLogModal } from '../modals/ShareLogModal';

interface HabitsViewProps {
  upcomingWorkouts: Workout[];
  todayHabitLog?: HabitLog;
  allHabitLogs?: HabitLog[];
  onUpdateHabitLog: (updatedLog: HabitLog) => void;
  onToggleWorkoutCompletion: (workoutId: string) => void;
  onShareToCommunity?: (postData: Partial<CommunityPost>) => void;
}

export const HabitsView: React.FC<HabitsViewProps> = ({
  upcomingWorkouts,
  todayHabitLog,
  allHabitLogs = [],
  onUpdateHabitLog,
  onToggleWorkoutCompletion,
  onShareToCommunity,
}) => {
  // Local state for interactive sleep and nutrition tracking
  const [sleepHours, setSleepHours] = useState<number>(todayHabitLog?.sleepHours || 8.0);
  const [sleepQuality, setSleepQuality] = useState<'Poor' | 'Fair' | 'Good' | 'Optimal'>(
    todayHabitLog?.sleepQuality || 'Good'
  );
  const [calories, setCalories] = useState<number>(todayHabitLog?.nutritionCalories || 2800);
  const [protein, setProtein] = useState<number>(todayHabitLog?.proteinGrams || 185);
  const [hydration, setHydration] = useState<number>(todayHabitLog?.hydrationLiters || 3.5);

  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareModalText, setShareModalText] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  const handleSaveHabits = () => {
    const updated: HabitLog = {
      date: todayStr,
      sleepHours: Number(sleepHours),
      sleepQuality,
      nutritionCalories: Number(calories),
      proteinGrams: Number(protein),
      hydrationLiters: Number(hydration),
      sleepTargetMet: sleepHours >= 7.5,
      nutritionTargetMet: calories >= 2600 && protein >= 160,
    };
    onUpdateHabitLog(updated);
  };

  // Helper to compute streak for a specific predicate function across logs sorted by date
  const computeHabitStreak = (checkMet: (log: HabitLog) => boolean, liveMetToday: boolean) => {
    // Map existing logs, overriding today's log if present with live values
    const logMap = new Map<string, boolean>();
    allHabitLogs.forEach((l) => {
      logMap.set(l.date, checkMet(l));
    });
    logMap.set(todayStr, liveMetToday);

    let streak = 0;
    const curr = new Date();

    // Check backwards day by day from today
    for (let i = 0; i < 90; i++) {
      const dStr = curr.toISOString().split('T')[0];
      const isMet = logMap.get(dStr);
      
      if (isMet) {
        streak++;
      } else if (i === 0) {
        // Today isn't saved as met yet, check yesterday to see if active streak carries over
        curr.setDate(curr.getDate() - 1);
        continue;
      } else {
        break;
      }
      curr.setDate(curr.getDate() - 1);
    }
    return streak;
  };

  const isSleepOnTrack = sleepHours >= 7.5;
  const isNutritionOnTrack = calories >= 2600 && protein >= 160;
  const isHydrationOnTrack = hydration >= 3.5;

  const sleepStreak = computeHabitStreak((l) => l.sleepHours >= 7.5 || l.sleepTargetMet, isSleepOnTrack);
  const nutritionStreak = computeHabitStreak(
    (l) => l.nutritionCalories >= 2600 && l.proteinGrams >= 160,
    isNutritionOnTrack
  );
  const hydrationStreak = computeHabitStreak((l) => l.hydrationLiters >= 3.5, isHydrationOnTrack);
  const masterStreak = computeHabitStreak(
    (l) => (l.sleepHours >= 7.5 || l.sleepTargetMet) && l.nutritionCalories >= 2600 && l.proteinGrams >= 160 && l.hydrationLiters >= 3.5,
    isSleepOnTrack && isNutritionOnTrack && isHydrationOnTrack
  );

  return (
    <div className="space-y-5 pb-20 pt-2 px-4 max-w-md mx-auto">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold font-display uppercase tracking-wider text-white">
          Habits & Routine
        </h1>
        <p className="text-xs text-neutral-400 mt-0.5">
          Consistency engine for training recovery, sleep, and nutrition.
        </p>
      </div>

      {/* Habit Consistency Streaks Overview Card */}
      <div className="bg-gradient-to-br from-neutral-950 via-neutral-900 to-black border border-neutral-800 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-neutral-850 pb-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-bold font-display uppercase tracking-wider text-white">
                Active Consistency Streaks
              </h2>
              <span className="text-[10px] text-neutral-400 font-mono">Daily habit tracking record</span>
            </div>
          </div>
          <span className="text-[10px] font-mono font-bold text-orange-400 bg-orange-500/10 border border-orange-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
            <Flame className="w-3 h-3 fill-orange-400" />
            <span>{masterStreak} DAYS ALL-MET</span>
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1 text-center font-mono">
          <div className="bg-black/60 border border-neutral-800 p-2.5 rounded-xl">
            <div className="flex items-center justify-center gap-1 text-blue-400 mb-0.5">
              <Moon className="w-3 h-3" />
              <span className="text-[10px] uppercase font-bold text-neutral-400">Sleep</span>
            </div>
            <span className="text-base font-bold text-white block">{sleepStreak}</span>
            <span className="text-[9px] text-neutral-500">Days Active</span>
          </div>

          <div className="bg-black/60 border border-neutral-800 p-2.5 rounded-xl">
            <div className="flex items-center justify-center gap-1 text-emerald-400 mb-0.5">
              <Utensils className="w-3 h-3" />
              <span className="text-[10px] uppercase font-bold text-neutral-400">Nutrition</span>
            </div>
            <span className="text-base font-bold text-white block">{nutritionStreak}</span>
            <span className="text-[9px] text-neutral-500">Days Active</span>
          </div>

          <div className="bg-black/60 border border-neutral-800 p-2.5 rounded-xl">
            <div className="flex items-center justify-center gap-1 text-cyan-400 mb-0.5">
              <Droplets className="w-3 h-3" />
              <span className="text-[10px] uppercase font-bold text-neutral-400">Hydration</span>
            </div>
            <span className="text-base font-bold text-white block">{hydrationStreak}</span>
            <span className="text-[9px] text-neutral-500">Days Active</span>
          </div>
        </div>
      </div>

      {/* Sleep Tracking Card */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 space-y-3 shadow-xl">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white">
              <Moon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-bold font-display uppercase tracking-wider text-white">
                Today's Sleep Tracking
              </h2>
              <span className="text-[10px] text-neutral-400 font-mono">
                Target: 7.5+ Hours • <span className="text-orange-400 font-bold">{sleepStreak}d streak</span>
              </span>
            </div>
          </div>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded border font-semibold ${
              isSleepOnTrack
                ? 'bg-white text-black border-white'
                : 'bg-neutral-900 text-neutral-400 border-neutral-800'
            }`}
          >
            {isSleepOnTrack ? 'SLEEP ON TRACK ✓' : 'NEEDS REST'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
              Hours Slept
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.5"
                value={sleepHours}
                onChange={(e) => setSleepHours(Number(e.target.value))}
                className="w-full bg-black border border-neutral-800 rounded-xl px-3 py-2 text-lg font-mono font-bold text-white focus:outline-none focus:border-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
              Quality Rating
            </label>
            <select
              value={sleepQuality}
              onChange={(e) => setSleepQuality(e.target.value as any)}
              className="w-full bg-black border border-neutral-800 rounded-xl px-2.5 py-2.5 text-xs text-white focus:outline-none focus:border-white"
            >
              <option value="Poor">Poor</option>
              <option value="Fair">Fair</option>
              <option value="Good">Good</option>
              <option value="Optimal">Optimal</option>
            </select>
          </div>
        </div>
      </div>

      {/* Nutrition & Hydration Tracking Card */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 space-y-3 shadow-xl">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white">
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs font-bold font-display uppercase tracking-wider text-white">
                Today's Nutrition Tracking
              </h2>
              <span className="text-[10px] text-neutral-400 font-mono">Target: 2600 kcal / 160g Protein</span>
            </div>
          </div>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded border font-semibold ${
              isNutritionOnTrack
                ? 'bg-white text-black border-white'
                : 'bg-neutral-900 text-neutral-400 border-neutral-800'
            }`}
          >
            {isNutritionOnTrack ? 'NUTRITION ON TRACK ✓' : 'LOG FOOD'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
              Calories (kcal)
            </label>
            <input
              type="number"
              step="50"
              value={calories}
              onChange={(e) => setCalories(Number(e.target.value))}
              className="w-full bg-black border border-neutral-800 rounded-xl px-2.5 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-white"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
              Protein (g)
            </label>
            <input
              type="number"
              step="5"
              value={protein}
              onChange={(e) => setProtein(Number(e.target.value))}
              className="w-full bg-black border border-neutral-800 rounded-xl px-2.5 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-white"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
              Water (L)
            </label>
            <input
              type="number"
              step="0.5"
              value={hydration}
              onChange={(e) => setHydration(Number(e.target.value))}
              className="w-full bg-black border border-neutral-800 rounded-xl px-2.5 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-white"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 mt-2">
          <button
            onClick={handleSaveHabits}
            className="w-full py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all shadow-sm cursor-pointer"
          >
            Save Today's Habit Logs
          </button>

          {onShareToCommunity && (
            <button
              type="button"
              onClick={() => {
                handleSaveHabits();
                const text = `🥗 Logged recovery & nutrition for ${todayStr}: ${sleepHours} hrs sleep (${sleepQuality}) & ${calories} kcal fuel with ${protein}g protein!`;
                setShareModalText(text);
                setIsShareModalOpen(true);
              }}
              className="w-full py-2.5 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
            >
              <Share2 className="w-3.5 h-3.5 text-white" />
              <span>Share Recovery & Nutrition Log to Community</span>
            </button>
          )}
        </div>
      </div>

      {/* Share Log Modal */}
      {onShareToCommunity && (
        <ShareLogModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          defaultText={shareModalText}
          metricTag="Nutrition & Recovery Log"
          onPublish={(postData) => {
            onShareToCommunity(postData);
            setIsShareModalOpen(false);
          }}
        />
      )}

      {/* Upcoming Workouts for the Week */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 space-y-3 shadow-xl">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2.5">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-white" />
            <h2 className="text-xs font-bold font-display uppercase tracking-wider text-white">
              Upcoming Training Schedule
            </h2>
          </div>
          <span className="text-[10px] font-mono text-neutral-400">Next 7 Days</span>
        </div>

        <div className="space-y-2">
          {upcomingWorkouts.length > 0 ? (
            upcomingWorkouts.map((w) => (
              <div
                key={w.id}
                onClick={() => onToggleWorkoutCompletion(w.id)}
                className="bg-neutral-900/70 hover:bg-neutral-900 border border-neutral-800 rounded-xl p-3 flex items-center justify-between cursor-pointer transition-all"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black border border-neutral-800 text-neutral-300">
                      {w.date}
                    </span>
                    <span className="text-xs font-bold text-white font-display">{w.title}</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 mt-1">
                    {w.category} • {w.durationMinutes} mins • {w.exercises.length} exercises
                  </p>
                </div>

                <div
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold border ${
                    w.completed
                      ? 'bg-white text-black border-white'
                      : 'bg-black text-neutral-400 border-neutral-800'
                  }`}
                >
                  {w.completed ? 'DONE ✓' : 'SCHEDULED'}
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-neutral-400 py-3 text-center">No upcoming workouts scheduled for this week.</p>
          )}
        </div>
      </div>
    </div>
  );
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
};