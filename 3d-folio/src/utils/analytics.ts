import type { PortfolioRoute, WorkspacePersona } from '../routing/portfolioRoutes';
import type { WorkspaceViewMode } from '../ui/PortfolioHUD';
import { getMailtoScheme, getTelScheme } from './contactProtection';

export const GA_MEASUREMENT_ID = 'G-MFHRKKN7ZZ';

export type AnalyticsDeviceClass = 'mobile' | 'desktop';
export type AnalyticsPointerType = 'touch' | 'mouse';
export type AnalyticsViewportBucket =
  | 'xs_<390'
  | 'sm_390_767'
  | 'md_768_1279'
  | 'lg_1280_plus';

export type TrafficAttribution = {
  traffic_source: string;
  traffic_medium: string;
  traffic_campaign?: string;
  referrer_host: string;
  landing_path: string;
};

export type AnalyticsContext = {
  device_class: AnalyticsDeviceClass;
  viewport_bucket: AnalyticsViewportBucket;
  pointer_type: AnalyticsPointerType;
  view_mode: WorkspaceViewMode;
  workspace_persona: WorkspacePersona;
  color_scheme: 'day' | 'night';
  traffic_source?: string;
  traffic_medium?: string;
  traffic_campaign?: string;
  referrer_host?: string;
};

const ATTRIBUTION_STORAGE_KEY = '__deen_ga_attribution';

const REFERRER_SOURCE_RULES: Array<{
  pattern: RegExp;
  source: string;
  medium: string;
}> = [
  { pattern: /(^|\.)(linkedin\.com|lnkd\.in)$/i, source: 'linkedin', medium: 'social' },
  { pattern: /(^|\.)behance\.net$/i, source: 'behance', medium: 'portfolio' },
  { pattern: /(^|\.)artstation\.com$/i, source: 'artstation', medium: 'portfolio' },
  { pattern: /(^|\.)itch\.io$/i, source: 'itch_io', medium: 'portfolio' },
  { pattern: /(^|\.)(github\.com|github\.io)$/i, source: 'github', medium: 'social' },
  { pattern: /(^|\.)(instagram\.com)$/i, source: 'instagram', medium: 'social' },
  { pattern: /(^|\.)(youtube\.com|youtu\.be)$/i, source: 'youtube', medium: 'video' },
  {
    pattern: /(^|\.)(mail\.google\.com|outlook\.live\.com|outlook\.office\.com|mail\.yahoo\.com)$/i,
    source: 'email_webmail',
    medium: 'email',
  },
  {
    pattern: /(^|\.)(google\.|bing\.com|duckduckgo\.com|search\.yahoo\.com|ecosia\.org)$/i,
    source: 'organic_search',
    medium: 'organic',
  },
];

const SHORT_SRC_ALIASES: Record<string, { source: string; medium: string }> = {
  resume: { source: 'resume', medium: 'cv_pdf' },
  cv: { source: 'resume', medium: 'cv_pdf' },
  linkedin: { source: 'linkedin', medium: 'social' },
  li: { source: 'linkedin', medium: 'social' },
  mail: { source: 'email', medium: 'email' },
  email: { source: 'email', medium: 'email' },
  sig: { source: 'email_signature', medium: 'email' },
  behance: { source: 'behance', medium: 'portfolio' },
  github: { source: 'github', medium: 'social' },
  qr: { source: 'qr_card', medium: 'offline' },
};

export function resolveTrafficAttribution(options?: {
  search?: string;
  referrer?: string;
  pathname?: string;
  currentHostname?: string;
}): TrafficAttribution {
  const search =
    options?.search ?? (typeof window !== 'undefined' ? window.location.search : '');
  const referrer =
    options?.referrer ?? (typeof document !== 'undefined' ? document.referrer : '');
  const pathname =
    options?.pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const currentHostname =
    options?.currentHostname ??
    (typeof window !== 'undefined' ? window.location.hostname : '');

  const params = new URLSearchParams(search);
  const utmSource = params.get('utm_source')?.trim().toLowerCase();
  const utmMedium = params.get('utm_medium')?.trim().toLowerCase();
  const utmCampaign = params.get('utm_campaign')?.trim().toLowerCase();
  const shortTag = (
    params.get('src') ||
    params.get('ref') ||
    params.get('from') ||
    ''
  )
    .trim()
    .toLowerCase();

  let referrerHost = '(none)';
  if (referrer) {
    try {
      const refUrl = new URL(referrer);
      if (refUrl.hostname && refUrl.hostname !== currentHostname) {
        referrerHost = refUrl.hostname.toLowerCase();
      }
    } catch {
      // Ignore malformed referrer header
    }
  }

  // 1. Explicit UTM tags take highest priority
  if (utmSource) {
    return {
      traffic_source: utmSource,
      traffic_medium: utmMedium || 'tagged_link',
      ...(utmCampaign ? { traffic_campaign: utmCampaign } : {}),
      referrer_host: referrerHost,
      landing_path: pathname || '/',
    };
  }

  // 2. Clean short tag (?src=resume, ?src=linkedin, ?src=mail, ?src=qr)
  if (shortTag) {
    const mapped = SHORT_SRC_ALIASES[shortTag];
    return {
      traffic_source: mapped?.source ?? shortTag,
      traffic_medium: mapped?.medium ?? (utmMedium || 'tagged_link'),
      ...(utmCampaign ? { traffic_campaign: utmCampaign } : {}),
      referrer_host: referrerHost,
      landing_path: pathname || '/',
    };
  }

  // 3. Known external referrer domain (LinkedIn, Behance, Webmail, Search, etc.)
  if (referrerHost !== '(none)') {
    const matched = REFERRER_SOURCE_RULES.find((r) => r.pattern.test(referrerHost));
    return {
      traffic_source: matched?.source ?? referrerHost,
      traffic_medium: matched?.medium ?? 'referral',
      referrer_host: referrerHost,
      landing_path: pathname || '/',
    };
  }

  return {
    traffic_source: 'direct',
    traffic_medium: 'none',
    referrer_host: referrerHost,
    landing_path: pathname || '/',
  };
}

let cachedAttribution: TrafficAttribution | null = null;

export function getOrCaptureSessionAttribution(): TrafficAttribution {
  if (cachedAttribution) return cachedAttribution;

  const fresh = resolveTrafficAttribution();
  if (typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined') {
    try {
      // Only overwrite stored attribution if the current load carries an explicit tag or referrer
      const storedRaw = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
      if (storedRaw && fresh.traffic_source === 'direct') {
        const parsed = JSON.parse(storedRaw) as TrafficAttribution;
        if (parsed && typeof parsed.traffic_source === 'string') {
          cachedAttribution = parsed;
          return parsed;
        }
      }
      window.sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore sessionStorage restrictions
    }
  }
  cachedAttribution = fresh;
  return fresh;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let hasInitialized = false;
let hasBoundOutboundListener = false;

const AUTOMATED_CLIENT_UA_RE =
  /HeadlessChrome|PhantomJS|Playwright|Puppeteer|Selenium|WebDriver|Lighthouse|PTST|\b(bot|crawler|spider|slurp)\b|mediapartners|facebookexternalhit|LinkedInBot|Twitterbot|WhatsApp|Discordbot|Slackbot|curl\/|python-requests|Scrapy/i;

export function isAutomatedAnalyticsClient(env?: {
  webdriver?: boolean;
  userAgent?: string;
}): boolean {
  const webdriver =
    env?.webdriver !== undefined
      ? env.webdriver
      : typeof navigator !== 'undefined' && navigator.webdriver === true;
  if (webdriver) return true;

  const ua =
    env?.userAgent !== undefined
      ? env.userAgent
      : typeof navigator !== 'undefined'
        ? navigator.userAgent || ''
        : '';
  return AUTOMATED_CLIENT_UA_RE.test(ua);
}

export function isLocalAnalyticsHost(hostname?: string): boolean {
  const host = (
    hostname ?? (typeof window !== 'undefined' ? window.location.hostname : '')
  ).toLowerCase();
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '[::1]' ||
    host === ''
  );
}

export function resolveViewportBucket(width: number): AnalyticsViewportBucket {
  if (width < 390) return 'xs_<390';
  if (width < 768) return 'sm_390_767';
  if (width < 1280) return 'md_768_1279';
  return 'lg_1280_plus';
}

export function resolveAnalyticsContext(options: {
  viewMode: WorkspaceViewMode;
  workspacePersona: WorkspacePersona;
  isNightMode: boolean;
}): AnalyticsContext {
  const width = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const device_class: AnalyticsDeviceClass = width < 768 ? 'mobile' : 'desktop';
  const isCoarsePointer =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const attribution = getOrCaptureSessionAttribution();

  return {
    device_class,
    viewport_bucket: resolveViewportBucket(width),
    pointer_type: isCoarsePointer ? 'touch' : 'mouse',
    view_mode: options.viewMode,
    workspace_persona: options.workspacePersona,
    color_scheme: options.isNightMode ? 'night' : 'day',
    traffic_source: attribution.traffic_source,
    traffic_medium: attribution.traffic_medium,
    ...(attribution.traffic_campaign
      ? { traffic_campaign: attribution.traffic_campaign }
      : {}),
    referrer_host: attribution.referrer_host,
  };
}

function sendGtag(command: string, ...args: unknown[]): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  try {
    window.gtag(command, ...args);
  } catch {
    // Ignore blocked or unavailable gtag runtimes (e.g. strict ad-blockers)
  }
}

export function trackAnalyticsEvent(
  eventName: string,
  params: Record<string, unknown>,
  ctx: AnalyticsContext,
): void {
  if (isAutomatedAnalyticsClient()) return;
  const isLocal = isLocalAnalyticsHost();
  sendGtag('event', eventName, {
    ...ctx,
    ...params,
    ...(isLocal ? { debug_mode: true, traffic_type: 'internal' } : {}),
  });
}

let latestContextRef: AnalyticsContext = {
  device_class: 'desktop',
  viewport_bucket: 'lg_1280_plus',
  pointer_type: 'mouse',
  view_mode: '3d',
  workspace_persona: 'default',
  color_scheme: 'day',
};

export function syncLatestAnalyticsContext(ctx: AnalyticsContext): void {
  latestContextRef = ctx;
}

export function getLatestAnalyticsContext(): AnalyticsContext {
  return latestContextRef;
}

export function initPortfolioAnalytics(
  initialCtx: AnalyticsContext,
  webglSupported: boolean,
): void {
  syncLatestAnalyticsContext(initialCtx);
  if (isAutomatedAnalyticsClient()) return;

  if (!hasInitialized) {
    hasInitialized = true;
    const isLocal = isLocalAnalyticsHost();
    const attribution = getOrCaptureSessionAttribution();
    sendGtag('config', GA_MEASUREMENT_ID, {
      send_page_view: false,
      ...(isLocal ? { debug_mode: true, traffic_type: 'internal' } : {}),
    });

    trackAnalyticsEvent(
      'session_context',
      {
        webgl_supported: webglSupported,
        initial_mode: initialCtx.view_mode,
        landing_path: attribution.landing_path,
        screen_width:
          typeof window !== 'undefined' ? window.innerWidth : undefined,
        screen_height:
          typeof window !== 'undefined' ? window.innerHeight : undefined,
        device_pixel_ratio:
          typeof window !== 'undefined'
            ? Number((window.devicePixelRatio || 1).toFixed(2))
            : 1,
      },
      initialCtx,
    );
  }

  if (!hasBoundOutboundListener && typeof document !== 'undefined') {
    hasBoundOutboundListener = true;
    document.addEventListener(
      'click',
      (event) => {
        const target = event.target as HTMLElement | null;
        const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
        if (!anchor) return;
        const href = anchor.getAttribute('href') || '';
        if (!href) return;

        const mailScheme = getMailtoScheme();
        const telScheme = getTelScheme();
        if (href.startsWith(mailScheme)) {
          trackAnalyticsEvent(
            'contact_action',
            {
              action: 'mail_click',
              target_id: href.slice(mailScheme.length),
            },
            latestContextRef,
          );
          return;
        }
        if (href.startsWith(telScheme)) {
          trackAnalyticsEvent(
            'contact_action',
            {
              action: 'call_click',
              target_id: href.slice(telScheme.length),
            },
            latestContextRef,
          );
          return;
        }
        if (/^https?:\/\//i.test(href)) {
          try {
            const parsed = new URL(href);
            if (parsed.hostname !== window.location.hostname) {
              trackAnalyticsEvent(
                'external_link_click',
                {
                  link_domain: parsed.hostname,
                  link_url: href,
                  link_label: (anchor.textContent || anchor.title || '').trim().slice(0, 60),
                },
                latestContextRef,
              );
            }
          } catch {
            // Ignore invalid URL strings
          }
        }
      },
      { passive: true },
    );
  }
}

export function trackRoutePageView(options: {
  route: PortfolioRoute;
  ctx: AnalyticsContext;
  path?: string;
  title?: string;
}): void {
  const { route, ctx } = options;
  const pagePath =
    options.path ??
    (typeof window !== 'undefined'
      ? `${window.location.pathname}${window.location.search}${window.location.hash}`
      : '/');
  const pageTitle =
    options.title ?? (typeof document !== 'undefined' ? document.title : '');

  trackAnalyticsEvent(
    'page_view',
    {
      page_path: pagePath,
      page_title: pageTitle,
      page_location:
        typeof window !== 'undefined' ? window.location.href : undefined,
      route_page: route.page,
      route_slug:
        route.page === 'project'
          ? route.slug
          : route.page === 'visual-design'
            ? route.tab || 'behance'
            : route.page === 'work'
              ? route.category || 'all'
              : route.page,
    },
    ctx,
  );
}

export function trackViewModeSwitch(
  fromMode: WorkspaceViewMode,
  toMode: WorkspaceViewMode,
  trigger: 'toggle' | 'keyboard_m' | 'route_sync',
  ctx: AnalyticsContext,
): void {
  trackAnalyticsEvent(
    'view_mode_switch',
    {
      from_mode: fromMode,
      to_mode: toMode,
      trigger,
    },
    ctx,
  );
}

export function trackStationDwell(
  stationId: string,
  stationName: string,
  dwellSeconds: number,
  ctx: AnalyticsContext,
): void {
  trackAnalyticsEvent(
    'station_dwell',
    {
      station_id: stationId,
      station_name: stationName,
      dwell_seconds: Math.max(0, Math.round(dwellSeconds * 10) / 10),
    },
    ctx,
  );
}

export function trackProjectOpen(
  options: {
    slug: string;
    title: string;
    surface:
      | 'hero_card'
      | 'monitor_card'
      | '3d_monitor_uv'
      | '3d_behance_wall'
      | 'station_prop'
      | 'drawer'
      | 'work_index'
      | 'visuals_archive'
      | 'case_study_nav';
  },
  ctx: AnalyticsContext,
): void {
  trackAnalyticsEvent(
    'project_open',
    {
      project_slug: options.slug,
      project_title: options.title,
      entry_surface: options.surface,
    },
    ctx,
  );
}

export function trackStudioInteraction(
  options: {
    action:
      | 'prop_inspect'
      | 'drawer_open'
      | 'gallery_open'
      | 'theme_toggle'
      | 'roam_room_toggle'
      | 'monitor_filter'
      | 'visuals_filter'
      | 'diorama_drag'
      | 'resume_modal_open'
      | 'resume_print'
      | 'contact_copy';
    targetId: string;
    detail?: string;
  },
  ctx: AnalyticsContext,
): void {
  trackAnalyticsEvent(
    'studio_interaction',
    {
      interaction_action: options.action,
      target_id: options.targetId,
      ...(options.detail ? { detail: options.detail } : {}),
    },
    ctx,
  );
}
