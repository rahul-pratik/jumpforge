import React, { useState } from 'react';
import { SPORTS_LIST, SportOption } from '../data/sports';
import { Check, ChevronDown, ChevronUp, Trophy, Sparkles, X } from 'lucide-react';

interface SportSelectorProps {
  selectedSport?: string;
  selectedSports?: string[];
  onSelectSport?: (sportName: string) => void;
  onSelectSports?: (sportNames: string[]) => void;
  compact?: boolean;
  defaultOpen?: boolean;
  label?: string;
}

export const SportSelector: React.FC<SportSelectorProps> = ({
  selectedSport,
  selectedSports,
  onSelectSport,
  onSelectSports,
  compact = false,
  defaultOpen = false,
  label = 'Select Sport(s)',
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(defaultOpen);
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

  // Get display icon for trigger button
  const getDisplayIcon = () => {
    if (isNoneSelected) return '⚡';
    if (currentSelection.length === 1) {
      const match = SPORTS_LIST.find((s) => s.name.toLowerCase() === currentSelection[0].toLowerCase());
      return match ? match.icon : '🏀';
    }
    return '🏆';
  };

  return (
    <div className="space-y-2 relative" id="sport-selector-container">
      {/* Dropdown Menu Trigger / Toggle Button */}
      <button
        type="button"
        id="select-sports-dropdown-button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between shadow-sm select-none ${
          isOpen
            ? 'bg-neutral-900 border-white ring-1 ring-white/20'
            : 'bg-neutral-950 hover:bg-neutral-900/90 border-neutral-800 hover:border-neutral-700'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-neutral-900 border border-neutral-750 flex items-center justify-center text-base shadow-inner flex-shrink-0">
            {getDisplayIcon()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white font-display">
                {label}
              </span>
              <span className="text-[9px] font-mono uppercase px-1.5 py-0.2 rounded bg-neutral-800 text-neutral-300 border border-neutral-700">
                {isOpen ? 'Tap to Close' : 'Tap to Change'}
              </span>
            </div>
            <p className="text-[11px] text-neutral-400 truncate mt-0.5 font-medium">
              {isNoneSelected
                ? 'None (Pure Vertical & Fitness)'
                : currentSelection.join(', ')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0 ml-2">
          <span className="text-[10px] font-mono font-bold text-white bg-black border border-neutral-800 px-2 py-1 rounded-lg">
            {isNoneSelected ? '0 Sports' : `${currentSelection.length} Selected`}
          </span>
          <div className="w-6 h-6 rounded-md bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400">
            {isOpen ? <ChevronUp className="w-3.5 h-3.5 text-white" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </div>
        </div>
      </button>

      {/* Expandable Dropdown Menu Content */}
      {isOpen && (
        <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3 space-y-3 shadow-2xl animate-fadeIn">
          {/* Header inside dropdown */}
          <div className="flex items-center justify-between border-b border-neutral-900 pb-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-bold">
              Available Sports (Multi-Select)
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-[10px] font-mono text-neutral-400 hover:text-white flex items-center gap-1 bg-neutral-900 px-2 py-0.5 rounded border border-neutral-800 cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Close Menu</span>
            </button>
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
                      : 'bg-neutral-900 text-neutral-400 border border-neutral-800 hover:text-white hover:border-neutral-700'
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
                      : 'bg-neutral-900/70 text-neutral-300 border-neutral-800 hover:border-neutral-700 hover:bg-neutral-900'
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

          {/* Bottom Footer / Done Confirmation */}
          <div className="pt-2 border-t border-neutral-900 flex items-center justify-between gap-2">
            <span className="text-[10px] text-neutral-500 font-mono">
              💡 {currentSelection.length} selected
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-3 py-1.5 rounded-lg bg-white text-black text-xs font-bold font-display flex items-center gap-1.5 cursor-pointer hover:bg-neutral-200 transition-colors shadow-sm"
            >
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Done</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

