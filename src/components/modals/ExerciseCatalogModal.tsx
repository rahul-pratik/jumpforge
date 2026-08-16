<<<<<<< HEAD
import React, { useState } from 'react';
import { UserProfile, isPremiumUser, ExerciseItem } from '../../type';
import { EXERCISE_CATALOG, ExerciseCatalogItem } from '../../data/exerciseCatalog';
import { X, Search, Filter, Plus, Check, Lock, BookOpen, Flame, Dumbbell } from 'lucide-react';

interface ExerciseCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onSelectExercise: (exerciseItem: ExerciseItem) => void;
  onOpenPaywall?: () => void;
}

export const ExerciseCatalogModal: React.FC<ExerciseCatalogModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onSelectExercise,
  onOpenPaywall,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const isPremium = isPremiumUser(userProfile);

  if (!isOpen) return null;

  const categories = [
    'All',
    'Warmup & Potentiation',
    'Plyometrics',
    'Lower Power',
    'Core & Mobility',
    'Jump Testing',
  ];

  const filteredCatalog = EXERCISE_CATALOG.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.targetMuscles.some((m) => m.toLowerCase().includes(searchQuery.toLowerCase())) ||
      item.equipment.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAdd = (item: ExerciseCatalogItem) => {
    const newItem: ExerciseItem = {
      id: 'ex-cat-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      name: item.name,
      sets: item.defSets,
      reps: item.defReps,
      completed: false,
    };
    onSelectExercise(newItem);
    setAddedIds((prev) => ({ ...prev, [item.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [item.id]: false }));
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-neutral-950 border border-neutral-800 w-full max-w-lg rounded-2xl p-5 shadow-2xl relative text-white max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-900 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white text-black flex items-center justify-center font-bold">
              <BookOpen className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-sm font-bold font-display uppercase tracking-wider">
                Exercise Catalog
              </h2>
              <p className="text-[10px] text-neutral-400">
                Browse exercises & add to your daily workout
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tier Status Banner */}
        <div className="mt-3 bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 flex items-center justify-between text-xs shrink-0">
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
              isPremium ? 'bg-white text-black' : 'bg-neutral-800 text-neutral-300 border border-neutral-700'
            }`}>
              {isPremium ? 'PRO ATHLETE' : 'FREE TIER'}
            </span>
            <span className="text-[11px] text-neutral-300">
              {isPremium ? 'Full procedure guides unlocked' : 'Exercise list unlocked • Procedures hidden'}
            </span>
          </div>

          {!isPremium && onOpenPaywall && (
            <button
              onClick={() => {
                onClose();
                onOpenPaywall();
              }}
              className="text-[10px] font-bold text-white underline flex items-center gap-1 hover:text-neutral-200"
            >
              <Lock className="w-3 h-3" />
              <span>Unlock Cues</span>
            </button>
          )}
        </div>

        {/* Search & Filter */}
        <div className="mt-3 space-y-2 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search exercise name, muscle, equipment..."
              className="w-full bg-black border border-neutral-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-white"
            />
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-[10px] font-mono whitespace-nowrap px-2.5 py-1 rounded-lg border transition-all ${
                  selectedCategory === cat
                    ? 'bg-white text-black border-white font-bold'
                    : 'bg-black text-neutral-400 border-neutral-850 hover:border-neutral-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Catalog List */}
        <div className="mt-3 flex-1 overflow-y-auto space-y-3 pr-1">
          {filteredCatalog.length > 0 ? (
            filteredCatalog.map((item) => {
              const isAdded = addedIds[item.id];
              return (
                <div
                  key={item.id}
                  className="bg-neutral-900/80 border border-neutral-850 rounded-xl p-3.5 space-y-2 hover:border-neutral-750 transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        {item.category === 'Warmup & Potentiation' && (
                          <Flame className="w-3.5 h-3.5 text-white fill-white shrink-0" />
                        )}
                        <h3 className="text-xs font-bold text-white font-display">
                          {item.name}
                        </h3>
                      </div>
                      <span className="text-[10px] font-mono text-neutral-400 block mt-0.5">
                        {item.category} • {item.subCategory} • {item.difficulty}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAdd(item)}
                      className={`text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all shrink-0 cursor-pointer ${
                        isAdded
                          ? 'bg-neutral-800 text-white border border-neutral-700'
                          : 'bg-white text-black hover:bg-neutral-200 shadow-sm'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3 h-3 stroke-[3]" />
                          <span>Added!</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3 h-3 stroke-[2.5]" />
                          <span>Add to Daily</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Target Muscles & Default sets */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span className="bg-black text-neutral-300 font-mono px-2 py-0.5 rounded border border-neutral-800">
                      {item.defSets} sets × {item.defReps}
                    </span>
                    <span className="bg-black text-neutral-400 font-mono px-2 py-0.5 rounded border border-neutral-800">
                      {item.equipment}
                    </span>
                  </div>

                  {/* Procedure Details - Gated for Premium vs Free */}
                  {isPremium ? (
                    <div className="space-y-1.5 pt-1 border-t border-neutral-850 text-xs">
                      <p className="text-neutral-300 leading-relaxed bg-black/60 p-2 rounded-lg border border-neutral-850">
                        <strong className="text-white font-mono uppercase text-[10px]">Procedure:</strong> {item.procedure}
                      </p>
                      <p className="text-neutral-400 text-[11px] italic">
                        <strong className="text-neutral-300 font-mono uppercase text-[10px]">Pro Cue:</strong> "{item.proTip}"
                      </p>
                    </div>
                  ) : (
                    <div className="pt-1 border-t border-neutral-850">
                      <div className="bg-black/50 border border-neutral-850 rounded-lg p-2.5 text-[11px] flex items-center justify-between text-neutral-400">
                        <div className="flex items-center gap-2">
                          <Lock className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                          <span>Procedure steps & pro cues hidden (Free Tier)</span>
                        </div>
                        {onOpenPaywall && (
                          <button
                            onClick={() => {
                              onClose();
                              onOpenPaywall();
                            }}
                            className="text-[10px] font-bold text-white underline shrink-0"
                          >
                            Upgrade
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="py-8 text-center text-xs text-neutral-400">
              No exercises match your search query.
            </div>
          )}
        </div>

        {/* Close button */}
        <div className="pt-3 border-t border-neutral-900 shrink-0">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-white font-bold rounded-xl text-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
=======
import React, { useState } from 'react';
import { UserProfile, isPremiumUser, ExerciseItem } from '../../type';
import { EXERCISE_CATALOG, ExerciseCatalogItem } from '../../data/exerciseCatalog';
import { X, Search, Filter, Plus, Check, Lock, BookOpen, Flame, Dumbbell } from 'lucide-react';

interface ExerciseCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onSelectExercise: (exerciseItem: ExerciseItem) => void;
  onOpenPaywall?: () => void;
}

export const ExerciseCatalogModal: React.FC<ExerciseCatalogModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onSelectExercise,
  onOpenPaywall,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const isPremium = isPremiumUser(userProfile);

  if (!isOpen) return null;

  const categories = [
    'All',
    'Warmup & Potentiation',
    'Plyometrics',
    'Lower Power',
    'Core & Mobility',
    'Jump Testing',
  ];

  const filteredCatalog = EXERCISE_CATALOG.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.targetMuscles.some((m) => m.toLowerCase().includes(searchQuery.toLowerCase())) ||
      item.equipment.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAdd = (item: ExerciseCatalogItem) => {
    const newItem: ExerciseItem = {
      id: 'ex-cat-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      name: item.name,
      sets: item.defSets,
      reps: item.defReps,
      completed: false,
    };
    onSelectExercise(newItem);
    setAddedIds((prev) => ({ ...prev, [item.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [item.id]: false }));
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-neutral-950 border border-neutral-800 w-full max-w-lg rounded-2xl p-5 shadow-2xl relative text-white max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-900 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white text-black flex items-center justify-center font-bold">
              <BookOpen className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-sm font-bold font-display uppercase tracking-wider">
                Exercise Catalog
              </h2>
              <p className="text-[10px] text-neutral-400">
                Browse exercises & add to your daily workout
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tier Status Banner */}
        <div className="mt-3 bg-neutral-900 border border-neutral-800 rounded-xl p-2.5 flex items-center justify-between text-xs shrink-0">
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
              isPremium ? 'bg-white text-black' : 'bg-neutral-800 text-neutral-300 border border-neutral-700'
            }`}>
              {isPremium ? 'PRO ATHLETE' : 'FREE TIER'}
            </span>
            <span className="text-[11px] text-neutral-300">
              {isPremium ? 'Full procedure guides unlocked' : 'Exercise list unlocked • Procedures hidden'}
            </span>
          </div>

          {!isPremium && onOpenPaywall && (
            <button
              onClick={() => {
                onClose();
                onOpenPaywall();
              }}
              className="text-[10px] font-bold text-white underline flex items-center gap-1 hover:text-neutral-200"
            >
              <Lock className="w-3 h-3" />
              <span>Unlock Cues</span>
            </button>
          )}
        </div>

        {/* Search & Filter */}
        <div className="mt-3 space-y-2 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search exercise name, muscle, equipment..."
              className="w-full bg-black border border-neutral-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-white"
            />
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-[10px] font-mono whitespace-nowrap px-2.5 py-1 rounded-lg border transition-all ${
                  selectedCategory === cat
                    ? 'bg-white text-black border-white font-bold'
                    : 'bg-black text-neutral-400 border-neutral-850 hover:border-neutral-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Catalog List */}
        <div className="mt-3 flex-1 overflow-y-auto space-y-3 pr-1">
          {filteredCatalog.length > 0 ? (
            filteredCatalog.map((item) => {
              const isAdded = addedIds[item.id];
              return (
                <div
                  key={item.id}
                  className="bg-neutral-900/80 border border-neutral-850 rounded-xl p-3.5 space-y-2 hover:border-neutral-750 transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        {item.category === 'Warmup & Potentiation' && (
                          <Flame className="w-3.5 h-3.5 text-white fill-white shrink-0" />
                        )}
                        <h3 className="text-xs font-bold text-white font-display">
                          {item.name}
                        </h3>
                      </div>
                      <span className="text-[10px] font-mono text-neutral-400 block mt-0.5">
                        {item.category} • {item.subCategory} • {item.difficulty}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAdd(item)}
                      className={`text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all shrink-0 cursor-pointer ${
                        isAdded
                          ? 'bg-neutral-800 text-white border border-neutral-700'
                          : 'bg-white text-black hover:bg-neutral-200 shadow-sm'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3 h-3 stroke-[3]" />
                          <span>Added!</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3 h-3 stroke-[2.5]" />
                          <span>Add to Daily</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Target Muscles & Default sets */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span className="bg-black text-neutral-300 font-mono px-2 py-0.5 rounded border border-neutral-800">
                      {item.defSets} sets × {item.defReps}
                    </span>
                    <span className="bg-black text-neutral-400 font-mono px-2 py-0.5 rounded border border-neutral-800">
                      {item.equipment}
                    </span>
                  </div>

                  {/* Procedure Details - Gated for Premium vs Free */}
                  {isPremium ? (
                    <div className="space-y-1.5 pt-1 border-t border-neutral-850 text-xs">
                      <p className="text-neutral-300 leading-relaxed bg-black/60 p-2 rounded-lg border border-neutral-850">
                        <strong className="text-white font-mono uppercase text-[10px]">Procedure:</strong> {item.procedure}
                      </p>
                      <p className="text-neutral-400 text-[11px] italic">
                        <strong className="text-neutral-300 font-mono uppercase text-[10px]">Pro Cue:</strong> "{item.proTip}"
                      </p>
                    </div>
                  ) : (
                    <div className="pt-1 border-t border-neutral-850">
                      <div className="bg-black/50 border border-neutral-850 rounded-lg p-2.5 text-[11px] flex items-center justify-between text-neutral-400">
                        <div className="flex items-center gap-2">
                          <Lock className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                          <span>Procedure steps & pro cues hidden (Free Tier)</span>
                        </div>
                        {onOpenPaywall && (
                          <button
                            onClick={() => {
                              onClose();
                              onOpenPaywall();
                            }}
                            className="text-[10px] font-bold text-white underline shrink-0"
                          >
                            Upgrade
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="py-8 text-center text-xs text-neutral-400">
              No exercises match your search query.
            </div>
          )}
        </div>

        {/* Close button */}
        <div className="pt-3 border-t border-neutral-900 shrink-0">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-white font-bold rounded-xl text-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
