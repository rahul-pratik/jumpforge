<<<<<<< HEAD
import React, { useState } from 'react';
import { SearchableAthlete, CommunityPost } from '../../type';
import {
  X,
  Award,
  CheckCircle2,
  MapPin,
  TrendingUp,
  Rss,
  AtSign,
  UserPlus,
  UserCheck,
  MessageSquare,
  Sparkles,
  Zap,
  Activity,
  Heart,
  Eye,
} from 'lucide-react';

interface PublicProfileModalProps {
  athlete: SearchableAthlete | null;
  isOpen: boolean;
  onClose: () => void;
  communityPosts?: CommunityPost[];
  onMentionAthlete?: (handle: string) => void;
}

export const PublicProfileModal: React.FC<PublicProfileModalProps> = ({
  athlete,
  isOpen,
  onClose,
  communityPosts = [],
  onMentionAthlete,
}) => {
  const [isFollowing, setIsFollowing] = useState(false);
  const [copiedHandle, setCopiedHandle] = useState(false);

  if (!isOpen || !athlete) return null;

  // Filter posts by this athlete
  const athletePosts = communityPosts.filter(
    (p) =>
      p.authorName.toLowerCase() === athlete.name.toLowerCase() ||
      (athlete.handle && p.content.toLowerCase().includes(`@${athlete.handle.toLowerCase()}`))
  );

  const handleCopyHandle = () => {
    navigator.clipboard.writeText(`@${athlete.handle}`);
    setCopiedHandle(true);
    setTimeout(() => setCopiedHandle(false), 2000);
  };

  const handleMentionClick = () => {
    if (onMentionAthlete) {
      onMentionAthlete(athlete.handle);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl relative text-white space-y-5 p-5">
        {/* Subtle background grid */}
        <div className="absolute inset-0 bg-[radial-gradient(#262626_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none rounded-2xl" />

        {/* Modal Header Bar */}
        <div className="flex items-center justify-between border-b border-neutral-850 pb-3 relative z-10">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase tracking-widest text-neutral-400 font-bold">
              Public Athlete Card
            </span>
          </div>

          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1.5 rounded-xl hover:bg-neutral-900 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Hero Athlete Profile Banner Card */}
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4 space-y-4 relative z-10 shadow-lg">
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <img
                src={
                  athlete.avatarUrl ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                }
                alt={athlete.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-white/20 shadow-md"
              />
              {athlete.verifiedTier !== 'Athlete Member' && (
                <div
                  className="absolute -bottom-1 -right-1 bg-black text-emerald-400 p-1 rounded-full border border-emerald-500/40 shadow-md"
                  title={athlete.verificationDetails}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 fill-emerald-500/20" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold font-display uppercase tracking-wide text-white truncate">
                  {athlete.name}
                </h2>
                <span
                  onClick={handleCopyHandle}
                  className="text-[11px] font-mono text-neutral-400 bg-neutral-950 border border-neutral-800 hover:border-neutral-600 px-2 py-0.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1 flex-shrink-0"
                  title="Click to copy handle"
                >
                  <AtSign className="w-2.5 h-2.5 text-neutral-400" />
                  <span>{athlete.handle}</span>
                  {copiedHandle && <span className="text-[9px] text-emerald-400 font-bold">Copied!</span>}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-300">
                <span className="font-semibold text-white">{athlete.sport}</span>
                {athlete.location && (
                  <span className="flex items-center gap-1 text-neutral-400 text-[11px]">
                    <MapPin className="w-3 h-3" />
                    <span>{athlete.location}</span>
                  </span>
                )}
              </div>

              {/* Verified Tag / Status */}
              <div className="pt-0.5">
                <span className="inline-flex items-center gap-1 bg-neutral-950 border border-neutral-800 text-[10px] font-mono font-bold px-2 py-0.5 rounded-md text-neutral-300">
                  <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                  <span>{athlete.verifiedTier}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Bio text */}
          {athlete.bio && (
            <p className="text-xs text-neutral-300 leading-relaxed border-t border-neutral-800/80 pt-3">
              "{athlete.bio}"
            </p>
          )}

          {/* Verification detail line */}
          {athlete.verificationDetails && (
            <div className="text-[11px] font-mono text-neutral-400 bg-black/50 border border-neutral-850 p-2 rounded-xl flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span>{athlete.verificationDetails}</span>
            </div>
          )}

          {/* Action Buttons: Follow + Tag/Mention */}
          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setIsFollowing(!isFollowing)}
              className={`flex-1 flex items-center justify-center gap-2 text-xs font-bold font-display px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                isFollowing
                  ? 'bg-neutral-800 text-white border border-neutral-700 hover:bg-neutral-750'
                  : 'bg-white text-black hover:bg-neutral-200 shadow-md'
              }`}
            >
              {isFollowing ? (
                <>
                  <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Following Athlete</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Follow Athlete</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleMentionClick}
              className="flex items-center gap-1.5 bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-white text-xs font-bold font-display px-3 py-2.5 rounded-xl transition-all cursor-pointer"
              title={`Tag @${athlete.handle} in comments`}
            >
              <AtSign className="w-3.5 h-3.5 text-neutral-400" />
              <span>Mention Tag</span>
            </button>
          </div>
        </div>

        {/* Tested Athletic Benchmarks */}
        <div className="space-y-2 relative z-10">
          <h3 className="text-xs font-bold font-display uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-white" />
            <span>Athletic PR Benchmarks</span>
          </h3>

          <div className="grid grid-cols-3 gap-2">
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 text-center space-y-1">
              <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-tight block">
                Standing Vert
              </span>
              <p className="text-sm font-bold font-display text-white">{athlete.verticalPR}</p>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 text-center space-y-1">
              <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-tight block">
                Broad Jump
              </span>
              <p className="text-sm font-bold font-display text-white">{athlete.broadJumpPR}</p>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 text-center space-y-1">
              <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-tight block">
                Tests Logged
              </span>
              <p className="text-sm font-bold font-display text-white">{athlete.testsLoggedCount}</p>
            </div>
          </div>
        </div>

        {/* Unlocked Badges */}
        {athlete.unlockedBadges && athlete.unlockedBadges.length > 0 && (
          <div className="space-y-2 relative z-10">
            <h3 className="text-xs font-bold font-display uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-white" />
              <span>Unlocked Milestones ({athlete.unlockedBadges.length})</span>
            </h3>

            <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
              {athlete.unlockedBadges.map((badge, idx) => (
                <div
                  key={idx}
                  className="bg-neutral-900/60 border border-neutral-850 p-2.5 rounded-xl flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-black border border-neutral-800 flex items-center justify-center text-sm flex-shrink-0">
                    {badge.icon}
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-display text-white truncate">
                        {badge.title}
                      </span>
                      <span className="text-[9px] font-mono text-neutral-400 uppercase bg-neutral-950 px-1.5 py-0.5 rounded border border-neutral-800">
                        {badge.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-400 line-clamp-1">{badge.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Community Feed Posts by this Athlete */}
        {athletePosts.length > 0 && (
          <div className="space-y-2 relative z-10 border-t border-neutral-850 pt-3">
            <h3 className="text-xs font-bold font-display uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
              <Rss className="w-3.5 h-3.5 text-white" />
              <span>Community Feed Activity ({athletePosts.length})</span>
            </h3>

            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {athletePosts.map((post) => (
                <div
                  key={post.id}
                  className="bg-neutral-900 border border-neutral-800 p-3 rounded-xl space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[10px] text-neutral-400 font-mono">
                    <span>{post.timestamp}</span>
                    {post.metricTag && (
                      <span className="bg-black text-white px-2 py-0.5 rounded border border-neutral-800">
                        {post.metricTag}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-200 line-clamp-2 leading-relaxed font-normal">
                    {post.content}
                  </p>
                  <div className="flex items-center gap-3 text-[10px] text-neutral-400 font-mono pt-1">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3 h-3 text-neutral-500 fill-neutral-500/20" />
                      {post.likesCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3 h-3 text-neutral-500" />
                      {post.commentsCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3 text-neutral-500" />
                      {post.viewsCount || 1}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
=======
import React, { useState } from 'react';
import { SearchableAthlete, CommunityPost } from '../../type';
import {
  X,
  Award,
  CheckCircle2,
  MapPin,
  TrendingUp,
  Rss,
  AtSign,
  UserPlus,
  UserCheck,
  MessageSquare,
  Sparkles,
  Zap,
  Activity,
  Heart,
  Eye,
} from 'lucide-react';

interface PublicProfileModalProps {
  athlete: SearchableAthlete | null;
  isOpen: boolean;
  onClose: () => void;
  communityPosts?: CommunityPost[];
  onMentionAthlete?: (handle: string) => void;
}

export const PublicProfileModal: React.FC<PublicProfileModalProps> = ({
  athlete,
  isOpen,
  onClose,
  communityPosts = [],
  onMentionAthlete,
}) => {
  const [isFollowing, setIsFollowing] = useState(false);
  const [copiedHandle, setCopiedHandle] = useState(false);

  if (!isOpen || !athlete) return null;

  // Filter posts by this athlete
  const athletePosts = communityPosts.filter(
    (p) =>
      p.authorName.toLowerCase() === athlete.name.toLowerCase() ||
      (athlete.handle && p.content.toLowerCase().includes(`@${athlete.handle.toLowerCase()}`))
  );

  const handleCopyHandle = () => {
    navigator.clipboard.writeText(`@${athlete.handle}`);
    setCopiedHandle(true);
    setTimeout(() => setCopiedHandle(false), 2000);
  };

  const handleMentionClick = () => {
    if (onMentionAthlete) {
      onMentionAthlete(athlete.handle);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl relative text-white space-y-5 p-5">
        {/* Subtle background grid */}
        <div className="absolute inset-0 bg-[radial-gradient(#262626_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none rounded-2xl" />

        {/* Modal Header Bar */}
        <div className="flex items-center justify-between border-b border-neutral-850 pb-3 relative z-10">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase tracking-widest text-neutral-400 font-bold">
              Public Athlete Card
            </span>
          </div>

          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1.5 rounded-xl hover:bg-neutral-900 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Hero Athlete Profile Banner Card */}
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4 space-y-4 relative z-10 shadow-lg">
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <img
                src={
                  athlete.avatarUrl ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                }
                alt={athlete.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-white/20 shadow-md"
              />
              {athlete.verifiedTier !== 'Athlete Member' && (
                <div
                  className="absolute -bottom-1 -right-1 bg-black text-emerald-400 p-1 rounded-full border border-emerald-500/40 shadow-md"
                  title={athlete.verificationDetails}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 fill-emerald-500/20" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold font-display uppercase tracking-wide text-white truncate">
                  {athlete.name}
                </h2>
                <span
                  onClick={handleCopyHandle}
                  className="text-[11px] font-mono text-neutral-400 bg-neutral-950 border border-neutral-800 hover:border-neutral-600 px-2 py-0.5 rounded-lg cursor-pointer transition-colors flex items-center gap-1 flex-shrink-0"
                  title="Click to copy handle"
                >
                  <AtSign className="w-2.5 h-2.5 text-neutral-400" />
                  <span>{athlete.handle}</span>
                  {copiedHandle && <span className="text-[9px] text-emerald-400 font-bold">Copied!</span>}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-300">
                <span className="font-semibold text-white">{athlete.sport}</span>
                {athlete.location && (
                  <span className="flex items-center gap-1 text-neutral-400 text-[11px]">
                    <MapPin className="w-3 h-3" />
                    <span>{athlete.location}</span>
                  </span>
                )}
              </div>

              {/* Verified Tag / Status */}
              <div className="pt-0.5">
                <span className="inline-flex items-center gap-1 bg-neutral-950 border border-neutral-800 text-[10px] font-mono font-bold px-2 py-0.5 rounded-md text-neutral-300">
                  <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                  <span>{athlete.verifiedTier}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Bio text */}
          {athlete.bio && (
            <p className="text-xs text-neutral-300 leading-relaxed border-t border-neutral-800/80 pt-3">
              "{athlete.bio}"
            </p>
          )}

          {/* Verification detail line */}
          {athlete.verificationDetails && (
            <div className="text-[11px] font-mono text-neutral-400 bg-black/50 border border-neutral-850 p-2 rounded-xl flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span>{athlete.verificationDetails}</span>
            </div>
          )}

          {/* Action Buttons: Follow + Tag/Mention */}
          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setIsFollowing(!isFollowing)}
              className={`flex-1 flex items-center justify-center gap-2 text-xs font-bold font-display px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                isFollowing
                  ? 'bg-neutral-800 text-white border border-neutral-700 hover:bg-neutral-750'
                  : 'bg-white text-black hover:bg-neutral-200 shadow-md'
              }`}
            >
              {isFollowing ? (
                <>
                  <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Following Athlete</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Follow Athlete</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleMentionClick}
              className="flex items-center gap-1.5 bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-white text-xs font-bold font-display px-3 py-2.5 rounded-xl transition-all cursor-pointer"
              title={`Tag @${athlete.handle} in comments`}
            >
              <AtSign className="w-3.5 h-3.5 text-neutral-400" />
              <span>Mention Tag</span>
            </button>
          </div>
        </div>

        {/* Tested Athletic Benchmarks */}
        <div className="space-y-2 relative z-10">
          <h3 className="text-xs font-bold font-display uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-white" />
            <span>Athletic PR Benchmarks</span>
          </h3>

          <div className="grid grid-cols-3 gap-2">
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 text-center space-y-1">
              <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-tight block">
                Standing Vert
              </span>
              <p className="text-sm font-bold font-display text-white">{athlete.verticalPR}</p>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 text-center space-y-1">
              <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-tight block">
                Broad Jump
              </span>
              <p className="text-sm font-bold font-display text-white">{athlete.broadJumpPR}</p>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 text-center space-y-1">
              <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-tight block">
                Tests Logged
              </span>
              <p className="text-sm font-bold font-display text-white">{athlete.testsLoggedCount}</p>
            </div>
          </div>
        </div>

        {/* Unlocked Badges */}
        {athlete.unlockedBadges && athlete.unlockedBadges.length > 0 && (
          <div className="space-y-2 relative z-10">
            <h3 className="text-xs font-bold font-display uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-white" />
              <span>Unlocked Milestones ({athlete.unlockedBadges.length})</span>
            </h3>

            <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
              {athlete.unlockedBadges.map((badge, idx) => (
                <div
                  key={idx}
                  className="bg-neutral-900/60 border border-neutral-850 p-2.5 rounded-xl flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-black border border-neutral-800 flex items-center justify-center text-sm flex-shrink-0">
                    {badge.icon}
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-display text-white truncate">
                        {badge.title}
                      </span>
                      <span className="text-[9px] font-mono text-neutral-400 uppercase bg-neutral-950 px-1.5 py-0.5 rounded border border-neutral-800">
                        {badge.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-400 line-clamp-1">{badge.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Community Feed Posts by this Athlete */}
        {athletePosts.length > 0 && (
          <div className="space-y-2 relative z-10 border-t border-neutral-850 pt-3">
            <h3 className="text-xs font-bold font-display uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
              <Rss className="w-3.5 h-3.5 text-white" />
              <span>Community Feed Activity ({athletePosts.length})</span>
            </h3>

            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {athletePosts.map((post) => (
                <div
                  key={post.id}
                  className="bg-neutral-900 border border-neutral-800 p-3 rounded-xl space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[10px] text-neutral-400 font-mono">
                    <span>{post.timestamp}</span>
                    {post.metricTag && (
                      <span className="bg-black text-white px-2 py-0.5 rounded border border-neutral-800">
                        {post.metricTag}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-200 line-clamp-2 leading-relaxed font-normal">
                    {post.content}
                  </p>
                  <div className="flex items-center gap-3 text-[10px] text-neutral-400 font-mono pt-1">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3 h-3 text-neutral-500 fill-neutral-500/20" />
                      {post.likesCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3 h-3 text-neutral-500" />
                      {post.commentsCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3 text-neutral-500" />
                      {post.viewsCount || 1}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
};