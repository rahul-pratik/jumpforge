<<<<<<< HEAD
import { Workout, JumpRecord, CommunityPost } from '../types';

export interface Badge {
  id: string;
  title: string;
  description: string;
  category: 'monthly' | 'milestone' | 'consistency' | 'community';
  icon: string; // emoji or icon key
  unlocked: boolean;
  progress: number; // e.g., 12
  maxTarget: number; // e.g., 20
  unlockedAt?: string;
  monthKey?: string; // e.g., '2026-08'
}

export function calculateUserBadges(
  workouts: Workout[],
  jumpRecords: JumpRecord[],
  posts: CommunityPost[] = []
): Badge[] {
  const badges: Badge[] = [];

  // Completed workouts list
  const completedWorkouts = workouts.filter((w) => w.completed);

  // Group completed workouts by month (YYYY-MM)
  const monthlyWorkoutCounts: Record<string, number> = {};
  completedWorkouts.forEach((w) => {
    if (w.date) {
      const monthKey = w.date.substring(0, 7); // e.g., '2026-08'
      monthlyWorkoutCounts[monthKey] = (monthlyWorkoutCounts[monthKey] || 0) + 1;
    }
  });

  // Current date & month key
  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  
  // List of months to generate monthly badges for (Last 3 months + current month)
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const targetMonths: { key: string; name: string; year: number }[] = [];
  for (let i = 2; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const y = d.getFullYear();
    const m = d.getMonth();
    const key = `${y}-${String(m + 1).padStart(2, '0')}`;
    targetMonths.push({
      key,
      name: monthNames[m],
      year: y,
    });
  }

  // 1. Monthly Badges (20 workouts per month requirement)
  targetMonths.forEach(({ key, name, year }) => {
    const count = monthlyWorkoutCounts[key] || 0;
    const isUnlocked = count >= 20;
    badges.push({
      id: `monthly-badge-${key}`,
      title: `${name} ${year} Badge`,
      description: `Complete 20 workouts in ${name} ${year} to earn this monthly athlete badge.`,
      category: 'monthly',
      icon: '🏅',
      unlocked: isUnlocked,
      progress: Math.min(count, 20),
      maxTarget: 20,
      monthKey: key,
    });
  });

  // 2. Jump Height Milestones (Vertical PR)
  const vertRecords = jumpRecords.filter((r) => r.metricType === 'standingVert' || r.metricType === 'runningVert');
  const maxVertPR = vertRecords.length > 0 ? Math.max(...vertRecords.map((r) => r.value)) : 0;

  // 30-Inch Vertical Club
  badges.push({
    id: 'badge-30-inch-club',
    title: '30" Vertical Club',
    description: 'Log a standing or running vertical jump of at least 30 inches.',
    category: 'milestone',
    icon: '⚡',
    unlocked: maxVertPR >= 30,
    progress: Math.min(Math.round(maxVertPR), 30),
    maxTarget: 30,
  });

  // 35-Inch Dunk Specialist
  badges.push({
    id: 'badge-35-inch-dunker',
    title: '35" Elite Dunker',
    description: 'Surpass 35 inches in total vertical spring height.',
    category: 'milestone',
    icon: '🏀',
    unlocked: maxVertPR >= 35,
    progress: Math.min(Math.round(maxVertPR), 35),
    maxTarget: 35,
  });

  // First PR Shattered
  const pbCount = jumpRecords.filter((r) => r.isPersonalBest).length;
  badges.push({
    id: 'badge-first-pr',
    title: 'PR Shatterer',
    description: 'Log your first official Personal Best jump record.',
    category: 'milestone',
    icon: '🔥',
    unlocked: pbCount > 0 || jumpRecords.length > 0,
    progress: Math.min(jumpRecords.length, 1),
    maxTarget: 1,
  });

  // 3. Consistency Badges
  const totalCompletedCount = completedWorkouts.length;

  badges.push({
    id: 'badge-starter-athlete',
    title: 'Consistent Jumper',
    description: 'Complete 5 full plyometric training sessions.',
    category: 'consistency',
    icon: '👟',
    unlocked: totalCompletedCount >= 5,
    progress: Math.min(totalCompletedCount, 5),
    maxTarget: 5,
  });

  badges.push({
    id: 'badge-iron-plyo',
    title: 'Iron Athlete',
    description: 'Complete 15 total workouts across your training schedule.',
    category: 'consistency',
    icon: '🏋️',
    unlocked: totalCompletedCount >= 15,
    progress: Math.min(totalCompletedCount, 15),
    maxTarget: 15,
  });

  // 4. Community Badges
  const userPostCount = posts.filter((p) => p.authorName === 'Pratik' || p.authorName === 'You').length;
  badges.push({
    id: 'badge-community-creator',
    title: 'Community Pioneer',
    description: 'Share a training update or PR video in the Community feed.',
    category: 'community',
    icon: '💬',
    unlocked: userPostCount > 0 || posts.length > 0,
    progress: Math.min(posts.length > 0 ? 1 : 0, 1),
    maxTarget: 1,
  });

  return badges;
=======
import { Workout, JumpRecord, CommunityPost } from '../types';

export interface Badge {
  id: string;
  title: string;
  description: string;
  category: 'monthly' | 'milestone' | 'consistency' | 'community';
  icon: string; // emoji or icon key
  unlocked: boolean;
  progress: number; // e.g., 12
  maxTarget: number; // e.g., 20
  unlockedAt?: string;
  monthKey?: string; // e.g., '2026-08'
}

export function calculateUserBadges(
  workouts: Workout[],
  jumpRecords: JumpRecord[],
  posts: CommunityPost[] = []
): Badge[] {
  const badges: Badge[] = [];

  // Completed workouts list
  const completedWorkouts = workouts.filter((w) => w.completed);

  // Group completed workouts by month (YYYY-MM)
  const monthlyWorkoutCounts: Record<string, number> = {};
  completedWorkouts.forEach((w) => {
    if (w.date) {
      const monthKey = w.date.substring(0, 7); // e.g., '2026-08'
      monthlyWorkoutCounts[monthKey] = (monthlyWorkoutCounts[monthKey] || 0) + 1;
    }
  });

  // Current date & month key
  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  
  // List of months to generate monthly badges for (Last 3 months + current month)
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const targetMonths: { key: string; name: string; year: number }[] = [];
  for (let i = 2; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const y = d.getFullYear();
    const m = d.getMonth();
    const key = `${y}-${String(m + 1).padStart(2, '0')}`;
    targetMonths.push({
      key,
      name: monthNames[m],
      year: y,
    });
  }

  // 1. Monthly Badges (20 workouts per month requirement)
  targetMonths.forEach(({ key, name, year }) => {
    const count = monthlyWorkoutCounts[key] || 0;
    const isUnlocked = count >= 20;
    badges.push({
      id: `monthly-badge-${key}`,
      title: `${name} ${year} Badge`,
      description: `Complete 20 workouts in ${name} ${year} to earn this monthly athlete badge.`,
      category: 'monthly',
      icon: '🏅',
      unlocked: isUnlocked,
      progress: Math.min(count, 20),
      maxTarget: 20,
      monthKey: key,
    });
  });

  // 2. Jump Height Milestones (Vertical PR)
  const vertRecords = jumpRecords.filter((r) => r.metricType === 'standingVert' || r.metricType === 'runningVert');
  const maxVertPR = vertRecords.length > 0 ? Math.max(...vertRecords.map((r) => r.value)) : 0;

  // 30-Inch Vertical Club
  badges.push({
    id: 'badge-30-inch-club',
    title: '30" Vertical Club',
    description: 'Log a standing or running vertical jump of at least 30 inches.',
    category: 'milestone',
    icon: '⚡',
    unlocked: maxVertPR >= 30,
    progress: Math.min(Math.round(maxVertPR), 30),
    maxTarget: 30,
  });

  // 35-Inch Dunk Specialist
  badges.push({
    id: 'badge-35-inch-dunker',
    title: '35" Elite Dunker',
    description: 'Surpass 35 inches in total vertical spring height.',
    category: 'milestone',
    icon: '🏀',
    unlocked: maxVertPR >= 35,
    progress: Math.min(Math.round(maxVertPR), 35),
    maxTarget: 35,
  });

  // First PR Shattered
  const pbCount = jumpRecords.filter((r) => r.isPersonalBest).length;
  badges.push({
    id: 'badge-first-pr',
    title: 'PR Shatterer',
    description: 'Log your first official Personal Best jump record.',
    category: 'milestone',
    icon: '🔥',
    unlocked: pbCount > 0 || jumpRecords.length > 0,
    progress: Math.min(jumpRecords.length, 1),
    maxTarget: 1,
  });

  // 3. Consistency Badges
  const totalCompletedCount = completedWorkouts.length;

  badges.push({
    id: 'badge-starter-athlete',
    title: 'Consistent Jumper',
    description: 'Complete 5 full plyometric training sessions.',
    category: 'consistency',
    icon: '👟',
    unlocked: totalCompletedCount >= 5,
    progress: Math.min(totalCompletedCount, 5),
    maxTarget: 5,
  });

  badges.push({
    id: 'badge-iron-plyo',
    title: 'Iron Athlete',
    description: 'Complete 15 total workouts across your training schedule.',
    category: 'consistency',
    icon: '🏋️',
    unlocked: totalCompletedCount >= 15,
    progress: Math.min(totalCompletedCount, 15),
    maxTarget: 15,
  });

  // 4. Community Badges
  const userPostCount = posts.filter((p) => p.authorName === 'Pratik' || p.authorName === 'You').length;
  badges.push({
    id: 'badge-community-creator',
    title: 'Community Pioneer',
    description: 'Share a training update or PR video in the Community feed.',
    category: 'community',
    icon: '💬',
    unlocked: userPostCount > 0 || posts.length > 0,
    progress: Math.min(posts.length > 0 ? 1 : 0, 1),
    maxTarget: 1,
  });

  return badges;
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
}