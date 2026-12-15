declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
    dataLayer?: unknown[]
  }
}

const PRODUCTION_HOSTS = new Set(['agamalik.pl', 'www.agamalik.pl'])

export function isAnalyticsEnabled(): boolean {
  if (typeof window === 'undefined') return false
  return PRODUCTION_HOSTS.has(window.location.hostname)
}

export function trackPageView(pageTitle: string, pagePath?: string): void {
  try {
    if (!isAnalyticsEnabled() || typeof window.gtag !== 'function') return
    window.gtag('event', 'page_view', {
      page_title: pageTitle,
      page_location: window.location.href,
      page_path: pagePath ?? `${window.location.pathname}${window.location.search}`,
    })
  } catch {
    // Ignore analytics errors when blocked by privacy extensions
  }
}

export function trackEvent(
  eventName: string,
  params: Record<string, string | number | boolean> = {},
): void {
  try {
    if (!isAnalyticsEnabled() || typeof window.gtag !== 'function') return
    window.gtag('event', eventName, params)
  } catch {
    // Ignore analytics errors when blocked by privacy extensions
  }
}
