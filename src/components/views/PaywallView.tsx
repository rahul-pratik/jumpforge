<<<<<<< HEAD
import React, { useState, useEffect } from 'react';
import { UserProfile } from '../../type';
import { Crown, Check, Sparkles, Lock, ArrowRight, ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';
import { RazorpayModal } from '../modals/RazorpayModal';
import posthog from '../../lib/posthog';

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

  useEffect(() => {
    posthog.capture('paywall_viewed', { feature_name: featureName });
  }, [featureName]);

  const handlePaymentCompleted = () => {
    if (onUpgrade) {
      onUpgrade();
    } else if (userProfile && onUpdateProfile) {
      onUpdateProfile({
        ...userProfile,
        subscriptionStatus: 'Pro Athlete',
      });
    }
  };

  return (
    <div className="space-y-5 pb-24 pt-4 px-4 max-w-lg mx-auto animate-fadeIn">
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
            {featureDescription || `${featureName} requires a Pro Athlete subscription. Upgrade now to unlock full athletic schedules, exercise guides, and performance analytics.`}
          </p>
        </div>

        {/* Subscription Plan Switcher */}
        <div className="space-y-2 pt-2">
          <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider block">
            Select Billing Plan
          </span>

          <div className="grid grid-cols-2 gap-2.5">
            {/* Monthly Plan ($9.99 / mo) */}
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
                <span className="text-xl font-extrabold font-mono tracking-tight">$9.99</span>
                <span className="text-[10px] font-mono ml-1 opacity-80">/ month</span>
              </div>
              <p className="text-[10px] mt-1 opacity-70">Flexible monthly billing</p>
            </div>

            {/* Yearly Plan ($99.99 / yr) */}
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
                <span className="text-xl font-extrabold font-mono tracking-tight">$99.99</span>
                <span className="text-[10px] font-mono ml-1 opacity-80">/ year</span>
              </div>
              <p className="text-[10px] mt-1 opacity-70">Just ~$8.33 / month</p>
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
              className="text-[10px] font-mono text-white underline flex items-center gap-1"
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
                <strong className="text-white block font-semibold">Weekly Schedule Customization</strong>
                <span className="text-[11px] text-neutral-400">Design custom daily routines and periodized plyometric schedules</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-neutral-200">
              <div className="w-4 h-4 rounded-full bg-neutral-800 flex items-center justify-center text-white shrink-0 mt-0.5">
                <Check className="w-3 h-3 stroke-[2.5]" />
              </div>
              <div>
                <strong className="text-white block font-semibold">Full Exercise Catalog Procedures</strong>
                <span className="text-[11px] text-neutral-400">Step-by-step execution guides, biomechanics, & pro tips</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-neutral-200">
              <div className="w-4 h-4 rounded-full bg-neutral-800 flex items-center justify-center text-white shrink-0 mt-0.5">
                <Check className="w-3 h-3 stroke-[2.5]" />
              </div>
              <div>
                <strong className="text-white block font-semibold">Habits & Recovery Tracker</strong>
                <span className="text-[11px] text-neutral-400">Sleep quality targets and training consistency logging</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-neutral-200">
              <div className="w-4 h-4 rounded-full bg-neutral-800 flex items-center justify-center text-white shrink-0 mt-0.5">
                <Check className="w-3 h-3 stroke-[2.5]" />
              </div>
              <div>
                <strong className="text-white block font-semibold">Calendar & Progress Analytics</strong>
                <span className="text-[11px] text-neutral-400">Interactive vertical jump charts, personal bests, & history logs</span>
              </div>
            </div>
          </div>

          {/* Expandable Comparison Matrix */}
          {showComparison && (
            <div className="mt-3 pt-3 border-t border-neutral-850 space-y-2 text-[11px] animate-fadeIn">
              <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider block">
                Free Tier Included Features:
              </span>
              <ul className="space-y-1.5 text-neutral-300">
                <li className="flex items-center gap-1.5">✓ Today's Workout view & exercise completion checkboxes</li>
                <li className="flex items-center gap-1.5">✓ Exercise Catalog search & workout adding</li>
                <li className="flex items-center gap-1.5">✓ Athlete Community feed, post creator & comment replies</li>
                <li className="flex items-center gap-1.5">✓ Inches / CM units switcher & profile stats</li>
                <li className="flex items-center gap-1.5">✓ Badges tracking & Insta/WhatsApp Story card export</li>
              </ul>
            </div>
          )}
        </div>

        {/* Upgrade Action Button */}
        <button
          onClick={() => {
            posthog.capture('upgrade_initiated', {
              billing_cycle: billingCycle,
              plan_price_usd: billingCycle === 'monthly' ? 9.99 : 99.99,
            });
            setIsRazorpayOpen(true);
          }}
          className="w-full py-3.5 bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold font-display rounded-2xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4 fill-white" />
          <span>
            {billingCycle === 'monthly' ? 'Pay ₹799 / month via Razorpay' : 'Pay ₹7,999 / year via Razorpay'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>

        {onGoHome && (
          <button
            onClick={onGoHome}
            className="text-xs text-neutral-400 hover:text-white font-medium block mx-auto underline pt-1"
          >
            Back to Dashboard
          </button>
        )}

        <div className="flex items-center justify-center gap-2 text-[10px] text-neutral-400 font-mono pt-1">
          <ShieldCheck className="w-3.5 h-3.5 text-neutral-400" />
          <span>Razorpay 256-Bit Encrypted • Cancel anytime in Profile</span>
        </div>
      </div>

      {/* Razorpay Gateway Checkout Sheet */}
      <RazorpayModal
        isOpen={isRazorpayOpen}
        onClose={() => setIsRazorpayOpen(false)}
        userProfile={userProfile}
        billingPlan={billingCycle}
        onPaymentSuccess={handlePaymentCompleted}
      />
    </div>
  );
=======
import React, { useState } from 'react';
import { UserProfile } from '../../type';
import { Crown, Check, Sparkles, Lock, ArrowRight, ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';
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

  const handlePaymentCompleted = () => {
    if (onUpgrade) {
      onUpgrade();
    } else if (userProfile && onUpdateProfile) {
      onUpdateProfile({
        ...userProfile,
        subscriptionStatus: 'Pro Athlete',
      });
    }
  };

  return (
    <div className="space-y-5 pb-24 pt-4 px-4 max-w-lg mx-auto animate-fadeIn">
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
            {featureDescription || `${featureName} requires a Pro Athlete subscription. Upgrade now to unlock full athletic schedules, exercise guides, and performance analytics.`}
          </p>
        </div>

        {/* Subscription Plan Switcher */}
        <div className="space-y-2 pt-2">
          <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider block">
            Select Billing Plan
          </span>

          <div className="grid grid-cols-2 gap-2.5">
            {/* Monthly Plan ($9.99 / mo) */}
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
                <span className="text-xl font-extrabold font-mono tracking-tight">$9.99</span>
                <span className="text-[10px] font-mono ml-1 opacity-80">/ month</span>
              </div>
              <p className="text-[10px] mt-1 opacity-70">Flexible monthly billing</p>
            </div>

            {/* Yearly Plan ($99.99 / yr) */}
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
                <span className="text-xl font-extrabold font-mono tracking-tight">$99.99</span>
                <span className="text-[10px] font-mono ml-1 opacity-80">/ year</span>
              </div>
              <p className="text-[10px] mt-1 opacity-70">Just ~$8.33 / month</p>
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
              className="text-[10px] font-mono text-white underline flex items-center gap-1"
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
                <strong className="text-white block font-semibold">Weekly Schedule Customization</strong>
                <span className="text-[11px] text-neutral-400">Design custom daily routines and periodized plyometric schedules</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-neutral-200">
              <div className="w-4 h-4 rounded-full bg-neutral-800 flex items-center justify-center text-white shrink-0 mt-0.5">
                <Check className="w-3 h-3 stroke-[2.5]" />
              </div>
              <div>
                <strong className="text-white block font-semibold">Full Exercise Catalog Procedures</strong>
                <span className="text-[11px] text-neutral-400">Step-by-step execution guides, biomechanics, & pro tips</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-neutral-200">
              <div className="w-4 h-4 rounded-full bg-neutral-800 flex items-center justify-center text-white shrink-0 mt-0.5">
                <Check className="w-3 h-3 stroke-[2.5]" />
              </div>
              <div>
                <strong className="text-white block font-semibold">Habits & Recovery Tracker</strong>
                <span className="text-[11px] text-neutral-400">Sleep quality targets and training consistency logging</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-neutral-200">
              <div className="w-4 h-4 rounded-full bg-neutral-800 flex items-center justify-center text-white shrink-0 mt-0.5">
                <Check className="w-3 h-3 stroke-[2.5]" />
              </div>
              <div>
                <strong className="text-white block font-semibold">Calendar & Progress Analytics</strong>
                <span className="text-[11px] text-neutral-400">Interactive vertical jump charts, personal bests, & history logs</span>
              </div>
            </div>
          </div>

          {/* Expandable Comparison Matrix */}
          {showComparison && (
            <div className="mt-3 pt-3 border-t border-neutral-850 space-y-2 text-[11px] animate-fadeIn">
              <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider block">
                Free Tier Included Features:
              </span>
              <ul className="space-y-1.5 text-neutral-300">
                <li className="flex items-center gap-1.5">✓ Today's Workout view & exercise completion checkboxes</li>
                <li className="flex items-center gap-1.5">✓ Exercise Catalog search & workout adding</li>
                <li className="flex items-center gap-1.5">✓ Athlete Community feed, post creator & comment replies</li>
                <li className="flex items-center gap-1.5">✓ Inches / CM units switcher & profile stats</li>
                <li className="flex items-center gap-1.5">✓ Badges tracking & Insta/WhatsApp Story card export</li>
              </ul>
            </div>
          )}
        </div>

        {/* Upgrade Action Button */}
        <button
          onClick={() => setIsRazorpayOpen(true)}
          className="w-full py-3.5 bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold font-display rounded-2xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4 fill-white" />
          <span>
            {billingCycle === 'monthly' ? 'Pay ₹799 / month via Razorpay' : 'Pay ₹7,999 / year via Razorpay'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>

        {onGoHome && (
          <button
            onClick={onGoHome}
            className="text-xs text-neutral-400 hover:text-white font-medium block mx-auto underline pt-1"
          >
            Back to Dashboard
          </button>
        )}

        <div className="flex items-center justify-center gap-2 text-[10px] text-neutral-400 font-mono pt-1">
          <ShieldCheck className="w-3.5 h-3.5 text-neutral-400" />
          <span>Razorpay 256-Bit Encrypted • Cancel anytime in Profile</span>
        </div>
      </div>

      {/* Razorpay Gateway Checkout Sheet */}
      <RazorpayModal
        isOpen={isRazorpayOpen}
        onClose={() => setIsRazorpayOpen(false)}
        userProfile={userProfile}
        billingPlan={billingCycle}
        onPaymentSuccess={handlePaymentCompleted}
      />
    </div>
  );
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
};