import {
  PORTFOLIO_BASE_URL,
  PORTFOLIO_GAME_DESIGN_URL,
  PORTFOLIO_RESUME_URL,
  PORTFOLIO_VISUAL_DESIGN_URL,
  findProjectBySlug,
} from '../content/featuredProjects';
import {
  BehanceShowcaseProject,
  resolveNativeSlugForBehanceProject,
} from '../content/behanceProjects';
import { resolveGalleryIdForTarget } from '../content/visualArtsGallery';
import { HobbyId } from '../config/hobbyStations';
import { CAMERA_STATES } from '../config/cameraStates';
import { DrawerId } from '../components/DrawerSystem';
import { MonitorScreenHit } from '../utils/materials';

export type VisualDesignTab =
  | 'all'
  | 'visual-design'
  | 'behance'
  | 'painting'
  | 'digital-painting'
  | 'photography';

export type PortfolioRoute =
  | { page: 'home' }
  | { page: 'work'; category?: string }
  | { page: 'project'; slug: string }
  | { page: 'visual-design'; tab?: VisualDesignTab; behanceId?: string }
  | { page: 'resume' }
  | { page: 'contact' };

export type WorkspacePersona = 'default' | 'visuals';

export type ParsedLocationState = {
  route: PortfolioRoute;
  studioMode: '3d' | '2d';
  persona: WorkspacePersona;
};

const VALID_VISUAL_TABS = new Set<VisualDesignTab>([
  'all',
  'visual-design',
  'behance',
  'painting',
  'digital-painting',
  'photography',
]);

function normalizeVisualTab(raw: string | null | undefined): VisualDesignTab | undefined {
  if (!raw) return undefined;
  const clean = raw.trim().toLowerCase() as VisualDesignTab;
  return VALID_VISUAL_TABS.has(clean) ? clean : undefined;
}

/**
 * Parses a URL hash (e.g. `#/projects/pro-football`, `#/work`, `#/studio`, `#/2d`) and optional pathname
 * into a deterministic route and view mode (`'3d' | '2d'`).
 */
export function parseHashToLocationState(
  hash: string,
  pathname = '',
): ParsedLocationState {
  const rawHash = (hash || '').trim();

  // Explicit 3D or 2D workspace hashes (Default Game Design edition)
  if (rawHash === '#/studio' || rawHash === '#/studio/3d' || rawHash === '#/3d') {
    return { route: { page: 'home' }, studioMode: '3d', persona: 'default' };
  }
  if (rawHash === '#/studio/2d' || rawHash === '#/2d') {
    return { route: { page: 'home' }, studioMode: '2d', persona: 'default' };
  }
  // Explicit Visuals edition hashes
  if (rawHash === '#/visuals' || rawHash === '#/visuals/3d' || rawHash === '#/visuals3d') {
    return { route: { page: 'home' }, studioMode: '3d', persona: 'visuals' };
  }
  if (rawHash === '#/visuals2d' || rawHash === '#/visuals/2d') {
    return { route: { page: 'home' }, studioMode: '2d', persona: 'visuals' };
  }

  let routePath = '';
  let queryStr = '';

  if (rawHash.startsWith('#')) {
    const withoutHash = rawHash.slice(1);
    const [p, q] = withoutHash.split('?');
    routePath = p || '';
    queryStr = q || '';
  } else if (pathname && pathname !== '/' && pathname !== '/index.html') {
    const [p, q] = pathname.split('?');
    routePath = p || '';
    queryStr = q || '';
  }

  const cleanPath = routePath
    .replace(/\\/g, '/')
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase();
  const params = new URLSearchParams(queryStr);

  if (!cleanPath || cleanPath === 'home' || cleanPath === 'index.html' || cleanPath === 'home.html') {
    return { route: { page: 'home' }, studioMode: '3d', persona: 'default' };
  }

  // Interactive Visuals Workspace routes (/visual, /visuals -> 3D room, /visuals2d -> 2D workspace)
  if (
    (cleanPath === 'visual' ||
      cleanPath === 'visuals' ||
      cleanPath === 'visuals/3d' ||
      cleanPath === 'visuals3d') &&
    !params.has('tab') &&
    !params.has('collection') &&
    !params.has('behance')
  ) {
    return { route: { page: 'home' }, studioMode: '3d', persona: 'visuals' };
  }

  if (cleanPath === 'visuals2d' || cleanPath === 'visuals/2d') {
    return { route: { page: 'home' }, studioMode: '2d', persona: 'visuals' };
  }

  if (cleanPath === 'work' || cleanPath === 'work.html' || cleanPath === 'game-design') {
    const category = params.get('category') || undefined;
    return { route: { page: 'work', category }, studioMode: '2d', persona: 'default' };
  }

  if (
    cleanPath === 'visual' ||
    cleanPath === 'visuals' ||
    cleanPath === 'visuals.html' ||
    cleanPath === 'visual-design' ||
    cleanPath === 'visual-design.html' ||
    cleanPath === 'visual-arts'
  ) {
    const tab =
      normalizeVisualTab(params.get('tab') ?? params.get('collection')) ??
      undefined;
    const behanceId = params.get('behance') || undefined;
    return {
      route: { page: 'visual-design', tab, behanceId },
      studioMode: '2d',
      persona: 'default',
    };
  }

  if (cleanPath === 'resume' || cleanPath === 'resume.html') {
    return { route: { page: 'resume' }, studioMode: '2d', persona: 'default' };
  }

  if (cleanPath === 'contact' || cleanPath === 'contact.html') {
    return { route: { page: 'contact' }, studioMode: '2d', persona: 'default' };
  }

  if (cleanPath.startsWith('projects/')) {
    const slugPart = cleanPath.slice('projects/'.length);
    const matched = findProjectBySlug(slugPart);
    if (matched) {
      return { route: { page: 'project', slug: matched.slug }, studioMode: '2d', persona: 'default' };
    }
  }

  // Fallback: direct project slug or legacy .html filename (e.g. #/pro-football or /de-dust-2-map-analysis-and-custom-map.html)
  const directMatch = findProjectBySlug(cleanPath);
  if (directMatch) {
    return {
      route: { page: 'project', slug: directMatch.slug },
      studioMode: '2d',
      persona: 'default',
    };
  }

  return { route: { page: 'home' }, studioMode: '3d', persona: 'default' };
}

export const ORDERED_2D_SECTION_IDS: readonly ('overview' | HobbyId)[] = [
  'overview',
  'monitor',
  'painting',
  'digitalpainting',
  'printing',
  'electronics',
  'selfhosting',
  'photography',
  'piano',
  'gaming',
  'contact',
] as const;

/**
 * Bidirectional sync helper (3D -> 2D): maps the active 3D camera station ID (or hovered/selected station)
 * to its matching index in ORDERED_2D_SECTION_IDS.
 */
export function mapCameraSectionTo2DSection(
  cameraSectionIndex: number,
  activeStationOverride?: HobbyId | null,
): number {
  if (activeStationOverride) {
    const overrideIdx = ORDERED_2D_SECTION_IDS.indexOf(activeStationOverride);
    if (overrideIdx >= 0) return overrideIdx;
  }
  const cameraId = CAMERA_STATES[cameraSectionIndex]?.id ?? 'overview';
  if (cameraId === 'software') {
    // Showcase sits cleanly in the Portfolio Overview / Monitor cluster in 2D
    return ORDERED_2D_SECTION_IDS.indexOf('monitor');
  }
  const matchedIdx = ORDERED_2D_SECTION_IDS.indexOf(
    cameraId as 'overview' | HobbyId,
  );
  return matchedIdx >= 0 ? matchedIdx : 0;
}

/**
 * Bidirectional sync helper (2D -> 3D): maps the active 2D section index back to its
 * matching index in CAMERA_STATES.
 */
export function map2DSectionToCameraSection(section2DIndex: number): number {
  const section2DId = ORDERED_2D_SECTION_IDS[section2DIndex] ?? 'overview';
  const matchedIdx = CAMERA_STATES.findIndex((s) => s.id === section2DId);
  return matchedIdx >= 0 ? matchedIdx : 0;
}

/**
 * Serializes a PortfolioRoute into a canonical URL hash string.
 */
export function serializeRouteToHash(route: PortfolioRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'work': {
      if (route.category && route.category !== 'all') {
        return `#/work?category=${encodeURIComponent(route.category)}`;
      }
      return '#/work';
    }
    case 'project':
      return `#/projects/${encodeURIComponent(route.slug)}`;
    case 'visual-design': {
      const params = new URLSearchParams();
      if (route.tab && route.tab !== 'behance') {
        params.set('tab', route.tab);
      }
      if (route.behanceId) {
        params.set('behance', route.behanceId);
      }
      const qs = params.toString();
      return qs ? `#/visual-design?${qs}` : '#/visual-design';
    }
    case 'resume':
      return '#/resume';
    case 'contact':
      return '#/contact';
  }
}

/**
 * Serializes the active workspace mode (`'3d' | '2d'`) and curation persona (`'default' | 'visuals'`)
 * into a clean browser URL (`/visuals`, `/visuals2d`, `/#/studio`, `/#/2d`).
 */
export function serializeWorkspaceLocation(
  studioMode: '3d' | '2d',
  persona: WorkspacePersona = 'default',
): string {
  if (persona === 'visuals') {
    return studioMode === '3d' ? '/visuals' : '/visuals2d';
  }
  return studioMode === '3d' ? '/#/studio' : '/#/2d';
}

/**
 * Serializes a PortfolioRoute into a canonical clean pathname URL (`/visual-design`, `/work`, `/projects/:slug`, etc.).
 */
export function serializeRouteToPath(route: PortfolioRoute): string {
  switch (route.page) {
    case 'home':
      return '/';
    case 'work': {
      if (route.category && route.category !== 'all') {
        return `/work?category=${encodeURIComponent(route.category)}`;
      }
      return '/work';
    }
    case 'project':
      return `/projects/${encodeURIComponent(route.slug)}`;
    case 'visual-design': {
      const params = new URLSearchParams();
      if (route.tab && route.tab !== 'behance') {
        params.set('tab', route.tab);
      }
      if (route.behanceId) {
        params.set('behance', route.behanceId);
      }
      const qs = params.toString();
      return qs ? `/visual-design?${qs}` : '/visual-design';
    }
    case 'resume':
      return '/resume';
    case 'contact':
      return '/contact';
  }
}

/**
 * Resolves a legacy `deendesigns.in` URL (or relative path) into an in-app PortfolioRoute.
 */
export function resolveRouteFromPortfolioUrl(
  url: string | null | undefined,
): PortfolioRoute | null {
  if (!url) return null;
  const cleanUrl = url.trim().split('?')[0].split('#')[0];
  const lower = cleanUrl.toLowerCase();

  if (
    lower === PORTFOLIO_BASE_URL ||
    lower === `${PORTFOLIO_BASE_URL}/` ||
    lower.endsWith('/index.html') ||
    lower.endsWith('/home.html')
  ) {
    return { page: 'home' };
  }
  if (lower.endsWith('/work.html') || lower.endsWith('/work')) {
    return { page: 'work' };
  }
  if (
    lower.endsWith('/visuals.html') ||
    lower.endsWith('/visuals') ||
    lower.endsWith('/visual-design.html') ||
    lower.endsWith('/visual-design')
  ) {
    return { page: 'visual-design' };
  }
  if (lower.endsWith('/resume.html') || lower.endsWith('/resume')) {
    return { page: 'resume' };
  }
  if (lower.endsWith('/contact.html') || lower.endsWith('/contact')) {
    return { page: 'contact' };
  }

  const filePart = lower.split('/').pop()?.replace(/\.html$/i, '') ?? '';
  const project = findProjectBySlug(filePart);
  if (project) {
    return { page: 'project', slug: project.slug };
  }

  return null;
}

/**
 * Returns the quiet external `deendesigns.in` escape-hatch URL corresponding to any native route.
 */
export function resolveExternalEscapeUrl(route: PortfolioRoute): string {
  switch (route.page) {
    case 'home':
      return PORTFOLIO_BASE_URL;
    case 'work':
      return PORTFOLIO_GAME_DESIGN_URL;
    case 'project': {
      const proj = findProjectBySlug(route.slug);
      return proj?.url ?? PORTFOLIO_GAME_DESIGN_URL;
    }
    case 'visual-design':
      return PORTFOLIO_VISUAL_DESIGN_URL;
    case 'resume':
      return PORTFOLIO_RESUME_URL;
    case 'contact':
      return PORTFOLIO_RESUME_URL;
  }
}

const PROP_TO_NATIVE_ROUTE: Record<string, PortfolioRoute> = {
  'wall-identity': { page: 'resume' },
  'cert-m-des-game-design': { page: 'resume' },
  'cert-bfa-painting': { page: 'resume' },
  'cert-diploma-multimedia': { page: 'resume' },
  'cert-google-ux': { page: 'resume' },
  'cert-epic-unreal': { page: 'resume' },
  'cert-unity-artist': { page: 'resume' },
  'cert-adobe-graphic': { page: 'resume' },
  'blog-notebook': { page: 'work' },
  'ergonomic-chair': { page: 'work' },
  'station-gaming': { page: 'work' },
  'behance-showcase': { page: 'visual-design', tab: 'behance' },
  'rolled-canvas': { page: 'visual-design', tab: 'painting' },
  'corner-sketchbooks': { page: 'visual-design', tab: 'digital-painting' },
  'drawer-1': { page: 'project', slug: 'death-race' },
  'car-hatchback': { page: 'project', slug: 'death-race' },
  'car-racer': { page: 'project', slug: 'death-race' },
  'car-sports': { page: 'project', slug: 'death-race' },
  'car-vintage': { page: 'project', slug: 'death-race' },
  'drawer-2': { page: 'visual-design', tab: 'painting' },
  'camel-watercolour-box': { page: 'visual-design', tab: 'painting' },
  'camel-cake-palette': { page: 'visual-design', tab: 'painting' },
  'oil-colour-box': { page: 'visual-design', tab: 'painting' },
  'drawer-paint-tubes': { page: 'visual-design', tab: 'painting' },
  'drawer-3': { page: 'visual-design', tab: 'digital-painting' },
  'soft-pastel-box': { page: 'visual-design', tab: 'digital-painting' },
  'pastel-sticks-tray': { page: 'visual-design', tab: 'digital-painting' },
  'sketch-paper-pad': { page: 'visual-design', tab: 'digital-painting' },
  'blending-stumps': { page: 'visual-design', tab: 'digital-painting' },
  'studio-headphones': { page: 'project', slug: 'pro-football' },
  'station-piano': { page: 'project', slug: 'pro-football' },
  'station-printing': { page: 'project', slug: 'toyland-tussle' },
  'esp32-module': { page: 'project', slug: 'octophase' },
  'oled-breakout': { page: 'project', slug: 'octophase' },
  'jumper-wires': { page: 'project', slug: 'octophase' },
  'station-electronics': { page: 'project', slug: 'octophase' },
  'contact-phone': { page: 'contact' },
  'contact-envelope': { page: 'contact' },
  'station-contact': { page: 'contact' },
};

const HOBBY_TO_NATIVE_ROUTE: Record<HobbyId, PortfolioRoute> = {
  monitor: { page: 'work' },
  painting: { page: 'visual-design', tab: 'painting' },
  digitalpainting: { page: 'visual-design', tab: 'digital-painting' },
  photography: { page: 'visual-design', tab: 'photography' },
  gaming: { page: 'work' },
  selfhosting: { page: 'work' },
  electronics: { page: 'project', slug: 'octophase' },
  piano: { page: 'project', slug: 'pro-football' },
  printing: { page: 'project', slug: 'toyland-tussle' },
  contact: { page: 'contact' },
};

/**
 * Resolves any 3D/2D workspace target (monitor UV hit, Behance tile, drawer, prop, or hobby station)
 * straight into its corresponding redesigned native portfolio page.
 */
export function resolveRouteForStudioTarget(params: {
  propId?: string | null;
  hobbyId?: HobbyId | null;
  drawerId?: DrawerId | null;
  behanceProject?: BehanceShowcaseProject | null;
  monitorUvHit?: MonitorScreenHit | null;
}): PortfolioRoute | null {
  const { propId, hobbyId, drawerId, behanceProject, monitorUvHit } = params;

  if (monitorUvHit) {
    if (monitorUvHit.type === 'project') {
      const nativeMatch = findProjectBySlug(monitorUvHit.project.slug);
      if (nativeMatch) {
        return { page: 'project', slug: nativeMatch.slug };
      }
      if (monitorUvHit.project.behanceId) {
        return {
          page: 'visual-design',
          tab: 'behance',
          behanceId: monitorUvHit.project.behanceId,
        };
      }
      return { page: 'project', slug: monitorUvHit.project.slug };
    }
    if (monitorUvHit.type === 'full-portfolio') {
      if (monitorUvHit.url === PORTFOLIO_VISUAL_DESIGN_URL) {
        return { page: 'visual-design', tab: 'behance' };
      }
      return { page: 'work' };
    }
  }

  if (behanceProject) {
    const linkedSlug = resolveNativeSlugForBehanceProject(behanceProject);
    if (linkedSlug) {
      return { page: 'project', slug: linkedSlug };
    }
    return {
      page: 'visual-design',
      tab: 'behance',
      behanceId: behanceProject.id,
    };
  }

  if (drawerId) {
    const drawerKey = `drawer-${drawerId}`;
    if (PROP_TO_NATIVE_ROUTE[drawerKey]) {
      return PROP_TO_NATIVE_ROUTE[drawerKey];
    }
  }

  if (propId) {
    if (PROP_TO_NATIVE_ROUTE[propId]) {
      return PROP_TO_NATIVE_ROUTE[propId];
    }
    const galleryId = resolveGalleryIdForTarget(propId);
    if (galleryId) {
      return { page: 'visual-design', tab: galleryId };
    }
  }

  if (hobbyId) {
    const galleryId = resolveGalleryIdForTarget(hobbyId);
    if (galleryId) {
      return { page: 'visual-design', tab: galleryId };
    }
    return HOBBY_TO_NATIVE_ROUTE[hobbyId] ?? null;
  }

  return null;
}
