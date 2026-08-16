import React, { useState } from 'react';
import { WeeklyScheduleDay, ExerciseItem, DayOfWeek, UserProfile, Workout, isPremiumUser, CommunityPost, SportsDrillItem } from '../../type';
import { EXERCISE_CATALOG, ExerciseCatalogItem } from '../../data/exerciseCatalog';
import { defaultWeeklySchedule } from '../../data/initialData';
import { SPORTS_DRILLS } from '../../data/sportsDrills';
import { SportsDrillCatalogModal } from '../modals/SportsDrillCatalogModal';
import {
  Dumbbell,
  Plus,
  Trash2,
  Edit2,
  Save,
  Check,
  RefreshCw,
  Sparkles,
  Moon,
  Zap,
  Flame,
  Search,
  Filter,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  BookOpen,
  Lock,
  Circle,
  Target,
  Share2,
  Calendar,
} from 'lucide-react';

interface ScheduleViewProps {
  weeklySchedule: WeeklyScheduleDay[];
  onUpdateSchedule: (newSchedule: WeeklyScheduleDay[]) => void;
  userProfile?: UserProfile;
  workouts?: Workout[];
  onSaveWorkout?: (workout: Workout) => void;
  onUpgrade?: () => void;
  onOpenExerciseCatalog?: () => void;
  onUpdateUserProfile?: (profile: UserProfile) => void;
  onShareToCommunity?: (postData: Partial<CommunityPost>) => void;
}

const DAYS_OF_WEEK: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  weeklySchedule,
  onUpdateSchedule,
  userProfile,
  workouts = [],
  onSaveWorkout,
  onUpgrade,
  onOpenExerciseCatalog,
  onUpdateUserProfile,
  onShareToCommunity,
}) => {
  const isPremium = userProfile ? isPremiumUser(userProfile) : true;
  // Determine current day of week to default active tab
  const todayIndex = new Date().getDay(); // 0 is Sunday, 1 is Monday...
  const todayDayName: DayOfWeek = DAYS_OF_WEEK[todayIndex === 0 ? 6 : todayIndex - 1];

  const [activeDay, setActiveDay] = useState<DayOfWeek>(todayDayName);
  const [editingDay, setEditingDay] = useState<DayOfWeek | null>(null);
  const [scheduleSubView, setScheduleSubView] = useState<'planner' | 'drillCatalog' | 'sportsDays'>('planner');
  const [scheduleSearchQuery, setScheduleSearchQuery] = useState('');
  const [isDrillCatalogOpen, setIsDrillCatalogOpen] = useState(false);
  const [shareSuccessMsg, setShareSuccessMsg] = useState<string | null>(null);
  const [newCustomGoalInput, setNewCustomGoalInput] = useState('');

  // Sports Drill Catalog in-page state
  const [drillSearchQuery, setDrillSearchQuery] = useState('');
  const [drillSportFilter, setDrillSportFilter] = useState<string>(userProfile?.sport || 'All Sports');
  const [drillCategoryFilter, setDrillCategoryFilter] = useState<string>('All');
  const [expandedDrillId, setExpandedDrillId] = useState<string | null>(null);
  const [drillAddedMap, setDrillAddedMap] = useState<Record<string, boolean>>({});
  const [drillTargetDayMap, setDrillTargetDayMap] = useState<Record<string, DayOfWeek>>({});

  const sportsDrillDays: DayOfWeek[] = userProfile?.sportsDrillDays || ['Monday', 'Wednesday', 'Friday'];
  const customGoals: string[] = userProfile?.customSportsGoals || [
    'Penultimate Step Plant Velocity',
    'Max Reach Rim & Spike Touch',
    'Deceleration Landing Stability',
  ];

  const handleToggleDrillDay = (day: DayOfWeek) => {
    const updatedDays = sportsDrillDays.includes(day)
      ? sportsDrillDays.filter((d) => d !== day)
      : [...sportsDrillDays, day];

    if (userProfile && onUpdateUserProfile) {
      onUpdateUserProfile({
        ...userProfile,
        sportsDrillDays: updatedDays,
      });
    }
  };

  const handleAddSportsGoal = () => {
    if (!newCustomGoalInput.trim() || !userProfile || !onUpdateUserProfile) return;
    const updated = [...customGoals, newCustomGoalInput.trim()];
    onUpdateUserProfile({
      ...userProfile,
      customSportsGoals: updated,
    });
    setNewCustomGoalInput('');
  };

  const handleRemoveSportsGoal = (idx: number) => {
    if (!userProfile || !onUpdateUserProfile) return;
    const updated = customGoals.filter((_, i) => i !== idx);
    onUpdateUserProfile({
      ...userProfile,
      customSportsGoals: updated,
    });
  };

  const handleShareScheduleAndDrills = () => {
    if (onShareToCommunity && userProfile) {
      onShareToCommunity({
        authorName: userProfile.name,
        authorSport: userProfile.sport,
        authorAvatarUrl: userProfile.avatarUrl,
        showPfpInCommunity: userProfile.showPfpInCommunity !== false,
        metricTag: 'Sports Goals & Drills',
        content: `📋 WEEKLY ATHLETIC SCHEDULE & SPORTS DRILLS:
• Sport: ${userProfile.sport}
• Dedicated Drill Days: ${sportsDrillDays.join(', ') || 'Custom'}
• Primary Goals:
${customGoals.map((g) => `  ✓ ${g}`).join('\n')}

All drills & sessions synced directly to training calendar in JumpForge Pro! 🔥`,
      });

      setShareSuccessMsg('Schedule & sports drills shared to Community!');
      setTimeout(() => setShareSuccessMsg(null), 3000);
    }
  };

  // Editable local day state when editing
  const currentScheduleDay = weeklySchedule.find((s) => s.day === activeDay) || {
    day: activeDay,
    title: `${activeDay} Jump Training`,
    category: 'Lower Power',
    durationMinutes: 45,
    isRestDay: false,
    notes: 'Focus on quality jump mechanics',
    exercises: [],
    warmupSteps: [],
  };

  const [titleInput, setTitleInput] = useState(currentScheduleDay.title);
  const [categoryInput, setCategoryInput] = useState(currentScheduleDay.category);
  const [durationInput, setDurationInput] = useState(currentScheduleDay.durationMinutes);
  const [isRestDayInput, setIsRestDayInput] = useState(currentScheduleDay.isRestDay);
  const [notesInput, setNotesInput] = useState(currentScheduleDay.notes);
  const [exercisesList, setExercisesList] = useState<ExerciseItem[]>(currentScheduleDay.exercises || []);
  const [warmupStepsList, setWarmupStepsList] = useState<string[]>(currentScheduleDay.warmupSteps || []);

  // Custom Warmup Step input
  const [newWarmupInput, setNewWarmupInput] = useState('');

  // Custom exercise form inputs
  const [newExName, setNewExName] = useState('');
  const [newExSets, setNewExSets] = useState(3);
  const [newExReps, setNewExReps] = useState('4 reps');
  const [newExWeight, setNewExWeight] = useState('');

  // Embedded Catalog State in Edit Section
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState<string>('All');
  const [catalogSearchQuery, setCatalogSearchQuery] = useState<string>('');
  const [expandedCatalogId, setExpandedCatalogId] = useState<string | null>(null);
  const [addedCatalogIds, setAddedCatalogIds] = useState<Record<string, boolean>>({});

  // Bottom Standalone Catalog View Toggle
  const [showFullCatalogLibrary, setShowFullCatalogLibrary] = useState(false);

  const handleSelectDay = (day: DayOfWeek) => {
    setActiveDay(day);
    setEditingDay(null);
    const dayData = weeklySchedule.find((s) => s.day === day);
    if (dayData) {
      setTitleInput(dayData.title);
      setCategoryInput(dayData.category);
      setDurationInput(dayData.durationMinutes);
      setIsRestDayInput(dayData.isRestDay);
      setNotesInput(dayData.notes);
      setExercisesList(dayData.exercises || []);
      setWarmupStepsList(dayData.warmupSteps || []);
    } else {
      setTitleInput(`${day} Jump Training`);
      setCategoryInput('Lower Power');
      setDurationInput(45);
      setIsRestDayInput(false);
      setNotesInput('Focus on quality jump mechanics');
      setExercisesList([]);
      setWarmupStepsList([]);
    }
  };

  const handleAddSportsDrillFromModal = (drillItem: ExerciseItem) => {
    if (editingDay) {
      setExercisesList((prev) => [...prev, drillItem]);
    } else {
      // Add directly to active day workout & schedule
      const updatedSchedule = weeklySchedule.map((s) => {
        if (s.day === activeDay) {
          return {
            ...s,
            exercises: [...(s.exercises || []), drillItem],
          };
        }
        return s;
      });
      onUpdateSchedule(updatedSchedule);

      const activeDayDateStr = getDayDateStr(activeDay);
      const activeDayWorkout = workouts.find((w) => w.date === activeDayDateStr);
      if (activeDayWorkout && onSaveWorkout) {
        onSaveWorkout({
          ...activeDayWorkout,
          exercises: [...activeDayWorkout.exercises, drillItem],
        });
      }
    }
  };

  const handleAddDrillFromCatalog = (drill: SportsDrillItem, targetDay: DayOfWeek) => {
    const exerciseItem: ExerciseItem = {
      id: `drill-${Date.now()}-${drill.id}`,
      name: drill.name,
      sets: 4,
      reps: drill.setsReps,
      procedure: drill.procedure,
      proTip: drill.proTip,
      isSportsDrill: true,
      sportCategory: drill.sport,
    };

    if (editingDay === targetDay) {
      setExercisesList((prev) => [...prev, exerciseItem]);
    } else {
      const updatedSchedule = weeklySchedule.map((s) => {
        if (s.day === targetDay) {
          return {
            ...s,
            exercises: [...(s.exercises || []), exerciseItem],
          };
        }
        return s;
      });
      onUpdateSchedule(updatedSchedule);

      const targetDayDateStr = getDayDateStr(targetDay);
      const targetDayWorkout = workouts.find((w) => w.date === targetDayDateStr);
      if (targetDayWorkout && onSaveWorkout) {
        onSaveWorkout({
          ...targetDayWorkout,
          exercises: [...targetDayWorkout.exercises, exerciseItem],
        });
      }
    }

    setDrillAddedMap((prev) => ({ ...prev, [drill.id]: true }));
    setShareSuccessMsg(`Added "${drill.name}" to ${targetDay}'s schedule!`);
    setTimeout(() => {
      setDrillAddedMap((prev) => ({ ...prev, [drill.id]: false }));
      setShareSuccessMsg(null);
    }, 3000);
  };

  const filteredSportsDrills = SPORTS_DRILLS.filter((drill) => {
    const matchesSearch =
      drill.name.toLowerCase().includes(drillSearchQuery.toLowerCase()) ||
      drill.focusArea.toLowerCase().includes(drillSearchQuery.toLowerCase()) ||
      drill.procedure.toLowerCase().includes(drillSearchQuery.toLowerCase());

    const matchesCategory =
      drillCategoryFilter === 'All' || drill.category === drillCategoryFilter;

    const matchesSport =
      drillSportFilter === 'All Sports' ||
      drill.sport.toLowerCase().includes(drillSportFilter.toLowerCase());

    return matchesSearch && matchesCategory && matchesSport;
  });


  const handleStartEditing = () => {
    setEditingDay(activeDay);
    setTitleInput(currentScheduleDay.title);
    setCategoryInput(currentScheduleDay.category);
    setDurationInput(currentScheduleDay.durationMinutes);
    setIsRestDayInput(currentScheduleDay.isRestDay);
    setNotesInput(currentScheduleDay.notes);
    setExercisesList([...(currentScheduleDay.exercises || [])]);
    setWarmupStepsList([...(currentScheduleDay.warmupSteps || [])]);
  };

  const handleAddWarmupStep = (stepText?: string) => {
    const text = stepText || newWarmupInput.trim();
    if (!text) return;
    setWarmupStepsList((prev) => [...prev, text]);
    if (!stepText) setNewWarmupInput('');
  };

  const handleRemoveWarmupStep = (idx: number) => {
    setWarmupStepsList((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddCustomExercise = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newExName.trim()) return;

    const newEx: ExerciseItem = {
      id: `ex-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      name: newExName.trim(),
      sets: Number(newExSets) || 3,
      reps: newExReps.trim() || '4 reps',
      weight: newExWeight.trim() || undefined,
      completed: false,
    };

    setExercisesList((prev) => [...prev, newEx]);
    setNewExName('');
    setNewExWeight('');
  };

  const handleDeleteExercise = (exId: string) => {
    setExercisesList((prev) => prev.filter((ex) => ex.id !== exId));
  };

  // Add Item From Embedded Catalog
  const handleAddFromCatalog = (catalogItem: ExerciseCatalogItem) => {
    setAddedCatalogIds((prev) => ({ ...prev, [catalogItem.id]: true }));

    if (catalogItem.category === 'Warmup & Potentiation') {
      const warmupText = `${catalogItem.name} (${catalogItem.defSets}x${catalogItem.defReps})`;
      setWarmupStepsList((prev) => [...prev, warmupText]);
    } else {
      const newExItem: ExerciseItem = {
        id: `ex-${catalogItem.id}-${Date.now()}`,
        name: catalogItem.name,
        sets: catalogItem.defSets,
        reps: catalogItem.defReps,
        completed: false,
      };
      setExercisesList((prev) => [...prev, newExItem]);
    }

    setTimeout(() => {
      setAddedCatalogIds((prev) => ({ ...prev, [catalogItem.id]: false }));
    }, 2000);
  };

  const handleSaveDayChanges = () => {
    // Check if activeDay exists in weeklySchedule, else add it
    const dayExists = weeklySchedule.some((s) => s.day === activeDay);

    let updatedSchedule: WeeklyScheduleDay[];

    if (dayExists) {
      updatedSchedule = weeklySchedule.map((s) => {
        if (s.day === activeDay) {
          return {
            ...s,
            title: titleInput.trim() || `${activeDay} Training`,
            category: categoryInput,
            durationMinutes: Number(durationInput) || 30,
            isRestDay: isRestDayInput,
            notes: notesInput.trim(),
            exercises: exercisesList,
            warmupSteps: warmupStepsList,
          };
        }
        return s;
      });
    } else {
      const newDayObj: WeeklyScheduleDay = {
        day: activeDay,
        title: titleInput.trim() || `${activeDay} Training`,
        category: categoryInput,
        durationMinutes: Number(durationInput) || 30,
        isRestDay: isRestDayInput,
        notes: notesInput.trim(),
        exercises: exercisesList,
        warmupSteps: warmupStepsList,
      };
      updatedSchedule = [...weeklySchedule, newDayObj];
    }

    onUpdateSchedule(updatedSchedule);
    setEditingDay(null);
  };

  const handleResetToDefault = () => {
    if (confirm('Reset weekly training schedule to standard plyometric template?')) {
      onUpdateSchedule(defaultWeeklySchedule);
      const defaultDay = defaultWeeklySchedule.find((s) => s.day === activeDay);
      if (defaultDay) {
        setTitleInput(defaultDay.title);
        setCategoryInput(defaultDay.category);
        setDurationInput(defaultDay.durationMinutes);
        setIsRestDayInput(defaultDay.isRestDay);
        setNotesInput(defaultDay.notes);
        setExercisesList(defaultDay.exercises || []);
        setWarmupStepsList(defaultDay.warmupSteps || []);
      }
    }
  };

  // Workout completion and logging helper for activeDay
  const getDayDateStr = (dayName: DayOfWeek) => {
    const today = new Date();
    const currentDayIdx = today.getDay(); // 0 is Sunday, 1 is Monday...
    const daysMap: Record<DayOfWeek, number> = {
      Sunday: 0,
      Monday: 1,
      Tuesday: 2,
      Wednesday: 3,
      Thursday: 4,
      Friday: 5,
      Saturday: 6,
    };
    const targetDayIdx = daysMap[dayName];
    const diff = targetDayIdx - currentDayIdx;
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + diff);
    const yyyy = targetDate.getFullYear();
    const mm = String(targetDate.getMonth() + 1).padStart(2, '0');
    const dd = String(targetDate.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const activeDayDateStr = getDayDateStr(activeDay);
  const activeDayWorkout = workouts.find((w) => w.date === activeDayDateStr) || {
    id: `w-${activeDayDateStr}`,
    date: activeDayDateStr,
    title: currentScheduleDay.title,
    category: currentScheduleDay.category,
    durationMinutes: currentScheduleDay.durationMinutes,
    completed: false,
    notes: currentScheduleDay.notes,
    exercises: (currentScheduleDay.exercises || []).map((e) => ({ ...e, completed: false })),
    warmupSteps: currentScheduleDay.warmupSteps,
  };

  const handleToggleActiveDayExercise = (exId: string) => {
    const baseExercises = currentScheduleDay.exercises || [];
    const currentExs = activeDayWorkout.exercises.length > 0
      ? activeDayWorkout.exercises
      : baseExercises.map((e) => ({ ...e, completed: false }));

    const updatedExs = currentExs.map((ex) =>
      ex.id === exId ? { ...ex, completed: !ex.completed } : ex
    );

    const allCompleted = updatedExs.length > 0 && updatedExs.every((e) => e.completed);

    const updatedWorkout: Workout = {
      ...activeDayWorkout,
      title: currentScheduleDay.title,
      category: currentScheduleDay.category,
      durationMinutes: currentScheduleDay.durationMinutes,
      notes: currentScheduleDay.notes,
      exercises: updatedExs,
      completed: allCompleted,
    };

    if (onSaveWorkout) {
      onSaveWorkout(updatedWorkout);
    }
  };

  const handleCompleteFullWorkout = () => {
    const baseExercises = currentScheduleDay.exercises || [];
    const currentExs = activeDayWorkout.exercises.length > 0
      ? activeDayWorkout.exercises
      : baseExercises;

    const newCompletedState = !activeDayWorkout.completed;
    const updatedExs = currentExs.map((e) => ({ ...e, completed: newCompletedState }));

    const updatedWorkout: Workout = {
      ...activeDayWorkout,
      title: currentScheduleDay.title,
      category: currentScheduleDay.category,
      durationMinutes: currentScheduleDay.durationMinutes,
      notes: currentScheduleDay.notes,
      exercises: updatedExs,
      completed: newCompletedState,
    };

    if (onSaveWorkout) {
      onSaveWorkout(updatedWorkout);
    }
  };

  // Filter embedded catalog
  const filteredCatalogItems = EXERCISE_CATALOG.filter((item) => {
    const matchesCat =
      catalogCategoryFilter === 'All' || item.category === catalogCategoryFilter;
    const matchesSearch =
      item.name.toLowerCase().includes(catalogSearchQuery.toLowerCase()) ||
      item.targetMuscles.some((m) => m.toLowerCase().includes(catalogSearchQuery.toLowerCase())) ||
      item.subCategory.toLowerCase().includes(catalogSearchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-4 pb-24 pt-2 px-3 sm:px-4 max-w-2xl mx-auto animate-fadeIn">
      {/* Toast */}
      {shareSuccessMsg && (
        <div className="bg-emerald-950 border border-emerald-700 text-emerald-300 p-3 rounded-xl text-xs flex items-center gap-2 animate-fadeIn shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{shareSuccessMsg}</span>
        </div>
      )}

      {/* Free Tier Gating Banner */}
      {!isPremium && (
        <div className="bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 border border-neutral-800 rounded-2xl p-4 shadow-xl space-y-3 relative overflow-hidden">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-white text-black flex items-center justify-center font-bold shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-bold font-display uppercase tracking-wider text-white">
                  Schedule Gated (Free Tier)
                </h3>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300">
                  Preview Mode
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 mt-1 leading-relaxed">
                Upgrade to Pro Athlete to customize full drill schedules, auto-sync sports goals to calendar, and unlock advanced exercise presets.
              </p>
            </div>
          </div>

          <button
            onClick={onUpgrade}
            className="w-full py-2.5 bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold font-display rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 fill-white" />
            <span>Unlock Pro Schedule (₹799 / mo)</span>
          </button>
        </div>
      )}

      {/* Header */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 flex items-center justify-between shadow-xl">
        <div>
          <h1 className="text-sm font-bold font-display uppercase tracking-wider text-white flex items-center gap-2">
            <Dumbbell className="w-4 h-4 text-white" />
            <span>Weekly Schedule & Sports Planner</span>
          </h1>
          <p className="text-[11px] text-neutral-400 mt-0.5">
            Customize routines for each day, browse sports drills, and assign dedicated training days
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setScheduleSubView('drillCatalog')}
            className={`p-2 rounded-xl font-bold transition-colors flex items-center gap-1.5 text-xs shrink-0 shadow-sm cursor-pointer ${
              scheduleSubView === 'drillCatalog'
                ? 'bg-white text-black'
                : 'bg-neutral-900 border border-neutral-800 text-white hover:bg-neutral-850'
            }`}
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>Drill Catalog</span>
          </button>

          <button
            onClick={handleResetToDefault}
            title="Reset to default template"
            className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors flex items-center gap-1 text-[10px] font-mono shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Sub-view Navigation Switcher Tabs */}
      <div className="grid grid-cols-3 gap-1 bg-neutral-950 p-1 rounded-2xl border border-neutral-850">
        <button
          type="button"
          onClick={() => setScheduleSubView('planner')}
          className={`py-2 px-2 rounded-xl text-xs font-bold font-display uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            scheduleSubView === 'planner'
              ? 'bg-white text-black shadow-md'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span className="truncate">Weekly Planner</span>
        </button>

        <button
          type="button"
          onClick={() => setScheduleSubView('drillCatalog')}
          className={`py-2 px-2 rounded-xl text-xs font-bold font-display uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            scheduleSubView === 'drillCatalog'
              ? 'bg-white text-black shadow-md'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span className="truncate">Drill Catalog</span>
        </button>

        <button
          type="button"
          onClick={() => setScheduleSubView('sportsDays')}
          className={`py-2 px-2 rounded-xl text-xs font-bold font-display uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            scheduleSubView === 'sportsDays'
              ? 'bg-white text-black shadow-md'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
          }`}
        >
          <Target className="w-3.5 h-3.5 text-amber-400" />
          <span className="truncate">Drill Days & Goals</span>
        </button>
      </div>

      {/* SUBVIEW 1: SPORTS DRILLS & GOALS CONFIGURATION */}
      {scheduleSubView === 'sportsDays' && (
        <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 space-y-3.5 shadow-xl animate-fadeIn">
          <div className="flex items-center justify-between border-b border-neutral-900 pb-2">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-amber-400" />
              <div>
                <h2 className="text-xs font-bold font-display uppercase tracking-wider text-white">
                  Sports Goals & Drill Days Setup
                </h2>
                <p className="text-[10px] text-neutral-400">
                  Select which days you want sports goals & drills (saved to calendar)
                </p>
              </div>
            </div>

            <button
              onClick={handleShareScheduleAndDrills}
              className="text-[10px] font-mono text-neutral-300 hover:text-white flex items-center gap-1 bg-neutral-900 px-2.5 py-1 rounded-lg border border-neutral-800 cursor-pointer transition-colors"
            >
              <Share2 className="w-3 h-3" />
              <span>Share</span>
            </button>
          </div>

          {/* Question: What days would you want sports goals & drills? */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-neutral-300 block font-display">
              What days of the week would you want to have sports goals and drills?
            </label>
            <div className="grid grid-cols-7 gap-1">
              {DAYS_OF_WEEK.map((day) => {
                const isSelected = sportsDrillDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleToggleDrillDay(day)}
                    className={`py-2 px-1 rounded-xl text-[10px] font-mono font-bold uppercase transition-all border text-center flex flex-col items-center gap-0.5 cursor-pointer ${
                      isSelected
                        ? 'bg-amber-400 text-black border-amber-300 shadow-sm'
                        : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:border-neutral-700 hover:text-white'
                    }`}
                  >
                    <span>{day.substring(0, 3)}</span>
                    <span className="text-[8px] opacity-80">{isSelected ? 'DRILL ⚡' : 'OFF'}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-neutral-400 pt-1">
              Active sports drill days will show up with gold badges on your Calendar and in your daily training logs.
            </p>
          </div>

          {/* Custom Sports Goals */}
          <div className="space-y-2 pt-2 border-t border-neutral-900">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-neutral-400 uppercase font-bold">
                Active Sports Goals for {userProfile?.sport || 'Your Sport'}:
              </span>
              <span className="text-[9px] font-mono text-neutral-500">
                {customGoals.length} Goals
              </span>
            </div>

            <div className="space-y-1.5">
              {customGoals.map((goal, idx) => (
                <div
                  key={idx}
                  className="bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="text-xs text-white font-medium">{goal}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveSportsGoal(idx)}
                    className="text-neutral-500 hover:text-red-400 p-1 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Goal Input */}
            <div className="flex gap-1.5 pt-1">
              <input
                type="text"
                value={newCustomGoalInput}
                onChange={(e) => setNewCustomGoalInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSportsGoal();
                  }
                }}
                placeholder={`Add sport goal (e.g., Rim grab, 1-step spike jump, acceleration)...`}
                className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-neutral-700 font-mono"
              />
              <button
                type="button"
                onClick={handleAddSportsGoal}
                className="bg-white text-black text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-neutral-200 transition-colors cursor-pointer shrink-0"
              >
                + Add
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUBVIEW 2: SPORTS DRILL CATALOG */}
      {scheduleSubView === 'drillCatalog' && (
        <div className="space-y-3 animate-fadeIn">
          {/* Search & Sport Filters */}
          <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xs font-bold font-display uppercase tracking-wider text-white flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-white" />
                  <span>Sports Drill Catalog & Library</span>
                </h2>
                <p className="text-[11px] text-neutral-400 mt-0.5">
                  Sport-specific technical drills to increase jump conversion, plant mechanics & agility
                </p>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-900 text-neutral-300 border border-neutral-800">
                {filteredSportsDrills.length} Drills Available
              </span>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={drillSearchQuery}
                onChange={(e) => setDrillSearchQuery(e.target.value)}
                placeholder="Search sports drills by name, focus area, or procedure..."
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-9 pr-9 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-neutral-700 font-mono"
              />
              {drillSearchQuery && (
                <button
                  onClick={() => setDrillSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                >
                  <Circle className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sport Filter Badges */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-neutral-400 uppercase font-bold">Filter by Sport:</label>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {['All Sports', 'Basketball', 'Volleyball', 'Track & Field', 'Soccer', 'Tennis', 'Agility & Power'].map((sport) => {
                  const isSelected = drillSportFilter === sport;
                  return (
                    <button
                      key={sport}
                      onClick={() => setDrillSportFilter(sport)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border cursor-pointer ${
                        isSelected
                          ? 'bg-white text-black border-white font-bold'
                          : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                      }`}
                    >
                      {sport}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="space-y-1 pt-1 border-t border-neutral-900">
              <label className="text-[10px] font-mono text-neutral-400 uppercase font-bold">Category:</label>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {['All', 'Technique & Approach', 'Explosive Power', 'Agility & Reaction', 'Footwork & Plant', 'Deceleration & Landing'].map((cat) => {
                  const isSelected = drillCategoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setDrillCategoryFilter(cat)}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-mono whitespace-nowrap transition-all border cursor-pointer ${
                        isSelected
                          ? 'bg-neutral-800 text-white border-neutral-600 font-bold'
                          : 'bg-neutral-950 text-neutral-400 border-neutral-850 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Drills List Grid */}
          <div className="space-y-3">
            {filteredSportsDrills.map((drill) => {
              const isExpanded = expandedDrillId === drill.id;
              const isAdded = drillAddedMap[drill.id];
              const selectedTargetDay = drillTargetDayMap[drill.id] || activeDay;

              return (
                <div
                  key={drill.id}
                  className="bg-neutral-950 border border-neutral-850 hover:border-neutral-800 rounded-2xl p-4 space-y-3 shadow-xl transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-amber-400/10 text-amber-300 border border-amber-400/20 font-bold">
                          ⚡ {drill.sport}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-neutral-900 text-neutral-300 border border-neutral-800">
                          {drill.category}
                        </span>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-neutral-900 text-neutral-400">
                          {drill.difficulty}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-white font-display">{drill.name}</h3>
                      <p className="text-xs text-neutral-400">{drill.focusArea}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-mono font-bold text-white block">{drill.setsReps}</span>
                      <span className="text-[10px] font-mono text-neutral-500">{drill.durationMinutes} mins</span>
                    </div>
                  </div>

                  {/* Target & Equipment */}
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-neutral-400 bg-neutral-900/60 p-2 rounded-xl border border-neutral-850">
                    <div>
                      <span className="text-neutral-500 font-bold">Focus:</span> {drill.focusArea}
                    </div>
                    <span>•</span>
                    <div>
                      <span className="text-neutral-500 font-bold">Gear:</span> {drill.equipment}
                    </div>
                  </div>

                  {/* Expandable Procedure & Pro Tip */}
                  {isExpanded && (
                    <div className="space-y-2.5 pt-2 border-t border-neutral-900 text-xs animate-fadeIn">
                      <div className="bg-neutral-900/80 p-3 rounded-xl border border-neutral-800 space-y-1">
                        <span className="text-[10px] font-mono text-neutral-400 uppercase font-bold block">
                          Step-by-Step Procedure:
                        </span>
                        <p className="text-neutral-200 whitespace-pre-line leading-relaxed font-sans text-[11px]">
                          {drill.procedure}
                        </p>
                      </div>

                      <div className="bg-amber-950/20 border border-amber-800/30 p-2.5 rounded-xl text-amber-200/90 text-[11px] flex items-start gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-amber-300 font-mono text-[10px] uppercase block">Coach Tip:</strong>
                          <span>{drill.proTip}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Actions Bar */}
                  <div className="flex items-center justify-between pt-1 gap-2 border-t border-neutral-900">
                    <button
                      type="button"
                      onClick={() => setExpandedDrillId(isExpanded ? null : drill.id)}
                      className="text-[11px] font-mono text-neutral-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="w-3.5 h-3.5" />
                          <span>Hide Steps</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-3.5 h-3.5" />
                          <span>View Procedure</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-2">
                      {/* Select Target Day */}
                      <select
                        value={selectedTargetDay}
                        onChange={(e) =>
                          setDrillTargetDayMap((prev) => ({
                            ...prev,
                            [drill.id]: e.target.value as DayOfWeek,
                          }))
                        }
                        className="bg-neutral-900 border border-neutral-800 text-neutral-300 text-[11px] font-mono rounded-lg px-2 py-1 focus:outline-none"
                      >
                        {DAYS_OF_WEEK.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>

                      {/* Add Button */}
                      <button
                        type="button"
                        onClick={() => handleAddDrillFromCatalog(drill, selectedTargetDay)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                          isAdded
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white text-black hover:bg-neutral-200'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            <span>Added!</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>+ Add to {selectedTargetDay.substring(0, 3)}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredSportsDrills.length === 0 && (
              <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-8 text-center space-y-2">
                <Zap className="w-6 h-6 text-neutral-600 mx-auto" />
                <p className="text-xs text-neutral-400">No sports drills found matching your filters.</p>
                <button
                  type="button"
                  onClick={() => {
                    setDrillSearchQuery('');
                    setDrillSportFilter('All Sports');
                    setDrillCategoryFilter('All');
                  }}
                  className="text-xs text-white underline cursor-pointer font-mono"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBVIEW 3: WEEKLY ROUTINE PLANNER */}
      {scheduleSubView === 'planner' && (
        <div className="space-y-4 animate-fadeIn">
          {/* SCHEDULE SEARCH BAR */}
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={scheduleSearchQuery}
              onChange={(e) => setScheduleSearchQuery(e.target.value)}
              placeholder="Filter weekly routines by keyword, exercise, or category..."
              className="w-full bg-neutral-950 border border-neutral-850 rounded-xl pl-9 pr-9 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-neutral-700 font-mono"
            />
            {scheduleSearchQuery && (
              <button
                onClick={() => setScheduleSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
              >
                <Circle className="w-3.5 h-3.5" />
              </button>
            )}
          </div>


      {/* SCHEDULE SEARCH RESULTS OVERLAY */}
      {scheduleSearchQuery.trim() !== '' && (
        <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-3 shadow-xl space-y-2 max-h-60 overflow-y-auto">
          <div className="flex justify-between items-center text-[10px] font-mono text-neutral-400 uppercase font-bold border-b border-neutral-900 pb-1.5">
            <span>Filter Schedule Results</span>
            <span>
              {
                weeklySchedule.filter((s) => {
                  const q = scheduleSearchQuery.toLowerCase();
                  const matchTitle = s.title.toLowerCase().includes(q);
                  const matchCat = s.category.toLowerCase().includes(q);
                  const matchNotes = s.notes?.toLowerCase().includes(q);
                  const matchDay = s.day.toLowerCase().includes(q);
                  const matchEx = s.exercises?.some((e) => e.name.toLowerCase().includes(q));
                  return matchTitle || matchCat || matchNotes || matchDay || matchEx;
                }).length
              }{' '}
              Days Found
            </span>
          </div>

          {weeklySchedule
            .filter((s) => {
              const q = scheduleSearchQuery.toLowerCase();
              const matchTitle = s.title.toLowerCase().includes(q);
              const matchCat = s.category.toLowerCase().includes(q);
              const matchNotes = s.notes?.toLowerCase().includes(q);
              const matchDay = s.day.toLowerCase().includes(q);
              const matchEx = s.exercises?.some((e) => e.name.toLowerCase().includes(q));
              return matchTitle || matchCat || matchNotes || matchDay || matchEx;
            })
            .map((s) => (
              <button
                key={s.day}
                onClick={() => {
                  handleSelectDay(s.day);
                  setScheduleSearchQuery('');
                }}
                className="w-full text-left bg-neutral-900/80 hover:bg-neutral-850 p-2.5 rounded-xl border border-neutral-800 transition-colors flex items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white font-display">{s.day} • {s.title}</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300">
                      {s.category}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-neutral-400 block mt-0.5">
                    {s.isRestDay ? 'Rest Day' : `${s.exercises?.length || 0} Exercises • ${s.durationMinutes} Mins`}
                  </span>
                </div>
                <span className="text-[10px] font-mono font-bold text-white bg-black px-2 py-1 rounded border border-neutral-800 shrink-0">
                  View Day
                </span>
              </button>
            ))}
        </div>
      )}

      {/* Monday - Sunday Horizontal Navigation Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar border-b border-neutral-850">
        {DAYS_OF_WEEK.map((d) => {
          const isSelected = activeDay === d;
          const isToday = d === todayDayName;
          const dayData = weeklySchedule.find((s) => s.day === d);
          const isRest = dayData?.isRestDay;

          return (
            <button
              key={d}
              onClick={() => handleSelectDay(d)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex flex-col items-center gap-0.5 border cursor-pointer ${
                isSelected
                  ? 'bg-white text-black border-white font-bold shadow-md'
                  : isToday
                  ? 'bg-neutral-900 text-white border-neutral-700'
                  : 'bg-neutral-950 text-neutral-400 border-neutral-850 hover:text-neutral-200'
              }`}
            >
              <div className="flex items-center gap-1">
                <span>{d.substring(0, 3).toUpperCase()}</span>
                {isToday && (
                  <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-black' : 'bg-white'}`} />
                )}
              </div>
              <span className="text-[9px] font-mono opacity-80">
                {isRest ? 'REST' : `${dayData?.exercises?.length || 0} EX`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Day Card */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl relative">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-900">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-widest">
                {activeDay} ROUTINE {activeDay === todayDayName ? '(TODAY)' : ''}
              </span>
              {currentScheduleDay.isRestDay && (
                <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-neutral-900 text-neutral-400 border border-neutral-800 flex items-center gap-1">
                  <Moon className="w-3 h-3 text-neutral-400" />
                  REST DAY
                </span>
              )}
            </div>
            <h2 className="text-base font-bold font-display text-white mt-0.5">
              {currentScheduleDay.title}
            </h2>
          </div>

          {editingDay !== activeDay ? (
            <button
              onClick={handleStartEditing}
              className="flex items-center gap-1.5 bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit {activeDay}</span>
            </button>
          ) : (
            <button
              onClick={handleSaveDayChanges}
              className="flex items-center gap-1.5 bg-white text-black text-xs font-bold px-3.5 py-1.5 rounded-xl hover:bg-neutral-200 transition-colors shadow-sm cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Save Routine</span>
            </button>
          )}
        </div>

        {/* Viewing vs Editing Form */}
        {editingDay === activeDay ? (
          <div className="space-y-4 text-xs">
            {/* Title & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">
                  Workout Title
                </label>
                <input
                  type="text"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  className="w-full bg-black border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white font-display"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">
                    Category
                  </label>
                  <select
                    value={categoryInput}
                    onChange={(e) => setCategoryInput(e.target.value as any)}
                    className="w-full bg-black border border-neutral-800 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-white"
                  >
                    <option value="Lower Power">Lower Power</option>
                    <option value="Plyometrics">Plyometrics</option>
                    <option value="Core & Mobility">Core & Mobility</option>
                    <option value="Rest & Recovery">Rest & Recovery</option>
                    <option value="Jump Testing">Jump Testing</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">
                    Est. Mins
                  </label>
                  <input
                    type="number"
                    value={durationInput}
                    onChange={(e) => setDurationInput(Number(e.target.value))}
                    className="w-full bg-black border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Rest Day Toggle */}
            <div className="flex items-center justify-between bg-neutral-900/90 border border-neutral-850 p-2.5 rounded-xl">
              <div>
                <span className="font-semibold text-white block text-xs">Designate as Rest Day</span>
                <span className="text-[10px] text-neutral-400">Focus on mobility and central nervous system recovery</span>
              </div>
              <input
                type="checkbox"
                checked={isRestDayInput}
                onChange={(e) => setIsRestDayInput(e.target.checked)}
                className="w-4 h-4 accent-white cursor-pointer"
              />
            </div>

            {/* Instructional / Focus Notes */}
            <div>
              <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">
                Instructional / Focus Notes
              </label>
              <textarea
                rows={2}
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                placeholder="e.g. Focus on aggressive plant phase and 2 mins rest between max sets"
                className="w-full bg-black border border-neutral-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-white"
              />
            </div>

            {/* Warmup Routine Section */}
            <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-white">
                  <Flame className="w-4 h-4 text-white fill-white" />
                  <span className="text-xs font-bold font-display uppercase tracking-wider">
                    Designated Warmup Steps ({warmupStepsList.length})
                  </span>
                </div>
              </div>

              {/* Current Warmup List */}
              {warmupStepsList.length > 0 ? (
                <div className="space-y-1.5">
                  {warmupStepsList.map((step, idx) => (
                    <div
                      key={idx}
                      className="bg-black border border-neutral-850 rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="w-4 h-4 rounded-full bg-neutral-800 text-white font-mono text-[9px] font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-xs text-neutral-200 font-medium truncate">
                          {step}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveWarmupStep(idx)}
                        className="text-neutral-500 hover:text-white p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-neutral-500 italic py-1">
                  No warmup steps added yet. Add custom steps or pick from the Exercise Catalog below.
                </p>
              )}

              {/* Custom Warmup Step Input */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Add custom warmup step..."
                  value={newWarmupInput}
                  onChange={(e) => setNewWarmupInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddWarmupStep();
                    }
                  }}
                  className="flex-1 bg-black border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-white"
                />
                <button
                  type="button"
                  onClick={() => handleAddWarmupStep()}
                  className="bg-white text-black hover:bg-neutral-200 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* Current Exercises List */}
            <div className="space-y-2 pt-1">
              <span className="text-[10px] font-bold font-mono text-neutral-400 uppercase block">
                Designated Exercises ({exercisesList.length})
              </span>

              {exercisesList.map((ex, idx) => (
                <div key={ex.id || idx} className="bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-white block text-xs">{ex.name}</span>
                    <span className="text-[10px] font-mono text-neutral-400">
                      {ex.sets} sets × {ex.reps} {ex.weight ? `• ${ex.weight}` : ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteExercise(ex.id)}
                    className="p-1.5 text-neutral-500 hover:text-white transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {/* Add Custom Exercise Form */}
              <div className="bg-black border border-neutral-800 rounded-xl p-3 space-y-2 mt-2">
                <span className="text-[10px] font-bold text-white uppercase block">Add Custom Exercise to {activeDay}</span>
                <input
                  type="text"
                  placeholder="Exercise Name (e.g. Trap-Bar Jump Squat)"
                  value={newExName}
                  onChange={(e) => setNewExName(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="number"
                    placeholder="Sets (3)"
                    value={newExSets}
                    onChange={(e) => setNewExSets(Number(e.target.value))}
                    className="bg-neutral-900 border border-neutral-800 rounded-lg px-2 py-1.5 text-xs text-white font-mono"
                  />
                  <input
                    type="text"
                    placeholder="Reps (4 reps)"
                    value={newExReps}
                    onChange={(e) => setNewExReps(e.target.value)}
                    className="bg-neutral-900 border border-neutral-800 rounded-lg px-2 py-1.5 text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="Weight (e.g. 95lbs)"
                    value={newExWeight}
                    onChange={(e) => setNewExWeight(e.target.value)}
                    className="bg-neutral-900 border border-neutral-800 rounded-lg px-2 py-1.5 text-xs text-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddCustomExercise}
                  className="w-full py-1.5 bg-neutral-850 hover:bg-neutral-800 text-white font-semibold rounded-lg text-xs flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Custom Exercise</span>
                </button>
              </div>
            </div>

            {/* ========================================================= */}
            {/* EMBEDDED EXERCISE CATALOG SELECTOR INSIDE EDIT ROUTINE    */}
            {/* ========================================================= */}
            <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-3.5 space-y-3 mt-4">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-white" />
                  <span className="text-xs font-bold font-display uppercase tracking-wider text-white">
                    Select From Exercise Catalog
                  </span>
                </div>
                <span className="text-[10px] font-mono text-neutral-400">
                  Click "+ Add to {activeDay}"
                </span>
              </div>

              {/* Category Pills */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {['All', 'Warmup & Potentiation', 'Plyometrics', 'Lower Power', 'Core & Mobility', 'Jump Testing'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatalogCategoryFilter(cat)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap transition-all border cursor-pointer ${
                      catalogCategoryFilter === cat
                        ? 'bg-white text-black border-white'
                        : 'bg-black text-neutral-400 border-neutral-800 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter catalog exercises..."
                  value={catalogSearchQuery}
                  onChange={(e) => setCatalogSearchQuery(e.target.value)}
                  className="w-full bg-black border border-neutral-800 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-white focus:outline-none"
                />
              </div>

              {/* Catalog Items List */}
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {filteredCatalogItems.map((item) => {
                  const isAdded = !!addedCatalogIds[item.id];
                  const isWarmup = item.category === 'Warmup & Potentiation';

                  return (
                    <div
                      key={item.id}
                      className="bg-black border border-neutral-850 rounded-xl p-2.5 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            {isWarmup && <Flame className="w-3 h-3 text-white fill-white" />}
                            <span className="text-xs font-bold text-white font-display">
                              {item.name}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-neutral-400">
                            {item.defSets} sets × {item.defReps} • {item.equipment}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAddFromCatalog(item)}
                          disabled={isAdded}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all shrink-0 cursor-pointer ${
                            isAdded
                              ? 'bg-neutral-800 text-white'
                              : isWarmup
                              ? 'bg-white text-black hover:bg-neutral-200'
                              : 'bg-neutral-800 text-white hover:bg-neutral-700'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3 h-3" />
                              <span>Add to {activeDay}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Save Routine Footer Bar */}
            <div className="pt-3 border-t border-neutral-900 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingDay(null)}
                className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-bold rounded-xl text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveDayChanges}
                className="px-5 py-2 bg-white text-black hover:bg-neutral-200 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <Save className="w-4 h-4 stroke-[2.5]" />
                <span>Save {activeDay} Routine</span>
              </button>
            </div>
          </div>
        ) : (
          /* View mode */
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-neutral-400 font-mono bg-neutral-900/60 p-2.5 rounded-xl border border-neutral-850">
              <span>Category: <strong className="text-white">{currentScheduleDay.category}</strong></span>
              <span>{currentScheduleDay.durationMinutes} minutes</span>
            </div>

            {currentScheduleDay.notes && (
              <p className="text-xs text-neutral-300 italic bg-black border border-neutral-900 p-2.5 rounded-xl">
                "{currentScheduleDay.notes}"
              </p>
            )}

            {/* Designated Warmup Steps View */}
            {currentScheduleDay.warmupSteps && currentScheduleDay.warmupSteps.length > 0 && (
              <div className="bg-neutral-900/80 border border-neutral-850 rounded-xl p-3 space-y-1.5">
                <div className="flex items-center gap-1.5 text-white">
                  <Flame className="w-3.5 h-3.5 text-white fill-white" />
                  <span className="text-[11px] font-bold font-display uppercase tracking-wider">
                    Designated Warmup Steps ({currentScheduleDay.warmupSteps.length})
                  </span>
                </div>
                <div className="space-y-1 pl-1">
                  {currentScheduleDay.warmupSteps.map((step, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-neutral-300 font-medium">
                      <span className="w-4 h-4 rounded-full bg-neutral-800 text-white font-mono text-[9px] flex items-center justify-center font-bold shrink-0">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Exercises List & Completion Controls */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold font-mono text-neutral-400 uppercase">
                  Designated Exercises ({currentScheduleDay.exercises?.length || 0})
                </span>
                <span className="text-[10px] font-mono text-neutral-400">
                  Tap exercise to mark done
                </span>
              </div>

              {currentScheduleDay.exercises && currentScheduleDay.exercises.length > 0 ? (
                <div className="space-y-2">
                  {currentScheduleDay.exercises.map((ex, idx) => {
                    const trackedEx = activeDayWorkout.exercises.find((e) => e.id === ex.id || e.name === ex.name);
                    const isDone = trackedEx ? trackedEx.completed : false;

                    return (
                      <div
                        key={ex.id || idx}
                        onClick={() => handleToggleActiveDayExercise(ex.id)}
                        className={`border rounded-xl p-3 flex items-center justify-between cursor-pointer transition-all ${
                          isDone
                            ? 'bg-neutral-900/90 border-neutral-700'
                            : 'bg-neutral-900/50 hover:bg-neutral-900 border-neutral-800'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          {isDone ? (
                            <CheckCircle2 className="w-5 h-5 text-white fill-white stroke-[2.5]" />
                          ) : (
                            <Circle className="w-5 h-5 text-neutral-500" />
                          )}
                          <div>
                            <span className={`text-xs font-bold block font-display ${
                              isDone ? 'line-through text-neutral-400' : 'text-white'
                            }`}>
                              {ex.name}
                            </span>
                            <span className="text-[10px] font-mono text-neutral-400">
                              {ex.sets} sets × {ex.reps} {ex.weight ? `• ${ex.weight}` : ''}
                            </span>
                          </div>
                        </div>

                        <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border ${
                          isDone
                            ? 'bg-white text-black border-white'
                            : 'bg-black text-neutral-400 border-neutral-800'
                        }`}>
                          {isDone ? 'DONE ✓' : `#${idx + 1}`}
                        </span>
                      </div>
                    );
                  })}

                  {/* Complete Workout & Save to Calendar Button */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleCompleteFullWorkout}
                      className={`w-full py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md ${
                        activeDayWorkout.completed
                          ? 'bg-neutral-900 text-white border border-neutral-700 hover:bg-neutral-850'
                          : 'bg-white text-black hover:bg-neutral-200'
                      }`}
                    >
                      {activeDayWorkout.completed ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-white" />
                          <span>✓ Workout Completed & Saved to Calendar! (Tap to Undo)</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4 stroke-[2.5]" />
                          <span>Complete {activeDay} Routine & Save to Calendar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-neutral-900/40 border border-neutral-850 rounded-xl p-4 text-center">
                  <p className="text-xs text-neutral-400">No specific exercises designated for {activeDay}.</p>
                  <button
                    onClick={handleStartEditing}
                    className="mt-2 text-xs text-white font-bold underline cursor-pointer"
                  >
                    Click "Edit {activeDay}" to add exercises from catalog
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )}

      {/* Sports Drill Catalog Modal */}
      <SportsDrillCatalogModal
        isOpen={isDrillCatalogOpen}
        onClose={() => setIsDrillCatalogOpen(false)}
        onAddDrillToTodayWorkout={handleAddSportsDrillFromModal}
        userSport={userProfile?.sport}
      />

    </div>
  );
};

