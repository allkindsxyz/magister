export type AnalyticsParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

/** Fire a named event to GA4 (with params) and Clarity (name only). No-ops if scripts are absent. */
export function trackEvent(name: string, params?: AnalyticsParams): void {
  if (typeof window === 'undefined') return;

  const clean: Record<string, string | number | boolean> = {};
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) clean[key] = value;
    }
  }

  try {
    window.gtag?.('event', name, clean);
  } catch {
    /* ignore */
  }

  try {
    window.clarity?.('event', name);
  } catch {
    /* ignore */
  }
}
