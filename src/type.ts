export type NavTab = 'home' | 'schedule' | 'catalog' | 'habits' | 'calendar' | 'progress' | 'community' | 'profile';

export type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type UnitSystem = 'imperial' | 'metric'; // inches & lbs vs cm & kg

export type JumpMetricType = 'standingVert' | 'runningVert' | 'standingHoriz' | 'runningHoriz';

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export interface AthleticGoals {
  targetVerticalInches: number;
  targetWorkoutsPerWeek: number;
  targetSleepHours: number;
  targetWeightKg: number;
}

export interface UserProfile {
  name: string;
  age: number;
  height: number; // store standard in cm internally or display converted
  weight: number; // store standard in kg internally or display converted
  sport: string;
  sports?: string[]; // array of user's chosen sports (or empty for none)
  experienceLevel: ExperienceLevel;
  bmi: number;
  unitSystem: UnitSystem;
  selectedMetrics: JumpMetricType[];
  subscriptionStatus: 'Pro Athlete' | 'Free Tier';
  preferredJumpUnit?: 'in' | 'cm';
  isOnboarded: boolean;
  createdAt: string;
  avatarUrl?: string; // profile picture URL or base64
  showPfpInCommunity?: boolean; // toggle whether to display avatar in community posts
  accessibleFoods?: string[]; // list of user's available foods for nutrition routine
  goals?: AthleticGoals;
  sportsDrillDays?: DayOfWeek[]; // Days user explicitly chose to have sports goals & drills
  customSportsGoals?: string[]; // User's customized sports goals (e.g. Approach rhythm, Dunk rim reach)
}

export function isPremiumUser(profile: UserProfile): boolean {
  return profile.subscriptionStatus === 'Pro Athlete';
}

export interface SportsDrillItem {
  id: string;
  name: string;
  sport: string;
  category: 'Footwork & Plant' | 'Explosive Power' | 'Agility & Reaction' | 'Technique & Approach' | 'Deceleration & Landing';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  focusArea: string;
  procedure: string;
  proTip: string;
  setsReps: string;
  durationMinutes: number;
  equipment?: string;
}

export interface JumpRecord {
  id: string;
  date: string; // YYYY-MM-DD
  metricType: JumpMetricType;
  value: number; // in inches (for vertical) or feet/inches or cm (for horizontal)
  notes?: string;
  isPersonalBest?: boolean;
}

export interface ExerciseItem {
  id: string;
  name: string;
  sets: number;
  reps: string;
  weight?: string;
  completed?: boolean;
  procedure?: string;
  proTip?: string;
  isSportsDrill?: boolean;
  sportCategory?: string;
}

export interface Workout {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  category: 'Lower Power' | 'Plyometrics' | 'Core & Mobility' | 'Rest & Recovery' | 'Jump Testing';
  durationMinutes: number;
  completed: boolean;
  exercises: ExerciseItem[];
  notes: string;
  warmupSteps?: string[];
  sportsGoals?: string[];
  sportsDrills?: ExerciseItem[];
}

export interface WeeklyScheduleDay {
  day: DayOfWeek;
  title: string;
  category: 'Lower Power' | 'Plyometrics' | 'Core & Mobility' | 'Rest & Recovery' | 'Jump Testing';
  durationMinutes: number;
  isRestDay: boolean;
  notes: string;
  exercises: ExerciseItem[];
  warmupSteps?: string[];
  hasSportsDrills?: boolean;
  sportsGoals?: string[];
  sportsDrills?: ExerciseItem[];
}

export interface HabitLog {
  date: string; // YYYY-MM-DD
  sleepHours: number; // e.g., 7.5
  sleepQuality: 'Poor' | 'Fair' | 'Good' | 'Optimal';
  nutritionCalories: number;
  proteinGrams: number;
  hydrationLiters: number;
  sleepTargetMet: boolean;
  nutritionTargetMet: boolean;
  nutritionNotes?: string; // E.g. meals eaten or accessible food list
  customNutritionRoutine?: string; // Generated or assigned routine for Pro users
}

export interface PostComment {
  id: string;
  authorName: string;
  authorAvatarUrl?: string;
  timestamp: string;
  content: string;
  mentions?: string[];
}

export interface AchievementCardData {
  prDisplay: string;
  metricName: string;
  monthlyWorkouts: number;
  totalWorkoutMinutes: number;
  sleepAvg: string;
  nutritionSummary: string;
  badges?: { title: string; icon: string }[];
  jumpHistoryBars?: number[];
}

export interface SearchableAthlete {
  id: string;
  name: string;
  handle: string; // e.g. "CoachDunk"
  sport: string;
  avatarUrl: string;
  verifiedTier: 'Verified Athlete' | 'Verified Pro' | 'Athlete Member';
  verificationDetails: string;
  verticalPR: string;
  broadJumpPR: string;
  testsLoggedCount: number;
  bio?: string;
  location?: string;
  unlockedBadges: { title: string; icon: string; category: string; description: string }[];
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorSport: string;
  authorAvatarUrl?: string;
  showPfpInCommunity?: boolean;
  isVerified?: boolean;
  verificationBadge?: string;
  timestamp: string;
  content: string;
  imageUrl?: string;
  metricTag?: string;
  achievementCard?: AchievementCardData;
  likesCount: number;
  likedByMe: boolean;
  commentsCount: number;
  comments?: PostComment[];
  viewsCount?: number;
  mentions?: string[];
}
