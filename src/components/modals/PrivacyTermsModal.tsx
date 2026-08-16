<<<<<<< HEAD
import React, { useState } from 'react';
import { Shield, FileText, X, Check } from 'lucide-react';

interface PrivacyTermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'privacy' | 'terms';
}

export const PrivacyTermsModal: React.FC<PrivacyTermsModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'privacy',
}) => {
  const [activeTab, setActiveTab] = useState<'privacy' | 'terms'>(initialTab);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-neutral-950 border border-neutral-800 w-full max-w-lg rounded-2xl shadow-2xl relative text-white flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 border-b border-neutral-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center font-bold">
              <Shield className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-sm font-bold font-display uppercase tracking-wider">
                Legal & Governance
              </h2>
              <p className="text-[11px] text-neutral-400">
                Privacy Policy and Terms & Conditions
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-neutral-900 bg-neutral-900/50 p-1 gap-1">
          <button
            onClick={() => setActiveTab('privacy')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'privacy'
                ? 'bg-white text-black font-bold shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Privacy Policy</span>
          </button>
          <button
            onClick={() => setActiveTab('terms')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'terms'
                ? 'bg-white text-black font-bold shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Terms & Conditions</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs text-neutral-300 leading-relaxed font-sans">
          {activeTab === 'privacy' ? (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white font-display uppercase tracking-wide">
                JumpForge Athlete Privacy Policy
              </h3>
              <p className="text-neutral-400 text-[11px]">Last Updated: August 2026</p>

              <div className="space-y-2">
                <h4 className="font-semibold text-white text-xs">1. Performance Data Collection</h4>
                <p>
                  JumpForge collects jump metrics (standing vertical, running vertical, standing broad, and approach broad jump values), physical biometrics (height, weight, age, BMI), and athlete logs strictly for local analytics and training progression modeling.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-white text-xs">2. Storage & Security</h4>
                <p>
                  Your performance data is stored securely using local storage persistence and server-side encryption. We do not sell, license, or share individual jump test metrics or biometric information with third-party advertisers.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-white text-xs">3. Community Posts</h4>
                <p>
                  Information shared publicly in the Community tab (such as milestone posts, metric badges, and comments) is visible to other JumpForge athletes. You may delete your logs or community posts at any time.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-white text-xs">4. Your Data Rights</h4>
                <p>
                  You retain full ownership of your physical training records. You can reset, calibrate, or delete all stored data from the Profile tab whenever you choose.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white font-display uppercase tracking-wide">
                JumpForge Terms of Service
              </h3>
              <p className="text-neutral-400 text-[11px]">Last Updated: August 2026</p>

              <div className="space-y-2">
                <h4 className="font-semibold text-white text-xs">1. Athletic & Health Disclaimer</h4>
                <p>
                  JumpForge is a training tracking and analytics tool. Plyometric exercises, maximal vertical jump testing, and high-impact training carry inherent physical risks. Consult a qualified sports medicine physician or athletic trainer before undertaking high-intensity explosive training programs.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-white text-xs">2. User Responsibilities</h4>
                <p>
                  Athletes are responsible for maintaining accurate test logs and executing jump tests in safe environments with appropriate footwear, landing surfaces, and warmup protocols.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-white text-xs">3. Account & Subscription</h4>
                <p>
                  Pro Athlete subscription features grant access to advanced trend visualizations and training modules. Subscriptions may be modified or cancelled in the Profile settings menu.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-white text-xs">4. Modifications to Service</h4>
                <p>
                  JumpForge continuously updates athletic tracking metrics and features to ensure optimal sports performance tracking.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-neutral-900 bg-neutral-950 flex justify-between items-center gap-3">
          <span className="text-[10px] text-neutral-400 font-mono">
            JumpForge Sports Performance
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-white text-black font-bold rounded-xl text-xs hover:bg-neutral-200 transition-colors flex items-center gap-1.5"
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            <span>I Understand</span>
          </button>
        </div>
      </div>
    </div>
  );
=======
import React, { useState } from 'react';
import { Shield, FileText, X, Check } from 'lucide-react';

interface PrivacyTermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'privacy' | 'terms';
}

export const PrivacyTermsModal: React.FC<PrivacyTermsModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'privacy',
}) => {
  const [activeTab, setActiveTab] = useState<'privacy' | 'terms'>(initialTab);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-neutral-950 border border-neutral-800 w-full max-w-lg rounded-2xl shadow-2xl relative text-white flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 border-b border-neutral-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center font-bold">
              <Shield className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-sm font-bold font-display uppercase tracking-wider">
                Legal & Governance
              </h2>
              <p className="text-[11px] text-neutral-400">
                Privacy Policy and Terms & Conditions
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-neutral-900 bg-neutral-900/50 p-1 gap-1">
          <button
            onClick={() => setActiveTab('privacy')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'privacy'
                ? 'bg-white text-black font-bold shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Privacy Policy</span>
          </button>
          <button
            onClick={() => setActiveTab('terms')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'terms'
                ? 'bg-white text-black font-bold shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Terms & Conditions</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs text-neutral-300 leading-relaxed font-sans">
          {activeTab === 'privacy' ? (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white font-display uppercase tracking-wide">
                JumpForge Athlete Privacy Policy
              </h3>
              <p className="text-neutral-400 text-[11px]">Last Updated: August 2026</p>

              <div className="space-y-2">
                <h4 className="font-semibold text-white text-xs">1. Performance Data Collection</h4>
                <p>
                  JumpForge collects jump metrics (standing vertical, running vertical, standing broad, and approach broad jump values), physical biometrics (height, weight, age, BMI), and athlete logs strictly for local analytics and training progression modeling.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-white text-xs">2. Storage & Security</h4>
                <p>
                  Your performance data is stored securely using local storage persistence and server-side encryption. We do not sell, license, or share individual jump test metrics or biometric information with third-party advertisers.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-white text-xs">3. Community Posts</h4>
                <p>
                  Information shared publicly in the Community tab (such as milestone posts, metric badges, and comments) is visible to other JumpForge athletes. You may delete your logs or community posts at any time.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-white text-xs">4. Your Data Rights</h4>
                <p>
                  You retain full ownership of your physical training records. You can reset, calibrate, or delete all stored data from the Profile tab whenever you choose.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white font-display uppercase tracking-wide">
                JumpForge Terms of Service
              </h3>
              <p className="text-neutral-400 text-[11px]">Last Updated: August 2026</p>

              <div className="space-y-2">
                <h4 className="font-semibold text-white text-xs">1. Athletic & Health Disclaimer</h4>
                <p>
                  JumpForge is a training tracking and analytics tool. Plyometric exercises, maximal vertical jump testing, and high-impact training carry inherent physical risks. Consult a qualified sports medicine physician or athletic trainer before undertaking high-intensity explosive training programs.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-white text-xs">2. User Responsibilities</h4>
                <p>
                  Athletes are responsible for maintaining accurate test logs and executing jump tests in safe environments with appropriate footwear, landing surfaces, and warmup protocols.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-white text-xs">3. Account & Subscription</h4>
                <p>
                  Pro Athlete subscription features grant access to advanced trend visualizations and training modules. Subscriptions may be modified or cancelled in the Profile settings menu.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-white text-xs">4. Modifications to Service</h4>
                <p>
                  JumpForge continuously updates athletic tracking metrics and features to ensure optimal sports performance tracking.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-neutral-900 bg-neutral-950 flex justify-between items-center gap-3">
          <span className="text-[10px] text-neutral-400 font-mono">
            JumpForge Sports Performance
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-white text-black font-bold rounded-xl text-xs hover:bg-neutral-200 transition-colors flex items-center gap-1.5"
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            <span>I Understand</span>
          </button>
        </div>
      </div>
    </div>
  );
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
};