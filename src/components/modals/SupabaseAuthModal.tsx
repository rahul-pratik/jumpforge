<<<<<<< HEAD
import React, { useState, useEffect } from 'react';
import {
  X,
  Database,
  Mail,
  Phone,
  Lock,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  LogOut,
  User,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Send,
} from 'lucide-react';
import {
  getSupabase,
  signInWithGoogle,
  signUpWithEmail,
  signInWithEmailPassword,
  sendPhoneOtp,
  verifyPhoneOtp,
  signOutSupabaseUser,
  getSupabaseUser,
  isSupabaseConfigured,
} from '../../lib/supabase';
import posthog from '../../lib/posthog';

interface SupabaseAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess?: (user: any) => void;
}

export const SupabaseAuthModal: React.FC<SupabaseAuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'google' | 'email' | 'phone'>('google');
  const [emailMode, setEmailMode] = useState<'signin' | 'signup' | 'magiclink'>('signin');

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [athleteName, setAthleteName] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneOtp, setPhoneOtp] = useState('');
  const [phoneStep, setPhoneStep] = useState<'send' | 'verify'>('send');

  // UI Feedback
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Current Supabase Auth User
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Check auth user session on open
  useEffect(() => {
    if (isOpen) {
      checkCurrentUser();
      const supabase = getSupabase();
      if (supabase) {
        const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
          if (session?.user) {
            setCurrentUser(session.user);
            posthog.identify(session.user.id, { email: session.user.email });
            if (onAuthSuccess) onAuthSuccess(session.user);
          } else {
            setCurrentUser(null);
          }
        });
        return () => {
          authListener?.subscription?.unsubscribe();
        };
      }
    }
  }, [isOpen]);

  const checkCurrentUser = async () => {
    const user = await getSupabaseUser();
    setCurrentUser(user);
  };

  if (!isOpen) return null;

  // Handle Google OAuth
  const handleGoogleAuth = async () => {
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const result = await signInWithGoogle();
    setLoading(false);

    if (result.error) {
      setErrorMsg(result.error);
    } else if (result.url) {
      window.open(result.url, '_blank');
      setSuccessMsg('Google sign-in popup opened. Complete authentication in window.');
    } else {
      setSuccessMsg('Redirecting to Google Authentication...');
    }
  };

  // Handle Email Sign In / Sign Up / Magic Link
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    if (emailMode === 'signup') {
      const res = await signUpWithEmail(email, password, { name: athleteName || email.split('@')[0] });
      setLoading(false);
      if (res.error) {
        setErrorMsg(res.error);
      } else {
        setSuccessMsg(res.message || 'Account created successfully!');
        if (res.user) {
          setCurrentUser(res.user);
          if (onAuthSuccess) onAuthSuccess(res.user);
        }
      }
    } else if (emailMode === 'signin') {
      const res = await signInWithEmailPassword(email, password);
      setLoading(false);
      if (res.error) {
        setErrorMsg(res.error);
      } else if (res.user) {
        setCurrentUser(res.user);
        setSuccessMsg('Successfully signed in with email!');
        if (onAuthSuccess) onAuthSuccess(res.user);
        setTimeout(() => onClose(), 1200);
      }
    } else {
      // Magic Link
      const res = await signUpWithEmail(email, undefined, { name: athleteName || email.split('@')[0] });
      setLoading(false);
      if (res.error) {
        setErrorMsg(res.error);
      } else {
        setSuccessMsg(res.message || 'Magic login link sent to your email!');
      }
    }
  };

  // Handle Phone SMS OTP Send
  const handleSendPhoneOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) {
      setErrorMsg('Please enter a valid phone number with country code (e.g. +14155552671)');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const res = await sendPhoneOtp(phone);
    setLoading(false);

    if (res.error) {
      setErrorMsg(res.error);
    } else {
      setSuccessMsg(res.message || 'OTP sent successfully!');
      setPhoneStep('verify');
    }
  };

  // Handle Phone SMS OTP Verify
  const handleVerifyPhoneOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneOtp) {
      setErrorMsg('Please enter the verification code sent to your phone');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const res = await verifyPhoneOtp(phone, phoneOtp);
    setLoading(false);

    if (res.error) {
      setErrorMsg(res.error);
    } else if (res.user) {
      setCurrentUser(res.user);
      setSuccessMsg('Phone number verified! Logged in successfully.');
      if (onAuthSuccess) onAuthSuccess(res.user);
      setTimeout(() => onClose(), 1200);
    }
  };

  // Handle Sign Out
  const handleSignOut = async () => {
    setLoading(true);
    await signOutSupabaseUser();
    setCurrentUser(null);
    setLoading(false);
    setSuccessMsg('Signed out of Supabase.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl w-full max-w-md p-6 space-y-5 shadow-2xl relative text-white">
        {/* Background Radial Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-neutral-850 pb-4 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold font-display uppercase tracking-wider text-white">
                Supabase Auth
              </h2>
              <p className="text-xs text-neutral-400">Google, Email & Phone OTP Login</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1.5 rounded-xl hover:bg-neutral-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Active Session Card if user logged in */}
        {currentUser ? (
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-3 relative z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center text-xs font-bold font-mono">
                  {currentUser.email ? currentUser.email[0].toUpperCase() : 'U'}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white font-display">
                    {currentUser.user_metadata?.name || currentUser.email || currentUser.phone || 'Authenticated Athlete'}
                  </h3>
                  <p className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    Supabase Connected User
                  </p>
                </div>
              </div>

              <span className="text-[10px] font-mono bg-black px-2 py-0.5 rounded border border-neutral-800 text-neutral-400">
                {currentUser.app_metadata?.provider || 'Supabase'}
              </span>
            </div>

            <div className="text-[11px] font-mono text-neutral-400 bg-neutral-950 p-2.5 rounded-xl border border-neutral-850 space-y-1">
              <p><strong className="text-neutral-300">User ID:</strong> {currentUser.id.substring(0, 18)}...</p>
              {currentUser.email && <p><strong className="text-neutral-300">Email:</strong> {currentUser.email}</p>}
              {currentUser.phone && <p><strong className="text-neutral-300">Phone:</strong> {currentUser.phone}</p>}
            </div>

            <button
              onClick={handleSignOut}
              disabled={loading}
              className="w-full bg-neutral-950 hover:bg-neutral-850 border border-neutral-800 text-red-400 hover:text-red-300 text-xs font-bold font-display py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out of Supabase</span>
            </button>
          </div>
        ) : (
          /* Authentication Method Selector Tabs */
          <div className="space-y-4 relative z-10">
            <div className="grid grid-cols-3 gap-1 bg-neutral-900 p-1 rounded-xl border border-neutral-800 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('google');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'google'
                    ? 'bg-white text-black shadow-md'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Google</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('email');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'email'
                    ? 'bg-white text-black shadow-md'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('phone');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'phone'
                    ? 'bg-white text-black shadow-md'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Phone SMS</span>
              </button>
            </div>

            {/* TAB 1: GOOGLE OAUTH */}
            {activeTab === 'google' && (
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4 text-center">
                <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 mx-auto flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                </div>

                <div>
                  <h3 className="text-sm font-bold font-display text-white">
                    Sign In with Google
                  </h3>
                  <p className="text-xs text-neutral-400 max-w-xs mx-auto mt-1">
                    Authenticates directly via Supabase Auth Google OAuth provider.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleAuth}
                  disabled={loading}
                  className="w-full bg-white hover:bg-neutral-200 text-black text-xs font-bold font-display py-3 rounded-xl transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>{loading ? 'Connecting Google...' : 'Continue with Google Account'}</span>
                </button>
              </div>
            )}

            {/* TAB 2: EMAIL LOGIN */}
            {activeTab === 'email' && (
              <form onSubmit={handleEmailSubmit} className="space-y-3">
                {/* Email Submode Switcher */}
                <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 bg-neutral-900 p-1 rounded-xl border border-neutral-800">
                  <button
                    type="button"
                    onClick={() => setEmailMode('signin')}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      emailMode === 'signin' ? 'bg-neutral-800 text-white font-bold' : 'hover:text-white'
                    }`}
                  >
                    Password Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmailMode('signup')}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      emailMode === 'signup' ? 'bg-neutral-800 text-white font-bold' : 'hover:text-white'
                    }`}
                  >
                    Create Account
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmailMode('magiclink')}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      emailMode === 'magiclink' ? 'bg-neutral-800 text-white font-bold' : 'hover:text-white'
                    }`}
                  >
                    Magic Link
                  </button>
                </div>

                {emailMode === 'signup' && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase tracking-wider text-neutral-300">
                      Athlete Name
                    </label>
                    <input
                      type="text"
                      value={athleteName}
                      onChange={(e) => setAthleteName(e.target.value)}
                      placeholder="Alex Vance"
                      required
                      className="w-full bg-neutral-900 border border-neutral-800 focus:border-white text-white text-xs p-2.5 rounded-xl outline-none"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase tracking-wider text-neutral-300">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="athlete@jumpforge.com"
                    required
                    className="w-full bg-neutral-900 border border-neutral-800 focus:border-white text-white text-xs p-2.5 rounded-xl outline-none font-mono"
                  />
                </div>

                {emailMode !== 'magiclink' && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase tracking-wider text-neutral-300">
                      Password
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      required
                      minLength={6}
                      className="w-full bg-neutral-900 border border-neutral-800 focus:border-white text-white text-xs p-2.5 rounded-xl outline-none font-mono"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-white hover:bg-neutral-200 text-black text-xs font-bold font-display py-3 rounded-xl transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2 pt-2"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>
                    {loading
                      ? 'Processing...'
                      : emailMode === 'signup'
                      ? 'Sign Up with Email'
                      : emailMode === 'signin'
                      ? 'Sign In to Supabase'
                      : 'Send Magic Login Link'}
                  </span>
                </button>
              </form>
            )}

            {/* TAB 3: PHONE SMS LOGIN */}
            {activeTab === 'phone' && (
              <div className="space-y-3">
                {phoneStep === 'send' ? (
                  <form onSubmit={handleSendPhoneOtp} className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-mono uppercase tracking-wider text-neutral-300">
                        Phone Number (with country code)
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 555-0199 or +91 9876543210"
                        required
                        className="w-full bg-neutral-900 border border-neutral-800 focus:border-white text-white text-xs p-3 rounded-xl outline-none font-mono"
                      />
                      <p className="text-[10px] text-neutral-500">
                        Supabase SMS gateway will deliver a 6-digit verification code.
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-white hover:bg-neutral-200 text-black text-xs font-bold font-display py-3 rounded-xl transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{loading ? 'Sending SMS...' : 'Send OTP Verification Code'}</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyPhoneOtp} className="space-y-3">
                    <div className="bg-neutral-900 border border-neutral-800 p-2.5 rounded-xl text-xs font-mono text-neutral-300 flex items-center justify-between">
                      <span>SMS sent to: <strong className="text-white">{phone}</strong></span>
                      <button
                        type="button"
                        onClick={() => setPhoneStep('send')}
                        className="text-[10px] text-emerald-400 hover:underline cursor-pointer"
                      >
                        Change Number
                      </button>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-mono uppercase tracking-wider text-neutral-300">
                        6-Digit Verification Code
                      </label>
                      <input
                        type="text"
                        value={phoneOtp}
                        onChange={(e) => setPhoneOtp(e.target.value)}
                        placeholder="123456"
                        required
                        maxLength={6}
                        className="w-full bg-neutral-900 border border-neutral-800 focus:border-white text-white text-sm p-3 rounded-xl outline-none font-mono tracking-widest text-center"
                        autoFocus
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-display py-3 rounded-xl transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>{loading ? 'Verifying OTP...' : 'Verify OTP & Complete Login'}</span>
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        )}

        {/* Feedback Messages */}
        {errorMsg && (
          <div className="bg-red-950/80 border border-red-800/80 p-3 rounded-xl text-red-300 text-xs flex items-start gap-2 relative z-10">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="bg-emerald-950/80 border border-emerald-800/80 p-3 rounded-xl text-emerald-300 text-xs flex items-start gap-2 relative z-10">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
};
=======
import React, { useState, useEffect } from 'react';
import {
  X,
  Database,
  Mail,
  Phone,
  Lock,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  LogOut,
  User,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Send,
} from 'lucide-react';
import {
  getSupabase,
  signInWithGoogle,
  signUpWithEmail,
  signInWithEmailPassword,
  sendPhoneOtp,
  verifyPhoneOtp,
  signOutSupabaseUser,
  getSupabaseUser,
  isSupabaseConfigured,
} from '../../lib/supabase';

interface SupabaseAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess?: (user: any) => void;
}

export const SupabaseAuthModal: React.FC<SupabaseAuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'google' | 'email' | 'phone'>('google');
  const [emailMode, setEmailMode] = useState<'signin' | 'signup' | 'magiclink'>('signin');

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [athleteName, setAthleteName] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneOtp, setPhoneOtp] = useState('');
  const [phoneStep, setPhoneStep] = useState<'send' | 'verify'>('send');

  // UI Feedback
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Current Supabase Auth User
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Check auth user session on open
  useEffect(() => {
    if (isOpen) {
      checkCurrentUser();
      const supabase = getSupabase();
      if (supabase) {
        const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
          if (session?.user) {
            setCurrentUser(session.user);
            if (onAuthSuccess) onAuthSuccess(session.user);
          } else {
            setCurrentUser(null);
          }
        });
        return () => {
          authListener?.subscription?.unsubscribe();
        };
      }
    }
  }, [isOpen]);

  const checkCurrentUser = async () => {
    const user = await getSupabaseUser();
    setCurrentUser(user);
  };

  if (!isOpen) return null;

  // Handle Google OAuth
  const handleGoogleAuth = async () => {
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const result = await signInWithGoogle();
    setLoading(false);

    if (result.error) {
      setErrorMsg(result.error);
    } else if (result.url) {
      window.open(result.url, '_blank');
      setSuccessMsg('Google sign-in popup opened. Complete authentication in window.');
    } else {
      setSuccessMsg('Redirecting to Google Authentication...');
    }
  };

  // Handle Email Sign In / Sign Up / Magic Link
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    if (emailMode === 'signup') {
      const res = await signUpWithEmail(email, password, { name: athleteName || email.split('@')[0] });
      setLoading(false);
      if (res.error) {
        setErrorMsg(res.error);
      } else {
        setSuccessMsg(res.message || 'Account created successfully!');
        if (res.user) {
          setCurrentUser(res.user);
          if (onAuthSuccess) onAuthSuccess(res.user);
        }
      }
    } else if (emailMode === 'signin') {
      const res = await signInWithEmailPassword(email, password);
      setLoading(false);
      if (res.error) {
        setErrorMsg(res.error);
      } else if (res.user) {
        setCurrentUser(res.user);
        setSuccessMsg('Successfully signed in with email!');
        if (onAuthSuccess) onAuthSuccess(res.user);
        setTimeout(() => onClose(), 1200);
      }
    } else {
      // Magic Link
      const res = await signUpWithEmail(email, undefined, { name: athleteName || email.split('@')[0] });
      setLoading(false);
      if (res.error) {
        setErrorMsg(res.error);
      } else {
        setSuccessMsg(res.message || 'Magic login link sent to your email!');
      }
    }
  };

  // Handle Phone SMS OTP Send
  const handleSendPhoneOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) {
      setErrorMsg('Please enter a valid phone number with country code (e.g. +14155552671)');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const res = await sendPhoneOtp(phone);
    setLoading(false);

    if (res.error) {
      setErrorMsg(res.error);
    } else {
      setSuccessMsg(res.message || 'OTP sent successfully!');
      setPhoneStep('verify');
    }
  };

  // Handle Phone SMS OTP Verify
  const handleVerifyPhoneOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneOtp) {
      setErrorMsg('Please enter the verification code sent to your phone');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const res = await verifyPhoneOtp(phone, phoneOtp);
    setLoading(false);

    if (res.error) {
      setErrorMsg(res.error);
    } else if (res.user) {
      setCurrentUser(res.user);
      setSuccessMsg('Phone number verified! Logged in successfully.');
      if (onAuthSuccess) onAuthSuccess(res.user);
      setTimeout(() => onClose(), 1200);
    }
  };

  // Handle Sign Out
  const handleSignOut = async () => {
    setLoading(true);
    await signOutSupabaseUser();
    setCurrentUser(null);
    setLoading(false);
    setSuccessMsg('Signed out of Supabase.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl w-full max-w-md p-6 space-y-5 shadow-2xl relative text-white">
        {/* Background Radial Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-neutral-850 pb-4 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold font-display uppercase tracking-wider text-white">
                Supabase Auth
              </h2>
              <p className="text-xs text-neutral-400">Google, Email & Phone OTP Login</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1.5 rounded-xl hover:bg-neutral-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Active Session Card if user logged in */}
        {currentUser ? (
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-3 relative z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center text-xs font-bold font-mono">
                  {currentUser.email ? currentUser.email[0].toUpperCase() : 'U'}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white font-display">
                    {currentUser.user_metadata?.name || currentUser.email || currentUser.phone || 'Authenticated Athlete'}
                  </h3>
                  <p className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    Supabase Connected User
                  </p>
                </div>
              </div>

              <span className="text-[10px] font-mono bg-black px-2 py-0.5 rounded border border-neutral-800 text-neutral-400">
                {currentUser.app_metadata?.provider || 'Supabase'}
              </span>
            </div>

            <div className="text-[11px] font-mono text-neutral-400 bg-neutral-950 p-2.5 rounded-xl border border-neutral-850 space-y-1">
              <p><strong className="text-neutral-300">User ID:</strong> {currentUser.id.substring(0, 18)}...</p>
              {currentUser.email && <p><strong className="text-neutral-300">Email:</strong> {currentUser.email}</p>}
              {currentUser.phone && <p><strong className="text-neutral-300">Phone:</strong> {currentUser.phone}</p>}
            </div>

            <button
              onClick={handleSignOut}
              disabled={loading}
              className="w-full bg-neutral-950 hover:bg-neutral-850 border border-neutral-800 text-red-400 hover:text-red-300 text-xs font-bold font-display py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out of Supabase</span>
            </button>
          </div>
        ) : (
          /* Authentication Method Selector Tabs */
          <div className="space-y-4 relative z-10">
            <div className="grid grid-cols-3 gap-1 bg-neutral-900 p-1 rounded-xl border border-neutral-800 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('google');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'google'
                    ? 'bg-white text-black shadow-md'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Google</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('email');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'email'
                    ? 'bg-white text-black shadow-md'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('phone');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'phone'
                    ? 'bg-white text-black shadow-md'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Phone SMS</span>
              </button>
            </div>

            {/* TAB 1: GOOGLE OAUTH */}
            {activeTab === 'google' && (
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4 text-center">
                <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 mx-auto flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                </div>

                <div>
                  <h3 className="text-sm font-bold font-display text-white">
                    Sign In with Google
                  </h3>
                  <p className="text-xs text-neutral-400 max-w-xs mx-auto mt-1">
                    Authenticates directly via Supabase Auth Google OAuth provider.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleAuth}
                  disabled={loading}
                  className="w-full bg-white hover:bg-neutral-200 text-black text-xs font-bold font-display py-3 rounded-xl transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>{loading ? 'Connecting Google...' : 'Continue with Google Account'}</span>
                </button>
              </div>
            )}

            {/* TAB 2: EMAIL LOGIN */}
            {activeTab === 'email' && (
              <form onSubmit={handleEmailSubmit} className="space-y-3">
                {/* Email Submode Switcher */}
                <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 bg-neutral-900 p-1 rounded-xl border border-neutral-800">
                  <button
                    type="button"
                    onClick={() => setEmailMode('signin')}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      emailMode === 'signin' ? 'bg-neutral-800 text-white font-bold' : 'hover:text-white'
                    }`}
                  >
                    Password Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmailMode('signup')}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      emailMode === 'signup' ? 'bg-neutral-800 text-white font-bold' : 'hover:text-white'
                    }`}
                  >
                    Create Account
                  </button>
                  <button
                    type="button"
                    onClick={() => setEmailMode('magiclink')}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      emailMode === 'magiclink' ? 'bg-neutral-800 text-white font-bold' : 'hover:text-white'
                    }`}
                  >
                    Magic Link
                  </button>
                </div>

                {emailMode === 'signup' && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase tracking-wider text-neutral-300">
                      Athlete Name
                    </label>
                    <input
                      type="text"
                      value={athleteName}
                      onChange={(e) => setAthleteName(e.target.value)}
                      placeholder="Alex Vance"
                      required
                      className="w-full bg-neutral-900 border border-neutral-800 focus:border-white text-white text-xs p-2.5 rounded-xl outline-none"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase tracking-wider text-neutral-300">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="athlete@jumpforge.com"
                    required
                    className="w-full bg-neutral-900 border border-neutral-800 focus:border-white text-white text-xs p-2.5 rounded-xl outline-none font-mono"
                  />
                </div>

                {emailMode !== 'magiclink' && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono uppercase tracking-wider text-neutral-300">
                      Password
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      required
                      minLength={6}
                      className="w-full bg-neutral-900 border border-neutral-800 focus:border-white text-white text-xs p-2.5 rounded-xl outline-none font-mono"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-white hover:bg-neutral-200 text-black text-xs font-bold font-display py-3 rounded-xl transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2 pt-2"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>
                    {loading
                      ? 'Processing...'
                      : emailMode === 'signup'
                      ? 'Sign Up with Email'
                      : emailMode === 'signin'
                      ? 'Sign In to Supabase'
                      : 'Send Magic Login Link'}
                  </span>
                </button>
              </form>
            )}

            {/* TAB 3: PHONE SMS LOGIN */}
            {activeTab === 'phone' && (
              <div className="space-y-3">
                {phoneStep === 'send' ? (
                  <form onSubmit={handleSendPhoneOtp} className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-mono uppercase tracking-wider text-neutral-300">
                        Phone Number (with country code)
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 555-0199 or +91 9876543210"
                        required
                        className="w-full bg-neutral-900 border border-neutral-800 focus:border-white text-white text-xs p-3 rounded-xl outline-none font-mono"
                      />
                      <p className="text-[10px] text-neutral-500">
                        Supabase SMS gateway will deliver a 6-digit verification code.
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-white hover:bg-neutral-200 text-black text-xs font-bold font-display py-3 rounded-xl transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{loading ? 'Sending SMS...' : 'Send OTP Verification Code'}</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyPhoneOtp} className="space-y-3">
                    <div className="bg-neutral-900 border border-neutral-800 p-2.5 rounded-xl text-xs font-mono text-neutral-300 flex items-center justify-between">
                      <span>SMS sent to: <strong className="text-white">{phone}</strong></span>
                      <button
                        type="button"
                        onClick={() => setPhoneStep('send')}
                        className="text-[10px] text-emerald-400 hover:underline cursor-pointer"
                      >
                        Change Number
                      </button>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-mono uppercase tracking-wider text-neutral-300">
                        6-Digit Verification Code
                      </label>
                      <input
                        type="text"
                        value={phoneOtp}
                        onChange={(e) => setPhoneOtp(e.target.value)}
                        placeholder="123456"
                        required
                        maxLength={6}
                        className="w-full bg-neutral-900 border border-neutral-800 focus:border-white text-white text-sm p-3 rounded-xl outline-none font-mono tracking-widest text-center"
                        autoFocus
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-display py-3 rounded-xl transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>{loading ? 'Verifying OTP...' : 'Verify OTP & Complete Login'}</span>
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        )}

        {/* Feedback Messages */}
        {errorMsg && (
          <div className="bg-red-950/80 border border-red-800/80 p-3 rounded-xl text-red-300 text-xs flex items-start gap-2 relative z-10">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="bg-emerald-950/80 border border-emerald-800/80 p-3 rounded-xl text-emerald-300 text-xs flex items-start gap-2 relative z-10">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
};
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
