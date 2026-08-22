import React, { useState, useEffect } from 'react';
import {
  Zap,
  Mail,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Lock,
  Flame,
  BarChart3,
  Dumbbell,
  UserPlus,
  LogIn,
  ArrowLeft,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  getSupabase,
  signInWithGoogle,
  signUpWithEmail,
  signInWithEmailPassword,
  getSupabaseUser,
} from '../lib/supabase';

interface AuthScreenProps {
  onAuthenticated: (user: any) => void;
  onBackToWelcome?: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated, onBackToWelcome }) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // Email Auth State
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Check for active session on load
  useEffect(() => {
    checkActiveSession();
    const supabase = getSupabase();
    if (supabase) {
      const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
        if (session?.user) {
          onAuthenticated(session.user);
        }
      });
      return () => {
        authListener?.subscription?.unsubscribe();
      };
    }
  }, []);

  const checkActiveSession = async () => {
    const user = await getSupabaseUser();
    if (user) {
      onAuthenticated(user);
    }
  };

  // Google OAuth Login
  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);

    const res = await signInWithGoogle();
    setLoading(false);

    if (res.error) {
      setErrorMsg(res.error);
    } else if (res.url) {
      const popup = window.open(res.url, '_blank', 'width=500,height=600');
      if (!popup || popup.closed) {
        window.location.href = res.url;
      } else {
        setInfoMsg('Google sign-in opened. Please complete login in the pop-up window.');
      }
    } else {
      setInfoMsg('Connecting to Google Authentication...');
    }
  };

  // Email Sign In / Sign Up
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please provide both email address and password.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);

    if (authMode === 'signup') {
      const res = await signUpWithEmail(email.trim(), password);
      setLoading(false);
      if (res.error) {
        setErrorMsg(res.error);
      } else {
        setInfoMsg(res.message || 'Account created! Signing you in...');
        if (res.user) {
          onAuthenticated(res.user);
        }
      }
    } else {
      const res = await signInWithEmailPassword(email.trim(), password);
      setLoading(false);
      if (res.error) {
        setErrorMsg(res.error);
      } else if (res.user) {
        onAuthenticated(res.user);
      }
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-between p-4 sm:p-6 relative overflow-hidden font-sans">
      {/* Background Subtle Ambient Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header */}
      <header className="max-w-md w-full mx-auto flex items-center justify-between pt-2 pb-4 relative z-10">
        <div className="flex items-center gap-2.5">
          {onBackToWelcome && (
            <button
              type="button"
              onClick={onBackToWelcome}
              className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer mr-0.5"
              title="Back to Welcome Screen"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="w-9 h-9 rounded-xl bg-white text-black font-black flex items-center justify-center text-xs tracking-tighter font-display shadow-lg">
            JF
          </div>
          <div>
            <h1 className="font-display font-black text-base tracking-wider uppercase text-white">
              JUMPFORGE
            </h1>
            <p className="text-[10px] text-neutral-400 font-mono tracking-widest uppercase">
              Free Athletic Platform
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-neutral-900 border border-neutral-800 px-2.5 py-1 rounded-full text-[11px] font-mono text-emerald-400">
          <CheckCircle2 className="w-3 h-3" />
          <span>Free Edition</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-md w-full mx-auto my-auto space-y-5 relative z-10 py-2">
        {/* Hero Title */}
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-[11px] font-mono text-neutral-300">
            <Sparkles className="w-3.5 h-3.5 text-white" />
            <span>Welcome to JumpForge Free</span>
          </div>
          <h2 className="text-2xl font-black font-display tracking-tight text-white uppercase">
            Sign In to Continue
          </h2>
          <p className="text-xs text-neutral-400 leading-relaxed max-w-xs mx-auto">
            Log in with your Google or Email account to access the free jump tracking & athletic training suite.
          </p>
        </div>

        {/* Primary Auth Card */}
        <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-5 sm:p-6 space-y-4.5 shadow-2xl relative">
          {/* Prominent Google / Gmail Sign In Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full bg-white hover:bg-neutral-200 text-black text-xs sm:text-sm font-bold font-display py-3.5 px-4 rounded-xl transition-all cursor-pointer shadow-xl flex items-center justify-center gap-3 active:scale-[0.98]"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>{loading ? 'Connecting...' : 'Continue with Google'}</span>
          </button>

          {/* Divider */}
          <div className="relative flex items-center justify-center">
            <div className="border-t border-neutral-850 w-full" />
            <span className="bg-neutral-950 px-3 text-[10px] font-mono uppercase text-neutral-500 tracking-wider">
              Or with Email
            </span>
            <div className="border-t border-neutral-850 w-full" />
          </div>

          {/* Email Mode Switcher (Sign In vs Sign Up) */}
          <div className="grid grid-cols-2 bg-neutral-900 border border-neutral-800 p-1 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setAuthMode('signin');
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                authMode === 'signin'
                  ? 'bg-white text-black font-bold shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('signup');
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                authMode === 'signup'
                  ? 'bg-white text-black font-bold shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create Account</span>
            </button>
          </div>

          {/* Email Authentication Form */}
          <form onSubmit={handleEmailAuth} className="space-y-3 pt-1">
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-neutral-400">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="athlete@domain.com"
                  required
                  className="w-full bg-neutral-900 border border-neutral-800 focus:border-white text-white text-xs p-3 rounded-xl outline-none font-mono transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-neutral-400">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full bg-neutral-900 border border-neutral-800 focus:border-white text-white text-xs p-3 pr-10 rounded-xl outline-none font-mono transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white p-0.5 rounded cursor-pointer transition-colors"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-neutral-800 hover:bg-neutral-700 active:scale-[0.98] text-white font-bold text-xs py-3 px-4 rounded-xl transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
            >
              {loading ? (
                <span>Processing...</span>
              ) : authMode === 'signup' ? (
                <>
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Create Free Account</span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In with Email</span>
                </>
              )}
            </button>
          </form>

          {/* Feedback Messages */}
          {errorMsg && (
            <div className="bg-red-950/80 border border-red-800/80 p-3 rounded-xl text-red-300 text-xs flex items-start gap-2 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="bg-emerald-950/80 border border-emerald-800/80 p-3 rounded-xl text-emerald-300 text-xs flex items-start gap-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}
        </div>

        {/* Free Plan Feature Highlights Grid */}
        <div className="grid grid-cols-3 gap-2 text-center pt-1">
          <div className="bg-neutral-950 border border-neutral-850 p-2.5 rounded-xl space-y-0.5">
            <BarChart3 className="w-3.5 h-3.5 text-emerald-400 mx-auto" />
            <h4 className="text-[10px] font-bold text-white">Free Version</h4>
            <p className="text-[8px] text-neutral-400">All tools unlocked</p>
          </div>

          <div className="bg-neutral-950 border border-neutral-850 p-2.5 rounded-xl space-y-0.5">
            <Flame className="w-3.5 h-3.5 text-emerald-400 mx-auto" />
            <h4 className="text-[10px] font-bold text-white">Community Sync</h4>
            <p className="text-[8px] text-neutral-400">Live athlete posts</p>
          </div>

          <div className="bg-neutral-950 border border-neutral-850 p-2.5 rounded-xl space-y-0.5">
            <Dumbbell className="w-3.5 h-3.5 text-emerald-400 mx-auto" />
            <h4 className="text-[10px] font-bold text-white">Jump Tracking</h4>
            <p className="text-[8px] text-neutral-400">PRs & Workouts</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-md w-full mx-auto text-center py-2 text-[10px] text-neutral-500 font-mono relative z-10">
        JumpForge Athletic Performance & Vertical Jump Tracker • Free Version
      </footer>
    </div>
  );
};
