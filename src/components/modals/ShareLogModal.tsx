<<<<<<< HEAD
import React, { useState, useRef, useEffect } from 'react';
import { X, Image as ImageIcon, Camera, Trash2, Send } from 'lucide-react';

interface ShareLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultText: string;
  metricTag?: string;
  onPublish: (postData: { content: string; metricTag?: string; imageUrl?: string }) => void;
}

export const ShareLogModal: React.FC<ShareLogModalProps> = ({
  isOpen,
  onClose,
  defaultText,
  metricTag = 'Nutrition & Recovery Log',
  onPublish,
}) => {
  const [content, setContent] = useState(defaultText);
  const [imageUrl, setImageUrl] = useState<string>('');

  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setContent(defaultText);
    setImageUrl('');
  }, [defaultText, isOpen]);

  if (!isOpen) return null;

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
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

    onPublish({
      content: content.trim(),
      metricTag,
      imageUrl: imageUrl || undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-neutral-950 border border-neutral-800 w-full max-w-md max-h-[88vh] overflow-y-auto rounded-2xl p-5 shadow-2xl relative text-white space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-900">
          <div>
            <h2 className="text-base font-bold font-display uppercase tracking-wider text-white">
              Share Recovery & Nutrition Log
            </h2>
            <p className="text-[11px] text-neutral-400">Review, edit text, and attach photos before sharing</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Textarea for Editing Text */}
          <div>
            <label className="block text-[11px] font-bold font-mono text-neutral-300 uppercase tracking-wider mb-1.5">
              Edit Text
            </label>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Edit your recovery and nutrition log post..."
              className="w-full bg-black border border-neutral-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-white resize-none font-mono leading-relaxed"
              autoFocus
            />
          </div>

          {/* Photo Attachment Section */}
          <div>
            <label className="block text-[11px] font-bold font-mono text-neutral-300 uppercase tracking-wider mb-2">
              Attach Photo (Optional)
            </label>

            {imageUrl ? (
              <div className="relative rounded-xl overflow-hidden border border-neutral-800 h-40 bg-black">
                <img src={imageUrl} alt="Log attachment" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute top-2 right-2 bg-black/85 hover:bg-black text-white p-2 rounded-lg border border-neutral-700 transition-colors shadow-md flex items-center gap-1 text-[10px] font-mono"
                >
                  <Trash2 className="w-3.5 h-3.5 text-neutral-300" />
                  <span>Remove Photo</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {/* Option 1: Gallery */}
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="py-3 px-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-xl text-neutral-200 hover:text-white transition-all flex flex-col items-center justify-center gap-1.5 text-xs font-bold cursor-pointer group shadow-sm"
                >
                  <div className="w-8 h-8 rounded-lg bg-neutral-800 flex items-center justify-center text-neutral-300 group-hover:text-white group-hover:bg-neutral-750 transition-colors">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px]">Upload Photo from Gallery</span>
                </button>

                {/* Option 2: Camera */}
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="py-3 px-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-xl text-neutral-200 hover:text-white transition-all flex flex-col items-center justify-center gap-1.5 text-xs font-bold cursor-pointer group shadow-sm"
                >
                  <div className="w-8 h-8 rounded-lg bg-neutral-800 flex items-center justify-center text-neutral-300 group-hover:text-white group-hover:bg-neutral-750 transition-colors">
                    <Camera className="w-4 h-4" />
                  </div>
                  <span className="text-[11px]">Upload Photo from Camera</span>
                </button>

                {/* Hidden File Inputs */}
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-neutral-800 bg-neutral-900 text-xs font-semibold text-neutral-300 hover:border-neutral-700 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!content.trim()}
              className="flex-1 py-2.5 rounded-xl bg-white text-black text-xs font-bold font-display hover:bg-neutral-200 disabled:opacity-50 transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Publish to Community</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
=======
import React, { useState, useRef, useEffect } from 'react';
import { X, Image as ImageIcon, Camera, Trash2, Send } from 'lucide-react';

interface ShareLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultText: string;
  metricTag?: string;
  onPublish: (postData: { content: string; metricTag?: string; imageUrl?: string }) => void;
}

export const ShareLogModal: React.FC<ShareLogModalProps> = ({
  isOpen,
  onClose,
  defaultText,
  metricTag = 'Nutrition & Recovery Log',
  onPublish,
}) => {
  const [content, setContent] = useState(defaultText);
  const [imageUrl, setImageUrl] = useState<string>('');

  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setContent(defaultText);
    setImageUrl('');
  }, [defaultText, isOpen]);

  if (!isOpen) return null;

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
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

    onPublish({
      content: content.trim(),
      metricTag,
      imageUrl: imageUrl || undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-neutral-950 border border-neutral-800 w-full max-w-md max-h-[88vh] overflow-y-auto rounded-2xl p-5 shadow-2xl relative text-white space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-900">
          <div>
            <h2 className="text-base font-bold font-display uppercase tracking-wider text-white">
              Share Recovery & Nutrition Log
            </h2>
            <p className="text-[11px] text-neutral-400">Review, edit text, and attach photos before sharing</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Textarea for Editing Text */}
          <div>
            <label className="block text-[11px] font-bold font-mono text-neutral-300 uppercase tracking-wider mb-1.5">
              Edit Text
            </label>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Edit your recovery and nutrition log post..."
              className="w-full bg-black border border-neutral-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-white resize-none font-mono leading-relaxed"
              autoFocus
            />
          </div>

          {/* Photo Attachment Section */}
          <div>
            <label className="block text-[11px] font-bold font-mono text-neutral-300 uppercase tracking-wider mb-2">
              Attach Photo (Optional)
            </label>

            {imageUrl ? (
              <div className="relative rounded-xl overflow-hidden border border-neutral-800 h-40 bg-black">
                <img src={imageUrl} alt="Log attachment" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute top-2 right-2 bg-black/85 hover:bg-black text-white p-2 rounded-lg border border-neutral-700 transition-colors shadow-md flex items-center gap-1 text-[10px] font-mono"
                >
                  <Trash2 className="w-3.5 h-3.5 text-neutral-300" />
                  <span>Remove Photo</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {/* Option 1: Gallery */}
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="py-3 px-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-xl text-neutral-200 hover:text-white transition-all flex flex-col items-center justify-center gap-1.5 text-xs font-bold cursor-pointer group shadow-sm"
                >
                  <div className="w-8 h-8 rounded-lg bg-neutral-800 flex items-center justify-center text-neutral-300 group-hover:text-white group-hover:bg-neutral-750 transition-colors">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px]">Upload Photo from Gallery</span>
                </button>

                {/* Option 2: Camera */}
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="py-3 px-2 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 rounded-xl text-neutral-200 hover:text-white transition-all flex flex-col items-center justify-center gap-1.5 text-xs font-bold cursor-pointer group shadow-sm"
                >
                  <div className="w-8 h-8 rounded-lg bg-neutral-800 flex items-center justify-center text-neutral-300 group-hover:text-white group-hover:bg-neutral-750 transition-colors">
                    <Camera className="w-4 h-4" />
                  </div>
                  <span className="text-[11px]">Upload Photo from Camera</span>
                </button>

                {/* Hidden File Inputs */}
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-neutral-800 bg-neutral-900 text-xs font-semibold text-neutral-300 hover:border-neutral-700 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!content.trim()}
              className="flex-1 py-2.5 rounded-xl bg-white text-black text-xs font-bold font-display hover:bg-neutral-200 disabled:opacity-50 transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Publish to Community</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
};