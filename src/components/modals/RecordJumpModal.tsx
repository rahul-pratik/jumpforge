<<<<<<< HEAD
import React, { useState, useEffect } from 'react';
import { JumpMetricType, JumpRecord } from '../../type';
import { METRIC_LABELS } from '../../data/initialData';
import { convertToInches, JumpUnit, INCHES_TO_CM } from '../../utils/units';
import { X, Trophy, Save, ArrowLeft, Check, AlertCircle } from 'lucide-react';

interface RecordJumpModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedMetrics?: JumpMetricType[];
  onSave: (record: JumpRecord) => void;
  defaultUnit?: JumpUnit;
  onToggleUnit?: (unit: JumpUnit) => void;
}

const AVAILABLE_METRICS: JumpMetricType[] = [
  'standingVert',
  'runningVert',
  'standingHoriz',
  'runningHoriz',
];

export const RecordJumpModal: React.FC<RecordJumpModalProps> = ({
  isOpen,
  onClose,
  selectedMetrics = ['standingVert'],
  onSave,
  defaultUnit = 'in',
  onToggleUnit,
}) => {
  const [unit, setUnit] = useState<JumpUnit>(defaultUnit);

  // Filter valid metrics safely
  const getInitialActiveMetrics = (): JumpMetricType[] => {
    if (selectedMetrics && Array.isArray(selectedMetrics) && selectedMetrics.length > 0) {
      const valid = selectedMetrics.filter((m) =>
        AVAILABLE_METRICS.includes(m as JumpMetricType)
      ) as JumpMetricType[];
      if (valid.length > 0) return valid;
    }
    return ['standingVert'];
  };

  const [activeMetrics, setActiveMetrics] = useState<JumpMetricType[]>(getInitialActiveMetrics);

  const getDefaultValues = (currentUnit: JumpUnit): Record<JumpMetricType, string> => ({
    standingVert: currentUnit === 'cm' ? '76.0' : '30.0',
    runningVert: currentUnit === 'cm' ? '86.5' : '34.0',
    standingHoriz: currentUnit === 'cm' ? '260.0' : '102.0',
    runningHoriz: currentUnit === 'cm' ? '305.0' : '120.0',
  });

  const [metricValues, setMetricValues] = useState<Record<JumpMetricType, string>>(() =>
    getDefaultValues(defaultUnit)
  );

  const [date, setDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState<string>('');
  const [validationError, setValidationError] = useState<string>('');

  // Re-sync initial state when modal is opened
  useEffect(() => {
    if (isOpen) {
      setUnit(defaultUnit);
      setActiveMetrics(getInitialActiveMetrics());
      setMetricValues(getDefaultValues(defaultUnit));
      setDate(new Date().toISOString().split('T')[0]);
      setNotes('');
      setValidationError('');
    }
  }, [isOpen, defaultUnit, selectedMetrics]);

  if (!isOpen) return null;

  // Handle switching units inside modal
  const handleUnitToggle = (newUnit: JumpUnit) => {
    if (newUnit === unit) return;
    const updatedValues: Record<JumpMetricType, string> = { ...metricValues };
    AVAILABLE_METRICS.forEach((mKey) => {
      const num = parseFloat(metricValues[mKey]);
      if (!isNaN(num) && num > 0) {
        if (newUnit === 'cm') {
          updatedValues[mKey] = (num * INCHES_TO_CM).toFixed(1);
        } else {
          updatedValues[mKey] = (num / INCHES_TO_CM).toFixed(1);
        }
      }
    });
    setMetricValues(updatedValues);
    setUnit(newUnit);
    if (onToggleUnit) {
      onToggleUnit(newUnit);
    }
  };

  const toggleMetric = (mKey: JumpMetricType) => {
    setValidationError('');
    if (activeMetrics.includes(mKey)) {
      if (activeMetrics.length > 1) {
        setActiveMetrics(activeMetrics.filter((m) => m !== mKey));
      }
    } else {
      setActiveMetrics([...activeMetrics, mKey]);
    }
  };

  const handleValueChange = (mKey: JumpMetricType, val: string) => {
    setValidationError('');
    setMetricValues((prev) => ({ ...prev, [mKey]: val }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    let savedCount = 0;
    const validRecords: JumpRecord[] = [];

    activeMetrics.forEach((mKey) => {
      const valStr = metricValues[mKey];
      const numVal = parseFloat(valStr);
      if (!isNaN(numVal) && numVal > 0) {
        // Convert to standard inches if input was entered in cm
        const valueInInches = convertToInches(numVal, unit);
        const metricName = METRIC_LABELS[mKey]?.short || mKey;
        const newRecord: JumpRecord = {
          id: 'jump-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7) + '-' + mKey,
          date: date || new Date().toISOString().split('T')[0],
          metricType: mKey,
          value: Number(valueInInches.toFixed(2)),
          notes: notes.trim() || `Recorded ${metricName} test session`,
        };
        validRecords.push(newRecord);
        savedCount++;
      }
    });

    if (savedCount === 0) {
      setValidationError('Please enter a valid jump score (> 0) for at least one active test.');
      return;
    }

    // Save all recorded jump metrics
    validRecords.forEach((record) => onSave(record));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-neutral-950 border border-neutral-800 w-full max-w-md rounded-2xl p-5 shadow-2xl relative text-white max-h-[90vh] overflow-y-auto">
        {/* Top Header with Back button */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-900">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1 text-xs font-semibold text-neutral-300 hover:text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <div className="w-7 h-7 rounded-lg bg-white text-black flex items-center justify-center font-bold ml-1">
              <Trophy className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-sm font-bold font-display uppercase tracking-wider">Track Test Session</h2>
              <p className="text-[10px] text-neutral-400 font-mono">Record jump metrics</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {validationError && (
          <div className="mt-3 p-2.5 bg-rose-950/50 border border-rose-800/80 rounded-xl text-xs text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{validationError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Step 1: Select which jump types to record today */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
              Select Jump Tests to Record
            </label>
            <p className="text-[11px] text-neutral-400 mb-2">
              Check the tests you completed today. Inputs will appear for selected metrics.
            </p>

            <div className="grid grid-cols-2 gap-2">
              {AVAILABLE_METRICS.map((mKey) => {
                const isSelected = activeMetrics.includes(mKey);
                const info = METRIC_LABELS[mKey];
                return (
                  <button
                    key={mKey}
                    type="button"
                    onClick={() => toggleMetric(mKey)}
                    className={`p-2.5 rounded-xl border text-xs text-left transition-all flex items-center gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-neutral-900 border-white text-white font-semibold'
                        : 'bg-black text-neutral-400 border-neutral-850 hover:border-neutral-700'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center border text-black transition-colors ${
                        isSelected ? 'bg-white border-white' : 'border-neutral-700 bg-neutral-900'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span className="truncate text-xs font-display">{info?.short || mKey}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Input fields for selected metrics */}
          <div className="space-y-3 pt-1 border-t border-neutral-900">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-neutral-300 uppercase tracking-wider block font-display">
                Enter Results ({activeMetrics.length} Tests)
              </span>

              {/* Measurement Unit Switch Button */}
              <div className="flex items-center bg-black border border-neutral-800 rounded-lg p-0.5 text-[10px] font-mono">
                <button
                  type="button"
                  onClick={() => handleUnitToggle('in')}
                  className={`px-2 py-0.5 rounded transition-colors font-bold cursor-pointer ${
                    unit === 'in' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  INCHES (in)
                </button>
                <button
                  type="button"
                  onClick={() => handleUnitToggle('cm')}
                  className={`px-2 py-0.5 rounded transition-colors font-bold cursor-pointer ${
                    unit === 'cm' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  CM (cm)
                </button>
              </div>
            </div>

            {activeMetrics.map((mKey) => {
              const info = METRIC_LABELS[mKey];
              const unitLabel = unit === 'cm' ? 'cm' : 'in';
              return (
                <div key={mKey} className="bg-neutral-900/70 border border-neutral-850 rounded-xl p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-white uppercase tracking-wider font-display">
                      {info?.name || mKey}
                    </label>
                    <span className="text-[10px] font-mono text-neutral-400 uppercase">
                      {unitLabel}
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      step={unit === 'cm' ? '0.1' : '0.1'}
                      value={metricValues[mKey] ?? ''}
                      onChange={(e) => handleValueChange(mKey, e.target.value)}
                      placeholder="0.0"
                      className="w-full bg-black border border-neutral-800 rounded-lg px-3 py-2 text-xl font-mono font-bold text-white focus:outline-none focus:border-white transition-colors"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-neutral-400 font-bold">
                      {unitLabel}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Test Date */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
              Test Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-black border border-neutral-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-white font-mono"
            />
          </div>

          {/* Session Notes */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
              Session Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Explosive penultimate step, high CNS readiness"
              className="w-full bg-black border border-neutral-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-white"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-neutral-800 bg-neutral-900 text-xs font-semibold text-neutral-300 hover:border-neutral-700 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back / Cancel</span>
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4 stroke-[2.5]" />
              <span>Save Record{activeMetrics.length > 1 ? 's' : ''}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
=======
import React, { useState, useEffect } from 'react';
import { JumpMetricType, JumpRecord } from '../../type';
import { METRIC_LABELS } from '../../data/initialData';
import { convertToInches, JumpUnit, INCHES_TO_CM } from '../../utils/units';
import { X, Trophy, Save, ArrowLeft, Check, AlertCircle } from 'lucide-react';

interface RecordJumpModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedMetrics?: JumpMetricType[];
  onSave: (record: JumpRecord) => void;
  defaultUnit?: JumpUnit;
  onToggleUnit?: (unit: JumpUnit) => void;
}

const AVAILABLE_METRICS: JumpMetricType[] = [
  'standingVert',
  'runningVert',
  'standingHoriz',
  'runningHoriz',
];

export const RecordJumpModal: React.FC<RecordJumpModalProps> = ({
  isOpen,
  onClose,
  selectedMetrics = ['standingVert'],
  onSave,
  defaultUnit = 'in',
  onToggleUnit,
}) => {
  const [unit, setUnit] = useState<JumpUnit>(defaultUnit);

  // Filter valid metrics safely
  const getInitialActiveMetrics = (): JumpMetricType[] => {
    if (selectedMetrics && Array.isArray(selectedMetrics) && selectedMetrics.length > 0) {
      const valid = selectedMetrics.filter((m) =>
        AVAILABLE_METRICS.includes(m as JumpMetricType)
      ) as JumpMetricType[];
      if (valid.length > 0) return valid;
    }
    return ['standingVert'];
  };

  const [activeMetrics, setActiveMetrics] = useState<JumpMetricType[]>(getInitialActiveMetrics);

  const getDefaultValues = (currentUnit: JumpUnit): Record<JumpMetricType, string> => ({
    standingVert: currentUnit === 'cm' ? '76.0' : '30.0',
    runningVert: currentUnit === 'cm' ? '86.5' : '34.0',
    standingHoriz: currentUnit === 'cm' ? '260.0' : '102.0',
    runningHoriz: currentUnit === 'cm' ? '305.0' : '120.0',
  });

  const [metricValues, setMetricValues] = useState<Record<JumpMetricType, string>>(() =>
    getDefaultValues(defaultUnit)
  );

  const [date, setDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState<string>('');
  const [validationError, setValidationError] = useState<string>('');

  // Re-sync initial state when modal is opened
  useEffect(() => {
    if (isOpen) {
      setUnit(defaultUnit);
      setActiveMetrics(getInitialActiveMetrics());
      setMetricValues(getDefaultValues(defaultUnit));
      setDate(new Date().toISOString().split('T')[0]);
      setNotes('');
      setValidationError('');
    }
  }, [isOpen, defaultUnit, selectedMetrics]);

  if (!isOpen) return null;

  // Handle switching units inside modal
  const handleUnitToggle = (newUnit: JumpUnit) => {
    if (newUnit === unit) return;
    const updatedValues: Record<JumpMetricType, string> = { ...metricValues };
    AVAILABLE_METRICS.forEach((mKey) => {
      const num = parseFloat(metricValues[mKey]);
      if (!isNaN(num) && num > 0) {
        if (newUnit === 'cm') {
          updatedValues[mKey] = (num * INCHES_TO_CM).toFixed(1);
        } else {
          updatedValues[mKey] = (num / INCHES_TO_CM).toFixed(1);
        }
      }
    });
    setMetricValues(updatedValues);
    setUnit(newUnit);
    if (onToggleUnit) {
      onToggleUnit(newUnit);
    }
  };

  const toggleMetric = (mKey: JumpMetricType) => {
    setValidationError('');
    if (activeMetrics.includes(mKey)) {
      if (activeMetrics.length > 1) {
        setActiveMetrics(activeMetrics.filter((m) => m !== mKey));
      }
    } else {
      setActiveMetrics([...activeMetrics, mKey]);
    }
  };

  const handleValueChange = (mKey: JumpMetricType, val: string) => {
    setValidationError('');
    setMetricValues((prev) => ({ ...prev, [mKey]: val }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    let savedCount = 0;
    const validRecords: JumpRecord[] = [];

    activeMetrics.forEach((mKey) => {
      const valStr = metricValues[mKey];
      const numVal = parseFloat(valStr);
      if (!isNaN(numVal) && numVal > 0) {
        // Convert to standard inches if input was entered in cm
        const valueInInches = convertToInches(numVal, unit);
        const metricName = METRIC_LABELS[mKey]?.short || mKey;
        const newRecord: JumpRecord = {
          id: 'jump-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7) + '-' + mKey,
          date: date || new Date().toISOString().split('T')[0],
          metricType: mKey,
          value: Number(valueInInches.toFixed(2)),
          notes: notes.trim() || `Recorded ${metricName} test session`,
        };
        validRecords.push(newRecord);
        savedCount++;
      }
    });

    if (savedCount === 0) {
      setValidationError('Please enter a valid jump score (> 0) for at least one active test.');
      return;
    }

    // Save all recorded jump metrics
    validRecords.forEach((record) => onSave(record));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-neutral-950 border border-neutral-800 w-full max-w-md rounded-2xl p-5 shadow-2xl relative text-white max-h-[90vh] overflow-y-auto">
        {/* Top Header with Back button */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-900">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1 text-xs font-semibold text-neutral-300 hover:text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <div className="w-7 h-7 rounded-lg bg-white text-black flex items-center justify-center font-bold ml-1">
              <Trophy className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-sm font-bold font-display uppercase tracking-wider">Track Test Session</h2>
              <p className="text-[10px] text-neutral-400 font-mono">Record jump metrics</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {validationError && (
          <div className="mt-3 p-2.5 bg-rose-950/50 border border-rose-800/80 rounded-xl text-xs text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{validationError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Step 1: Select which jump types to record today */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
              Select Jump Tests to Record
            </label>
            <p className="text-[11px] text-neutral-400 mb-2">
              Check the tests you completed today. Inputs will appear for selected metrics.
            </p>

            <div className="grid grid-cols-2 gap-2">
              {AVAILABLE_METRICS.map((mKey) => {
                const isSelected = activeMetrics.includes(mKey);
                const info = METRIC_LABELS[mKey];
                return (
                  <button
                    key={mKey}
                    type="button"
                    onClick={() => toggleMetric(mKey)}
                    className={`p-2.5 rounded-xl border text-xs text-left transition-all flex items-center gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-neutral-900 border-white text-white font-semibold'
                        : 'bg-black text-neutral-400 border-neutral-850 hover:border-neutral-700'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center border text-black transition-colors ${
                        isSelected ? 'bg-white border-white' : 'border-neutral-700 bg-neutral-900'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span className="truncate text-xs font-display">{info?.short || mKey}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Input fields for selected metrics */}
          <div className="space-y-3 pt-1 border-t border-neutral-900">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-neutral-300 uppercase tracking-wider block font-display">
                Enter Results ({activeMetrics.length} Tests)
              </span>

              {/* Measurement Unit Switch Button */}
              <div className="flex items-center bg-black border border-neutral-800 rounded-lg p-0.5 text-[10px] font-mono">
                <button
                  type="button"
                  onClick={() => handleUnitToggle('in')}
                  className={`px-2 py-0.5 rounded transition-colors font-bold cursor-pointer ${
                    unit === 'in' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  INCHES (in)
                </button>
                <button
                  type="button"
                  onClick={() => handleUnitToggle('cm')}
                  className={`px-2 py-0.5 rounded transition-colors font-bold cursor-pointer ${
                    unit === 'cm' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  CM (cm)
                </button>
              </div>
            </div>

            {activeMetrics.map((mKey) => {
              const info = METRIC_LABELS[mKey];
              const unitLabel = unit === 'cm' ? 'cm' : 'in';
              return (
                <div key={mKey} className="bg-neutral-900/70 border border-neutral-850 rounded-xl p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-white uppercase tracking-wider font-display">
                      {info?.name || mKey}
                    </label>
                    <span className="text-[10px] font-mono text-neutral-400 uppercase">
                      {unitLabel}
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      step={unit === 'cm' ? '0.1' : '0.1'}
                      value={metricValues[mKey] ?? ''}
                      onChange={(e) => handleValueChange(mKey, e.target.value)}
                      placeholder="0.0"
                      className="w-full bg-black border border-neutral-800 rounded-lg px-3 py-2 text-xl font-mono font-bold text-white focus:outline-none focus:border-white transition-colors"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-neutral-400 font-bold">
                      {unitLabel}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Test Date */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
              Test Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-black border border-neutral-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-white font-mono"
            />
          </div>

          {/* Session Notes */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1">
              Session Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Explosive penultimate step, high CNS readiness"
              className="w-full bg-black border border-neutral-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-white"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-neutral-800 bg-neutral-900 text-xs font-semibold text-neutral-300 hover:border-neutral-700 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back / Cancel</span>
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4 stroke-[2.5]" />
              <span>Save Record{activeMetrics.length > 1 ? 's' : ''}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
