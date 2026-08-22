import React, { useState, useRef } from 'react';
import { UserProfile, JumpRecord, Workout, CommunityPost, HabitLog, AthleticGoals } from '../../type';
import { METRIC_LABELS } from '../../data/initialData';
import { formatJumpMetric, JumpUnit } from '../../utils/units';
import { ShareStoryModal } from '../modals/ShareStoryModal';
import { PaymentModal } from '../modals/PaymentModal';
import { SportSelector } from '../SportSelector';
import {
  isNotificationSupported,
  getNotificationPermission,
  is6PmReminderEnabled,
  set6PmReminderEnabled,
  requestNotificationPermission,
  sendCheckInNotification,
} from '../../utils/dailyReminder';
import {
  User,
  Shield,
  Trophy,
  Activity,
  RefreshCw,
  Trash2,
  Plus,
  Check,
  Zap,
  ExternalLink,
  Camera,
  Share2,
  Lock,
  Sparkles,
  Award,
  Crown,
  Info,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  BookOpen,
  Image as ImageIcon,
  Video,
  X,
  ChevronRight,
  LogOut,
  Bell,
  BellOff,
} from 'lucide-react';

interface ProfileViewProps {
  userProfile: UserProfile;
  jumpRecords: JumpRecord[];
  workouts?: Workout[];
  habitLogs?: HabitLog[];
  posts?: CommunityPost[];
  onUpdateProfile: (profile: UserProfile) => void;
  onOpenRecordJump: () => void;
  onDeleteJumpRecord: (id: string) => void;
  onResetOnboarding: () => void;
  onOpenPrivacyTerms?: () => void;
  onAddCommunityPost?: (postData: Partial<CommunityPost>) => void;
  onOpenExerciseCatalog?: () => void;
  onClearAllHistoryData?: () => void;
  onOpenSupabaseAuth?: () => void;
  onLogout?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  userProfile,
  jumpRecords,
  workouts = [],
  habitLogs = [],
  posts = [],
  onUpdateProfile,
  onOpenRecordJump,
  onDeleteJumpRecord,
  onResetOnboarding,
  onOpenPrivacyTerms,
  onAddCommunityPost,
  onOpenExerciseCatalog,
  onClearAllHistoryData,
  onOpenSupabaseAuth,
  onLogout,
}) => {
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentPlan, setPaymentPlan] = useState<'monthly' | 'yearly'>('yearly');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isEditingStats, setIsEditingStats] = useState(false);
  const [jumpUnit, setJumpUnit] = useState<JumpUnit>(userProfile.preferredJumpUnit || 'in');
  
  // Notification API status
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(
    getNotificationPermission
  );
  const [is6PmReminderOn, setIs6PmReminderOn] = useState<boolean>(is6PmReminderEnabled);
  const [testNotifSent, setTestNotifSent] = useState(false);
  
  // PFP source modal & Delete confirmation modal
  const [showDeletePfpConfirm, setShowDeletePfpConfirm] = useState(false);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Stats edit form
  const [name, setName] = useState(userProfile.name);
  const [sports, setSports] = useState<string[]>(
    userProfile.sports && userProfile.sports.length > 0
      ? userProfile.sports
      : userProfile.sport
      ? userProfile.sport.split(',').map((s) => s.trim()).filter(Boolean)
      : ['Basketball']
  );
  const [sport, setSport] = useState(userProfile.sport);
  const [age, setAge] = useState(String(userProfile.age || 23));
  const [heightCm, setHeightCm] = useState(String(userProfile.height || 185));
  const [weightKg, setWeightKg] = useState(String(userProfile.weight || 80));

  // Goal Setting state
  const [isEditingGoals, setIsEditingGoals] = useState(false);
  const activeGoals: AthleticGoals = userProfile.goals || {
    targetVerticalInches: 35.0,
    targetWorkoutsPerWeek: 4,
    targetSleepHours: 8.0,
    targetWeightKg: 82,
  };
  const [targetVert, setTargetVert] = useState(activeGoals.targetVerticalInches);
  const [targetWorkouts, setTargetWorkouts] = useState(activeGoals.targetWorkoutsPerWeek);
  const [targetSleep, setTargetSleep] = useState(activeGoals.targetSleepHours);
  const [targetWeight, setTargetWeight] = useState(activeGoals.targetWeightKg);

  const handleSaveGoals = () => {
    onUpdateProfile({
      ...userProfile,
      goals: {
        targetVerticalInches: Number(targetVert),
        targetWorkoutsPerWeek: Number(targetWorkouts),
        targetSleepHours: Number(targetSleep),
        targetWeightKg: Number(targetWeight),
      },
    });
    setIsEditingGoals(false);
  };

  const handlePfpUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        onUpdateProfile({
          ...userProfile,
          avatarUrl: result,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleUnits = () => {
    const newUnits = userProfile.unitSystem === 'imperial' ? 'metric' : 'imperial';
    onUpdateProfile({ ...userProfile, unitSystem: newUnits });
  };

  const numHeightCm = parseFloat(heightCm) || 0;
  const numWeightKg = parseFloat(weightKg) || 0;

  const calculatedBmi = userProfile.height > 0
    ? userProfile.weight / ((userProfile.height / 100) ** 2)
    : userProfile.bmi;

  const liveBmi = numHeightCm > 0
    ? numWeightKg / ((numHeightCm / 100) ** 2)
    : calculatedBmi;

  const handleSaveStats = () => {
    const hM = numHeightCm / 100;
    const computedBmi = hM > 0 ? numWeightKg / (hM * hM) : userProfile.bmi;
    const isNone = sports.length === 0 || sports.some(s => s.toLowerCase().includes('none') || s.toLowerCase().includes('pure vertical'));
    const finalSports = isNone ? [] : sports;
    const finalSportString = isNone ? 'None (Pure Vertical & Fitness)' : sports.join(', ');

    onUpdateProfile({
      ...userProfile,
      name,
      sport: finalSportString,
      sports: finalSports,
      age: Math.max(1, parseInt(age, 10) || userProfile.age || 23),
      height: Math.round(numHeightCm) || userProfile.height || 185,
      weight: Math.round(numWeightKg) || userProfile.weight || 80,
      bmi: Number(computedBmi.toFixed(1)),
    });
    setIsEditingStats(false);
  };

  // Switch Tier
  const handleSwitchTier = (tier: 'Free Tier' | 'Pro Athlete') => {
    onUpdateProfile({
      ...userProfile,
      subscriptionStatus: tier,
    });
  };

  // Convert heights/weights if imperial
  const displayHeight =
    userProfile.unitSystem === 'imperial'
      ? `${Math.floor(userProfile.height / 2.54 / 12)}'${Math.round(
          (userProfile.height / 2.54) % 12
        )}"`
      : `${userProfile.height} cm`;

  const displayWeight =
    userProfile.unitSystem === 'imperial'
      ? `${Math.round(userProfile.weight * 2.20462)} lbs`
      : `${userProfile.weight} kg`;

  return (
    <div className="space-y-5 pb-20 pt-2 px-4 max-w-md mx-auto">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-display uppercase tracking-wider text-white">
            Athlete Specification
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Physical parameters, history & badges
          </p>
        </div>

        <button
          onClick={toggleUnits}
          className="bg-neutral-900 border border-neutral-800 text-neutral-300 text-xs font-mono font-semibold px-2.5 py-1.5 rounded-lg hover:border-neutral-700"
        >
          {userProfile.unitSystem === 'imperial' ? 'IN / LBS' : 'CM / KG'}
        </button>
      </div>

      {/* User Profile Card */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-3">
          <div className="flex items-center gap-3">
            {/* Avatar / Camera Picker */}
            <div className="relative group">
              {userProfile.avatarUrl ? (
                <img
                  src={userProfile.avatarUrl}
                  alt={userProfile.name}
                  className="w-12 h-12 rounded-2xl object-cover border border-neutral-700 shadow-md"
                />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-white text-black font-extrabold flex items-center justify-center text-lg font-display shadow-md">
                  {userProfile.name[0]}
                </div>
              )}

              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                title="Update Profile Picture"
                className="absolute -bottom-1 -right-1 bg-black border border-neutral-700 p-1 rounded-full text-white hover:bg-neutral-800 transition-colors shadow cursor-pointer"
              >
                <Camera className="w-3 h-3" />
              </button>

              {userProfile.avatarUrl && (
                <button
                  type="button"
                  onClick={() => setShowDeletePfpConfirm(true)}
                  title="Delete Profile Picture"
                  className="absolute -top-1 -right-1 bg-black border border-neutral-700 p-1 rounded-full text-red-400 hover:text-red-300 hover:bg-neutral-800 transition-colors shadow cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}

              {/* Hidden file input for Profile Picture */}
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                onChange={handlePfpUpload}
                className="hidden"
              />
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm text-white font-display uppercase tracking-wide">
                  {userProfile.name}
                </span>
                <span
                  onClick={() => setShowSubscriptionModal(true)}
                  className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded cursor-pointer ${
                    userProfile.subscriptionStatus === 'Pro Athlete'
                      ? 'bg-white text-black'
                      : 'bg-neutral-800 text-neutral-300 border border-neutral-700'
                  }`}
                >
                  {userProfile.subscriptionStatus}
                </span>
              </div>
              <span className="text-xs text-neutral-400 block mt-0.5">
                {userProfile.sport} • {userProfile.experienceLevel}
              </span>
            </div>
          </div>

          <button
            onClick={() => setIsEditingStats(!isEditingStats)}
            className="text-xs text-neutral-300 hover:text-white bg-neutral-900 border border-neutral-800 px-2.5 py-1 rounded-lg"
          >
            {isEditingStats ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {/* Physical Stats Grid */}
        {!isEditingStats ? (
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="bg-neutral-900/60 p-2 rounded-xl border border-neutral-850">
              <span className="text-[9px] font-mono text-neutral-400 block uppercase">
                Age
              </span>
              <span className="text-sm font-bold font-mono text-white">
                {userProfile.age}
              </span>
            </div>
            <div className="bg-neutral-900/60 p-2 rounded-xl border border-neutral-850">
              <span className="text-[9px] font-mono text-neutral-400 block uppercase">
                Height
              </span>
              <span className="text-xs font-bold font-mono text-white">
                {displayHeight}
              </span>
            </div>
            <div className="bg-neutral-900/60 p-2 rounded-xl border border-neutral-850">
              <span className="text-[9px] font-mono text-neutral-400 block uppercase">
                Weight
              </span>
              <span className="text-xs font-bold font-mono text-white">
                {displayWeight}
              </span>
            </div>
            <div className="bg-neutral-900/60 p-2 rounded-xl border border-neutral-850">
              <span className="text-[9px] font-mono text-neutral-400 block uppercase">
                BMI
              </span>
              <span className="text-sm font-bold font-mono text-white">
                {calculatedBmi.toFixed(1)}
              </span>
            </div>
          </div>
        ) : (
          <div className="space-y-3 bg-neutral-900/40 p-3 rounded-xl border border-neutral-800 text-xs">
            <div>
              <label className="text-[10px] font-mono text-neutral-400 block mb-1">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-black border border-neutral-800 rounded-lg p-1.5 text-white"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono text-neutral-400 block mb-1">
                Selected Sport(s)
              </label>
              <SportSelector
                selectedSports={sports}
                onSelectSports={(selectedList) => {
                  setSports(selectedList);
                  setSport(selectedList.join(', '));
                }}
                selectedSport={sport}
                onSelectSport={(selectedSportName) => setSport(selectedSportName)}
                compact={true}
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] font-mono text-neutral-400 block mb-1">
                  Age
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={age}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '' || /^\d+$/.test(val)) {
                      setAge(val);
                    }
                  }}
                  className="w-full bg-black border border-neutral-800 rounded-lg p-1.5 text-white font-mono text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono text-neutral-400 block mb-1">
                  Height (cm)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={heightCm}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '' || /^\d*\.?\d*$/.test(val)) {
                      setHeightCm(val);
                    }
                  }}
                  className="w-full bg-black border border-neutral-800 rounded-lg p-1.5 text-white font-mono text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] font-mono text-neutral-400 block mb-1">
                  Weight (kg)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={weightKg}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '' || /^\d*\.?\d*$/.test(val)) {
                      setWeightKg(val);
                    }
                  }}
                  className="w-full bg-black border border-neutral-800 rounded-lg p-1.5 text-white font-mono text-xs"
                />
              </div>
            </div>

            <div className="bg-neutral-950 p-2 rounded-lg border border-neutral-850 flex items-center justify-between text-xs">
              <span className="text-[10px] font-mono text-neutral-400 uppercase">Calculated Live BMI</span>
              <span className="font-mono font-bold text-white text-sm">{liveBmi.toFixed(1)}</span>
            </div>

            <button
              onClick={handleSaveStats}
              className="w-full py-2 bg-white text-black font-bold rounded-lg hover:bg-neutral-200 mt-2"
            >
              Save Parameters
            </button>
          </div>
        )}

        {/* Subscription Plan Button */}
        <div className="pt-1">
          <button
            onClick={() => setShowSubscriptionModal(true)}
            className="w-full p-3 rounded-xl border border-neutral-800 bg-neutral-900/80 hover:bg-neutral-850 transition-colors flex items-center justify-between text-left cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Crown className="w-4 h-4 text-white" />
              <div>
                <span className="text-xs font-bold text-white block">
                  Subscription Tier: {userProfile.subscriptionStatus}
                </span>
                <span className="text-[10px] text-neutral-400 block">
                  {userProfile.subscriptionStatus === 'Pro Athlete'
                    ? 'All schedules, exercise guides & analytics active'
                    : 'Switch plan or unlock full Pro features ($9.99/mo or $99.99/yr)'}
                </span>
              </div>
            </div>
            <span className="text-[10px] font-mono text-white underline font-bold">
              Manage
            </span>
          </button>
        </div>

        {/* Catalog Access Button (Shifted from main tabs) */}
        {onOpenExerciseCatalog && (
          <div className="pt-1">
            <button
              type="button"
              onClick={onOpenExerciseCatalog}
              className="w-full p-3.5 bg-white text-black hover:bg-neutral-200 border border-white rounded-xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer shadow-md group"
            >
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-black group-hover:scale-110 transition-transform" />
                <div className="text-left">
                  <span className="text-xs font-extrabold uppercase font-display block">
                    Exercise Catalog & Protocols
                  </span>
                  <span className="text-[10px] text-neutral-700 block font-normal">
                    Browse plyometrics, jump testing & warmup steps
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-black" />
            </button>
          </div>
        )}

        {/* Community Profile Picture Privacy Toggle Card */}
        <div className="bg-neutral-900/60 border border-neutral-850 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-neutral-900 border border-neutral-800 text-white shrink-0">
                {userProfile.showPfpInCommunity ? (
                  <Eye className="w-4 h-4 text-blue-400" />
                ) : (
                  <EyeOff className="w-4 h-4 text-amber-400" />
                )}
              </div>
              <div>
                <span className="text-xs font-bold text-white block font-display">
                  Hide Profile Picture in Community
                </span>
                <span className="text-[10px] text-neutral-400 block leading-tight mt-0.5">
                  {userProfile.showPfpInCommunity
                    ? 'Profile photo is currently visible on community posts & comments'
                    : 'Profile photo is hidden in community feed (initials avatar shown)'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onUpdateProfile({
                  ...userProfile,
                  showPfpInCommunity: !userProfile.showPfpInCommunity,
                })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                !userProfile.showPfpInCommunity ? 'bg-blue-600' : 'bg-neutral-800'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  !userProfile.showPfpInCommunity ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* DAILY 6 PM CHECK-IN & VOICE NOTES REMINDERS */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-white" />
            <h3 className="text-sm font-bold font-display uppercase tracking-wider text-white">
              6 PM Daily Check-In & Reminders
            </h3>
          </div>
          <span className="text-[9px] font-mono text-neutral-400">NOTIFICATION API</span>
        </div>

        <p className="text-xs text-neutral-300 leading-relaxed">
          Receive an automated reminder prompt at <strong>6:00 PM</strong> if you haven't recorded your jump height, vertical progress, or match goals for the day.
        </p>

        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-white block">
                6 PM Jump Reminder
              </span>
              <span className="text-[10px] text-neutral-400 block font-mono">
                Status: {notifPermission === 'granted' ? 'Enabled (Browser Alert)' : notifPermission === 'denied' ? 'Blocked in Browser' : 'Permission Required'}
              </span>
            </div>

            {notifPermission === 'granted' ? (
              <button
                type="button"
                onClick={() => {
                  const next = !is6PmReminderOn;
                  setIs6PmReminderOn(next);
                  set6PmReminderEnabled(next);
                }}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  is6PmReminderOn ? 'bg-white' : 'bg-neutral-800'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full ${
                    is6PmReminderOn ? 'bg-black translate-x-5' : 'bg-white translate-x-0'
                  } shadow ring-0 transition duration-200 ease-in-out`}
                />
              </button>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  const res = await requestNotificationPermission();
                  setNotifPermission(res);
                  if (res === 'granted') {
                    setIs6PmReminderOn(true);
                    sendCheckInNotification(onOpenRecordJump, true);
                    setTestNotifSent(true);
                    setTimeout(() => setTestNotifSent(false), 3000);
                  }
                }}
                className="bg-white hover:bg-neutral-200 text-black text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer shadow-sm transition-all"
              >
                Enable
              </button>
            )}
          </div>

          <div className="pt-2 border-t border-neutral-800 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                if (notifPermission !== 'granted') {
                  requestNotificationPermission().then((res) => {
                    setNotifPermission(res);
                    if (res === 'granted') {
                      sendCheckInNotification(onOpenRecordJump, true);
                      setTestNotifSent(true);
                      setTimeout(() => setTestNotifSent(false), 3000);
                    }
                  });
                } else {
                  sendCheckInNotification(onOpenRecordJump, true);
                  setTestNotifSent(true);
                  setTimeout(() => setTestNotifSent(false), 3000);
                }
              }}
              className="text-[11px] font-mono text-neutral-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-white" />
              <span>Test 6 PM Notification</span>
            </button>

            {testNotifSent && (
              <span className="text-[10px] font-mono text-emerald-400 font-bold animate-fadeIn">
                Notification dispatched ✓
              </span>
            )}
          </div>
        </div>
      </div>

      {/* DATA & HISTORY MANAGEMENT SECTION */}
      {onClearAllHistoryData && (
        <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-neutral-900 pb-2">
            <div className="flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-red-400" />
              <h3 className="text-sm font-bold font-display uppercase tracking-wider text-white">
                Data & History Deletion
              </h3>
            </div>
            <span className="text-[9px] font-mono text-neutral-400">RESET ENGINE</span>
          </div>

          <p className="text-xs text-neutral-300 leading-relaxed">
            Delete all recorded jump test logs, jump performance chart data, sleep duration trends, and nutrition consistency logs across all views.
          </p>

          <button
            type="button"
            onClick={() => {
              if (window.confirm('Are you sure you want to delete all jump test history, chart data, sleep trends, and nutrition logs? This action cannot be undone.')) {
                onClearAllHistoryData();
              }
            }}
            className="w-full py-2.5 bg-red-950/60 hover:bg-red-900/80 border border-red-800 text-red-200 font-bold font-display text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-400" />
            <span>Delete All Jump History & Performance Data</span>
          </button>
        </div>
      )}
      <div className="bg-gradient-to-r from-neutral-950 via-neutral-900 to-black border border-neutral-800 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-white" />
            <h3 className="text-sm font-bold font-display uppercase tracking-wider text-white">
              Share Progress & Goals
            </h3>
          </div>
          <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-white text-black">
            STORY READY
          </span>
        </div>

        <p className="text-xs text-neutral-300 leading-relaxed">
          Generate an Instagram Story or WhatsApp Status graphic combining your PR vertical jump charts, athletic goal targets, and monthly training stats!
        </p>

        <button
          onClick={() => setIsShareModalOpen(true)}
          className="w-full py-2.5 bg-white hover:bg-neutral-200 text-black font-bold font-display text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 fill-black" />
          <span>Export Story Card (Insta / WhatsApp)</span>
        </button>
      </div>

      {/* ATHLETIC GOALS & TARGETS SECTION */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-white" />
            <h3 className="text-sm font-bold font-display uppercase tracking-wider text-white">
              Athletic Goals & Targets
            </h3>
          </div>

          <button
            type="button"
            onClick={() => {
              if (isEditingGoals) {
                handleSaveGoals();
              } else {
                setIsEditingGoals(true);
              }
            }}
            className="flex items-center gap-1 text-[11px] font-bold font-mono px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-white hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            {isEditingGoals ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Save Goals</span>
              </>
            ) : (
              <>
                <Zap className="w-3.5 h-3.5 text-white" />
                <span>Edit Goals</span>
              </>
            )}
          </button>
        </div>

        {!isEditingGoals ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {/* Target 1: Vertical Jump */}
            {(() => {
              const vertRecords = jumpRecords.filter((r) => r.metricType === 'standingVert' || r.metricType === 'runningVert');
              const currentVert = vertRecords.length > 0 ? Math.max(...vertRecords.map((r) => r.value)) : 32.5;
              const target = activeGoals.targetVerticalInches || 35.0;
              const pct = Math.min(100, Math.round((currentVert / target) * 100));

              return (
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-neutral-400 uppercase">Target Vertical Jump</span>
                    <span className="text-xs font-bold font-mono text-white">{currentVert}" / {target}"</span>
                  </div>
                  <div className="w-full bg-neutral-950 rounded-full h-2 border border-neutral-800 overflow-hidden">
                    <div className="bg-white h-2 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-neutral-400">
                    <span>Progress: {pct}%</span>
                    <span>{target - currentVert > 0 ? `+${(target - currentVert).toFixed(1)}" to go` : 'Goal Met! 🎉'}</span>
                  </div>
                </div>
              );
            })()}

            {/* Target 2: Weekly Workouts */}
            {(() => {
              const completedCount = workouts.filter((w) => w.completed).length;
              const target = activeGoals.targetWorkoutsPerWeek || 4;
              const currentWeeklyAvg = Math.min(target, Math.max(1, Math.round(completedCount / 2)));
              const pct = Math.min(100, Math.round((currentWeeklyAvg / target) * 100));

              return (
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-neutral-400 uppercase">Weekly Workouts Goal</span>
                    <span className="text-xs font-bold font-mono text-white">{currentWeeklyAvg} / {target} per week</span>
                  </div>
                  <div className="w-full bg-neutral-950 rounded-full h-2 border border-neutral-800 overflow-hidden">
                    <div className="bg-white h-2 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-neutral-400">
                    <span>Consistency: {pct}%</span>
                    <span>Target: {target} workouts/wk</span>
                  </div>
                </div>
              );
            })()}

            {/* Target 3: Sleep Goal */}
            {(() => {
              const avgSleep = habitLogs.length > 0
                ? Number((habitLogs.reduce((sum, h) => sum + h.sleepHours, 0) / habitLogs.length).toFixed(1))
                : 7.8;
              const target = activeGoals.targetSleepHours || 8.0;
              const pct = Math.min(100, Math.round((avgSleep / target) * 100));

              return (
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-neutral-400 uppercase">Target Sleep Duration</span>
                    <span className="text-xs font-bold font-mono text-white">{avgSleep} hrs / {target} hrs target</span>
                  </div>
                  <div className="w-full bg-neutral-950 rounded-full h-2 border border-neutral-800 overflow-hidden">
                    <div className="bg-white h-2 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-neutral-400">
                    <span>Recovery: {pct}%</span>
                    <span>Optimum: {target} hrs/night</span>
                  </div>
                </div>
              );
            })()}

            {/* Target 4: Target Body Weight */}
            {(() => {
              const currentWeight = userProfile.weight || 84;
              const target = activeGoals.targetWeightKg || 82;
              const diff = Math.abs(currentWeight - target);

              return (
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-neutral-400 uppercase">Target Body Weight</span>
                    <span className="text-xs font-bold font-mono text-white">{currentWeight} kg → {target} kg</span>
                  </div>
                  <div className="w-full bg-neutral-950 rounded-full h-2 border border-neutral-800 overflow-hidden">
                    <div className="bg-white h-2 rounded-full transition-all duration-500" style={{ width: '90%' }} />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-neutral-400">
                    <span>Current: {currentWeight} kg</span>
                    <span>{diff === 0 ? 'At Target' : `${diff.toFixed(1)} kg away`}</span>
                  </div>
                </div>
              );
            })()}
          </div>
        ) : (
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 space-y-3 text-xs">
            <span className="text-[10px] font-mono text-neutral-400 uppercase block font-bold">
              Custom Athletic Goal Targets
            </span>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-mono text-neutral-400 uppercase block mb-1">
                  Target Vertical (Inches)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={targetVert}
                  onChange={(e) => setTargetVert(Number(e.target.value))}
                  className="w-full bg-black border border-neutral-800 rounded-lg p-2 text-white font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-neutral-400 uppercase block mb-1">
                  Workouts / Week Goal
                </label>
                <input
                  type="number"
                  value={targetWorkouts}
                  onChange={(e) => setTargetWorkouts(Number(e.target.value))}
                  className="w-full bg-black border border-neutral-800 rounded-lg p-2 text-white font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-neutral-400 uppercase block mb-1">
                  Target Sleep (Hours)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={targetSleep}
                  onChange={(e) => setTargetSleep(Number(e.target.value))}
                  className="w-full bg-black border border-neutral-800 rounded-lg p-2 text-white font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-neutral-400 uppercase block mb-1">
                  Target Body Weight (kg)
                </label>
                <input
                  type="number"
                  value={targetWeight}
                  onChange={(e) => setTargetWeight(Number(e.target.value))}
                  className="w-full bg-black border border-neutral-800 rounded-lg p-2 text-white font-mono font-bold"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveGoals}
              className="w-full py-2 bg-white text-black font-bold rounded-lg hover:bg-neutral-200 mt-2 font-display"
            >
              Save Goals & Update Targets
            </button>
          </div>
        )}
      </div>

      {/* Jump History & Log Management */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-white" />
            <h3 className="text-sm font-bold font-display uppercase tracking-wider text-white">
              Jump Test History
            </h3>
          </div>

          <button
            onClick={onOpenRecordJump}
            className="flex items-center gap-1 bg-white text-black font-bold text-[10px] px-2.5 py-1 rounded-lg hover:bg-neutral-200"
          >
            <Plus className="w-3 h-3 stroke-[3]" />
            <span>Record Test</span>
          </button>
        </div>

        {jumpRecords.length === 0 ? (
          <p className="text-xs text-neutral-500 italic py-2 text-center">
            No jump test sessions recorded yet.
          </p>
        ) : (
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {jumpRecords.map((record) => (
              <div
                key={record.id}
                className="bg-neutral-900/70 border border-neutral-850 rounded-xl p-2.5 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold font-mono text-white text-sm">
                      {formatJumpMetric(record.value, jumpUnit)}
                    </span>
                    {record.isPersonalBest && (
                      <span className="bg-white text-black font-mono font-bold text-[9px] px-1.5 py-0.2 rounded">
                        PR
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-neutral-400 block mt-0.5">
                    {METRIC_LABELS[record.metricType]?.name || record.metricType} • {record.date}
                  </span>
                </div>

                <button
                  onClick={() => onDeleteJumpRecord(record.id)}
                  title="Delete record"
                  className="text-neutral-500 hover:text-red-400 p-1.5 rounded-lg transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* System & Onboarding Actions */}
      <div className="space-y-2 pt-2">
        <button
          onClick={onResetOnboarding}
          className="w-full py-2.5 rounded-xl border border-neutral-800 bg-neutral-950 text-neutral-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Redo Onboarding & Calibration</span>
        </button>

        {onOpenPrivacyTerms && (
          <button
            onClick={onOpenPrivacyTerms}
            className="w-full py-2.5 rounded-xl border border-neutral-850 bg-neutral-950 text-neutral-400 hover:text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Privacy Policy & Terms and Conditions</span>
          </button>
        )}

        {onLogout && (
          <button
            onClick={onLogout}
            className="w-full py-2.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 text-xs font-bold font-display flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Reset Account & Clear Cache</span>
          </button>
        )}
      </div>

      {/* Subscription Tier Management Modal & Benefits Comparison Matrix */}
      {showSubscriptionModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-neutral-950 border border-neutral-800 w-full max-w-lg rounded-3xl p-5 shadow-2xl text-white space-y-4 my-auto relative animate-fadeIn">
            <div className="flex items-center justify-between border-b border-neutral-900 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-widest block">
                  MEMBERSHIP PLAN & TIERS
                </span>
                <h2 className="text-base font-bold font-display text-white">
                  Subscription & Tier Benefits
                </h2>
              </div>
              <button
                onClick={() => setShowSubscriptionModal(false)}
                className="text-neutral-400 hover:text-white text-xs font-bold"
              >
                Close
              </button>
            </div>

            {/* Current Active Plan Banner */}
            <div className="p-3.5 bg-neutral-900 rounded-2xl border border-neutral-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-neutral-400 block uppercase font-bold">
                  Current Active Membership
                </span>
                <span className="text-sm font-extrabold font-display text-white mt-0.5 block">
                  {userProfile.subscriptionStatus}
                </span>
              </div>

              {userProfile.subscriptionStatus === 'Pro Athlete' ? (
                <button
                  onClick={() => handleSwitchTier('Free Tier')}
                  className="bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold font-display px-3 py-1.5 rounded-xl border border-neutral-700 transition-all cursor-pointer"
                >
                  Switch to Free Tier
                </button>
              ) : (
                <button
                  onClick={() => {
                    setPaymentPlan('yearly');
                    setIsPaymentModalOpen(true);
                  }}
                  className="bg-[#0284c7] hover:bg-[#0369a1] text-white text-xs font-bold font-display px-3 py-1.5 rounded-xl shadow transition-all cursor-pointer flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3 fill-white" />
                  <span>Pay via Razorpay</span>
                </button>
              )}
            </div>

            {/* Pricing Options */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-black border border-neutral-800 p-3 rounded-2xl">
                <span className="text-xs font-bold font-display block uppercase text-white">
                  Monthly Pro
                </span>
                <span className="text-lg font-mono font-extrabold text-white mt-1 block">
                  ₹799 <span className="text-[10px] text-neutral-400">($9.99/mo)</span>
                </span>
                <span className="text-[10px] text-neutral-400 block mt-0.5">
                  Billed monthly via Razorpay
                </span>
                {userProfile.subscriptionStatus !== 'Pro Athlete' && (
                  <button
                    onClick={() => {
                      setPaymentPlan('monthly');
                      setIsPaymentModalOpen(true);
                    }}
                    className="w-full mt-2.5 py-1.5 bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    Select $9.99/mo
                  </button>
                )}
              </div>

              <div className="bg-black border border-neutral-800 p-3 rounded-2xl relative">
                <span className="absolute -top-2 right-2 bg-neutral-800 border border-neutral-700 text-white font-mono text-[9px] font-bold px-1.5 py-0.5 rounded">
                  SAVE 17%
                </span>
                <span className="text-xs font-bold font-display block uppercase text-white">
                  Annual Pro
                </span>
                <span className="text-lg font-mono font-extrabold text-white mt-1 block">
                  ₹7,999 <span className="text-[10px] text-neutral-400">($99.99/yr)</span>
                </span>
                <span className="text-[10px] text-neutral-400 block mt-0.5">
                  ~$8.33 / month via Razorpay
                </span>
                {userProfile.subscriptionStatus !== 'Pro Athlete' && (
                  <button
                    onClick={() => {
                      setPaymentPlan('yearly');
                      setIsPaymentModalOpen(true);
                    }}
                    className="w-full mt-2.5 py-1.5 bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    Select $99.99/yr
                  </button>
                )}
              </div>
            </div>

            {/* Side-by-Side Tier Benefits Comparison Matrix */}
            <div className="space-y-2 pt-1">
              <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider block">
                Free Tier vs Pro Athlete Comparison
              </span>

              <div className="bg-neutral-900 border border-neutral-850 rounded-2xl overflow-hidden text-xs">
                <div className="grid grid-cols-3 bg-neutral-850 p-2.5 font-bold font-display text-[11px] text-neutral-300 border-b border-neutral-800">
                  <span>Feature</span>
                  <span className="text-center">Free Tier</span>
                  <span className="text-center text-white">Pro Athlete</span>
                </div>

                <div className="divide-y divide-neutral-850 text-[11px]">
                  <div className="grid grid-cols-3 p-2.5 items-center">
                    <span className="text-neutral-300">Daily Home Workout Editor</span>
                    <span className="text-center text-white font-bold">✓ Included</span>
                    <span className="text-center text-white font-bold">✓ Included</span>
                  </div>

                  <div className="grid grid-cols-3 p-2.5 items-center">
                    <span className="text-neutral-300">Exercise Catalog & Warmups</span>
                    <span className="text-center text-white font-bold">✓ Included</span>
                    <span className="text-center text-white font-bold">✓ Included</span>
                  </div>

                  <div className="grid grid-cols-3 p-2.5 items-center">
                    <span className="text-neutral-300">Athlete Community Feed & Comments</span>
                    <span className="text-center text-white font-bold">✓ Included</span>
                    <span className="text-center text-white font-bold">✓ Included</span>
                  </div>

                  <div className="grid grid-cols-3 p-2.5 items-center">
                    <span className="text-neutral-300">Badges & Story Export</span>
                    <span className="text-center text-white font-bold">✓ Included</span>
                    <span className="text-center text-white font-bold">✓ Included</span>
                  </div>

                  <div className="grid grid-cols-3 p-2.5 items-center">
                    <span className="text-neutral-300">Weekly Schedule Planner</span>
                    <span className="text-center text-neutral-500 font-mono">Gated</span>
                    <span className="text-center text-white font-bold">✓ Unlocked</span>
                  </div>

                  <div className="grid grid-cols-3 p-2.5 items-center">
                    <span className="text-neutral-300">Exercise Execution Cues & Guides</span>
                    <span className="text-center text-neutral-500 font-mono">Gated</span>
                    <span className="text-center text-white font-bold">✓ Unlocked</span>
                  </div>

                  <div className="grid grid-cols-3 p-2.5 items-center">
                    <span className="text-neutral-300">Habits & Recovery Tracking</span>
                    <span className="text-center text-neutral-500 font-mono">Gated</span>
                    <span className="text-center text-white font-bold">✓ Unlocked</span>
                  </div>

                  <div className="grid grid-cols-3 p-2.5 items-center">
                    <span className="text-neutral-300">Calendar Training History</span>
                    <span className="text-center text-neutral-500 font-mono">Gated</span>
                    <span className="text-center text-white font-bold">✓ Unlocked</span>
                  </div>

                  <div className="grid grid-cols-3 p-2.5 items-center">
                    <span className="text-neutral-300">Vertical Jump Trend Charts</span>
                    <span className="text-center text-neutral-500 font-mono">Gated</span>
                    <span className="text-center text-white font-bold">✓ Unlocked</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Toggle Actions */}
            <div className="pt-2 flex gap-2">
              <button
                onClick={() => {
                  if (userProfile.subscriptionStatus === 'Pro Athlete') {
                    handleSwitchTier('Free Tier');
                    setShowSubscriptionModal(false);
                  } else {
                    setPaymentPlan('yearly');
                    setIsPaymentModalOpen(true);
                  }
                }}
                className="flex-1 py-2.5 bg-neutral-900 border border-neutral-800 text-white font-bold rounded-xl text-xs hover:bg-neutral-850 cursor-pointer"
              >
                {userProfile.subscriptionStatus === 'Pro Athlete' ? 'Switch to Free Tier' : 'Switch to Pro Tier via Razorpay'}
              </button>

              <button
                onClick={() => setShowSubscriptionModal(false)}
                className="flex-1 py-2.5 bg-white text-black font-bold rounded-xl text-xs hover:bg-neutral-200 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Story Modal */}
      <ShareStoryModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        userProfile={userProfile}
        jumpRecords={jumpRecords}
        workouts={workouts}
        habitLogs={habitLogs}
        onShareToCommunity={onAddCommunityPost}
      />

      {/* Razorpay Gateway Payment Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        userProfile={userProfile}
        billingPlan={paymentPlan}
        onPaymentSuccess={() => {
          handleSwitchTier('Pro Athlete');
          setShowSubscriptionModal(false);
        }}
      />

      {/* Delete PFP Confirmation Modal */}
      {showDeletePfpConfirm && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-950 border border-neutral-800 rounded-2xl max-w-xs w-full p-5 space-y-4 shadow-2xl text-center">
            <div className="w-10 h-10 rounded-full bg-red-950/80 border border-red-800 flex items-center justify-center mx-auto text-red-400">
              <Trash2 className="w-5 h-5" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold font-display uppercase text-white">
                Delete Profile Picture?
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Are you sure you want to delete your current profile picture? Your profile will display default initials.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDeletePfpConfirm(false)}
                className="flex-1 py-2.5 bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white font-bold rounded-xl text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateProfile({ ...userProfile, avatarUrl: undefined });
                  setShowDeletePfpConfirm(false);
                }}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs cursor-pointer shadow-md"
              >
                Delete Picture
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
