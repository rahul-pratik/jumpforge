import React, { useState } from 'react';
import { SPORTS_LIST, SportOption } from '../data/sports';
import { Check, Sparkles, Trophy, Plus, X } from 'lucide-react';

interface SportSelectorProps {
  selectedSport?: string;
  selectedSports?: string[];
  onSelectSport?: (sportName: string) => void;
  onSelectSports?: (sportNames: string[]) => void;
  compact?: boolean;
}

export const SportSelector: React.FC<SportSelectorProps> = ({
  selectedSport,
  selectedSports,
  onSelectSport,
  onSelectSports,
  compact = false,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const categories = ['All', 'Court', 'Field', 'Track & Gym', 'Racket', 'Combat & Other'];

  // Resolve current active list of selected sport names
  let currentSelection: string[] = [];
  if (selectedSports && selectedSports.length > 0) {
    currentSelection = selectedSports;
  } else if (selectedSport) {
    currentSelection = selectedSport.split(',').map((s) => s.trim()).filter(Boolean);
  } else {
    currentSelection = ['Basketball'];
  }

  const isNoneSelected =
    currentSelection.length === 0 ||
    currentSelection.some(
      (s) =>
        s.toLowerCase().includes('none') ||
        s.toLowerCase().includes('pure vertical') ||
        s.toLowerCase().includes('no sport')
    );

  const handleToggleSport = (sportItem: SportOption) => {
    const isNoneItem =
      sportItem.id === 'none_fitness' ||
      sportItem.name.toLowerCase().includes('none') ||
      sportItem.name.toLowerCase().includes('pure vertical');

    let updatedSelection: string[];

    if (isNoneItem) {
      // If user chooses None, clear all other sports and set None
      updatedSelection = [sportItem.name];
    } else {
      // If user chooses an actual sport, remove 'None' if present
      const withoutNone = currentSelection.filter(
        (s) =>
          !s.toLowerCase().includes('none') &&
          !s.toLowerCase().includes('pure vertical') &&
          !s.toLowerCase().includes('no sport')
      );

      const alreadySelected = withoutNone.some(
        (s) => s.toLowerCase() === sportItem.name.toLowerCase() || s.toLowerCase() === sportItem.id.toLowerCase()
      );

      if (alreadySelected) {
        // Deselect this sport
        const remaining = withoutNone.filter(
          (s) => s.toLowerCase() !== sportItem.name.toLowerCase() && s.toLowerCase() !== sportItem.id.toLowerCase()
        );
        // If no sports left, revert to None
        updatedSelection = remaining.length > 0 ? remaining : ['None (Pure Vertical & Fitness)'];
      } else {
        // Add this sport (allow multi-select)
        updatedSelection = [...withoutNone, sportItem.name];
      }
    }

    if (onSelectSports) {
      onSelectSports(updatedSelection);
    }
    if (onSelectSport) {
      onSelectSport(updatedSelection.join(', '));
    }
  };

  const filteredSports =
    activeCategory === 'All'
      ? SPORTS_LIST
      : SPORTS_LIST.filter((s) => s.category === activeCategory);

  return (
    <div className="space-y-3">
      {/* Current Selection Status Bar */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-neutral-950 border border-neutral-800 flex items-center justify-center text-base shadow-inner flex-shrink-0">
            {isNoneSelected ? '⚡' : currentSelection.length > 1 ? '🏆' : '🏀'}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-white font-display truncate">
                {isNoneSelected
                  ? 'No Sport Selected'
                  : `${currentSelection.length} ${currentSelection.length === 1 ? 'Sport' : 'Sports'} Selected`}
              </span>
              <span className="text-[9px] font-mono uppercase px-1.5 py-0.2 rounded bg-neutral-800 text-neutral-300 border border-neutral-700">
                Multi-Select Enabled
              </span>
            </div>
            <p className="text-[10px] text-neutral-400 truncate mt-0.5">
              {isNoneSelected
                ? 'Focused on pure vertical jump & athleticism'
                : currentSelection.join(', ')}
            </p>
          </div>
        </div>

        <span className="text-[10px] font-mono font-bold text-white bg-black border border-neutral-800 px-2 py-1 rounded-lg flex-shrink-0">
          {isNoneSelected ? '0 Sports' : `${currentSelection.length} Selected`}
        </span>
      </div>

      {/* Category Filter Pills */}
      {!compact && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-mono uppercase whitespace-nowrap transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-white text-black font-bold shadow-sm'
                  : 'bg-neutral-950 text-neutral-400 border border-neutral-850 hover:text-white hover:border-neutral-750'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Multi-Select Sports Grid */}
      <div
        className={`grid ${
          compact ? 'grid-cols-2 gap-2 max-h-48' : 'grid-cols-2 gap-2 max-h-56'
        } overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-neutral-800`}
      >
        {filteredSports.map((sportItem) => {
          const isNoneItem =
            sportItem.id === 'none_fitness' ||
            sportItem.name.toLowerCase().includes('none') ||
            sportItem.name.toLowerCase().includes('pure vertical');

          const isSelected = isNoneItem
            ? isNoneSelected
            : currentSelection.some(
                (s) =>
                  s.toLowerCase() === sportItem.name.toLowerCase() ||
                  s.toLowerCase() === sportItem.id.toLowerCase()
              );

          return (
            <button
              key={sportItem.id}
              type="button"
              onClick={() => handleToggleSport(sportItem)}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 relative group ${
                isSelected
                  ? 'bg-white text-black border-white shadow-md'
                  : 'bg-neutral-950 text-neutral-300 border-neutral-850 hover:border-neutral-700 hover:bg-neutral-900/80'
              }`}
            >
              <span className="text-xl flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform">
                {sportItem.icon}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold font-display truncate ${
                      isSelected ? 'text-black' : 'text-white'
                    }`}
                  >
                    {sportItem.name}
                  </span>
                  {isSelected && (
                    <div className="w-4 h-4 rounded-full bg-black text-white flex items-center justify-center flex-shrink-0 ml-1">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                  )}
                </div>
                <span
                  className={`text-[9px] block truncate mt-0.5 ${
                    isSelected ? 'text-neutral-700' : 'text-neutral-400'
                  }`}
                >
                  {sportItem.category}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <p className="text-[10px] text-neutral-500 text-center font-mono">
        💡 You can pick 1 or more sports, or select "None" for pure vertical jump focus.
      </p>
    </div>
  );
};
