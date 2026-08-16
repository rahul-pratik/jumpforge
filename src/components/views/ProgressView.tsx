<<<<<<< HEAD
import React, { useState } from 'react';
import { JumpRecord, HabitLog, UserProfile, JumpMetricType } from '../../type';
import { METRIC_LABELS } from '../../data/initialData';
import { convertJumpValue, formatJumpMetric, JumpUnit } from '../../utils/units';
import { JumpConsistencyDiagnostic } from '../JumpConsistencyDiagnostic';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { Trophy, TrendingUp, Activity, Award, Flame, Zap } from 'lucide-react';

interface ProgressViewProps {
  userProfile: UserProfile;
  jumpRecords: JumpRecord[];
  habitLogs: HabitLog[];
  onOpenRecordJump: () => void;
  onUpdateProfile?: (profile: UserProfile) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  userProfile,
  jumpRecords,
  habitLogs,
  onOpenRecordJump,
  onUpdateProfile,
}) => {
  const [activeMetricTab, setActiveMetricTab] = useState<JumpMetricType>(
    userProfile.selectedMetrics[0] || 'standingVert'
  );
  const [jumpUnit, setJumpUnit] = useState<JumpUnit>(userProfile.preferredJumpUnit || 'in');

  React.useEffect(() => {
    if (userProfile.preferredJumpUnit) {
      setJumpUnit(userProfile.preferredJumpUnit);
    }
  }, [userProfile.preferredJumpUnit]);

  const handleUnitToggle = (unit: JumpUnit) => {
    setJumpUnit(unit);
    if (onUpdateProfile) {
      onUpdateProfile({ ...userProfile, preferredJumpUnit: unit });
    }
  };

  // Group jump records chronologically for active metric
  const filteredRecords = jumpRecords
    .filter((r) => r.metricType === activeMetricTab)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const chartData = filteredRecords.map((r) => ({
    date: r.date.split('-').slice(1).join('/'),
    value: convertJumpValue(r.value, jumpUnit),
  }));

  const valuesList = filteredRecords.map((r) => r.value);
  const bestValue = valuesList.length > 0 ? Math.max(...valuesList) : 0;
  const initialValue = valuesList.length > 0 ? valuesList[0] : 0;
  const recentValue = valuesList.length > 0 ? valuesList[valuesList.length - 1] : 0;
  const totalChange = Number((recentValue - initialValue).toFixed(1));

  const isHoriz = activeMetricTab.includes('Horiz');
  const bestDisplay = bestValue > 0 ? formatJumpMetric(bestValue, jumpUnit, isHoriz) : '--';
  const totalChangeVal = convertJumpValue(totalChange > 0 ? totalChange : 0, jumpUnit);

  // Habit logs chart data
  const sortedHabits = [...habitLogs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const sleepChartData = sortedHabits.map((h) => ({
    date: h.date.split('-').slice(1).join('/'),
    hours: h.sleepHours,
  }));

  const nutritionChartData = sortedHabits.map((h) => ({
    date: h.date.split('-').slice(1).join('/'),
    calories: h.nutritionCalories,
    protein: h.proteinGrams,
  }));

  // Calculate consistency score
  const totalHabitsMet = habitLogs.filter((h) => h.sleepTargetMet && h.nutritionTargetMet).length;
  const consistencyPercent = habitLogs.length > 0 ? Math.round((totalHabitsMet / habitLogs.length) * 100) : 0;

  // Calculate real weekly trend if at least 2 records exist
  let weeklyTrendDisplay = '--';
  if (filteredRecords.length >= 2) {
    const firstRec = filteredRecords[0];
    const lastRec = filteredRecords[filteredRecords.length - 1];
    const diffDays = Math.max(1, (new Date(lastRec.date).getTime() - new Date(firstRec.date).getTime()) / (1000 * 60 * 60 * 24));
    const weeks = diffDays / 7;
    const diffVal = convertJumpValue(lastRec.value - firstRec.value, jumpUnit);
    const ratePerWeek = (diffVal / (weeks || 1)).toFixed(1);
    weeklyTrendDisplay = `${Number(ratePerWeek) >= 0 ? '+' : ''}${ratePerWeek} ${jumpUnit}/wk`;
  }

  return (
    <div className="space-y-5 pb-20 pt-2 px-4 max-w-md mx-auto">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-display uppercase tracking-wider text-white">
            Performance Analytics
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Monochrome trendlines & athletic progress velocity
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Unit Switch Button */}
          <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-lg p-0.5 text-[10px] font-mono">
            <button
              type="button"
              onClick={() => handleUnitToggle('in')}
              className={`px-2 py-0.5 rounded transition-colors font-bold cursor-pointer ${
                jumpUnit === 'in' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              IN
            </button>
            <button
              type="button"
              onClick={() => handleUnitToggle('cm')}
              className={`px-2 py-0.5 rounded transition-colors font-bold cursor-pointer ${
                jumpUnit === 'cm' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              CM
            </button>
          </div>

          <button
            onClick={onOpenRecordJump}
            className="bg-white text-black font-semibold text-xs px-2.5 py-1.5 rounded-lg hover:bg-neutral-200 transition-colors shadow-sm"
          >
            + Log Test
          </button>
        </div>
      </div>

      {/* Summary KPI Cards: Best performance, Recent jump height changes, Weekly trend, Consistency */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-3.5">
          <div className="flex items-center gap-1.5 text-neutral-400 mb-1">
            <Trophy className="w-3.5 h-3.5 text-white" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Best Performance</span>
          </div>
          <span className="text-xl font-bold font-mono text-white tracking-tight">
            {bestDisplay}
          </span>
          <span className="text-[10px] font-mono text-neutral-400 block mt-1">
            {METRIC_LABELS[activeMetricTab]?.short} PR
          </span>
        </div>

        <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-3.5">
          <div className="flex items-center gap-1.5 text-neutral-400 mb-1">
            <TrendingUp className="w-3.5 h-3.5 text-white" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Improvement</span>
          </div>
          <span className="text-xl font-bold font-mono text-white tracking-tight">
            +{totalChangeVal} {jumpUnit}
          </span>
          <span className="text-[10px] font-mono text-neutral-400 block mt-1">
            Overall increase
          </span>
        </div>

        <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-3.5">
          <div className="flex items-center gap-1.5 text-neutral-400 mb-1">
            <Activity className="w-3.5 h-3.5 text-white" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Weekly Trend</span>
          </div>
          <span className="text-lg font-bold font-mono text-white tracking-tight">
            {weeklyTrendDisplay}
          </span>
          <span className="text-[10px] font-mono text-neutral-400 block mt-1">
            Rate of improvement
          </span>
        </div>

        <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-3.5">
          <div className="flex items-center gap-1.5 text-neutral-400 mb-1">
            <Flame className="w-3.5 h-3.5 text-white" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Consistency Rate</span>
          </div>
          <span className="text-lg font-bold font-mono text-white tracking-tight">
            {consistencyPercent}%
          </span>
          <span className="text-[10px] font-mono text-neutral-400 block mt-1">
            Training & habits met
          </span>
        </div>
      </div>

      {/* Jump Metrics Chart Selector */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2">
          <span className="text-xs font-bold font-display uppercase tracking-wider text-white">
            Jump Performance Chart
          </span>
          <span className="text-[10px] font-mono text-neutral-400">{METRIC_LABELS[activeMetricTab]?.unit}</span>
        </div>

        {/* Metric Selector Tabs */}
        <div className="grid grid-cols-2 gap-1.5">
          {(['standingVert', 'runningVert', 'standingHoriz', 'runningHoriz'] as JumpMetricType[]).map((m) => (
            <button
              key={m}
              onClick={() => setActiveMetricTab(m)}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all text-left truncate ${
                activeMetricTab === m
                  ? 'bg-white text-black font-extrabold'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
              }`}
            >
              {METRIC_LABELS[m]?.short}
            </button>
          ))}
        </div>

        {/* Chart View */}
        <div className="h-48 w-full pt-2">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="date" stroke="#717171" fontSize={10} tickLine={false} />
                <YAxis stroke="#717171" fontSize={10} tickLine={false} domain={['dataMin - 1', 'dataMax + 1']} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a0a0a',
                    borderColor: '#404040',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#ffffff',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#ffffff"
                  strokeWidth={2.5}
                  dot={{ fill: '#ffffff', r: 3.5 }}
                  activeDot={{ r: 5, fill: '#ffffff', stroke: '#000000', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full border border-dashed border-neutral-850 rounded-xl flex flex-col items-center justify-center p-4 text-center space-y-2 bg-neutral-900/30">
              <TrendingUp className="w-5 h-5 text-neutral-500" />
              <div>
                <p className="text-xs font-bold text-white">No tests recorded for {METRIC_LABELS[activeMetricTab]?.short} yet</p>
                <p className="text-[10px] text-neutral-400 mt-0.5">Record your baseline test to start plotting real-life progress</p>
              </div>
              <button
                onClick={onOpenRecordJump}
                className="mt-1 bg-white text-black text-xs font-bold px-3 py-1 rounded-lg hover:bg-neutral-200 transition-colors cursor-pointer"
              >
                + Record Baseline Test
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Jump Consistency Score Diagnostic Component */}
      <JumpConsistencyDiagnostic
        jumpRecords={jumpRecords}
        jumpUnit={jumpUnit}
        onOpenRecordJump={onOpenRecordJump}
      />

      {/* Sleep Performance Chart */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2">
          <span className="text-xs font-bold font-display uppercase tracking-wider text-white">
            Sleep Duration Trend (Hours)
          </span>
          <span className="text-[10px] font-mono text-neutral-400">Target: 7.5h</span>
        </div>

        <div className="h-40 w-full pt-1">
          {sleepChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sleepChartData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="date" stroke="#717171" fontSize={10} tickLine={false} />
                <YAxis stroke="#717171" fontSize={10} tickLine={false} domain={[0, 10]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a0a0a',
                    borderColor: '#404040',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#ffffff',
                  }}
                />
                <Bar dataKey="hours" fill="#ffffff" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full border border-dashed border-neutral-850 rounded-xl flex flex-col items-center justify-center p-3 text-center space-y-1 bg-neutral-900/30">
              <p className="text-xs font-bold text-white">No sleep logs recorded yet</p>
              <p className="text-[10px] text-neutral-400">Track daily sleep in the Habits tab to see recovery trends</p>
            </div>
          )}
        </div>
      </div>

      {/* Nutrition Tracking Chart */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2">
          <span className="text-xs font-bold font-display uppercase tracking-wider text-white">
            Nutrition Consistency (Calories)
          </span>
          <span className="text-[10px] font-mono text-neutral-400">kcal / day</span>
        </div>

        <div className="h-40 w-full pt-1">
          {nutritionChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={nutritionChartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="date" stroke="#717171" fontSize={10} tickLine={false} />
                <YAxis stroke="#717171" fontSize={10} tickLine={false} domain={[2000, 3500]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a0a0a',
                    borderColor: '#404040',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#ffffff',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="calories"
                  stroke="#a3a3a3"
                  strokeWidth={2}
                  dot={{ fill: '#ffffff', r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full border border-dashed border-neutral-850 rounded-xl flex flex-col items-center justify-center p-3 text-center space-y-1 bg-neutral-900/30">
              <p className="text-xs font-bold text-white">No nutrition logs recorded yet</p>
              <p className="text-[10px] text-neutral-400">Track daily calories & protein in Habits tab to build your log</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
=======
import React, { useState } from 'react';
import { JumpRecord, HabitLog, UserProfile, JumpMetricType } from '../../type';
import { METRIC_LABELS } from '../../data/initialData';
import { convertJumpValue, formatJumpMetric, JumpUnit } from '../../utils/units';
import { JumpConsistencyDiagnostic } from '../JumpConsistencyDiagnostic';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { Trophy, TrendingUp, Activity, Award, Flame, Zap } from 'lucide-react';

interface ProgressViewProps {
  userProfile: UserProfile;
  jumpRecords: JumpRecord[];
  habitLogs: HabitLog[];
  onOpenRecordJump: () => void;
  onUpdateProfile?: (profile: UserProfile) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  userProfile,
  jumpRecords,
  habitLogs,
  onOpenRecordJump,
  onUpdateProfile,
}) => {
  const [activeMetricTab, setActiveMetricTab] = useState<JumpMetricType>(
    userProfile.selectedMetrics[0] || 'standingVert'
  );
  const [jumpUnit, setJumpUnit] = useState<JumpUnit>(userProfile.preferredJumpUnit || 'in');

  React.useEffect(() => {
    if (userProfile.preferredJumpUnit) {
      setJumpUnit(userProfile.preferredJumpUnit);
    }
  }, [userProfile.preferredJumpUnit]);

  const handleUnitToggle = (unit: JumpUnit) => {
    setJumpUnit(unit);
    if (onUpdateProfile) {
      onUpdateProfile({ ...userProfile, preferredJumpUnit: unit });
    }
  };

  // Group jump records chronologically for active metric
  const filteredRecords = jumpRecords
    .filter((r) => r.metricType === activeMetricTab)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const chartData = filteredRecords.map((r) => ({
    date: r.date.split('-').slice(1).join('/'),
    value: convertJumpValue(r.value, jumpUnit),
  }));

  const valuesList = filteredRecords.map((r) => r.value);
  const bestValue = valuesList.length > 0 ? Math.max(...valuesList) : 0;
  const initialValue = valuesList.length > 0 ? valuesList[0] : 0;
  const recentValue = valuesList.length > 0 ? valuesList[valuesList.length - 1] : 0;
  const totalChange = Number((recentValue - initialValue).toFixed(1));

  const isHoriz = activeMetricTab.includes('Horiz');
  const bestDisplay = bestValue > 0 ? formatJumpMetric(bestValue, jumpUnit, isHoriz) : '--';
  const totalChangeVal = convertJumpValue(totalChange > 0 ? totalChange : 0, jumpUnit);

  // Habit logs chart data
  const sortedHabits = [...habitLogs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const sleepChartData = sortedHabits.map((h) => ({
    date: h.date.split('-').slice(1).join('/'),
    hours: h.sleepHours,
  }));

  const nutritionChartData = sortedHabits.map((h) => ({
    date: h.date.split('-').slice(1).join('/'),
    calories: h.nutritionCalories,
    protein: h.proteinGrams,
  }));

  // Calculate consistency score
  const totalHabitsMet = habitLogs.filter((h) => h.sleepTargetMet && h.nutritionTargetMet).length;
  const consistencyPercent = habitLogs.length > 0 ? Math.round((totalHabitsMet / habitLogs.length) * 100) : 0;

  // Calculate real weekly trend if at least 2 records exist
  let weeklyTrendDisplay = '--';
  if (filteredRecords.length >= 2) {
    const firstRec = filteredRecords[0];
    const lastRec = filteredRecords[filteredRecords.length - 1];
    const diffDays = Math.max(1, (new Date(lastRec.date).getTime() - new Date(firstRec.date).getTime()) / (1000 * 60 * 60 * 24));
    const weeks = diffDays / 7;
    const diffVal = convertJumpValue(lastRec.value - firstRec.value, jumpUnit);
    const ratePerWeek = (diffVal / (weeks || 1)).toFixed(1);
    weeklyTrendDisplay = `${Number(ratePerWeek) >= 0 ? '+' : ''}${ratePerWeek} ${jumpUnit}/wk`;
  }

  return (
    <div className="space-y-5 pb-20 pt-2 px-4 max-w-md mx-auto">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-display uppercase tracking-wider text-white">
            Performance Analytics
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Monochrome trendlines & athletic progress velocity
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Unit Switch Button */}
          <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-lg p-0.5 text-[10px] font-mono">
            <button
              type="button"
              onClick={() => handleUnitToggle('in')}
              className={`px-2 py-0.5 rounded transition-colors font-bold cursor-pointer ${
                jumpUnit === 'in' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              IN
            </button>
            <button
              type="button"
              onClick={() => handleUnitToggle('cm')}
              className={`px-2 py-0.5 rounded transition-colors font-bold cursor-pointer ${
                jumpUnit === 'cm' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              CM
            </button>
          </div>

          <button
            onClick={onOpenRecordJump}
            className="bg-white text-black font-semibold text-xs px-2.5 py-1.5 rounded-lg hover:bg-neutral-200 transition-colors shadow-sm"
          >
            + Log Test
          </button>
        </div>
      </div>

      {/* Summary KPI Cards: Best performance, Recent jump height changes, Weekly trend, Consistency */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-3.5">
          <div className="flex items-center gap-1.5 text-neutral-400 mb-1">
            <Trophy className="w-3.5 h-3.5 text-white" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Best Performance</span>
          </div>
          <span className="text-xl font-bold font-mono text-white tracking-tight">
            {bestDisplay}
          </span>
          <span className="text-[10px] font-mono text-neutral-400 block mt-1">
            {METRIC_LABELS[activeMetricTab]?.short} PR
          </span>
        </div>

        <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-3.5">
          <div className="flex items-center gap-1.5 text-neutral-400 mb-1">
            <TrendingUp className="w-3.5 h-3.5 text-white" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Improvement</span>
          </div>
          <span className="text-xl font-bold font-mono text-white tracking-tight">
            +{totalChangeVal} {jumpUnit}
          </span>
          <span className="text-[10px] font-mono text-neutral-400 block mt-1">
            Overall increase
          </span>
        </div>

        <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-3.5">
          <div className="flex items-center gap-1.5 text-neutral-400 mb-1">
            <Activity className="w-3.5 h-3.5 text-white" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Weekly Trend</span>
          </div>
          <span className="text-lg font-bold font-mono text-white tracking-tight">
            {weeklyTrendDisplay}
          </span>
          <span className="text-[10px] font-mono text-neutral-400 block mt-1">
            Rate of improvement
          </span>
        </div>

        <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-3.5">
          <div className="flex items-center gap-1.5 text-neutral-400 mb-1">
            <Flame className="w-3.5 h-3.5 text-white" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Consistency Rate</span>
          </div>
          <span className="text-lg font-bold font-mono text-white tracking-tight">
            {consistencyPercent}%
          </span>
          <span className="text-[10px] font-mono text-neutral-400 block mt-1">
            Training & habits met
          </span>
        </div>
      </div>

      {/* Jump Metrics Chart Selector */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2">
          <span className="text-xs font-bold font-display uppercase tracking-wider text-white">
            Jump Performance Chart
          </span>
          <span className="text-[10px] font-mono text-neutral-400">{METRIC_LABELS[activeMetricTab]?.unit}</span>
        </div>

        {/* Metric Selector Tabs */}
        <div className="grid grid-cols-2 gap-1.5">
          {(['standingVert', 'runningVert', 'standingHoriz', 'runningHoriz'] as JumpMetricType[]).map((m) => (
            <button
              key={m}
              onClick={() => setActiveMetricTab(m)}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all text-left truncate ${
                activeMetricTab === m
                  ? 'bg-white text-black font-extrabold'
                  : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
              }`}
            >
              {METRIC_LABELS[m]?.short}
            </button>
          ))}
        </div>

        {/* Chart View */}
        <div className="h-48 w-full pt-2">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="date" stroke="#717171" fontSize={10} tickLine={false} />
                <YAxis stroke="#717171" fontSize={10} tickLine={false} domain={['dataMin - 1', 'dataMax + 1']} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a0a0a',
                    borderColor: '#404040',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#ffffff',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#ffffff"
                  strokeWidth={2.5}
                  dot={{ fill: '#ffffff', r: 3.5 }}
                  activeDot={{ r: 5, fill: '#ffffff', stroke: '#000000', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full border border-dashed border-neutral-850 rounded-xl flex flex-col items-center justify-center p-4 text-center space-y-2 bg-neutral-900/30">
              <TrendingUp className="w-5 h-5 text-neutral-500" />
              <div>
                <p className="text-xs font-bold text-white">No tests recorded for {METRIC_LABELS[activeMetricTab]?.short} yet</p>
                <p className="text-[10px] text-neutral-400 mt-0.5">Record your baseline test to start plotting real-life progress</p>
              </div>
              <button
                onClick={onOpenRecordJump}
                className="mt-1 bg-white text-black text-xs font-bold px-3 py-1 rounded-lg hover:bg-neutral-200 transition-colors cursor-pointer"
              >
                + Record Baseline Test
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Jump Consistency Score Diagnostic Component */}
      <JumpConsistencyDiagnostic
        jumpRecords={jumpRecords}
        jumpUnit={jumpUnit}
        onOpenRecordJump={onOpenRecordJump}
      />

      {/* Sleep Performance Chart */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2">
          <span className="text-xs font-bold font-display uppercase tracking-wider text-white">
            Sleep Duration Trend (Hours)
          </span>
          <span className="text-[10px] font-mono text-neutral-400">Target: 7.5h</span>
        </div>

        <div className="h-40 w-full pt-1">
          {sleepChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sleepChartData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="date" stroke="#717171" fontSize={10} tickLine={false} />
                <YAxis stroke="#717171" fontSize={10} tickLine={false} domain={[0, 10]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a0a0a',
                    borderColor: '#404040',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#ffffff',
                  }}
                />
                <Bar dataKey="hours" fill="#ffffff" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full border border-dashed border-neutral-850 rounded-xl flex flex-col items-center justify-center p-3 text-center space-y-1 bg-neutral-900/30">
              <p className="text-xs font-bold text-white">No sleep logs recorded yet</p>
              <p className="text-[10px] text-neutral-400">Track daily sleep in the Habits tab to see recovery trends</p>
            </div>
          )}
        </div>
      </div>

      {/* Nutrition Tracking Chart */}
      <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-neutral-900 pb-2">
          <span className="text-xs font-bold font-display uppercase tracking-wider text-white">
            Nutrition Consistency (Calories)
          </span>
          <span className="text-[10px] font-mono text-neutral-400">kcal / day</span>
        </div>

        <div className="h-40 w-full pt-1">
          {nutritionChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={nutritionChartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="date" stroke="#717171" fontSize={10} tickLine={false} />
                <YAxis stroke="#717171" fontSize={10} tickLine={false} domain={[2000, 3500]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0a0a0a',
                    borderColor: '#404040',
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#ffffff',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="calories"
                  stroke="#a3a3a3"
                  strokeWidth={2}
                  dot={{ fill: '#ffffff', r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full border border-dashed border-neutral-850 rounded-xl flex flex-col items-center justify-center p-3 text-center space-y-1 bg-neutral-900/30">
              <p className="text-xs font-bold text-white">No nutrition logs recorded yet</p>
              <p className="text-[10px] text-neutral-400">Track daily calories & protein in Habits tab to build your log</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
};