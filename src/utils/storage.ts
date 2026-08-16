<<<<<<< HEAD
import { UserProfile, JumpRecord, Workout, HabitLog, CommunityPost, WeeklyScheduleDay } from '../types';
import { defaultUserProfile, initialJumpRecords, initialWorkouts, initialHabitLogs, initialPosts, defaultWeeklySchedule } from '../data/initialData';

const KEYS = {
  USER_PROFILE: 'jumpforge_user_profile',
  JUMP_RECORDS: 'jumpforge_jump_records',
  WORKOUTS: 'jumpforge_workouts',
  HABIT_LOGS: 'jumpforge_habit_logs',
  COMMUNITY_POSTS: 'jumpforge_posts',
  SAVED_POST_IDS: 'jumpforge_saved_post_ids',
  DELETED_POST_IDS: 'jumpforge_deleted_post_ids',
  WORKOUT_NOTES: 'jumpforge_daily_notes',
  WEEKLY_SCHEDULE: 'jumpforge_weekly_schedule',
};

export const loadUserProfile = (): UserProfile => {
  try {
    const data = localStorage.getItem(KEYS.USER_PROFILE);
    if (data) {
      const parsed = JSON.parse(data);
      return {
        ...defaultUserProfile,
        ...parsed,
      };
    }
  } catch (e) {
    console.error('Error loading user profile:', e);
  }
  return defaultUserProfile;
};

export const saveUserProfile = (profile: UserProfile): void => {
  try {
    localStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(profile));
  } catch (e) {
    console.error('Error saving user profile:', e);
  }
};

export const loadJumpRecords = (): JumpRecord[] => {
  try {
    const data = localStorage.getItem(KEYS.JUMP_RECORDS);
    if (data) {
      const parsed: JumpRecord[] = JSON.parse(data);
      const seenIds = new Set<string>();
      return parsed.map((r, index) => {
        let id = r.id;
        if (!id || seenIds.has(id)) {
          id = `${id || 'jr'}-${index}-${Math.random().toString(36).substring(2, 6)}`;
        }
        seenIds.add(id);
        return { ...r, id };
      });
    }
  } catch (e) {
    console.error('Error loading jump records:', e);
  }
  return initialJumpRecords;
};

export const saveJumpRecords = (records: JumpRecord[]): void => {
  try {
    localStorage.setItem(KEYS.JUMP_RECORDS, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving jump records:', e);
  }
};

export const loadWorkouts = (): Workout[] => {
  try {
    const data = localStorage.getItem(KEYS.WORKOUTS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error loading workouts:', e);
  }
  return initialWorkouts;
};

export const saveWorkouts = (workouts: Workout[]): void => {
  try {
    localStorage.setItem(KEYS.WORKOUTS, JSON.stringify(workouts));
  } catch (e) {
    console.error('Error saving workouts:', e);
  }
};

export const loadHabitLogs = (): HabitLog[] => {
  try {
    const data = localStorage.getItem(KEYS.HABIT_LOGS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error loading habit logs:', e);
  }
  return initialHabitLogs;
};

export const saveHabitLogs = (logs: HabitLog[]): void => {
  try {
    localStorage.setItem(KEYS.HABIT_LOGS, JSON.stringify(logs));
  } catch (e) {
    console.error('Error saving habit logs:', e);
  }
};

export const loadDeletedPostIds = (): string[] => {
  try {
    const data = localStorage.getItem(KEYS.DELETED_POST_IDS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error loading deleted post IDs:', e);
  }
  return [];
};

export const addDeletedPostId = (postId: string): void => {
  try {
    const deleted = loadDeletedPostIds();
    if (!deleted.includes(postId)) {
      deleted.push(postId);
      localStorage.setItem(KEYS.DELETED_POST_IDS, JSON.stringify(deleted));
    }
  } catch (e) {
    console.error('Error adding deleted post ID:', e);
  }
};

export const loadPosts = (): CommunityPost[] => {
  try {
    const deletedIds = loadDeletedPostIds();
    const data = localStorage.getItem(KEYS.COMMUNITY_POSTS);
    if (data) {
      const parsed = JSON.parse(data);
      // Filter out legacy mock posts & deleted posts
      const cleaned = parsed.filter(
        (p: CommunityPost) =>
          !['p-achievement-featured', 'p1', 'p2'].includes(p.id) &&
          !deletedIds.includes(p.id)
      );
      if (cleaned.length !== parsed.length) {
        savePosts(cleaned);
      }
      return cleaned;
    }
  } catch (e) {
    console.error('Error loading community posts:', e);
  }
  return initialPosts;
};

export const savePosts = (posts: CommunityPost[]): void => {
  try {
    localStorage.setItem(KEYS.COMMUNITY_POSTS, JSON.stringify(posts));
  } catch (e) {
    console.error('Error saving community posts:', e);
  }
};

export const clearAllPosts = (): void => {
  try {
    localStorage.removeItem(KEYS.COMMUNITY_POSTS);
  } catch (e) {
    console.error('Error clearing community posts:', e);
  }
};

export const loadSavedPostIds = (): string[] => {
  try {
    const data = localStorage.getItem(KEYS.SAVED_POST_IDS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error loading saved post IDs:', e);
  }
  return [];
};

export const saveSavedPostIds = (ids: string[]): void => {
  try {
    localStorage.setItem(KEYS.SAVED_POST_IDS, JSON.stringify(ids));
  } catch (e) {
    console.error('Error saving saved post IDs:', e);
  }
};

export const loadWeeklySchedule = (): WeeklyScheduleDay[] => {
  try {
    const data = localStorage.getItem(KEYS.WEEKLY_SCHEDULE);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error loading weekly schedule:', e);
  }
  return defaultWeeklySchedule;
};

export const saveWeeklySchedule = (schedule: WeeklyScheduleDay[]): void => {
  try {
    localStorage.setItem(KEYS.WEEKLY_SCHEDULE, JSON.stringify(schedule));
  } catch (e) {
    console.error('Error saving weekly schedule:', e);
  }
};

export const calculateBMI = (heightCm: number, weightKg: number): number => {
  if (!heightCm || !weightKg || heightCm <= 0) return 0;
  const meters = heightCm / 100;
  return Number((weightKg / (meters * meters)).toFixed(1));
};

export const resetAllData = (): void => {
  try {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  } catch (e) {
    console.error('Error resetting data:', e);
  }
=======
import { UserProfile, JumpRecord, Workout, HabitLog, CommunityPost, WeeklyScheduleDay } from '../types';
import { defaultUserProfile, initialJumpRecords, initialWorkouts, initialHabitLogs, initialPosts, defaultWeeklySchedule } from '../data/initialData';

const KEYS = {
  USER_PROFILE: 'jumpforge_user_profile',
  JUMP_RECORDS: 'jumpforge_jump_records',
  WORKOUTS: 'jumpforge_workouts',
  HABIT_LOGS: 'jumpforge_habit_logs',
  COMMUNITY_POSTS: 'jumpforge_posts',
  SAVED_POST_IDS: 'jumpforge_saved_post_ids',
  DELETED_POST_IDS: 'jumpforge_deleted_post_ids',
  WORKOUT_NOTES: 'jumpforge_daily_notes',
  WEEKLY_SCHEDULE: 'jumpforge_weekly_schedule',
};

export const loadUserProfile = (): UserProfile => {
  try {
    const data = localStorage.getItem(KEYS.USER_PROFILE);
    if (data) {
      const parsed = JSON.parse(data);
      return {
        ...defaultUserProfile,
        ...parsed,
      };
    }
  } catch (e) {
    console.error('Error loading user profile:', e);
  }
  return defaultUserProfile;
};

export const saveUserProfile = (profile: UserProfile): void => {
  try {
    localStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(profile));
  } catch (e) {
    console.error('Error saving user profile:', e);
  }
};

export const loadJumpRecords = (): JumpRecord[] => {
  try {
    const data = localStorage.getItem(KEYS.JUMP_RECORDS);
    if (data) {
      const parsed: JumpRecord[] = JSON.parse(data);
      const seenIds = new Set<string>();
      return parsed.map((r, index) => {
        let id = r.id;
        if (!id || seenIds.has(id)) {
          id = `${id || 'jr'}-${index}-${Math.random().toString(36).substring(2, 6)}`;
        }
        seenIds.add(id);
        return { ...r, id };
      });
    }
  } catch (e) {
    console.error('Error loading jump records:', e);
  }
  return initialJumpRecords;
};

export const saveJumpRecords = (records: JumpRecord[]): void => {
  try {
    localStorage.setItem(KEYS.JUMP_RECORDS, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving jump records:', e);
  }
};

export const loadWorkouts = (): Workout[] => {
  try {
    const data = localStorage.getItem(KEYS.WORKOUTS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error loading workouts:', e);
  }
  return initialWorkouts;
};

export const saveWorkouts = (workouts: Workout[]): void => {
  try {
    localStorage.setItem(KEYS.WORKOUTS, JSON.stringify(workouts));
  } catch (e) {
    console.error('Error saving workouts:', e);
  }
};

export const loadHabitLogs = (): HabitLog[] => {
  try {
    const data = localStorage.getItem(KEYS.HABIT_LOGS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error loading habit logs:', e);
  }
  return initialHabitLogs;
};

export const saveHabitLogs = (logs: HabitLog[]): void => {
  try {
    localStorage.setItem(KEYS.HABIT_LOGS, JSON.stringify(logs));
  } catch (e) {
    console.error('Error saving habit logs:', e);
  }
};

export const loadDeletedPostIds = (): string[] => {
  try {
    const data = localStorage.getItem(KEYS.DELETED_POST_IDS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error loading deleted post IDs:', e);
  }
  return [];
};

export const addDeletedPostId = (postId: string): void => {
  try {
    const deleted = loadDeletedPostIds();
    if (!deleted.includes(postId)) {
      deleted.push(postId);
      localStorage.setItem(KEYS.DELETED_POST_IDS, JSON.stringify(deleted));
    }
  } catch (e) {
    console.error('Error adding deleted post ID:', e);
  }
};

export const loadPosts = (): CommunityPost[] => {
  try {
    const deletedIds = loadDeletedPostIds();
    const data = localStorage.getItem(KEYS.COMMUNITY_POSTS);
    if (data) {
      const parsed = JSON.parse(data);
      // Filter out legacy mock posts & deleted posts
      const cleaned = parsed.filter(
        (p: CommunityPost) =>
          !['p-achievement-featured', 'p1', 'p2'].includes(p.id) &&
          !deletedIds.includes(p.id)
      );
      if (cleaned.length !== parsed.length) {
        savePosts(cleaned);
      }
      return cleaned;
    }
  } catch (e) {
    console.error('Error loading community posts:', e);
  }
  return initialPosts;
};

export const savePosts = (posts: CommunityPost[]): void => {
  try {
    localStorage.setItem(KEYS.COMMUNITY_POSTS, JSON.stringify(posts));
  } catch (e) {
    console.error('Error saving community posts:', e);
  }
};

export const clearAllPosts = (): void => {
  try {
    localStorage.removeItem(KEYS.COMMUNITY_POSTS);
  } catch (e) {
    console.error('Error clearing community posts:', e);
  }
};

export const loadSavedPostIds = (): string[] => {
  try {
    const data = localStorage.getItem(KEYS.SAVED_POST_IDS);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error loading saved post IDs:', e);
  }
  return [];
};

export const saveSavedPostIds = (ids: string[]): void => {
  try {
    localStorage.setItem(KEYS.SAVED_POST_IDS, JSON.stringify(ids));
  } catch (e) {
    console.error('Error saving saved post IDs:', e);
  }
};

export const loadWeeklySchedule = (): WeeklyScheduleDay[] => {
  try {
    const data = localStorage.getItem(KEYS.WEEKLY_SCHEDULE);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Error loading weekly schedule:', e);
  }
  return defaultWeeklySchedule;
};

export const saveWeeklySchedule = (schedule: WeeklyScheduleDay[]): void => {
  try {
    localStorage.setItem(KEYS.WEEKLY_SCHEDULE, JSON.stringify(schedule));
  } catch (e) {
    console.error('Error saving weekly schedule:', e);
  }
};

export const calculateBMI = (heightCm: number, weightKg: number): number => {
  if (!heightCm || !weightKg || heightCm <= 0) return 0;
  const meters = heightCm / 100;
  return Number((weightKg / (meters * meters)).toFixed(1));
};

export const resetAllData = (): void => {
  try {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  } catch (e) {
    console.error('Error resetting data:', e);
  }
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
};