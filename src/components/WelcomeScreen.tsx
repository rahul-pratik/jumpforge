import React from 'react';
import {
  ArrowRight,
  TrendingUp,
  Flame,
  Users,
  Dumbbell,
  ShieldCheck,
  CheckCircle2,
  Award,
  Sparkles,
  Zap,
} from 'lucide-react';

interface WelcomeScreenProps {
  onContinue: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onContinue }) => {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-between p-4 sm:p-6 relative overflow-hidden font-sans">
      {/* Background Subtle Gradient Glow */}
      <div className="absolute top-1/6 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[360px] bg-white/[0.04] rounded-full blur-3xl pointer-events-none" />

      {/* Top Navigation / Brand Bar */}
      <header className="max-w-md w-full mx-auto flex items-center justify-between pt-2 pb-4 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-white text-black font-black flex items-center justify-center text-xs tracking-tighter font-display shadow-xl">
            JF
          </div>
          <div>
            <h1 className="font-display font-black text-base tracking-wider uppercase text-white">
              JUMPFORGE
            </h1>
            <p className="text-[10px] text-neutral-400 font-mono tracking-widest uppercase">
              Athletic Performance Suite
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-neutral-900 border border-neutral-800 px-2.5 py-1 rounded-full text-[11px] font-mono text-emerald-400">
          <CheckCircle2 className="w-3 h-3" />
          <span>v2.4 Active</span>
        </div>
      </header>

      {/* Main Hero & App Showcase */}
      <main className="max-w-md w-full mx-auto my-auto space-y-6 relative z-10 py-4">
        {/* Welcome Badge & Title */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-[11px] font-mono text-neutral-300 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-white" />
            <span>Vertical Jump & Athletic Platform</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-black font-display tracking-tight text-white uppercase leading-none">
            Welcome to <br />
            <span className="text-white bg-gradient-to-r from-white via-neutral-200 to-neutral-400 bg-clip-text text-transparent">
              JumpForge
            </span>
          </h2>

          <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed max-w-sm mx-auto">
            The all-in-one athletic platform to test vertical jump baselines, track explosive personal records, log workouts, and train with a global community of athletes.
          </p>
        </div>

        {/* Feature Highlights Bento */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-neutral-950/80 border border-neutral-850 p-3.5 rounded-2xl space-y-1.5 backdrop-blur-sm shadow-md">
            <div className="w-8 h-8 rounded-xl bg-neutral-900 flex items-center justify-center text-white border border-neutral-800">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <h3 className="text-xs font-bold text-white font-display">Precision Jump PRs</h3>
            <p className="text-[10px] text-neutral-400 leading-normal">
              Track standing, running, and broad jump milestones with automatic percentile rankings.
            </p>
          </div>

          <div className="bg-neutral-950/80 border border-neutral-850 p-3.5 rounded-2xl space-y-1.5 backdrop-blur-sm shadow-md">
            <div className="w-8 h-8 rounded-xl bg-neutral-900 flex items-center justify-center text-white border border-neutral-800">
              <Dumbbell className="w-4 h-4 text-blue-400" />
            </div>
            <h3 className="text-xs font-bold text-white font-display">Plyometric Training</h3>
            <p className="text-[10px] text-neutral-400 leading-normal">
              Weekly routines, drop jump progressions, power sessions, and exercise catalogs.
            </p>
          </div>

          <div className="bg-neutral-950/80 border border-neutral-850 p-3.5 rounded-2xl space-y-1.5 backdrop-blur-sm shadow-md">
            <div className="w-8 h-8 rounded-xl bg-neutral-900 flex items-center justify-center text-white border border-neutral-800">
              <Flame className="w-4 h-4 text-amber-400" />
            </div>
            <h3 className="text-xs font-bold text-white font-display">Habits & Recovery</h3>
            <p className="text-[10px] text-neutral-400 leading-normal">
              Daily sleep, hydration, mobility streaks, and calculated athletic readiness.
            </p>
          </div>

          <div className="bg-neutral-950/80 border border-neutral-850 p-3.5 rounded-2xl space-y-1.5 backdrop-blur-sm shadow-md">
            <div className="w-8 h-8 rounded-xl bg-neutral-900 flex items-center justify-center text-white border border-neutral-800">
              <Users className="w-4 h-4 text-purple-400" />
            </div>
            <h3 className="text-xs font-bold text-white font-display">Athlete Feed</h3>
            <p className="text-[10px] text-neutral-400 leading-normal">
              Share real-time PR badges, tag athletes, discuss jump biomechanics, and connect.
            </p>
          </div>
        </div>

        {/* Primary Call to Action Button */}
        <div className="space-y-2 pt-2">
          <button
            type="button"
            onClick={onContinue}
            className="w-full bg-white hover:bg-neutral-200 text-black font-extrabold text-sm font-display py-4 px-6 rounded-2xl transition-all cursor-pointer shadow-2xl flex items-center justify-center gap-2.5 active:scale-[0.98] group"
          >
            <span>Continue to Sign In</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5] group-hover:translate-x-1 transition-transform" />
          </button>

          <p className="text-center text-[10px] text-neutral-500 font-mono">
            Free athletic access included • Sign in with Google or Email
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-md w-full mx-auto text-center py-2 text-[10px] text-neutral-500 font-mono relative z-10 flex items-center justify-between border-t border-neutral-900/60 pt-3">
        <span className="flex items-center gap-1">
          <Zap className="w-3 h-3 text-neutral-400" />
          <span>JumpForge Athlete Hub</span>
        </span>
        <span className="flex items-center gap-1 text-neutral-400">
          <ShieldCheck className="w-3 h-3 text-emerald-400" />
          <span>Secure Platform</span>
        </span>
      </footer>
    </div>
  );
};
