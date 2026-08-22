/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { NavTab, UserProfile, JumpRecord, Workout, HabitLog, CommunityPost, PostComment, WeeklyScheduleDay, ExerciseItem, DayOfWeek, isPremiumUser } from './type';
import {
  loadUserProfile,
  saveUserProfile,
  loadJumpRecords,
  saveJumpRecords,
  loadWorkouts,
  saveWorkouts,
  loadHabitLogs,
  saveHabitLogs,
  loadPosts,
  savePosts,
  clearAllPosts,
  loadSavedPostIds,
  saveSavedPostIds,
  loadLikedPostIds,
  saveLikedPostIds,
  loadDeletedPostIds,
  addDeletedPostId,
  loadWeeklySchedule,
  saveWeeklySchedule,
  resetAllData,
} from './utils/storage';
import { defaultUserProfile } from './data/initialData';
import { extractMentions } from './utils/mentions';
import { checkAndTrigger6PmReminder } from './utils/dailyReminder';
import {
  fetchCommunityPostsFromSupabase,
  saveCommunityPostToSupabase,
  updateCommunityPostInSupabase,
  deleteCommunityPostFromSupabase,
  subscribeToCommunityPosts,
  syncJumpRecordToSupabase,
  syncUserProfileToSupabase,
  trackFeatureUsageInSupabase,
  isSupabaseConfigured,
  signOutSupabaseUser,
  getSupabaseUser,
} from './lib/supabase';
import { ViewErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { WelcomeScreen } from './components/WelcomeScreen';
import { Onboarding } from './components/Onboarding';
import { AuthScreen } from './components/AuthScreen';

import { HomeView } from './components/views/HomeView';
import { ScheduleView } from './components/views/ScheduleView';
import { HabitsView } from './components/views/HabitsView';
import { CalendarView } from './components/views/CalendarView';
import { ProgressView } from './components/views/ProgressView';
import { CommunityView } from './components/views/CommunityView';
import { ProfileView } from './components/views/ProfileView';
import { CatalogView } from './components/views/CatalogView';
import { PaywallView } from './components/views/PaywallView';

import { RecordJumpModal } from './components/modals/RecordJumpModal';
import { EditWorkoutModal } from './components/modals/EditWorkoutModal';
import { CreatePostModal } from './components/modals/CreatePostModal';
import { PrivacyTermsModal } from './components/modals/PrivacyTermsModal';
import { ExerciseCatalogModal } from './components/modals/ExerciseCatalogModal';
import { PaymentModal } from './components/modals/PaymentModal';

export default function App() {
  const [currentUser, setCurrentUser] = useState<any>(() => {
    try {
      const stored = localStorage.getItem('jumpforge_auth_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const loaded = loadUserProfile();
    // Default to Free Tier on entry
    return {
      ...loaded,
      subscriptionStatus: loaded.subscriptionStatus || 'Free Tier',
      sportsDrillDays: loaded.sportsDrillDays || ['Monday', 'Wednesday', 'Friday'],
      customSportsGoals: loaded.customSportsGoals || [
        'Penultimate Step Plant Velocity',
        'Max Reach Rim & Spike Touch',
        'Deceleration Landing Stability',
      ],
    };
  });
  const [jumpRecords, setJumpRecords] = useState<JumpRecord[]>(loadJumpRecords);
  const [workouts, setWorkouts] = useState<Workout[]>(loadWorkouts);
  const [habitLogs, setHabitLogs] = useState<HabitLog[]>(loadHabitLogs);
  const [posts, setPosts] = useState<CommunityPost[]>(loadPosts);
  const [savedPostIds, setSavedPostIds] = useState<string[]>(loadSavedPostIds);
  const [weeklySchedule, setWeeklySchedule] = useState<WeeklyScheduleDay[]>(loadWeeklySchedule);
  const [isRefreshingPosts, setIsRefreshingPosts] = useState(false);
  const [hasPassedWelcome, setHasPassedWelcome] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('jumpforge_passed_welcome') === 'true';
    } catch {
      return false;
    }
  });

  const [currentTab, setCurrentTab] = useState<NavTab>('home');

  // Modal states
  const [isRecordJumpOpen, setIsRecordJumpOpen] = useState(false);
  const [isEditWorkoutOpen, setIsEditWorkoutOpen] = useState(false);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [isPrivacyTermsOpen, setIsPrivacyTermsOpen] = useState(false);
  const [isRedoingOnboarding, setIsRedoingOnboarding] = useState(false);
  const [isExerciseCatalogOpen, setIsExerciseCatalogOpen] = useState(false);
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);


  // Sync state changes with LocalStorage & Supabase
  useEffect(() => {
    saveUserProfile(userProfile);
    if (userProfile.isOnboarded) {
      syncUserProfileToSupabase(userProfile);
    }
  }, [userProfile]);

  useEffect(() => {
    trackFeatureUsageInSupabase(`view_tab_${currentTab}`, { timestamp: new Date().toISOString() });
  }, [currentTab]);

  useEffect(() => {
    saveJumpRecords(jumpRecords);
  }, [jumpRecords]);

  useEffect(() => {
    saveWorkouts(workouts);
  }, [workouts]);

  useEffect(() => {
    saveHabitLogs(habitLogs);
  }, [habitLogs]);

  useEffect(() => {
    savePosts(posts);
  }, [posts]);

  useEffect(() => {
    saveSavedPostIds(savedPostIds);
  }, [savedPostIds]);

  useEffect(() => {
    saveWeeklySchedule(weeklySchedule);
  }, [weeklySchedule]);

  // 6 PM Daily Check-In Reminder Scheduler via Notification API
  useEffect(() => {
    // Immediate check on mount/update
    checkAndTrigger6PmReminder(jumpRecords, () => {
      setIsRecordJumpOpen(true);
    });

    // Check periodically every minute
    const interval = setInterval(() => {
      checkAndTrigger6PmReminder(jumpRecords, () => {
        setIsRecordJumpOpen(true);
      });
    }, 60000);

    return () => clearInterval(interval);
  }, [jumpRecords]);

  // Refresh community posts from Supabase
  const refreshCommunityPosts = useCallback(async () => {
    if (isSupabaseConfigured()) {
      setIsRefreshingPosts(true);
      try {
        const supabasePosts = await fetchCommunityPostsFromSupabase();
        if (supabasePosts) {
          const deletedIds = loadDeletedPostIds();
          const likedIds = loadLikedPostIds();
          const filtered = supabasePosts
            .filter((p) => !deletedIds.includes(p.id))
            .map((p) => ({
              ...p,
              likedByMe: likedIds.includes(p.id),
            }));
          setPosts(filtered);
          savePosts(filtered);
        }
      } catch (e) {
        console.warn('Error refreshing posts:', e);
      } finally {
        setIsRefreshingPosts(false);
      }
    }
  }, []);

  // Initial fetch and Realtime listener on Supabase community_posts
  useEffect(() => {
    refreshCommunityPosts();
    const unsubscribe = subscribeToCommunityPosts(() => {
      refreshCommunityPosts();
    });
    return () => {
      unsubscribe();
    };
  }, [refreshCommunityPosts]);

  // When switching to community tab, re-fetch posts
  useEffect(() => {
    if (currentTab === 'community') {
      refreshCommunityPosts();
    }
  }, [currentTab, refreshCommunityPosts]);

  // Today's date YYYY-MM-DD
  const todayStr = new Date().toISOString().split('T')[0];
  
  // Find or synthesize today's workout based on weeklySchedule
  const daysOfWeekList: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayDayName = daysOfWeekList[new Date().getDay()];
  const todayScheduleDay = weeklySchedule.find((s) => s.day === todayDayName);

  let todayWorkout = workouts.find((w) => w.date === todayStr);
  if (!todayWorkout) {
    todayWorkout = {
      id: `w-today-${todayStr}`,
      date: todayStr,
      title: todayScheduleDay ? todayScheduleDay.title : `${todayDayName} Jump Training`,
      category: todayScheduleDay ? todayScheduleDay.category : 'Lower Power',
      durationMinutes: todayScheduleDay ? todayScheduleDay.durationMinutes : 45,
      completed: false,
      notes: todayScheduleDay ? todayScheduleDay.notes : 'Focus on maximum intent and quality jumps.',
      warmupSteps: todayScheduleDay?.warmupSteps || [
        '5 min jump rope or light jog',
        'Dynamic ankle pogos & stiff foot bounds (2x12)',
        'Hip flexor & quad dynamic mobility flow',
      ],
      exercises: todayScheduleDay?.exercises || [],
    };
  }

  const todayHabitLog = habitLogs.find((h) => h.date === todayStr);

  // Handle onboarding completion
  const handleOnboardingComplete = (profile: UserProfile, initialRecords: JumpRecord[]) => {
    setUserProfile(profile);
    if (initialRecords.length > 0) {
      setJumpRecords((prev) => {
        const existingIds = new Set(prev.map((r) => r.id));
        const uniqueNew = initialRecords.map((r, i) => {
          let id = r.id;
          if (existingIds.has(id)) {
            id = `${id}-${Date.now()}-${i}`;
          }
          existingIds.add(id);
          return { ...r, id };
        });
        return [...uniqueNew, ...prev];
      });
    }
  };

  // Initial fetch from Supabase if configured
  useEffect(() => {
    if (isSupabaseConfigured()) {
      fetchCommunityPostsFromSupabase().then((supabasePosts) => {
        if (supabasePosts && supabasePosts.length > 0) {
          const deletedIds = loadDeletedPostIds();
          const filtered = supabasePosts.filter((p) => !deletedIds.includes(p.id));
          setPosts(filtered);
        }
      });
    }
  }, []);

  // Record Jump Handler
  const handleSaveJumpRecord = (newRecord: JumpRecord) => {
    // Check if personal best
    const existingForMetric = jumpRecords.filter((r) => r.metricType === newRecord.metricType);
    const currentMax = Math.max(...existingForMetric.map((r) => r.value), 0);
    const isNewPR = newRecord.value > currentMax;

    const recordToAdd = { ...newRecord, isPersonalBest: isNewPR };
    setJumpRecords((prev) => [recordToAdd, ...prev]);
    syncJumpRecordToSupabase(recordToAdd);
  };

  // Edit or Add Workout Handler
  const handleSaveWorkout = (updatedWorkout: Workout) => {
    setWorkouts((prev) => {
      const exists = prev.some((w) => w.id === updatedWorkout.id || w.date === updatedWorkout.date);
      if (exists) {
        return prev.map((w) =>
          (w.id === updatedWorkout.id || w.date === updatedWorkout.date) ? updatedWorkout : w
        );
      }
      return [updatedWorkout, ...prev];
    });
  };

  // Toggle Exercise completion
  const handleToggleExercise = (workoutId: string, exerciseId: string) => {
    setWorkouts((prev) =>
      prev.map((w) => {
        if (w.id !== workoutId) return w;
        const updatedExs = w.exercises.map((ex) =>
          ex.id === exerciseId ? { ...ex, completed: !ex.completed } : ex
        );
        const allCompleted = updatedExs.every((ex) => ex.completed);
        return { ...w, exercises: updatedExs, completed: allCompleted };
      })
    );
  };

  // Toggle Workout Completion directly
  const handleToggleWorkoutCompletion = (workoutId: string) => {
    setWorkouts((prev) =>
      prev.map((w) =>
        w.id === workoutId
          ? {
              ...w,
              completed: !w.completed,
              exercises: w.exercises.map((e) => ({ ...e, completed: !w.completed })),
            }
          : w
      )
    );
  };

  // Update Daily Workout Notes from Home Screen
  const handleSaveDailyNotes = (notes: string) => {
    if (todayWorkout) {
      handleSaveWorkout({ ...todayWorkout, notes });
    }
  };

  // Add Exercise from Catalog or Sport Drills to Today's Workout & Schedule
  const handleAddExerciseToTodayWorkout = (exerciseItem: ExerciseItem) => {
    if (todayWorkout) {
      const updatedWorkout = {
        ...todayWorkout,
        exercises: [...todayWorkout.exercises, exerciseItem],
      };
      handleSaveWorkout(updatedWorkout);
    }
    const days: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const todayName = days[new Date().getDay()];
    setWeeklySchedule((prev) =>
      prev.map((day) => {
        if (day.day === todayName) {
          return {
            ...day,
            exercises: [...day.exercises, exerciseItem],
          };
        }
        return day;
      })
    );
  };

  // Add Warmup Step from Catalog to Today's Workout
  const handleAddWarmupStepToTodayWorkout = (stepText: string) => {
    if (!todayWorkout) return;
    const existingWarmup = todayWorkout.warmupSteps || [];
    const updatedWorkout = {
      ...todayWorkout,
      warmupSteps: [...existingWarmup, stepText],
    };
    handleSaveWorkout(updatedWorkout);
  };

  // Habit Log Update
  const handleUpdateHabitLog = (updatedLog: HabitLog) => {
    setHabitLogs((prev) => {
      const exists = prev.some((h) => h.date === updatedLog.date);
      if (exists) {
        return prev.map((h) => (h.date === updatedLog.date ? updatedLog : h));
      }
      return [updatedLog, ...prev];
    });
  };

  // Community Post Save
  const handleSavePost = (newPost: CommunityPost) => {
    setPosts((prev) => {
      const next = [newPost, ...prev];
      savePosts(next);
      return next;
    });
    saveCommunityPostToSupabase(newPost);
  };

  // Share Achievement to Community Feed
  const handleShareAchievementToCommunity = (postData: Partial<CommunityPost>) => {
    const postContent = postData.content || '🏆 Shared my Jump-Forge vertical jump achievement card!';
    const detectedMentions = extractMentions(postContent);

    const newPost: CommunityPost = {
      id: 'post-achieve-' + Date.now(),
      authorName: userProfile.name,
      authorSport: userProfile.sport,
      authorAvatarUrl: userProfile.showPfpInCommunity ? userProfile.avatarUrl : undefined,
      showPfpInCommunity: userProfile.showPfpInCommunity,
      timestamp: 'Just now',
      content: postContent,
      metricTag: postData.metricTag,
      imageUrl: postData.imageUrl,
      achievementCard: postData.achievementCard,
      likesCount: 0,
      likedByMe: false,
      commentsCount: 0,
      comments: [],
      viewsCount: 1,
      mentions: detectedMentions.length > 0 ? detectedMentions : undefined,
    };
    setPosts((prev) => {
      const next = [newPost, ...prev];
      savePosts(next);
      return next;
    });
    saveCommunityPostToSupabase(newPost);
    setCurrentTab('community');
  };

  // Toggle Like on Community Post
  const handleToggleLike = (postId: string) => {
    const currentLikedIds = loadLikedPostIds();
    const isCurrentlyLiked = currentLikedIds.includes(postId);
    const updatedLikedIds = isCurrentlyLiked
      ? currentLikedIds.filter((id) => id !== postId)
      : [...currentLikedIds, postId];
    saveLikedPostIds(updatedLikedIds);

    setPosts((prev) => {
      const updated = prev.map((p) => {
        if (p.id !== postId) return p;
        const likedByMe = !isCurrentlyLiked;
        const likesCount = likedByMe ? (p.likesCount || 0) + 1 : Math.max(0, (p.likesCount || 0) - 1);
        updateCommunityPostInSupabase(postId, { likesCount });
        return { ...p, likedByMe, likesCount };
      });
      savePosts(updated);
      return updated;
    });
  };

  // Add Comment on Community Post with @username mention detection
  const handleAddComment = (postId: string, commentText: string) => {
    if (!commentText.trim()) return;

    const commentMentions = extractMentions(commentText);

    const newComment: PostComment = {
      id: 'comment-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5),
      authorName: userProfile.name,
      authorAvatarUrl: userProfile.showPfpInCommunity ? userProfile.avatarUrl : undefined,
      timestamp: 'Just now',
      content: commentText.trim(),
      mentions: commentMentions.length > 0 ? commentMentions : undefined,
    };

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const updatedComments = [...(p.comments || []), newComment];
        
        // Accumulate overall mentions on post (post description + all comment mentions)
        const currentMentions = p.mentions || [];
        const mergedMentions = Array.from(new Set([...currentMentions, ...commentMentions]));

        updateCommunityPostInSupabase(postId, {
          comments: updatedComments,
          commentsCount: updatedComments.length,
        });

        return {
          ...p,
          comments: updatedComments,
          commentsCount: updatedComments.length,
          mentions: mergedMentions.length > 0 ? mergedMentions : undefined,
        };
      })
    );
  };

  // Increment Post View Count
  const handleIncrementViews = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          viewsCount: (p.viewsCount || 1) + 1,
        };
      })
    );
  };

  // Delete Community Post
  const handleDeletePost = (postId: string) => {
    addDeletedPostId(postId);
    setPosts((prev) => {
      const updated = prev.filter((p) => p.id !== postId);
      savePosts(updated);
      return updated;
    });
    setSavedPostIds((prev) => {
      const updatedSaved = prev.filter((id) => id !== postId);
      saveSavedPostIds(updatedSaved);
      return updatedSaved;
    });
    deleteCommunityPostFromSupabase(postId);
  };

  // Toggle Save Post Bookmark
  const handleToggleSavePost = (postId: string) => {
    setSavedPostIds((prev) =>
      prev.includes(postId) ? prev.filter((id) => id !== postId) : [...prev, postId]
    );
  };

  // Clear/Delete all jump test history, chart data, sleep trends, and nutrition logs
  const handleClearAllHistoryData = () => {
    setJumpRecords([]);
    setHabitLogs([]);
    saveJumpRecords([]);
    saveHabitLogs([]);
  };

  // Delete Jump Record
  const handleDeleteJumpRecord = (id: string) => {
    setJumpRecords((prev) => prev.filter((r) => r.id !== id));
  };

  // Reset Onboarding / Trigger Redo
  const handleResetOnboarding = () => {
    setIsRedoingOnboarding(true);
  };

  const handleAuthenticated = (user: any) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('jumpforge_auth_user', JSON.stringify(user));
    } catch (e) {
      console.error(e);
    }
    if (user?.email && (!userProfile.name || userProfile.name === 'Alex Vance')) {
      const derivedName = user.user_metadata?.full_name || user.user_metadata?.name || user.email.split('@')[0];
      setUserProfile((prev) => ({
        ...prev,
        name: derivedName,
        subscriptionStatus: 'Free Tier',
      }));
    }
  };

  const handleLogout = async () => {
    await signOutSupabaseUser();
    setCurrentUser(null);
    localStorage.removeItem('jumpforge_auth_user');
    setUserProfile(defaultUserProfile);
    localStorage.setItem('jumpforge_user_profile', JSON.stringify(defaultUserProfile));
    setHasPassedWelcome(false);
    try {
      sessionStorage.removeItem('jumpforge_passed_welcome');
    } catch (e) {
      console.error(e);
    }
    setCurrentTab('home');
  };

  // Show Welcome Screen before Sign Up/Sign In Screen if user has not yet continued
  if (!currentUser) {
    if (!hasPassedWelcome) {
      return (
        <WelcomeScreen
          onContinue={() => {
            setHasPassedWelcome(true);
            try {
              sessionStorage.setItem('jumpforge_passed_welcome', 'true');
            } catch (e) {
              console.error(e);
            }
          }}
        />
      );
    }

    return (
      <AuthScreen
        onAuthenticated={handleAuthenticated}
        onBackToWelcome={() => {
          setHasPassedWelcome(false);
          try {
            sessionStorage.removeItem('jumpforge_passed_welcome');
          } catch (e) {
            console.error(e);
          }
        }}
      />
    );
  }

  // Show Onboarding if user hasn't completed onboarding flow OR triggered Redo Onboarding
  if (!userProfile.isOnboarded || isRedoingOnboarding) {
    return (
      <>
        <Onboarding
          initialProfile={userProfile}
          onComplete={(profile, initialRecords) => {
            handleOnboardingComplete(profile, initialRecords);
            setIsRedoingOnboarding(false);
          }}
          onCancel={userProfile.isOnboarded ? () => setIsRedoingOnboarding(false) : undefined}
          onOpenPrivacyTerms={() => setIsPrivacyTermsOpen(true)}
        />
        <PrivacyTermsModal
          isOpen={isPrivacyTermsOpen}
          onClose={() => setIsPrivacyTermsOpen(false)}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white antialiased selection:bg-neutral-800">
      {/* Header */}
      <Header
        userProfile={userProfile}
        onOpenRecordJump={() => setIsRecordJumpOpen(true)}
        onOpenProfile={() => setCurrentTab('profile')}
      />

      {/* Main Tab Views */}
      <main className="pt-2">
        {currentTab === 'home' && (
          <ViewErrorBoundary viewName="Home">
            <HomeView
              userProfile={userProfile}
              todayWorkout={todayWorkout}
              weeklySchedule={weeklySchedule}
              jumpRecords={jumpRecords}
              onOpenEditWorkout={() => setIsEditWorkoutOpen(true)}
              onOpenRecordJump={() => setIsRecordJumpOpen(true)}
              onSaveDailyNotes={handleSaveDailyNotes}
              onToggleExercise={handleToggleExercise}
              onOpenScheduleTab={() => setCurrentTab('schedule')}
              onOpenExerciseCatalog={() => setCurrentTab('catalog')}
              onUpdateProfile={setUserProfile}
              onAddExerciseToDaily={handleAddExerciseToTodayWorkout}
            />
          </ViewErrorBoundary>
        )}

        {currentTab === 'schedule' && (
          <ViewErrorBoundary viewName="Schedule">
            <ScheduleView
              weeklySchedule={weeklySchedule}
              onUpdateSchedule={setWeeklySchedule}
              userProfile={userProfile}
              workouts={workouts}
              onSaveWorkout={handleSaveWorkout}
              onUpgrade={() => setIsPaywallOpen(true)}
              onOpenExerciseCatalog={() => setCurrentTab('catalog')}
              onUpdateUserProfile={setUserProfile}
              onShareToCommunity={handleShareAchievementToCommunity}
            />
          </ViewErrorBoundary>
        )}

        {currentTab === 'catalog' && (
          <ViewErrorBoundary viewName="Catalog">
            <CatalogView
              userProfile={userProfile}
              onUpgrade={() => setIsPaywallOpen(true)}
              onAddExerciseToDaily={handleAddExerciseToTodayWorkout}
            />
          </ViewErrorBoundary>
        )}

        {currentTab === 'habits' && (
          <ViewErrorBoundary viewName="Habits">
            <HabitsView
              upcomingWorkouts={workouts.filter((w) => new Date(w.date) >= new Date(todayStr))}
              todayHabitLog={todayHabitLog}
              allHabitLogs={habitLogs}
              onUpdateHabitLog={handleUpdateHabitLog}
              onToggleWorkoutCompletion={handleToggleWorkoutCompletion}
              onShareToCommunity={handleShareAchievementToCommunity}
            />
          </ViewErrorBoundary>
        )}

        {currentTab === 'calendar' && (
          <ViewErrorBoundary viewName="Calendar">
            <CalendarView
              userProfile={userProfile}
              workouts={workouts}
              weeklySchedule={weeklySchedule}
              jumpRecords={jumpRecords}
              habitLogs={habitLogs}
              onSelectDate={() => {}}
              onOpenRecordJumpForDate={() => setIsRecordJumpOpen(true)}
              onSaveWorkout={handleSaveWorkout}
              onSaveHabitLog={handleUpdateHabitLog}
              onUpdateUserProfile={setUserProfile}
              onShareToCommunity={handleShareAchievementToCommunity}
              onUpgrade={() => setIsPaywallOpen(true)}
            />
          </ViewErrorBoundary>
        )}

        {currentTab === 'progress' && (
          <ViewErrorBoundary viewName="Progress">
            <ProgressView
              userProfile={userProfile}
              jumpRecords={jumpRecords}
              habitLogs={habitLogs}
              onOpenRecordJump={() => setIsRecordJumpOpen(true)}
              onUpdateProfile={setUserProfile}
              onUpgrade={() => setIsPaywallOpen(true)}
              onShareToCommunity={handleShareAchievementToCommunity}
            />
          </ViewErrorBoundary>
        )}

        {currentTab === 'community' && (
          <ViewErrorBoundary viewName="Community">
            <CommunityView
              userProfile={userProfile}
              posts={posts}
              savedPostIds={savedPostIds}
              onOpenCreatePost={() => setIsCreatePostOpen(true)}
              onToggleLike={handleToggleLike}
              onAddComment={handleAddComment}
              onIncrementViews={handleIncrementViews}
              onDeletePost={handleDeletePost}
              onToggleSavePost={handleToggleSavePost}
              onRefreshPosts={refreshCommunityPosts}
              isRefreshing={isRefreshingPosts}
              onClearAllPosts={() => {
                setPosts([]);
                clearAllPosts();
              }}
            />
          </ViewErrorBoundary>
        )}

        {currentTab === 'profile' && (
          <ViewErrorBoundary viewName="Profile">
            <ProfileView
              userProfile={userProfile}
              jumpRecords={jumpRecords}
              workouts={workouts}
              habitLogs={habitLogs}
              posts={posts}
              onUpdateProfile={setUserProfile}
              onOpenRecordJump={() => setIsRecordJumpOpen(true)}
              onDeleteJumpRecord={handleDeleteJumpRecord}
              onResetOnboarding={handleResetOnboarding}
              onOpenPrivacyTerms={() => setIsPrivacyTermsOpen(true)}
              onAddCommunityPost={handleShareAchievementToCommunity}
              onOpenExerciseCatalog={() => setCurrentTab('catalog')}
              onClearAllHistoryData={handleClearAllHistoryData}
              onLogout={handleLogout}
            />
          </ViewErrorBoundary>
        )}
      </main>

      {/* Bottom Navigation */}
      <Navigation
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        userProfile={userProfile}
      />

      {/* Modals */}
      <RecordJumpModal
        isOpen={isRecordJumpOpen}
        onClose={() => setIsRecordJumpOpen(false)}
        selectedMetrics={userProfile.selectedMetrics}
        onSave={handleSaveJumpRecord}
        defaultUnit={userProfile.preferredJumpUnit || 'in'}
        onToggleUnit={(unit) => setUserProfile({ ...userProfile, preferredJumpUnit: unit })}
      />

      {todayWorkout && (
        <EditWorkoutModal
          isOpen={isEditWorkoutOpen}
          onClose={() => setIsEditWorkoutOpen(false)}
          workout={todayWorkout}
          onSave={handleSaveWorkout}
          userProfile={userProfile}
        />
      )}

      <ExerciseCatalogModal
        isOpen={isExerciseCatalogOpen}
        onClose={() => setIsExerciseCatalogOpen(false)}
        userProfile={userProfile}
        onSelectExercise={handleAddExerciseToTodayWorkout}
      />

      <CreatePostModal
        isOpen={isCreatePostOpen}
        onClose={() => setIsCreatePostOpen(false)}
        userProfile={userProfile}
        jumpRecords={jumpRecords}
        onSavePost={handleSavePost}
      />

      <PrivacyTermsModal
        isOpen={isPrivacyTermsOpen}
        onClose={() => setIsPrivacyTermsOpen(false)}
      />

      <PaymentModal
        isOpen={isPaywallOpen}
        onClose={() => setIsPaywallOpen(false)}
        userProfile={userProfile}
        billingPlan="yearly"
        onPaymentSuccess={() => {
          const updated = {
            ...userProfile,
            subscriptionStatus: 'Pro Athlete' as const,
          };
          setUserProfile(updated);
          saveUserProfile(updated);
          setIsPaywallOpen(false);
        }}
      />
    </div>
  );
}

