import React, { useState } from 'react';
import { UserProfile } from '../../type';
import { Crown, Check, Sparkles, Lock, ArrowRight, ShieldCheck, ChevronDown, ChevronUp, Key, Zap } from 'lucide-react';
import { useRazorpay } from '../RazorpayProvider';
import { RazorpayModal } from '../modals/RazorpayModal';

interface PaywallViewProps {
  userProfile?: UserProfile;
  onUpdateProfile?: (updated: UserProfile) => void;
  featureName?: string;
  featureDescription?: string;
  onUpgrade?: () => void;
  onGoHome?: () => void;
}

export const PaywallView: React.FC<PaywallViewProps> = ({
  userProfile,
  onUpdateProfile,
  featureName = 'Premium Feature',
  featureDescription,
  onUpgrade,
  onGoHome,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [showComparison, setShowComparison] = useState(false);
  const [isRazorpayOpen, setIsRazorpayOpen] = useState(false);
  const [showKeyConfig, setShowKeyConfig] = useState(false);
  const [paymentSuccessMessage, setPaymentSuccessMessage] = useState<string | null>(null);

  const { activeKeyId, setActiveKeyId, openCheckout, isProcessing } = useRazorpay();

  const amountINR = billingCycle === 'monthly' ? 799 : 7999;
  const planName = billingCycle === 'monthly' ? 'Monthly Pro Athlete' : 'Annual Pro Athlete';

  const handleSeamlessUpgrade = (paymentId?: string) => {
    const updatedProfile: UserProfile = {
      ...(userProfile || ({} as UserProfile)),
      subscriptionStatus: 'Pro Athlete',
    };

    if (onUpdateProfile) {
      onUpdateProfile(updatedProfile);
    }
    if (onUpgrade) {
      onUpgrade();
    }

    setPaymentSuccessMessage(`Payment verified (${paymentId || 'TXN_SUCCESS'})! You are now a Pro Athlete.`);
    setTimeout(() => {
      setPaymentSuccessMessage(null);
    }, 4000);
  };

  const handleDirectRazorpayClick = () => {
    openCheckout({
      amountINR,
      planName,
      userProfile,
      description: `JumpForge Pro Athlete (${billingCycle === 'monthly' ? 'Monthly' : 'Annual'}) Plan`,
      onSuccess: (payload) => {
        handleSeamlessUpgrade(payload.razorpay_payment_id);
      },
      onError: (err) => {
        // If checkout failed or cancelled, open the fallback payment modal
        console.warn('Razorpay checkout error, opening fallback sheet:', err);
        setIsRazorpayOpen(true);
      },
    });
  };

  return (
    <div className="space-y-5 pb-24 pt-4 px-4 max-w-lg mx-auto animate-fadeIn">
      {/* Success Notification Banner */}
      {paymentSuccessMessage && (
        <div className="bg-emerald-950 border border-emerald-700 text-emerald-300 p-4 rounded-2xl flex items-center gap-3 animate-fadeIn shadow-lg">
          <div className="w-8 h-8 rounded-xl bg-emerald-500 text-black flex items-center justify-center font-bold">
            <Check className="w-5 h-5 stroke-[3]" />
          </div>
          <div>
            <h4 className="text-xs font-bold font-display text-white">Upgrade Complete!</h4>
            <p className="text-[11px] text-emerald-200">{paymentSuccessMessage}</p>
          </div>
        </div>
      )}

      {/* Banner Card */}
      <div className="bg-gradient-to-b from-neutral-900 via-neutral-950 to-black border border-neutral-800 rounded-3xl p-6 text-center space-y-4 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-20 bg-white/5 blur-2xl rounded-full pointer-events-none" />

        <div className="w-12 h-12 rounded-2xl bg-white text-black flex items-center justify-center mx-auto shadow-lg">
          <Crown className="w-6 h-6 stroke-[2.2]" />
        </div>

        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-neutral-800 text-neutral-300 border border-neutral-700 inline-flex items-center gap-1">
            <Lock className="w-3 h-3 text-white" />
            <span>{featureName} Gated</span>
          </span>
          <h1 className="text-xl font-bold font-display text-white mt-2">
            Unlock JumpForge Pro Athlete
          </h1>
          <p className="text-xs text-neutral-400 mt-1 max-w-xs mx-auto leading-relaxed">
            {featureDescription || `${featureName} requires a Pro Athlete subscription. Upgrade now to unlock full calendar planning, deep sports drill analytics, and customized training days.`}
          </p>
        </div>

        {/* Subscription Plan Switcher */}
        <div className="space-y-2 pt-2">
          <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider block">
            Select Billing Plan
          </span>

          <div className="grid grid-cols-2 gap-2.5">
            {/* Monthly Plan (₹799 / mo) */}
            <div
              onClick={() => setBillingCycle('monthly')}
              className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                billingCycle === 'monthly'
                  ? 'bg-white text-black border-white shadow-lg'
                  : 'bg-neutral-950 text-neutral-300 border border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase font-display">Monthly</span>
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    billingCycle === 'monthly' ? 'border-black bg-black' : 'border-neutral-700'
                  }`}
                >
                  {billingCycle === 'monthly' && <Check className="w-3 h-3 text-white stroke-[3]" />}
                </div>
              </div>
              <div className="mt-2">
                <span className="text-xl font-extrabold font-mono tracking-tight">₹799</span>
                <span className="text-[10px] font-mono ml-1 opacity-80">/ mo</span>
              </div>
              <p className="text-[10px] mt-1 opacity-70">~$9.99 / mo flexible</p>
            </div>

            {/* Yearly Plan (₹7,999 / yr) */}
            <div
              onClick={() => setBillingCycle('yearly')}
              className={`p-3.5 rounded-2xl border text-left cursor-pointer relative transition-all ${
                billingCycle === 'yearly'
                  ? 'bg-white text-black border-white shadow-lg'
                  : 'bg-neutral-950 text-neutral-300 border border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <span className="absolute -top-2 right-2 bg-neutral-900 border border-neutral-700 text-white font-mono text-[9px] font-bold px-1.5 py-0.5 rounded">
                SAVE 17%
              </span>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase font-display">Annual</span>
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    billingCycle === 'yearly' ? 'border-black bg-black' : 'border-neutral-700'
                  }`}
                >
                  {billingCycle === 'yearly' && <Check className="w-3 h-3 text-white stroke-[3]" />}
                </div>
              </div>
              <div className="mt-2">
                <span className="text-xl font-extrabold font-mono tracking-tight">₹7,999</span>
                <span className="text-[10px] font-mono ml-1 opacity-80">/ year</span>
              </div>
              <p className="text-[10px] mt-1 opacity-70">Just ~₹666 / mo ($99.99/yr)</p>
            </div>
          </div>
        </div>

        {/* Feature Comparison Benefits */}
        <div className="bg-neutral-950/80 border border-neutral-850 rounded-2xl p-4 text-left space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider block">
              Pro Athlete Tier Benefits
            </span>
            <button
              onClick={() => setShowComparison(!showComparison)}
              className="text-[10px] font-mono text-white underline flex items-center gap-1 cursor-pointer"
            >
              <span>{showComparison ? 'Hide Free Matrix' : 'Compare Free Tier'}</span>
              {showComparison ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-start gap-2.5 text-neutral-200">
              <div className="w-4 h-4 rounded-full bg-neutral-800 flex items-center justify-center text-white shrink-0 mt-0.5">
                <Check className="w-3 h-3 stroke-[2.5]" />
              </div>
              <div>
                <strong className="text-white block font-semibold">Interactive Calendar & Habit Logging</strong>
                <span className="text-[11px] text-neutral-400">Unlock full month view, date selection, custom nutrition plans & daily sleep logging</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-neutral-200">
              <div className="w-4 h-4 rounded-full bg-neutral-800 flex items-center justify-center text-white shrink-0 mt-0.5">
                <Check className="w-3 h-3 stroke-[2.5]" />
              </div>
              <div>
                <strong className="text-white block font-semibold">Sports Drill Analytics & Velocity Charts</strong>
                <span className="text-[11px] text-neutral-400">Deep performance graphs, sports goal consistency rates, & category volume</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-neutral-200">
              <div className="w-4 h-4 rounded-full bg-neutral-800 flex items-center justify-center text-white shrink-0 mt-0.5">
                <Check className="w-3 h-3 stroke-[2.5]" />
              </div>
              <div>
                <strong className="text-white block font-semibold">Custom Sports Goals & Drill Days</strong>
                <span className="text-[11px] text-neutral-400">Select specific days for sports drills and sync to calendar & weekly schedule</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-neutral-200">
              <div className="w-4 h-4 rounded-full bg-neutral-800 flex items-center justify-center text-white shrink-0 mt-0.5">
                <Check className="w-3 h-3 stroke-[2.5]" />
              </div>
              <div>
                <strong className="text-white block font-semibold">Full Exercise & Sports Drill Catalogs</strong>
                <span className="text-[11px] text-neutral-400">Complete step-by-step procedures, biomechanics guides, & pro tips</span>
              </div>
            </div>
          </div>

          {/* Expandable Comparison Matrix */}
          {showComparison && (
            <div className="mt-3 pt-3 border-t border-neutral-850 space-y-2 text-[11px] animate-fadeIn">
              <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider block">
                Free Tier Limits:
              </span>
              <ul className="space-y-1.5 text-neutral-400">
                <li className="flex items-center gap-1.5">✓ Today's single workout view</li>
                <li className="flex items-center gap-1.5">✓ Athlete Community feed & basic post creation</li>
                <li className="flex items-center gap-1.5 text-neutral-500">🔒 Calendar tab & date history locked</li>
                <li className="flex items-center gap-1.5 text-neutral-500">🔒 Performance Analytics deep charts locked</li>
                <li className="flex items-center gap-1.5 text-neutral-500">🔒 Custom sports drill scheduling locked</li>
              </ul>
            </div>
          )}
        </div>

        {/* Upgrade Action Button with Razorpay */}
        <button
          onClick={handleDirectRazorpayClick}
          disabled={isProcessing}
          className="w-full py-3.5 bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold font-display rounded-2xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl transition-all cursor-pointer disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4 fill-white" />
          <span>
            {isProcessing ? 'Processing via Razorpay...' : `Pay ₹${amountINR.toLocaleString('en-IN')} via Razorpay Gateway`}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>

        {/* Alternative Gateway Trigger */}
        <button
          type="button"
          onClick={() => setIsRazorpayOpen(true)}
          className="text-[11px] text-neutral-400 hover:text-white underline block mx-auto cursor-pointer"
        >
          Pay via UPI, Cards, NetBanking, or Wallet options
        </button>

        {onGoHome && (
          <button
            onClick={onGoHome}
            className="text-xs text-neutral-400 hover:text-white font-medium block mx-auto underline pt-1"
          >
            Back to Dashboard
          </button>
        )}

        {/* Razorpay Gateway Config */}
        <div className="border-t border-neutral-850 pt-2 text-left">
          <button
            type="button"
            onClick={() => setShowKeyConfig(!showKeyConfig)}
            className="text-[10px] font-mono text-neutral-400 hover:text-neutral-200 flex items-center justify-between w-full cursor-pointer py-1"
          >
            <span className="flex items-center gap-1">
              <Key className="w-3 h-3 text-neutral-400" />
              <span>Razorpay Key: {activeKeyId.slice(0, 10)}...</span>
            </span>
            <span className="text-blue-400">{showKeyConfig ? 'Hide' : 'Configure Key'}</span>
          </button>

          {showKeyConfig && (
            <div className="mt-2 p-2.5 bg-black/90 rounded-lg border border-neutral-800 space-y-2 text-xs">
              <div>
                <label className="text-[10px] font-mono text-neutral-400 block mb-1">
                  Razorpay Key ID (VITE_RAZORPAY_KEY_ID or rzp_test_...)
                </label>
                <input
                  type="text"
                  value={activeKeyId}
                  onChange={(e) => setActiveKeyId(e.target.value)}
                  placeholder="rzp_test_..."
                  className="w-full bg-neutral-900 border border-neutral-700 rounded p-1.5 text-xs text-white font-mono"
                />
              </div>
              <p className="text-[9px] text-neutral-400 leading-tight">
                Read automatically from environment <code className="text-neutral-300">VITE_RAZORPAY_KEY_ID</code> or customized for testing.
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-2 text-[10px] text-neutral-400 font-mono pt-1">
          <ShieldCheck className="w-3.5 h-3.5 text-neutral-400" />
          <span>Razorpay 256-Bit Encrypted • Cancel anytime in Profile</span>
        </div>
      </div>

      {/* Razorpay Modal Fallback */}
      <RazorpayModal
        isOpen={isRazorpayOpen}
        onClose={() => setIsRazorpayOpen(false)}
        userProfile={userProfile}
        billingPlan={billingCycle}
        onPaymentSuccess={() => handleSeamlessUpgrade()}
      />
    </div>
  );
};

