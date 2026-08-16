import React, { useState } from 'react';
import { SPORTS_LIST, SportOption } from '../data/sports';
import { Check, Sparkles, Trophy } from 'lucide-react';

interface SportSelectorProps {
  selectedSport: string;
  onSelectSport: (sportName: string) => void;
  compact?: boolean;
}

export const SportSelector: React.FC<SportSelectorProps> = ({
  selectedSport,
  onSelectSport,
  compact = false,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const categories = ['All', 'Court', 'Field', 'Track & Gym', 'Racket', 'Combat & Other'];

  const filteredSports =
    activeCategory === 'All'
      ? SPORTS_LIST
      : SPORTS_LIST.filter((s) => s.category === activeCategory);

  const currentSportObj =
    SPORTS_LIST.find((s) => s.name.toLowerCase() === selectedSport.toLowerCase()) ||
    SPORTS_LIST[0];

  return (
    <div className="space-y-3">
      {/* Currently Selected Sport Showcase */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center justify-center text-xl shadow-inner">
            {currentSportObj.icon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white font-display">
                {currentSportObj.name}
              </span>
              <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300 border border-neutral-700">
                {currentSportObj.category}
              </span>
            </div>
            <p className="text-[10px] text-neutral-400 mt-0.5 leading-tight">
              {currentSportObj.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-800/60 px-2 py-1 rounded-lg">
          <Check className="w-3 h-3 stroke-[3]" />
          <span>Selected</span>
        </div>
      </div>

      {/* Category Pills */}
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

      {/* Structured Sports Grid */}
      <div
        className={`grid ${
          compact ? 'grid-cols-2 gap-2 max-h-48' : 'grid-cols-2 sm:grid-cols-2 gap-2 max-h-56'
        } overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-neutral-800`}
      >
        {filteredSports.map((sportItem) => {
          const isSelected =
            selectedSport.toLowerCase() === sportItem.name.toLowerCase() ||
            selectedSport.toLowerCase() === sportItem.id.toLowerCase();

          return (
            <button
              key={sportItem.id}
              type="button"
              onClick={() => onSelectSport(sportItem.name)}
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
    </div>
  );
};
