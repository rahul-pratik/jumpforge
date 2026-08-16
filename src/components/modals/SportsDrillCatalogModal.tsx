import React, { useState } from 'react';
import { SPORTS_DRILLS } from '../../data/sportsDrills';
import { SportsDrillItem, ExerciseItem, DayOfWeek } from '../../type';
import {
  Search,
  Filter,
  X,
  Plus,
  Check,
  Zap,
  Target,
  Clock,
  Dumbbell,
  Sparkles,
  Flame,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Share2,
} from 'lucide-react';

interface SportsDrillCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddDrillToTodayWorkout?: (drillItem: ExerciseItem) => void;
  onAddDrillToScheduleDay?: (day: DayOfWeek, drillItem: ExerciseItem) => void;
  userSport?: string;
}

const CATEGORIES = [
  'All',
  'Technique & Approach',
  'Explosive Power',
  'Agility & Reaction',
  'Footwork & Plant',
  'Deceleration & Landing',
];

const SPORTS_FILTERS = [
  'All Sports',
  'Basketball',
  'Volleyball',
  'Track & Field',
  'Soccer',
  'Tennis',
  'Agility & Power',
];

const DAYS_OF_WEEK: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const SportsDrillCatalogModal: React.FC<SportsDrillCatalogModalProps> = ({
  isOpen,
  onClose,
  onAddDrillToTodayWorkout,
  onAddDrillToScheduleDay,
  userSport,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedSport, setSelectedSport] = useState<string>('All Sports');
  const [expandedDrillId, setExpandedDrillId] = useState<string | null>(null);
  const [addedDrills, setAddedDrills] = useState<Record<string, boolean>>({});
  const [targetDayByDrill, setTargetDayByDrill] = useState<Record<string, DayOfWeek>>({});

  if (!isOpen) return null;

  const filteredDrills = SPORTS_DRILLS.filter((drill) => {
    const matchesSearch =
      drill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drill.focusArea.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drill.procedure.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'All' || drill.category === selectedCategory;

    const matchesSport =
      selectedSport === 'All Sports' ||
      drill.sport.toLowerCase().includes(selectedSport.toLowerCase());

    return matchesSearch && matchesCategory && matchesSport;
  });

  const handleAddDrill = (drill: SportsDrillItem, targetDay?: DayOfWeek) => {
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

    if (targetDay && onAddDrillToScheduleDay) {
      onAddDrillToScheduleDay(targetDay, exerciseItem);
    } else if (onAddDrillToTodayWorkout) {
      onAddDrillToTodayWorkout(exerciseItem);
    }

    setAddedDrills((prev) => ({ ...prev, [drill.id]: true }));
    setTimeout(() => {
      setAddedDrills((prev) => ({ ...prev, [drill.id]: false }));
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-neutral-950 border border-neutral-800 rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 border-b border-neutral-850 flex items-center justify-between bg-neutral-900/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white text-black flex items-center justify-center font-bold">
              <Zap className="w-5 h-5 fill-black" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold font-display text-white">
                  Sports Drill Catalog
                </h2>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-neutral-800 text-neutral-300 border border-neutral-700">
                  {SPORTS_DRILLS.length} Drills
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Select sport-specific jump mechanics & agility drills
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-white cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-4 border-b border-neutral-850 space-y-3 bg-neutral-950">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search drills (e.g. Penultimate step, spike, agility cut, header)..."
              className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-white transition-colors"
            />
          </div>

          {/* Sport Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {SPORTS_FILTERS.map((sp) => (
              <button
                key={sp}
                onClick={() => setSelectedSport(sp)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-mono uppercase whitespace-nowrap transition-all cursor-pointer ${
                  selectedSport === sp
                    ? 'bg-white text-black font-bold shadow-sm'
                    : 'bg-neutral-900 text-neutral-400 border border-neutral-800 hover:text-white'
                }`}
              >
                {sp}
              </button>
            ))}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2 py-0.5 rounded-md text-[9px] font-mono uppercase whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-neutral-800 text-white font-bold border border-neutral-600'
                    : 'bg-neutral-950 text-neutral-500 border border-neutral-850 hover:text-neutral-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Drill Cards List */}
        <div className="p-4 overflow-y-auto flex-1 space-y-3 divide-y divide-neutral-900">
          {filteredDrills.length > 0 ? (
            filteredDrills.map((drill) => {
              const isExpanded = expandedDrillId === drill.id;
              const isAdded = addedDrills[drill.id];
              const selectedDay = targetDayByDrill[drill.id] || 'Monday';

              return (
                <div
                  key={drill.id}
                  className="pt-3 first:pt-0 bg-neutral-900/40 border border-neutral-850 rounded-2xl p-3.5 space-y-2.5 transition-all hover:border-neutral-750"
                >
                  {/* Card Top Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300 border border-neutral-700">
                          {drill.sport}
                        </span>
                        <span className="text-[9px] font-mono text-neutral-400">
                          {drill.category}
                        </span>
                        <span className="text-[9px] font-mono text-amber-400">
                          • {drill.difficulty}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-white font-display">
                        {drill.name}
                      </h3>
                      <p className="text-[11px] text-neutral-400 leading-snug">
                        <strong className="text-neutral-300">Focus:</strong> {drill.focusArea}
                      </p>
                    </div>

                    <div className="text-right shrink-0 space-y-1">
                      <span className="text-[10px] font-mono text-neutral-400 block">
                        {drill.setsReps}
                      </span>
                      <span className="text-[9px] font-mono text-neutral-500 block">
                        ~{drill.durationMinutes} min
                      </span>
                    </div>
                  </div>

                  {/* Actions & Day Picker */}
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-neutral-850/60">
                    <button
                      onClick={() => setExpandedDrillId(isExpanded ? null : drill.id)}
                      className="text-[10px] font-mono text-neutral-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <BookOpen className="w-3 h-3" />
                      <span>{isExpanded ? 'Hide Procedure' : 'View Execution Guide'}</span>
                      {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>

                    <div className="flex items-center gap-2">
                      {/* Day Select for Weekly Schedule */}
                      {onAddDrillToScheduleDay && (
                        <select
                          value={selectedDay}
                          onChange={(e) =>
                            setTargetDayByDrill((prev) => ({
                              ...prev,
                              [drill.id]: e.target.value as DayOfWeek,
                            }))
                          }
                          className="bg-neutral-900 border border-neutral-700 rounded-lg px-2 py-1 text-[10px] font-mono text-white"
                        >
                          {DAYS_OF_WEEK.map((d) => (
                            <option key={d} value={d}>
                              {d.slice(0, 3)}
                            </option>
                          ))}
                        </select>
                      )}

                      {/* Add Button */}
                      <button
                        onClick={() => handleAddDrill(drill, selectedDay)}
                        disabled={isAdded}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold font-display uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                          isAdded
                            ? 'bg-emerald-500 text-black'
                            : 'bg-white text-black hover:bg-neutral-200 shadow-sm'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                            <span>Added!</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                            <span>Add Drill</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Step-by-Step Guide */}
                  {isExpanded && (
                    <div className="bg-black/90 border border-neutral-800 rounded-xl p-3 space-y-2 text-xs animate-fadeIn mt-2">
                      <div>
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-300 block mb-1">
                          Step-by-Step Procedure:
                        </span>
                        <p className="text-[11px] text-neutral-300 leading-relaxed font-sans">
                          {drill.procedure}
                        </p>
                      </div>

                      <div className="bg-neutral-900/90 border border-neutral-800 rounded-lg p-2.5">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1 mb-0.5">
                          <Sparkles className="w-3 h-3 text-amber-400" />
                          Pro Coaching Tip:
                        </span>
                        <p className="text-[11px] text-neutral-300 italic">
                          "{drill.proTip}"
                        </p>
                      </div>

                      {drill.equipment && (
                        <div className="text-[10px] font-mono text-neutral-400">
                          <strong>Equipment:</strong> {drill.equipment}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="text-center py-10 space-y-2">
              <Filter className="w-8 h-8 text-neutral-600 mx-auto" />
              <p className="text-xs font-bold text-white">No sports drills found</p>
              <p className="text-[10px] text-neutral-400">
                Try searching for a different sport discipline or keyword
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
