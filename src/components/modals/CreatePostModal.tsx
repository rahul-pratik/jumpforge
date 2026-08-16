<<<<<<< HEAD
import React, { useState, useRef } from 'react';
import { CommunityPost, UserProfile, JumpRecord } from '../../type';
import { METRIC_LABELS } from '../../data/initialData';
import { extractMentions } from '../../utils/mentions';
import { X, Image as ImageIcon, Send, Tag, Camera, Trash2, Eye, EyeOff } from 'lucide-react';
import posthog from '../../lib/posthog';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  jumpRecords: JumpRecord[];
  onSavePost: (post: CommunityPost) => void;
}

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  jumpRecords,
  onSavePost,
}) => {
  const [content, setContent] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const photoInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Find recent best jump records to tag (deduplicated)
  const recentPRs = Array.from(
    new Set(
      jumpRecords
        .filter((r) => r.isPersonalBest)
        .map((r) => `${METRIC_LABELS[r.metricType]?.short || r.metricType}: ${r.value}"`)
    )
  );

  const handlePhotoFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    const detectedMentions = extractMentions(content);

    const newPost: CommunityPost = {
      id: 'post-' + Date.now(),
      authorName: userProfile.name,
      authorSport: `${userProfile.sport} • ${userProfile.experienceLevel}`,
      authorAvatarUrl: userProfile.avatarUrl,
      showPfpInCommunity: userProfile.showPfpInCommunity,
      timestamp: 'Just now',
      content: content.trim(),
      metricTag: selectedTag || undefined,
      imageUrl: imageUrl || undefined,
      likesCount: 1,
      likedByMe: true,
      commentsCount: 0,
      viewsCount: 1,
      mentions: detectedMentions.length > 0 ? detectedMentions : undefined,
    };

    posthog.capture('community_post_created', {
      has_metric_tag: Boolean(selectedTag),
      has_image: Boolean(imageUrl),
      content_length: content.trim().length,
      mention_count: detectedMentions.length,
    });
    onSavePost(newPost);
    setContent('');
    setSelectedTag('');
    setImageUrl('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-neutral-950 border border-neutral-800 w-full max-w-md max-h-[85vh] overflow-y-auto rounded-2xl p-5 shadow-2xl relative text-white">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-900">
          <div>
            <h2 className="text-base font-bold font-display uppercase tracking-wider">Community Post</h2>
            <p className="text-[11px] text-neutral-400">Share views, ideas & results with athletes</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share your views, training ideas, or test results..."
              className="w-full bg-black border border-neutral-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-white resize-none"
              autoFocus
            />
          </div>

          {/* Metric Tagging */}
          {recentPRs.length > 0 && (
            <div>
              <label className="block text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Tag className="w-3 h-3" />
                <span>Tag Performance PR</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {recentPRs.map((pr, idx) => (
                  <button
                    key={`${pr}-${idx}`}
                    type="button"
                    onClick={() => setSelectedTag(selectedTag === pr ? '' : pr)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all ${
                      selectedTag === pr
                        ? 'bg-white text-black font-semibold'
                        : 'bg-neutral-900 text-neutral-400 border border-neutral-800 hover:border-neutral-700'
                    }`}
                  >
                    {pr}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Gallery / Camera Photo Attachment */}
          <div>
            <label className="block text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Camera className="w-3 h-3" />
              <span>Attach Photo (Gallery or Camera)</span>
            </label>

            {imageUrl ? (
              <div className="relative rounded-xl overflow-hidden border border-neutral-800 h-36 bg-black">
                <img src={imageUrl} alt="Attached" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute top-2 right-2 bg-black/80 hover:bg-black text-white p-1.5 rounded-lg border border-neutral-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div>
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="w-full py-3 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 border-dashed rounded-xl text-neutral-300 hover:text-white transition-colors flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>Choose Photo from Gallery or Camera</span>
                </button>

                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoFileSelect}
                  className="hidden"
                />
                <p className="text-[10px] text-neutral-500 font-mono mt-1">
                  Camera access can be managed in your phone or browser settings.
                </p>
              </div>
            )}
          </div>

          {/* Privacy Note */}
          <div className="text-[10px] text-neutral-400 font-mono flex items-center gap-1.5 bg-neutral-900/60 p-2 rounded-lg border border-neutral-850">
            {userProfile.showPfpInCommunity ? (
              <Eye className="w-3 h-3 text-white" />
            ) : (
              <EyeOff className="w-3 h-3 text-neutral-500" />
            )}
            <span>
              {userProfile.showPfpInCommunity
                ? 'Your profile photo will be shown on this post.'
                : 'PFP hidden in Community settings (showing initial avatar).'}
            </span>
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-neutral-800 bg-neutral-900 text-xs font-semibold text-neutral-300 hover:border-neutral-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!content.trim()}
              className="flex-1 py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 disabled:opacity-50 transition-all shadow-sm flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Publish Post</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
=======
import React, { useState, useRef } from 'react';
import { CommunityPost, UserProfile, JumpRecord } from '../../type';
import { METRIC_LABELS } from '../../data/initialData';
import { extractMentions } from '../../utils/mentions';
import { X, Image as ImageIcon, Send, Tag, Camera, Trash2, Eye, EyeOff } from 'lucide-react';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  jumpRecords: JumpRecord[];
  onSavePost: (post: CommunityPost) => void;
}

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  jumpRecords,
  onSavePost,
}) => {
  const [content, setContent] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const photoInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Find recent best jump records to tag (deduplicated)
  const recentPRs = Array.from(
    new Set(
      jumpRecords
        .filter((r) => r.isPersonalBest)
        .map((r) => `${METRIC_LABELS[r.metricType]?.short || r.metricType}: ${r.value}"`)
    )
  );

  const handlePhotoFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    const detectedMentions = extractMentions(content);

    const newPost: CommunityPost = {
      id: 'post-' + Date.now(),
      authorName: userProfile.name,
      authorSport: `${userProfile.sport} • ${userProfile.experienceLevel}`,
      authorAvatarUrl: userProfile.avatarUrl,
      showPfpInCommunity: userProfile.showPfpInCommunity,
      timestamp: 'Just now',
      content: content.trim(),
      metricTag: selectedTag || undefined,
      imageUrl: imageUrl || undefined,
      likesCount: 1,
      likedByMe: true,
      commentsCount: 0,
      viewsCount: 1,
      mentions: detectedMentions.length > 0 ? detectedMentions : undefined,
    };

    onSavePost(newPost);
    setContent('');
    setSelectedTag('');
    setImageUrl('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-neutral-950 border border-neutral-800 w-full max-w-md max-h-[85vh] overflow-y-auto rounded-2xl p-5 shadow-2xl relative text-white">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-900">
          <div>
            <h2 className="text-base font-bold font-display uppercase tracking-wider">Community Post</h2>
            <p className="text-[11px] text-neutral-400">Share views, ideas & results with athletes</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share your views, training ideas, or test results..."
              className="w-full bg-black border border-neutral-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-white resize-none"
              autoFocus
            />
          </div>

          {/* Metric Tagging */}
          {recentPRs.length > 0 && (
            <div>
              <label className="block text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Tag className="w-3 h-3" />
                <span>Tag Performance PR</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {recentPRs.map((pr, idx) => (
                  <button
                    key={`${pr}-${idx}`}
                    type="button"
                    onClick={() => setSelectedTag(selectedTag === pr ? '' : pr)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all ${
                      selectedTag === pr
                        ? 'bg-white text-black font-semibold'
                        : 'bg-neutral-900 text-neutral-400 border border-neutral-800 hover:border-neutral-700'
                    }`}
                  >
                    {pr}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Gallery / Camera Photo Attachment */}
          <div>
            <label className="block text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Camera className="w-3 h-3" />
              <span>Attach Photo (Gallery or Camera)</span>
            </label>

            {imageUrl ? (
              <div className="relative rounded-xl overflow-hidden border border-neutral-800 h-36 bg-black">
                <img src={imageUrl} alt="Attached" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute top-2 right-2 bg-black/80 hover:bg-black text-white p-1.5 rounded-lg border border-neutral-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div>
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="w-full py-3 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 border-dashed rounded-xl text-neutral-300 hover:text-white transition-colors flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>Choose Photo from Gallery or Camera</span>
                </button>

                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoFileSelect}
                  className="hidden"
                />
                <p className="text-[10px] text-neutral-500 font-mono mt-1">
                  Camera access can be managed in your phone or browser settings.
                </p>
              </div>
            )}
          </div>

          {/* Privacy Note */}
          <div className="text-[10px] text-neutral-400 font-mono flex items-center gap-1.5 bg-neutral-900/60 p-2 rounded-lg border border-neutral-850">
            {userProfile.showPfpInCommunity ? (
              <Eye className="w-3 h-3 text-white" />
            ) : (
              <EyeOff className="w-3 h-3 text-neutral-500" />
            )}
            <span>
              {userProfile.showPfpInCommunity
                ? 'Your profile photo will be shown on this post.'
                : 'PFP hidden in Community settings (showing initial avatar).'}
            </span>
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-neutral-800 bg-neutral-900 text-xs font-semibold text-neutral-300 hover:border-neutral-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!content.trim()}
              className="flex-1 py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 disabled:opacity-50 transition-all shadow-sm flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Publish Post</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
};