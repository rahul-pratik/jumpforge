/**
 * PostHog analytics initialization.
 * Import this module (or any file that imports it) early in the app lifecycle
 * to ensure PostHog is ready before any capture calls are made.
 */
import posthog from 'posthog-js';

const key = (import.meta as any).env?.VITE_POSTHOG_KEY as string | undefined;
const host = (import.meta as any).env?.VITE_POSTHOG_HOST as string | undefined;

if (key && host) {
  posthog.init(key, {
    api_host: host,
    defaults: '2026-05-30',
  });
} else if ((import.meta as any).env?.DEV) {
  // eslint-disable-next-line no-console
  console.error(
    new Error(
      'VITE_POSTHOG_KEY variable required by PostHog is missing or un-configured, ' +
        'this causes events to be silently missed. ' +
        'This error stops appearing once VITE_POSTHOG_KEY is configured.'
    )
  );
}

export default posthog;
