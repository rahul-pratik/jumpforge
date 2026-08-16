import React from 'react';
import { UserProfile } from '../type';
import { Plus, Database, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  userProfile: UserProfile;
  onOpenRecordJump: () => void;
  onOpenProfile: () => void;
  onOpenSupabaseAuth?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  userProfile,
  onOpenRecordJump,
  onOpenProfile,
  onOpenSupabaseAuth,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-black/90 border-b border-neutral-900 backdrop-blur-md px-4 py-3">
      <div className="max-w-md mx-auto flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={onOpenProfile}>
          <div className="w-8 h-8 rounded-lg bg-white text-black font-black flex items-center justify-center text-xs tracking-tighter shadow-sm font-display">
            JF
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-sm tracking-wider text-white uppercase">JUMPFORGE</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded border border-neutral-800 text-emerald-400 font-mono tracking-widest uppercase flex items-center gap-0.5">
                <ShieldCheck className="w-2.5 h-2.5" />
                SUPABASE
              </span>
            </div>
            <p className="text-[11px] text-neutral-400 font-medium">
              {userProfile.name} • {userProfile.sport}
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {onOpenSupabaseAuth && (
            <button
              onClick={onOpenSupabaseAuth}
              className="flex items-center gap-1.5 bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-neutral-300 font-bold text-xs px-2.5 py-1.5 rounded-lg transition-all cursor-pointer shadow-sm"
              title="Supabase Authentication (Google, Email, Phone)"
            >
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Auth</span>
            </button>
          )}

          <button
            onClick={onOpenRecordJump}
            className="flex items-center gap-1.5 bg-white text-black hover:bg-neutral-200 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Record Jump</span>
          </button>
        </div>
      </div>
    </header>
  );
};
