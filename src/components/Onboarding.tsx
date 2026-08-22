import React, { useState } from 'react';
import { UserProfile, ExperienceLevel, JumpMetricType, JumpRecord } from '../type';
import { METRIC_LABELS } from '../data/initialData';
import { calculateBMI } from '../utils/storage';
import { Check, ArrowRight, ArrowLeft, Activity, ShieldCheck } from 'lucide-react';
import { SportSelector } from './SportSelector';

interface OnboardingProps {
  initialProfile: UserProfile;
  onComplete: (profile: UserProfile, initialJumpRecords: JumpRecord[]) => void;
  onCancel?: () => void;
  onOpenPrivacyTerms?: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({
  initialProfile,
  onComplete,
  onCancel,
  onOpenPrivacyTerms,
}) => {
  const [step, setStep] = useState<number>(1);

  // Form State
  const [name, setName] = useState<string>(initialProfile.name || '');
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('imperial');
  const [age, setAge] = useState<string>(
    initialProfile.age ? String(initialProfile.age) : '23'
  );
  const [height, setHeight] = useState<string>(
    initialProfile.height
      ? unitSystem === 'imperial'
        ? String(Math.round(initialProfile.height / 2.54))
        : String(initialProfile.height)
      : '74'
  );
  const [weight, setWeight] = useState<string>(
    initialProfile.weight
      ? unitSystem === 'imperial'
        ? String(Math.round(initialProfile.weight / 0.453592))
        : String(initialProfile.weight)
      : '185'
  );
  const [sports, setSports] = useState<string[]>(
    initialProfile.sports && initialProfile.sports.length > 0
      ? initialProfile.sports
      : initialProfile.sport
      ? initialProfile.sport.split(',').map((s) => s.trim()).filter(Boolean)
      : ['Basketball']
  );
  const [sport, setSport] = useState<string>(initialProfile.sport || 'Basketball');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Intermediate');

  // Selected Metrics State
  const [selectedMetrics, setSelectedMetrics] = useState<JumpMetricType[]>([
    'standingVert',
    'runningVert',
    'standingHoriz',
  ]);

  // Baseline Measurements State
  const [baselineStandingVert, setBaselineStandingVert] = useState<string>('28.5');
  const [baselineRunningVert, setBaselineRunningVert] = useState<string>('33.0');
  const [baselineStandingHoriz, setBaselineStandingHoriz] = useState<string>('102.0');
  const [baselineRunningHoriz, setBaselineRunningHoriz] = useState<string>('118.0');

  // Calculated BMI
  const numHeight = parseFloat(height) || 0;
  const numWeight = parseFloat(weight) || 0;
  const heightInCm = unitSystem === 'imperial' ? numHeight * 2.54 : numHeight;
  const weightInKg = unitSystem === 'imperial' ? numWeight * 0.453592 : numWeight;
  const calculatedBmi = calculateBMI(heightInCm, weightInKg);

  const handleUnitSystemToggle = (newSystem: 'metric' | 'imperial') => {
    if (newSystem === unitSystem) return;
    const curH = parseFloat(height) || 0;
    const curW = parseFloat(weight) || 0;
    if (newSystem === 'metric') {
      setHeight(curH > 0 ? String(Math.round(curH * 2.54)) : '188');
      setWeight(curW > 0 ? String(Math.round(curW * 0.453592)) : '84');
    } else {
      setHeight(curH > 0 ? String(Math.round(curH / 2.54)) : '74');
      setWeight(curW > 0 ? String(Math.round(curW / 0.453592)) : '185');
    }
    setUnitSystem(newSystem);
  };

  const toggleMetric = (metric: JumpMetricType) => {
    if (selectedMetrics.includes(metric)) {
      if (selectedMetrics.length > 1) {
        setSelectedMetrics(selectedMetrics.filter((m) => m !== metric));
      }
    } else {
      setSelectedMetrics([...selectedMetrics, metric]);
    }
  };

  const handleFinish = () => {
    const isNone = sports.length === 0 || sports.some(s => s.toLowerCase().includes('none') || s.toLowerCase().includes('pure vertical'));
    const finalSports = isNone ? [] : sports;
    const finalSportString = isNone ? 'None (Pure Vertical & Fitness)' : sports.join(', ');

    const parsedAge = Math.max(1, parseInt(age, 10) || 23);

    const finalProfile: UserProfile = {
      ...initialProfile,
      name: name.trim() || 'Athlete',
      age: parsedAge,
      height: Math.round(heightInCm) || 185,
      weight: Math.round(weightInKg) || 80,
      sport: finalSportString,
      sports: finalSports,
      experienceLevel,
      bmi: calculatedBmi > 0 ? calculatedBmi : 23.5,
      unitSystem,
      selectedMetrics,
      subscriptionStatus: initialProfile.subscriptionStatus || 'Free Tier',
      isOnboarded: true,
      createdAt: new Date().toISOString().split('T')[0],
    };

    // Construct baseline records
    const todayStr = new Date().toISOString().split('T')[0];
    const timestamp = Date.now();
    const newRecords: JumpRecord[] = [];

    if (selectedMetrics.includes('standingVert') && baselineStandingVert) {
      newRecords.push({
        id: `init-sv-${timestamp}-${Math.random().toString(36).substring(2, 6)}`,
        date: todayStr,
        metricType: 'standingVert',
        value: parseFloat(baselineStandingVert) || 28.0,
        notes: 'Initial onboarding baseline',
        isPersonalBest: true,
      });
    }
    if (selectedMetrics.includes('runningVert') && baselineRunningVert) {
      newRecords.push({
        id: `init-rv-${timestamp}-${Math.random().toString(36).substring(2, 6)}`,
        date: todayStr,
        metricType: 'runningVert',
        value: parseFloat(baselineRunningVert) || 32.0,
        notes: 'Initial onboarding baseline',
        isPersonalBest: true,
      });
    }
    if (selectedMetrics.includes('standingHoriz') && baselineStandingHoriz) {
      newRecords.push({
        id: `init-sh-${timestamp}-${Math.random().toString(36).substring(2, 6)}`,
        date: todayStr,
        metricType: 'standingHoriz',
        value: parseFloat(baselineStandingHoriz) || 100.0,
        notes: 'Initial onboarding baseline',
        isPersonalBest: true,
      });
    }
    if (selectedMetrics.includes('runningHoriz') && baselineRunningHoriz) {
      newRecords.push({
        id: `init-rh-${timestamp}-${Math.random().toString(36).substring(2, 6)}`,
        date: todayStr,
        metricType: 'runningHoriz',
        value: parseFloat(baselineRunningHoriz) || 115.0,
        notes: 'Initial onboarding baseline',
        isPersonalBest: true,
      });
    }

    onComplete(finalProfile, newRecords);
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-between p-4 sm:p-6 max-w-md mx-auto">
      {/* Top Header */}
      <div>
        <div className="flex items-center justify-between py-2 mb-4 border-b border-neutral-900">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-white text-black font-black flex items-center justify-center rounded text-xs">
              JF
            </div>
            <span className="font-display font-bold text-sm tracking-wider uppercase">JUMPFORGE</span>
          </div>
          <div className="flex items-center gap-2">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-neutral-800 bg-neutral-900 text-xs font-semibold text-neutral-300 hover:text-white hover:border-neutral-700 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to App</span>
              </button>
            )}
            <div className="text-xs text-neutral-400 font-mono">
              <span>STEP {step} OF 3</span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-neutral-900 h-1 rounded-full mb-6 overflow-hidden">
          <div
            className="bg-white h-full transition-all duration-300 ease-out"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        {/* STEP 1: Athlete Details */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-xl font-bold font-display text-white tracking-tight">Athlete Profile Setup</h1>
              <p className="text-xs text-neutral-400 mt-1">
                Calibrate JumpForge for your physical stats and primary sport.
              </p>
            </div>

            {/* Units Selector */}
            <div className="flex items-center justify-between p-1 bg-neutral-900 border border-neutral-800 rounded-lg text-xs font-medium">
              <button
                type="button"
                onClick={() => handleUnitSystemToggle('imperial')}
                className={`flex-1 py-1.5 rounded-md text-center transition-all ${
                  unitSystem === 'imperial' ? 'bg-white text-black font-semibold' : 'text-neutral-400'
                }`}
              >
                Imperial (in / lbs)
              </button>
              <button
                type="button"
                onClick={() => handleUnitSystemToggle('metric')}
                className={`flex-1 py-1.5 rounded-md text-center transition-all ${
                  unitSystem === 'metric' ? 'bg-white text-black font-semibold' : 'text-neutral-400'
                }`}
              >
                Metric (cm / kg)
              </button>
            </div>

            {/* Form Fields */}
            <div className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
                    Athlete Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex Vance"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
                    Age
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={age}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '' || /^\d+$/.test(val)) {
                        setAge(val);
                      }
                    }}
                    placeholder="23"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white transition-colors font-mono"
                  />
                </div>
              </div>

              {/* Primary Sport Selection - Structured List */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                    Select Your Sport(s) or None
                  </label>
                  <span className="text-[10px] font-mono text-neutral-400">
                    Pick 1+, or None
                  </span>
                </div>
                <SportSelector
                  selectedSports={sports}
                  onSelectSports={(selectedList) => {
                    setSports(selectedList);
                    setSport(selectedList.join(', '));
                  }}
                  selectedSport={sport}
                  onSelectSport={(selectedSportName) => setSport(selectedSportName)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
                    Height ({unitSystem === 'imperial' ? 'inches' : 'cm'})
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={height}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '' || /^\d*\.?\d*$/.test(val)) {
                        setHeight(val);
                      }
                    }}
                    placeholder={unitSystem === 'imperial' ? '74 (6 ft 2 in)' : '188'}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white transition-colors font-mono"
                  />
                  {unitSystem === 'imperial' && numHeight > 0 && (
                    <span className="text-[10px] text-neutral-400 mt-0.5 block font-mono">
                      ≈ {Math.floor(numHeight / 12)} ft {Math.round(numHeight % 12)} in
                    </span>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
                    Weight ({unitSystem === 'imperial' ? 'lbs' : 'kg'})
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={weight}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '' || /^\d*\.?\d*$/.test(val)) {
                        setWeight(val);
                      }
                    }}
                    placeholder={unitSystem === 'imperial' ? '185' : '84'}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-white transition-colors font-mono"
                  />
                </div>
              </div>

              {/* Instant BMI Calculation Display */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-neutral-800 flex items-center justify-center text-white">
                    <Activity className="w-4 h-4 stroke-[2]" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-neutral-200 block uppercase tracking-wider">
                      Calculated BMI
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      Optimal athletic range: 18.5 – 24.9
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xl font-bold font-mono text-white">
                    {calculatedBmi > 0 ? calculatedBmi : '--'}
                  </span>
                </div>
              </div>

              {/* Experience Level */}
              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2">
                  Experience Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Beginner', 'Intermediate', 'Advanced'] as ExperienceLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setExperienceLevel(lvl)}
                      className={`py-2 px-2 rounded-lg border text-xs font-semibold transition-all ${
                        experienceLevel === lvl
                          ? 'bg-white text-black border-white'
                          : 'bg-neutral-950 text-neutral-400 border-neutral-800 hover:border-neutral-700'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Metrics Selection */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-xl font-bold font-display text-white tracking-tight">Select Jump Metrics</h1>
              <p className="text-xs text-neutral-400 mt-1">
                Choose which jump movements you want to record and track in your athlete log.
              </p>
            </div>

            <div className="space-y-3">
              {(Object.keys(METRIC_LABELS) as JumpMetricType[]).map((mKey) => {
                const isSelected = selectedMetrics.includes(mKey);
                const info = METRIC_LABELS[mKey];

                return (
                  <div
                    key={mKey}
                    onClick={() => toggleMetric(mKey)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? 'bg-neutral-900 border-white text-white'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded flex items-center justify-center mt-0.5 border transition-colors ${
                        isSelected ? 'bg-white border-white text-black' : 'border-neutral-700 bg-black'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-white font-display">{info.name}</span>
                        <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300">
                          {info.unit}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-1 leading-relaxed">{info.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: Initial Baselines */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-xl font-bold font-display text-white tracking-tight">Recent Jump Stats</h1>
              <p className="text-xs text-neutral-400 mt-1">
                Enter your most recent jump performances to kickstart your progress charts.
              </p>
            </div>

            <div className="space-y-3.5">
              {selectedMetrics.includes('standingVert') && (
                <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3.5">
                  <label className="block text-xs font-bold text-white uppercase tracking-wider mb-1">
                    Standing Vertical Height (inches)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={baselineStandingVert}
                    onChange={(e) => setBaselineStandingVert(e.target.value)}
                    placeholder="e.g. 28.5"
                    className="w-full bg-black border border-neutral-800 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-white"
                  />
                </div>
              )}

              {selectedMetrics.includes('runningVert') && (
                <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3.5">
                  <label className="block text-xs font-bold text-white uppercase tracking-wider mb-1">
                    Running Vertical Height (inches)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={baselineRunningVert}
                    onChange={(e) => setBaselineRunningVert(e.target.value)}
                    placeholder="e.g. 33.0"
                    className="w-full bg-black border border-neutral-800 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-white"
                  />
                </div>
              )}

              {selectedMetrics.includes('standingHoriz') && (
                <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3.5">
                  <label className="block text-xs font-bold text-white uppercase tracking-wider mb-1">
                    Standing Broad Distance (inches)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={baselineStandingHoriz}
                    onChange={(e) => setBaselineStandingHoriz(e.target.value)}
                    placeholder="e.g. 102.0 (8ft 6in)"
                    className="w-full bg-black border border-neutral-800 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-white"
                  />
                </div>
              )}

              {selectedMetrics.includes('runningHoriz') && (
                <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3.5">
                  <label className="block text-xs font-bold text-white uppercase tracking-wider mb-1">
                    Running Horizontal Distance (inches)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={baselineRunningHoriz}
                    onChange={(e) => setBaselineRunningHoriz(e.target.value)}
                    placeholder="e.g. 118.0"
                    className="w-full bg-black border border-neutral-800 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-white"
                  />
                </div>
              )}

              <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-400 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-white flex-shrink-0" />
                <span>You can log or calibrate new jump tests anytime in your Profile or Progress tab.</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action Navigation */}
      <div className="pt-4 border-t border-neutral-900 space-y-3 mt-4">
        <div className="flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-neutral-800 bg-neutral-950 text-neutral-300 text-xs font-semibold hover:border-neutral-700"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          ) : onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-neutral-800 bg-neutral-950 text-neutral-300 text-xs font-semibold hover:border-neutral-700"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Cancel / Back to App</span>
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all shadow-sm ml-auto"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all shadow-md ml-auto"
            >
              <span>Forge Profile & Launch</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          )}
        </div>

        {/* Privacy & Terms link */}
        {onOpenPrivacyTerms && (
          <div className="text-center pt-1">
            <button
              type="button"
              onClick={onOpenPrivacyTerms}
              className="text-[10px] text-neutral-400 hover:text-white underline font-mono"
            >
              Privacy Policy & Terms & Conditions
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
