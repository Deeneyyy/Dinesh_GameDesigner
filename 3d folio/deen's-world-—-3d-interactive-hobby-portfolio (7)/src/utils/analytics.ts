import type { PortfolioRoute, WorkspacePersona } from '../routing/portfolioRoutes';
import type { WorkspaceViewMode } from '../ui/PortfolioHUD';

export const GA_MEASUREMENT_ID = 'G-MFHRKKN7ZZ';

export type AnalyticsDeviceClass = 'mobile' | 'desktop';
export type AnalyticsPointerType = 'touch' | 'mouse';
export type AnalyticsViewportBucket =
  | 'xs_<390'
  | 'sm_390_767'
  | 'md_768_1279'
  | 'lg_1280_plus';

export type AnalyticsContext = {
  device_class: AnalyticsDeviceClass;
  viewport_bucket: AnalyticsViewportBucket;
  pointer_type: AnalyticsPointerType;
  view_mode: WorkspaceViewMode;
  workspace_persona: WorkspacePersona;
  color_scheme: 'day' | 'night';
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let hasInitialized = false;
let hasBoundOutboundListener = false;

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

  return {
    device_class,
    viewport_bucket: resolveViewportBucket(width),
    pointer_type: isCoarsePointer ? 'touch' : 'mouse',
    view_mode: options.viewMode,
    workspace_persona: options.workspacePersona,
    color_scheme: options.isNightMode ? 'night' : 'day',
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

  if (!hasInitialized) {
    hasInitialized = true;
    const isLocal = isLocalAnalyticsHost();
    sendGtag('config', GA_MEASUREMENT_ID, {
      send_page_view: false,
      ...(isLocal ? { debug_mode: true, traffic_type: 'internal' } : {}),
    });

    trackAnalyticsEvent(
      'session_context',
      {
        webgl_supported: webglSupported,
        initial_mode: initialCtx.view_mode,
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

        if (href.startsWith('mailto:')) {
          trackAnalyticsEvent(
            'contact_action',
            {
              action: 'mail_click',
              target_id: href.slice('mailto:'.length),
            },
            latestContextRef,
          );
          return;
        }
        if (href.startsWith('tel:')) {
          trackAnalyticsEvent(
            'contact_action',
            {
              action: 'call_click',
              target_id: href.slice('tel:'.length),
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
