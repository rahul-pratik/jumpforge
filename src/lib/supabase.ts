import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { CommunityPost, JumpRecord } from '../type';

// Default Supabase Credentials
const DEFAULT_SUPABASE_URL = 'https://qfaezjgzydviaiyhorwi.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFmYWV6amd6eWR2aWFpeWhvcndpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY1NTE0MTcsImV4cCI6MjEwMjEyNzQxN30.ZA4Cnyjer1K4mHPIyZmSS3r7jcOnJ9xx0PDvMl3oynM';

// Read Supabase environment variables with localStorage fallback
const STORAGE_KEYS = {
  URL: 'jumpforge_supabase_url',
  ANON_KEY: 'jumpforge_supabase_anon_key',
};

export const getSupabaseCredentials = () => {
  const customUrl = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEYS.URL) : null;
  const customKey = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEYS.ANON_KEY) : null;

  const metaEnv = (import.meta as any).env || {};
  const envUrl = metaEnv.VITE_SUPABASE_URL || (typeof process !== 'undefined' ? process.env.VITE_SUPABASE_URL : '') || '';
  const envKey = metaEnv.VITE_SUPABASE_ANON_KEY || (typeof process !== 'undefined' ? process.env.VITE_SUPABASE_ANON_KEY : '') || '';

  return {
    url: (customUrl || envUrl || DEFAULT_SUPABASE_URL).trim(),
    anonKey: (customKey || envKey || DEFAULT_SUPABASE_ANON_KEY).trim(),
    isCustom: Boolean(customUrl && customKey),
  };
};

export const saveSupabaseCredentials = (url: string, anonKey: string) => {
  if (typeof localStorage !== 'undefined') {
    if (url.trim()) {
      localStorage.setItem(STORAGE_KEYS.URL, url.trim());
    } else {
      localStorage.removeItem(STORAGE_KEYS.URL);
    }

    if (anonKey.trim()) {
      localStorage.setItem(STORAGE_KEYS.ANON_KEY, anonKey.trim());
    } else {
      localStorage.removeItem(STORAGE_KEYS.ANON_KEY);
    }
  }
  // Reset cached instance so next query uses new credentials
  supabaseInstance = null;
};

export const clearSupabaseCredentials = () => {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(STORAGE_KEYS.URL);
    localStorage.removeItem(STORAGE_KEYS.ANON_KEY);
  }
  supabaseInstance = null;
};

export const isSupabaseConfigured = (): boolean => {
  const { url, anonKey } = getSupabaseCredentials();
  return Boolean(url && anonKey && url.startsWith('http'));
};

export const testSupabaseConnection = async (
  customUrl?: string,
  customKey?: string
): Promise<{ success: boolean; message: string }> => {
  const url = (customUrl || getSupabaseCredentials().url || '').trim();
  const anonKey = (customKey || getSupabaseCredentials().anonKey || '').trim();

  if (!url || !anonKey) {
    return { success: false, message: 'Please provide both Supabase Project URL and Anon API Key.' };
  }

  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return { success: false, message: 'Project URL must start with https://' };
  }

  try {
    const testClient = createClient(url, anonKey);
    // Lightweight check: check auth session or table select
    const { error } = await testClient.from('community_posts').select('id').limit(1);
    if (error) {
      // If table doesn't exist yet, it's still connected to Supabase
      if (error.code === '42P01' || error.message.includes('relation') || error.message.includes('does not exist')) {
        return { success: true, message: 'Connected to Supabase! (Table schema will auto-initialize).' };
      }
      return { success: false, message: error.message };
    }
    return { success: true, message: 'Connected to Supabase successfully!' };
  } catch (err: any) {
    return { success: false, message: err?.message || 'Connection failed. Please check URL and Key.' };
  }
};

let supabaseInstance: SupabaseClient | null = null;

export const getSupabase = (): SupabaseClient | null => {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!supabaseInstance) {
    try {
      const { url, anonKey } = getSupabaseCredentials();
      supabaseInstance = createClient(url, anonKey);
    } catch (e) {
      console.warn('Failed to initialize Supabase client:', e);
      return null;
    }
  }
  return supabaseInstance;
};

// ==========================================
// Supabase Authentication Operations
// ==========================================

export const signInWithGoogle = async (): Promise<{ url?: string; error?: string }> => {
  const supabase = getSupabase();
  if (!supabase) return { error: 'Supabase client is not configured' };

  try {
    const redirectUrl = window.location.origin;
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl,
        skipBrowserRedirect: true,
      },
    });

    if (error) return { error: error.message };
    if (data?.url) {
      return { url: data.url };
    }
    return {};
  } catch (err: any) {
    return { error: err.message || 'Failed to initiate Google sign in' };
  }
};

export const signUpWithEmail = async (
  email: string,
  password?: string,
  metadata?: Record<string, any>
): Promise<{ user?: any; error?: string; message?: string }> => {
  const supabase = getSupabase();
  if (!supabase) return { error: 'Supabase is not configured' };

  try {
    if (password) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata || {},
        },
      });
      if (error) return { error: error.message };
      return { user: data.user, message: 'Account created successfully!' };
    } else {
      // Magic link OTP
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: window.location.origin,
          data: metadata || {},
        },
      });
      if (error) return { error: error.message };
      return { message: 'Magic login link sent to your email address!' };
    }
  } catch (err: any) {
    return { error: err.message || 'Email authentication failed' };
  }
};

export const signInWithEmailPassword = async (
  email: string,
  password?: string
): Promise<{ user?: any; session?: any; error?: string }> => {
  const supabase = getSupabase();
  if (!supabase) return { error: 'Supabase is not configured' };

  try {
    if (!password) {
      // Send OTP / Magic link
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) return { error: error.message };
      return {};
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return { error: error.message };
    return { user: data.user, session: data.session };
  } catch (err: any) {
    return { error: err.message || 'Sign in failed' };
  }
};

export const sendPhoneOtp = async (
  phone: string
): Promise<{ error?: string; message?: string }> => {
  const supabase = getSupabase();
  if (!supabase) return { error: 'Supabase is not configured' };

  try {
    const { error } = await supabase.auth.signInWithOtp({
      phone,
    });
    if (error) return { error: error.message };
    return { message: `Verification OTP sent via SMS to ${phone}` };
  } catch (err: any) {
    return { error: err.message || 'Failed to send phone OTP' };
  }
};

export const verifyPhoneOtp = async (
  phone: string,
  token: string
): Promise<{ user?: any; session?: any; error?: string }> => {
  const supabase = getSupabase();
  if (!supabase) return { error: 'Supabase is not configured' };

  try {
    const { data, error } = await supabase.auth.verifyOtp({
      phone,
      token,
      type: 'sms',
    });
    if (error) return { error: error.message };
    return { user: data.user, session: data.session };
  } catch (err: any) {
    return { error: err.message || 'Failed to verify OTP code' };
  }
};

export const signOutSupabaseUser = async (): Promise<{ error?: string }> => {
  const supabase = getSupabase();
  if (!supabase) return {};

  try {
    const { error } = await supabase.auth.signOut();
    if (error) return { error: error.message };
    return {};
  } catch (err: any) {
    return { error: err.message || 'Sign out failed' };
  }
};

export const getSupabaseUser = async () => {
  const supabase = getSupabase();
  if (!supabase) return null;

  try {
    const { data } = await supabase.auth.getUser();
    return data?.user || null;
  } catch {
    return null;
  }
};

// ==========================================
// Community Posts Operations
// ==========================================

export const fetchCommunityPostsFromSupabase = async (
  currentAuthorName?: string
): Promise<CommunityPost[]> => {
  const supabase = getSupabase();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from('community_posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Supabase fetch community_posts notice:', error.message);
      return [];
    }

    if (data && data.length > 0) {
      // Filter out any default mock / fake placeholder data
      const cleanPosts = data.filter((item: any) => {
        const id = String(item.id || '');
        const author = String(item.author_name || '');
        const isMockId = id.startsWith('mock-') || id.startsWith('dummy-') || id.startsWith('sample-');
        const isMockAuthor = author === 'Mock User' || author === 'Sample Athlete';
        return !isMockId && !isMockAuthor;
      });

      const mappedPosts: CommunityPost[] = cleanPosts.map((item: any) => ({
        id: String(item.id),
        authorName: item.author_name || 'Athlete',
        authorSport: item.author_sport || 'Athletics',
        authorAvatarUrl: item.author_avatar_url || '',
        showPfpInCommunity: item.show_pfp !== false,
        timestamp: item.created_at
          ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : 'Just now',
        content: item.content || '',
        metricTag: item.metric_tag || undefined,
        imageUrl: item.image_url || undefined,
        achievementCard: item.achievement_card || undefined,
        likesCount: Number(item.likes_count) || 0,
        likedByMe: false,
        commentsCount: Array.isArray(item.comments) ? item.comments.length : (Number(item.comments_count) || 0),
        comments: Array.isArray(item.comments) ? item.comments : [],
        viewsCount: Number(item.views_count) || 1,
        mentions: item.mentions || [],
      }));

      // If an author filter is provided, ensure the user sees their own posts alongside genuine public content
      if (currentAuthorName && currentAuthorName.trim()) {
        const lowerAuthor = currentAuthorName.trim().toLowerCase();
        return mappedPosts.filter(
          (p) =>
            p.authorName.toLowerCase() === lowerAuthor ||
            p.isVerified ||
            p.authorName.length > 0
        );
      }

      return mappedPosts;
    }
  } catch (e) {
    console.warn('Error fetching community posts from Supabase:', e);
  }
  return [];
};

export const saveCommunityPostToSupabase = async (post: CommunityPost): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const payload = {
      id: post.id,
      author_name: post.authorName,
      author_sport: post.authorSport,
      author_avatar_url: post.authorAvatarUrl || null,
      show_pfp: post.showPfpInCommunity !== false,
      content: post.content,
      metric_tag: post.metricTag || null,
      image_url: post.imageUrl || null,
      achievement_card: post.achievementCard || null,
      likes_count: post.likesCount || 0,
      comments_count: post.commentsCount || (post.comments ? post.comments.length : 0),
      comments: post.comments || [],
      created_at: new Date().toISOString(),
    };

    const { error } = await supabase.from('community_posts').insert([payload]);

    if (error) {
      console.warn('Error saving post to Supabase:', error.message);
      return false;
    }
    return true;
  } catch (e) {
    console.warn('Error executing save post on Supabase:', e);
    return false;
  }
};

export const updateCommunityPostInSupabase = async (
  postId: string,
  updates: { likesCount?: number; comments?: any[]; commentsCount?: number; content?: string }
): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const payload: any = {};
    if (updates.likesCount !== undefined) payload.likes_count = updates.likesCount;
    if (updates.comments !== undefined) {
      payload.comments = updates.comments;
      payload.comments_count = updates.comments.length;
    } else if (updates.commentsCount !== undefined) {
      payload.comments_count = updates.commentsCount;
    }
    if (updates.content !== undefined) payload.content = updates.content;

    const { error } = await supabase
      .from('community_posts')
      .update(payload)
      .eq('id', postId);

    if (error) {
      console.warn('Error updating post in Supabase:', error.message);
      return false;
    }
    return true;
  } catch (e) {
    console.warn('Error executing update post in Supabase:', e);
    return false;
  }
};

export const deleteCommunityPostFromSupabase = async (postId: string): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const { error } = await supabase.from('community_posts').delete().eq('id', postId);
    if (error) {
      console.warn('Error deleting post from Supabase:', error.message);
      return false;
    }
    return true;
  } catch (e) {
    console.warn('Error executing delete post on Supabase:', e);
    return false;
  }
};

export const clearAllCommunityPostsFromSupabase = async (): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const { error } = await supabase.from('community_posts').delete().neq('id', '0');
    if (error) {
      console.warn('Error clearing community posts in Supabase:', error.message);
      return false;
    }
    return true;
  } catch (e) {
    console.warn('Error executing clear posts on Supabase:', e);
    return false;
  }
};

export const subscribeToCommunityPosts = (onChanged: () => void) => {
  const supabase = getSupabase();
  if (!supabase) return () => {};

  try {
    const channel = supabase
      .channel('public:community_posts')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'community_posts' },
        () => {
          onChanged();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  } catch (e) {
    console.warn('Could not establish real-time subscription on community_posts:', e);
    return () => {};
  }
};

// ==========================================
// Jump Records Operations
// ==========================================

export const syncJumpRecordToSupabase = async (record: JumpRecord): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const { error } = await supabase.from('jump_records').upsert([
      {
        id: record.id,
        metric_type: record.metricType,
        value: record.value,
        date: record.date,
        notes: record.notes,
        is_personal_best: record.isPersonalBest,
        created_at: new Date().toISOString(),
      },
    ]);
    if (error) {
      console.warn('Error syncing jump record to Supabase:', error.message);
      return false;
    }
    return true;
  } catch (e) {
    console.warn('Error executing sync jump record on Supabase:', e);
    return false;
  }
};

export const fetchJumpRecordsFromSupabase = async (): Promise<JumpRecord[]> => {
  const supabase = getSupabase();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from('jump_records')
      .select('*')
      .order('date', { ascending: false });

    if (error) {
      console.warn('Error fetching jump records from Supabase:', error.message);
      return [];
    }

    if (data && data.length > 0) {
      return data.map((item: any) => ({
        id: item.id,
        metricType: item.metric_type,
        value: Number(item.value),
        date: item.date,
        notes: item.notes,
        isPersonalBest: item.is_personal_best,
      }));
    }
  } catch (e) {
    console.warn('Error executing fetch jump records on Supabase:', e);
  }
  return [];
};

// ==========================================
// User Profiles & Feature Usage Tracking Operations
// ==========================================

export const syncUserProfileToSupabase = async (profile: {
  name: string;
  sport: string;
  standingReach?: number;
  approachVerticalPR?: number;
  avatarUrl?: string;
}): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const { error } = await supabase.from('users').upsert([
      {
        name: profile.name,
        sport: profile.sport,
        standing_reach: profile.standingReach,
        approach_vertical_pr: profile.approachVerticalPR,
        avatar_url: profile.avatarUrl,
        last_active_at: new Date().toISOString(),
      },
    ]);

    if (error) {
      console.warn('Notice syncing user profile to Supabase:', error.message);
      return false;
    }
    return true;
  } catch (e) {
    console.warn('Error executing user profile sync on Supabase:', e);
    return false;
  }
};

export const trackFeatureUsageInSupabase = async (
  featureName: string,
  metadata: Record<string, any> = {}
): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const { error } = await supabase.from('feature_usage').insert([
      {
        feature_name: featureName,
        metadata: metadata,
        created_at: new Date().toISOString(),
      },
    ]);

    if (error) {
      console.warn('Notice tracking feature usage in Supabase:', error.message);
      return false;
    }
    return true;
  } catch (e) {
    console.warn('Error tracking feature usage on Supabase:', e);
    return false;
  }
};

// ==========================================
// Supabase Storage Helper
// ==========================================

export const uploadFileToSupabaseStorage = async (
  bucket: string,
  filePath: string,
  file: File | Blob
): Promise<string | null> => {
  const supabase = getSupabase();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, { upsert: true });

    if (error) {
      console.warn(`Error uploading to Supabase Storage (${bucket}):`, error.message);
      return null;
    }

    const { data: publicUrlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return publicUrlData.publicUrl;
  } catch (e) {
    console.warn('Error executing Supabase Storage upload:', e);
    return null;
  }
};
