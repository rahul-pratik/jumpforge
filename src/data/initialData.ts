import { UserProfile, JumpRecord, Workout, HabitLog, CommunityPost, WeeklyScheduleDay } from '../type';

export const defaultUserProfile: UserProfile = {
  name: 'Alex Vance',
  age: 23,
  height: 188, // ~6'2"
  weight: 84,  // ~185 lbs
  sport: 'Basketball',
  experienceLevel: 'Intermediate',
  bmi: 23.8,
  unitSystem: 'imperial',
  selectedMetrics: ['standingVert', 'runningVert', 'standingHoriz', 'runningHoriz'],
  subscriptionStatus: 'Free Tier',
  isOnboarded: true,
  createdAt: '2026-07-01',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop&sat=-100',
  showPfpInCommunity: true,
  accessibleFoods: ['Eggs', 'Oats', 'Chicken Breast', 'Rice', 'Bananas', 'Milk', 'Peanut Butter', 'Greek Yogurt', 'Almonds'],
  goals: {
    targetVerticalInches: 35.0,
    targetWorkoutsPerWeek: 4,
    targetSleepHours: 8.0,
    targetWeightKg: 82,
  },
};

export const defaultWeeklySchedule: WeeklyScheduleDay[] = [
  {
    day: 'Monday',
    title: 'Peak Force & Depth Jumps',
    category: 'Lower Power',
    durationMinutes: 50,
    isRestDay: false,
    notes: 'Maximal effort depth jumps off 18" box. Focus on minimal ground contact time.',
    exercises: [
      { id: 'ws-m1', name: 'Depth Jumps (from 18" box)', sets: 4, reps: '3 reps' },
      { id: 'ws-m2', name: 'Trap-Bar Jump Squats (30% 1RM)', sets: 4, reps: '4 reps', weight: '95 lbs' },
      { id: 'ws-m3', name: 'Standing Vertical Test', sets: 3, reps: '2 max effort' },
      { id: 'ws-m4', name: 'Hamstring Single-Leg Holds', sets: 3, reps: '30 sec' },
    ],
  },
  {
    day: 'Tuesday',
    title: 'Ankle Stiffness & Elasticity',
    category: 'Plyometrics',
    durationMinutes: 40,
    isRestDay: false,
    notes: 'Focus on snappy foot strikes and quick spring off the toes.',
    exercises: [
      { id: 'ws-t1', name: 'Stiff-Ankle Pogo Jumps', sets: 4, reps: '12 reps' },
      { id: 'ws-t2', name: 'Single-Leg Drop Jumps', sets: 3, reps: '4 reps/leg' },
      { id: 'ws-t3', name: 'Continuous Broad Bounds', sets: 3, reps: '5 bounds' },
    ],
  },
  {
    day: 'Wednesday',
    title: 'Active Mobility & Recovery',
    category: 'Rest & Recovery',
    durationMinutes: 0,
    isRestDay: true,
    notes: 'Rest & recovery day. Prioritize CNS restoration, contrast showers, light mobility, and hydration.',
    exercises: [],
  },
  {
    day: 'Thursday',
    title: 'Approach Velocity & Penultimate Step',
    category: 'Lower Power',
    durationMinutes: 55,
    isRestDay: false,
    notes: '2-step and 3-step aggressive plant into vertical takeoff.',
    exercises: [
      { id: 'ws-th1', name: 'Accelerated Approach Sprints (15m)', sets: 5, reps: '1 sprint' },
      { id: 'ws-th2', name: 'Running Vertical Touch', sets: 5, reps: '2 max touches' },
      { id: 'ws-th3', name: 'Heavy Romanian Deadlifts', sets: 3, reps: '6 reps', weight: '185 lbs' },
    ],
  },
  {
    day: 'Friday',
    title: 'Contrast Power & Post-Activation',
    category: 'Lower Power',
    durationMinutes: 45,
    isRestDay: false,
    notes: 'Heavy compound squat paired directly with unweighted jump squat.',
    exercises: [
      { id: 'ws-f1', name: 'Heavy Back Squat (80% 1RM)', sets: 4, reps: '3 reps', weight: '225 lbs' },
      { id: 'ws-f2', name: 'Unweighted Tuck Jumps', sets: 4, reps: '4 reps' },
      { id: 'ws-f3', name: 'Nordic Hamstring Curls', sets: 3, reps: '5 eccentric reps' },
    ],
  },
  {
    day: 'Saturday',
    title: 'Max Effort Jump Benchmark Test',
    category: 'Jump Testing',
    durationMinutes: 35,
    isRestDay: false,
    notes: 'Test all selected jump metrics with fresh legs and full warm-up.',
    exercises: [
      { id: 'ws-sa1', name: 'Dynamic Potentiation Warmup', sets: 1, reps: '10 min' },
      { id: 'ws-sa2', name: 'Standing Vertical Attempts', sets: 1, reps: '3 attempts' },
      { id: 'ws-sa3', name: 'Running Vertical Approach', sets: 1, reps: '3 attempts' },
      { id: 'ws-sa4', name: 'Standing Broad Jump', sets: 1, reps: '3 attempts' },
    ],
  },
  {
    day: 'Sunday',
    title: 'Full Rest & Central Nervous System Recovery',
    category: 'Rest & Recovery',
    durationMinutes: 0,
    isRestDay: true,
    notes: 'Complete rest day. Prioritize 8.5+ hours sleep, recovery, and hydration.',
    exercises: [],
  },
];

export const METRIC_LABELS: Record<string, { name: string; short: string; unit: string; description: string }> = {
  standingVert: {
    name: 'Standing Vertical Jump',
    short: 'Standing Vert',
    unit: 'inches',
    description: 'Static vertical takeoff from two feet with no step approach.',
  },
  runningVert: {
    name: 'Running Vertical Jump',
    short: 'Running Vert',
    unit: 'inches',
    description: 'Maximal vertical jump with full 2-to-3 step momentum approach.',
  },
  standingHoriz: {
    name: 'Standing Broad Jump',
    short: 'Standing Broad',
    unit: 'inches',
    description: 'Two-footed horizontal distance jump from a stationary stance.',
  },
  runningHoriz: {
    name: 'Bound / Approach Jump',
    short: 'Approach Broad',
    unit: 'inches',
    description: 'Dynamic horizontal bounding distance with full speed takeoff.',
  },
};

// Generates past 30 days dates
const getPastDate = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

export const initialJumpRecords: JumpRecord[] = [];

export const initialWorkouts: Workout[] = [];

export const initialHabitLogs: HabitLog[] = [];

export const initialPosts: CommunityPost[] = [];

