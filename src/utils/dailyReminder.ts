import { JumpRecord } from '../type';

export interface NotificationStatus {
  isSupported: boolean;
  permission: NotificationPermission | 'unsupported';
  is6PmReminderEnabled: boolean;
  hasLoggedJumpToday: boolean;
  lastPromptDate: string | null;
}

const STORAGE_KEY_REMINDER_ENABLED = 'jumpforge_6pm_reminder_enabled';
const STORAGE_KEY_LAST_NOTIFIED_DATE = 'jumpforge_last_checkin_notif_date';

/**
 * Returns today's date in YYYY-MM-DD local format
 */
export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Check if the user has logged at least one jump record today
 */
export function hasLoggedJumpToday(jumpRecords: JumpRecord[]): boolean {
  const todayStr = getTodayDateString();
  return jumpRecords.some((record) => {
    if (!record.date) return false;
    const recordDateStr = record.date.includes('T') ? record.date.split('T')[0] : record.date;
    return recordDateStr === todayStr;
  });
}

/**
 * Check if browser Notification API is supported
 */
export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

/**
 * Get current notification permission state
 */
export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission;
}

/**
 * Is the 6 PM daily reminder setting enabled in user preferences
 */
export function is6PmReminderEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  const stored = localStorage.getItem(STORAGE_KEY_REMINDER_ENABLED);
  // Default to true if notifications are granted or if not explicitly disabled
  return stored === null ? true : stored === 'true';
}

/**
 * Set 6 PM daily reminder enabled status
 */
export function set6PmReminderEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY_REMINDER_ENABLED, String(enabled));
}

/**
 * Request notification permission from the user
 */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!isNotificationSupported()) {
    throw new Error('Notifications are not supported in this browser.');
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      set6PmReminderEnabled(true);
    }
    return permission;
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return 'denied';
  }
}

/**
 * Trigger the 6 PM Check-In notification
 */
export function sendCheckInNotification(
  onNotificationClick?: () => void,
  isTest = false
): Notification | null {
  if (!isNotificationSupported() || Notification.permission !== 'granted') {
    return null;
  }

  const todayStr = getTodayDateString();
  const title = isTest
    ? 'JumpForge: 6 PM Daily Check-In Test ⚡'
    : 'JumpForge: Daily Jump Check-In ⚡';

  const body = isTest
    ? "Notification system active! You'll be reminded at 6 PM daily if you haven't logged your jump performance."
    : "It's past 6:00 PM and your jump performance isn't logged yet! Tap here to record your vertical or match goals.";

  try {
    const notification = new Notification(title, {
      body,
      icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="black"/><text x="50" y="65" font-size="50" text-anchor="middle" fill="white" font-family="sans-serif" font-weight="900">JF</text></svg>',
      tag: 'jumpforge-daily-checkin',
      requireInteraction: false,
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
      if (onNotificationClick) {
        onNotificationClick();
      }
    };

    if (!isTest) {
      localStorage.setItem(STORAGE_KEY_LAST_NOTIFIED_DATE, todayStr);
    }

    return notification;
  } catch (err) {
    console.error('Error sending Notification:', err);
    return null;
  }
}

/**
 * Checks whether the daily 6 PM reminder should trigger right now
 */
export function checkAndTrigger6PmReminder(
  jumpRecords: JumpRecord[],
  onOpenRecordJump?: () => void
): boolean {
  if (!isNotificationSupported() || Notification.permission !== 'granted') {
    return false;
  }

  if (!is6PmReminderEnabled()) {
    return false;
  }

  const now = new Date();
  const currentHour = now.getHours();
  const todayStr = getTodayDateString();
  const lastNotified = localStorage.getItem(STORAGE_KEY_LAST_NOTIFIED_DATE);

  // Check if it's 6 PM (18:00) or later
  const isPast6Pm = currentHour >= 18;

  // Check if jump record logged today
  const hasLogged = hasLoggedJumpToday(jumpRecords);

  if (isPast6Pm && !hasLogged && lastNotified !== todayStr) {
    sendCheckInNotification(onOpenRecordJump, false);
    return true;
  }

  return false;
}
