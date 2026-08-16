<<<<<<< HEAD
import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, JumpRecord, Workout, HabitLog, CommunityPost } from '../../type';
import { formatJumpMetric, JumpUnit } from '../../utils/units';
import {
  X,
  Share2,
  Copy,
  Check,
  Trophy,
  Calendar,
  Camera,
  MessageCircle,
  Moon,
  Utensils,
  Clock,
  Users,
  Sparkles,
} from 'lucide-react';

interface ShareStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile?: UserProfile;
  jumpRecords?: JumpRecord[];
  workouts?: Workout[];
  habitLogs?: HabitLog[];
  onShareToCommunity?: (postData: Partial<CommunityPost>) => void;
}

export const ShareStoryModal: React.FC<ShareStoryModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  jumpRecords = [],
  workouts = [],
  habitLogs = [],
  onShareToCommunity,
}) => {
  const [copied, setCopied] = useState(false);
  const [postedToCommunity, setPostedToCommunity] = useState(false);
  const [cardType, setCardType] = useState<'story' | 'progress' | 'goals'>('story');
  const cardRef = useRef<HTMLDivElement>(null);

  // Handle body scroll locking safely
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setCopied(false);
      setPostedToCommunity(false);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const athleteName = userProfile?.name?.trim() || 'JumpForge Athlete';
  const athleteSport = userProfile?.sport?.trim() || 'Basketball / Track';
  const targetVert = (userProfile?.goals?.targetVerticalInches && userProfile.goals.targetVerticalInches > 0)
    ? userProfile.goals.targetVerticalInches
    : 35.0;

  // Jump stats & history bars for chart
  const vertRecords = (jumpRecords || []).filter(
    (r) => r.metricType === 'standingVert' || r.metricType === 'runningVert'
  );
  const maxPR = vertRecords.length > 0
    ? Math.max(...vertRecords.map((r) => r.value || 0))
    : 32.5;
  const initialPR = vertRecords.length > 0 && vertRecords[0]?.value
    ? vertRecords[0].value
    : 28;
  const growth = Math.max(0, Number((maxPR - initialPR).toFixed(1)));

  // Generate jump history values for mini chart
  const jumpHistoryBars = vertRecords.length >= 3
    ? vertRecords.slice(-5).map((r) => r.value || 25)
    : [28.0, 29.5, 30.5, 31.5, maxPR];

  // Current month stats & total workout time
  const now = new Date();
  const currentMonthName = now.toLocaleString('default', { month: 'long' });
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const monthWorkouts = (workouts || []).filter(
    (w) => w.completed && w.date && w.date.startsWith(currentMonthKey)
  );
  const monthWorkoutsCount = monthWorkouts.length || (workouts.length > 0 ? workouts.length : 18);
  const totalWorkoutMinutes =
    monthWorkouts.reduce((sum, w) => sum + (w.durationMinutes || 45), 0) || 810;
  const workoutHours = Math.floor(totalWorkoutMinutes / 60);
  const workoutMinsRemainder = totalWorkoutMinutes % 60;

  // Sleep & Nutrition stats
  const avgSleep = habitLogs.length > 0
    ? (habitLogs.reduce((sum, h) => sum + (h.sleepHours || 0), 0) / habitLogs.length).toFixed(1)
    : '8.2';

  const avgProtein = habitLogs.length > 0
    ? Math.round(habitLogs.reduce((sum, h) => sum + (h.proteinGrams || 0), 0) / habitLogs.length)
    : 180;

  const avgCalories = habitLogs.length > 0
    ? Math.round(habitLogs.reduce((sum, h) => sum + (h.nutritionCalories || 0), 0) / habitLogs.length)
    : 2750;

  // Jump unit display
  const jumpUnit: JumpUnit = userProfile?.preferredJumpUnit || 'in';
  const prDisplay = formatJumpMetric(maxPR, jumpUnit, false);

  const goalCompletionPct = Math.min(100, Math.max(0, Math.round((maxPR / targetVert) * 100)));

  // Story summary text for clipboard / native share
  const storySummaryText = `⚡ JUMP-FORGE ATHLETE PROGRESS & GOALS ⚡
👤 Athlete: ${athleteName} (${athleteSport})
🚀 Vertical Jump PR: ${prDisplay} (+${growth}${jumpUnit} gain) | Target: ${targetVert}"
⏱️ ${currentMonthName} Training Time: ${workoutHours}h ${workoutMinsRemainder}m across ${monthWorkoutsCount} workouts
🌙 Avg Sleep: ${avgSleep} hrs/night | 🥗 Avg Nutrition: ${avgCalories} kcal, ${avgProtein}g protein
🎯 Target Goal: ${targetVert}" Vertical Jump Target (${goalCompletionPct}% Completed)

Tracked on JumpForge Vertical Jump Suite!`;

  const handleCopyText = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(storySummaryText);
      } else {
        // Fallback for sandboxed iframes
        const textArea = document.createElement('textarea');
        textArea.value = storySummaryText;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${athleteName}'s JumpForge Progress Story`,
          text: storySummaryText,
          url: window.location.href,
        });
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          handleCopyText();
        }
      }
    } else {
      handleCopyText();
    }
  };

  const handlePostToCommunity = () => {
    if (onShareToCommunity) {
      onShareToCommunity({
        authorName: athleteName,
        authorSport: athleteSport,
        authorAvatarUrl: userProfile?.avatarUrl,
        showPfpInCommunity: userProfile?.showPfpInCommunity !== false,
        timestamp: 'Just now',
        content: `🏆 ${currentMonthName.toUpperCase()} ATHLETE MILESTONE & PR CARD SHATTERED!\n\nCompleted ${monthWorkoutsCount} workouts (${workoutHours}h ${workoutMinsRemainder}m total training time) in ${currentMonthName}! Hit my Personal Record of ${prDisplay} on vertical jump. Averaged ${avgSleep}h sleep/night & ${avgProtein}g protein daily!`,
        metricTag: `${currentMonthName} Milestone • ${prDisplay} PR`,
        achievementCard: {
          prDisplay,
          metricName: 'Vertical Jump Personal Best',
          monthlyWorkouts: monthWorkoutsCount,
          totalWorkoutMinutes,
          sleepAvg: `${avgSleep} hrs / night`,
          nutritionSummary: `${avgCalories} kcal • ${avgProtein}g Protein Avg`,
          jumpHistoryBars,
        },
      });

      setPostedToCommunity(true);
      setTimeout(() => {
        setPostedToCommunity(false);
        onClose();
      }, 1400);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in">
      <div className="bg-neutral-950 border border-neutral-800 w-full max-w-md rounded-3xl p-4 sm:p-5 shadow-2xl text-white space-y-4 my-auto relative">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-900 pb-3">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-400 block">
              INSTA, WHATSAPP & COMMUNITY EXPORT
            </span>
            <h2 className="text-base font-bold font-display text-white">
              Share Progress & Achievements
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1.5 rounded-full bg-neutral-900 border border-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Story Format Selector */}
        <div className="flex bg-neutral-900 p-1 rounded-xl border border-neutral-850 text-xs font-bold font-display">
          <button
            type="button"
            onClick={() => setCardType('story')}
            className={`flex-1 py-1.5 rounded-lg transition-colors cursor-pointer ${
              cardType === 'story' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Full Story
          </button>
          <button
            type="button"
            onClick={() => setCardType('progress')}
            className={`flex-1 py-1.5 rounded-lg transition-colors cursor-pointer ${
              cardType === 'progress' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
            }`}
          >
            PR Progress
          </button>
          <button
            type="button"
            onClick={() => setCardType('goals')}
            className={`flex-1 py-1.5 rounded-lg transition-colors cursor-pointer ${
              cardType === 'goals' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Goals
          </button>
        </div>

        {/* Graphic Canvas / Story Card Preview */}
        <div
          ref={cardRef}
          className="bg-gradient-to-br from-neutral-950 via-neutral-900 to-black border-2 border-neutral-750 rounded-2xl p-4 sm:p-5 relative shadow-2xl space-y-3.5 overflow-hidden text-left"
        >
          {/* Subtle background glow effect */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 blur-3xl rounded-full pointer-events-none" />

          {/* Top Brand & Athlete Header */}
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <div className="flex items-center gap-2.5">
              {userProfile?.avatarUrl ? (
                <img
                  src={userProfile.avatarUrl}
                  alt={athleteName}
                  className="w-10 h-10 rounded-xl object-cover border border-white/20"
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-white text-black font-black text-sm flex items-center justify-center font-display">
                  {athleteName ? athleteName[0].toUpperCase() : 'A'}
                </div>
              )}
              <div>
                <span className="text-xs font-bold font-display text-white block uppercase tracking-wide">
                  {athleteName}
                </span>
                <span className="text-[10px] text-neutral-400 font-mono">
                  {athleteSport} • JUMPFORGE PRO
                </span>
              </div>
            </div>

            <span className="text-[9px] font-mono font-bold uppercase tracking-widest px-2 py-1 rounded bg-white text-black">
              STORY CARD
            </span>
          </div>

          {/* Full Story Content */}
          {cardType === 'story' && (
            <div className="space-y-3">
              {/* Highlight 1: PR Metric with Jump Height Chart */}
              <div className="bg-black/60 border border-neutral-800 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-wider block">
                    VERTICAL JUMP PR & TREND
                  </span>
                  <span className="text-[10px] font-mono font-bold text-white bg-neutral-800 px-2 py-0.5 rounded">
                    +{growth}{jumpUnit} Gain
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div>
                    <span className="text-2xl font-black font-mono text-white tracking-tight">
                      {prDisplay}
                    </span>
                    <span className="text-[10px] font-mono text-neutral-400 block mt-0.5">
                      Standing & Running Best
                    </span>
                  </div>

                  {/* Jump Height Mini Bar Chart */}
                  <div className="flex items-end gap-1.5 h-10 bg-neutral-900/80 p-2 rounded-lg border border-neutral-800">
                    {jumpHistoryBars.map((val, idx) => {
                      const maxVal = Math.max(...jumpHistoryBars);
                      const heightPct = maxVal > 0 ? Math.round((val / maxVal) * 100) : 50;
                      return (
                        <div key={idx} className="flex flex-col items-center gap-0.5">
                          <div
                            className={`w-2.5 rounded-t transition-all ${
                              idx === jumpHistoryBars.length - 1
                                ? 'bg-white'
                                : 'bg-neutral-600'
                            }`}
                            style={{ height: `${Math.max(20, heightPct)}%` }}
                            title={`${val} in`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Highlight 2: Monthly Workout Time & Calendar Stats */}
              <div className="bg-black/60 border border-neutral-800 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-wider flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-white" />
                    {currentMonthName.toUpperCase()} WORKOUT TIME & CALENDAR
                  </span>
                  <span className="text-[10px] font-mono font-bold text-white">
                    {monthWorkoutsCount} Workouts
                  </span>
                </div>

                <div className="flex items-center justify-between bg-neutral-900/80 p-2.5 rounded-lg border border-neutral-800">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-neutral-300" />
                    <div>
                      <span className="text-[9px] font-mono text-neutral-400 block uppercase">
                        TOTAL MONTHLY WORKOUT TIME
                      </span>
                      <span className="text-xs font-bold font-mono text-white">
                        {workoutHours}h {workoutMinsRemainder}m Total Spent
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[9px] font-mono text-neutral-400 block uppercase">CONSISTENCY</span>
                    <span className="text-xs font-bold font-mono text-white">
                      {Math.min(100, Math.round((monthWorkoutsCount / 20) * 100))}% Goal
                    </span>
                  </div>
                </div>
              </div>

              {/* Highlight 3: Sleep & Nutrition Charts Visual Summary */}
              <div className="grid grid-cols-2 gap-2">
                {/* Sleep Duration Chart Box */}
                <div className="bg-black/60 border border-neutral-800 p-2.5 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between text-[9px] font-mono text-neutral-400 uppercase">
                    <span className="flex items-center gap-1">
                      <Moon className="w-3 h-3 text-white" /> Sleep
                    </span>
                    <span className="text-white font-bold">{avgSleep}h avg</span>
                  </div>
                  <div className="w-full bg-neutral-900 rounded-full h-1.5 border border-neutral-800">
                    <div
                      className="bg-white h-1.5 rounded-full"
                      style={{ width: `${Math.min(100, (Number(avgSleep) / 8.0) * 100)}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-mono text-neutral-400 block">Target 8.0h / night</span>
                </div>

                {/* Nutrition Chart Box */}
                <div className="bg-black/60 border border-neutral-800 p-2.5 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between text-[9px] font-mono text-neutral-400 uppercase">
                    <span className="flex items-center gap-1">
                      <Utensils className="w-3 h-3 text-white" /> Nutrition
                    </span>
                    <span className="text-white font-bold">{avgProtein}g prot</span>
                  </div>
                  <div className="w-full bg-neutral-900 rounded-full h-1.5 border border-neutral-800">
                    <div
                      className="bg-white h-1.5 rounded-full"
                      style={{ width: `${Math.min(100, (avgProtein / 180) * 100)}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-mono text-neutral-400 block">{avgCalories} kcal avg</span>
                </div>
              </div>

              {/* Highlight 4: Athletic Goals Progress */}
              <div className="bg-black/60 border border-neutral-800 rounded-xl p-3 space-y-2">
                <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-wider block">
                  TARGET GOAL PROGRESS ({goalCompletionPct}%)
                </span>
                <div className="w-full bg-neutral-900 rounded-full h-2 border border-neutral-800 overflow-hidden">
                  <div
                    className="bg-white h-2 rounded-full"
                    style={{ width: `${goalCompletionPct}%` }}
                  />
                </div>
                <div className="flex justify-between text-[9px] font-mono text-neutral-300">
                  <span>Current PR: {prDisplay}</span>
                  <span>Target: {targetVert}"</span>
                </div>
              </div>
            </div>
          )}

          {/* PR Progress Card */}
          {cardType === 'progress' && (
            <div className="bg-black/60 border border-neutral-800 rounded-2xl p-4 text-center space-y-3">
              <Trophy className="w-8 h-8 text-white mx-auto" />
              <div>
                <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block">
                  PERSONAL RECORD SHATTERED
                </span>
                <span className="text-3xl font-black font-mono text-white tracking-tight mt-1 block">
                  {prDisplay}
                </span>
              </div>
              <p className="text-xs text-neutral-300 font-mono">
                Total Increase: +{growth}{jumpUnit} from initial baseline
              </p>
            </div>
          )}

          {/* Athletic Goals Showcase Card */}
          {cardType === 'goals' && (
            <div className="bg-black/60 border border-neutral-800 rounded-2xl p-4 space-y-2.5">
              <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider block">
                ATHLETIC GOALS TARGETS
              </span>
              <div className="grid grid-cols-2 gap-2 text-left text-xs font-mono">
                <div className="bg-neutral-900 p-2.5 rounded-xl border border-neutral-800">
                  <span className="text-[9px] text-neutral-400 block">VERTICAL JUMP TARGET</span>
                  <span className="text-white font-bold">{targetVert}" Goal</span>
                </div>
                <div className="bg-neutral-900 p-2.5 rounded-xl border border-neutral-800">
                  <span className="text-[9px] text-neutral-400 block">WORKOUTS / WEEK</span>
                  <span className="text-white font-bold">{userProfile?.goals?.targetWorkoutsPerWeek || 4} Sessions</span>
                </div>
                <div className="bg-neutral-900 p-2.5 rounded-xl border border-neutral-800">
                  <span className="text-[9px] text-neutral-400 block">SLEEP TARGET</span>
                  <span className="text-white font-bold">{userProfile?.goals?.targetSleepHours || 8.0} Hours</span>
                </div>
                <div className="bg-neutral-900 p-2.5 rounded-xl border border-neutral-800">
                  <span className="text-[9px] text-neutral-400 block">TARGET WEIGHT</span>
                  <span className="text-white font-bold">{userProfile?.goals?.targetWeightKg || 82} kg</span>
                </div>
              </div>
            </div>
          )}

          {/* Watermark Footer */}
          <div className="pt-2 border-t border-neutral-800 flex items-center justify-between text-[9px] font-mono text-neutral-400">
            <span>JUMPFORGE ATHLETE SUITE</span>
            <span>ATHLETE PROGRESS</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          {/* Post to Community Button */}
          {onShareToCommunity && (
            <button
              type="button"
              onClick={handlePostToCommunity}
              disabled={postedToCommunity}
              className="w-full py-2.5 bg-white text-black hover:bg-neutral-200 transition-all rounded-xl text-xs font-bold font-display uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-50"
            >
              <Users className="w-4 h-4 stroke-[2.5]" />
              <span>{postedToCommunity ? 'Posted to Community Feed! ✓' : 'Post Achievement to Athlete Community'}</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCopyText}
              className="py-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Text Copied!' : 'Copy Summary'}</span>
            </button>

            <button
              type="button"
              onClick={handleNativeShare}
              className="py-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share to Story</span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-3 pt-1 text-[10px] text-neutral-400 font-mono">
            <span className="flex items-center gap-1">
              <Camera className="w-3 h-3 text-neutral-300" /> Insta Story
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <MessageCircle className="w-3 h-3 text-neutral-300" /> WhatsApp Status
            </span>
          </div>
        </div>
      </div>
    </div>
  );
=======
import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, JumpRecord, Workout, HabitLog, CommunityPost } from '../../type';
import { formatJumpMetric, JumpUnit } from '../../utils/units';
import {
  X,
  Share2,
  Copy,
  Check,
  Trophy,
  Calendar,
  Camera,
  MessageCircle,
  Moon,
  Utensils,
  Clock,
  Users,
  Sparkles,
} from 'lucide-react';

interface ShareStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile?: UserProfile;
  jumpRecords?: JumpRecord[];
  workouts?: Workout[];
  habitLogs?: HabitLog[];
  onShareToCommunity?: (postData: Partial<CommunityPost>) => void;
}

export const ShareStoryModal: React.FC<ShareStoryModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  jumpRecords = [],
  workouts = [],
  habitLogs = [],
  onShareToCommunity,
}) => {
  const [copied, setCopied] = useState(false);
  const [postedToCommunity, setPostedToCommunity] = useState(false);
  const [cardType, setCardType] = useState<'story' | 'progress' | 'goals'>('story');
  const cardRef = useRef<HTMLDivElement>(null);

  // Handle body scroll locking safely
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setCopied(false);
      setPostedToCommunity(false);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const athleteName = userProfile?.name?.trim() || 'JumpForge Athlete';
  const athleteSport = userProfile?.sport?.trim() || 'Basketball / Track';
  const targetVert = (userProfile?.goals?.targetVerticalInches && userProfile.goals.targetVerticalInches > 0)
    ? userProfile.goals.targetVerticalInches
    : 35.0;

  // Jump stats & history bars for chart
  const vertRecords = (jumpRecords || []).filter(
    (r) => r.metricType === 'standingVert' || r.metricType === 'runningVert'
  );
  const maxPR = vertRecords.length > 0
    ? Math.max(...vertRecords.map((r) => r.value || 0))
    : 32.5;
  const initialPR = vertRecords.length > 0 && vertRecords[0]?.value
    ? vertRecords[0].value
    : 28;
  const growth = Math.max(0, Number((maxPR - initialPR).toFixed(1)));

  // Generate jump history values for mini chart
  const jumpHistoryBars = vertRecords.length >= 3
    ? vertRecords.slice(-5).map((r) => r.value || 25)
    : [28.0, 29.5, 30.5, 31.5, maxPR];

  // Current month stats & total workout time
  const now = new Date();
  const currentMonthName = now.toLocaleString('default', { month: 'long' });
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const monthWorkouts = (workouts || []).filter(
    (w) => w.completed && w.date && w.date.startsWith(currentMonthKey)
  );
  const monthWorkoutsCount = monthWorkouts.length || (workouts.length > 0 ? workouts.length : 18);
  const totalWorkoutMinutes =
    monthWorkouts.reduce((sum, w) => sum + (w.durationMinutes || 45), 0) || 810;
  const workoutHours = Math.floor(totalWorkoutMinutes / 60);
  const workoutMinsRemainder = totalWorkoutMinutes % 60;

  // Sleep & Nutrition stats
  const avgSleep = habitLogs.length > 0
    ? (habitLogs.reduce((sum, h) => sum + (h.sleepHours || 0), 0) / habitLogs.length).toFixed(1)
    : '8.2';

  const avgProtein = habitLogs.length > 0
    ? Math.round(habitLogs.reduce((sum, h) => sum + (h.proteinGrams || 0), 0) / habitLogs.length)
    : 180;

  const avgCalories = habitLogs.length > 0
    ? Math.round(habitLogs.reduce((sum, h) => sum + (h.nutritionCalories || 0), 0) / habitLogs.length)
    : 2750;

  // Jump unit display
  const jumpUnit: JumpUnit = userProfile?.preferredJumpUnit || 'in';
  const prDisplay = formatJumpMetric(maxPR, jumpUnit, false);

  const goalCompletionPct = Math.min(100, Math.max(0, Math.round((maxPR / targetVert) * 100)));

  // Story summary text for clipboard / native share
  const storySummaryText = `⚡ JUMP-FORGE ATHLETE PROGRESS & GOALS ⚡
👤 Athlete: ${athleteName} (${athleteSport})
🚀 Vertical Jump PR: ${prDisplay} (+${growth}${jumpUnit} gain) | Target: ${targetVert}"
⏱️ ${currentMonthName} Training Time: ${workoutHours}h ${workoutMinsRemainder}m across ${monthWorkoutsCount} workouts
🌙 Avg Sleep: ${avgSleep} hrs/night | 🥗 Avg Nutrition: ${avgCalories} kcal, ${avgProtein}g protein
🎯 Target Goal: ${targetVert}" Vertical Jump Target (${goalCompletionPct}% Completed)

Tracked on JumpForge Vertical Jump Suite!`;

  const handleCopyText = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(storySummaryText);
      } else {
        // Fallback for sandboxed iframes
        const textArea = document.createElement('textarea');
        textArea.value = storySummaryText;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${athleteName}'s JumpForge Progress Story`,
          text: storySummaryText,
          url: window.location.href,
        });
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          handleCopyText();
        }
      }
    } else {
      handleCopyText();
    }
  };

  const handlePostToCommunity = () => {
    if (onShareToCommunity) {
      onShareToCommunity({
        authorName: athleteName,
        authorSport: athleteSport,
        authorAvatarUrl: userProfile?.avatarUrl,
        showPfpInCommunity: userProfile?.showPfpInCommunity !== false,
        timestamp: 'Just now',
        content: `🏆 ${currentMonthName.toUpperCase()} ATHLETE MILESTONE & PR CARD SHATTERED!\n\nCompleted ${monthWorkoutsCount} workouts (${workoutHours}h ${workoutMinsRemainder}m total training time) in ${currentMonthName}! Hit my Personal Record of ${prDisplay} on vertical jump. Averaged ${avgSleep}h sleep/night & ${avgProtein}g protein daily!`,
        metricTag: `${currentMonthName} Milestone • ${prDisplay} PR`,
        achievementCard: {
          prDisplay,
          metricName: 'Vertical Jump Personal Best',
          monthlyWorkouts: monthWorkoutsCount,
          totalWorkoutMinutes,
          sleepAvg: `${avgSleep} hrs / night`,
          nutritionSummary: `${avgCalories} kcal • ${avgProtein}g Protein Avg`,
          jumpHistoryBars,
        },
      });

      setPostedToCommunity(true);
      setTimeout(() => {
        setPostedToCommunity(false);
        onClose();
      }, 1400);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in">
      <div className="bg-neutral-950 border border-neutral-800 w-full max-w-md rounded-3xl p-4 sm:p-5 shadow-2xl text-white space-y-4 my-auto relative">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-900 pb-3">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-400 block">
              INSTA, WHATSAPP & COMMUNITY EXPORT
            </span>
            <h2 className="text-base font-bold font-display text-white">
              Share Progress & Achievements
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1.5 rounded-full bg-neutral-900 border border-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Story Format Selector */}
        <div className="flex bg-neutral-900 p-1 rounded-xl border border-neutral-850 text-xs font-bold font-display">
          <button
            type="button"
            onClick={() => setCardType('story')}
            className={`flex-1 py-1.5 rounded-lg transition-colors cursor-pointer ${
              cardType === 'story' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Full Story
          </button>
          <button
            type="button"
            onClick={() => setCardType('progress')}
            className={`flex-1 py-1.5 rounded-lg transition-colors cursor-pointer ${
              cardType === 'progress' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
            }`}
          >
            PR Progress
          </button>
          <button
            type="button"
            onClick={() => setCardType('goals')}
            className={`flex-1 py-1.5 rounded-lg transition-colors cursor-pointer ${
              cardType === 'goals' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Goals
          </button>
        </div>

        {/* Graphic Canvas / Story Card Preview */}
        <div
          ref={cardRef}
          className="bg-gradient-to-br from-neutral-950 via-neutral-900 to-black border-2 border-neutral-750 rounded-2xl p-4 sm:p-5 relative shadow-2xl space-y-3.5 overflow-hidden text-left"
        >
          {/* Subtle background glow effect */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 blur-3xl rounded-full pointer-events-none" />

          {/* Top Brand & Athlete Header */}
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <div className="flex items-center gap-2.5">
              {userProfile?.avatarUrl ? (
                <img
                  src={userProfile.avatarUrl}
                  alt={athleteName}
                  className="w-10 h-10 rounded-xl object-cover border border-white/20"
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-white text-black font-black text-sm flex items-center justify-center font-display">
                  {athleteName ? athleteName[0].toUpperCase() : 'A'}
                </div>
              )}
              <div>
                <span className="text-xs font-bold font-display text-white block uppercase tracking-wide">
                  {athleteName}
                </span>
                <span className="text-[10px] text-neutral-400 font-mono">
                  {athleteSport} • JUMPFORGE PRO
                </span>
              </div>
            </div>

            <span className="text-[9px] font-mono font-bold uppercase tracking-widest px-2 py-1 rounded bg-white text-black">
              STORY CARD
            </span>
          </div>

          {/* Full Story Content */}
          {cardType === 'story' && (
            <div className="space-y-3">
              {/* Highlight 1: PR Metric with Jump Height Chart */}
              <div className="bg-black/60 border border-neutral-800 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-wider block">
                    VERTICAL JUMP PR & TREND
                  </span>
                  <span className="text-[10px] font-mono font-bold text-white bg-neutral-800 px-2 py-0.5 rounded">
                    +{growth}{jumpUnit} Gain
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div>
                    <span className="text-2xl font-black font-mono text-white tracking-tight">
                      {prDisplay}
                    </span>
                    <span className="text-[10px] font-mono text-neutral-400 block mt-0.5">
                      Standing & Running Best
                    </span>
                  </div>

                  {/* Jump Height Mini Bar Chart */}
                  <div className="flex items-end gap-1.5 h-10 bg-neutral-900/80 p-2 rounded-lg border border-neutral-800">
                    {jumpHistoryBars.map((val, idx) => {
                      const maxVal = Math.max(...jumpHistoryBars);
                      const heightPct = maxVal > 0 ? Math.round((val / maxVal) * 100) : 50;
                      return (
                        <div key={idx} className="flex flex-col items-center gap-0.5">
                          <div
                            className={`w-2.5 rounded-t transition-all ${
                              idx === jumpHistoryBars.length - 1
                                ? 'bg-white'
                                : 'bg-neutral-600'
                            }`}
                            style={{ height: `${Math.max(20, heightPct)}%` }}
                            title={`${val} in`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Highlight 2: Monthly Workout Time & Calendar Stats */}
              <div className="bg-black/60 border border-neutral-800 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-wider flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-white" />
                    {currentMonthName.toUpperCase()} WORKOUT TIME & CALENDAR
                  </span>
                  <span className="text-[10px] font-mono font-bold text-white">
                    {monthWorkoutsCount} Workouts
                  </span>
                </div>

                <div className="flex items-center justify-between bg-neutral-900/80 p-2.5 rounded-lg border border-neutral-800">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-neutral-300" />
                    <div>
                      <span className="text-[9px] font-mono text-neutral-400 block uppercase">
                        TOTAL MONTHLY WORKOUT TIME
                      </span>
                      <span className="text-xs font-bold font-mono text-white">
                        {workoutHours}h {workoutMinsRemainder}m Total Spent
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[9px] font-mono text-neutral-400 block uppercase">CONSISTENCY</span>
                    <span className="text-xs font-bold font-mono text-white">
                      {Math.min(100, Math.round((monthWorkoutsCount / 20) * 100))}% Goal
                    </span>
                  </div>
                </div>
              </div>

              {/* Highlight 3: Sleep & Nutrition Charts Visual Summary */}
              <div className="grid grid-cols-2 gap-2">
                {/* Sleep Duration Chart Box */}
                <div className="bg-black/60 border border-neutral-800 p-2.5 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between text-[9px] font-mono text-neutral-400 uppercase">
                    <span className="flex items-center gap-1">
                      <Moon className="w-3 h-3 text-white" /> Sleep
                    </span>
                    <span className="text-white font-bold">{avgSleep}h avg</span>
                  </div>
                  <div className="w-full bg-neutral-900 rounded-full h-1.5 border border-neutral-800">
                    <div
                      className="bg-white h-1.5 rounded-full"
                      style={{ width: `${Math.min(100, (Number(avgSleep) / 8.0) * 100)}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-mono text-neutral-400 block">Target 8.0h / night</span>
                </div>

                {/* Nutrition Chart Box */}
                <div className="bg-black/60 border border-neutral-800 p-2.5 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between text-[9px] font-mono text-neutral-400 uppercase">
                    <span className="flex items-center gap-1">
                      <Utensils className="w-3 h-3 text-white" /> Nutrition
                    </span>
                    <span className="text-white font-bold">{avgProtein}g prot</span>
                  </div>
                  <div className="w-full bg-neutral-900 rounded-full h-1.5 border border-neutral-800">
                    <div
                      className="bg-white h-1.5 rounded-full"
                      style={{ width: `${Math.min(100, (avgProtein / 180) * 100)}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-mono text-neutral-400 block">{avgCalories} kcal avg</span>
                </div>
              </div>

              {/* Highlight 4: Athletic Goals Progress */}
              <div className="bg-black/60 border border-neutral-800 rounded-xl p-3 space-y-2">
                <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-wider block">
                  TARGET GOAL PROGRESS ({goalCompletionPct}%)
                </span>
                <div className="w-full bg-neutral-900 rounded-full h-2 border border-neutral-800 overflow-hidden">
                  <div
                    className="bg-white h-2 rounded-full"
                    style={{ width: `${goalCompletionPct}%` }}
                  />
                </div>
                <div className="flex justify-between text-[9px] font-mono text-neutral-300">
                  <span>Current PR: {prDisplay}</span>
                  <span>Target: {targetVert}"</span>
                </div>
              </div>
            </div>
          )}

          {/* PR Progress Card */}
          {cardType === 'progress' && (
            <div className="bg-black/60 border border-neutral-800 rounded-2xl p-4 text-center space-y-3">
              <Trophy className="w-8 h-8 text-white mx-auto" />
              <div>
                <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block">
                  PERSONAL RECORD SHATTERED
                </span>
                <span className="text-3xl font-black font-mono text-white tracking-tight mt-1 block">
                  {prDisplay}
                </span>
              </div>
              <p className="text-xs text-neutral-300 font-mono">
                Total Increase: +{growth}{jumpUnit} from initial baseline
              </p>
            </div>
          )}

          {/* Athletic Goals Showcase Card */}
          {cardType === 'goals' && (
            <div className="bg-black/60 border border-neutral-800 rounded-2xl p-4 space-y-2.5">
              <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider block">
                ATHLETIC GOALS TARGETS
              </span>
              <div className="grid grid-cols-2 gap-2 text-left text-xs font-mono">
                <div className="bg-neutral-900 p-2.5 rounded-xl border border-neutral-800">
                  <span className="text-[9px] text-neutral-400 block">VERTICAL JUMP TARGET</span>
                  <span className="text-white font-bold">{targetVert}" Goal</span>
                </div>
                <div className="bg-neutral-900 p-2.5 rounded-xl border border-neutral-800">
                  <span className="text-[9px] text-neutral-400 block">WORKOUTS / WEEK</span>
                  <span className="text-white font-bold">{userProfile?.goals?.targetWorkoutsPerWeek || 4} Sessions</span>
                </div>
                <div className="bg-neutral-900 p-2.5 rounded-xl border border-neutral-800">
                  <span className="text-[9px] text-neutral-400 block">SLEEP TARGET</span>
                  <span className="text-white font-bold">{userProfile?.goals?.targetSleepHours || 8.0} Hours</span>
                </div>
                <div className="bg-neutral-900 p-2.5 rounded-xl border border-neutral-800">
                  <span className="text-[9px] text-neutral-400 block">TARGET WEIGHT</span>
                  <span className="text-white font-bold">{userProfile?.goals?.targetWeightKg || 82} kg</span>
                </div>
              </div>
            </div>
          )}

          {/* Watermark Footer */}
          <div className="pt-2 border-t border-neutral-800 flex items-center justify-between text-[9px] font-mono text-neutral-400">
            <span>JUMPFORGE ATHLETE SUITE</span>
            <span>ATHLETE PROGRESS</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          {/* Post to Community Button */}
          {onShareToCommunity && (
            <button
              type="button"
              onClick={handlePostToCommunity}
              disabled={postedToCommunity}
              className="w-full py-2.5 bg-white text-black hover:bg-neutral-200 transition-all rounded-xl text-xs font-bold font-display uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-50"
            >
              <Users className="w-4 h-4 stroke-[2.5]" />
              <span>{postedToCommunity ? 'Posted to Community Feed! ✓' : 'Post Achievement to Athlete Community'}</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCopyText}
              className="py-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Text Copied!' : 'Copy Summary'}</span>
            </button>

            <button
              type="button"
              onClick={handleNativeShare}
              className="py-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share to Story</span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-3 pt-1 text-[10px] text-neutral-400 font-mono">
            <span className="flex items-center gap-1">
              <Camera className="w-3 h-3 text-neutral-300" /> Insta Story
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <MessageCircle className="w-3 h-3 text-neutral-300" /> WhatsApp Status
            </span>
          </div>
        </div>
      </div>
    </div>
  );
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
};