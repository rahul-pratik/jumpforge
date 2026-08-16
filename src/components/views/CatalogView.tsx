<<<<<<< HEAD
import React, { useState } from 'react';
import { UserProfile, isPremiumUser, ExerciseItem } from '../../type';
import { EXERCISE_CATALOG, ExerciseCatalogItem } from '../../data/exerciseCatalog';
import { BookOpen, Search, Flame, Lock, Check, Plus, ShieldCheck, Sparkles } from 'lucide-react';

interface CatalogViewProps {
  userProfile: UserProfile;
  onUpgrade: () => void;
  onAddExerciseToDaily?: (exerciseItem: ExerciseItem) => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  userProfile,
  onUpgrade,
  onAddExerciseToDaily,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const isPremium = isPremiumUser(userProfile);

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
    if (onAddExerciseToDaily) {
      const newItem: ExerciseItem = {
        id: 'ex-cat-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
        name: item.name,
        sets: item.defSets,
        reps: item.defReps,
        completed: false,
        procedure: item.procedure,
        proTip: item.proTip,
      };
      onAddExerciseToDaily(newItem);
      setAddedIds((prev) => ({ ...prev, [item.id]: true }));
      setTimeout(() => {
        setAddedIds((prev) => ({ ...prev, [item.id]: false }));
      }, 1500);
    }
  };

  return (
    <div className="space-y-4 max-w-md mx-auto pb-24 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-neutral-900 via-black to-neutral-950 border border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-hidden">
        <div className="flex items-center justify-between border-b border-neutral-850 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white text-black flex items-center justify-center font-bold">
              <BookOpen className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-base font-bold font-display uppercase tracking-wider text-white">
                Exercise & Procedure Library
              </h1>
              <p className="text-[11px] text-neutral-400">
                Complete jump biomechanics & execution references
              </p>
            </div>
          </div>
        </div>

        {/* Tier Status Card */}
        <div className="mt-3 bg-neutral-900/90 border border-neutral-800 rounded-xl p-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded uppercase ${
              isPremium ? 'bg-white text-black' : 'bg-neutral-800 text-neutral-300 border border-neutral-700'
            }`}>
              {isPremium ? 'PRO ATHLETE' : 'FREE TIER'}
            </span>
            <span className="text-[11px] text-neutral-300">
              {isPremium ? 'Step-by-step procedures unlocked' : 'Procedure guides locked'}
            </span>
          </div>

          {!isPremium && (
            <button
              onClick={onUpgrade}
              className="text-[10px] font-bold font-mono bg-white text-black px-2.5 py-1 rounded-lg hover:bg-neutral-200 transition-colors flex items-center gap-1 shadow"
            >
              <Sparkles className="w-3 h-3 fill-black" />
              <span>Unlock Pro</span>
            </button>
          )}
        </div>
      </div>

      {/* Search Bar & Categories */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search exercises, muscles, equipment..."
            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white focus:outline-none focus:border-white transition-colors"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-[11px] font-mono whitespace-nowrap px-3 py-1.5 rounded-lg border transition-all ${
                selectedCategory === cat
                  ? 'bg-white text-black border-white font-bold shadow-sm'
                  : 'bg-neutral-950 text-neutral-400 border-neutral-850 hover:border-neutral-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Catalog Items List */}
      <div className="space-y-3">
        {filteredCatalog.length > 0 ? (
          filteredCatalog.map((item) => {
            const isAdded = addedIds[item.id];
            return (
              <div
                key={item.id}
                className="bg-neutral-900/80 border border-neutral-850 rounded-2xl p-4 space-y-3 hover:border-neutral-750 transition-all shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      {item.category === 'Warmup & Potentiation' && (
                        <Flame className="w-3.5 h-3.5 text-white fill-white shrink-0" />
                      )}
                      <h3 className="text-sm font-bold text-white font-display">
                        {item.name}
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono text-neutral-400 block mt-0.5">
                      {item.category} • {item.subCategory} • {item.difficulty}
                    </span>
                  </div>

                  {onAddExerciseToDaily && (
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
                  )}
                </div>

                {/* Target Specs */}
                <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                  <span className="bg-black text-white font-mono font-bold px-2.5 py-1 rounded-lg border border-neutral-800">
                    {item.defSets} sets × {item.defReps}
                  </span>
                  <span className="bg-black text-neutral-300 font-mono px-2.5 py-1 rounded-lg border border-neutral-800">
                    {item.equipment}
                  </span>
                  {item.targetMuscles.map((m, mIdx) => (
                    <span key={mIdx} className="bg-neutral-950 text-neutral-400 font-mono px-2 py-0.5 rounded border border-neutral-850">
                      {m}
                    </span>
                  ))}
                </div>

                {/* Procedure Reference Section */}
                {isPremium ? (
                  <div className="space-y-2 pt-2 border-t border-neutral-850 text-xs">
                    <div className="bg-black/60 p-3 rounded-xl border border-neutral-850 space-y-1">
                      <span className="text-[10px] font-mono font-bold uppercase text-white block tracking-wider">
                        PROCEDURE REFERENCE:
                      </span>
                      <p className="text-neutral-300 leading-relaxed text-[11px] sm:text-xs">
                        {item.procedure}
                      </p>
                    </div>

                    <div className="bg-neutral-950 p-2.5 rounded-xl border border-neutral-850">
                      <span className="text-[10px] font-mono font-bold uppercase text-neutral-400 block">
                        PRO CUE:
                      </span>
                      <p className="text-neutral-300 italic text-[11px] mt-0.5">
                        "{item.proTip}"
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-neutral-850">
                    <div className="bg-black/70 border border-neutral-800 rounded-xl p-3 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-neutral-400 shrink-0" />
                        <div>
                          <span className="text-[11px] font-bold text-white block">
                            Procedure Reference Locked
                          </span>
                          <span className="text-[10px] text-neutral-400 block">
                            Pro Athlete membership required for step-by-step guides
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={onUpgrade}
                        className="text-[10px] font-bold font-mono bg-white text-black px-2.5 py-1 rounded-lg hover:bg-neutral-200 transition-colors shrink-0"
                      >
                        Upgrade
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="py-12 text-center text-xs text-neutral-400 bg-neutral-900/50 border border-neutral-850 rounded-2xl">
            No exercises found matching "{searchQuery}".
          </div>
        )}
      </div>
    </div>
  );
=======
import React, { useState } from 'react';
import { UserProfile, isPremiumUser, ExerciseItem } from '../../type';
import { EXERCISE_CATALOG, ExerciseCatalogItem } from '../../data/exerciseCatalog';
import { BookOpen, Search, Flame, Lock, Check, Plus, ShieldCheck, Sparkles } from 'lucide-react';

interface CatalogViewProps {
  userProfile: UserProfile;
  onUpgrade: () => void;
  onAddExerciseToDaily?: (exerciseItem: ExerciseItem) => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  userProfile,
  onUpgrade,
  onAddExerciseToDaily,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const isPremium = isPremiumUser(userProfile);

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
    if (onAddExerciseToDaily) {
      const newItem: ExerciseItem = {
        id: 'ex-cat-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
        name: item.name,
        sets: item.defSets,
        reps: item.defReps,
        completed: false,
        procedure: item.procedure,
        proTip: item.proTip,
      };
      onAddExerciseToDaily(newItem);
      setAddedIds((prev) => ({ ...prev, [item.id]: true }));
      setTimeout(() => {
        setAddedIds((prev) => ({ ...prev, [item.id]: false }));
      }, 1500);
    }
  };

  return (
    <div className="space-y-4 max-w-md mx-auto pb-24 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-neutral-900 via-black to-neutral-950 border border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-hidden">
        <div className="flex items-center justify-between border-b border-neutral-850 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white text-black flex items-center justify-center font-bold">
              <BookOpen className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-base font-bold font-display uppercase tracking-wider text-white">
                Exercise & Procedure Library
              </h1>
              <p className="text-[11px] text-neutral-400">
                Complete jump biomechanics & execution references
              </p>
            </div>
          </div>
        </div>

        {/* Tier Status Card */}
        <div className="mt-3 bg-neutral-900/90 border border-neutral-800 rounded-xl p-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded uppercase ${
              isPremium ? 'bg-white text-black' : 'bg-neutral-800 text-neutral-300 border border-neutral-700'
            }`}>
              {isPremium ? 'PRO ATHLETE' : 'FREE TIER'}
            </span>
            <span className="text-[11px] text-neutral-300">
              {isPremium ? 'Step-by-step procedures unlocked' : 'Procedure guides locked'}
            </span>
          </div>

          {!isPremium && (
            <button
              onClick={onUpgrade}
              className="text-[10px] font-bold font-mono bg-white text-black px-2.5 py-1 rounded-lg hover:bg-neutral-200 transition-colors flex items-center gap-1 shadow"
            >
              <Sparkles className="w-3 h-3 fill-black" />
              <span>Unlock Pro</span>
            </button>
          )}
        </div>
      </div>

      {/* Search Bar & Categories */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search exercises, muscles, equipment..."
            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white focus:outline-none focus:border-white transition-colors"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-[11px] font-mono whitespace-nowrap px-3 py-1.5 rounded-lg border transition-all ${
                selectedCategory === cat
                  ? 'bg-white text-black border-white font-bold shadow-sm'
                  : 'bg-neutral-950 text-neutral-400 border-neutral-850 hover:border-neutral-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Catalog Items List */}
      <div className="space-y-3">
        {filteredCatalog.length > 0 ? (
          filteredCatalog.map((item) => {
            const isAdded = addedIds[item.id];
            return (
              <div
                key={item.id}
                className="bg-neutral-900/80 border border-neutral-850 rounded-2xl p-4 space-y-3 hover:border-neutral-750 transition-all shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      {item.category === 'Warmup & Potentiation' && (
                        <Flame className="w-3.5 h-3.5 text-white fill-white shrink-0" />
                      )}
                      <h3 className="text-sm font-bold text-white font-display">
                        {item.name}
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono text-neutral-400 block mt-0.5">
                      {item.category} • {item.subCategory} • {item.difficulty}
                    </span>
                  </div>

                  {onAddExerciseToDaily && (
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
                  )}
                </div>

                {/* Target Specs */}
                <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                  <span className="bg-black text-white font-mono font-bold px-2.5 py-1 rounded-lg border border-neutral-800">
                    {item.defSets} sets × {item.defReps}
                  </span>
                  <span className="bg-black text-neutral-300 font-mono px-2.5 py-1 rounded-lg border border-neutral-800">
                    {item.equipment}
                  </span>
                  {item.targetMuscles.map((m, mIdx) => (
                    <span key={mIdx} className="bg-neutral-950 text-neutral-400 font-mono px-2 py-0.5 rounded border border-neutral-850">
                      {m}
                    </span>
                  ))}
                </div>

                {/* Procedure Reference Section */}
                {isPremium ? (
                  <div className="space-y-2 pt-2 border-t border-neutral-850 text-xs">
                    <div className="bg-black/60 p-3 rounded-xl border border-neutral-850 space-y-1">
                      <span className="text-[10px] font-mono font-bold uppercase text-white block tracking-wider">
                        PROCEDURE REFERENCE:
                      </span>
                      <p className="text-neutral-300 leading-relaxed text-[11px] sm:text-xs">
                        {item.procedure}
                      </p>
                    </div>

                    <div className="bg-neutral-950 p-2.5 rounded-xl border border-neutral-850">
                      <span className="text-[10px] font-mono font-bold uppercase text-neutral-400 block">
                        PRO CUE:
                      </span>
                      <p className="text-neutral-300 italic text-[11px] mt-0.5">
                        "{item.proTip}"
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-neutral-850">
                    <div className="bg-black/70 border border-neutral-800 rounded-xl p-3 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-neutral-400 shrink-0" />
                        <div>
                          <span className="text-[11px] font-bold text-white block">
                            Procedure Reference Locked
                          </span>
                          <span className="text-[10px] text-neutral-400 block">
                            Pro Athlete membership required for step-by-step guides
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={onUpgrade}
                        className="text-[10px] font-bold font-mono bg-white text-black px-2.5 py-1 rounded-lg hover:bg-neutral-200 transition-colors shrink-0"
                      >
                        Upgrade
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="py-12 text-center text-xs text-neutral-400 bg-neutral-900/50 border border-neutral-850 rounded-2xl">
            No exercises found matching "{searchQuery}".
          </div>
        )}
      </div>
    </div>
  );
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
};