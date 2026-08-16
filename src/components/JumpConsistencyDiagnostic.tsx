<<<<<<< HEAD
import React, { useState } from 'react';
import { JumpRecord, JumpMetricType } from '../type';
import { METRIC_LABELS } from '../data/initialData';
import { convertJumpValue, JumpUnit, formatJumpMetric } from '../utils/units';
import {
  Activity,
  Zap,
  ShieldCheck,
  AlertCircle,
  TrendingUp,
  Info,
  ChevronDown,
  ChevronUp,
  Target,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  ReferenceLine,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Dot,
} from 'recharts';

interface JumpConsistencyDiagnosticProps {
  jumpRecords: JumpRecord[];
  jumpUnit: JumpUnit;
  onOpenRecordJump?: () => void;
}

export const JumpConsistencyDiagnostic: React.FC<JumpConsistencyDiagnosticProps> = ({
  jumpRecords,
  jumpUnit,
  onOpenRecordJump,
}) => {
  const [selectedMetric, setSelectedMetric] = useState<string>('all');
  const [showFormulaDetails, setShowFormulaDetails] = useState(false);

  // Filter records based on selected metric
  const filteredRecords = (
    selectedMetric === 'all'
      ? jumpRecords
      : jumpRecords.filter((r) => r.metricType === selectedMetric)
  ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const sampleSize = filteredRecords.length;

  // Compute Statistics
  let mean = 0;
  let stdDev = 0;
  let cv = 0; // Coefficient of Variation in %
  let consistencyScore = 0; // 0 - 100
  let minVal = 0;
  let maxVal = 0;
  let recentRecord: JumpRecord | null = null;
  let recentDeltaFromMean = 0;

  if (sampleSize > 0) {
    const rawValues = filteredRecords.map((r) => r.value);
    const convertedValues = filteredRecords.map((r) => convertJumpValue(r.value, jumpUnit));

    const sum = convertedValues.reduce((acc, v) => acc + v, 0);
    mean = sum / sampleSize;
    minVal = Math.min(...convertedValues);
    maxVal = Math.max(...convertedValues);

    recentRecord = filteredRecords[filteredRecords.length - 1];
    const recentVal = convertJumpValue(recentRecord.value, jumpUnit);
    recentDeltaFromMean = recentVal - mean;

    if (sampleSize >= 2) {
      const variance =
        convertedValues.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / (sampleSize - 1);
      stdDev = Math.sqrt(variance);

      if (mean > 0) {
        cv = (stdDev / mean) * 100;
        // Piecewise smooth score scaling for jump athletics:
        // CV < 3% -> 92 - 99
        // CV 3-6% -> 80 - 91
        // CV 6-10% -> 65 - 79
        // CV > 10% -> below 65
        const rawScore = 100 - cv * 4.2;
        consistencyScore = Math.max(15, Math.min(99, Math.round(rawScore)));
      }
    } else {
      // 1 record
      consistencyScore = 100;
      stdDev = 0;
      cv = 0;
    }
  }

  // Diagnostic Tiers
  const getDiagnosticTier = (cvVal: number, n: number) => {
    if (n < 2) {
      return {
        label: 'Awaiting Baseline Variance',
        color: 'text-neutral-400',
        bg: 'bg-neutral-900 border-neutral-800',
        badge: 'bg-neutral-800 text-neutral-300',
        description: 'Log at least 2 jump test sessions to compute coefficient of variation.',
        recommendation: 'Complete repeated maximal jump tests under identical rest conditions.',
      };
    }
    if (cvVal <= 3.5) {
      return {
        label: 'Elite Neuromuscular Stability',
        color: 'text-emerald-400',
        bg: 'bg-emerald-950/20 border-emerald-500/30',
        badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        description:
          'Flawless motor pattern repeatability. Central nervous system fires with minimal energy leakage between sessions.',
        recommendation:
          'Ready for high-intensity maximal plyometrics, contrast training, and maximal depth jumps.',
      };
    }
    if (cvVal <= 6.5) {
      return {
        label: 'High Athletic Consistency',
        color: 'text-sky-400',
        bg: 'bg-sky-950/20 border-sky-500/30',
        badge: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
        description:
          'Solid mechanical stability. Jump output is highly dependable with normal physiological fluctuations.',
        recommendation:
          'Maintain current potentiation routine. Continue progressive overload in primary compound lifts.',
      };
    }
    if (cvVal <= 10.0) {
      return {
        label: 'Moderate Mechanical Variability',
        color: 'text-amber-400',
        bg: 'bg-amber-950/20 border-amber-500/30',
        badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        description:
          'Noticeable session-to-session dispersion. Common during intense training blocks or when modifying penultimate step footwork.',
        recommendation:
          'Standardize your pre-jump potentiation warmup and ensure equal recovery between test attempts.',
      };
    }
    return {
      label: 'High Volatility / Fatigue Warning',
      color: 'text-rose-400',
      bg: 'bg-rose-950/20 border-rose-500/30',
      badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      description:
        'Substantial variance across test sessions. May reflect systemic fatigue, inconsistent approach speeds, or lack of warmup.',
      recommendation:
        'Prioritize 8+ hours of sleep, monitor training volume, and verify CNS readiness before maximal testing.',
    };
  };

  const tier = getDiagnosticTier(cv, sampleSize);

  // Chart Data: plotting records against mean & confidence band
  const chartData = filteredRecords.map((r) => {
    const val = convertJumpValue(r.value, jumpUnit);
    return {
      date: r.date.split('-').slice(1).join('/'),
      fullDate: r.date,
      value: val,
      mean: Number(mean.toFixed(1)),
      upperBand: Number((mean + stdDev).toFixed(1)),
      lowerBand: Number(Math.max(0, mean - stdDev).toFixed(1)),
      delta: Number((val - mean).toFixed(1)),
      metric: METRIC_LABELS[r.metricType]?.short || r.metricType,
    };
  });

  return (
    <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl space-y-4 text-white">
      {/* Header */}
      <div className="flex items-start justify-between border-b border-neutral-900 pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-white text-black flex items-center justify-center font-bold">
              <Activity className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
            <h2 className="text-xs font-bold font-display uppercase tracking-wider text-white">
              Jump Consistency Score
            </h2>
          </div>
          <p className="text-[11px] text-neutral-400">
            Biomechanical Coefficient of Variation (CV%) diagnostic
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowFormulaDetails(!showFormulaDetails)}
          className="text-[10px] font-mono text-neutral-400 hover:text-white bg-neutral-900 border border-neutral-800 px-2 py-1 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
        >
          <Info className="w-3 h-3" />
          <span>Formula</span>
          {showFormulaDetails ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      </div>

      {/* Formula Explanation Accordion */}
      {showFormulaDetails && (
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-3 text-xs space-y-2 animate-in fade-in duration-150">
          <div className="flex items-center justify-between text-[11px] font-bold text-neutral-200">
            <span className="uppercase tracking-wider font-mono">Sports Science Formulation</span>
            <span className="font-mono text-neutral-400">CV = (σ / μ) × 100%</span>
          </div>
          <p className="text-[11px] text-neutral-400 leading-relaxed">
            The <strong>Coefficient of Variation (CV%)</strong> measures neuromuscular reproducibility
            by expressing the standard deviation (<code className="text-neutral-200">σ</code>) as a percentage
            of your mean jump height (<code className="text-neutral-200">μ</code>). In athletic testing,
            lower CV% signifies high motor pattern stability and clean CNS force transfer.
          </p>
          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono pt-1 text-neutral-300">
            <div className="bg-black/60 p-2 rounded border border-neutral-850">
              <span className="text-emerald-400 block font-bold">CV ≤ 3.5%: Elite</span>
              <span>Ultra-reliable power production</span>
            </div>
            <div className="bg-black/60 p-2 rounded border border-neutral-850">
              <span className="text-sky-400 block font-bold">CV 3.5 - 6.5%: High</span>
              <span>Solid athletic repeatability</span>
            </div>
          </div>
        </div>
      )}

      {/* Metric Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        <button
          type="button"
          onClick={() => setSelectedMetric('all')}
          className={`text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
            selectedMetric === 'all'
              ? 'bg-white text-black'
              : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
          }`}
        >
          All Tests ({jumpRecords.length})
        </button>
        {(['standingVert', 'runningVert', 'standingHoriz', 'runningHoriz'] as JumpMetricType[]).map((m) => {
          const count = jumpRecords.filter((r) => r.metricType === m).length;
          return (
            <button
              key={m}
              type="button"
              onClick={() => setSelectedMetric(m)}
              className={`text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                selectedMetric === m
                  ? 'bg-white text-black'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
              }`}
            >
              {METRIC_LABELS[m]?.short} ({count})
            </button>
          );
        })}
      </div>

      {sampleSize < 2 ? (
        /* Empty / Insufficient State */
        <div className="border border-dashed border-neutral-800 rounded-xl p-5 text-center space-y-2.5 bg-neutral-900/30">
          <div className="w-10 h-10 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center mx-auto text-neutral-400">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              {sampleSize === 0
                ? 'No Jump Tests Logged Yet'
                : '1 Test Logged — Needs 1 More For Consistency'}
            </h3>
            <p className="text-[11px] text-neutral-400 mt-1 max-w-xs mx-auto">
              {sampleSize === 0
                ? 'Record at least 2 jump benchmark sessions to calculate your consistency score and standard deviation spread.'
                : 'Record another jump session to calculate your Coefficient of Variation and evaluate neuromuscular repeatability.'}
            </p>
          </div>
          {onOpenRecordJump && (
            <button
              type="button"
              onClick={onOpenRecordJump}
              className="bg-white text-black text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-neutral-200 transition-colors cursor-pointer shadow-sm"
            >
              + Log Jump Test
            </button>
          )}
        </div>
      ) : (
        /* Active Diagnostic Output */
        <div className="space-y-4">
          {/* Main Score Hero Card */}
          <div className={`rounded-2xl p-4 border transition-all ${tier.bg}`}>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">
                  Consistency Score Index
                </span>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="text-3xl font-extrabold font-mono text-white tracking-tight">
                    {consistencyScore}
                  </span>
                  <span className="text-xs font-mono text-neutral-400 font-bold">/ 100</span>
                </div>
              </div>

              <div className="text-right">
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${tier.badge}`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{cv.toFixed(1)}% CV</span>
                </span>
                <span className="block text-[10px] text-neutral-400 mt-1 font-mono">
                  N = {sampleSize} tests
                </span>
              </div>
            </div>

            {/* Diagnostic Interpretation Banner */}
            <div className="mt-3 pt-3 border-t border-neutral-800/80">
              <div className="flex items-center gap-1.5">
                <span className={`text-xs font-bold font-display uppercase tracking-wider ${tier.color}`}>
                  {tier.label}
                </span>
              </div>
              <p className="text-[11px] text-neutral-300 mt-1 leading-snug">
                {tier.description}
              </p>
            </div>
          </div>

          {/* Diagnostic Key Numbers Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="bg-neutral-900/90 border border-neutral-850 rounded-xl p-2.5">
              <span className="text-[9px] font-mono text-neutral-400 uppercase block">
                Mean Height (μ)
              </span>
              <span className="text-sm font-bold font-mono text-white block mt-0.5">
                {mean.toFixed(1)} {jumpUnit}
              </span>
            </div>

            <div className="bg-neutral-900/90 border border-neutral-850 rounded-xl p-2.5">
              <span className="text-[9px] font-mono text-neutral-400 uppercase block">
                Spread (±σ)
              </span>
              <span className="text-sm font-bold font-mono text-white block mt-0.5">
                ±{stdDev.toFixed(1)} {jumpUnit}
              </span>
            </div>

            <div className="bg-neutral-900/90 border border-neutral-850 rounded-xl p-2.5">
              <span className="text-[9px] font-mono text-neutral-400 uppercase block">
                Range (Min–Max)
              </span>
              <span className="text-sm font-bold font-mono text-white block mt-0.5">
                {minVal.toFixed(1)} - {maxVal.toFixed(1)}
              </span>
            </div>

            <div className="bg-neutral-900/90 border border-neutral-850 rounded-xl p-2.5">
              <span className="text-[9px] font-mono text-neutral-400 uppercase block">
                Recent vs Mean
              </span>
              <span
                className={`text-sm font-bold font-mono block mt-0.5 ${
                  recentDeltaFromMean >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {recentDeltaFromMean >= 0 ? '+' : ''}
                {recentDeltaFromMean.toFixed(1)} {jumpUnit}
              </span>
            </div>
          </div>

          {/* Variance Spread Chart */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-neutral-300 uppercase tracking-wider font-display">
                Historical Variance & Deviation from Mean
              </span>
              <span className="font-mono text-neutral-500 text-[10px]">
                Mean Line: {mean.toFixed(1)} {jumpUnit}
              </span>
            </div>

            <div className="h-44 w-full pt-1 bg-black/60 border border-neutral-850 rounded-xl p-2">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                  <XAxis dataKey="date" stroke="#717171" fontSize={10} tickLine={false} />
                  <YAxis
                    stroke="#717171"
                    fontSize={10}
                    tickLine={false}
                    domain={['dataMin - 1', 'dataMax + 1']}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-xs shadow-xl space-y-1 text-white">
                            <div className="flex items-center justify-between gap-3 text-[10px] text-neutral-400 font-mono">
                              <span>{data.fullDate}</span>
                              <span className="text-white font-bold">{data.metric}</span>
                            </div>
                            <div className="text-sm font-bold font-mono">
                              {data.value} {jumpUnit}
                            </div>
                            <div className="text-[10px] font-mono text-neutral-400 border-t border-neutral-900 pt-1">
                              Delta from Mean: {data.delta >= 0 ? '+' : ''}
                              {data.delta} {jumpUnit}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  {/* Mean Reference Line */}
                  <ReferenceLine
                    y={mean}
                    stroke="#ffffff"
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                    label={{
                      value: 'Mean (μ)',
                      fill: '#a3a3a3',
                      fontSize: 9,
                      position: 'insideBottomRight',
                    }}
                  />
                  {/* Jump Height Actuals */}
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#ffffff"
                    strokeWidth={2}
                    dot={{ fill: '#ffffff', r: 3.5 }}
                    activeDot={{ r: 5, fill: '#ffffff', stroke: '#000000', strokeWidth: 2 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Actionable Training Recommendation */}
          <div className="bg-neutral-900/60 border border-neutral-850 rounded-xl p-3 flex items-start gap-2.5">
            <div className="p-1 rounded-lg bg-neutral-800 text-white shrink-0 mt-0.5">
              <Zap className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">
                Sports Science Recommendation
              </span>
              <p className="text-[11px] text-neutral-300 mt-0.5 leading-snug">
                {tier.recommendation}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
=======
import React, { useState } from 'react';
import { JumpRecord, JumpMetricType } from '../type';
import { METRIC_LABELS } from '../data/initialData';
import { convertJumpValue, JumpUnit, formatJumpMetric } from '../utils/units';
import {
  Activity,
  Zap,
  ShieldCheck,
  AlertCircle,
  TrendingUp,
  Info,
  ChevronDown,
  ChevronUp,
  Target,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  ReferenceLine,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Dot,
} from 'recharts';

interface JumpConsistencyDiagnosticProps {
  jumpRecords: JumpRecord[];
  jumpUnit: JumpUnit;
  onOpenRecordJump?: () => void;
}

export const JumpConsistencyDiagnostic: React.FC<JumpConsistencyDiagnosticProps> = ({
  jumpRecords,
  jumpUnit,
  onOpenRecordJump,
}) => {
  const [selectedMetric, setSelectedMetric] = useState<string>('all');
  const [showFormulaDetails, setShowFormulaDetails] = useState(false);

  // Filter records based on selected metric
  const filteredRecords = (
    selectedMetric === 'all'
      ? jumpRecords
      : jumpRecords.filter((r) => r.metricType === selectedMetric)
  ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const sampleSize = filteredRecords.length;

  // Compute Statistics
  let mean = 0;
  let stdDev = 0;
  let cv = 0; // Coefficient of Variation in %
  let consistencyScore = 0; // 0 - 100
  let minVal = 0;
  let maxVal = 0;
  let recentRecord: JumpRecord | null = null;
  let recentDeltaFromMean = 0;

  if (sampleSize > 0) {
    const rawValues = filteredRecords.map((r) => r.value);
    const convertedValues = filteredRecords.map((r) => convertJumpValue(r.value, jumpUnit));

    const sum = convertedValues.reduce((acc, v) => acc + v, 0);
    mean = sum / sampleSize;
    minVal = Math.min(...convertedValues);
    maxVal = Math.max(...convertedValues);

    recentRecord = filteredRecords[filteredRecords.length - 1];
    const recentVal = convertJumpValue(recentRecord.value, jumpUnit);
    recentDeltaFromMean = recentVal - mean;

    if (sampleSize >= 2) {
      const variance =
        convertedValues.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / (sampleSize - 1);
      stdDev = Math.sqrt(variance);

      if (mean > 0) {
        cv = (stdDev / mean) * 100;
        // Piecewise smooth score scaling for jump athletics:
        // CV < 3% -> 92 - 99
        // CV 3-6% -> 80 - 91
        // CV 6-10% -> 65 - 79
        // CV > 10% -> below 65
        const rawScore = 100 - cv * 4.2;
        consistencyScore = Math.max(15, Math.min(99, Math.round(rawScore)));
      }
    } else {
      // 1 record
      consistencyScore = 100;
      stdDev = 0;
      cv = 0;
    }
  }

  // Diagnostic Tiers
  const getDiagnosticTier = (cvVal: number, n: number) => {
    if (n < 2) {
      return {
        label: 'Awaiting Baseline Variance',
        color: 'text-neutral-400',
        bg: 'bg-neutral-900 border-neutral-800',
        badge: 'bg-neutral-800 text-neutral-300',
        description: 'Log at least 2 jump test sessions to compute coefficient of variation.',
        recommendation: 'Complete repeated maximal jump tests under identical rest conditions.',
      };
    }
    if (cvVal <= 3.5) {
      return {
        label: 'Elite Neuromuscular Stability',
        color: 'text-emerald-400',
        bg: 'bg-emerald-950/20 border-emerald-500/30',
        badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        description:
          'Flawless motor pattern repeatability. Central nervous system fires with minimal energy leakage between sessions.',
        recommendation:
          'Ready for high-intensity maximal plyometrics, contrast training, and maximal depth jumps.',
      };
    }
    if (cvVal <= 6.5) {
      return {
        label: 'High Athletic Consistency',
        color: 'text-sky-400',
        bg: 'bg-sky-950/20 border-sky-500/30',
        badge: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
        description:
          'Solid mechanical stability. Jump output is highly dependable with normal physiological fluctuations.',
        recommendation:
          'Maintain current potentiation routine. Continue progressive overload in primary compound lifts.',
      };
    }
    if (cvVal <= 10.0) {
      return {
        label: 'Moderate Mechanical Variability',
        color: 'text-amber-400',
        bg: 'bg-amber-950/20 border-amber-500/30',
        badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        description:
          'Noticeable session-to-session dispersion. Common during intense training blocks or when modifying penultimate step footwork.',
        recommendation:
          'Standardize your pre-jump potentiation warmup and ensure equal recovery between test attempts.',
      };
    }
    return {
      label: 'High Volatility / Fatigue Warning',
      color: 'text-rose-400',
      bg: 'bg-rose-950/20 border-rose-500/30',
      badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      description:
        'Substantial variance across test sessions. May reflect systemic fatigue, inconsistent approach speeds, or lack of warmup.',
      recommendation:
        'Prioritize 8+ hours of sleep, monitor training volume, and verify CNS readiness before maximal testing.',
    };
  };

  const tier = getDiagnosticTier(cv, sampleSize);

  // Chart Data: plotting records against mean & confidence band
  const chartData = filteredRecords.map((r) => {
    const val = convertJumpValue(r.value, jumpUnit);
    return {
      date: r.date.split('-').slice(1).join('/'),
      fullDate: r.date,
      value: val,
      mean: Number(mean.toFixed(1)),
      upperBand: Number((mean + stdDev).toFixed(1)),
      lowerBand: Number(Math.max(0, mean - stdDev).toFixed(1)),
      delta: Number((val - mean).toFixed(1)),
      metric: METRIC_LABELS[r.metricType]?.short || r.metricType,
    };
  });

  return (
    <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl space-y-4 text-white">
      {/* Header */}
      <div className="flex items-start justify-between border-b border-neutral-900 pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-white text-black flex items-center justify-center font-bold">
              <Activity className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
            <h2 className="text-xs font-bold font-display uppercase tracking-wider text-white">
              Jump Consistency Score
            </h2>
          </div>
          <p className="text-[11px] text-neutral-400">
            Biomechanical Coefficient of Variation (CV%) diagnostic
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowFormulaDetails(!showFormulaDetails)}
          className="text-[10px] font-mono text-neutral-400 hover:text-white bg-neutral-900 border border-neutral-800 px-2 py-1 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
        >
          <Info className="w-3 h-3" />
          <span>Formula</span>
          {showFormulaDetails ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      </div>

      {/* Formula Explanation Accordion */}
      {showFormulaDetails && (
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-3 text-xs space-y-2 animate-in fade-in duration-150">
          <div className="flex items-center justify-between text-[11px] font-bold text-neutral-200">
            <span className="uppercase tracking-wider font-mono">Sports Science Formulation</span>
            <span className="font-mono text-neutral-400">CV = (σ / μ) × 100%</span>
          </div>
          <p className="text-[11px] text-neutral-400 leading-relaxed">
            The <strong>Coefficient of Variation (CV%)</strong> measures neuromuscular reproducibility
            by expressing the standard deviation (<code className="text-neutral-200">σ</code>) as a percentage
            of your mean jump height (<code className="text-neutral-200">μ</code>). In athletic testing,
            lower CV% signifies high motor pattern stability and clean CNS force transfer.
          </p>
          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono pt-1 text-neutral-300">
            <div className="bg-black/60 p-2 rounded border border-neutral-850">
              <span className="text-emerald-400 block font-bold">CV ≤ 3.5%: Elite</span>
              <span>Ultra-reliable power production</span>
            </div>
            <div className="bg-black/60 p-2 rounded border border-neutral-850">
              <span className="text-sky-400 block font-bold">CV 3.5 - 6.5%: High</span>
              <span>Solid athletic repeatability</span>
            </div>
          </div>
        </div>
      )}

      {/* Metric Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        <button
          type="button"
          onClick={() => setSelectedMetric('all')}
          className={`text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
            selectedMetric === 'all'
              ? 'bg-white text-black'
              : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
          }`}
        >
          All Tests ({jumpRecords.length})
        </button>
        {(['standingVert', 'runningVert', 'standingHoriz', 'runningHoriz'] as JumpMetricType[]).map((m) => {
          const count = jumpRecords.filter((r) => r.metricType === m).length;
          return (
            <button
              key={m}
              type="button"
              onClick={() => setSelectedMetric(m)}
              className={`text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                selectedMetric === m
                  ? 'bg-white text-black'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
              }`}
            >
              {METRIC_LABELS[m]?.short} ({count})
            </button>
          );
        })}
      </div>

      {sampleSize < 2 ? (
        /* Empty / Insufficient State */
        <div className="border border-dashed border-neutral-800 rounded-xl p-5 text-center space-y-2.5 bg-neutral-900/30">
          <div className="w-10 h-10 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center mx-auto text-neutral-400">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              {sampleSize === 0
                ? 'No Jump Tests Logged Yet'
                : '1 Test Logged — Needs 1 More For Consistency'}
            </h3>
            <p className="text-[11px] text-neutral-400 mt-1 max-w-xs mx-auto">
              {sampleSize === 0
                ? 'Record at least 2 jump benchmark sessions to calculate your consistency score and standard deviation spread.'
                : 'Record another jump session to calculate your Coefficient of Variation and evaluate neuromuscular repeatability.'}
            </p>
          </div>
          {onOpenRecordJump && (
            <button
              type="button"
              onClick={onOpenRecordJump}
              className="bg-white text-black text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-neutral-200 transition-colors cursor-pointer shadow-sm"
            >
              + Log Jump Test
            </button>
          )}
        </div>
      ) : (
        /* Active Diagnostic Output */
        <div className="space-y-4">
          {/* Main Score Hero Card */}
          <div className={`rounded-2xl p-4 border transition-all ${tier.bg}`}>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider block">
                  Consistency Score Index
                </span>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="text-3xl font-extrabold font-mono text-white tracking-tight">
                    {consistencyScore}
                  </span>
                  <span className="text-xs font-mono text-neutral-400 font-bold">/ 100</span>
                </div>
              </div>

              <div className="text-right">
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${tier.badge}`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{cv.toFixed(1)}% CV</span>
                </span>
                <span className="block text-[10px] text-neutral-400 mt-1 font-mono">
                  N = {sampleSize} tests
                </span>
              </div>
            </div>

            {/* Diagnostic Interpretation Banner */}
            <div className="mt-3 pt-3 border-t border-neutral-800/80">
              <div className="flex items-center gap-1.5">
                <span className={`text-xs font-bold font-display uppercase tracking-wider ${tier.color}`}>
                  {tier.label}
                </span>
              </div>
              <p className="text-[11px] text-neutral-300 mt-1 leading-snug">
                {tier.description}
              </p>
            </div>
          </div>

          {/* Diagnostic Key Numbers Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="bg-neutral-900/90 border border-neutral-850 rounded-xl p-2.5">
              <span className="text-[9px] font-mono text-neutral-400 uppercase block">
                Mean Height (μ)
              </span>
              <span className="text-sm font-bold font-mono text-white block mt-0.5">
                {mean.toFixed(1)} {jumpUnit}
              </span>
            </div>

            <div className="bg-neutral-900/90 border border-neutral-850 rounded-xl p-2.5">
              <span className="text-[9px] font-mono text-neutral-400 uppercase block">
                Spread (±σ)
              </span>
              <span className="text-sm font-bold font-mono text-white block mt-0.5">
                ±{stdDev.toFixed(1)} {jumpUnit}
              </span>
            </div>

            <div className="bg-neutral-900/90 border border-neutral-850 rounded-xl p-2.5">
              <span className="text-[9px] font-mono text-neutral-400 uppercase block">
                Range (Min–Max)
              </span>
              <span className="text-sm font-bold font-mono text-white block mt-0.5">
                {minVal.toFixed(1)} - {maxVal.toFixed(1)}
              </span>
            </div>

            <div className="bg-neutral-900/90 border border-neutral-850 rounded-xl p-2.5">
              <span className="text-[9px] font-mono text-neutral-400 uppercase block">
                Recent vs Mean
              </span>
              <span
                className={`text-sm font-bold font-mono block mt-0.5 ${
                  recentDeltaFromMean >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {recentDeltaFromMean >= 0 ? '+' : ''}
                {recentDeltaFromMean.toFixed(1)} {jumpUnit}
              </span>
            </div>
          </div>

          {/* Variance Spread Chart */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-neutral-300 uppercase tracking-wider font-display">
                Historical Variance & Deviation from Mean
              </span>
              <span className="font-mono text-neutral-500 text-[10px]">
                Mean Line: {mean.toFixed(1)} {jumpUnit}
              </span>
            </div>

            <div className="h-44 w-full pt-1 bg-black/60 border border-neutral-850 rounded-xl p-2">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                  <XAxis dataKey="date" stroke="#717171" fontSize={10} tickLine={false} />
                  <YAxis
                    stroke="#717171"
                    fontSize={10}
                    tickLine={false}
                    domain={['dataMin - 1', 'dataMax + 1']}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-xs shadow-xl space-y-1 text-white">
                            <div className="flex items-center justify-between gap-3 text-[10px] text-neutral-400 font-mono">
                              <span>{data.fullDate}</span>
                              <span className="text-white font-bold">{data.metric}</span>
                            </div>
                            <div className="text-sm font-bold font-mono">
                              {data.value} {jumpUnit}
                            </div>
                            <div className="text-[10px] font-mono text-neutral-400 border-t border-neutral-900 pt-1">
                              Delta from Mean: {data.delta >= 0 ? '+' : ''}
                              {data.delta} {jumpUnit}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  {/* Mean Reference Line */}
                  <ReferenceLine
                    y={mean}
                    stroke="#ffffff"
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                    label={{
                      value: 'Mean (μ)',
                      fill: '#a3a3a3',
                      fontSize: 9,
                      position: 'insideBottomRight',
                    }}
                  />
                  {/* Jump Height Actuals */}
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#ffffff"
                    strokeWidth={2}
                    dot={{ fill: '#ffffff', r: 3.5 }}
                    activeDot={{ r: 5, fill: '#ffffff', stroke: '#000000', strokeWidth: 2 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Actionable Training Recommendation */}
          <div className="bg-neutral-900/60 border border-neutral-850 rounded-xl p-3 flex items-start gap-2.5">
            <div className="p-1 rounded-lg bg-neutral-800 text-white shrink-0 mt-0.5">
              <Zap className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">
                Sports Science Recommendation
              </span>
              <p className="text-[11px] text-neutral-300 mt-0.5 leading-snug">
                {tier.recommendation}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
