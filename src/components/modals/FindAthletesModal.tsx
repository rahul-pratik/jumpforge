<<<<<<< HEAD
import React, { useState } from 'react';
import { SearchableAthlete, CommunityPost, UserProfile } from '../../type';
import { initialAthletes } from '../../data/atheletesData';
import {
  X,
  Search,
  AtSign,
  UserCheck,
  CheckCircle2,
  ChevronRight,
  Users,
  Filter,
  Zap,
  Sparkles,
} from 'lucide-react';

interface FindAthletesModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  communityPosts?: CommunityPost[];
  onSelectAthleteForProfile: (athlete: SearchableAthlete) => void;
}

export const FindAthletesModal: React.FC<FindAthletesModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  communityPosts = [],
  onSelectAthleteForProfile,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSportFilter, setSelectedSportFilter] = useState<string>('All');

  if (!isOpen) return null;

  // Derive current list of searchable athletes (including logged-in user)
  const currentAthleteList: SearchableAthlete[] = [
    {
      id: 'me',
      name: userProfile.name,
      handle: userProfile.name.replace(/\s+/g, ''),
      sport: `${userProfile.sport} • ${userProfile.experienceLevel}`,
      avatarUrl:
        userProfile.avatarUrl ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      verifiedTier: userProfile.subscriptionStatus === 'Pro Athlete' ? 'Verified Pro' : 'Athlete Member',
      verificationDetails: 'Active JumpForge Member Profile',
      verticalPR: userProfile.goals ? `${userProfile.goals.targetVerticalInches}" Target` : '35.0 in',
      broadJumpPR: '118.0 in',
      testsLoggedCount: 12,
      bio: `Active ${userProfile.sport} athlete building explosive leg power.`,
      location: 'Local Athlete',
      unlockedBadges: [
        { title: 'Jump Forge Athlete', icon: '🔥', category: 'Membership', description: 'Active training profile.' },
      ],
    },
    ...initialAthletes,
  ];

  const sportsList = ['All', 'Basketball', 'Volleyball', 'Track', 'Verified Pro'];

  // Filtering
  const filteredAthletes = currentAthleteList.filter((athlete) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      athlete.name.toLowerCase().includes(q) ||
      athlete.handle.toLowerCase().includes(q) ||
      athlete.sport.toLowerCase().includes(q) ||
      athlete.verifiedTier.toLowerCase().includes(q);

    let matchesSport = true;
    if (selectedSportFilter === 'Basketball') {
      matchesSport = athlete.sport.toLowerCase().includes('basketball');
    } else if (selectedSportFilter === 'Volleyball') {
      matchesSport = athlete.sport.toLowerCase().includes('volleyball');
    } else if (selectedSportFilter === 'Track') {
      matchesSport =
        athlete.sport.toLowerCase().includes('track') ||
        athlete.sport.toLowerCase().includes('long jump') ||
        athlete.sport.toLowerCase().includes('high jump');
    } else if (selectedSportFilter === 'Verified Pro') {
      matchesSport = athlete.verifiedTier === 'Verified Pro';
    }

    return matchesSearch && matchesSport;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl w-full max-w-lg max-h-[85vh] overflow-hidden flex flex-col shadow-2xl relative text-white">
        {/* Subtle background grid pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#262626_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none rounded-2xl" />

        {/* Modal Header */}
        <div className="p-4 border-b border-neutral-850 flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-white text-black flex items-center justify-center font-bold">
              <Users className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-sm font-bold font-display uppercase tracking-wider text-white">
                Find Athletes
              </h2>
              <p className="text-[11px] text-neutral-400">Search JumpForge community members by handle or sport</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1.5 rounded-xl hover:bg-neutral-900 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Filter Controls */}
        <div className="p-4 border-b border-neutral-850 space-y-3 relative z-10 bg-neutral-950/80">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search @username, athlete name, sport..."
              className="w-full bg-neutral-900 border border-neutral-800 focus:border-white text-white text-xs pl-10 pr-9 py-2.5 rounded-xl outline-none placeholder:text-neutral-500 transition-all font-mono"
              autoFocus
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white p-0.5 rounded-md cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sport Category Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
            {sportsList.map((sport) => (
              <button
                key={sport}
                type="button"
                onClick={() => setSelectedSportFilter(sport)}
                className={`px-2.5 py-1 rounded-lg font-mono font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedSportFilter === sport
                    ? 'bg-white text-black shadow-sm'
                    : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-850'
                }`}
              >
                {sport === 'Verified Pro' && <Sparkles className="w-3 h-3 text-amber-400 inline mr-1" />}
                {sport}
              </button>
            ))}
          </div>
        </div>

        {/* Athlete Search Results List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 relative z-10">
          {filteredAthletes.length === 0 ? (
            <div className="text-center py-10 space-y-2 text-neutral-500">
              <Users className="w-8 h-8 mx-auto stroke-[1.5] text-neutral-600" />
              <p className="text-xs font-mono">No athletes found matching "{searchQuery}"</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSportFilter('All');
                }}
                className="text-xs text-white hover:underline font-bold cursor-pointer"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            filteredAthletes.map((athlete) => (
              <div
                key={athlete.id}
                onClick={() => {
                  onSelectAthleteForProfile(athlete);
                  onClose();
                }}
                className="bg-neutral-900/90 border border-neutral-800 hover:border-neutral-700 p-3 rounded-2xl flex items-center justify-between gap-3 transition-all hover:bg-neutral-850 cursor-pointer group shadow-sm"
              >
                {/* Left: Avatar + Details */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative flex-shrink-0">
                    <img
                      src={athlete.avatarUrl}
                      alt={athlete.name}
                      className="w-11 h-11 rounded-xl object-cover border border-neutral-700"
                    />
                    {athlete.verifiedTier !== 'Athlete Member' && (
                      <div className="absolute -bottom-1 -right-1 bg-black text-emerald-400 p-0.5 rounded-full border border-emerald-500/40">
                        <CheckCircle2 className="w-3 h-3 fill-emerald-500/20" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs font-bold font-display text-white truncate group-hover:text-emerald-400 transition-colors">
                        {athlete.name}
                      </h3>
                      <span className="text-[10px] font-mono text-neutral-400 bg-black px-1.5 py-0.5 rounded border border-neutral-800 flex items-center gap-0.5 flex-shrink-0">
                        <AtSign className="w-2.5 h-2.5 text-neutral-500" />
                        <span>{athlete.handle}</span>
                      </span>
                    </div>

                    <p className="text-[11px] text-neutral-400 truncate">{athlete.sport}</p>

                    <div className="flex items-center gap-2 text-[10px] font-mono text-neutral-300 pt-0.5">
                      <span className="flex items-center gap-1">
                        <Zap className="w-2.5 h-2.5 text-amber-400" />
                        Vert: <strong className="text-white">{athlete.verticalPR}</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Broad: <strong className="text-white">{athlete.broadJumpPR}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Navigate Arrow */}
                <div className="flex items-center gap-1 text-neutral-500 group-hover:text-white transition-colors flex-shrink-0">
                  <span className="text-[10px] font-mono font-bold hidden sm:inline">Profile</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
=======
import React, { useState } from 'react';
import { SearchableAthlete, CommunityPost, UserProfile } from '../../type';
import { initialAthletes } from '../../data/atheletesData';
import {
  X,
  Search,
  AtSign,
  UserCheck,
  CheckCircle2,
  ChevronRight,
  Users,
  Filter,
  Zap,
  Sparkles,
} from 'lucide-react';

interface FindAthletesModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  communityPosts?: CommunityPost[];
  onSelectAthleteForProfile: (athlete: SearchableAthlete) => void;
}

export const FindAthletesModal: React.FC<FindAthletesModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  communityPosts = [],
  onSelectAthleteForProfile,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSportFilter, setSelectedSportFilter] = useState<string>('All');

  if (!isOpen) return null;

  // Derive current list of searchable athletes (including logged-in user)
  const currentAthleteList: SearchableAthlete[] = [
    {
      id: 'me',
      name: userProfile.name,
      handle: userProfile.name.replace(/\s+/g, ''),
      sport: `${userProfile.sport} • ${userProfile.experienceLevel}`,
      avatarUrl:
        userProfile.avatarUrl ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      verifiedTier: userProfile.subscriptionStatus === 'Pro Athlete' ? 'Verified Pro' : 'Athlete Member',
      verificationDetails: 'Active JumpForge Member Profile',
      verticalPR: userProfile.goals ? `${userProfile.goals.targetVerticalInches}" Target` : '35.0 in',
      broadJumpPR: '118.0 in',
      testsLoggedCount: 12,
      bio: `Active ${userProfile.sport} athlete building explosive leg power.`,
      location: 'Local Athlete',
      unlockedBadges: [
        { title: 'Jump Forge Athlete', icon: '🔥', category: 'Membership', description: 'Active training profile.' },
      ],
    },
    ...initialAthletes,
  ];

  const sportsList = ['All', 'Basketball', 'Volleyball', 'Track', 'Verified Pro'];

  // Filtering
  const filteredAthletes = currentAthleteList.filter((athlete) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      athlete.name.toLowerCase().includes(q) ||
      athlete.handle.toLowerCase().includes(q) ||
      athlete.sport.toLowerCase().includes(q) ||
      athlete.verifiedTier.toLowerCase().includes(q);

    let matchesSport = true;
    if (selectedSportFilter === 'Basketball') {
      matchesSport = athlete.sport.toLowerCase().includes('basketball');
    } else if (selectedSportFilter === 'Volleyball') {
      matchesSport = athlete.sport.toLowerCase().includes('volleyball');
    } else if (selectedSportFilter === 'Track') {
      matchesSport =
        athlete.sport.toLowerCase().includes('track') ||
        athlete.sport.toLowerCase().includes('long jump') ||
        athlete.sport.toLowerCase().includes('high jump');
    } else if (selectedSportFilter === 'Verified Pro') {
      matchesSport = athlete.verifiedTier === 'Verified Pro';
    }

    return matchesSearch && matchesSport;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl w-full max-w-lg max-h-[85vh] overflow-hidden flex flex-col shadow-2xl relative text-white">
        {/* Subtle background grid pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#262626_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none rounded-2xl" />

        {/* Modal Header */}
        <div className="p-4 border-b border-neutral-850 flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-white text-black flex items-center justify-center font-bold">
              <Users className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="text-sm font-bold font-display uppercase tracking-wider text-white">
                Find Athletes
              </h2>
              <p className="text-[11px] text-neutral-400">Search JumpForge community members by handle or sport</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1.5 rounded-xl hover:bg-neutral-900 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Filter Controls */}
        <div className="p-4 border-b border-neutral-850 space-y-3 relative z-10 bg-neutral-950/80">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search @username, athlete name, sport..."
              className="w-full bg-neutral-900 border border-neutral-800 focus:border-white text-white text-xs pl-10 pr-9 py-2.5 rounded-xl outline-none placeholder:text-neutral-500 transition-all font-mono"
              autoFocus
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white p-0.5 rounded-md cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sport Category Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
            {sportsList.map((sport) => (
              <button
                key={sport}
                type="button"
                onClick={() => setSelectedSportFilter(sport)}
                className={`px-2.5 py-1 rounded-lg font-mono font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedSportFilter === sport
                    ? 'bg-white text-black shadow-sm'
                    : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-850'
                }`}
              >
                {sport === 'Verified Pro' && <Sparkles className="w-3 h-3 text-amber-400 inline mr-1" />}
                {sport}
              </button>
            ))}
          </div>
        </div>

        {/* Athlete Search Results List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 relative z-10">
          {filteredAthletes.length === 0 ? (
            <div className="text-center py-10 space-y-2 text-neutral-500">
              <Users className="w-8 h-8 mx-auto stroke-[1.5] text-neutral-600" />
              <p className="text-xs font-mono">No athletes found matching "{searchQuery}"</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSportFilter('All');
                }}
                className="text-xs text-white hover:underline font-bold cursor-pointer"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            filteredAthletes.map((athlete) => (
              <div
                key={athlete.id}
                onClick={() => {
                  onSelectAthleteForProfile(athlete);
                  onClose();
                }}
                className="bg-neutral-900/90 border border-neutral-800 hover:border-neutral-700 p-3 rounded-2xl flex items-center justify-between gap-3 transition-all hover:bg-neutral-850 cursor-pointer group shadow-sm"
              >
                {/* Left: Avatar + Details */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative flex-shrink-0">
                    <img
                      src={athlete.avatarUrl}
                      alt={athlete.name}
                      className="w-11 h-11 rounded-xl object-cover border border-neutral-700"
                    />
                    {athlete.verifiedTier !== 'Athlete Member' && (
                      <div className="absolute -bottom-1 -right-1 bg-black text-emerald-400 p-0.5 rounded-full border border-emerald-500/40">
                        <CheckCircle2 className="w-3 h-3 fill-emerald-500/20" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs font-bold font-display text-white truncate group-hover:text-emerald-400 transition-colors">
                        {athlete.name}
                      </h3>
                      <span className="text-[10px] font-mono text-neutral-400 bg-black px-1.5 py-0.5 rounded border border-neutral-800 flex items-center gap-0.5 flex-shrink-0">
                        <AtSign className="w-2.5 h-2.5 text-neutral-500" />
                        <span>{athlete.handle}</span>
                      </span>
                    </div>

                    <p className="text-[11px] text-neutral-400 truncate">{athlete.sport}</p>

                    <div className="flex items-center gap-2 text-[10px] font-mono text-neutral-300 pt-0.5">
                      <span className="flex items-center gap-1">
                        <Zap className="w-2.5 h-2.5 text-amber-400" />
                        Vert: <strong className="text-white">{athlete.verticalPR}</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Broad: <strong className="text-white">{athlete.broadJumpPR}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Navigate Arrow */}
                <div className="flex items-center gap-1 text-neutral-500 group-hover:text-white transition-colors flex-shrink-0">
                  <span className="text-[10px] font-mono font-bold hidden sm:inline">Profile</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
};