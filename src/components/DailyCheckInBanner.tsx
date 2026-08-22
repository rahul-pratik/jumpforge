import React, { useState, useEffect } from 'react';
import { JumpRecord } from '../type';
import {
  isNotificationSupported,
  getNotificationPermission,
  is6PmReminderEnabled,
  set6PmReminderEnabled,
  requestNotificationPermission,
  sendCheckInNotification,
  hasLoggedJumpToday,
  getTodayDateString,
} from '../utils/dailyReminder';
import {
  Bell,
  BellOff,
  CheckCircle2,
  AlertCircle,
  Plus,
  Clock,
  Zap,
  Sparkles,
} from 'lucide-react';

interface DailyCheckInBannerProps {
  jumpRecords: JumpRecord[];
  onOpenRecordJump: () => void;
}

export const DailyCheckInBanner: React.FC<DailyCheckInBannerProps> = ({
  jumpRecords,
  onOpenRecordJump,
}) => {
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(
    getNotificationPermission
  );
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(is6PmReminderEnabled);
  const [hasLogged, setHasLogged] = useState<boolean>(() => hasLoggedJumpToday(jumpRecords));
  const [isTestSent, setIsTestSent] = useState(false);
  const [showConfig, setShowConfig] = useState(false);

  useEffect(() => {
    setHasLogged(hasLoggedJumpToday(jumpRecords));
  }, [jumpRecords]);

  // Current time status check
  const now = new Date();
  const currentHour = now.getHours();
  const isPast6Pm = currentHour >= 18;

  const handleEnableNotifications = async () => {
    const res = await requestNotificationPermission();
    setPermission(res);
    if (res === 'granted') {
      setReminderEnabled(true);
      sendCheckInNotification(onOpenRecordJump, true);
      setIsTestSent(true);
      setTimeout(() => setIsTestSent(false), 4000);
    }
  };

  const handleToggleReminder = () => {
    const nextVal = !reminderEnabled;
    setReminderEnabled(nextVal);
    setPmReminderEnabled(nextVal);
  };

  const setPmReminderEnabled = (val: boolean) => {
    set6PmReminderEnabled(val);
  };

  const handleTestNotification = () => {
    if (permission !== 'granted') {
      handleEnableNotifications();
      return;
    }
    sendCheckInNotification(onOpenRecordJump, true);
    setIsTestSent(true);
    setTimeout(() => setIsTestSent(false), 3000);
  };

  return (
    <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-3.5 shadow-xl space-y-2.5 relative overflow-hidden">
      {/* Top Banner Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold ${
              hasLogged
                ? 'bg-white text-black'
                : isPast6Pm
                ? 'bg-amber-400 text-black animate-pulse'
                : 'bg-neutral-900 text-neutral-300 border border-neutral-800'
            }`}
          >
            {hasLogged ? <CheckCircle2 className="w-4 h-4 stroke-[2.5]" /> : <Clock className="w-4 h-4" />}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono font-bold text-white uppercase tracking-wider">
                DAILY JUMP CHECK-IN
              </span>
              <span
                className={`text-[9px] font-mono px-1.5 py-0.2 rounded border ${
                  hasLogged
                    ? 'bg-neutral-900 border-neutral-700 text-neutral-300'
                    : isPast6Pm
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 font-bold'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                }`}
              >
                {hasLogged ? 'LOGGED TODAY' : isPast6Pm ? 'PAST 6 PM' : 'DUE BY 6 PM'}
              </span>
            </div>
            <p className="text-xs font-bold font-display text-white mt-0.5">
              {hasLogged
                ? 'Daily performance registered'
                : isPast6Pm
                ? 'Check-In reminder: Log your jump performance'
                : 'Log your vertical or horizontal jump by 6:00 PM'}
            </p>
          </div>
        </div>

        {/* Action button */}
        {!hasLogged ? (
          <button
            type="button"
            onClick={onOpenRecordJump}
            className="bg-white hover:bg-neutral-200 text-black text-xs font-bold px-3 py-1.5 rounded-xl transition-all shadow-sm flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Record Jump</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenRecordJump}
            className="bg-neutral-900 hover:bg-neutral-850 text-neutral-300 hover:text-white border border-neutral-800 text-xs font-mono px-2.5 py-1 rounded-xl transition-colors cursor-pointer shrink-0"
          >
            + Add Another
          </button>
        )}
      </div>

      {/* Notification System Controls */}
      <div className="pt-2 border-t border-neutral-900 flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-2">
          {permission === 'granted' ? (
            <div className="flex items-center gap-1 text-neutral-300 font-mono text-[10px]">
              <Bell className="w-3.5 h-3.5 text-white" />
              <span>6 PM Browser Notification Active</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleEnableNotifications}
              className="flex items-center gap-1 text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 px-2 py-0.5 rounded-lg font-mono text-[10px] cursor-pointer transition-colors"
            >
              <Bell className="w-3 h-3" />
              <span>Enable 6 PM Notification</span>
            </button>
          )}

          {isTestSent && (
            <span className="text-[10px] text-emerald-400 font-mono font-bold animate-fadeIn">
              Notification sent!
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {permission === 'granted' && (
            <button
              type="button"
              onClick={handleTestNotification}
              className="text-[10px] font-mono text-neutral-400 hover:text-white cursor-pointer underline"
            >
              Test Notification
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowConfig(!showConfig)}
            className="text-[10px] font-mono text-neutral-400 hover:text-white cursor-pointer"
          >
            {showConfig ? 'Hide Info' : 'Details'}
          </button>
        </div>
      </div>

      {/* Expanded Details / Info */}
      {showConfig && (
        <div className="bg-neutral-900/70 border border-neutral-800 rounded-xl p-2.5 space-y-2 text-xs text-neutral-300 animate-fadeIn">
          <div className="flex items-start gap-2">
            <Zap className="w-4 h-4 text-white shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-[11px] leading-relaxed">
                The <strong>Daily Check-In Reminder</strong> monitors your jump logs. If you haven't recorded a jump by <strong>6:00 PM</strong>, the browser's Notification API alerts you to log your metrics for streak tracking.
              </p>
              <div className="flex items-center gap-3 pt-1 text-[10px] font-mono text-neutral-400">
                <span>Status: {hasLogged ? 'Completed for today' : 'Pending jump log'}</span>
                <span>•</span>
                <span>Permission: {permission}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
