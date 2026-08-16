import React, { useState, useEffect } from 'react';
import { UserProfile, ExerciseItem } from '../type';
import {
  getSportProfile,
  SportMatchGoal,
  loadSportGoalsStatus,
  saveSportGoalsStatus,
  createExerciseFromSportDrill,
} from '../utils/sportSuggestions';
import {
  Trophy,
  CheckCircle2,
  Circle,
  Plus,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  Target,
  Flame,
  Zap,
  Info,
  RefreshCw,
  PlusCircle,
  Award,
} from 'lucide-react';

interface SportSuggestionsCardProps {
  userProfile: UserProfile;
  onAddExerciseToDaily?: (exerciseItem: ExerciseItem) => void;
  onOpenScheduleTab?: () => void;
}

export const SportSuggestionsCard: React.FC<SportSuggestionsCardProps> = ({
  userProfile,
  onAddExerciseToDaily,
  onOpenScheduleTab,
}) => {
  const sportProfile = getSportProfile(userProfile.sport);

  // Completion statuses
  const [completedStatus, setCompletedStatus] = useState<Record<string, boolean>>(loadSportGoalsStatus);
  const [goalCounts, setGoalCounts] = useState<Record<string, number>>(() => {
    try {
      const data = localStorage.getItem('jumpforge_sport_goal_counts');
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error(e);
    }
    return {};
  });

  // Custom goals added by user
  const [customGoals, setCustomGoals] = useState<SportMatchGoal[]>(() => {
    try {
      const data = localStorage.getItem(`jumpforge_custom_goals_${userProfile.sport.toLowerCase().replace(/\s+/g, '_')}`);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // Active expanded goal for pro-tip inspection
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(null);

  // Add custom goal form
  const [showAddGoalModal, setShowAddGoalModal] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customTarget, setCustomTarget] = useState<number>(2);
  const [customUnit, setCustomUnit] = useState('times');
  const [customCategory, setCustomCategory] = useState<'Match Objective' | 'In-Game Skill' | 'Aerial Duel' | 'Explosive Action' | 'Scoring Play'>('Scoring Play');

  // Sport drill added feedback
  const [drillAddedName, setDrillAddedName] = useState<string | null>(null);

  // Active tab inside card (Match Goals vs Sport Drills)
  const [activeTab, setActiveTab] = useState<'goals' | 'drills'>('goals');

  // Save completion status
  const handleToggleGoal = (goalId: string, targetCount?: number) => {
    const nextCompleted = !completedStatus[goalId];
    const newStatus = { ...completedStatus, [goalId]: nextCompleted };
    setCompletedStatus(newStatus);
    saveSportGoalsStatus(newStatus);

    if (nextCompleted && targetCount) {
      const newCounts = { ...goalCounts, [goalId]: targetCount };
      setGoalCounts(newCounts);
      localStorage.setItem('jumpforge_sport_goal_counts', JSON.stringify(newCounts));
    }
  };

  const handleIncrementCount = (goal: SportMatchGoal, delta: number) => {
    const current = goalCounts[goal.id] ?? (completedStatus[goal.id] ? (goal.targetCount || 1) : 0);
    const updated = Math.max(0, current + delta);
    const newCounts = { ...goalCounts, [goal.id]: updated };
    setGoalCounts(newCounts);
    localStorage.setItem('jumpforge_sport_goal_counts', JSON.stringify(newCounts));

    if (goal.targetCount && updated >= goal.targetCount) {
      if (!completedStatus[goal.id]) {
        const newStatus = { ...completedStatus, [goal.id]: true };
        setCompletedStatus(newStatus);
        saveSportGoalsStatus(newStatus);
      }
    } else if (goal.targetCount && updated < goal.targetCount && completedStatus[goal.id]) {
      const newStatus = { ...completedStatus, [goal.id]: false };
      setCompletedStatus(newStatus);
      saveSportGoalsStatus(newStatus);
    }
  };

  const handleAddCustomGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;

    const newGoal: SportMatchGoal = {
      id: `custom-goal-${Date.now()}`,
      sport: userProfile.sport,
      title: customTitle.trim(),
      description: `Custom in-game target for ${userProfile.sport} match performance.`,
      category: customCategory,
      targetCount: customTarget > 0 ? customTarget : undefined,
      unit: customUnit.trim() || 'reps',
      proTip: 'Focus on explosive approach speed and maximum vertical extension during match moments.',
      suggestedDrill: `${userProfile.sport} Approach Jump & Power Mechanics (3 sets × 4 reps)`,
      completed: false,
      isCustom: true,
    };

    const updated = [newGoal, ...customGoals];
    setCustomGoals(updated);
    localStorage.setItem(
      `jumpforge_custom_goals_${userProfile.sport.toLowerCase().replace(/\s+/g, '_')}`,
      JSON.stringify(updated)
    );

    setCustomTitle('');
    setShowAddGoalModal(false);
  };

  const handleAddDrillToRoutine = (drill: typeof sportProfile.sportDrills[0]) => {
    if (onAddExerciseToDaily) {
      const exerciseItem = createExerciseFromSportDrill(drill);
      onAddExerciseToDaily(exerciseItem);
      setDrillAddedName(drill.name);
      setTimeout(() => setDrillAddedName(null), 2500);
    }
  };

  const allGoals = [...customGoals, ...sportProfile.matchGoals];
  const completedCount = allGoals.filter((g) => completedStatus[g.id]).length;
  const progressPercent = allGoals.length > 0 ? Math.round((completedCount / allGoals.length) * 100) : 0;

  return (
    <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl space-y-3.5 relative overflow-hidden">
      {/* Background Subtle Sport Watermark */}
      <div className="absolute -right-3 -top-3 text-5xl opacity-10 pointer-events-none select-none">
        {sportProfile.icon}
      </div>

      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-900 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-white text-black flex items-center justify-center font-bold text-base shadow-sm">
            <span>{sportProfile.icon}</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono font-bold text-white uppercase tracking-wider">
                {sportProfile.displayName.toUpperCase()} MATCH OBJECTIVES
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-300">
                In-Game Skills
              </span>
            </div>
            <h2 className="text-sm font-bold font-display text-white mt-0.5">
              Suggestions & Sport Challenges
            </h2>
          </div>
        </div>

        {/* Tab Switcher: Match Goals vs Sport Drills */}
        <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-lg p-0.5 text-[10px] font-mono">
          <button
            type="button"
            onClick={() => setActiveTab('goals')}
            className={`px-2 py-1 rounded transition-colors font-bold cursor-pointer flex items-center gap-1 ${
              activeTab === 'goals' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Target className="w-3 h-3" />
            <span>Match Goals</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('drills')}
            className={`px-2 py-1 rounded transition-colors font-bold cursor-pointer flex items-center gap-1 ${
              activeTab === 'drills' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Dumbbell className="w-3 h-3" />
            <span>Drills</span>
          </button>
        </div>
      </div>

      {/* Overview Banner / Stats */}
      {activeTab === 'goals' ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[11px] text-neutral-300">
              Today's in-game objectives for <strong className="text-white">{userProfile.sport}</strong>
            </span>
            <span className="text-[11px] font-mono font-bold text-white">
              {completedCount} / {allGoals.length} Completed ({progressPercent}%)
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-neutral-900 rounded-full h-1.5 overflow-hidden border border-neutral-800">
            <div
              className="bg-white h-full transition-all duration-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      ) : (
        <p className="text-xs text-neutral-400">
          Explosive sport-specific biomechanics drills tailored for <strong className="text-white">{userProfile.sport}</strong>. Add them straight into your daily workout routine.
        </p>
      )}

      {/* Notification if drill added */}
      {drillAddedName && (
        <div className="bg-white text-black rounded-xl p-2.5 flex items-center justify-between text-xs font-semibold animate-fadeIn shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-black stroke-[2.5]" />
            <span>Added "{drillAddedName}" to today's workout!</span>
          </div>
          {onOpenScheduleTab && (
            <button
              onClick={onOpenScheduleTab}
              className="text-[10px] font-bold font-mono underline hover:opacity-80"
            >
              View
            </button>
          )}
        </div>
      )}

      {/* Tab Content: Match Goals */}
      {activeTab === 'goals' && (
        <div className="space-y-2">
          {allGoals.map((goal) => {
            const isCompleted = !!completedStatus[goal.id];
            const currentCount = goalCounts[goal.id] ?? (isCompleted ? (goal.targetCount || 1) : 0);
            const isExpanded = expandedGoalId === goal.id;

            return (
              <div
                key={goal.id}
                className={`border rounded-xl p-3 transition-all ${
                  isCompleted
                    ? 'bg-neutral-900/40 border-neutral-800 opacity-90'
                    : 'bg-neutral-900/80 hover:bg-neutral-900 border-neutral-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleToggleGoal(goal.id, goal.targetCount)}
                    className="mt-0.5 flex-shrink-0 cursor-pointer focus:outline-none"
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-white fill-white stroke-[2.5]" />
                    ) : (
                      <Circle className="w-4 h-4 text-neutral-500 hover:text-neutral-300 transition-colors" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                        goal.category === 'Scoring Play'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : goal.category === 'Aerial Duel'
                          ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                          : 'bg-neutral-800 text-neutral-300 border border-neutral-700'
                      }`}>
                        {goal.category}
                      </span>
                      {goal.isCustom && (
                        <span className="text-[9px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30 px-1.5 py-0.2 rounded">
                          Custom
                        </span>
                      )}
                    </div>

                    <h3 className={`text-xs font-bold font-display mt-1 ${
                      isCompleted ? 'text-neutral-400 line-through' : 'text-white'
                    }`}>
                      {goal.title}
                    </h3>
                    <p className="text-[11px] text-neutral-400 mt-0.5 leading-snug">
                      {goal.description}
                    </p>

                    {/* Interactive Count Controls if Target exists */}
                    {goal.targetCount && (
                      <div className="mt-2 flex items-center gap-2 pt-1 border-t border-neutral-850">
                        <span className="text-[10px] font-mono text-neutral-400">
                          Match Progress:
                        </span>
                        <div className="flex items-center bg-black border border-neutral-800 rounded-lg px-1.5 py-0.5 text-[11px] font-mono font-bold text-white gap-2">
                          <button
                            type="button"
                            onClick={() => handleIncrementCount(goal, -1)}
                            className="text-neutral-400 hover:text-white px-1 font-bold cursor-pointer"
                          >
                            -
                          </button>
                          <span className={currentCount >= goal.targetCount ? 'text-white font-extrabold' : 'text-neutral-300'}>
                            {currentCount} / {goal.targetCount} {goal.unit || 'reps'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleIncrementCount(goal, 1)}
                            className="text-neutral-400 hover:text-white px-1 font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        {currentCount >= goal.targetCount && (
                          <span className="text-[10px] font-bold font-mono text-white flex items-center gap-0.5">
                            <Sparkles className="w-3 h-3 fill-white text-white" />
                            Target Met!
                          </span>
                        )}
                      </div>
                    )}

                    {/* Pro Tip & Suggested Warm-up Drill Expandable */}
                    {isExpanded && (
                      <div className="mt-2.5 pt-2 border-t border-neutral-800/80 space-y-1.5 text-[11px] animate-fadeIn">
                        <div className="bg-black/60 rounded-lg p-2 border border-neutral-850">
                          <div className="flex items-center gap-1 text-neutral-300 font-bold text-[10px] uppercase font-mono mb-0.5">
                            <Zap className="w-3 h-3 text-white fill-white" />
                            <span>Execution Pro-Tip:</span>
                          </div>
                          <p className="text-neutral-300 text-[11px] leading-relaxed">
                            {goal.proTip}
                          </p>
                        </div>

                        <div className="bg-black/60 rounded-lg p-2 border border-neutral-850">
                          <div className="flex items-center gap-1 text-neutral-300 font-bold text-[10px] uppercase font-mono mb-0.5">
                            <Flame className="w-3 h-3 text-white fill-white" />
                            <span>Recommended Preparation Drill:</span>
                          </div>
                          <p className="text-neutral-300 text-[11px] leading-relaxed">
                            {goal.suggestedDrill}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Expand button */}
                  <button
                    type="button"
                    onClick={() => setExpandedGoalId(isExpanded ? null : goal.id)}
                    className="text-neutral-500 hover:text-neutral-300 p-1 transition-colors cursor-pointer"
                    title={isExpanded ? 'Hide Pro Tip' : 'Show Pro Tip & Drill'}
                  >
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}

          {/* Action Row: Add Custom Goal */}
          <div className="pt-1 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowAddGoalModal(true)}
              className="flex-1 py-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 hover:border-neutral-700 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Custom Match Goal</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab Content: Sport Drills Library */}
      {activeTab === 'drills' && (
        <div className="space-y-2">
          {sportProfile.sportDrills.map((drill, idx) => (
            <div
              key={idx}
              className="bg-neutral-900/70 border border-neutral-800 rounded-xl p-3 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono font-bold text-white bg-neutral-800 px-2 py-0.5 rounded">
                      {drill.sets} SETS × {drill.reps}
                    </span>
                    <span className="text-[10px] font-mono text-neutral-400">
                      • {drill.equipment}
                    </span>
                  </div>
                  <h3 className="text-xs font-bold font-display text-white mt-1">
                    {drill.name}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => handleAddDrillToRoutine(drill)}
                  className="bg-white text-black hover:bg-neutral-200 text-[11px] font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-all shadow-sm cursor-pointer shrink-0 active:scale-95"
                  title="Add drill directly to today's workout"
                >
                  <Plus className="w-3 h-3 stroke-[3]" />
                  <span>Add to Routine</span>
                </button>
              </div>

              <p className="text-[11px] text-neutral-300 leading-snug">
                {drill.procedure}
              </p>

              <div className="bg-black/60 border border-neutral-850 rounded-lg p-2 flex items-start gap-1.5">
                <Zap className="w-3 h-3 text-white fill-white shrink-0 mt-0.5" />
                <p className="text-[10px] text-neutral-300">
                  <strong className="text-white">Pro Tip:</strong> {drill.proTip}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Custom Goal Modal / Dialog */}
      {showAddGoalModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-950 border border-neutral-800 rounded-2xl max-w-sm w-full p-4.5 space-y-3.5 shadow-2xl animate-scaleIn">
            <div className="flex items-center justify-between border-b border-neutral-850 pb-2.5">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-white" />
                <h3 className="text-sm font-bold font-display uppercase tracking-wider text-white">
                  Add {userProfile.sport} Match Goal
                </h3>
              </div>
              <button
                onClick={() => setShowAddGoalModal(false)}
                className="text-neutral-400 hover:text-white text-xs font-mono px-2 py-1 rounded"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCustomGoal} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-neutral-300 uppercase tracking-wider block mb-1">
                  Goal Title / In-Game Challenge
                </label>
                <input
                  type="text"
                  required
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder={`e.g. Score 2 header goals today in match or Dunk 5 times`}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-neutral-300 uppercase tracking-wider block mb-1">
                    Target Count
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={customTarget}
                    onChange={(e) => setCustomTarget(parseInt(e.target.value) || 1)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-neutral-300 uppercase tracking-wider block mb-1">
                    Unit / Rep Type
                  </label>
                  <input
                    type="text"
                    value={customUnit}
                    onChange={(e) => setCustomUnit(e.target.value)}
                    placeholder="e.g. dunks, headers, kills"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-neutral-300 uppercase tracking-wider block mb-1">
                  Category
                </label>
                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value as any)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white"
                >
                  <option value="Scoring Play">Scoring Play (Goals, Dunks, Spikes)</option>
                  <option value="Match Objective">Match Objective (Takeoffs, Separation)</option>
                  <option value="Aerial Duel">Aerial Duel (Rebounds, Headers, Blocks)</option>
                  <option value="In-Game Skill">In-Game Skill (Shot Contests, Serves)</option>
                  <option value="Explosive Action">Explosive Action (Step-backs, Evasions)</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-neutral-850">
                <button
                  type="button"
                  onClick={() => setShowAddGoalModal(false)}
                  className="flex-1 py-2 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 rounded-xl text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-white hover:bg-neutral-200 text-black rounded-xl text-xs font-bold transition-all shadow-md active:scale-95"
                >
                  Save Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
