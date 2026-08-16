<<<<<<< HEAD
import React, { useState } from 'react';
import { UserProfile, Workout, JumpRecord, WeeklyScheduleDay, DayOfWeek } from '../../type';
import { METRIC_LABELS } from '../../data/initialData';
import { convertJumpValue, formatJumpMetric, JumpUnit } from '../../utils/units';
import { Zap, Edit3, ArrowUpRight, CheckCircle2, Circle, Sparkles, Plus, ChevronRight, Dumbbell, CalendarRange, Moon, Flame, BookOpen } from 'lucide-react';

interface HomeViewProps {
  userProfile: UserProfile;
  todayWorkout?: Workout;
  weeklySchedule?: WeeklyScheduleDay[];
  jumpRecords: JumpRecord[];
  onOpenEditWorkout: () => void;
  onOpenRecordJump: () => void;
  onSaveDailyNotes: (notes: string) => void;
  onToggleExercise: (workoutId: string, exerciseId: string) => void;
  onOpenScheduleTab?: () => void;
  onOpenExerciseCatalog?: () => void;
  onUpdateProfile?: (profile: UserProfile) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  userProfile,
  todayWorkout,
  weeklySchedule = [],
  jumpRecords,
  onOpenEditWorkout,
  onOpenRecordJump,
  onSaveDailyNotes,
  onToggleExercise,
  onOpenScheduleTab,
  onOpenExerciseCatalog,
  onUpdateProfile,
}) => {
  const [dailyNotes, setDailyNotes] = useState(todayWorkout?.notes || '');
  const [isNotesSaved, setIsNotesSaved] = useState(false);
  const [jumpUnit, setJumpUnit] = useState<JumpUnit>(userProfile.preferredJumpUnit || 'in');

  React.useEffect(() => {
    if (userProfile.preferredJumpUnit) {
      setJumpUnit(userProfile.preferredJumpUnit);
    }
  }, [userProfile.preferredJumpUnit]);

  const handleUnitToggle = (unit: JumpUnit) => {
    setJumpUnit(unit);
    if (onUpdateProfile) {
      onUpdateProfile({ ...userProfile, preferredJumpUnit: unit });
    }
  };

  // Today's day name (Monday, Tuesday, etc.)
  const daysOfWeek: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayDayName = daysOfWeek[new Date().getDay()];
  const todayScheduleDay = weeklySchedule.find((s) => s.day === todayDayName);

  // Calculate jump height growth & recent improvements for ALL metrics
  const getMetricGrowth = (mKey: string) => {
    const records = jumpRecords
      .filter((r) => r.metricType === mKey)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const latest = records[records.length - 1]?.value || 0;
    const initial = records[0]?.value || latest;
    const growth = Number((latest - initial).toFixed(1));
    return { latest, initial, growth };
  };

  const activeGrowthMetrics = userProfile.selectedMetrics.length > 0
    ? userProfile.selectedMetrics
    : (['standingVert', 'runningVert', 'standingHoriz', 'runningHoriz'] as const);

  const handleNotesChange = (val: string) => {
    setDailyNotes(val);
    setIsNotesSaved(false);
  };

  const handleSaveNotes = () => {
    onSaveDailyNotes(dailyNotes);
    setIsNotesSaved(true);
    setTimeout(() => setIsNotesSaved(false), 2000);
  };

  return (
    <div className="space-y-5 pb-20 pt-2 px-4 max-w-md mx-auto">
      {/* Athlete Daily Greeting & Focus */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest">DAILY CONTROL CENTER</span>
          </div>
          <span className="text-[11px] font-mono text-neutral-300">
            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </span>
        </div>

        <h1 className="text-xl font-bold font-display text-white">
          Ready to Train, {userProfile.name.split(' ')[0]}
        </h1>
        <p className="text-xs text-neutral-400 mt-0.5">
          {userProfile.sport} • {userProfile.experienceLevel} Athlete
        </p>

        {/* Clean summary of what the app wants the user to focus on today */}
        <div className="mt-3.5 bg-neutral-900 border border-neutral-800 rounded-xl p-3 flex items-start gap-2.5">
          <div className="p-1.5 rounded-lg bg-white text-black mt-0.5">
            <Zap className="w-3.5 h-3.5 stroke-[2.5]" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-white uppercase tracking-wider block font-display">
              Today's Focus
            </span>
            <p className="text-xs text-neutral-300 leading-snug mt-0.5">
              Maximize rate of force development during penultimate approach plant. Maintain 2-3 mins complete rest between maximal vertical jumps.
            </p>
          </div>
        </div>
      </div>

      {/* Growth Summary Grid for ALL Tracked Jump Metrics */}
      <div>
        <div className="flex items-center justify-between mb-2 px-1">
          <span className="text-[10px] font-bold font-mono text-neutral-400 uppercase tracking-wider">
            ATHLETE PROGRESSION SUMMARY
          </span>
          <div className="flex items-center gap-2">
            {/* Unit Conversion Button IN ↔ CM */}
            <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-lg p-0.5 text-[10px] font-mono">
              <button
                type="button"
                onClick={() => handleUnitToggle('in')}
                className={`px-2 py-0.5 rounded transition-colors font-bold cursor-pointer ${
                  jumpUnit === 'in' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
                }`}
              >
                IN
              </button>
              <button
                type="button"
                onClick={() => handleUnitToggle('cm')}
                className={`px-2 py-0.5 rounded transition-colors font-bold cursor-pointer ${
                  jumpUnit === 'cm' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
                }`}
              >
                CM
              </button>
            </div>
            <span className="text-[10px] text-neutral-400 font-mono">
              {activeGrowthMetrics.length} Metrics
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {activeGrowthMetrics.map((mKey) => {
            const { latest, initial, growth } = getMetricGrowth(mKey);
            const info = METRIC_LABELS[mKey];
            const isHoriz = mKey.includes('Horiz');

            const latestDisplay = latest > 0 ? formatJumpMetric(latest, jumpUnit, isHoriz) : '--';
            const growthVal = convertJumpValue(growth > 0 ? growth : 0, jumpUnit);
            const initialDisplay = initial > 0 ? formatJumpMetric(initial, jumpUnit, isHoriz) : '--';

            return (
              <div key={mKey} className="bg-neutral-950 border border-neutral-850 rounded-2xl p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider truncate">
                    {info?.short || mKey}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-white flex-shrink-0" />
                </div>
                <div className="mt-1.5">
                  <span className="text-lg font-bold font-mono text-white tracking-tight">
                    {latestDisplay}
                  </span>
                  <span className="text-[10px] font-mono text-neutral-400 block mt-0.5">
                    +{growthVal}{jumpUnit} overall
                  </span>
                </div>
                <div className="mt-1.5 pt-1.5 border-t border-neutral-900 text-[10px] text-neutral-400 truncate">
                  Baseline: {initialDisplay}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Workouts for Today */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2.5">
          <div>
            <div className="flex items-center gap-1.5 text-neutral-400">
              <Dumbbell className="w-3.5 h-3.5 text-white" />
              <span className="text-[10px] font-mono uppercase tracking-wider font-bold">
                {todayDayName.toUpperCase()}'S SCHEDULED ROUTINE
              </span>
            </div>
            <h2 className="text-sm font-bold font-display uppercase tracking-wider text-white mt-0.5">
              {todayScheduleDay ? todayScheduleDay.title : todayWorkout?.title || 'Daily Workout'}
            </h2>
          </div>

          {onOpenScheduleTab ? (
            <button
              onClick={onOpenScheduleTab}
              className="flex items-center gap-1 bg-white text-black hover:bg-neutral-200 text-xs font-bold px-2.5 py-1.5 rounded-lg transition-colors shadow-sm"
            >
              <CalendarRange className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Full Schedule</span>
            </button>
          ) : (
            <button
              onClick={onOpenEditWorkout}
              className="flex items-center gap-1 bg-neutral-900 hover:bg-neutral-800 text-white border border-neutral-800 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Workout</span>
            </button>
          )}
        </div>

        {todayScheduleDay && todayScheduleDay.isRestDay ? (
          <div className="py-4 text-center space-y-1 bg-neutral-900/40 rounded-xl border border-neutral-850 p-3">
            <Moon className="w-5 h-5 text-neutral-400 mx-auto" />
            <p className="text-xs font-semibold text-white">Designated Rest & Active Recovery Day</p>
            <p className="text-[11px] text-neutral-400">{todayScheduleDay.notes || 'Focus on CNS restoration, foam rolling, and mobility.'}</p>
          </div>
        ) : todayScheduleDay && todayScheduleDay.exercises.length > 0 ? (
          <div>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-[11px] font-mono text-neutral-400">
                {todayScheduleDay.category} • {todayScheduleDay.durationMinutes} mins
              </span>
              <span className="text-[10px] font-mono font-bold text-white bg-neutral-900 px-2 py-0.5 rounded border border-neutral-800">
                {todayScheduleDay.exercises.length} EXERCISES
              </span>
            </div>

            {/* Exercise checklist preview */}
            <div className="space-y-1.5">
              {todayScheduleDay.exercises.map((ex, idx) => (
                <div
                  key={ex.id || idx}
                  className="bg-neutral-900/60 hover:bg-neutral-900 border border-neutral-850 rounded-xl p-2.5 flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-4 h-4 rounded bg-white text-black font-extrabold text-[10px] flex items-center justify-center font-mono">
                      {idx + 1}
                    </div>
                    <span className="text-xs font-semibold text-neutral-200">
                      {ex.name}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-neutral-400">
                    {ex.sets} sets × {ex.reps} {ex.weight ? `• ${ex.weight}` : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : todayWorkout ? (
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-white font-display">
                {todayWorkout.title}
              </span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                todayWorkout.completed ? 'bg-white text-black border-white font-bold' : 'bg-neutral-900 text-neutral-300 border-neutral-800'
              }`}>
                {todayWorkout.completed ? 'COMPLETED' : 'IN PROGRESS'}
              </span>
            </div>

            {/* Warmup Routine Preview */}
            {todayWorkout.warmupSteps && todayWorkout.warmupSteps.length > 0 && (
              <div className="mb-2.5 bg-neutral-900/80 border border-neutral-850 rounded-xl p-2.5">
                <div className="flex items-center gap-1.5 mb-1 text-white">
                  <Flame className="w-3.5 h-3.5 text-white fill-white" />
                  <span className="text-[11px] font-bold font-display uppercase tracking-wider">
                    Pre-Workout Warmup ({todayWorkout.warmupSteps.length} steps)
                  </span>
                </div>
                <div className="space-y-1 pl-1">
                  {todayWorkout.warmupSteps.map((step, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-[11px] text-neutral-300 font-medium">
                      <span className="w-3.5 h-3.5 rounded-full bg-neutral-800 text-white font-mono text-[9px] flex items-center justify-center font-bold shrink-0">
                        {idx + 1}
                      </span>
                      <span className="truncate">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Exercise checklist preview */}
            <div className="space-y-1.5">
              {todayWorkout.exercises.map((ex) => (
                <div
                  key={ex.id}
                  onClick={() => onToggleExercise(todayWorkout.id, ex.id)}
                  className="bg-neutral-900/60 hover:bg-neutral-900 border border-neutral-850 rounded-xl p-2.5 flex items-center justify-between cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    {ex.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-white fill-white text-black stroke-[2.5]" />
                    ) : (
                      <Circle className="w-4 h-4 text-neutral-500" />
                    )}
                    <span className={`text-xs font-medium ${ex.completed ? 'line-through text-neutral-500' : 'text-neutral-200'}`}>
                      {ex.name}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-neutral-400">
                    {ex.sets} × {ex.reps}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="py-4 text-center">
            <p className="text-xs text-neutral-400">No workout assigned for today. Enjoy active recovery.</p>
          </div>
        )}

        {/* Notes & Catalog Buttons */}
        <div className="pt-2 border-t border-neutral-900 space-y-2">
          {onOpenExerciseCatalog && (
            <button
              onClick={onOpenExerciseCatalog}
              className="w-full py-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Browse Exercise Catalog to Add Protocols</span>
            </button>
          )}

          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
              Workout Notes
            </label>
            {isNotesSaved && (
              <span className="text-[10px] text-white font-mono font-semibold">Saved ✓</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={dailyNotes}
              onChange={(e) => handleNotesChange(e.target.value)}
              placeholder="Record ground contact feel, fatigue, or footwear..."
              className="flex-1 bg-black border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white"
            />
            <button
              onClick={handleSaveNotes}
              className="bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs font-semibold px-3 py-2 rounded-xl text-white transition-colors"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
=======
import React, { useState } from 'react';
import { UserProfile, Workout, JumpRecord, WeeklyScheduleDay, DayOfWeek } from '../../type';
import { METRIC_LABELS } from '../../data/initialData';
import { convertJumpValue, formatJumpMetric, JumpUnit } from '../../utils/units';
import { Zap, Edit3, ArrowUpRight, CheckCircle2, Circle, Sparkles, Plus, ChevronRight, Dumbbell, CalendarRange, Moon, Flame, BookOpen } from 'lucide-react';

interface HomeViewProps {
  userProfile: UserProfile;
  todayWorkout?: Workout;
  weeklySchedule?: WeeklyScheduleDay[];
  jumpRecords: JumpRecord[];
  onOpenEditWorkout: () => void;
  onOpenRecordJump: () => void;
  onSaveDailyNotes: (notes: string) => void;
  onToggleExercise: (workoutId: string, exerciseId: string) => void;
  onOpenScheduleTab?: () => void;
  onOpenExerciseCatalog?: () => void;
  onUpdateProfile?: (profile: UserProfile) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  userProfile,
  todayWorkout,
  weeklySchedule = [],
  jumpRecords,
  onOpenEditWorkout,
  onOpenRecordJump,
  onSaveDailyNotes,
  onToggleExercise,
  onOpenScheduleTab,
  onOpenExerciseCatalog,
  onUpdateProfile,
}) => {
  const [dailyNotes, setDailyNotes] = useState(todayWorkout?.notes || '');
  const [isNotesSaved, setIsNotesSaved] = useState(false);
  const [jumpUnit, setJumpUnit] = useState<JumpUnit>(userProfile.preferredJumpUnit || 'in');

  React.useEffect(() => {
    if (userProfile.preferredJumpUnit) {
      setJumpUnit(userProfile.preferredJumpUnit);
    }
  }, [userProfile.preferredJumpUnit]);

  const handleUnitToggle = (unit: JumpUnit) => {
    setJumpUnit(unit);
    if (onUpdateProfile) {
      onUpdateProfile({ ...userProfile, preferredJumpUnit: unit });
    }
  };

  // Today's day name (Monday, Tuesday, etc.)
  const daysOfWeek: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayDayName = daysOfWeek[new Date().getDay()];
  const todayScheduleDay = weeklySchedule.find((s) => s.day === todayDayName);

  // Calculate jump height growth & recent improvements for ALL metrics
  const getMetricGrowth = (mKey: string) => {
    const records = jumpRecords
      .filter((r) => r.metricType === mKey)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const latest = records[records.length - 1]?.value || 0;
    const initial = records[0]?.value || latest;
    const growth = Number((latest - initial).toFixed(1));
    return { latest, initial, growth };
  };

  const activeGrowthMetrics = userProfile.selectedMetrics.length > 0
    ? userProfile.selectedMetrics
    : (['standingVert', 'runningVert', 'standingHoriz', 'runningHoriz'] as const);

  const handleNotesChange = (val: string) => {
    setDailyNotes(val);
    setIsNotesSaved(false);
  };

  const handleSaveNotes = () => {
    onSaveDailyNotes(dailyNotes);
    setIsNotesSaved(true);
    setTimeout(() => setIsNotesSaved(false), 2000);
  };

  return (
    <div className="space-y-5 pb-20 pt-2 px-4 max-w-md mx-auto">
      {/* Athlete Daily Greeting & Focus */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest">DAILY CONTROL CENTER</span>
          </div>
          <span className="text-[11px] font-mono text-neutral-300">
            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </span>
        </div>

        <h1 className="text-xl font-bold font-display text-white">
          Ready to Train, {userProfile.name.split(' ')[0]}
        </h1>
        <p className="text-xs text-neutral-400 mt-0.5">
          {userProfile.sport} • {userProfile.experienceLevel} Athlete
        </p>

        {/* Clean summary of what the app wants the user to focus on today */}
        <div className="mt-3.5 bg-neutral-900 border border-neutral-800 rounded-xl p-3 flex items-start gap-2.5">
          <div className="p-1.5 rounded-lg bg-white text-black mt-0.5">
            <Zap className="w-3.5 h-3.5 stroke-[2.5]" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-white uppercase tracking-wider block font-display">
              Today's Focus
            </span>
            <p className="text-xs text-neutral-300 leading-snug mt-0.5">
              Maximize rate of force development during penultimate approach plant. Maintain 2-3 mins complete rest between maximal vertical jumps.
            </p>
          </div>
        </div>
      </div>

      {/* Growth Summary Grid for ALL Tracked Jump Metrics */}
      <div>
        <div className="flex items-center justify-between mb-2 px-1">
          <span className="text-[10px] font-bold font-mono text-neutral-400 uppercase tracking-wider">
            ATHLETE PROGRESSION SUMMARY
          </span>
          <div className="flex items-center gap-2">
            {/* Unit Conversion Button IN ↔ CM */}
            <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-lg p-0.5 text-[10px] font-mono">
              <button
                type="button"
                onClick={() => handleUnitToggle('in')}
                className={`px-2 py-0.5 rounded transition-colors font-bold cursor-pointer ${
                  jumpUnit === 'in' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
                }`}
              >
                IN
              </button>
              <button
                type="button"
                onClick={() => handleUnitToggle('cm')}
                className={`px-2 py-0.5 rounded transition-colors font-bold cursor-pointer ${
                  jumpUnit === 'cm' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
                }`}
              >
                CM
              </button>
            </div>
            <span className="text-[10px] text-neutral-400 font-mono">
              {activeGrowthMetrics.length} Metrics
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {activeGrowthMetrics.map((mKey) => {
            const { latest, initial, growth } = getMetricGrowth(mKey);
            const info = METRIC_LABELS[mKey];
            const isHoriz = mKey.includes('Horiz');

            const latestDisplay = latest > 0 ? formatJumpMetric(latest, jumpUnit, isHoriz) : '--';
            const growthVal = convertJumpValue(growth > 0 ? growth : 0, jumpUnit);
            const initialDisplay = initial > 0 ? formatJumpMetric(initial, jumpUnit, isHoriz) : '--';

            return (
              <div key={mKey} className="bg-neutral-950 border border-neutral-850 rounded-2xl p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider truncate">
                    {info?.short || mKey}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-white flex-shrink-0" />
                </div>
                <div className="mt-1.5">
                  <span className="text-lg font-bold font-mono text-white tracking-tight">
                    {latestDisplay}
                  </span>
                  <span className="text-[10px] font-mono text-neutral-400 block mt-0.5">
                    +{growthVal}{jumpUnit} overall
                  </span>
                </div>
                <div className="mt-1.5 pt-1.5 border-t border-neutral-900 text-[10px] text-neutral-400 truncate">
                  Baseline: {initialDisplay}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Workouts for Today */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2.5">
          <div>
            <div className="flex items-center gap-1.5 text-neutral-400">
              <Dumbbell className="w-3.5 h-3.5 text-white" />
              <span className="text-[10px] font-mono uppercase tracking-wider font-bold">
                {todayDayName.toUpperCase()}'S SCHEDULED ROUTINE
              </span>
            </div>
            <h2 className="text-sm font-bold font-display uppercase tracking-wider text-white mt-0.5">
              {todayScheduleDay ? todayScheduleDay.title : todayWorkout?.title || 'Daily Workout'}
            </h2>
          </div>

          {onOpenScheduleTab ? (
            <button
              onClick={onOpenScheduleTab}
              className="flex items-center gap-1 bg-white text-black hover:bg-neutral-200 text-xs font-bold px-2.5 py-1.5 rounded-lg transition-colors shadow-sm"
            >
              <CalendarRange className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Full Schedule</span>
            </button>
          ) : (
            <button
              onClick={onOpenEditWorkout}
              className="flex items-center gap-1 bg-neutral-900 hover:bg-neutral-800 text-white border border-neutral-800 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Workout</span>
            </button>
          )}
        </div>

        {todayScheduleDay && todayScheduleDay.isRestDay ? (
          <div className="py-4 text-center space-y-1 bg-neutral-900/40 rounded-xl border border-neutral-850 p-3">
            <Moon className="w-5 h-5 text-neutral-400 mx-auto" />
            <p className="text-xs font-semibold text-white">Designated Rest & Active Recovery Day</p>
            <p className="text-[11px] text-neutral-400">{todayScheduleDay.notes || 'Focus on CNS restoration, foam rolling, and mobility.'}</p>
          </div>
        ) : todayScheduleDay && todayScheduleDay.exercises.length > 0 ? (
          <div>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-[11px] font-mono text-neutral-400">
                {todayScheduleDay.category} • {todayScheduleDay.durationMinutes} mins
              </span>
              <span className="text-[10px] font-mono font-bold text-white bg-neutral-900 px-2 py-0.5 rounded border border-neutral-800">
                {todayScheduleDay.exercises.length} EXERCISES
              </span>
            </div>

            {/* Exercise checklist preview */}
            <div className="space-y-1.5">
              {todayScheduleDay.exercises.map((ex, idx) => (
                <div
                  key={ex.id || idx}
                  className="bg-neutral-900/60 hover:bg-neutral-900 border border-neutral-850 rounded-xl p-2.5 flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-4 h-4 rounded bg-white text-black font-extrabold text-[10px] flex items-center justify-center font-mono">
                      {idx + 1}
                    </div>
                    <span className="text-xs font-semibold text-neutral-200">
                      {ex.name}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-neutral-400">
                    {ex.sets} sets × {ex.reps} {ex.weight ? `• ${ex.weight}` : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : todayWorkout ? (
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-white font-display">
                {todayWorkout.title}
              </span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                todayWorkout.completed ? 'bg-white text-black border-white font-bold' : 'bg-neutral-900 text-neutral-300 border-neutral-800'
              }`}>
                {todayWorkout.completed ? 'COMPLETED' : 'IN PROGRESS'}
              </span>
            </div>

            {/* Warmup Routine Preview */}
            {todayWorkout.warmupSteps && todayWorkout.warmupSteps.length > 0 && (
              <div className="mb-2.5 bg-neutral-900/80 border border-neutral-850 rounded-xl p-2.5">
                <div className="flex items-center gap-1.5 mb-1 text-white">
                  <Flame className="w-3.5 h-3.5 text-white fill-white" />
                  <span className="text-[11px] font-bold font-display uppercase tracking-wider">
                    Pre-Workout Warmup ({todayWorkout.warmupSteps.length} steps)
                  </span>
                </div>
                <div className="space-y-1 pl-1">
                  {todayWorkout.warmupSteps.map((step, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-[11px] text-neutral-300 font-medium">
                      <span className="w-3.5 h-3.5 rounded-full bg-neutral-800 text-white font-mono text-[9px] flex items-center justify-center font-bold shrink-0">
                        {idx + 1}
                      </span>
                      <span className="truncate">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Exercise checklist preview */}
            <div className="space-y-1.5">
              {todayWorkout.exercises.map((ex) => (
                <div
                  key={ex.id}
                  onClick={() => onToggleExercise(todayWorkout.id, ex.id)}
                  className="bg-neutral-900/60 hover:bg-neutral-900 border border-neutral-850 rounded-xl p-2.5 flex items-center justify-between cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    {ex.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-white fill-white text-black stroke-[2.5]" />
                    ) : (
                      <Circle className="w-4 h-4 text-neutral-500" />
                    )}
                    <span className={`text-xs font-medium ${ex.completed ? 'line-through text-neutral-500' : 'text-neutral-200'}`}>
                      {ex.name}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-neutral-400">
                    {ex.sets} × {ex.reps}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="py-4 text-center">
            <p className="text-xs text-neutral-400">No workout assigned for today. Enjoy active recovery.</p>
          </div>
        )}

        {/* Notes & Catalog Buttons */}
        <div className="pt-2 border-t border-neutral-900 space-y-2">
          {onOpenExerciseCatalog && (
            <button
              onClick={onOpenExerciseCatalog}
              className="w-full py-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Browse Exercise Catalog to Add Protocols</span>
            </button>
          )}

          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
              Workout Notes
            </label>
            {isNotesSaved && (
              <span className="text-[10px] text-white font-mono font-semibold">Saved ✓</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={dailyNotes}
              onChange={(e) => handleNotesChange(e.target.value)}
              placeholder="Record ground contact feel, fatigue, or footwear..."
              className="flex-1 bg-black border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white"
            />
            <button
              onClick={handleSaveNotes}
              className="bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs font-semibold px-3 py-2 rounded-xl text-white transition-colors"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
};