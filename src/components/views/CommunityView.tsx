<<<<<<< HEAD
import React, { useState } from 'react';
import { CommunityPost, UserProfile, PostComment, SearchableAthlete } from '../../type';
import {
  Plus,
  Heart,
  MessageSquare,
  Share2,
  Tag,
  Send,
  User,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Award,
  Trash2,
  Bookmark,
  BookmarkCheck,
  Grid,
  UserCheck,
  Search,
  X,
  AlertTriangle,
  Database,
  PenTool,
  ArrowRight,
  Eye,
  AtSign,
  Users,
} from 'lucide-react';
import { SupabaseModal } from '../modals/SupabaseModal';
import { FindAthletesModal } from '../modals/FindAthletesModal';
import { PublicProfileModal } from '../modals/PublicProfileModal';
import { initialAthletes } from '../../data/atheletesData';
import { isSupabaseConfigured, fetchCommunityPostsFromSupabase } from '../../lib/supabase';

interface CommunityViewProps {
  userProfile: UserProfile;
  posts: CommunityPost[];
  savedPostIds: string[];
  onOpenCreatePost: () => void;
  onToggleLike: (postId: string) => void;
  onAddComment: (postId: string, commentText: string) => void;
  onIncrementViews?: (postId: string) => void;
  onDeletePost: (postId: string) => void;
  onToggleSavePost: (postId: string) => void;
  onClearAllPosts?: () => void;
}

export const CommunityView: React.FC<CommunityViewProps> = ({
  userProfile,
  posts,
  savedPostIds = [],
  onOpenCreatePost,
  onToggleLike,
  onAddComment,
  onIncrementViews,
  onDeletePost,
  onToggleSavePost,
  onClearAllPosts,
}) => {
  // Active sub-tab filter: 'all' | 'my' | 'saved'
  const [activeTab, setActiveTab] = useState<'all' | 'my' | 'saved'>('all');
  // Search query filter
  const [searchQuery, setSearchQuery] = useState('');
  // Pending post deletion ID for custom confirmation modal
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  // Find Athletes modal state
  const [isFindAthletesOpen, setIsFindAthletesOpen] = useState(false);
  // Public Athlete Profile Modal state
  const [selectedAthleteForProfile, setSelectedAthleteForProfile] = useState<SearchableAthlete | null>(null);
  // Supabase Modal state
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  // Track open/expanded state of comments section for each post
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  // Track comment input text for each post
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  // Toast notification message
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Open profile by handle or author name
  const handleOpenProfileByIdentifier = (identifier: string) => {
    const clean = identifier.replace(/^@/, '').toLowerCase().trim();
    const found = initialAthletes.find(
      (a) =>
        a.handle.toLowerCase() === clean ||
        a.name.toLowerCase() === clean ||
        a.name.toLowerCase().includes(clean)
    );
    if (found) {
      setSelectedAthleteForProfile(found);
    } else if (clean === userProfile.name.toLowerCase() || clean === userProfile.name.replace(/\s+/g, '').toLowerCase()) {
      setSelectedAthleteForProfile({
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
      });
    } else {
      // Build fallback SearchableAthlete for this author
      setSelectedAthleteForProfile({
        id: 'ath-fallback-' + Date.now(),
        name: identifier.startsWith('@') ? identifier.substring(1) : identifier,
        handle: identifier.replace(/^@/, '').replace(/\s+/g, ''),
        sport: 'Community Athlete',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        verifiedTier: 'Athlete Member',
        verificationDetails: 'Verified JumpForge Community Member',
        verticalPR: '36.5 in',
        broadJumpPR: '120.0 in',
        testsLoggedCount: 18,
        bio: 'Active member sharing vertical jump PRs and training updates in JumpForge.',
        unlockedBadges: [
          { title: 'Community Contributor', icon: '⚡', category: 'Activity', description: 'Active post author.' },
        ],
      });
    }
  };

  const myPosts = posts.filter(
    (p) => p.authorName.toLowerCase() === userProfile.name.toLowerCase()
  );

  const savedPosts = posts.filter((p) => savedPostIds.includes(p.id));

  const displayedPosts =
    activeTab === 'my' ? myPosts : activeTab === 'saved' ? savedPosts : posts;

  const filteredPosts = displayedPosts.filter((post) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    const matchesAuthor = post.authorName.toLowerCase().includes(q);
    const matchesContent = post.content.toLowerCase().includes(q);
    const matchesTag = post.metricTag ? post.metricTag.toLowerCase().includes(q) : false;
    const matchesSport = post.authorSport ? post.authorSport.toLowerCase().includes(q) : false;
    const matchesComments = post.comments?.some(
      (c) => c.content.toLowerCase().includes(q) || c.authorName.toLowerCase().includes(q)
    );
    return matchesAuthor || matchesContent || matchesTag || matchesSport || matchesComments;
  });

  const toggleCommentsExpand = (postId: string) => {
    const isExpanding = !expandedComments[postId];
    setExpandedComments((prev) => ({
      ...prev,
      [postId]: isExpanding,
    }));
    if (isExpanding && onIncrementViews) {
      onIncrementViews(postId);
    }
  };

  const handleInsertMention = (postId: string, handle: string) => {
    const cleanHandle = handle.replace(/^@/, '').trim();
    const currentText = commentInputs[postId] || '';
    const mentionTag = `@${cleanHandle} `;
    const newText = currentText ? `${currentText.trim()} ${mentionTag}` : mentionTag;
    setCommentInputs((prev) => ({
      ...prev,
      [postId]: newText,
    }));
    if (!expandedComments[postId]) {
      setExpandedComments((prev) => ({ ...prev, [postId]: true }));
    }
  };

  const renderContentWithMentions = (text: string, postId?: string) => {
    if (!text) return null;
    const parts = text.split(/(@[a-zA-Z0-9_.-]+)/g);
    return parts.map((part, index) => {
      if (part.startsWith('@')) {
        const handle = part.substring(1);
        return (
          <span
            key={index}
            onClick={(e) => {
              e.stopPropagation();
              handleOpenProfileByIdentifier(handle);
            }}
            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 my-0.5 rounded bg-neutral-900 border border-neutral-750 text-white font-mono font-bold text-[11px] hover:border-neutral-500 hover:bg-neutral-800 transition-all cursor-pointer"
            title={`View @${handle}'s Public Athlete Profile`}
          >
            <AtSign className="w-2.5 h-2.5 text-neutral-400 inline" />
            <span>{handle}</span>
          </span>
        );
      }
      return part;
    });
  };

  const handleSendComment = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    const text = commentInputs[postId] || '';
    if (!text.trim()) return;

    onAddComment(postId, text);
    setCommentInputs((prev) => ({
      ...prev,
      [postId]: '',
    }));

    // Ensure comments section stays open when comment is posted
    setExpandedComments((prev) => ({
      ...prev,
      [postId]: true,
    }));
  };

  return (
    <div className="space-y-4 pb-20 pt-2 px-4 max-w-md mx-auto relative">
      {/* Toast Popup Notification */}
      {toastMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-white text-black text-xs font-bold font-mono px-4 py-2.5 rounded-full shadow-2xl border border-neutral-300 animate-fadeIn flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-black" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Title & Post Creator Button */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-display uppercase tracking-wider text-white">
            Athlete Community
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Share training updates, recovery logs, and PRs
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsFindAthletesOpen(true)}
            className="flex items-center gap-1.5 bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-neutral-300 font-bold text-xs px-2.5 py-2 rounded-xl transition-all shadow-sm cursor-pointer"
            title="Search & Find Athletes"
          >
            <Users className="w-3.5 h-3.5 text-white" />
            <span>Find Athletes</span>
          </button>

          <button
            onClick={onOpenCreatePost}
            className="flex items-center gap-1.5 bg-white text-black font-bold text-xs px-3 py-2 rounded-xl hover:bg-neutral-200 transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>New Post</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by author, sport, or keywords..."
          className="w-full bg-neutral-950 border border-neutral-850 focus:border-neutral-700 text-white text-xs pl-10 pr-9 py-2.5 rounded-xl outline-none placeholder:text-neutral-500 transition-all"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white p-0.5 rounded-md cursor-pointer"
            title="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Active Search Indicator */}
      {searchQuery.trim() && (
        <div className="flex items-center justify-between text-xs text-neutral-400 bg-neutral-950 border border-neutral-850 px-3 py-2 rounded-xl font-mono">
          <span>
            Found {filteredPosts.length} {filteredPosts.length === 1 ? 'post' : 'posts'} for "{searchQuery}"
          </span>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="text-white hover:underline font-bold text-[11px] cursor-pointer"
          >
            Clear Search
          </button>
        </div>
      )}

      {/* Sub-Tabs Navigation (All Posts, My Posts, Saved Posts) */}
      <div className="grid grid-cols-3 gap-1 p-1 bg-neutral-950 border border-neutral-850 rounded-xl text-xs font-bold">
        <button
          onClick={() => setActiveTab('all')}
          className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
            activeTab === 'all'
              ? 'bg-white text-black shadow-sm font-display'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
          }`}
        >
          <Grid className="w-3.5 h-3.5" />
          <span>All ({posts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('my')}
          className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
            activeTab === 'my'
              ? 'bg-white text-black shadow-sm font-display'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          <span>My ({myPosts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('saved')}
          className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
            activeTab === 'saved'
              ? 'bg-white text-black shadow-sm font-display'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>Saved ({savedPosts.length})</span>
        </button>
      </div>

      {/* Community Feed */}
      <div className="space-y-4">
        {filteredPosts.length === 0 ? (
          <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-8 text-center space-y-5 shadow-2xl relative overflow-hidden my-2">
            {/* Subtle monochrome background grid pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(#262626_1px,transparent_1px)] [background-size:16px_16px] opacity-30 pointer-events-none" />

            <div className="relative z-10 space-y-4 max-w-md mx-auto">
              {/* Monochrome Icon Badge */}
              <div className="w-14 h-14 rounded-2xl bg-black border border-neutral-800 flex items-center justify-center mx-auto text-white shadow-xl relative">
                {searchQuery.trim() ? (
                  <Search className="w-6 h-6 text-white stroke-[2]" />
                ) : activeTab === 'my' ? (
                  <PenTool className="w-6 h-6 text-white stroke-[2]" />
                ) : activeTab === 'saved' ? (
                  <Bookmark className="w-6 h-6 text-white stroke-[2]" />
                ) : (
                  <MessageSquare className="w-6 h-6 text-white stroke-[2]" />
                )}
              </div>

              {/* Title & Subtitle */}
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold font-display uppercase tracking-widest text-white">
                  {searchQuery.trim()
                    ? 'No Matches Found'
                    : activeTab === 'my'
                    ? 'No Published Posts Yet'
                    : activeTab === 'saved'
                    ? 'No Saved Posts'
                    : 'Community Feed Empty'}
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed font-normal">
                  {searchQuery.trim()
                    ? `No community posts matched "${searchQuery}". Try searching with a different term, sport, or athlete name.`
                    : activeTab === 'my'
                    ? "You haven't authored any posts or PR cards yet. Tap below to share your training gains or vertical jump updates."
                    : activeTab === 'saved'
                    ? "You haven't saved any posts yet. Click the bookmark icon on any post in the community feed to save it for quick reference."
                    : 'There are no posts available in the feed right now. Be the first athlete to publish a training update!'}
                </p>
              </div>

              {/* Monochrome Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                {searchQuery.trim() ? (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="inline-flex items-center gap-2 bg-white text-black text-xs font-bold font-display px-4 py-2.5 rounded-xl hover:bg-neutral-200 transition-all cursor-pointer shadow-md"
                  >
                    <X className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Clear Search Filter</span>
                  </button>
                ) : activeTab === 'my' ? (
                  <>
                    <button
                      onClick={onOpenCreatePost}
                      className="inline-flex items-center gap-2 bg-white text-black text-xs font-bold font-display px-4 py-2.5 rounded-xl hover:bg-neutral-200 transition-all shadow-md cursor-pointer"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                      <span>Create Your First Post</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('all')}
                      className="inline-flex items-center gap-2 bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-850 text-xs font-bold font-display px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                    >
                      <span>Browse All Posts</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : activeTab === 'saved' ? (
                  <button
                    onClick={() => setActiveTab('all')}
                    className="inline-flex items-center gap-2 bg-white text-black text-xs font-bold font-display px-4 py-2.5 rounded-xl hover:bg-neutral-200 transition-all shadow-md cursor-pointer"
                  >
                    <span>Explore Community Feed</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      onClick={onOpenCreatePost}
                      className="inline-flex items-center gap-2 bg-white text-black text-xs font-bold font-display px-4 py-2.5 rounded-xl hover:bg-neutral-200 transition-all shadow-md cursor-pointer"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                      <span>Create First Post</span>
                    </button>
                    <button
                      onClick={() => setIsSupabaseModalOpen(true)}
                      className="inline-flex items-center gap-2 bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-850 text-xs font-bold font-display px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                    >
                      <Database className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Configure Supabase</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          filteredPosts.map((post) => {
            // Check if post author should display avatar
            const showAvatar = post.showPfpInCommunity !== false && post.authorAvatarUrl;
            const isCommentsOpen = !!expandedComments[post.id];
            const commentsList: PostComment[] = post.comments || [];
            const isMyPost =
              post.authorName.toLowerCase() === userProfile.name.toLowerCase() ||
              post.id.startsWith('post-') ||
              post.id.startsWith('post-achieve-');
            const isSaved = savedPostIds.includes(post.id);

            return (
              <div
                key={post.id}
                className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl space-y-3"
              >
                {/* Author info & Actions (Save / Delete) */}
                <div className="flex items-center justify-between">
                  <div
                    onClick={() => handleOpenProfileByIdentifier(post.authorName)}
                    className="flex items-center gap-2.5 cursor-pointer group"
                    title={`View ${post.authorName}'s Public Athlete Profile`}
                  >
                    {showAvatar ? (
                      <img
                        src={post.authorAvatarUrl}
                        alt={post.authorName}
                        className="w-9 h-9 rounded-xl object-cover border border-neutral-800 group-hover:border-neutral-600 transition-colors"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-xl bg-neutral-900 border border-neutral-800 group-hover:border-neutral-600 flex items-center justify-center text-white font-bold text-xs font-display transition-colors">
                        {post.authorName[0]}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white font-display group-hover:text-emerald-400 transition-colors">
                          {post.authorName}
                        </span>
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-neutral-900 border border-neutral-800 text-neutral-400">
                          ATHLETE
                        </span>
                      </div>
                      <span className="text-[10px] text-neutral-400 block mt-0.5">
                        {post.authorSport} • {post.timestamp}
                      </span>
                    </div>
                  </div>

                  {/* Top Right Corner Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        onToggleSavePost(post.id);
                        setToastMsg(isSaved ? 'Post removed from saved' : 'Post saved to bookmarks');
                        setTimeout(() => setToastMsg(null), 2200);
                      }}
                      title={isSaved ? 'Remove from saved' : 'Save post'}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        isSaved
                          ? 'text-white bg-neutral-850 border border-neutral-750'
                          : 'text-neutral-500 hover:text-white hover:bg-neutral-900'
                      }`}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-4 h-4 text-white fill-white" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>

                    {isMyPost && (
                      <button
                        type="button"
                        onClick={() => setDeletingPostId(post.id)}
                        title="Delete post"
                        className="p-1.5 text-neutral-500 hover:text-red-400 hover:bg-neutral-900 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

              {/* Content text with @username mention highlights */}
              <p className="text-xs text-neutral-200 leading-relaxed font-normal whitespace-pre-wrap">
                {renderContentWithMentions(post.content, post.id)}
              </p>

              {/* Tagged Mentions Chips */}
              {post.mentions && post.mentions.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] font-mono text-neutral-400">Tagged:</span>
                  {post.mentions.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => handleInsertMention(post.id, m)}
                      className="inline-flex items-center gap-1 bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-neutral-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg transition-all cursor-pointer"
                    >
                      <AtSign className="w-2.5 h-2.5 text-neutral-400" />
                      <span>{m}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Performance PR Tag */}
              {post.metricTag && (
                <div className="inline-flex items-center gap-1.5 bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1 text-[11px] font-mono text-white">
                  <Tag className="w-3 h-3 text-white" />
                  <span>{post.metricTag}</span>
                </div>
              )}

              {/* Shared Achievement Card Graphic Block */}
              {post.achievementCard && (
                <div className="bg-gradient-to-br from-neutral-950 via-neutral-900 to-black border-2 border-neutral-750 rounded-2xl p-4 space-y-3.5 shadow-2xl relative overflow-hidden text-left my-2">
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold font-display uppercase tracking-wider text-white">
                        {post.achievementCard.metricName}
                      </span>
                    </div>
                    <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-white text-black uppercase">
                      ATHLETE CARD
                    </span>
                  </div>

                  {/* PR Metric Banner */}
                  <div className="bg-black/70 border border-neutral-800 rounded-xl p-3 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-mono text-neutral-400 block uppercase">
                        PERSONAL BEST PR
                      </span>
                      <span className="text-2xl font-black font-mono text-white tracking-tight">
                        {post.achievementCard.prDisplay}
                      </span>
                    </div>

                    {/* Mini Jump Height Trend Bar Chart */}
                    {post.achievementCard.jumpHistoryBars && post.achievementCard.jumpHistoryBars.length > 0 && (
                      <div className="flex items-end gap-1.5 h-10 bg-neutral-900/80 p-2 rounded-lg border border-neutral-800">
                        {post.achievementCard.jumpHistoryBars.map((val, idx) => {
                          const maxVal = Math.max(...post.achievementCard!.jumpHistoryBars!);
                          const heightPct = Math.round((val / maxVal) * 100);
                          return (
                            <div key={idx} className="flex flex-col items-center gap-0.5">
                              <div
                                className={`w-2.5 rounded-t transition-all ${
                                  idx === post.achievementCard!.jumpHistoryBars!.length - 1
                                    ? 'bg-white'
                                    : 'bg-neutral-600'
                                }`}
                                style={{ height: `${Math.max(20, heightPct)}%` }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Monthly Workouts & Time Summary */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-black/60 border border-neutral-800 p-2.5 rounded-xl">
                      <span className="text-[9px] font-mono text-neutral-400 block uppercase">
                        MONTHLY WORKOUTS
                      </span>
                      <span className="text-xs font-bold font-mono text-white mt-0.5 block">
                        {post.achievementCard.monthlyWorkouts} Sessions Completed
                      </span>
                      <span className="text-[10px] font-mono text-neutral-400 mt-0.5 block">
                        ⏱️ {Math.floor(post.achievementCard.totalWorkoutMinutes / 60)}h {post.achievementCard.totalWorkoutMinutes % 60}m Total Time
                      </span>
                    </div>

                    <div className="bg-black/60 border border-neutral-800 p-2.5 rounded-xl">
                      <span className="text-[9px] font-mono text-neutral-400 block uppercase">
                        RECOVERY & NUTRITION
                      </span>
                      <span className="text-[10px] font-bold font-mono text-white mt-0.5 block">
                        🌙 {post.achievementCard.sleepAvg}
                      </span>
                      <span className="text-[10px] font-mono text-neutral-400 mt-0.5 block">
                        🥗 {post.achievementCard.nutritionSummary}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Attached Photo */}
              {post.imageUrl && (
                <div className="rounded-xl overflow-hidden border border-neutral-850 max-h-72 bg-black">
                  <img
                    src={post.imageUrl}
                    alt="Athlete post attachment"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Interaction bar (Likes, Comments Toggle, Views Count, Save, Share) */}
              <div className="pt-2 border-t border-neutral-900 flex items-center justify-between text-xs text-neutral-400">
                <button
                  onClick={() => onToggleLike(post.id)}
                  className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                    post.likedByMe ? 'text-white font-bold' : 'hover:text-neutral-200'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${post.likedByMe ? 'fill-white text-white' : ''}`} />
                  <span>{post.likesCount}</span>
                </button>

                <button
                  onClick={() => toggleCommentsExpand(post.id)}
                  className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{post.commentsCount}</span>
                  {isCommentsOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>

                <div
                  className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
                  title={`${post.viewsCount || 1} views`}
                  onClick={() => onIncrementViews?.(post.id)}
                >
                  <Eye className="w-3.5 h-3.5 text-neutral-400" />
                  <span className="font-mono text-[11px]">{post.viewsCount || 1}</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onToggleSavePost(post.id);
                    setToastMsg(isSaved ? 'Post removed from saved' : 'Post saved to bookmarks');
                    setTimeout(() => setToastMsg(null), 2200);
                  }}
                  className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                    isSaved ? 'text-white font-bold' : 'hover:text-neutral-200'
                  }`}
                >
                  {isSaved ? (
                    <BookmarkCheck className="w-3.5 h-3.5 fill-white text-white" />
                  ) : (
                    <Bookmark className="w-3.5 h-3.5" />
                  )}
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href);
                    setToastMsg(`Copied post link!`);
                    setTimeout(() => setToastMsg(null), 2200);
                  }}
                  className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </button>
              </div>

              {/* Expandable Comments Section */}
              {isCommentsOpen && (
                <div className="mt-3 pt-3 border-t border-neutral-900 space-y-3 animate-fadeIn">
                  <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider block">
                    Comments ({commentsList.length})
                  </span>

                  {/* Quick Reaction Encouragement Chips */}
                  <div className="flex flex-wrap gap-1.5 pb-1">
                    {['🔥 Fire PR!', '💪 Absolute beast!', '🏀 Dunk monster!', '🚀 Flying high!'].map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => onAddComment(post.id, chip)}
                        className="bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-[10px] font-medium text-neutral-300 px-2 py-1 rounded-lg transition-all cursor-pointer"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  {/* List of existing comments */}
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {commentsList.length > 0 ? (
                      commentsList.map((c) => (
                        <div
                          key={c.id}
                          className="bg-neutral-900 border border-neutral-850 rounded-xl p-2.5 space-y-1 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              {c.authorAvatarUrl ? (
                                <img
                                  src={c.authorAvatarUrl}
                                  alt={c.authorName}
                                  className="w-5 h-5 rounded-full object-cover border border-neutral-800"
                                />
                              ) : (
                                <div className="w-5 h-5 rounded-full bg-white text-black font-bold text-[9px] flex items-center justify-center font-display">
                                  {c.authorName[0]}
                                </div>
                              )}
                              <span className="font-bold text-white text-[11px] font-display">
                                {c.authorName}
                              </span>
                            </div>
                            <span className="text-[9px] font-mono text-neutral-500">
                              {c.timestamp}
                            </span>
                          </div>
                          <p className="text-neutral-300 text-[11px] pl-6 leading-snug">
                            {renderContentWithMentions(c.content, post.id)}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-[11px] text-neutral-500 italic py-1">
                        No comments yet. Be the first to comment!
                      </p>
                    )}
                  </div>

                  {/* Quick Tagging Shortcut Bar */}
                  <div className="flex flex-wrap items-center gap-1 pt-1 text-[10px]">
                    <span className="text-neutral-500 font-mono">Tag:</span>
                    <button
                      type="button"
                      onClick={() => handleInsertMention(post.id, post.authorName.replace(/\s+/g, ''))}
                      className="bg-neutral-900 border border-neutral-800 text-neutral-300 px-1.5 py-0.5 rounded hover:bg-neutral-800 transition-colors flex items-center gap-0.5 cursor-pointer"
                    >
                      <AtSign className="w-2.5 h-2.5 text-neutral-400" />
                      <span>{post.authorName.replace(/\s+/g, '')}</span>
                    </button>
                    {['AlexVance', 'CoachDunk', 'MarcusVert', 'JordanFly'].map((authorTag) => (
                      <button
                        key={authorTag}
                        type="button"
                        onClick={() => handleInsertMention(post.id, authorTag)}
                        className="bg-neutral-900 border border-neutral-800 text-neutral-400 px-1.5 py-0.5 rounded hover:text-white hover:bg-neutral-850 transition-colors flex items-center gap-0.5 cursor-pointer"
                      >
                        <AtSign className="w-2.5 h-2.5 text-neutral-500" />
                        <span>{authorTag}</span>
                      </button>
                    ))}
                  </div>

                  {/* Add Comment Input Form */}
                  <form
                    onSubmit={(e) => handleSendComment(e, post.id)}
                    className="flex gap-2 pt-1"
                  >
                    <input
                      type="text"
                      value={commentInputs[post.id] || ''}
                      onChange={(e) =>
                        setCommentInputs({ ...commentInputs, [post.id]: e.target.value })
                      }
                      placeholder="Write a comment... (use @username to mention)"
                      className="flex-1 bg-black border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white"
                    />
                    <button
                      type="submit"
                      disabled={!(commentInputs[post.id] || '').trim()}
                      className="bg-white text-black font-bold text-xs px-3 py-2 rounded-xl hover:bg-neutral-200 disabled:opacity-40 transition-all flex items-center gap-1"
                    >
                      <Send className="w-3 h-3 stroke-[2.5]" />
                      <span>Post</span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          );
        }))}
      </div>

      {/* Custom Delete Confirmation Modal */}
      {deletingPostId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-neutral-950 border border-neutral-800 rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold font-display uppercase tracking-wider text-white">
                  Delete Post?
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Are you sure you want to delete this post?
                </p>
              </div>
            </div>

            <p className="text-xs text-neutral-300 leading-relaxed bg-neutral-900 border border-neutral-850 p-3 rounded-xl">
              This action cannot be undone. The post will be permanently removed from the community feed.
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeletingPostId(null)}
                className="py-2.5 px-3 rounded-xl border border-neutral-800 bg-neutral-900 hover:bg-neutral-850 text-white text-xs font-bold transition-all cursor-pointer text-center"
              >
                Stay / Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const idToDelete = deletingPostId;
                  setDeletingPostId(null);
                  onDeletePost(idToDelete);
                  setToastMsg('Post deleted successfully');
                  setTimeout(() => setToastMsg(null), 2200);
                }}
                className="py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-red-900/30"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Yes, Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Supabase Configuration Modal */}
      <SupabaseModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        onCredentialsSaved={() => {
          setToastMsg('Supabase credentials updated!');
          setTimeout(() => setToastMsg(null), 2500);
        }}
      />

      {/* Find Athletes Search Modal */}
      <FindAthletesModal
        isOpen={isFindAthletesOpen}
        onClose={() => setIsFindAthletesOpen(false)}
        userProfile={userProfile}
        communityPosts={posts}
        onSelectAthleteForProfile={(athlete) => setSelectedAthleteForProfile(athlete)}
      />

      {/* Public Athlete Profile Modal */}
      <PublicProfileModal
        athlete={selectedAthleteForProfile}
        isOpen={!!selectedAthleteForProfile}
        onClose={() => setSelectedAthleteForProfile(null)}
        communityPosts={posts}
        onMentionAthlete={(handle) => {
          setToastMsg(`Tagged @${handle} in comments`);
          setTimeout(() => setToastMsg(null), 2500);
        }}
      />
    </div>
  );
=======
import React, { useState } from 'react';
import { CommunityPost, UserProfile, PostComment, SearchableAthlete } from '../../type';
import {
  Plus,
  Heart,
  MessageSquare,
  Share2,
  Tag,
  Send,
  User,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Award,
  Trash2,
  Bookmark,
  BookmarkCheck,
  Grid,
  UserCheck,
  Search,
  X,
  AlertTriangle,
  Database,
  PenTool,
  ArrowRight,
  Eye,
  AtSign,
  Users,
} from 'lucide-react';
import { SupabaseModal } from '../modals/SupabaseModal';
import { FindAthletesModal } from '../modals/FindAthletesModal';
import { PublicProfileModal } from '../modals/PublicProfileModal';
import { initialAthletes } from '../../data/atheletesData';
import { isSupabaseConfigured, fetchCommunityPostsFromSupabase } from '../../lib/supabase';

interface CommunityViewProps {
  userProfile: UserProfile;
  posts: CommunityPost[];
  savedPostIds: string[];
  onOpenCreatePost: () => void;
  onToggleLike: (postId: string) => void;
  onAddComment: (postId: string, commentText: string) => void;
  onIncrementViews?: (postId: string) => void;
  onDeletePost: (postId: string) => void;
  onToggleSavePost: (postId: string) => void;
  onClearAllPosts?: () => void;
}

export const CommunityView: React.FC<CommunityViewProps> = ({
  userProfile,
  posts,
  savedPostIds = [],
  onOpenCreatePost,
  onToggleLike,
  onAddComment,
  onIncrementViews,
  onDeletePost,
  onToggleSavePost,
  onClearAllPosts,
}) => {
  // Active sub-tab filter: 'all' | 'my' | 'saved'
  const [activeTab, setActiveTab] = useState<'all' | 'my' | 'saved'>('all');
  // Search query filter
  const [searchQuery, setSearchQuery] = useState('');
  // Pending post deletion ID for custom confirmation modal
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  // Find Athletes modal state
  const [isFindAthletesOpen, setIsFindAthletesOpen] = useState(false);
  // Public Athlete Profile Modal state
  const [selectedAthleteForProfile, setSelectedAthleteForProfile] = useState<SearchableAthlete | null>(null);
  // Supabase Modal state
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  // Track open/expanded state of comments section for each post
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  // Track comment input text for each post
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  // Toast notification message
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Open profile by handle or author name
  const handleOpenProfileByIdentifier = (identifier: string) => {
    const clean = identifier.replace(/^@/, '').toLowerCase().trim();
    const found = initialAthletes.find(
      (a) =>
        a.handle.toLowerCase() === clean ||
        a.name.toLowerCase() === clean ||
        a.name.toLowerCase().includes(clean)
    );
    if (found) {
      setSelectedAthleteForProfile(found);
    } else if (clean === userProfile.name.toLowerCase() || clean === userProfile.name.replace(/\s+/g, '').toLowerCase()) {
      setSelectedAthleteForProfile({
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
      });
    } else {
      // Build fallback SearchableAthlete for this author
      setSelectedAthleteForProfile({
        id: 'ath-fallback-' + Date.now(),
        name: identifier.startsWith('@') ? identifier.substring(1) : identifier,
        handle: identifier.replace(/^@/, '').replace(/\s+/g, ''),
        sport: 'Community Athlete',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        verifiedTier: 'Athlete Member',
        verificationDetails: 'Verified JumpForge Community Member',
        verticalPR: '36.5 in',
        broadJumpPR: '120.0 in',
        testsLoggedCount: 18,
        bio: 'Active member sharing vertical jump PRs and training updates in JumpForge.',
        unlockedBadges: [
          { title: 'Community Contributor', icon: '⚡', category: 'Activity', description: 'Active post author.' },
        ],
      });
    }
  };

  const myPosts = posts.filter(
    (p) => p.authorName.toLowerCase() === userProfile.name.toLowerCase()
  );

  const savedPosts = posts.filter((p) => savedPostIds.includes(p.id));

  const displayedPosts =
    activeTab === 'my' ? myPosts : activeTab === 'saved' ? savedPosts : posts;

  const filteredPosts = displayedPosts.filter((post) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    const matchesAuthor = post.authorName.toLowerCase().includes(q);
    const matchesContent = post.content.toLowerCase().includes(q);
    const matchesTag = post.metricTag ? post.metricTag.toLowerCase().includes(q) : false;
    const matchesSport = post.authorSport ? post.authorSport.toLowerCase().includes(q) : false;
    const matchesComments = post.comments?.some(
      (c) => c.content.toLowerCase().includes(q) || c.authorName.toLowerCase().includes(q)
    );
    return matchesAuthor || matchesContent || matchesTag || matchesSport || matchesComments;
  });

  const toggleCommentsExpand = (postId: string) => {
    const isExpanding = !expandedComments[postId];
    setExpandedComments((prev) => ({
      ...prev,
      [postId]: isExpanding,
    }));
    if (isExpanding && onIncrementViews) {
      onIncrementViews(postId);
    }
  };

  const handleInsertMention = (postId: string, handle: string) => {
    const cleanHandle = handle.replace(/^@/, '').trim();
    const currentText = commentInputs[postId] || '';
    const mentionTag = `@${cleanHandle} `;
    const newText = currentText ? `${currentText.trim()} ${mentionTag}` : mentionTag;
    setCommentInputs((prev) => ({
      ...prev,
      [postId]: newText,
    }));
    if (!expandedComments[postId]) {
      setExpandedComments((prev) => ({ ...prev, [postId]: true }));
    }
  };

  const renderContentWithMentions = (text: string, postId?: string) => {
    if (!text) return null;
    const parts = text.split(/(@[a-zA-Z0-9_.-]+)/g);
    return parts.map((part, index) => {
      if (part.startsWith('@')) {
        const handle = part.substring(1);
        return (
          <span
            key={index}
            onClick={(e) => {
              e.stopPropagation();
              handleOpenProfileByIdentifier(handle);
            }}
            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 my-0.5 rounded bg-neutral-900 border border-neutral-750 text-white font-mono font-bold text-[11px] hover:border-neutral-500 hover:bg-neutral-800 transition-all cursor-pointer"
            title={`View @${handle}'s Public Athlete Profile`}
          >
            <AtSign className="w-2.5 h-2.5 text-neutral-400 inline" />
            <span>{handle}</span>
          </span>
        );
      }
      return part;
    });
  };

  const handleSendComment = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    const text = commentInputs[postId] || '';
    if (!text.trim()) return;

    onAddComment(postId, text);
    setCommentInputs((prev) => ({
      ...prev,
      [postId]: '',
    }));

    // Ensure comments section stays open when comment is posted
    setExpandedComments((prev) => ({
      ...prev,
      [postId]: true,
    }));
  };

  return (
    <div className="space-y-4 pb-20 pt-2 px-4 max-w-md mx-auto relative">
      {/* Toast Popup Notification */}
      {toastMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-white text-black text-xs font-bold font-mono px-4 py-2.5 rounded-full shadow-2xl border border-neutral-300 animate-fadeIn flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-black" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Title & Post Creator Button */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-display uppercase tracking-wider text-white">
            Athlete Community
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Share training updates, recovery logs, and PRs
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsFindAthletesOpen(true)}
            className="flex items-center gap-1.5 bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-neutral-300 font-bold text-xs px-2.5 py-2 rounded-xl transition-all shadow-sm cursor-pointer"
            title="Search & Find Athletes"
          >
            <Users className="w-3.5 h-3.5 text-white" />
            <span>Find Athletes</span>
          </button>

          <button
            onClick={onOpenCreatePost}
            className="flex items-center gap-1.5 bg-white text-black font-bold text-xs px-3 py-2 rounded-xl hover:bg-neutral-200 transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>New Post</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by author, sport, or keywords..."
          className="w-full bg-neutral-950 border border-neutral-850 focus:border-neutral-700 text-white text-xs pl-10 pr-9 py-2.5 rounded-xl outline-none placeholder:text-neutral-500 transition-all"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white p-0.5 rounded-md cursor-pointer"
            title="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Active Search Indicator */}
      {searchQuery.trim() && (
        <div className="flex items-center justify-between text-xs text-neutral-400 bg-neutral-950 border border-neutral-850 px-3 py-2 rounded-xl font-mono">
          <span>
            Found {filteredPosts.length} {filteredPosts.length === 1 ? 'post' : 'posts'} for "{searchQuery}"
          </span>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="text-white hover:underline font-bold text-[11px] cursor-pointer"
          >
            Clear Search
          </button>
        </div>
      )}

      {/* Sub-Tabs Navigation (All Posts, My Posts, Saved Posts) */}
      <div className="grid grid-cols-3 gap-1 p-1 bg-neutral-950 border border-neutral-850 rounded-xl text-xs font-bold">
        <button
          onClick={() => setActiveTab('all')}
          className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
            activeTab === 'all'
              ? 'bg-white text-black shadow-sm font-display'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
          }`}
        >
          <Grid className="w-3.5 h-3.5" />
          <span>All ({posts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('my')}
          className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
            activeTab === 'my'
              ? 'bg-white text-black shadow-sm font-display'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          <span>My ({myPosts.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('saved')}
          className={`py-2 px-2 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
            activeTab === 'saved'
              ? 'bg-white text-black shadow-sm font-display'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>Saved ({savedPosts.length})</span>
        </button>
      </div>

      {/* Community Feed */}
      <div className="space-y-4">
        {filteredPosts.length === 0 ? (
          <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-8 text-center space-y-5 shadow-2xl relative overflow-hidden my-2">
            {/* Subtle monochrome background grid pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(#262626_1px,transparent_1px)] [background-size:16px_16px] opacity-30 pointer-events-none" />

            <div className="relative z-10 space-y-4 max-w-md mx-auto">
              {/* Monochrome Icon Badge */}
              <div className="w-14 h-14 rounded-2xl bg-black border border-neutral-800 flex items-center justify-center mx-auto text-white shadow-xl relative">
                {searchQuery.trim() ? (
                  <Search className="w-6 h-6 text-white stroke-[2]" />
                ) : activeTab === 'my' ? (
                  <PenTool className="w-6 h-6 text-white stroke-[2]" />
                ) : activeTab === 'saved' ? (
                  <Bookmark className="w-6 h-6 text-white stroke-[2]" />
                ) : (
                  <MessageSquare className="w-6 h-6 text-white stroke-[2]" />
                )}
              </div>

              {/* Title & Subtitle */}
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold font-display uppercase tracking-widest text-white">
                  {searchQuery.trim()
                    ? 'No Matches Found'
                    : activeTab === 'my'
                    ? 'No Published Posts Yet'
                    : activeTab === 'saved'
                    ? 'No Saved Posts'
                    : 'Community Feed Empty'}
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed font-normal">
                  {searchQuery.trim()
                    ? `No community posts matched "${searchQuery}". Try searching with a different term, sport, or athlete name.`
                    : activeTab === 'my'
                    ? "You haven't authored any posts or PR cards yet. Tap below to share your training gains or vertical jump updates."
                    : activeTab === 'saved'
                    ? "You haven't saved any posts yet. Click the bookmark icon on any post in the community feed to save it for quick reference."
                    : 'There are no posts available in the feed right now. Be the first athlete to publish a training update!'}
                </p>
              </div>

              {/* Monochrome Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                {searchQuery.trim() ? (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="inline-flex items-center gap-2 bg-white text-black text-xs font-bold font-display px-4 py-2.5 rounded-xl hover:bg-neutral-200 transition-all cursor-pointer shadow-md"
                  >
                    <X className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Clear Search Filter</span>
                  </button>
                ) : activeTab === 'my' ? (
                  <>
                    <button
                      onClick={onOpenCreatePost}
                      className="inline-flex items-center gap-2 bg-white text-black text-xs font-bold font-display px-4 py-2.5 rounded-xl hover:bg-neutral-200 transition-all shadow-md cursor-pointer"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                      <span>Create Your First Post</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('all')}
                      className="inline-flex items-center gap-2 bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-850 text-xs font-bold font-display px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                    >
                      <span>Browse All Posts</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : activeTab === 'saved' ? (
                  <button
                    onClick={() => setActiveTab('all')}
                    className="inline-flex items-center gap-2 bg-white text-black text-xs font-bold font-display px-4 py-2.5 rounded-xl hover:bg-neutral-200 transition-all shadow-md cursor-pointer"
                  >
                    <span>Explore Community Feed</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      onClick={onOpenCreatePost}
                      className="inline-flex items-center gap-2 bg-white text-black text-xs font-bold font-display px-4 py-2.5 rounded-xl hover:bg-neutral-200 transition-all shadow-md cursor-pointer"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                      <span>Create First Post</span>
                    </button>
                    <button
                      onClick={() => setIsSupabaseModalOpen(true)}
                      className="inline-flex items-center gap-2 bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-850 text-xs font-bold font-display px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                    >
                      <Database className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Configure Supabase</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          filteredPosts.map((post) => {
            // Check if post author should display avatar
            const showAvatar = post.showPfpInCommunity !== false && post.authorAvatarUrl;
            const isCommentsOpen = !!expandedComments[post.id];
            const commentsList: PostComment[] = post.comments || [];
            const isMyPost =
              post.authorName.toLowerCase() === userProfile.name.toLowerCase() ||
              post.id.startsWith('post-') ||
              post.id.startsWith('post-achieve-');
            const isSaved = savedPostIds.includes(post.id);

            return (
              <div
                key={post.id}
                className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl space-y-3"
              >
                {/* Author info & Actions (Save / Delete) */}
                <div className="flex items-center justify-between">
                  <div
                    onClick={() => handleOpenProfileByIdentifier(post.authorName)}
                    className="flex items-center gap-2.5 cursor-pointer group"
                    title={`View ${post.authorName}'s Public Athlete Profile`}
                  >
                    {showAvatar ? (
                      <img
                        src={post.authorAvatarUrl}
                        alt={post.authorName}
                        className="w-9 h-9 rounded-xl object-cover border border-neutral-800 group-hover:border-neutral-600 transition-colors"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-xl bg-neutral-900 border border-neutral-800 group-hover:border-neutral-600 flex items-center justify-center text-white font-bold text-xs font-display transition-colors">
                        {post.authorName[0]}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white font-display group-hover:text-emerald-400 transition-colors">
                          {post.authorName}
                        </span>
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-neutral-900 border border-neutral-800 text-neutral-400">
                          ATHLETE
                        </span>
                      </div>
                      <span className="text-[10px] text-neutral-400 block mt-0.5">
                        {post.authorSport} • {post.timestamp}
                      </span>
                    </div>
                  </div>

                  {/* Top Right Corner Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        onToggleSavePost(post.id);
                        setToastMsg(isSaved ? 'Post removed from saved' : 'Post saved to bookmarks');
                        setTimeout(() => setToastMsg(null), 2200);
                      }}
                      title={isSaved ? 'Remove from saved' : 'Save post'}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        isSaved
                          ? 'text-white bg-neutral-850 border border-neutral-750'
                          : 'text-neutral-500 hover:text-white hover:bg-neutral-900'
                      }`}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-4 h-4 text-white fill-white" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>

                    {isMyPost && (
                      <button
                        type="button"
                        onClick={() => setDeletingPostId(post.id)}
                        title="Delete post"
                        className="p-1.5 text-neutral-500 hover:text-red-400 hover:bg-neutral-900 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

              {/* Content text with @username mention highlights */}
              <p className="text-xs text-neutral-200 leading-relaxed font-normal whitespace-pre-wrap">
                {renderContentWithMentions(post.content, post.id)}
              </p>

              {/* Tagged Mentions Chips */}
              {post.mentions && post.mentions.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] font-mono text-neutral-400">Tagged:</span>
                  {post.mentions.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => handleInsertMention(post.id, m)}
                      className="inline-flex items-center gap-1 bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-neutral-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg transition-all cursor-pointer"
                    >
                      <AtSign className="w-2.5 h-2.5 text-neutral-400" />
                      <span>{m}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Performance PR Tag */}
              {post.metricTag && (
                <div className="inline-flex items-center gap-1.5 bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1 text-[11px] font-mono text-white">
                  <Tag className="w-3 h-3 text-white" />
                  <span>{post.metricTag}</span>
                </div>
              )}

              {/* Shared Achievement Card Graphic Block */}
              {post.achievementCard && (
                <div className="bg-gradient-to-br from-neutral-950 via-neutral-900 to-black border-2 border-neutral-750 rounded-2xl p-4 space-y-3.5 shadow-2xl relative overflow-hidden text-left my-2">
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold font-display uppercase tracking-wider text-white">
                        {post.achievementCard.metricName}
                      </span>
                    </div>
                    <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-white text-black uppercase">
                      ATHLETE CARD
                    </span>
                  </div>

                  {/* PR Metric Banner */}
                  <div className="bg-black/70 border border-neutral-800 rounded-xl p-3 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-mono text-neutral-400 block uppercase">
                        PERSONAL BEST PR
                      </span>
                      <span className="text-2xl font-black font-mono text-white tracking-tight">
                        {post.achievementCard.prDisplay}
                      </span>
                    </div>

                    {/* Mini Jump Height Trend Bar Chart */}
                    {post.achievementCard.jumpHistoryBars && post.achievementCard.jumpHistoryBars.length > 0 && (
                      <div className="flex items-end gap-1.5 h-10 bg-neutral-900/80 p-2 rounded-lg border border-neutral-800">
                        {post.achievementCard.jumpHistoryBars.map((val, idx) => {
                          const maxVal = Math.max(...post.achievementCard!.jumpHistoryBars!);
                          const heightPct = Math.round((val / maxVal) * 100);
                          return (
                            <div key={idx} className="flex flex-col items-center gap-0.5">
                              <div
                                className={`w-2.5 rounded-t transition-all ${
                                  idx === post.achievementCard!.jumpHistoryBars!.length - 1
                                    ? 'bg-white'
                                    : 'bg-neutral-600'
                                }`}
                                style={{ height: `${Math.max(20, heightPct)}%` }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Monthly Workouts & Time Summary */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-black/60 border border-neutral-800 p-2.5 rounded-xl">
                      <span className="text-[9px] font-mono text-neutral-400 block uppercase">
                        MONTHLY WORKOUTS
                      </span>
                      <span className="text-xs font-bold font-mono text-white mt-0.5 block">
                        {post.achievementCard.monthlyWorkouts} Sessions Completed
                      </span>
                      <span className="text-[10px] font-mono text-neutral-400 mt-0.5 block">
                        ⏱️ {Math.floor(post.achievementCard.totalWorkoutMinutes / 60)}h {post.achievementCard.totalWorkoutMinutes % 60}m Total Time
                      </span>
                    </div>

                    <div className="bg-black/60 border border-neutral-800 p-2.5 rounded-xl">
                      <span className="text-[9px] font-mono text-neutral-400 block uppercase">
                        RECOVERY & NUTRITION
                      </span>
                      <span className="text-[10px] font-bold font-mono text-white mt-0.5 block">
                        🌙 {post.achievementCard.sleepAvg}
                      </span>
                      <span className="text-[10px] font-mono text-neutral-400 mt-0.5 block">
                        🥗 {post.achievementCard.nutritionSummary}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Attached Photo */}
              {post.imageUrl && (
                <div className="rounded-xl overflow-hidden border border-neutral-850 max-h-72 bg-black">
                  <img
                    src={post.imageUrl}
                    alt="Athlete post attachment"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Interaction bar (Likes, Comments Toggle, Views Count, Save, Share) */}
              <div className="pt-2 border-t border-neutral-900 flex items-center justify-between text-xs text-neutral-400">
                <button
                  onClick={() => onToggleLike(post.id)}
                  className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                    post.likedByMe ? 'text-white font-bold' : 'hover:text-neutral-200'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${post.likedByMe ? 'fill-white text-white' : ''}`} />
                  <span>{post.likesCount}</span>
                </button>

                <button
                  onClick={() => toggleCommentsExpand(post.id)}
                  className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{post.commentsCount}</span>
                  {isCommentsOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>

                <div
                  className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
                  title={`${post.viewsCount || 1} views`}
                  onClick={() => onIncrementViews?.(post.id)}
                >
                  <Eye className="w-3.5 h-3.5 text-neutral-400" />
                  <span className="font-mono text-[11px]">{post.viewsCount || 1}</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onToggleSavePost(post.id);
                    setToastMsg(isSaved ? 'Post removed from saved' : 'Post saved to bookmarks');
                    setTimeout(() => setToastMsg(null), 2200);
                  }}
                  className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                    isSaved ? 'text-white font-bold' : 'hover:text-neutral-200'
                  }`}
                >
                  {isSaved ? (
                    <BookmarkCheck className="w-3.5 h-3.5 fill-white text-white" />
                  ) : (
                    <Bookmark className="w-3.5 h-3.5" />
                  )}
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href);
                    setToastMsg(`Copied post link!`);
                    setTimeout(() => setToastMsg(null), 2200);
                  }}
                  className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </button>
              </div>

              {/* Expandable Comments Section */}
              {isCommentsOpen && (
                <div className="mt-3 pt-3 border-t border-neutral-900 space-y-3 animate-fadeIn">
                  <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider block">
                    Comments ({commentsList.length})
                  </span>

                  {/* Quick Reaction Encouragement Chips */}
                  <div className="flex flex-wrap gap-1.5 pb-1">
                    {['🔥 Fire PR!', '💪 Absolute beast!', '🏀 Dunk monster!', '🚀 Flying high!'].map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => onAddComment(post.id, chip)}
                        className="bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-[10px] font-medium text-neutral-300 px-2 py-1 rounded-lg transition-all cursor-pointer"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  {/* List of existing comments */}
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {commentsList.length > 0 ? (
                      commentsList.map((c) => (
                        <div
                          key={c.id}
                          className="bg-neutral-900 border border-neutral-850 rounded-xl p-2.5 space-y-1 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              {c.authorAvatarUrl ? (
                                <img
                                  src={c.authorAvatarUrl}
                                  alt={c.authorName}
                                  className="w-5 h-5 rounded-full object-cover border border-neutral-800"
                                />
                              ) : (
                                <div className="w-5 h-5 rounded-full bg-white text-black font-bold text-[9px] flex items-center justify-center font-display">
                                  {c.authorName[0]}
                                </div>
                              )}
                              <span className="font-bold text-white text-[11px] font-display">
                                {c.authorName}
                              </span>
                            </div>
                            <span className="text-[9px] font-mono text-neutral-500">
                              {c.timestamp}
                            </span>
                          </div>
                          <p className="text-neutral-300 text-[11px] pl-6 leading-snug">
                            {renderContentWithMentions(c.content, post.id)}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-[11px] text-neutral-500 italic py-1">
                        No comments yet. Be the first to comment!
                      </p>
                    )}
                  </div>

                  {/* Quick Tagging Shortcut Bar */}
                  <div className="flex flex-wrap items-center gap-1 pt-1 text-[10px]">
                    <span className="text-neutral-500 font-mono">Tag:</span>
                    <button
                      type="button"
                      onClick={() => handleInsertMention(post.id, post.authorName.replace(/\s+/g, ''))}
                      className="bg-neutral-900 border border-neutral-800 text-neutral-300 px-1.5 py-0.5 rounded hover:bg-neutral-800 transition-colors flex items-center gap-0.5 cursor-pointer"
                    >
                      <AtSign className="w-2.5 h-2.5 text-neutral-400" />
                      <span>{post.authorName.replace(/\s+/g, '')}</span>
                    </button>
                    {['AlexVance', 'CoachDunk', 'MarcusVert', 'JordanFly'].map((authorTag) => (
                      <button
                        key={authorTag}
                        type="button"
                        onClick={() => handleInsertMention(post.id, authorTag)}
                        className="bg-neutral-900 border border-neutral-800 text-neutral-400 px-1.5 py-0.5 rounded hover:text-white hover:bg-neutral-850 transition-colors flex items-center gap-0.5 cursor-pointer"
                      >
                        <AtSign className="w-2.5 h-2.5 text-neutral-500" />
                        <span>{authorTag}</span>
                      </button>
                    ))}
                  </div>

                  {/* Add Comment Input Form */}
                  <form
                    onSubmit={(e) => handleSendComment(e, post.id)}
                    className="flex gap-2 pt-1"
                  >
                    <input
                      type="text"
                      value={commentInputs[post.id] || ''}
                      onChange={(e) =>
                        setCommentInputs({ ...commentInputs, [post.id]: e.target.value })
                      }
                      placeholder="Write a comment... (use @username to mention)"
                      className="flex-1 bg-black border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white"
                    />
                    <button
                      type="submit"
                      disabled={!(commentInputs[post.id] || '').trim()}
                      className="bg-white text-black font-bold text-xs px-3 py-2 rounded-xl hover:bg-neutral-200 disabled:opacity-40 transition-all flex items-center gap-1"
                    >
                      <Send className="w-3 h-3 stroke-[2.5]" />
                      <span>Post</span>
                    </button>
                  </form>
                </div>
              )}
            </div>
          );
        }))}
      </div>

      {/* Custom Delete Confirmation Modal */}
      {deletingPostId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-neutral-950 border border-neutral-800 rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold font-display uppercase tracking-wider text-white">
                  Delete Post?
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Are you sure you want to delete this post?
                </p>
              </div>
            </div>

            <p className="text-xs text-neutral-300 leading-relaxed bg-neutral-900 border border-neutral-850 p-3 rounded-xl">
              This action cannot be undone. The post will be permanently removed from the community feed.
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeletingPostId(null)}
                className="py-2.5 px-3 rounded-xl border border-neutral-800 bg-neutral-900 hover:bg-neutral-850 text-white text-xs font-bold transition-all cursor-pointer text-center"
              >
                Stay / Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const idToDelete = deletingPostId;
                  setDeletingPostId(null);
                  onDeletePost(idToDelete);
                  setToastMsg('Post deleted successfully');
                  setTimeout(() => setToastMsg(null), 2200);
                }}
                className="py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-red-900/30"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Yes, Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Supabase Configuration Modal */}
      <SupabaseModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        onCredentialsSaved={() => {
          setToastMsg('Supabase credentials updated!');
          setTimeout(() => setToastMsg(null), 2500);
        }}
      />

      {/* Find Athletes Search Modal */}
      <FindAthletesModal
        isOpen={isFindAthletesOpen}
        onClose={() => setIsFindAthletesOpen(false)}
        userProfile={userProfile}
        communityPosts={posts}
        onSelectAthleteForProfile={(athlete) => setSelectedAthleteForProfile(athlete)}
      />

      {/* Public Athlete Profile Modal */}
      <PublicProfileModal
        athlete={selectedAthleteForProfile}
        isOpen={!!selectedAthleteForProfile}
        onClose={() => setSelectedAthleteForProfile(null)}
        communityPosts={posts}
        onMentionAthlete={(handle) => {
          setToastMsg(`Tagged @${handle} in comments`);
          setTimeout(() => setToastMsg(null), 2500);
        }}
      />
    </div>
  );
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
};