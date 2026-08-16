<<<<<<< HEAD
import React, { useState } from 'react';
import { Workout, JumpRecord, UserProfile, HabitLog, CommunityPost, WeeklyScheduleDay, DayOfWeek } from '../../type';
import { defaultWeeklySchedule } from '../../data/initialData';
import { ChevronLeft, ChevronRight, CheckCircle2, Trophy, XCircle, Plus, Calendar as CalendarIcon, Clock, Moon, Utensils, Sparkles, Shield, Lock, Save, Edit2, Share2, Check, Search, X } from 'lucide-react';
import { ShareLogModal } from '../modals/ShareLogModal';

interface CalendarViewProps {
  userProfile: UserProfile;
  workouts: Workout[];
  weeklySchedule?: WeeklyScheduleDay[];
  jumpRecords: JumpRecord[];
  habitLogs: HabitLog[];
  onSelectDate: (dateStr: string) => void;
  onOpenRecordJumpForDate: (dateStr: string) => void;
  onSaveWorkout?: (workout: Workout) => void;
  onSaveHabitLog?: (log: HabitLog) => void;
  onUpdateUserProfile?: (profile: UserProfile) => void;
  onShareToCommunity?: (postData: Partial<CommunityPost>) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  userProfile,
  workouts,
  weeklySchedule = defaultWeeklySchedule,
  jumpRecords,
  habitLogs,
  onOpenRecordJumpForDate,
  onSaveWorkout,
  onSaveHabitLog,
  onUpdateUserProfile,
  onShareToCommunity,
}) => {
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(new Date());
  const [selectedDayStr, setSelectedDayStr] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [searchQuery, setSearchQuery] = useState('');

  // Local state for food accessible inputs
  const [foodInput, setFoodInput] = useState('');
  const [accessibleFoods, setAccessibleFoods] = useState<string[]>(
    userProfile.accessibleFoods || ['Eggs', 'Oats', 'Chicken Breast', 'Rice', 'Bananas', 'Milk', 'Peanut Butter', 'Greek Yogurt', 'Almonds']
  );
  const [isGeneratingRoutine, setIsGeneratingRoutine] = useState(false);
  const [generatedRoutine, setGeneratedRoutine] = useState<string | null>(null);

  // Edit states for Sleep & Nutrition
  const [isEditingSleepNutrition, setIsEditingSleepNutrition] = useState(false);

  // Share Modal state
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareModalText, setShareModalText] = useState('');

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();

  // Helper date functions
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 = Sunday

  const prevMonth = () => {
    setCurrentMonthDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonthDate(new Date(year, month + 1, 1));
  };

  const monthName = currentMonthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Map workouts and jump records by date YYYY-MM-DD
  const workoutsByDate: Record<string, Workout> = {};
  workouts.forEach((w) => {
    workoutsByDate[w.date] = w;
  });

  const testsByDate: Record<string, JumpRecord[]> = {};
  jumpRecords.forEach((j) => {
    if (!testsByDate[j.date]) testsByDate[j.date] = [];
    testsByDate[j.date].push(j);
  });

  const habitLogsByDate: Record<string, HabitLog> = {};
  habitLogs.forEach((h) => {
    habitLogsByDate[h.date] = h;
  });

  const selectedWorkout = workoutsByDate[selectedDayStr];
  const selectedTests = testsByDate[selectedDayStr] || [];
  const selectedHabitLog: HabitLog = habitLogsByDate[selectedDayStr] || {
    date: selectedDayStr,
    sleepHours: 7.5,
    sleepQuality: 'Good',
    nutritionCalories: 2800,
    proteinGrams: 180,
    hydrationLiters: 3.5,
    sleepTargetMet: true,
    nutritionTargetMet: true,
    customNutritionRoutine: undefined,
  };

  const [editSleep, setEditSleep] = useState(selectedHabitLog.sleepHours);
  const [editSleepQuality, setEditSleepQuality] = useState(selectedHabitLog.sleepQuality);
  const [editCalories, setEditCalories] = useState(selectedHabitLog.nutritionCalories);
  const [editProtein, setEditProtein] = useState(selectedHabitLog.proteinGrams);

  const handleSaveDaySleepNutrition = () => {
    const updatedLog: HabitLog = {
      ...selectedHabitLog,
      sleepHours: Number(editSleep) || 7.0,
      sleepQuality: editSleepQuality,
      nutritionCalories: Number(editCalories) || 2500,
      proteinGrams: Number(editProtein) || 150,
      sleepTargetMet: Number(editSleep) >= 7.5,
      nutritionTargetMet: Number(editCalories) >= 2600 && Number(editProtein) >= 160,
      customNutritionRoutine: generatedRoutine || selectedHabitLog.customNutritionRoutine,
    };

    if (onSaveHabitLog) {
      onSaveHabitLog(updatedLog);
    }
    setIsEditingSleepNutrition(false);
  };

  const handleAddFood = () => {
    if (!foodInput.trim()) return;
    const food = foodInput.trim();
    if (!accessibleFoods.includes(food)) {
      const updated = [...accessibleFoods, food];
      setAccessibleFoods(updated);
      if (onUpdateUserProfile) {
        onUpdateUserProfile({ ...userProfile, accessibleFoods: updated });
      }
    }
    setFoodInput('');
  };

  const handleRemoveFood = (food: string) => {
    const updated = accessibleFoods.filter((f) => f !== food);
    setAccessibleFoods(updated);
    if (onUpdateUserProfile) {
      onUpdateUserProfile({ ...userProfile, accessibleFoods: updated });
    }
  };

  const handleGenerateAccessibleNutritionRoutine = () => {
    if (accessibleFoods.length === 0) return;
    setIsGeneratingRoutine(true);

    setTimeout(() => {
      const foodsList = accessibleFoods.join(', ');
      const routine = `⚡ JUMP-FORGE PRO ATHLETE NUTRITION ROUTINE
(Generated using your accessible foods: ${foodsList})

• MEAL 1 (POWER BREAKFAST):
  3-4 Scrambled Eggs paired with Oats cooked in Milk. Add 1 sliced Banana & 1 tbsp Peanut Butter for slow-release muscle glycogen.

• MEAL 2 (PRE-WORKOUT JUMP FUEL - 90 Mins Before Training):
  Greek Yogurt or Milk with 1 Banana & Almonds. Light on digestion to maximize CNS elasticity and explosive power.

• MEAL 3 (POST-WORKOUT RECOVERY):
  Grilled Chicken Breast with 1.5 cups Cooked Rice. Ensures instant muscle protein synthesis and replenishes leg muscle glycogen stores.

• MEAL 4 (NIGHT CNS & REPAIR):
  Remaining Eggs/Chicken or Greek Yogurt with Almonds. High protein to sustain overnight growth hormone release during deep sleep.`;

      setGeneratedRoutine(routine);
      setIsGeneratingRoutine(false);

      if (onSaveHabitLog) {
        onSaveHabitLog({
          ...selectedHabitLog,
          customNutritionRoutine: routine,
        });
      }
    }, 600);
  };

  const daysGrid = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    daysGrid.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const formattedMonth = String(month + 1).padStart(2, '0');
    const formattedDay = String(day).padStart(2, '0');
    const dateStr = `${year}-${formattedMonth}-${formattedDay}`;
    daysGrid.push({ day, dateStr });
  }

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-4 pb-20 pt-2 px-4 max-w-md mx-auto">
      {/* Title & Month Navigation */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-display uppercase tracking-wider text-white">
            Training Calendar
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">Month view of completed sessions & tests</p>
        </div>

        <div className="flex items-center gap-1 bg-neutral-950 border border-neutral-850 rounded-xl p-1">
          <button
            onClick={prevMonth}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono font-bold text-white px-2 uppercase min-w-[100px] text-center">
            {monthName}
          </span>
          <button
            onClick={nextMonth}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* SEARCH BAR FOR WORKOUTS */}
      <div className="relative">
        <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search workouts by title, category, or exercise..."
          className="w-full bg-neutral-950 border border-neutral-850 rounded-xl pl-9 pr-9 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-neutral-700 font-mono"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* SEARCH RESULTS OVERLAY */}
      {searchQuery.trim() !== '' && (
        <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-3 shadow-xl space-y-2 max-h-60 overflow-y-auto">
          <div className="flex justify-between items-center text-[10px] font-mono text-neutral-400 uppercase font-bold border-b border-neutral-900 pb-1.5">
            <span>Search Results</span>
            <span>
              {
                workouts.filter((w) => {
                  const q = searchQuery.toLowerCase();
                  const matchTitle = w.title.toLowerCase().includes(q);
                  const matchCat = w.category.toLowerCase().includes(q);
                  const matchNotes = w.notes?.toLowerCase().includes(q);
                  const matchEx = w.exercises?.some((e) => e.name.toLowerCase().includes(q));
                  return matchTitle || matchCat || matchNotes || matchEx;
                }).length
              }{' '}
              Found
            </span>
          </div>

          {workouts
            .filter((w) => {
              const q = searchQuery.toLowerCase();
              const matchTitle = w.title.toLowerCase().includes(q);
              const matchCat = w.category.toLowerCase().includes(q);
              const matchNotes = w.notes?.toLowerCase().includes(q);
              const matchEx = w.exercises?.some((e) => e.name.toLowerCase().includes(q));
              return matchTitle || matchCat || matchNotes || matchEx;
            })
            .map((w) => (
              <button
                key={w.id}
                onClick={() => {
                  setSelectedDayStr(w.date);
                  // Update month view to match selected workout's month
                  if (w.date) {
                    const parts = w.date.split('-');
                    if (parts.length === 3) {
                      setCurrentMonthDate(new Date(Number(parts[0]), Number(parts[1]) - 1, 1));
                    }
                  }
                  setSearchQuery('');
                }}
                className="w-full text-left bg-neutral-900/80 hover:bg-neutral-850 p-2.5 rounded-xl border border-neutral-800 transition-colors flex items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white font-display">{w.title}</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300">
                      {w.category}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-neutral-400 block mt-0.5">
                    📅 {w.date} • {w.durationMinutes} mins • {w.completed ? 'Completed ✓' : 'Scheduled'}
                  </span>
                </div>
                <span className="text-[10px] font-mono font-bold text-white bg-black px-2 py-1 rounded border border-neutral-800 shrink-0">
                  Select
                </span>
              </button>
            ))}
        </div>
      )}

      {/* Calendar Grid Header */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-3 shadow-xl">
        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((dayLabel, idx) => (
            <span key={idx} className="text-[10px] font-mono text-neutral-400 font-bold uppercase">
              {dayLabel}
            </span>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1">
          {daysGrid.map((item, idx) => {
            if (!item) {
              return <div key={`empty-${idx}`} className="h-11 rounded-lg bg-transparent" />;
            }

            const { day, dateStr } = item;
            const workout = workoutsByDate[dateStr];
            const tests = testsByDate[dateStr];
            const isSelected = selectedDayStr === dateStr;
            const isToday = todayStr === dateStr;

            const isPast = new Date(dateStr) < new Date(todayStr);
            const isWorkoutCompleted = workout && workout.completed;
            const isWorkoutMissed = workout && !workout.completed && isPast;
            const hasTestRecorded = tests && tests.length > 0;

            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDayStr(dateStr)}
                className={`h-11 rounded-xl p-1 flex flex-col items-center justify-between transition-all border relative ${
                  isSelected
                    ? 'bg-white text-black border-white font-bold shadow-md'
                    : isToday
                    ? 'bg-neutral-900 text-white border-neutral-700'
                    : 'bg-black text-neutral-300 border-neutral-900 hover:border-neutral-800'
                }`}
              >
                <span className={`text-xs font-mono ${isSelected ? 'text-black font-extrabold' : ''}`}>
                  {day}
                </span>

                {/* Day status indicators */}
                <div className="flex items-center justify-center gap-1 my-0.5">
                  {hasTestRecorded && (
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-black' : 'bg-white'
                      }`}
                      title="Jump test recorded"
                    />
                  )}
                  {isWorkoutCompleted && (
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-neutral-800' : 'bg-neutral-300'
                      }`}
                      title="Workout completed"
                    />
                  )}
                  {isWorkoutMissed && (
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-neutral-400' : 'bg-neutral-600'
                      }`}
                      title="Workout missed"
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-3 pt-2.5 border-t border-neutral-900 flex items-center justify-around text-[10px] text-neutral-400 font-mono">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-white" />
            <span>Test Recorded</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-neutral-400" />
            <span>Workout Done</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-neutral-700" />
            <span>Missed</span>
          </div>
        </div>
      </div>

      {/* Selected Day Inspector */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 space-y-3 shadow-xl">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2">
          <div>
            <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">
              Day Inspector
            </span>
            <h2 className="text-sm font-bold font-display text-white">
              {new Date(selectedDayStr + 'T00:00:00').toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
              })}
            </h2>
          </div>
          <button
            onClick={() => onOpenRecordJumpForDate(selectedDayStr)}
            className="flex items-center gap-1 text-xs bg-white text-black font-semibold px-2.5 py-1.5 rounded-lg hover:bg-neutral-200 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Log Jump</span>
          </button>
        </div>

        {/* Workout for selected day */}
        <div className="space-y-2">
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
            Scheduled Session & Exercises
          </span>
          {selectedWorkout ? (
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 space-y-3">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                <div>
                  <span className="text-xs font-bold text-white font-display block">
                    {selectedWorkout.title}
                  </span>
                  <span className="text-[11px] text-neutral-400">
                    {selectedWorkout.category} • {selectedWorkout.durationMinutes} mins
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const newCompleted = !selectedWorkout.completed;
                    const updated: Workout = {
                      ...selectedWorkout,
                      completed: newCompleted,
                      exercises: selectedWorkout.exercises.map((e) => ({ ...e, completed: newCompleted })),
                    };
                    if (onSaveWorkout) onSaveWorkout(updated);
                  }}
                  className={`text-[10px] font-mono px-2.5 py-1 rounded-lg font-bold border transition-colors cursor-pointer flex items-center gap-1 ${
                    selectedWorkout.completed
                      ? 'bg-white text-black border-white hover:bg-neutral-200'
                      : 'bg-black text-neutral-300 border-neutral-700 hover:border-white'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{selectedWorkout.completed ? 'COMPLETED ✓' : 'MARK COMPLETED'}</span>
                </button>
              </div>

              {/* Exercises List */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] font-mono text-neutral-400 uppercase block">
                  Workout Exercises ({selectedWorkout.exercises.filter((e) => e.completed).length}/{selectedWorkout.exercises.length} Done):
                </span>
                {selectedWorkout.exercises.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => {
                      const updatedExs = selectedWorkout.exercises.map((e) =>
                        e.id === ex.id ? { ...e, completed: !e.completed } : e
                      );
                      const allDone = updatedExs.every((e) => e.completed);
                      const updated: Workout = {
                        ...selectedWorkout,
                        exercises: updatedExs,
                        completed: allDone,
                      };
                      if (onSaveWorkout) onSaveWorkout(updated);
                    }}
                    className={`w-full p-2 rounded-lg text-xs flex items-center justify-between border transition-all cursor-pointer ${
                      ex.completed
                        ? 'bg-neutral-850/80 border-neutral-700 text-neutral-200 line-through'
                        : 'bg-black border-neutral-800 text-white hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                          ex.completed ? 'bg-white border-white text-black' : 'border-neutral-700 bg-neutral-900'
                        }`}
                      >
                        {ex.completed && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className="font-medium text-left">{ex.name}</span>
                    </div>
                    <span className="text-[10px] font-mono text-neutral-400">
                      {ex.sets} x {ex.reps}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            (() => {
              // Find corresponding schedule day for selectedDayStr
              const selectedDateObj = new Date(selectedDayStr + 'T00:00:00');
              const dayOfWeekNames: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
              const dayName = dayOfWeekNames[selectedDateObj.getDay()];
              const matchedSchedule = weeklySchedule.find((s) => s.day === dayName) || weeklySchedule[0];

              return (
                <div className="bg-neutral-900/60 border border-neutral-800 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-neutral-400 uppercase block">Scheduled for {dayName}</span>
                      <span className="text-xs font-bold text-white font-display block">
                        {matchedSchedule.title}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-neutral-400">
                      {matchedSchedule.durationMinutes} mins
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const newWorkout: Workout = {
                        id: `w-${selectedDayStr}`,
                        date: selectedDayStr,
                        title: matchedSchedule.title,
                        category: matchedSchedule.category,
                        durationMinutes: matchedSchedule.durationMinutes,
                        completed: true,
                        notes: matchedSchedule.notes,
                        exercises: (matchedSchedule.exercises || []).map((e) => ({ ...e, completed: true })),
                        warmupSteps: matchedSchedule.warmupSteps,
                      };
                      if (onSaveWorkout) onSaveWorkout(newWorkout);
                    }}
                    className="w-full py-2 bg-white text-black hover:bg-neutral-200 rounded-xl text-xs font-bold font-display flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Log & Mark Completed for {selectedDayStr}</span>
                  </button>
                </div>
              );
            })()
          )}
        </div>

        {/* Tests recorded for selected day */}
        <div className="space-y-2 pt-1">
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
            Recorded Jump Tests ({selectedTests.length})
          </span>
          {selectedTests.length > 0 ? (
            selectedTests.map((t) => (
              <div key={t.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-white" />
                  <div>
                    <span className="text-xs font-bold text-white block uppercase">
                      {t.metricType}
                    </span>
                    <span className="text-[11px] text-neutral-400">{t.notes}</span>
                  </div>
                </div>
                <span className="text-base font-bold font-mono text-white">
                  {t.value}"
                </span>
              </div>
            ))
          ) : (
            <div className="bg-neutral-900/40 border border-neutral-850 rounded-xl p-3 text-center">
              <span className="text-xs text-neutral-400">No jump tests recorded on this date.</span>
            </div>
          )}
        </div>

        {/* Sleep & Nutrition for Selected Day */}
        <div className="space-y-3 pt-2 border-t border-neutral-900">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
              Sleep & Daily Recovery Metrics
            </span>
            {!isEditingSleepNutrition ? (
              <button
                onClick={() => setIsEditingSleepNutrition(true)}
                className="text-[11px] font-semibold text-neutral-300 hover:text-white flex items-center gap-1"
              >
                <Edit2 className="w-3 h-3" />
                <span>Log/Edit</span>
              </button>
            ) : (
              <button
                onClick={handleSaveDaySleepNutrition}
                className="text-[11px] font-bold text-black bg-white px-2.5 py-1 rounded-lg flex items-center gap-1"
              >
                <Save className="w-3 h-3" />
                <span>Save Log</span>
              </button>
            )}
          </div>

          {!isEditingSleepNutrition ? (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Moon className="w-4 h-4 text-white" />
                    <div>
                      <span className="text-[10px] font-mono text-neutral-400 uppercase block">Sleep Duration</span>
                      <span className="text-xs font-bold text-white font-mono">
                        {selectedHabitLog.sleepHours} hrs ({selectedHabitLog.sleepQuality})
                      </span>
                    </div>
                  </div>
                  {selectedHabitLog.sleepTargetMet && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                  )}
                </div>

                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-white" />
                    <div>
                      <span className="text-[10px] font-mono text-neutral-400 uppercase block">Nutrition & Fuel</span>
                      <span className="text-xs font-bold text-white font-mono">
                        {selectedHabitLog.nutritionCalories} kcal • {selectedHabitLog.proteinGrams}g
                      </span>
                    </div>
                  </div>
                  {selectedHabitLog.nutritionTargetMet && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                  )}
                </div>
              </div>

              {/* Share to Community Button */}
              {onShareToCommunity && (
                <button
                  type="button"
                  onClick={() => {
                    const text = `🥗 Logged recovery & nutrition for ${selectedDayStr}: ${selectedHabitLog.sleepHours} hrs sleep (${selectedHabitLog.sleepQuality}) & ${selectedHabitLog.nutritionCalories} kcal fuel with ${selectedHabitLog.proteinGrams}g protein!`;
                    setShareModalText(text);
                    setIsShareModalOpen(true);
                  }}
                  className="w-full py-2.5 mt-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
                >
                  <Share2 className="w-3.5 h-3.5 text-white" />
                  <span>Share Recovery & Nutrition Log to Community</span>
                </button>
              )}
            </>
          ) : (
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">
                    Sleep Hours
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={editSleep}
                    onChange={(e) => setEditSleep(Number(e.target.value))}
                    className="w-full bg-black border border-neutral-800 rounded-lg p-2 text-white font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">
                    Sleep Quality
                  </label>
                  <select
                    value={editSleepQuality}
                    onChange={(e) => setEditSleepQuality(e.target.value as any)}
                    className="w-full bg-black border border-neutral-800 rounded-lg p-2 text-white text-xs"
                  >
                    <option value="Optimal">Optimal</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                    <option value="Poor">Poor</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">
                    Calories (kcal)
                  </label>
                  <input
                    type="number"
                    value={editCalories}
                    onChange={(e) => setEditCalories(Number(e.target.value))}
                    className="w-full bg-black border border-neutral-800 rounded-lg p-2 text-white font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">
                    Protein (grams)
                  </label>
                  <input
                    type="number"
                    value={editProtein}
                    onChange={(e) => setEditProtein(Number(e.target.value))}
                    className="w-full bg-black border border-neutral-800 rounded-lg p-2 text-white font-mono text-xs"
                  />
                </div>
              </div>
            </div>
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
    </div>
  );
=======
import React, { useState } from 'react';
import { Workout, JumpRecord, UserProfile, HabitLog, CommunityPost, WeeklyScheduleDay, DayOfWeek } from '../../type';
import { defaultWeeklySchedule } from '../../data/initialData';
import { ChevronLeft, ChevronRight, CheckCircle2, Trophy, XCircle, Plus, Calendar as CalendarIcon, Clock, Moon, Utensils, Sparkles, Shield, Lock, Save, Edit2, Share2, Check, Search, X } from 'lucide-react';
import { ShareLogModal } from '../modals/ShareLogModal';

interface CalendarViewProps {
  userProfile: UserProfile;
  workouts: Workout[];
  weeklySchedule?: WeeklyScheduleDay[];
  jumpRecords: JumpRecord[];
  habitLogs: HabitLog[];
  onSelectDate: (dateStr: string) => void;
  onOpenRecordJumpForDate: (dateStr: string) => void;
  onSaveWorkout?: (workout: Workout) => void;
  onSaveHabitLog?: (log: HabitLog) => void;
  onUpdateUserProfile?: (profile: UserProfile) => void;
  onShareToCommunity?: (postData: Partial<CommunityPost>) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  userProfile,
  workouts,
  weeklySchedule = defaultWeeklySchedule,
  jumpRecords,
  habitLogs,
  onOpenRecordJumpForDate,
  onSaveWorkout,
  onSaveHabitLog,
  onUpdateUserProfile,
  onShareToCommunity,
}) => {
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(new Date());
  const [selectedDayStr, setSelectedDayStr] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [searchQuery, setSearchQuery] = useState('');

  // Local state for food accessible inputs
  const [foodInput, setFoodInput] = useState('');
  const [accessibleFoods, setAccessibleFoods] = useState<string[]>(
    userProfile.accessibleFoods || ['Eggs', 'Oats', 'Chicken Breast', 'Rice', 'Bananas', 'Milk', 'Peanut Butter', 'Greek Yogurt', 'Almonds']
  );
  const [isGeneratingRoutine, setIsGeneratingRoutine] = useState(false);
  const [generatedRoutine, setGeneratedRoutine] = useState<string | null>(null);

  // Edit states for Sleep & Nutrition
  const [isEditingSleepNutrition, setIsEditingSleepNutrition] = useState(false);

  // Share Modal state
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareModalText, setShareModalText] = useState('');

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();

  // Helper date functions
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 = Sunday

  const prevMonth = () => {
    setCurrentMonthDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonthDate(new Date(year, month + 1, 1));
  };

  const monthName = currentMonthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Map workouts and jump records by date YYYY-MM-DD
  const workoutsByDate: Record<string, Workout> = {};
  workouts.forEach((w) => {
    workoutsByDate[w.date] = w;
  });

  const testsByDate: Record<string, JumpRecord[]> = {};
  jumpRecords.forEach((j) => {
    if (!testsByDate[j.date]) testsByDate[j.date] = [];
    testsByDate[j.date].push(j);
  });

  const habitLogsByDate: Record<string, HabitLog> = {};
  habitLogs.forEach((h) => {
    habitLogsByDate[h.date] = h;
  });

  const selectedWorkout = workoutsByDate[selectedDayStr];
  const selectedTests = testsByDate[selectedDayStr] || [];
  const selectedHabitLog: HabitLog = habitLogsByDate[selectedDayStr] || {
    date: selectedDayStr,
    sleepHours: 7.5,
    sleepQuality: 'Good',
    nutritionCalories: 2800,
    proteinGrams: 180,
    hydrationLiters: 3.5,
    sleepTargetMet: true,
    nutritionTargetMet: true,
    customNutritionRoutine: undefined,
  };

  const [editSleep, setEditSleep] = useState(selectedHabitLog.sleepHours);
  const [editSleepQuality, setEditSleepQuality] = useState(selectedHabitLog.sleepQuality);
  const [editCalories, setEditCalories] = useState(selectedHabitLog.nutritionCalories);
  const [editProtein, setEditProtein] = useState(selectedHabitLog.proteinGrams);

  const handleSaveDaySleepNutrition = () => {
    const updatedLog: HabitLog = {
      ...selectedHabitLog,
      sleepHours: Number(editSleep) || 7.0,
      sleepQuality: editSleepQuality,
      nutritionCalories: Number(editCalories) || 2500,
      proteinGrams: Number(editProtein) || 150,
      sleepTargetMet: Number(editSleep) >= 7.5,
      nutritionTargetMet: Number(editCalories) >= 2600 && Number(editProtein) >= 160,
      customNutritionRoutine: generatedRoutine || selectedHabitLog.customNutritionRoutine,
    };

    if (onSaveHabitLog) {
      onSaveHabitLog(updatedLog);
    }
    setIsEditingSleepNutrition(false);
  };

  const handleAddFood = () => {
    if (!foodInput.trim()) return;
    const food = foodInput.trim();
    if (!accessibleFoods.includes(food)) {
      const updated = [...accessibleFoods, food];
      setAccessibleFoods(updated);
      if (onUpdateUserProfile) {
        onUpdateUserProfile({ ...userProfile, accessibleFoods: updated });
      }
    }
    setFoodInput('');
  };

  const handleRemoveFood = (food: string) => {
    const updated = accessibleFoods.filter((f) => f !== food);
    setAccessibleFoods(updated);
    if (onUpdateUserProfile) {
      onUpdateUserProfile({ ...userProfile, accessibleFoods: updated });
    }
  };

  const handleGenerateAccessibleNutritionRoutine = () => {
    if (accessibleFoods.length === 0) return;
    setIsGeneratingRoutine(true);

    setTimeout(() => {
      const foodsList = accessibleFoods.join(', ');
      const routine = `⚡ JUMP-FORGE PRO ATHLETE NUTRITION ROUTINE
(Generated using your accessible foods: ${foodsList})

• MEAL 1 (POWER BREAKFAST):
  3-4 Scrambled Eggs paired with Oats cooked in Milk. Add 1 sliced Banana & 1 tbsp Peanut Butter for slow-release muscle glycogen.

• MEAL 2 (PRE-WORKOUT JUMP FUEL - 90 Mins Before Training):
  Greek Yogurt or Milk with 1 Banana & Almonds. Light on digestion to maximize CNS elasticity and explosive power.

• MEAL 3 (POST-WORKOUT RECOVERY):
  Grilled Chicken Breast with 1.5 cups Cooked Rice. Ensures instant muscle protein synthesis and replenishes leg muscle glycogen stores.

• MEAL 4 (NIGHT CNS & REPAIR):
  Remaining Eggs/Chicken or Greek Yogurt with Almonds. High protein to sustain overnight growth hormone release during deep sleep.`;

      setGeneratedRoutine(routine);
      setIsGeneratingRoutine(false);

      if (onSaveHabitLog) {
        onSaveHabitLog({
          ...selectedHabitLog,
          customNutritionRoutine: routine,
        });
      }
    }, 600);
  };

  const daysGrid = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    daysGrid.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const formattedMonth = String(month + 1).padStart(2, '0');
    const formattedDay = String(day).padStart(2, '0');
    const dateStr = `${year}-${formattedMonth}-${formattedDay}`;
    daysGrid.push({ day, dateStr });
  }

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-4 pb-20 pt-2 px-4 max-w-md mx-auto">
      {/* Title & Month Navigation */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-display uppercase tracking-wider text-white">
            Training Calendar
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">Month view of completed sessions & tests</p>
        </div>

        <div className="flex items-center gap-1 bg-neutral-950 border border-neutral-850 rounded-xl p-1">
          <button
            onClick={prevMonth}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono font-bold text-white px-2 uppercase min-w-[100px] text-center">
            {monthName}
          </span>
          <button
            onClick={nextMonth}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* SEARCH BAR FOR WORKOUTS */}
      <div className="relative">
        <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search workouts by title, category, or exercise..."
          className="w-full bg-neutral-950 border border-neutral-850 rounded-xl pl-9 pr-9 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-neutral-700 font-mono"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* SEARCH RESULTS OVERLAY */}
      {searchQuery.trim() !== '' && (
        <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-3 shadow-xl space-y-2 max-h-60 overflow-y-auto">
          <div className="flex justify-between items-center text-[10px] font-mono text-neutral-400 uppercase font-bold border-b border-neutral-900 pb-1.5">
            <span>Search Results</span>
            <span>
              {
                workouts.filter((w) => {
                  const q = searchQuery.toLowerCase();
                  const matchTitle = w.title.toLowerCase().includes(q);
                  const matchCat = w.category.toLowerCase().includes(q);
                  const matchNotes = w.notes?.toLowerCase().includes(q);
                  const matchEx = w.exercises?.some((e) => e.name.toLowerCase().includes(q));
                  return matchTitle || matchCat || matchNotes || matchEx;
                }).length
              }{' '}
              Found
            </span>
          </div>

          {workouts
            .filter((w) => {
              const q = searchQuery.toLowerCase();
              const matchTitle = w.title.toLowerCase().includes(q);
              const matchCat = w.category.toLowerCase().includes(q);
              const matchNotes = w.notes?.toLowerCase().includes(q);
              const matchEx = w.exercises?.some((e) => e.name.toLowerCase().includes(q));
              return matchTitle || matchCat || matchNotes || matchEx;
            })
            .map((w) => (
              <button
                key={w.id}
                onClick={() => {
                  setSelectedDayStr(w.date);
                  // Update month view to match selected workout's month
                  if (w.date) {
                    const parts = w.date.split('-');
                    if (parts.length === 3) {
                      setCurrentMonthDate(new Date(Number(parts[0]), Number(parts[1]) - 1, 1));
                    }
                  }
                  setSearchQuery('');
                }}
                className="w-full text-left bg-neutral-900/80 hover:bg-neutral-850 p-2.5 rounded-xl border border-neutral-800 transition-colors flex items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white font-display">{w.title}</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300">
                      {w.category}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-neutral-400 block mt-0.5">
                    📅 {w.date} • {w.durationMinutes} mins • {w.completed ? 'Completed ✓' : 'Scheduled'}
                  </span>
                </div>
                <span className="text-[10px] font-mono font-bold text-white bg-black px-2 py-1 rounded border border-neutral-800 shrink-0">
                  Select
                </span>
              </button>
            ))}
        </div>
      )}

      {/* Calendar Grid Header */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-3 shadow-xl">
        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((dayLabel, idx) => (
            <span key={idx} className="text-[10px] font-mono text-neutral-400 font-bold uppercase">
              {dayLabel}
            </span>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1">
          {daysGrid.map((item, idx) => {
            if (!item) {
              return <div key={`empty-${idx}`} className="h-11 rounded-lg bg-transparent" />;
            }

            const { day, dateStr } = item;
            const workout = workoutsByDate[dateStr];
            const tests = testsByDate[dateStr];
            const isSelected = selectedDayStr === dateStr;
            const isToday = todayStr === dateStr;

            const isPast = new Date(dateStr) < new Date(todayStr);
            const isWorkoutCompleted = workout && workout.completed;
            const isWorkoutMissed = workout && !workout.completed && isPast;
            const hasTestRecorded = tests && tests.length > 0;

            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDayStr(dateStr)}
                className={`h-11 rounded-xl p-1 flex flex-col items-center justify-between transition-all border relative ${
                  isSelected
                    ? 'bg-white text-black border-white font-bold shadow-md'
                    : isToday
                    ? 'bg-neutral-900 text-white border-neutral-700'
                    : 'bg-black text-neutral-300 border-neutral-900 hover:border-neutral-800'
                }`}
              >
                <span className={`text-xs font-mono ${isSelected ? 'text-black font-extrabold' : ''}`}>
                  {day}
                </span>

                {/* Day status indicators */}
                <div className="flex items-center justify-center gap-1 my-0.5">
                  {hasTestRecorded && (
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-black' : 'bg-white'
                      }`}
                      title="Jump test recorded"
                    />
                  )}
                  {isWorkoutCompleted && (
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-neutral-800' : 'bg-neutral-300'
                      }`}
                      title="Workout completed"
                    />
                  )}
                  {isWorkoutMissed && (
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-neutral-400' : 'bg-neutral-600'
                      }`}
                      title="Workout missed"
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-3 pt-2.5 border-t border-neutral-900 flex items-center justify-around text-[10px] text-neutral-400 font-mono">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-white" />
            <span>Test Recorded</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-neutral-400" />
            <span>Workout Done</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-neutral-700" />
            <span>Missed</span>
          </div>
        </div>
      </div>

      {/* Selected Day Inspector */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 space-y-3 shadow-xl">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2">
          <div>
            <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">
              Day Inspector
            </span>
            <h2 className="text-sm font-bold font-display text-white">
              {new Date(selectedDayStr + 'T00:00:00').toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'short',
                day: 'numeric',
              })}
            </h2>
          </div>
          <button
            onClick={() => onOpenRecordJumpForDate(selectedDayStr)}
            className="flex items-center gap-1 text-xs bg-white text-black font-semibold px-2.5 py-1.5 rounded-lg hover:bg-neutral-200 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Log Jump</span>
          </button>
        </div>

        {/* Workout for selected day */}
        <div className="space-y-2">
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
            Scheduled Session & Exercises
          </span>
          {selectedWorkout ? (
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 space-y-3">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                <div>
                  <span className="text-xs font-bold text-white font-display block">
                    {selectedWorkout.title}
                  </span>
                  <span className="text-[11px] text-neutral-400">
                    {selectedWorkout.category} • {selectedWorkout.durationMinutes} mins
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const newCompleted = !selectedWorkout.completed;
                    const updated: Workout = {
                      ...selectedWorkout,
                      completed: newCompleted,
                      exercises: selectedWorkout.exercises.map((e) => ({ ...e, completed: newCompleted })),
                    };
                    if (onSaveWorkout) onSaveWorkout(updated);
                  }}
                  className={`text-[10px] font-mono px-2.5 py-1 rounded-lg font-bold border transition-colors cursor-pointer flex items-center gap-1 ${
                    selectedWorkout.completed
                      ? 'bg-white text-black border-white hover:bg-neutral-200'
                      : 'bg-black text-neutral-300 border-neutral-700 hover:border-white'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{selectedWorkout.completed ? 'COMPLETED ✓' : 'MARK COMPLETED'}</span>
                </button>
              </div>

              {/* Exercises List */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] font-mono text-neutral-400 uppercase block">
                  Workout Exercises ({selectedWorkout.exercises.filter((e) => e.completed).length}/{selectedWorkout.exercises.length} Done):
                </span>
                {selectedWorkout.exercises.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => {
                      const updatedExs = selectedWorkout.exercises.map((e) =>
                        e.id === ex.id ? { ...e, completed: !e.completed } : e
                      );
                      const allDone = updatedExs.every((e) => e.completed);
                      const updated: Workout = {
                        ...selectedWorkout,
                        exercises: updatedExs,
                        completed: allDone,
                      };
                      if (onSaveWorkout) onSaveWorkout(updated);
                    }}
                    className={`w-full p-2 rounded-lg text-xs flex items-center justify-between border transition-all cursor-pointer ${
                      ex.completed
                        ? 'bg-neutral-850/80 border-neutral-700 text-neutral-200 line-through'
                        : 'bg-black border-neutral-800 text-white hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                          ex.completed ? 'bg-white border-white text-black' : 'border-neutral-700 bg-neutral-900'
                        }`}
                      >
                        {ex.completed && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className="font-medium text-left">{ex.name}</span>
                    </div>
                    <span className="text-[10px] font-mono text-neutral-400">
                      {ex.sets} x {ex.reps}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            (() => {
              // Find corresponding schedule day for selectedDayStr
              const selectedDateObj = new Date(selectedDayStr + 'T00:00:00');
              const dayOfWeekNames: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
              const dayName = dayOfWeekNames[selectedDateObj.getDay()];
              const matchedSchedule = weeklySchedule.find((s) => s.day === dayName) || weeklySchedule[0];

              return (
                <div className="bg-neutral-900/60 border border-neutral-800 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-neutral-400 uppercase block">Scheduled for {dayName}</span>
                      <span className="text-xs font-bold text-white font-display block">
                        {matchedSchedule.title}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-neutral-400">
                      {matchedSchedule.durationMinutes} mins
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const newWorkout: Workout = {
                        id: `w-${selectedDayStr}`,
                        date: selectedDayStr,
                        title: matchedSchedule.title,
                        category: matchedSchedule.category,
                        durationMinutes: matchedSchedule.durationMinutes,
                        completed: true,
                        notes: matchedSchedule.notes,
                        exercises: (matchedSchedule.exercises || []).map((e) => ({ ...e, completed: true })),
                        warmupSteps: matchedSchedule.warmupSteps,
                      };
                      if (onSaveWorkout) onSaveWorkout(newWorkout);
                    }}
                    className="w-full py-2 bg-white text-black hover:bg-neutral-200 rounded-xl text-xs font-bold font-display flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Log & Mark Completed for {selectedDayStr}</span>
                  </button>
                </div>
              );
            })()
          )}
        </div>

        {/* Tests recorded for selected day */}
        <div className="space-y-2 pt-1">
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
            Recorded Jump Tests ({selectedTests.length})
          </span>
          {selectedTests.length > 0 ? (
            selectedTests.map((t) => (
              <div key={t.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-white" />
                  <div>
                    <span className="text-xs font-bold text-white block uppercase">
                      {t.metricType}
                    </span>
                    <span className="text-[11px] text-neutral-400">{t.notes}</span>
                  </div>
                </div>
                <span className="text-base font-bold font-mono text-white">
                  {t.value}"
                </span>
              </div>
            ))
          ) : (
            <div className="bg-neutral-900/40 border border-neutral-850 rounded-xl p-3 text-center">
              <span className="text-xs text-neutral-400">No jump tests recorded on this date.</span>
            </div>
          )}
        </div>

        {/* Sleep & Nutrition for Selected Day */}
        <div className="space-y-3 pt-2 border-t border-neutral-900">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
              Sleep & Daily Recovery Metrics
            </span>
            {!isEditingSleepNutrition ? (
              <button
                onClick={() => setIsEditingSleepNutrition(true)}
                className="text-[11px] font-semibold text-neutral-300 hover:text-white flex items-center gap-1"
              >
                <Edit2 className="w-3 h-3" />
                <span>Log/Edit</span>
              </button>
            ) : (
              <button
                onClick={handleSaveDaySleepNutrition}
                className="text-[11px] font-bold text-black bg-white px-2.5 py-1 rounded-lg flex items-center gap-1"
              >
                <Save className="w-3 h-3" />
                <span>Save Log</span>
              </button>
            )}
          </div>

          {!isEditingSleepNutrition ? (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Moon className="w-4 h-4 text-white" />
                    <div>
                      <span className="text-[10px] font-mono text-neutral-400 uppercase block">Sleep Duration</span>
                      <span className="text-xs font-bold text-white font-mono">
                        {selectedHabitLog.sleepHours} hrs ({selectedHabitLog.sleepQuality})
                      </span>
                    </div>
                  </div>
                  {selectedHabitLog.sleepTargetMet && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                  )}
                </div>

                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-white" />
                    <div>
                      <span className="text-[10px] font-mono text-neutral-400 uppercase block">Nutrition & Fuel</span>
                      <span className="text-xs font-bold text-white font-mono">
                        {selectedHabitLog.nutritionCalories} kcal • {selectedHabitLog.proteinGrams}g
                      </span>
                    </div>
                  </div>
                  {selectedHabitLog.nutritionTargetMet && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                  )}
                </div>
              </div>

              {/* Share to Community Button */}
              {onShareToCommunity && (
                <button
                  type="button"
                  onClick={() => {
                    const text = `🥗 Logged recovery & nutrition for ${selectedDayStr}: ${selectedHabitLog.sleepHours} hrs sleep (${selectedHabitLog.sleepQuality}) & ${selectedHabitLog.nutritionCalories} kcal fuel with ${selectedHabitLog.proteinGrams}g protein!`;
                    setShareModalText(text);
                    setIsShareModalOpen(true);
                  }}
                  className="w-full py-2.5 mt-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
                >
                  <Share2 className="w-3.5 h-3.5 text-white" />
                  <span>Share Recovery & Nutrition Log to Community</span>
                </button>
              )}
            </>
          ) : (
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">
                    Sleep Hours
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={editSleep}
                    onChange={(e) => setEditSleep(Number(e.target.value))}
                    className="w-full bg-black border border-neutral-800 rounded-lg p-2 text-white font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">
                    Sleep Quality
                  </label>
                  <select
                    value={editSleepQuality}
                    onChange={(e) => setEditSleepQuality(e.target.value as any)}
                    className="w-full bg-black border border-neutral-800 rounded-lg p-2 text-white text-xs"
                  >
                    <option value="Optimal">Optimal</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                    <option value="Poor">Poor</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">
                    Calories (kcal)
                  </label>
                  <input
                    type="number"
                    value={editCalories}
                    onChange={(e) => setEditCalories(Number(e.target.value))}
                    className="w-full bg-black border border-neutral-800 rounded-lg p-2 text-white font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">
                    Protein (grams)
                  </label>
                  <input
                    type="number"
                    value={editProtein}
                    onChange={(e) => setEditProtein(Number(e.target.value))}
                    className="w-full bg-black border border-neutral-800 rounded-lg p-2 text-white font-mono text-xs"
                  />
                </div>
              </div>
            </div>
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
    </div>
  );
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
};