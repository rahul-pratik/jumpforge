<<<<<<< HEAD
import React from 'react';
import { NavTab, UserProfile, isPremiumUser } from '../type';
import { Zap, Dumbbell, BookOpen, CheckSquare, Calendar, TrendingUp, Users, User, Lock } from 'lucide-react';

interface NavigationProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  userProfile?: UserProfile;
}

export const Navigation: React.FC<NavigationProps> = ({ currentTab, onTabChange, userProfile }) => {
  const isPremium = userProfile ? isPremiumUser(userProfile) : true;

  const tabs: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }>; isGated?: boolean }[] = [
    { id: 'home', label: 'Home', icon: Zap },
    { id: 'schedule', label: 'Schedule', icon: Dumbbell },
    { id: 'calendar', label: 'Calendar', icon: Calendar, isGated: !isPremium },
    { id: 'progress', label: 'Progress', icon: TrendingUp, isGated: !isPremium },
    { id: 'community', label: 'Community', icon: Users },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-black/95 border-t border-neutral-900 backdrop-blur-md px-1 py-1.5 sm:px-4">
      <div className="max-w-md mx-auto flex items-center justify-between overflow-x-auto no-scrollbar gap-0.5 sm:gap-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = currentTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => onTabChange(t.id)}
              className={`flex flex-col items-center justify-center py-1 px-1 sm:px-1.5 rounded-lg transition-all duration-150 relative cursor-pointer shrink-0 ${
                isActive
                  ? 'text-white'
                  : 'text-neutral-500 hover:text-neutral-300'
              }`}
            >
              <div className={`p-1 rounded-full transition-colors relative ${isActive ? 'bg-white text-black' : ''}`}>
                <Icon className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.2]" />
                {t.isGated && (
                  <div className="absolute -top-1 -right-1 bg-neutral-900 border border-neutral-700 text-neutral-300 rounded-full p-0.5 shadow-sm">
                    <Lock className="w-2 h-2 stroke-[2.5]" />
                  </div>
                )}
              </div>
              <span className={`text-[9px] sm:text-[10px] tracking-tight mt-0.5 font-medium flex items-center gap-0.5 whitespace-nowrap ${isActive ? 'text-white font-semibold' : 'text-neutral-400'}`}>
                {t.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
=======
import React from 'react';
import { NavTab, UserProfile, isPremiumUser } from '../type';
import { Zap, Dumbbell, BookOpen, CheckSquare, Calendar, TrendingUp, Users, User, Lock } from 'lucide-react';

interface NavigationProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  userProfile?: UserProfile;
}

export const Navigation: React.FC<NavigationProps> = ({ currentTab, onTabChange, userProfile }) => {
  const isPremium = userProfile ? isPremiumUser(userProfile) : true;

  const tabs: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }>; isGated?: boolean }[] = [
    { id: 'home', label: 'Home', icon: Zap },
    { id: 'schedule', label: 'Schedule', icon: Dumbbell },
    { id: 'calendar', label: 'Calendar', icon: Calendar, isGated: !isPremium },
    { id: 'progress', label: 'Progress', icon: TrendingUp, isGated: !isPremium },
    { id: 'community', label: 'Community', icon: Users },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-black/95 border-t border-neutral-900 backdrop-blur-md px-1 py-1.5 sm:px-4">
      <div className="max-w-md mx-auto flex items-center justify-between overflow-x-auto no-scrollbar gap-0.5 sm:gap-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = currentTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => onTabChange(t.id)}
              className={`flex flex-col items-center justify-center py-1 px-1 sm:px-1.5 rounded-lg transition-all duration-150 relative cursor-pointer shrink-0 ${
                isActive
                  ? 'text-white'
                  : 'text-neutral-500 hover:text-neutral-300'
              }`}
            >
              <div className={`p-1 rounded-full transition-colors relative ${isActive ? 'bg-white text-black' : ''}`}>
                <Icon className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.2]" />
                {t.isGated && (
                  <div className="absolute -top-1 -right-1 bg-neutral-900 border border-neutral-700 text-neutral-300 rounded-full p-0.5 shadow-sm">
                    <Lock className="w-2 h-2 stroke-[2.5]" />
                  </div>
                )}
              </div>
              <span className={`text-[9px] sm:text-[10px] tracking-tight mt-0.5 font-medium flex items-center gap-0.5 whitespace-nowrap ${isActive ? 'text-white font-semibold' : 'text-neutral-400'}`}>
                {t.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
