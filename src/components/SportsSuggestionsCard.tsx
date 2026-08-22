import React, { useState } from 'react';
import { UserProfile } from '../type';
import {
  getSportProfiles,
  SportMatchGoal,
  loadSportGoalsStatus,
  saveSportGoalsStatus,
} from '../utils/sportSuggestions';
import {
  Target,
  CheckCircle2,
  Circle,
  Sparkles,
  Zap,
  ChevronDown,
  ChevronUp,
  PlusCircle,
  X,
} from 'lucide-react';

interface SportSuggestionsCardProps {
  userProfile: UserProfile;
  onAddExerciseToDaily?: (exerciseItem: any) => void;
  onOpenScheduleTab?: () => void;
}

export const SportSuggestionsCard: React.FC<SportSuggestionsCardProps> = ({
  userProfile,
}) => {
  const sportProfiles = getSportProfiles(userProfile.sports || userProfile.sport);

  // Collect the 2 goals for each sport
  const baseGoals: SportMatchGoal[] = sportProfiles.flatMap((p) => p.matchGoals);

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
      const data = localStorage.getItem(`jumpforge_custom_goals_${userProfile.sport.toLowerCase().replace(/[\s,]+/g, '_')}`);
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
      sportIcon: '⚡',
      title: customTitle.trim(),
      description: `Custom in-game target for ${userProfile.sport} performance.`,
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
      `jumpforge_custom_goals_${userProfile.sport.toLowerCase().replace(/[\s,]+/g, '_')}`,
      JSON.stringify(updated)
    );

    setCustomTitle('');
    setShowAddGoalModal(false);
  };

  const allGoals = [...customGoals, ...baseGoals];
  const completedCount = allGoals.filter((g) => completedStatus[g.id]).length;
  const progressPercent = allGoals.length > 0 ? Math.round((completedCount / allGoals.length) * 100) : 0;

  const isMultiSport = sportProfiles.length > 1;

  return (
    <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl space-y-3.5 relative overflow-hidden">
      {/* Background Subtle Sport Watermark */}
      <div className="absolute -right-3 -top-3 text-5xl opacity-10 pointer-events-none select-none">
        {sportProfiles[0]?.icon || '⚡'}
      </div>

      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-900 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-white text-black flex items-center justify-center font-bold text-base shadow-sm">
            <span>{sportProfiles[0]?.icon || '⚡'}</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono font-bold text-white uppercase tracking-wider">
                {isMultiSport
                  ? `${sportProfiles.length} SPORTS • 2 GOALS EACH`
                  : `${sportProfiles[0]?.displayName.toUpperCase()} GOALS`}
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-300">
                In-Game Objectives
              </span>
            </div>
            <h2 className="text-sm font-bold font-display text-white mt-0.5">
              Today's Match & Athletic Goals
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddGoalModal(true)}
          className="text-[11px] font-mono text-neutral-400 hover:text-white bg-neutral-900 border border-neutral-800 hover:border-neutral-700 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Add Goal</span>
        </button>
      </div>

      {/* Overview Banner / Stats */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[11px] text-neutral-300 truncate max-w-[200px]">
            Targeting <strong className="text-white">{userProfile.sport}</strong>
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

      {/* Goals List (2 goals per sport) */}
      <div className="space-y-3">
        {sportProfiles.map((profile) => {
          const profileGoals = profile.matchGoals;

          return (
            <div key={profile.sportKey} className="space-y-2">
              {isMultiSport && (
                <div className="flex items-center gap-1.5 pt-1">
                  <span className="text-xs">{profile.icon}</span>
                  <span className="text-[11px] font-bold font-display uppercase tracking-wider text-neutral-300">
                    {profile.displayName} (2 Goals)
                  </span>
                </div>
              )}

              <div className="space-y-2">
                {profileGoals.map((goal) => {
                  const isCompleted = !!completedStatus[goal.id];
                  const currentCount = goalCounts[goal.id] ?? (isCompleted ? (goal.targetCount || 1) : 0);
                  const isExpanded = expandedGoalId === goal.id;

                  return (
                    <div
                      key={goal.id}
                      className={`border rounded-xl p-3 transition-all ${
                        isCompleted
                          ? 'bg-neutral-900/40 border-neutral-800 opacity-85'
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
                            {goal.sportIcon && !isMultiSport && (
                              <span className="text-[10px]">{goal.sportIcon}</span>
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
                                Count:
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

                          {/* Pro Tip Expandable */}
                          {isExpanded && (
                            <div className="mt-2.5 pt-2 border-t border-neutral-800/80 space-y-1 text-[11px] animate-fadeIn">
                              <div className="bg-black/60 rounded-lg p-2 border border-neutral-850">
                                <div className="flex items-center gap-1 text-neutral-300 font-bold text-[10px] uppercase font-mono mb-0.5">
                                  <Zap className="w-3 h-3 text-white fill-white" />
                                  <span>Biomechanics Pro-Tip</span>
                                </div>
                                <p className="text-neutral-300 leading-relaxed text-[11px]">
                                  {goal.proTip}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Expand Details Trigger */}
                        <button
                          type="button"
                          onClick={() => setExpandedGoalId(isExpanded ? null : goal.id)}
                          className="text-neutral-500 hover:text-white p-1 rounded-lg hover:bg-neutral-800/50 transition-colors cursor-pointer"
                          title="View Pro-Tip"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Custom Goals section if user added any */}
        {customGoals.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-neutral-900">
            <span className="text-[10px] font-bold font-mono text-neutral-400 uppercase tracking-wider block">
              Custom Objectives ({customGoals.length})
            </span>
            {customGoals.map((goal) => {
              const isCompleted = !!completedStatus[goal.id];
              const currentCount = goalCounts[goal.id] ?? (isCompleted ? (goal.targetCount || 1) : 0);

              return (
                <div
                  key={goal.id}
                  className={`border rounded-xl p-3 transition-all ${
                    isCompleted
                      ? 'bg-neutral-900/40 border-neutral-800 opacity-85'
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
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30 px-1.5 py-0.2 rounded uppercase">
                          Custom
                        </span>
                        <span className="text-[9px] font-mono text-neutral-400">
                          {goal.category}
                        </span>
                      </div>
                      <h3 className={`text-xs font-bold font-display mt-1 ${isCompleted ? 'text-neutral-400 line-through' : 'text-white'}`}>
                        {goal.title}
                      </h3>
                      {goal.targetCount && (
                        <div className="mt-2 flex items-center gap-2 pt-1 border-t border-neutral-850">
                          <span className="text-[10px] font-mono text-neutral-400">Progress:</span>
                          <div className="flex items-center bg-black border border-neutral-800 rounded-lg px-1.5 py-0.5 text-[11px] font-mono font-bold text-white gap-2">
                            <button
                              type="button"
                              onClick={() => handleIncrementCount(goal, -1)}
                              className="text-neutral-400 hover:text-white px-1 font-bold cursor-pointer"
                            >
                              -
                            </button>
                            <span>{currentCount} / {goal.targetCount} {goal.unit || 'reps'}</span>
                            <button
                              type="button"
                              onClick={() => handleIncrementCount(goal, 1)}
                              className="text-neutral-400 hover:text-white px-1 font-bold cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Custom Goal Modal */}
      {showAddGoalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-neutral-950 border border-neutral-800 rounded-2xl w-full max-w-sm p-5 space-y-4 shadow-2xl relative text-white">
            <div className="flex items-center justify-between border-b border-neutral-850 pb-3">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-white" />
                <h3 className="text-sm font-bold font-display uppercase tracking-wider text-white">
                  Add Custom Goal
                </h3>
              </div>
              <button
                onClick={() => setShowAddGoalModal(false)}
                className="text-neutral-400 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddCustomGoal} className="space-y-3">
              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1">
                  Goal Objective Title
                </label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="e.g. 5 dunk attempts in run"
                  required
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1">
                    Target Count
                  </label>
                  <input
                    type="number"
                    value={customTarget}
                    onChange={(e) => setCustomTarget(Math.max(1, Number(e.target.value)))}
                    min={1}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1">
                    Unit
                  </label>
                  <input
                    type="text"
                    value={customUnit}
                    onChange={(e) => setCustomUnit(e.target.value)}
                    placeholder="dunks, headers, kills"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block mb-1">
                  Category
                </label>
                <select
                  value={customCategory}
                  onChange={(e: any) => setCustomCategory(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-white font-mono"
                >
                  <option value="Scoring Play">Scoring Play</option>
                  <option value="Aerial Duel">Aerial Duel</option>
                  <option value="Explosive Action">Explosive Action</option>
                  <option value="In-Game Skill">In-Game Skill</option>
                  <option value="Match Objective">Match Objective</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddGoalModal(false)}
                  className="flex-1 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-bold text-xs py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-white hover:bg-neutral-200 text-black font-bold text-xs py-2.5 rounded-xl transition-colors cursor-pointer"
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
