/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  HOBBY_STATION_MAP,
  HOBBY_STATIONS,
  HobbyId,
} from './config/hobbyStations';
import {
  CAMERA_STATES,
  computeMobileWorkspaceTour,
} from './config/cameraStates';
import { buildRoomGroup } from './components/Room';
import { buildFurnitureWithSystems } from './components/Furniture';
import { NIGHT_MODE_LAMP_PROP_ID } from './components/NightModeLamp';
import { buildHobbyRackGroup } from './components/HobbyRack';
import {
  StationRuntimeHandle,
  createHobbyStationGroup,
} from './components/HobbyStation';
import { computeShaderHoverWeights } from './components/HoverShader';
import {
  CameraController,
  EMPTY_FREE_NAV_INPUT,
  FreeNavInputState,
} from './components/CameraController';
import {
  DrawerId,
  DrawerSystemController,
  InspectableSubPropMeta,
} from './components/DrawerSystem';
import {
  InspectedPropInfo,
  PropInspectionManager,
  computePropInspectionCameraFrame,
} from './components/PropInspector';
import { createSoftwareDisplayController } from './components/software-display/SoftwareDisplay';
import { isSoftwareBadgePropId } from './components/software-display/softwareData';
import {
  HoverLabel,
  HoveredStationScreenState,
} from './components/HoverLabel';
import { useScrollCamera } from './hooks/useScrollCamera';
import { PortfolioHUD, WorkspaceViewMode } from './ui/PortfolioHUD';
import {
  EDITORIAL_2D_SECTIONS,
  Editorial2DView,
  VignetteStageId,
  VignetteStageRuntime,
  getEditorial2DRailItems,
  getEditorial2DSections,
} from './ui/Editorial2DView';
import { SubpagePopupTarget } from './ui/SubpagePopupModal';
import { LoadingScreen } from './ui/LoadingScreen';
import {
  AssemblyBeatState,
  AssemblyPhaseId,
  PHASE_SHORT_NAMES,
  RoomAssemblyController,
  createRoomAssemblyController,
  resolveAssemblyBeatState,
} from './animations/roomAssembly';
import {
  awaitStartupAssets,
  collectSceneTextureAssetPromises,
} from './animations/assetPreloader';
import {
  InteractiveMonitorDisplay,
  MonitorScreenHit,
  resolveMonitorUvHit,
} from './utils/materials';

import {
  GalleryCollectionId,
  resolveGalleryIdForTarget,
} from './content/visualArtsGallery';
import {
  computeDynamicSSAOIntensity,
  createStudioSSAOPipeline,
} from './utils/studioSSAO';
import {
  resolve3DClickRoute,
  resolveHoverActionHint,
  resolvePrimarySectionForTarget,
} from './utils/studioClickRouter';
import {
  BEHANCE_DISPLAY_PROP_ID,
  BEHANCE_SCREEN_MESH_NAME,
  BehanceWallDisplayController,
} from './components/BehanceWallDisplay';
import {
  BEHANCE_PROFILE_URL,
  BehanceScreenHit,
  resolveBehanceScreenUV,
} from './content/behanceProjects';
import {
  PORTFOLIO_GAME_DESIGN_URL,
  PORTFOLIO_VISUAL_DESIGN_URL,
  featuredProjects,
  findProjectBySlug,
  visualsFeaturedProjects,
} from './content/featuredProjects';
import {
  ORDERED_2D_SECTION_IDS,
  PortfolioRoute,
  WorkspacePersona,
  map2DSectionToCameraSection,
  mapCameraSectionTo2DSection,
  parseHashToLocationState,
  resolveRouteForStudioTarget,
  resolveRouteFromPortfolioUrl,
  serializeRouteToPath,
  serializeWorkspaceLocation,
} from './routing/portfolioRoutes';
import { PortfolioWebsiteShell } from './site/PortfolioWebsiteShell';
import {
  AnalyticsContext,
  initPortfolioAnalytics,
  resolveAnalyticsContext,
  syncLatestAnalyticsContext,
  trackProjectOpen,
  trackRoutePageView,
  trackStationDwell,
  trackStudioInteraction,
  trackViewModeSwitch,
} from './utils/analytics';

const VIEW_MODE_STORAGE_KEY = 'deen_workspace_view_mode_v2';

function shouldBypassStartupAnimation(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.innerWidth < 768) return true;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return true;
  } catch {
    // Ignore URL parsing errors
  }
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return true;
  }
  return false;
}

function readStoredDesktopViewMode(): WorkspaceViewMode | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY);
    if (raw === '3d' || raw === '2d') return raw;
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
  return null;
}

function persistDesktopViewMode(mode: WorkspaceViewMode): void {
  if (typeof window === 'undefined' || window.innerWidth < 768) return;
  try {
    window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota / privacy errors
  }
}

type WorkspaceReturnContext = {
  mode: WorkspaceViewMode;
  persona: WorkspacePersona;
  activeSection: number;
  selectedPropId: string | null;
  openDrawerId: DrawerId | null;
};

const VIGNETTE_STATION_CENTERS: Record<HobbyId, [number, number]> = {
  monitor: [-0.56, -0.96],
  painting: [-1.18, 0.17],
  digitalpainting: [-1.11, -0.37],
  gaming: [-0.53, -0.80],
  selfhosting: [1.28, -0.78],
  electronics: [-0.22, -1.22],
  photography: [-0.80, -1.18],
  piano: [0.88, -0.80],
  printing: [-0.12, -1.24],
  contact: [-0.98, 0.70],
};

function computeVignetteCameraPose(
  stageId: VignetteStageId,
  aspect: number,
  yaw: number,
  pitch: number,
  scrollOffset = 0,
  entranceBlend = 1,
  tourTime = 0,
  tourBlend = 0,
): {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
} {
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1.25;
  const vpW = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const isMobileViewport = vpW < 768;
  const isSmallMobile = vpW < 440;
  const isTabletViewport = vpW >= 768 && vpW < 1024;

  // Dolly-out multiplier when a slide is entering or exiting the single sticky stage
  const choreoDolly = 1 + (1 - Math.max(0, Math.min(1, entranceBlend))) * 0.28;

  if (stageId === 'overview') {
    const baseTarget: [number, number, number] = [-0.08, 0.78, -0.08];
    const dx = 6.55;
    const dy = 3.98;
    const dz = 6.65;

    const aspectFit = safeAspect < 1.18 ? 1.18 / safeAspect : 1.0;
    const viewportFit = isSmallMobile
      ? safeAspect > 1.5
        ? 1.05
        : 0.96
      : isMobileViewport
        ? 0.96
        : isTabletViewport
          ? 0.98
          : 0.95;

    const clampedTourBlend =
      tourBlend > 0.001 ? Math.max(0, Math.min(1, tourBlend)) : 0;

    let tourYaw = 0;
    let tourElev = 0;
    let tourDistScale = 1;
    let tourFloatY = 0;

    if (clampedTourBlend > 0) {
      if (isMobileViewport) {
        const tour = computeMobileWorkspaceTour(tourTime);
        tourYaw = tour.yawOffset * 0.76 * clampedTourBlend;
        tourElev = tour.elevationOffset * 0.16 * clampedTourBlend;
        tourDistScale = THREE.MathUtils.lerp(
          1,
          0.92 + 0.08 * tour.distanceScale,
          clampedTourBlend,
        );
        tourFloatY = Math.sin(tourTime * 1.1) * 0.025 * clampedTourBlend;
      } else {
        tourYaw = Math.sin(tourTime * 0.42) * 0.095 * clampedTourBlend;
        tourFloatY = Math.sin(tourTime * 0.95) * 0.022 * clampedTourBlend;
      }
    }

    const distanceBoost =
      aspectFit * viewportFit * choreoDolly * tourDistScale;

    const effectiveYaw = yaw + scrollOffset * 0.35 + tourYaw;
    const cosY = Math.cos(-effectiveYaw);
    const sinY = Math.sin(-effectiveYaw);
    const rotX = (dx * cosY - dz * sinY) * distanceBoost;
    const rotZ = (dx * sinY + dz * cosY) * distanceBoost;
    const rotY =
      (dy + tourElev + pitch * 1.65 + scrollOffset * 0.36) * distanceBoost;

    const targetX = baseTarget[0];
    const targetY = baseTarget[1] - tourFloatY;
    const targetZ = baseTarget[2];

    return {
      position: [targetX + rotX, targetY + rotY, targetZ + rotZ],
      target: [targetX, targetY, targetZ],
      fov: isMobileViewport ? 29.5 : 28.5,
    };
  }

  const station = HOBBY_STATION_MAP[stageId];
  const trueXZ = VIGNETTE_STATION_CENTERS[stageId] ?? [
    station.position[0],
    station.position[2],
  ];
  const targetX = trueXZ[0];
  const targetY = station.cameraTarget[1] + (isMobileViewport ? 0.015 : 0);
  const targetZ = trueXZ[1];

  const dx = station.cameraPosition[0] - station.cameraTarget[0];
  const dy = station.cameraPosition[1] - station.cameraTarget[1];
  const dz = station.cameraPosition[2] - station.cameraTarget[2];

  const aspectBoost =
    safeAspect < 1.05 ? 1 + (1.05 - safeAspect) * 0.34 : 0.95;
  const viewportBoost = isSmallMobile
    ? 1.32
    : isMobileViewport
      ? 1.22
      : isTabletViewport
        ? 1.08
        : 0.95;
  const distanceBoost = Math.max(aspectBoost, viewportBoost) * choreoDolly;

  return {
    position: [
      targetX + dx * distanceBoost,
      targetY + (dy + pitch * 0.55 + scrollOffset * 0.08) * distanceBoost,
      targetZ + dz * distanceBoost,
    ],
    target: [targetX, targetY, targetZ],
    fov: Math.min(
      40,
      station.fov + (isSmallMobile ? 5 : isMobileViewport ? 3.5 : safeAspect < 0.95 ? 3 : 1),
    ),
  };
}

declare global {
  interface Window {
    __DEEN_WORKSPACE__?: {
      focusProp: (propId: string) => boolean;
      toggleDrawer: (id: DrawerId) => Promise<boolean>;
      closeAllDrawers: () => void;
      getDrawerRegistry: () => DrawerSystemController['assetRegistry'] | null;
      getRegisteredPropIds: () => string[];
      openGallery: (id: GalleryCollectionId | null) => void;
      setViewMode?: (mode: WorkspaceViewMode) => void;
    };
  }
}

const SUB_PROP_METADATA: Record<
  string,
  { title: string; category: string; subtitle: string }
> = {
  'esp32-module': {
    title: 'ESP32',
    category: 'Physical Computing',
    subtitle:
      'I use ESP32 boards to prototype tactile inputs, switches, and connected interaction ideas.',
  },
  'oled-breakout': {
    title: 'OLED Sensor',
    category: 'Embedded UI',
    subtitle:
      'Testing crisp micro-typography and live state feedback on a compact monochrome screen.',
  },
  'jumper-wires': {
    title: 'Jumper Wires',
    category: 'Rapid Prototyping',
    subtitle:
      'Breadboard wiring for fast circuit iteration and testing custom hardware inputs.',
  },
  'painting-easel': {
    title: 'Painting',
    category: 'PAINTING GALLERY · FINE ARTS',
    subtitle:
      'Traditional canvas studies rooted in my BFA in Painting. Open Painting Gallery.',
  },
  'painting-palette': {
    title: 'Palette',
    category: 'PAINTING GALLERY · FINE ARTS',
    subtitle:
      'Mixing oil, acrylic, and gouache harmonies to study color temperature and value.',
  },
  'painting-brushes': {
    title: 'Brushes',
    category: 'PAINTING GALLERY · FINE ARTS',
    subtitle:
      'Brushwork studies exploring edge control, texture, and painterly visual storytelling.',
  },
  ipad: {
    title: 'iPad',
    category: 'DIGITAL PAINTING · CONCEPT ART',
    subtitle:
      'Digital illustration, character design, and lighting studies in Photoshop & Procreate.',
  },
  'apple-pencil': {
    title: 'Apple Pencil',
    category: 'DIGITAL PAINTING · CONCEPT ART',
    subtitle: 'Sketching concepts, character studies, and lighting exercises in Procreate.',
  },
  'shelf-books': {
    title: 'Books',
    category: 'Top Shelf · Game Design Books',
    subtitle:
      'The Art of Game Design, Rules of Play, Game Feel, Level Design, Theory of Fun & World Systems.',
  },
  'shelf-manga': {
    title: 'Manga',
    category: 'Upper-Left Cubby · Manga Library',
    subtitle:
      'Attack on Titan, One Piece, Naruto, One Punch Man, Demon Slayer, Solo Leveling, Jujutsu Kaisen & Chainsaw Man.',
  },
  'shelf-game-cds': {
    title: 'Games',
    category: 'Lower-Left Cubby · Game Collection',
    subtitle:
      "Gris, Rainbow Six Siege, Celeste, Hades, Hollow Knight, Need for Speed, Call of Duty, The Crew & Assassin's Creed.",
  },
};

function resolveStationIdFromPropId(
  propId: string | null | undefined,
): HobbyId | null {
  if (!propId) return null;
  if (propId.startsWith('station-')) {
    return propId.slice('station-'.length) as HobbyId;
  }
  switch (propId) {
    case 'painting-easel':
    case 'painting-palette':
    case 'painting-brushes':
      return 'painting';
    case 'ipad':
    case 'apple-pencil':
      return 'digitalpainting';
    case 'mechanical-keyboard':
    case 'gaming-mouse':
    case 'gamepad-controller':
    case 'badminton-shuttlecock':
      return 'gaming';
    case 'esp32-module':
    case 'oled-breakout':
    case 'jumper-wires':
      return 'electronics';
    case 'contact-phone':
    case 'contact-envelope':
      return 'contact';
    default:
      return null;
  }
}

/**
 * Traverses a 3D group hierarchy and extracts any sub-objects tagged with `userData.inspectPropId`.
 */
function collectTaggedSubProps(root: THREE.Object3D): InspectableSubPropMeta[] {
  const results: InspectableSubPropMeta[] = [];
  const seen = new Set<string>();

  root.traverse((obj) => {
    const propId = obj.userData?.inspectPropId as string | undefined;
    if (!propId || seen.has(propId)) return;

    // Only register the top-most tagged group/mesh for each unique propId
    seen.add(propId);
    const meta = SUB_PROP_METADATA[propId];
    const fallbackTitle = propId.startsWith('cert-')
      ? 'Academic Degree Certificate'
      : propId.startsWith('plaque-')
        ? 'Professional Certification Plaque'
        : propId
            .replace(/[-_]/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase());
    const fallbackCategory = propId.startsWith('cert-')
      ? 'Academic Credentials'
      : propId.startsWith('plaque-')
        ? 'Industry Certifications'
        : 'Studio Detail';

    results.push({
      propId,
      title: String(obj.userData?.propTitle ?? meta?.title ?? fallbackTitle),
      category: String(
        obj.userData?.propCategory ?? meta?.category ?? fallbackCategory,
      ),
      subtitle: String(
        obj.userData?.propSubtitle ??
          meta?.subtitle ??
          'Interactive studio object. Drag to rotate view or scroll to zoom.',
      ),
      object: obj,
      drawerId: obj.userData?.drawerId as DrawerId | undefined,
    });
  });

  return results;
}

/**
 * Computes an unobstructed camera pose looking directly into an open under-desk drawer tray
 * from the center of the room (`+X` of the left desk wing, where X > -1.15 is completely clear of the tabletop).
 */
function getOpenDrawerCameraFrame(drawerId: DrawerId): {
  id: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
} {
  const drawerWorldY =
    drawerId === 1 ? 0.53 : drawerId === 2 ? 0.35 : 0.17;
  return {
    id: `drawer-${drawerId}`,
    position: [-0.31, drawerWorldY + 0.48, 0.16],
    target: [-0.66, drawerWorldY - 0.02, 0.04],
    fov: 30,
  };
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const initialLocationState = useRef(
    typeof window !== 'undefined'
      ? parseHashToLocationState(
          window.location.hash,
          window.location.pathname + window.location.search,
        )
      : {
          route: { page: 'home' } as PortfolioRoute,
          studioMode: '2d' as const,
          persona: 'default' as WorkspacePersona,
        },
  ).current;

  const [workspacePersona, setWorkspacePersona] = useState<WorkspacePersona>(
    () => initialLocationState.persona,
  );
  const workspacePersonaRef = useRef<WorkspacePersona>(workspacePersona);
  workspacePersonaRef.current = workspacePersona;

  // Unified [ 3D | 2D ] workspace state:
  // - Mobile (< 768px) strictly enforces 2D Accessible View without overwriting desktop storage
  // - Desktop (>= 768px) defaults to 3D Spatial Room ('3d') while keeping 2D Accessible View ('2d') switchable anytime
  const [viewMode, setViewModeState] = useState<WorkspaceViewMode>(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      return '2d';
    }
    if (initialLocationState.persona === 'visuals') {
      return initialLocationState.studioMode;
    }
    const rawHash =
      typeof window !== 'undefined' ? window.location.hash.trim() : '';
    if (rawHash === '#/studio/2d' || rawHash === '#/2d') {
      return '2d';
    }
    if (rawHash === '#/studio' || rawHash === '#/studio/3d' || rawHash === '#/3d') {
      return '3d';
    }
    return readStoredDesktopViewMode() ?? '3d';
  });
  const [activeRoute, setActiveRoute] = useState<PortfolioRoute>(
    () => initialLocationState.route,
  );
  const activeRouteRef = useRef<PortfolioRoute>(activeRoute);
  activeRouteRef.current = activeRoute;

  const [cameFromVisuals, setCameFromVisuals] = useState<boolean>(false);

  const [workspaceReturnContext, setWorkspaceReturnContext] =
    useState<WorkspaceReturnContext | null>(null);
  const workspaceReturnContextRef = useRef<WorkspaceReturnContext | null>(null);

  const [isModeTransitioning, setIsModeTransitioning] =
    useState<boolean>(false);
  const modeTransitionTimerRef = useRef<number>(0);
  const [isResumeOpen, setIsResumeOpen] = useState<boolean>(false);
  const [scrollTo2DSectionRequest, setScrollTo2DSectionRequest] = useState<{
    index: number;
    nonce: number;
    immediate?: boolean;
  } | null>(null);

  const viewModeRef = useRef<WorkspaceViewMode>(viewMode);
  viewModeRef.current = viewMode;

  const vignetteStagesRef = useRef<Map<VignetteStageId, VignetteStageRuntime>>(
    new Map(),
  );

  // Loading & 120 BPM Room Assembly Experience State
  const [loadingProgress, setLoadingProgress] = useState<number>(() =>
    shouldBypassStartupAnimation() ? 100 : 0,
  );
  const [loadingStage, setLoadingStage] = useState<string>(() =>
    shouldBypassStartupAnimation()
      ? 'Creative workspace ready.'
      : 'Initializing 3D studio environment...',
  );
  const [assemblyPhase, setAssemblyPhase] = useState<AssemblyPhaseId>(() =>
    shouldBypassStartupAnimation() ? 'lighting' : 'foundation',
  );
  const assemblyBeatStateRef = useRef<AssemblyBeatState>(
    resolveAssemblyBeatState(0),
  );
  const loadingProgressRef = useRef<number>(
    shouldBypassStartupAnimation() ? 100 : 0,
  );
  const assemblyPhaseRef = useRef<AssemblyPhaseId>(
    shouldBypassStartupAnimation() ? 'lighting' : 'foundation',
  );
  const loadingStageTagRef = useRef<string | null>(
    shouldBypassStartupAnimation() ? null : 'VERIFYING ASSETS',
  );
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(() =>
    typeof window === 'undefined' ? true : window.innerWidth >= 768,
  );
  const [isSceneReady, setIsSceneReady] = useState<boolean>(() =>
    shouldBypassStartupAnimation(),
  );
  const [isTapeSettled, setIsTapeSettled] = useState<boolean>(() =>
    shouldBypassStartupAnimation(),
  );
  const [loadingError, setLoadingError] = useState<string | null>(null);

  const isSceneReadyRef = useRef<boolean>(isSceneReady);
  isSceneReadyRef.current = isSceneReady;
  const isChromeUnlocked = isSceneReady && isTapeSettled;
  const isChromeUnlockedRef = useRef<boolean>(isChromeUnlocked);
  isChromeUnlockedRef.current = isChromeUnlocked;
  const interiorLightRevealRef = useRef<number>(
    shouldBypassStartupAnimation() ? 1 : 0,
  );
  const roomAssemblyRef = useRef<RoomAssemblyController | null>(null);

  const {
    activeSection,
    continuousProgressRef,
    jumpToSection,
    stepSection,
    setActiveSectionSilently,
    onSnapResetRef,
    onWheelZoomRef,
    isScrollSnapActive,
  } = useScrollCamera(
    viewMode === '3d' &&
      activeRoute.page === 'home' &&
      isSceneReady &&
      isTapeSettled,
  );

  const [hoveredStation, setHoveredStation] =
    useState<HoveredStationScreenState>(null);
  const [webglAvailable, setWebglAvailable] = useState<boolean>(true);
  const [isFreeLookActive, setIsFreeLookActive] = useState<boolean>(false);
  const [hasInteractedWithMonitor, setHasInteractedWithMonitor] =
    useState<boolean>(false);
  const [hoveredMonitorProjectIndex, setHoveredMonitorProjectIndex] = useState<
    number | null
  >(null);

  // Individual Prop, Drawer & Visual Arts Gallery State
  const [selectedPropInfo, setSelectedPropInfo] =
    useState<InspectedPropInfo | null>(null);
  const [openDrawerId, setOpenDrawerId] = useState<DrawerId | null>(null);
  const [popupSubpageTarget, setPopupSubpageTarget] =
    useState<SubpagePopupTarget | null>(null);
  const [activeGalleryId, setActiveGalleryId] =
    useState<GalleryCollectionId | null>(null);
  const [highlightedBehanceProjectIndex, setHighlightedBehanceProjectIndex] =
    useState<number | null>(null);
  const [isNightMode, setIsNightMode] = useState<boolean>(false);

  const isNightModeRef = useRef<boolean>(false);
  isNightModeRef.current = isNightMode;

  const getAnalyticsCtx = useCallback(
    (): AnalyticsContext =>
      resolveAnalyticsContext({
        viewMode: viewModeRef.current,
        workspacePersona: workspacePersonaRef.current,
        isNightMode: isNightModeRef.current,
      }),
    [],
  );

  // Sync runtime device/mode context & initialize GA4 session metrics + outbound listener
  useEffect(() => {
    const ctx = resolveAnalyticsContext({
      viewMode,
      workspacePersona,
      isNightMode,
    });
    initPortfolioAnalytics(ctx, webglAvailable);
  }, [viewMode, workspacePersona, isNightMode, webglAvailable]);

  // Track virtual SPA pageviews across routes, 3D/2D modes, and Personas
  const lastTrackedPageKeyRef = useRef<string>('');
  useEffect(() => {
    const ctx = resolveAnalyticsContext({
      viewMode,
      workspacePersona,
      isNightMode,
    });
    syncLatestAnalyticsContext(ctx);
    const routeKey = `${activeRoute.page}|${viewMode}|${workspacePersona}|${
      activeRoute.page === 'project'
        ? activeRoute.slug
        : activeRoute.page === 'visual-design'
          ? `${activeRoute.tab ?? ''}:${activeRoute.behanceId ?? ''}`
          : activeRoute.page === 'work'
            ? activeRoute.category ?? ''
            : ''
    }`;
    if (lastTrackedPageKeyRef.current === routeKey) return;
    lastTrackedPageKeyRef.current = routeKey;
    trackRoutePageView({ route: activeRoute, ctx });
  }, [activeRoute, viewMode, workspacePersona, isNightMode]);

  // Measure station dwell time per device class & view mode when settling >= 1.2s
  useEffect(() => {
    if (activeRoute.page !== 'home') return;
    const sections =
      viewMode === '2d'
        ? getEditorial2DSections(!isDesktopViewport)
        : CAMERA_STATES;
    const stationMeta = sections[activeSection];
    if (!stationMeta) return;

    const enteredAt = Date.now();
    const ctxSnapshot = resolveAnalyticsContext({
      viewMode,
      workspacePersona,
      isNightMode: isNightModeRef.current,
    });
    return () => {
      const dwellSeconds = (Date.now() - enteredAt) / 1000;
      if (dwellSeconds >= 1.2) {
        trackStationDwell(
          stationMeta.id,
          stationMeta.name,
          dwellSeconds,
          ctxSnapshot,
        );
      }
    };
  }, [activeRoute.page, activeSection, isDesktopViewport, viewMode, workspacePersona]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isNightMode);
    return () => {
      document.documentElement.classList.remove('dark');
    };
  }, [isNightMode]);

  useEffect(() => {
    monitorDisplayRef.current?.setCuratedProjects?.(
      workspacePersona === 'visuals'
        ? visualsFeaturedProjects
        : featuredProjects,
      workspacePersona,
    );
  }, [workspacePersona]);

  const activeSectionRef = useRef<number>(activeSection);
  activeSectionRef.current = activeSection;

  const isScrollSnapActiveRef = useRef<boolean>(isScrollSnapActive);
  isScrollSnapActiveRef.current = isScrollSnapActive;

  const hasInteractedWithMonitorRef = useRef<boolean>(hasInteractedWithMonitor);
  hasInteractedWithMonitorRef.current = hasInteractedWithMonitor;

  const hoveredMonitorProjectIndexRef = useRef<number | null>(
    hoveredMonitorProjectIndex,
  );
  hoveredMonitorProjectIndexRef.current = hoveredMonitorProjectIndex;

  const hoveredIdRef = useRef<HobbyId | null>(null);
  const hoveredPropIdRef = useRef<string | null>(null);
  const isFreeLookActiveRef = useRef<boolean>(false);
  const selectedPropInfoRef = useRef<InspectedPropInfo | null>(null);
  selectedPropInfoRef.current = selectedPropInfo;

  const openDrawerIdRef = useRef<DrawerId | null>(null);
  openDrawerIdRef.current = openDrawerId;

  const cameraControllerRef = useRef<CameraController | null>(null);
  const monitorDisplayRef = useRef<InteractiveMonitorDisplay | null>(null);
  const drawerSystemRef = useRef<DrawerSystemController | null>(null);
  const propInspectorRef = useRef<PropInspectionManager | null>(null);
  const behanceControllerRef = useRef<BehanceWallDisplayController | null>(null);
  const nightModeLampRef = useRef<{ triggerPull: (night: boolean) => void } | null>(null);

  const jumpToSectionRef = useRef(jumpToSection);
  jumpToSectionRef.current = jumpToSection;

  const handleToggleNightMode = useCallback(() => {
    const nextNight = !isNightModeRef.current;
    isNightModeRef.current = nextNight;
    setIsNightMode(nextNight);
    nightModeLampRef.current?.triggerPull(nextNight);
    trackStudioInteraction(
      {
        action: 'theme_toggle',
        targetId: nextNight ? 'night' : 'day',
      },
      getAnalyticsCtx(),
    );
  }, [getAnalyticsCtx]);

  const handleResetFreeLookRef = useRef<() => void>(() => {});
  const clearFreeNavKeysRef = useRef<() => void>(() => {});

  const setViewMode = useCallback(
    (
      nextMode: WorkspaceViewMode,
      options?: {
        skipHistoryPush?: boolean;
        skipStoragePersist?: boolean;
        preserveReturnContext?: boolean;
      },
    ) => {
      const isMobileViewport =
        typeof window !== 'undefined' && window.innerWidth < 768;
      const effectiveNextMode: WorkspaceViewMode = isMobileViewport
        ? '2d'
        : nextMode;

      // Persist desktop preference ONLY when >= 768px, in default persona, and not suppressed by resize guard
      if (
        !isMobileViewport &&
        !options?.skipStoragePersist &&
        workspacePersonaRef.current === 'default'
      ) {
        persistDesktopViewMode(effectiveNextMode);
      }

      if (effectiveNextMode === viewModeRef.current) return;

      const prevMode = viewModeRef.current;

      // Clear transient hover & input state on switch
      clearFreeNavKeysRef.current();
      setHoveredStation(null);
      setHoveredMonitorProjectIndex(null);
      hoveredIdRef.current = null;
      hoveredPropIdRef.current = null;
      propInspectorRef.current?.setHoveredProp(null);
      setHighlightedBehanceProjectIndex(null);
      behanceControllerRef.current?.setDisplayHovered(false);
      behanceControllerRef.current?.setHoveredTileIndex(null);

      // Run smooth 400ms backdrop-blur crossfade transition
      window.clearTimeout(modeTransitionTimerRef.current);
      setIsModeTransitioning(true);
      modeTransitionTimerRef.current = window.setTimeout(() => {
        setIsModeTransitioning(false);
      }, 400);

      if (!options?.preserveReturnContext) {
        workspaceReturnContextRef.current = null;
        setWorkspaceReturnContext(null);
      }

      if (effectiveNextMode === '2d') {
        roomAssemblyRef.current?.skipToAssembled();
        interiorLightRevealRef.current = 1;
        setIsSceneReady(true);
        setIsTapeSettled(true);
        // Bidirectional section sync: 3D station/inspected prop -> matching 2D section
        const inspectedStationId = resolveStationIdFromPropId(
          selectedPropInfoRef.current?.propId,
        );
        if (
          selectedPropInfoRef.current ||
          openDrawerIdRef.current ||
          isFreeLookActiveRef.current
        ) {
          handleResetFreeLookRef.current();
        }
        const target2DIdx = mapCameraSectionTo2DSection(
          activeSectionRef.current,
          inspectedStationId,
        );
        setActiveSectionSilently(target2DIdx);
        setScrollTo2DSectionRequest({
          index: target2DIdx,
          nonce: Date.now(),
          immediate: true,
        });

        const targetUrl = serializeWorkspaceLocation(
          '2d',
          workspacePersonaRef.current,
        );
        if (
          !options?.skipHistoryPush &&
          typeof window !== 'undefined' &&
          activeRouteRef.current.page === 'home' &&
          window.location.pathname + window.location.hash !== targetUrl
        ) {
          window.history.pushState(
            { viewMode: '2d', persona: workspacePersonaRef.current },
            '',
            targetUrl,
          );
        }
      } else {
        // Bidirectional section sync: 2D section -> matching 3D camera state index or craft station focus
        const source2DId =
          ORDERED_2D_SECTION_IDS[activeSectionRef.current] ?? 'overview';
        const target3DIdx = map2DSectionToCameraSection(activeSectionRef.current);

        if (
          selectedPropInfoRef.current ||
          openDrawerIdRef.current ||
          isFreeLookActiveRef.current
        ) {
          handleResetFreeLookRef.current();
        }

        setActiveSectionSilently(target3DIdx);
        cameraControllerRef.current?.snapImmediately(target3DIdx);

        if (
          source2DId === 'digitalpainting' ||
          source2DId === 'painting' ||
          source2DId === 'photography' ||
          source2DId === 'printing' ||
          source2DId === 'electronics' ||
          source2DId === 'selfhosting' ||
          source2DId === 'piano' ||
          source2DId === 'gaming'
        ) {
          window.requestAnimationFrame(() => {
            handleFocusPropByIdRef.current?.(`station-${source2DId}`);
          });
        }

        const targetUrl = serializeWorkspaceLocation(
          '3d',
          workspacePersonaRef.current,
        );
        if (
          !options?.skipHistoryPush &&
          typeof window !== 'undefined' &&
          activeRouteRef.current.page === 'home' &&
          window.location.pathname + window.location.hash !== targetUrl
        ) {
          window.history.pushState(
            { viewMode: '3d', persona: workspacePersonaRef.current },
            '',
            targetUrl,
          );
        }
      }

      setViewModeState(effectiveNextMode);
      viewModeRef.current = effectiveNextMode;

      trackViewModeSwitch(
        prevMode,
        effectiveNextMode,
        options?.skipHistoryPush ? 'route_sync' : 'toggle',
        resolveAnalyticsContext({
          viewMode: effectiveNextMode,
          workspacePersona: workspacePersonaRef.current,
          isNightMode: isNightModeRef.current,
        }),
      );
    },
    [setActiveSectionSilently],
  );

  const navigateToRoute = useCallback(
    (
      nextRoute: PortfolioRoute,
      options?: { fromWorkspace?: boolean; skipHistoryPush?: boolean },
    ) => {
      const currentMode = viewModeRef.current;
      let capturedReturn: WorkspaceReturnContext | null =
        workspaceReturnContextRef.current;

      if (options?.fromWorkspace) {
        capturedReturn = {
          mode: currentMode,
          persona: workspacePersonaRef.current,
          activeSection: activeSectionRef.current,
          selectedPropId: selectedPropInfoRef.current?.propId ?? null,
          openDrawerId: openDrawerIdRef.current,
        };
        workspaceReturnContextRef.current = capturedReturn;
        setWorkspaceReturnContext(capturedReturn);
      } else if (!options?.fromWorkspace) {
        capturedReturn = null;
        workspaceReturnContextRef.current = null;
        setWorkspaceReturnContext(null);
      }

      const prevRoute = activeRouteRef.current;
      const openingProjectFromVisuals =
        nextRoute.page === 'project' && prevRoute.page === 'visual-design';
      if (nextRoute.page !== 'project') {
        setCameFromVisuals(false);
      } else {
        setCameFromVisuals(openingProjectFromVisuals);
      }

      clearFreeNavKeysRef.current();
      setHoveredStation(null);
      setHoveredMonitorProjectIndex(null);
      setPopupSubpageTarget(null);
      setActiveGalleryId(null);
      setIsResumeOpen(false);
      setActiveRoute(nextRoute);
      activeRouteRef.current = nextRoute;

      if (!options?.skipHistoryPush && typeof window !== 'undefined') {
        const nextUrl =
          nextRoute.page === 'home'
            ? serializeWorkspaceLocation(currentMode, workspacePersonaRef.current)
            : serializeRouteToPath(nextRoute);
        const currentUrl =
          window.location.pathname +
          window.location.search +
          window.location.hash;
        if (currentUrl !== nextUrl) {
          window.history.pushState(
            {
              route: nextRoute,
              fromWorkspace: capturedReturn,
              cameFromVisuals: openingProjectFromVisuals,
            },
            '',
            nextUrl,
          );
        }
      }
    },
    [],
  );

  const handleOpenSubpageAsRoute = useCallback(
    (target: SubpagePopupTarget) => {
      if (target.project) {
        const nativeMatch = findProjectBySlug(target.project.slug);
        trackProjectOpen(
          {
            slug: nativeMatch?.slug ?? target.project.slug,
            title: target.project.title,
            surface:
              viewModeRef.current === '2d'
                ? 'monitor_card'
                : '3d_monitor_uv',
          },
          getAnalyticsCtx(),
        );
        if (nativeMatch) {
          navigateToRoute(
            { page: 'project', slug: nativeMatch.slug },
            { fromWorkspace: activeRouteRef.current.page === 'home' },
          );
          return;
        }
        if (target.project.behanceId) {
          navigateToRoute(
            {
              page: 'visual-design',
              tab: 'behance',
              behanceId: target.project.behanceId,
            },
            { fromWorkspace: activeRouteRef.current.page === 'home' },
          );
          return;
        }
        navigateToRoute(
          { page: 'project', slug: target.project.slug },
          { fromWorkspace: activeRouteRef.current.page === 'home' },
        );
        return;
      }
      const resolved = resolveRouteFromPortfolioUrl(target.url);
      if (resolved) {
        navigateToRoute(resolved, {
          fromWorkspace: activeRouteRef.current.page === 'home',
        });
        return;
      }
      setPopupSubpageTarget(target);
    },
    [navigateToRoute],
  );

  const restoreWorkspaceFromContext = useCallback(
    (ctx: WorkspaceReturnContext | null) => {
      const isMobileViewport =
        typeof window !== 'undefined' && window.innerWidth < 768;
      const targetMode: WorkspaceViewMode = isMobileViewport
        ? '2d'
        : ctx?.mode ?? viewModeRef.current;

      if (ctx?.persona && ctx.persona !== workspacePersonaRef.current) {
        workspacePersonaRef.current = ctx.persona;
        setWorkspacePersona(ctx.persona);
      }
      setActiveRoute({ page: 'home' });
      activeRouteRef.current = { page: 'home' };
      workspaceReturnContextRef.current = null;
      setWorkspaceReturnContext(null);

      if (targetMode !== viewModeRef.current) {
        setViewMode(targetMode, {
          skipHistoryPush: true,
          preserveReturnContext: false,
        });
      }

      const targetSection = ctx?.activeSection ?? activeSectionRef.current;
      setActiveSectionSilently(targetSection);

      if (targetMode === '3d') {
        cameraControllerRef.current?.snapImmediately(targetSection);
        if (ctx?.selectedPropId) {
          window.setTimeout(() => {
            if (ctx.openDrawerId && drawerSystemRef.current) {
              if (drawerSystemRef.current.openDrawerId !== ctx.openDrawerId) {
                void drawerSystemRef.current.toggleDrawer(ctx.openDrawerId);
              }
            } else {
              handleFocusPropByIdRef.current?.(ctx.selectedPropId!);
            }
          }, 40);
        }
      } else {
        setScrollTo2DSectionRequest({
          index: targetSection,
          nonce: Date.now(),
          immediate: true,
        });
      }
    },
    [setActiveSectionSilently, setViewMode],
  );

  const handleFocusPropByIdRef = useRef<((propId: string) => boolean) | null>(null);

  const handleReturnToWorkspace = useCallback(() => {
    const ctx = workspaceReturnContextRef.current;
    const isMobileViewport =
      typeof window !== 'undefined' && window.innerWidth < 768;
    const targetMode: WorkspaceViewMode = isMobileViewport
      ? '2d'
      : ctx?.mode ?? viewModeRef.current;
    const targetPersona: WorkspacePersona =
      ctx?.persona ?? workspacePersonaRef.current;
    const targetUrl = serializeWorkspaceLocation(targetMode, targetPersona);
    if (
      typeof window !== 'undefined' &&
      window.location.pathname + window.location.hash !== targetUrl
    ) {
      window.history.pushState(
        { viewMode: targetMode, persona: targetPersona },
        '',
        targetUrl,
      );
    }
    restoreWorkspaceFromContext(ctx);
  }, [restoreWorkspaceFromContext]);

  // Browser Back/Forward (popstate + hashchange) sync
  useEffect(() => {
    const syncFromLocation = (e?: PopStateEvent) => {
      const parsed = parseHashToLocationState(
        window.location.hash,
        window.location.pathname + window.location.search,
      );
      const isMobileViewport = window.innerWidth < 768;

      if (parsed.route.page !== 'home') {
        const stateObj = e?.state as {
          fromWorkspace?: WorkspaceReturnContext;
          cameFromVisuals?: boolean;
        } | null;
        const historyCtx = stateObj?.fromWorkspace ?? null;
        setCameFromVisuals(Boolean(stateObj?.cameFromVisuals));
        workspaceReturnContextRef.current = historyCtx;
        setWorkspaceReturnContext(historyCtx);
        setActiveRoute(parsed.route);
        activeRouteRef.current = parsed.route;
        return;
      }

      setCameFromVisuals(false);
      setActiveRoute({ page: 'home' });
      activeRouteRef.current = { page: 'home' };

      const targetPersona: WorkspacePersona =
        (
          e?.state as { persona?: WorkspacePersona } | null
        )?.persona ?? parsed.persona;
      if (targetPersona !== workspacePersonaRef.current) {
        workspacePersonaRef.current = targetPersona;
        setWorkspacePersona(targetPersona);
      }

      const rawHash = window.location.hash.trim();
      const targetMode: WorkspaceViewMode = isMobileViewport
        ? '2d'
        : targetPersona === 'visuals'
          ? parsed.studioMode
          : rawHash === '#/studio' || rawHash === '#/studio/3d' || rawHash === '#/3d'
            ? '3d'
            : rawHash === '#/studio/2d' || rawHash === '#/2d'
              ? '2d'
              : readStoredDesktopViewMode() ?? parsed.studioMode;

      const stateCtx =
        (e?.state as { fromWorkspace?: WorkspaceReturnContext } | null)
          ?.fromWorkspace ?? workspaceReturnContextRef.current;
      if (stateCtx) {
        restoreWorkspaceFromContext({
          ...stateCtx,
          mode: targetMode,
          persona: targetPersona,
        });
      } else if (targetMode !== viewModeRef.current) {
        setViewMode(targetMode, {
          skipHistoryPush: true,
          skipStoragePersist: true,
        });
      }
    };

    const onPopState = (e: PopStateEvent) => syncFromLocation(e);
    const onHashChange = () => syncFromLocation();

    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [restoreWorkspaceFromContext, setViewMode]);

  // Enforce Mobile (< 768px) -> '2d' without overwriting desktop localStorage preference;
  // restore saved desktop preference cleanly when resized back >= 768px.
  useEffect(() => {
    let wasMobile = window.innerWidth < 768;
    const handleViewportModeAdaptation = () => {
      const nowMobile = window.innerWidth < 768;
      setIsDesktopViewport(!nowMobile);
      if (nowMobile && viewModeRef.current !== '2d') {
        setViewMode('2d', {
          skipHistoryPush: true,
          skipStoragePersist: true,
        });
      } else if (wasMobile && !nowMobile) {
        const preferredDesktop =
          workspacePersonaRef.current === 'visuals'
            ? parseHashToLocationState(
                window.location.hash,
                window.location.pathname + window.location.search,
              ).studioMode
            : readStoredDesktopViewMode() ?? '3d';
        if (preferredDesktop !== viewModeRef.current) {
          setViewMode(preferredDesktop, {
            skipHistoryPush: true,
            skipStoragePersist: true,
          });
        }
      }
      wasMobile = nowMobile;
    };
    handleViewportModeAdaptation();
    window.addEventListener('resize', handleViewportModeAdaptation);
    return () =>
      window.removeEventListener('resize', handleViewportModeAdaptation);
  }, [setViewMode]);

  // Global keyboard shortcuts:
  // - 'M': toggle between 3D and 2D (desktop >= 768px only)
  // - 'R': replay 120 BPM room assembly (desktop >= 768px, switches to 3D automatically if in 2D)
  useEffect(() => {
    const handleModeKeyDown = (e: KeyboardEvent) => {
      if (window.innerWidth < 768) return;
      if (activeRouteRef.current.page !== 'home') return;
      if (!isChromeUnlockedRef.current) return;
      const targetEl = e.target as HTMLElement | null;
      const tag = targetEl?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        targetEl?.isContentEditable
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === 'KeyM') {
        e.preventDefault();
        setViewMode(viewModeRef.current === '3d' ? '2d' : '3d');
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        clearFreeNavKeysRef.current();
        handleResetFreeLookRef.current();
        setActiveSectionSilently(0);
        cameraControllerRef.current?.snapImmediately(0);

        const triggerReplay = () => {
          roomAssemblyRef.current?.replayAssembly();
        };
        if (viewModeRef.current === '2d') {
          setViewMode('3d');
          window.requestAnimationFrame(() => {
            cameraControllerRef.current?.snapImmediately(0);
            triggerReplay();
          });
        } else {
          triggerReplay();
        }
      }
    };
    window.addEventListener('keydown', handleModeKeyDown);
    return () => window.removeEventListener('keydown', handleModeKeyDown);
  }, [setActiveSectionSilently, setViewMode]);

  const handleSelectSection = useCallback(
    (index: number) => {
      if (viewModeRef.current === '2d') {
        setActiveSectionSilently(index);
        setScrollTo2DSectionRequest({ index, nonce: Date.now() });
      } else {
        jumpToSection(index);
      }
    },
    [jumpToSection, setActiveSectionSilently],
  );

  const vignetteInteractionRef = useRef<{
    onPointerMove?: (
      stageId: VignetteStageId,
      clientX: number,
      clientY: number,
      rect: DOMRect,
    ) => void;
    onClick?: (
      stageId: VignetteStageId,
      clientX: number,
      clientY: number,
      rect: DOMRect,
    ) => void;
    onPointerLeave?: (stageId: VignetteStageId) => void;
  }>({});

  const handleInteractWithMonitor = useCallback(() => {
    setHasInteractedWithMonitor(true);
    hasInteractedWithMonitorRef.current = true;
  }, []);

  // Automatically dismiss initial monitor guidance if user navigates to Monitor (State 01)
  useEffect(() => {
    if (activeSection === 1 && !hasInteractedWithMonitor) {
      setHasInteractedWithMonitor(true);
      hasInteractedWithMonitorRef.current = true;
    }
    if (activeSection === 1) {
      setHoveredStation(null);
    }
  }, [activeSection, hasInteractedWithMonitor]);

  const handleFocusPropById = useCallback((propId: string): boolean => {
    const inspector = propInspectorRef.current;
    const ctrl = cameraControllerRef.current;
    if (!inspector || !ctrl) return false;

    const entry = inspector.getProp(propId);
    if (!entry) return false;

    const info = inspector.setSelectedProp(propId);
    selectedPropInfoRef.current = info;
    setSelectedPropInfo(info);
    trackStudioInteraction(
      { action: 'prop_inspect', targetId: propId },
      getAnalyticsCtx(),
    );

    const frame = computePropInspectionCameraFrame(
      entry.object,
      entry.propId,
      entry.drawerId,
    );
    ctrl.setCustomFocusFrame({
      id: propId,
      position: frame.position,
      target: frame.target,
      fov: frame.fov ?? (isSoftwareBadgePropId(propId) ? 30 : 28),
    });
    isFreeLookActiveRef.current = true;
    setIsFreeLookActive(true);
    return true;
  }, []);
  handleFocusPropByIdRef.current = handleFocusPropById;

  const handleToggleDrawer = useCallback(async (id: DrawerId): Promise<boolean> => {
    const ds = drawerSystemRef.current;
    const inspector = propInspectorRef.current;
    const ctrl = cameraControllerRef.current;
    if (!ds || !inspector || !ctrl) return false;

    const opened = await ds.toggleDrawer(id, (lazyProps) => {
      inspector.registerProps(lazyProps);
    });

    const nextOpenId = ds.openDrawerId;
    openDrawerIdRef.current = nextOpenId;
    setOpenDrawerId(nextOpenId);

    if (opened) {
      const propId = `drawer-${id}`;
      trackStudioInteraction(
        { action: 'drawer_open', targetId: propId },
        getAnalyticsCtx(),
      );
      const info = inspector.setSelectedProp(propId);
      selectedPropInfoRef.current = info;
      setSelectedPropInfo(info);

      ctrl.setCustomFocusFrame(getOpenDrawerCameraFrame(id));
      isFreeLookActiveRef.current = true;
      setIsFreeLookActive(true);
    } else if (!nextOpenId) {
      inspector.setSelectedProp(null);
      selectedPropInfoRef.current = null;
      setSelectedPropInfo(null);
      ctrl.setCustomFocusFrame(null);
      const active = ctrl.isFreeLookActive();
      isFreeLookActiveRef.current = active;
      setIsFreeLookActive(active);
    }

    return opened;
  }, []);

  const handleResetFreeLook = useCallback(() => {
    drawerSystemRef.current?.closeAllDrawers();
    openDrawerIdRef.current = null;
    setOpenDrawerId(null);

    propInspectorRef.current?.setSelectedProp(null);
    selectedPropInfoRef.current = null;
    setSelectedPropInfo(null);
    setHighlightedBehanceProjectIndex(null);
    behanceControllerRef.current?.setHoveredTileIndex(null);
    behanceControllerRef.current?.focusProjectIndex(null);
    behanceControllerRef.current?.setDisplayHovered(false);

    cameraControllerRef.current?.resetFreeLook();
    isFreeLookActiveRef.current = false;
    setIsFreeLookActive(false);
  }, []);
  handleResetFreeLookRef.current = handleResetFreeLook;

  const handleHoverBehanceProject = useCallback((index: number | null) => {
    behanceControllerRef.current?.setHoveredTileIndex(index);
    behanceControllerRef.current?.focusProjectIndex(index);
  }, []);

  const handleFreeNavStep = useCallback(
    (
      input: Partial<FreeNavInputState>,
      lookYawDelta = 0,
      lookPitchDelta = 0,
    ) => {
      const ctrl = cameraControllerRef.current;
      if (!ctrl) return;
      if (lookYawDelta !== 0 || lookPitchDelta !== 0) {
        ctrl.addLookRotation(lookYawDelta, lookPitchDelta);
      }
      if (Object.keys(input).length > 0) {
        ctrl.applyDiscreteStep(input, 0.24);
      }
      const active = ctrl.isFreeLookActive();
      isFreeLookActiveRef.current = active;
      setIsFreeLookActive(active);
    },
    [],
  );

  // Disable right-click context menu across the entire website
  useEffect(() => {
    const preventContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };
    window.addEventListener('contextmenu', preventContextMenu);
    return () => {
      window.removeEventListener('contextmenu', preventContextMenu);
    };
  }, []);

  const navigateToRouteRef = useRef(navigateToRoute);
  navigateToRouteRef.current = navigateToRoute;

  useEffect(() => {
    if (!isDesktopViewport) {
      interiorLightRevealRef.current = 1;
      setLoadingProgress(100);
      setLoadingStage('Ready');
      setIsSceneReady(true);
      setIsTapeSettled(true);
      return;
    }
    const container = canvasMountRef.current;
    if (!container) return;

    // 0. Configure THREE.DefaultLoadingManager to track any external/procedural asset loads
    THREE.DefaultLoadingManager.onProgress = (_url, loaded, total) => {
      if (total > 0) {
        const ratio = Math.min(1, loaded / total);
        loadingProgressRef.current = Math.max(
          loadingProgressRef.current,
          Math.round(5 + ratio * 15),
        );
      }
    };
    THREE.DefaultLoadingManager.onError = (url) => {
      console.warn('Non-fatal asset load warning:', url);
    };

    // 1. Detect software WebGL vs hardware GPU
    let isSoftwareGl = false;
    try {
      const probeCanvas = document.createElement('canvas');
      const gl =
        probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!gl) {
        setWebglAvailable(false);
        interiorLightRevealRef.current = 1;
        setIsSceneReady(true);
        setIsTapeSettled(true);
        return;
      }
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
        gpu,
      );
    } catch {
      setWebglAvailable(false);
      interiorLightRevealRef.current = 1;
      setIsSceneReady(true);
      setIsTapeSettled(true);
      return;
    }

    // 2. Initialize Single WebGLRenderer
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      });
    } catch {
      setWebglAvailable(false);
      interiorLightRevealRef.current = 1;
      setIsSceneReady(true);
      setIsTapeSettled(true);
      return;
    }

    loadingProgressRef.current = Math.max(loadingProgressRef.current, 12);

    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setSize(width, height);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    renderer.domElement.setAttribute('data-testid', 'studio-3d-canvas');
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 3. Scene, Fog & Studio Environment Reflection
    const scene = new THREE.Scene();
    const bgHex = 0xdfd3c3;
    scene.background = null;
    scene.fog = new THREE.FogExp2(bgHex, 0.0012);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04,
    ).texture;
    scene.environmentIntensity = 0.44;
    pmremGenerator.dispose();

    // 4. Perspective Camera & Controller (plus Dedicated 2D Vignette Camera)
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.08, 45);
    const vignetteCamera = new THREE.PerspectiveCamera(30, 1, 0.06, 40);
    const cameraController = new CameraController(camera);
    cameraControllerRef.current = cameraController;

    onSnapResetRef.current = () => {
      const hadActiveOverride = Boolean(
        selectedPropInfoRef.current ||
          openDrawerIdRef.current ||
          isFreeLookActiveRef.current ||
          cameraController.hasCustomFocus(),
      );

      drawerSystemRef.current?.closeAllDrawers();
      openDrawerIdRef.current = null;
      setOpenDrawerId(null);

      propInspectorRef.current?.setSelectedProp(null);
      propInspectorRef.current?.setHoveredProp(null);
      selectedPropInfoRef.current = null;
      setSelectedPropInfo(null);

      setHighlightedBehanceProjectIndex(null);
      behanceControllerRef.current?.setDisplayHovered(false);
      behanceControllerRef.current?.setHoveredTileIndex(null);
      behanceControllerRef.current?.focusProjectIndex(null);

      hoveredIdRef.current = null;
      hoveredPropIdRef.current = null;
      setHoveredStation(null);

      cameraController.resetFreeLook();
      if (isFreeLookActiveRef.current) {
        isFreeLookActiveRef.current = false;
        setIsFreeLookActive(false);
      }

      return hadActiveOverride;
    };

    onWheelZoomRef.current = (deltaY: number, e: WheelEvent) => {
      if (viewModeRef.current !== '3d' || activeRouteRef.current.page !== 'home') {
        return false;
      }
      // Unity Scene View Dolly Zoom ONLY when explicitly holding Alt or Right-Mouse-Button.
      // Normal mouse-wheel / trackpad scrolling must always snap cleanly between sections.
      const isUnityModifierZoom = e.altKey || (e.buttons & 2) !== 0;
      if (isUnityModifierZoom) {
        const zoomStep = THREE.MathUtils.clamp(deltaY * 0.0014, -0.22, 0.22);
        cameraController.addZoomDelta(zoomStep);
        return true;
      }
      return false;
    };

    // 5. Warm Sunlit Architectural Diorama Studio Lighting Rig
    // Restrained skylight & warm walnut bounce preserves rich under-desk and shelf shadow depth
    const hemiLight = new THREE.HemisphereLight(0xfff6ea, 0x7a593d, 0.56);
    hemiLight.position.set(0, 5, 0);
    scene.add(hemiLight);

    // Primary overhead-front architectural softbox key light casting silky soft shadows
    const keyLight = new THREE.DirectionalLight(0xfff2dc, 1.88);
    keyLight.position.set(1.9, 5.9, 3.6);
    keyLight.target.position.set(-0.15, 0.78, -0.35);
    scene.add(keyLight.target);

    keyLight.castShadow = true;
    const shadowRes = isSoftwareGl ? 1024 : 2048;
    keyLight.shadow.mapSize.set(shadowRes, shadowRes);
    const d = 2.95;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.018;
    keyLight.shadow.radius = 4.2;
    scene.add(keyLight);

    // Subtle cool-daylight sky fill for warm-vs-cool architectural shadow separation
    const fillRimLight = new THREE.DirectionalLight(0xe6f1fa, 0.26);
    fillRimLight.position.set(-2.5, 3.4, 2.8);
    scene.add(fillRimLight);

    // Soft warm-ivory overhead daylight wash across the left signage wall, painting easel & iPad
    const paintingWarmLight = new THREE.PointLight(0xfff4e2, 0.56, 3.0, 1.9);
    paintingWarmLight.position.set(-0.92, 2.28, 0.30);
    scene.add(paintingWarmLight);

    // Subtle warm under-desk floor bounce (stays moody & grounded when closed; lifts smoothly when a drawer opens)
    const drawerFillLight = new THREE.PointLight(0xffe5c2, 0.34, 1.85, 2.0);
    drawerFillLight.position.set(-0.82, 0.62, 0.32);
    scene.add(drawerFillLight);

    // Practical warm amber desk lamp glow at the back-left L-desk corner
    const leftCornerLampLight = new THREE.PointLight(0xffbc58, 0.85, 1.4, 2.0);
    leftCornerLampLight.position.set(-1.36, 0.96, -1.14);
    scene.add(leftCornerLampLight);

    // Practical warm amber desk lamp glow right of the monitor between plant & NAS
    const rightDeskLampLight = new THREE.PointLight(0xffbc58, 0.90, 1.5, 2.0);
    rightDeskLampLight.position.set(0.06, 0.96, -1.14);
    scene.add(rightDeskLampLight);

    // Steep overhead warm-gallery accent above the Software & Creative Tools board (zero frontal glare)
    const softwareGalleryAccentLight = new THREE.PointLight(0xfff3de, 0.36, 1.95, 2.0);
    softwareGalleryAccentLight.position.set(-0.93, 2.28, -0.82);
    scene.add(softwareGalleryAccentLight);

    // Warm gallery shelf accent across Bookshelf, Manga, Game CDs, Arduino & Camera
    const centerRackWarmLight = new THREE.PointLight(0xffe8c6, 0.50, 1.9, 2.0);
    centerRackWarmLight.position.set(0.26, 2.06, -0.86);
    scene.add(centerRackWarmLight);

    // Warm gallery shelf accent across Upper-Right Academic Certificates & Award Plaques
    const rackWarmLight = new THREE.PointLight(0xffead0, 0.44, 1.8, 2.0);
    rackWarmLight.position.set(1.05, 2.12, -0.86);
    scene.add(rackWarmLight);

    // Hero warm golden-amber interior bay glow inside the lower-right 3D Printer cubby
    const printerBayLight = new THREE.PointLight(0xffa438, 1.65, 1.45, 2.0);
    printerBayLight.position.set(1.04, 1.60, -1.16);
    scene.add(printerBayLight);

    // Crisp restrained cool-cyan accent tucked beside the under-desk server tower
    const electronicsCoolLight = new THREE.PointLight(0x7beae0, 0.32, 1.05, 2.0);
    electronicsCoolLight.position.set(0.76, 0.44, -0.74);
    scene.add(electronicsCoolLight);

    // Practical warm golden bulb inside the right-side Botanical Pull-Chain Lamp (boosts dramatically in Night Mode)
    const nightLampLight = new THREE.PointLight(0xffbe62, 0.20, 4.2, 1.6);
    nightLampLight.position.set(1.26, 1.085, -1.18);
    scene.add(nightLampLight);

    // Practical cool-crisp monitor screen glow across desk mat, keyboard & chair (activates in Night Mode)
    const monitorScreenGlowLight = new THREE.PointLight(0x8ad8ff, 0.0, 2.8, 1.7);
    monitorScreenGlowLight.position.set(-0.52, 1.12, -0.74);
    scene.add(monitorScreenGlowLight);

    // Practical teal-cyan wall halo emitted by the backlit Behance showcase (activates in Night Mode)
    const behanceWallGlowLight = new THREE.PointLight(0x68e8e0, 0.0, 2.7, 1.75);
    behanceWallGlowLight.position.set(-1.28, 1.72, 0.76);
    scene.add(behanceWallGlowLight);

    // Night-Mode-Only warm golden wall halo behind the left-wall Dinesh A circular portrait
    const portraitHaloLight = new THREE.PointLight(0xffcb78, 0.0, 2.2, 1.8);
    portraitHaloLight.position.set(-1.42, 1.96, -0.44);
    scene.add(portraitHaloLight);

    // Night-Mode-Only cozy warm task pool illuminating the left-desk painting easel, palette & envelope
    const easelNightLight = new THREE.PointLight(0xffbe64, 0.0, 2.3, 1.8);
    easelNightLight.position.set(-1.18, 1.18, 0.22);
    scene.add(easelNightLight);

    // Night-Mode-Only warm golden interior cubby light for the 3D Printer & lower shelf bay
    const printerNightLight = new THREE.PointLight(0xffb44c, 0.0, 1.8, 1.9);
    printerNightLight.position.set(-0.12, 1.72, -1.14);
    scene.add(printerNightLight);

    // Night-Mode-Only crisp blue-turquoise wall bounce so the accent wall retains true turquoise under warm yellow lamps
    const nightWallBlueFillLight = new THREE.PointLight(0x48c8de, 0.0, 4.4, 1.6);
    nightWallBlueFillLight.position.set(0.42, 1.82, -0.52);
    scene.add(nightWallBlueFillLight);

    // 6. Build Room, Continuous L-Desk Furniture (with Interactive Drawers, iPad, Apple Pencil, Rolled Canvas, GPU),
    //    Wall Hobby Rack (with Books, Manga/Anime, 3 Academic Certificates & 4 Plaques),
    //    and all 8 Interactive Stations (Monitor + 7 Hobbies)
    loadingProgressRef.current = Math.max(loadingProgressRef.current, 16);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const roomGroup = buildRoomGroup(maxAnisotropy);
    scene.add(roomGroup);
    const behanceController =
      (roomGroup.userData.behanceController as
        | BehanceWallDisplayController
        | undefined) ?? null;
    behanceControllerRef.current = behanceController;

    // Mount the physical Software & Creative Tools collector board at scene root (positioned flush to back-right wall)
    // so it remains cleanly isolated and visible when snapped to the Software section while roomGroup hides
    const softwareDisplay = createSoftwareDisplayController(maxAnisotropy);
    scene.add(softwareDisplay.rootGroup);

    const {
      furnitureGroup,
      drawerSystem,
      inspectableProps,
      nightModeLamp,
      leftCornerLampShadeMat,
    } = buildFurnitureWithSystems(maxAnisotropy);
    scene.add(furnitureGroup);
    drawerSystemRef.current = drawerSystem;
    nightModeLampRef.current = nightModeLamp;
    if (isNightModeRef.current) {
      nightModeLamp.triggerPull(true);
    }

    const rackGroup = buildHobbyRackGroup(maxAnisotropy);
    scene.add(rackGroup);

    loadingProgressRef.current = Math.max(loadingProgressRef.current, 20);

    const stationHandles: StationRuntimeHandle[] = HOBBY_STATIONS.map((st) => {
      const handle = createHobbyStationGroup(st, maxAnisotropy);
      scene.add(handle.rootGroup);
      if (handle.monitorDisplay) {
        monitorDisplayRef.current = handle.monitorDisplay;
        handle.monitorDisplay.setCuratedProjects?.(
          workspacePersonaRef.current === 'visuals'
            ? visualsFeaturedProjects
            : featuredProjects,
          workspacePersonaRef.current,
        );
      }
      return handle;
    });

    // 6B. Initialize PropInspectionManager and register all individual props
    //     (Note: Drawer contents are NOT loaded yet — they are registered lazily when a drawer is opened!)
    const propInspector = new PropInspectionManager();
    propInspectorRef.current = propInspector;

    scene.updateMatrixWorld(true);
    propInspector.registerProps(inspectableProps);
    propInspector.registerProps(softwareDisplay.propMetas);
    propInspector.registerProps(collectTaggedSubProps(roomGroup));
    propInspector.registerProps(collectTaggedSubProps(rackGroup));
    for (const h of stationHandles) {
      propInspector.registerProps(collectTaggedSubProps(h.rootGroup));
      const hasSnapSection = CAMERA_STATES.some((s) => s.id === h.station.id);
      if (!hasSnapSection) {
        propInspector.registerProps([
          {
            propId: `station-${h.station.id}`,
            title: h.station.shortLabel,
            category: h.station.categoryMeta,
            subtitle: h.station.tagline,
            object: h.rootGroup,
          },
        ]);
      }
    }

    // Expose deterministic workspace helper for automated verification & debugging
    window.__DEEN_WORKSPACE__ = {
      focusProp: (propId: string) => handleFocusPropById(propId),
      toggleDrawer: (id: DrawerId) => handleToggleDrawer(id),
      closeAllDrawers: () => handleResetFreeLook(),
      getDrawerRegistry: () => drawerSystemRef.current?.assetRegistry ?? null,
      getRegisteredPropIds: () =>
        propInspectorRef.current
          ? propInspectorRef.current.getAllProps().map((p) => p.propId)
          : [],
      openGallery: (id: GalleryCollectionId | null) => setActiveGalleryId(id),
      setViewMode: (mode: WorkspaceViewMode) => setViewMode(mode),
    };

    const stationMap = new Map<HobbyId, StationRuntimeHandle>();
    const interactableMeshes: THREE.Object3D[] = [];
    let monitorScreenMesh: THREE.Mesh | null = null;

    for (const h of stationHandles) {
      stationMap.set(h.station.id, h);
      interactableMeshes.push(h.rootGroup);
      if (h.monitorScreenMesh) {
        monitorScreenMesh = h.monitorScreenMesh;
      }
    }

    const studioBgColor = new THREE.Color(0xdabca0);
    const nightStudioBgColor = new THREE.Color(0x080f1d);
    const isolatedBgColor = new THREE.Color(0xf5f1e9);
    const nightIsolatedBgColor = new THREE.Color(0x091220);
    const contactBgColor = new THREE.Color(0xf7fefe);
    const nightContactBgColor = new THREE.Color(0x071822);
    const studioGroundColor = new THREE.Color(0x7a593d);
    const nightStudioGroundColor = new THREE.Color(0x1c120a);
    const isolatedGroundColor = new THREE.Color(0xf5f1e9);
    const nightIsolatedGroundColor = new THREE.Color(0x0d1b2a);
    const contactGroundColor = new THREE.Color(0xeefbfb);
    const nightContactGroundColor = new THREE.Color(0x0b2530);
    const dayHemiSkyColor = new THREE.Color(0xfff6ea);
    const nightHemiSkyColor = new THREE.Color(0x164454);
    const dayKeyColor = new THREE.Color(0xfff2dc);
    const nightKeyColor = new THREE.Color(0x2d6478);
    const dayFillRimColor = new THREE.Color(0xe6f1fa);
    const nightFillRimColor = new THREE.Color(0x1c6578);
    const dayShelfAccentColor = new THREE.Color(0xffe8c6);
    const nightShelfAccentColor = new THREE.Color(0xffbe5e);
    const nightSoftwareWallColor = new THREE.Color(0x62d6e8);
    const dayElectronicsColor = new THREE.Color(0x7beae0);
    const nightElectronicsColor = new THREE.Color(0x4de0ea);
    const scratchTargetBg = new THREE.Color();
    const scratchTargetSky = new THREE.Color();
    const scratchTargetGround = new THREE.Color();
    const scratchTargetKey = new THREE.Color();
    const scratchTargetFill = new THREE.Color();
    const scratchShelfAccent = new THREE.Color();
    const scratchSoftwareAccent = new THREE.Color();
    let nightBlend = isNightModeRef.current ? 1 : 0;

    loadingProgressRef.current = Math.max(loadingProgressRef.current, 22);

    if (!isSoftwareGl) {
      try {
        renderer.compile(scene, camera);
      } catch (err) {
        console.warn('Shader pre-compile warning:', err);
      }
    }

    // 6B. Balanced Architectural Ground-Truth SSAO Post-Processing Pipeline (Hardware GPU 3D mode)
    const ssaoPipeline = !isSoftwareGl
      ? createStudioSSAOPipeline(
          renderer,
          scene,
          camera,
          width,
          height,
          renderer.getPixelRatio(),
        )
      : null;

    // 7. Raycasting (Monitor UV + Individual Props + Interactive Drawers + Hobby Stations)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2(-99, -99);
    const projectedVec = new THREE.Vector3();
    const propWorldCenter = new THREE.Vector3();
    let pointerParallaxX = 0;
    let pointerParallaxY = 0;
    let isPointerDragging = false;
    let lastDragClientPos = { x: 0, y: 0 };
    let lastRaycastTime = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const freeNavInput: FreeNavInputState = { ...EMPTY_FREE_NAV_INPUT };

    const clearFreeNavKeys = () => {
      freeNavInput.forward = false;
      freeNavInput.backward = false;
      freeNavInput.left = false;
      freeNavInput.right = false;
      freeNavInput.up = false;
      freeNavInput.down = false;
      freeNavInput.boost = false;
      isPointerDragging = false;
    };
    clearFreeNavKeysRef.current = clearFreeNavKeys;

    const handleWasdKeyDown = (e: KeyboardEvent) => {
      if (
        !isChromeUnlockedRef.current ||
        viewModeRef.current !== '3d' ||
        activeRouteRef.current.page !== 'home'
      ) {
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const code = e.code;
      if (
        code === 'KeyW' ||
        code === 'KeyS' ||
        code === 'KeyA' ||
        code === 'KeyD' ||
        code === 'KeyE' ||
        code === 'Space' ||
        code === 'KeyQ' ||
        code === 'KeyC'
      ) {
        roomAssemblyRef.current?.cancelCameraTween();
      }
      if (code === 'KeyW') {
        freeNavInput.forward = true;
      } else if (code === 'KeyS') {
        freeNavInput.backward = true;
      } else if (code === 'KeyA') {
        freeNavInput.left = true;
      } else if (code === 'KeyD') {
        freeNavInput.right = true;
      } else if (code === 'KeyE' || code === 'Space') {
        if (code === 'Space') e.preventDefault();
        freeNavInput.up = true;
      } else if (code === 'KeyQ' || code === 'KeyC') {
        freeNavInput.down = true;
      } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
        freeNavInput.boost = true;
      } else if (code === 'KeyF') {
        // Unity Scene View "Frame Selected" (F key)
        if (hoveredPropIdRef.current) {
          const dId = hoveredPropIdRef.current.startsWith('drawer-')
            ? (Number(hoveredPropIdRef.current.replace('drawer-', '')) as DrawerId)
            : null;
          if (dId === 1 || dId === 2 || dId === 3) {
            void handleToggleDrawer(dId);
          } else {
            const primaryTarget = resolvePrimarySectionForTarget(
              hoveredPropIdRef.current,
              hoveredIdRef.current,
            );
            if (primaryTarget) {
              jumpToSectionRef.current(primaryTarget.sectionIndex);
            } else {
              handleFocusPropById(hoveredPropIdRef.current);
            }
          }
        } else if (hoveredIdRef.current) {
          const primaryTarget = resolvePrimarySectionForTarget(
            null,
            hoveredIdRef.current,
          );
          if (primaryTarget) {
            jumpToSectionRef.current(primaryTarget.sectionIndex);
          } else {
            handleFocusPropById(`station-${hoveredIdRef.current}`);
          }
        }
      } else if (code === 'Escape') {
        clearFreeNavKeys();
        const hadInspectedProp = Boolean(
          selectedPropInfoRef.current || openDrawerIdRef.current,
        );
        handleResetFreeLook();
        if (!hadInspectedProp && activeSectionRef.current !== 0) {
          jumpToSectionRef.current(0);
        }
      }
    };

    const handleWasdKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      if (code === 'KeyW') {
        freeNavInput.forward = false;
      } else if (code === 'KeyS') {
        freeNavInput.backward = false;
      } else if (code === 'KeyA') {
        freeNavInput.left = false;
      } else if (code === 'KeyD') {
        freeNavInput.right = false;
      } else if (code === 'KeyE' || code === 'Space') {
        freeNavInput.up = false;
      } else if (code === 'KeyQ' || code === 'KeyC') {
        freeNavInput.down = false;
      } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
        freeNavInput.boost = false;
      }
    };

    window.addEventListener('keydown', handleWasdKeyDown);
    window.addEventListener('keyup', handleWasdKeyUp);
    window.addEventListener('blur', clearFreeNavKeys);
    document.addEventListener('visibilitychange', clearFreeNavKeys);

    const isObjectChainVisible = (obj: THREE.Object3D | null): boolean => {
      let cur = obj;
      while (cur) {
        if (!cur.visible) return false;
        cur = cur.parent;
      }
      return true;
    };

    const resolveSceneHitWithCamera = (
      clientX: number,
      clientY: number,
      targetRect: DOMRect,
      activeCam: THREE.PerspectiveCamera,
    ): {
      hobbyId: HobbyId | null;
      monitorUvHit: MonitorScreenHit;
      behanceUvHit: BehanceScreenHit;
      propId: string | null;
      drawerId: DrawerId | null;
    } => {
      pointerNdc.x = ((clientX - targetRect.left) / targetRect.width) * 2 - 1;
      pointerNdc.y = -((clientY - targetRect.top) / targetRect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, activeCam);

      // 1. Priority check: Raycast against the Monitor Screen mesh (only when monitor is visible)
      if (monitorScreenMesh && stationMap.get('monitor')?.rootGroup.visible) {
        const screenHits = raycaster.intersectObject(monitorScreenMesh, false);
        if (screenHits.length > 0) {
          const uv = screenHits[0].uv;
          const activeCurated =
            workspacePersonaRef.current === 'visuals'
              ? visualsFeaturedProjects
              : featuredProjects;
          const activePortfolioUrl =
            workspacePersonaRef.current === 'visuals'
              ? PORTFOLIO_VISUAL_DESIGN_URL
              : PORTFOLIO_GAME_DESIGN_URL;
          const uvHit = uv
            ? resolveMonitorUvHit(
                { x: uv.x, y: uv.y },
                activeCam.aspect,
                activeCurated,
                activePortfolioUrl,
              )
            : null;
          return {
            hobbyId: 'monitor',
            monitorUvHit: uvHit,
            behanceUvHit: null,
            propId: null,
            drawerId: null,
          };
        }
      }

      // 2. Raycast against registered individual props & interactive drawers
      const registeredEntries = propInspector
        .getAllProps()
        .filter((entry) => isObjectChainVisible(entry.object));
      const propObjects = registeredEntries.map((entry) => entry.object);
      const propHits = raycaster.intersectObjects(propObjects, true);

      for (const hit of propHits) {
        if (!isObjectChainVisible(hit.object)) continue;
        let obj: THREE.Object3D | null = hit.object;
        while (obj) {
          const inspectPropId = obj.userData?.inspectPropId as
            | string
            | undefined;
          if (inspectPropId) {
            const entry = propInspector.getProp(inspectPropId);
            if (entry) {
              const dId =
                (obj.userData?.drawerId as DrawerId | undefined) ??
                entry.drawerId ??
                null;
              const isDrawerShell = inspectPropId.startsWith('drawer-');
              const behanceUvHit =
                inspectPropId === BEHANCE_DISPLAY_PROP_ID &&
                hit.object.name === BEHANCE_SCREEN_MESH_NAME &&
                hit.uv
                  ? resolveBehanceScreenUV(
                      hit.uv.x,
                      hit.uv.y,
                      behanceController?.getScrollOffsetPx() ?? 0,
                    )
                  : null;
              return {
                hobbyId: null,
                monitorUvHit: null,
                behanceUvHit,
                propId: inspectPropId,
                drawerId: isDrawerShell ? dId : null,
              };
            }
          }
          obj = obj.parent;
        }
      }

      // 3. Raycast against visible interactive stations
      const visibleInteractables = interactableMeshes.filter((m) => m.visible);
      const hits = raycaster.intersectObjects(visibleInteractables, true);
      let firstHobbyId: HobbyId | null = null;
      for (const hit of hits) {
        let obj: THREE.Object3D | null = hit.object;
        while (obj) {
          if (obj.userData?.hobbyId) {
            const id = obj.userData.hobbyId as HobbyId;
            if (id === 'monitor') {
              return {
                hobbyId: 'monitor',
                monitorUvHit: null,
                behanceUvHit: null,
                propId: null,
                drawerId: null,
              };
            }
            if (!firstHobbyId) {
              firstHobbyId = id;
            }
            break;
          }
          obj = obj.parent;
        }
      }
      return {
        hobbyId: firstHobbyId,
        monitorUvHit: null,
        behanceUvHit: null,
        propId: null,
        drawerId: null,
      };
    };

    const resolveSceneHit = (clientX: number, clientY: number) =>
      resolveSceneHitWithCamera(
        clientX,
        clientY,
        renderer.domElement.getBoundingClientRect(),
        camera,
      );

    // Helper to configure scene visibility and vignetteCamera for a specific 2D stage
    const applyVignetteStagePose = (
      stageId: VignetteStageId,
      stageRuntime: VignetteStageRuntime | undefined,
      aspect: number,
      elapsedSec: number,
    ) => {
      const yaw = stageRuntime?.currentYaw ?? 0;
      const pitch = stageRuntime?.currentPitch ?? 0;
      const entrance = stageRuntime?.entranceBlend ?? 1;
      const scrollOff = stageRuntime?.scrollOffset ?? 0;
      const tourTime = stageRuntime?.tourTime ?? 0;
      const tourBlend = stageRuntime?.tourBlend ?? 0;

      const pose = computeVignetteCameraPose(
        stageId,
        aspect,
        yaw,
        pitch,
        scrollOff,
        entrance,
        tourTime,
        tourBlend,
      );
      vignetteCamera.aspect = aspect;
      vignetteCamera.fov = pose.fov;
      vignetteCamera.position.set(
        pose.position[0],
        pose.position[1],
        pose.position[2],
      );
      vignetteCamera.lookAt(pose.target[0], pose.target[1], pose.target[2]);
      vignetteCamera.updateProjectionMatrix();
      vignetteCamera.updateMatrixWorld();

      if (stageId === 'overview') {
        roomGroup.visible = true;
        furnitureGroup.visible = true;
        rackGroup.visible = true;
        softwareDisplay.rootGroup.visible = true;
        for (const h of stationHandles) {
          h.rootGroup.visible = true;
          h.shaderPad.visible = false;
          h.rootGroup.rotation.y = h.station.rotation[1];
          h.rootGroup.position.y = h.station.position[1];
          h.rootGroup.scale.setScalar(h.baseScale.x);
        }
      } else {
        roomGroup.visible = false;
        furnitureGroup.visible = false;
        rackGroup.visible = false;
        softwareDisplay.rootGroup.visible = false;
        for (const h of stationHandles) {
          const isTarget = h.station.id === stageId;
          h.rootGroup.visible = isTarget;
          h.shaderPad.visible = false;
          if (isTarget) {
            const choreoSpin = scrollOff * -0.62;
            const idleSway = Math.sin(elapsedSec * 0.65) * 0.11;
            h.rootGroup.rotation.y =
              h.station.rotation[1] +
              choreoSpin +
              idleSway +
              yaw;
            h.rootGroup.position.y =
              h.station.position[1] - scrollOff * 0.055;
            const choreoScale = h.baseScale.x * (0.68 + 0.32 * entrance);
            h.rootGroup.scale.setScalar(choreoScale);
          }
        }
      }
      scene.updateMatrixWorld();
    };

    // Wire 2D Vignette pointer click raycasting (hover showcasing disabled in 2D mode)
    vignetteInteractionRef.current = {
      onPointerMove: () => {
        if (viewModeRef.current !== '2d') return;
        if (hoveredIdRef.current !== null || hoveredPropIdRef.current !== null) {
          hoveredIdRef.current = null;
          hoveredPropIdRef.current = null;
          propInspector.setHoveredProp(null);
          setHoveredStation(null);
        }
      },
      onClick: (stageId, clientX, clientY, rect) => {
        if (viewModeRef.current !== '2d') return;
        const stageRuntime = vignetteStagesRef.current.get(stageId);
        const aspect = Math.max(0.4, rect.width / Math.max(1, rect.height));
        applyVignetteStagePose(
          stageId,
          stageRuntime,
          aspect,
          performance.now() * 0.001,
        );

        const { hobbyId, propId, drawerId } = resolveSceneHitWithCamera(
          clientX,
          clientY,
          rect,
          vignetteCamera,
        );

        if (propId === NIGHT_MODE_LAMP_PROP_ID) {
          const nextNight = !isNightModeRef.current;
          isNightModeRef.current = nextNight;
          setIsNightMode(nextNight);
          nightModeLamp.triggerPull(nextNight);
          return;
        }

        if (drawerId) {
          void drawerSystem.toggleDrawer(drawerId, (lazyProps) => {
            propInspector.registerProps(lazyProps);
          });
          return;
        }

        if (propId) {
          const mappedGallery = resolveGalleryIdForTarget(propId);
          if (mappedGallery) {
            setActiveGalleryId(mappedGallery);
            return;
          }
          const stationFromProp = resolveStationIdFromPropId(propId);
          if (stationFromProp) {
            const sec = EDITORIAL_2D_SECTIONS.find(
              (s) => s.id === stationFromProp,
            );
            if (sec) {
              if (stageId === 'overview') {
                setActiveSectionSilently(sec.index);
                setScrollTo2DSectionRequest({
                  index: sec.index,
                  nonce: Date.now(),
                });
              } else {
                const targetRoute = resolveRouteForStudioTarget({
                  propId,
                  hobbyId: stationFromProp,
                });
                if (targetRoute) {
                  navigateToRouteRef.current(targetRoute, {
                    fromWorkspace: true,
                  });
                } else {
                  const st = HOBBY_STATION_MAP[stationFromProp];
                  setPopupSubpageTarget({
                    url: st.url,
                    title: `${st.name} | Portfolio Archive`,
                  });
                }
              }
              return;
            }
          }
        }

        const effectiveHobbyId =
          hobbyId ?? (stageId !== 'overview' ? stageId : null);
        if (!effectiveHobbyId) return;

        if (stageId === 'overview') {
          const targetSec = EDITORIAL_2D_SECTIONS.find(
            (s) => s.id === effectiveHobbyId,
          );
          if (targetSec) {
            setActiveSectionSilently(targetSec.index);
            setScrollTo2DSectionRequest({
              index: targetSec.index,
              nonce: Date.now(),
            });
          }
          return;
        }

        const targetRoute = resolveRouteForStudioTarget({
          propId,
          hobbyId: effectiveHobbyId,
        });
        if (targetRoute) {
          navigateToRouteRef.current(targetRoute, { fromWorkspace: true });
        } else {
          const galleryId = resolveGalleryIdForTarget(effectiveHobbyId);
          if (galleryId) {
            setActiveGalleryId(galleryId);
          } else {
            const st = HOBBY_STATION_MAP[effectiveHobbyId];
            setPopupSubpageTarget({
              url: st.url,
              title: `${st.name} | Portfolio Archive`,
            });
          }
        }
      },
      onPointerLeave: () => {
        if (viewModeRef.current !== '2d') return;
        hoveredIdRef.current = null;
        hoveredPropIdRef.current = null;
        propInspector.setHoveredProp(null);
        setHoveredStation(null);
      },
    };

    const updateHoveredTarget = (
      nextHobbyId: HobbyId | null,
      monitorUvHit: MonitorScreenHit = null,
      nextPropId: string | null = null,
      behanceUvHit: BehanceScreenHit = null,
    ) => {
      const isMonitorFocused = Math.round(continuousProgressRef.current) === 1;
      const nextProjIdx =
        isMonitorFocused && monitorUvHit?.type === 'project'
          ? monitorUvHit.index
          : null;
      if (nextProjIdx !== hoveredMonitorProjectIndexRef.current) {
        hoveredMonitorProjectIndexRef.current = nextProjIdx;
        setHoveredMonitorProjectIndex(nextProjIdx);
      }

      // Smoothly slow down the scrolling 3D Behance reel whenever hovered or inspected
      const isBehanceHovered = nextPropId === BEHANCE_DISPLAY_PROP_ID;
      const isBehanceSelected =
        selectedPropInfoRef.current?.propId === BEHANCE_DISPLAY_PROP_ID;
      behanceController?.setDisplayHovered(isBehanceHovered || isBehanceSelected);

      // Live tile outline highlight on the 3D Behance Showcase screen when hovering a scrolling project
      if (isBehanceHovered && behanceUvHit?.type === 'project') {
        behanceController?.setHoveredTileIndex(behanceUvHit.index);
      } else if (!isBehanceSelected) {
        behanceController?.setHoveredTileIndex(null);
      }

      // Subtle inviting brass gleam & chain sway when hovering the Night-Mode Lamp switch
      nightModeLamp.setHovered(nextPropId === NIGHT_MODE_LAMP_PROP_ID);

      // In the folio/portfolio section (activeSection === 1), while scrolling, or in isolated views:
      // disable the floating 3D hover label popup so it does not clutter or conflict with interactive project cards.
      // Exception: on the Software section, keep individual 3D badges hoverable so visitors can hover & click badges directly on the board.
      const isOnSoftwareSection =
        CAMERA_STATES[activeSectionRef.current]?.id === 'software';
      const allowSoftwareBadgeHover =
        isOnSoftwareSection &&
        !isScrollSnapActiveRef.current &&
        isSoftwareBadgePropId(nextPropId);

      if (
        !allowSoftwareBadgeHover &&
        (isScrollSnapActiveRef.current ||
          activeSectionRef.current === 1 ||
          (activeSectionRef.current >= 2 && !isFreeLookActiveRef.current))
      ) {
        hoveredIdRef.current = null;
        hoveredPropIdRef.current = null;
        propInspector.setHoveredProp(null);
        nightModeLamp.setHovered(false);
        setHoveredStation(null);
        if (!isPointerDragging) {
          document.body.style.cursor =
            nextProjIdx !== null ? 'pointer' : 'default';
        }
        return;
      }

      hoveredIdRef.current = nextHobbyId;
      hoveredPropIdRef.current = nextPropId;
      propInspector.setHoveredProp(nextPropId);

      const hasInteractiveTarget = Boolean(nextHobbyId || nextPropId);
      if (!isPointerDragging) {
        document.body.style.cursor = hasInteractiveTarget
          ? 'pointer'
          : 'default';
      }

      if (nextPropId) {
        const entry = propInspector.getProp(nextPropId);
        if (entry) {
          const box = new THREE.Box3().setFromObject(entry.object);
          box.getCenter(propWorldCenter);
          propWorldCenter.y = box.max.y + 0.04;
          projectedVec.copy(propWorldCenter).project(camera);
          const screenX = ((projectedVec.x + 1) * 0.5) * window.innerWidth;
          const screenY = (-(projectedVec.y - 1) * 0.5) * window.innerHeight;
          const isDrawer = nextPropId.startsWith('drawer-');
          const isBehanceDisplay = nextPropId === BEHANCE_DISPLAY_PROP_ID;
          const hoverTitle =
            isBehanceDisplay && behanceUvHit?.type === 'project'
              ? behanceUvHit.project.title
              : isBehanceDisplay && behanceUvHit?.type === 'footer'
                ? 'Bēhance · @deendinesh'
                : entry.title;
          const actionHint =
            isBehanceDisplay && isBehanceSelected
              ? 'Open in New Tab ↗'
              : resolveHoverActionHint(
                  nextPropId,
                  nextHobbyId,
                  isDrawer,
                  isNightModeRef.current,
                );
          setHoveredStation({
            x: screenX,
            y: screenY,
            propTitle: hoverTitle,
            propCategory: entry.category,
            isDrawer,
            actionHint,
          });
          return;
        }
      }

      if (!nextHobbyId) {
        setHoveredStation(null);
        return;
      }

      const handle = stationMap.get(nextHobbyId);
      if (!handle) return;

      projectedVec.copy(handle.anchorWorldPos).project(camera);
      const screenX = ((projectedVec.x + 1) * 0.5) * window.innerWidth;
      const screenY = (-(projectedVec.y - 1) * 0.5) * window.innerHeight;
      setHoveredStation({
        id: nextHobbyId,
        x: screenX,
        y: screenY,
        monitorProjectTitle:
          isMonitorFocused && monitorUvHit?.type === 'project'
            ? monitorUvHit.project.title
            : undefined,
        actionHint: resolveHoverActionHint(null, nextHobbyId, false),
      });
    };

    let dragButton = 0;
    let dragShiftKey = false;
    let dragAltKey = false;
    const activeTouchPointers = new Map<number, { x: number; y: number }>();
    let lastTouchPinchDist = 0;
    let lastTouchMidpoint = { x: 0, y: 0 };

    const onPointerMove = (e: PointerEvent) => {
      if (
        !isChromeUnlockedRef.current ||
        viewModeRef.current !== '3d' ||
        activeRouteRef.current.page !== 'home'
      ) {
        return;
      }
      if (e.pointerType === 'touch' && activeTouchPointers.has(e.pointerId)) {
        activeTouchPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activeTouchPointers.size === 2) {
          const pts = Array.from(activeTouchPointers.values());
          const midX = (pts[0].x + pts[1].x) * 0.5;
          const midY = (pts[0].y + pts[1].y) * 0.5;
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);

          if (lastTouchPinchDist > 0) {
            const panDx = midX - lastTouchMidpoint.x;
            const panDy = midY - lastTouchMidpoint.y;
            const pinchDelta = lastTouchPinchDist - dist;
            cameraController.addPanOffset(-panDx * 0.0035, panDy * 0.0035);
            cameraController.addZoomDelta(pinchDelta * 0.0045);
          }
          lastTouchPinchDist = dist;
          lastTouchMidpoint = { x: midX, y: midY };
          return;
        }
      }

      if (isPointerDragging) {
        const dx = e.clientX - lastDragClientPos.x;
        const dy = e.clientY - lastDragClientPos.y;
        lastDragClientPos = { x: e.clientX, y: e.clientY };

        const totalDist = Math.hypot(
          e.clientX - pointerDownPos.x,
          e.clientY - pointerDownPos.y,
        );
        if (totalDist > 4) {
          roomAssemblyRef.current?.cancelCameraTween();
          const isAltHeld = e.altKey || dragAltKey;
          const isShiftHeld = e.shiftKey || dragShiftKey;

          if (isAltHeld && dragButton === 2) {
            // 1. Unity Alt + Right-Click + Drag -> Smooth Dolly Zoom
            document.body.style.cursor = 'ns-resize';
            cameraController.addZoomDelta((-dx - dy) * 0.0055);
          } else if (dragButton === 2) {
            // 2. Unity Right-Click + Drag -> Flythrough Free-Look Rotate in Place (pair with WASD/QE)
            document.body.style.cursor = 'all-scroll';
            cameraController.addLookRotation(-dx * 0.0032, -dy * 0.0032);
          } else if (
            dragButton === 1 ||
            (dragButton === 0 && isShiftHeld)
          ) {
            // 3. Unity Middle-Click + Drag (or Shift + Left-Click + Drag) -> Hand / Screen-Space Pan
            document.body.style.cursor = 'grabbing';
            cameraController.addPanOffset(-dx * 0.0038, dy * 0.0038);
          } else {
            // 4. Unity Alt + Left-Click + Drag (or Left-Click + Drag) -> Orbit Around Target Pivot
            document.body.style.cursor = 'grabbing';
            const sensitivity = e.pointerType === 'touch' ? 0.0032 : 0.0038;
            cameraController.addOrbitRotation(
              -dx * sensitivity,
              -dy * (sensitivity * 0.9),
            );
          }
        }
        return;
      }

      if (e.pointerType === 'touch') {
        return;
      }

      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('[role="dialog"]')) {
        if (hoveredIdRef.current || hoveredPropIdRef.current) {
          updateHoveredTarget(null, null, null);
        }
        return;
      }

      pointerParallaxX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerParallaxY = -(e.clientY / window.innerHeight - 0.5) * 2;

      const now = performance.now();
      if (now - lastRaycastTime < 40) return;
      lastRaycastTime = now;

      const { hobbyId, monitorUvHit, behanceUvHit, propId } = resolveSceneHit(
        e.clientX,
        e.clientY,
      );
      updateHoveredTarget(hobbyId, monitorUvHit, propId, behanceUvHit);
    };

    const onMouseDownPreventMiddleScroll = (e: MouseEvent) => {
      if (viewModeRef.current !== '3d' || activeRouteRef.current.page !== 'home') {
        return;
      }
      if (e.button === 1 || e.altKey) {
        e.preventDefault();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (
        !isChromeUnlockedRef.current ||
        viewModeRef.current !== '3d' ||
        activeRouteRef.current.page !== 'home'
      ) {
        return;
      }
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('[role="dialog"]')) return;

      if (e.pointerType === 'touch') {
        if (
          targetEl?.closest(
            'button, a, input, select, textarea, [data-touch-scroll="true"]',
          )
        ) {
          return;
        }
        activeTouchPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activeTouchPointers.size === 2) {
          const pts = Array.from(activeTouchPointers.values());
          lastTouchPinchDist = Math.hypot(
            pts[0].x - pts[1].x,
            pts[0].y - pts[1].y,
          );
          lastTouchMidpoint = {
            x: (pts[0].x + pts[1].x) * 0.5,
            y: (pts[0].y + pts[1].y) * 0.5,
          };
          isPointerDragging = false;
          return;
        }
      }

      if (e.pointerType === 'mouse' && e.button > 2) return;
      if (
        e.pointerType === 'mouse' &&
        e.button === 0 &&
        !e.altKey &&
        targetEl?.closest(
          'button, a, input, select, textarea, [data-touch-scroll="true"]',
        )
      ) {
        return;
      }

      dragButton = e.button;
      dragShiftKey = e.shiftKey;
      dragAltKey = e.altKey;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      lastDragClientPos = { x: e.clientX, y: e.clientY };
      isPointerDragging = true;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (
        !isChromeUnlockedRef.current ||
        viewModeRef.current !== '3d' ||
        activeRouteRef.current.page !== 'home'
      ) {
        return;
      }
      if (e.pointerType === 'touch') {
        activeTouchPointers.delete(e.pointerId);
        if (activeTouchPointers.size < 2) {
          lastTouchPinchDist = 0;
        }
      }

      isPointerDragging = false;
      document.body.style.cursor =
        hoveredIdRef.current || hoveredPropIdRef.current
          ? 'pointer'
          : 'default';

      if (e.pointerType === 'mouse' && e.button !== 0) return;
      // In Unity, Alt + Left-Click is strictly an Orbit gesture, not a selection click
      if (e.altKey || dragAltKey) return;

      // Ignore clicks that originated on HTML UI controls outside the 3D canvas
      if (e.target !== renderer.domElement) return;

      const moveDist = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y,
      );
      if (moveDist > 12) return;

      const { hobbyId, monitorUvHit, behanceUvHit, propId, drawerId } =
        resolveSceneHit(e.clientX, e.clientY);

      const route = resolve3DClickRoute({
        propId,
        hobbyId,
        drawerId,
        monitorUvHit,
        activeSection: activeSectionRef.current,
      });

      switch (route.kind) {
        case 'night-mode-toggle': {
          e.stopPropagation();
          clearFreeNavKeys();
          const nextNight = !isNightModeRef.current;
          isNightModeRef.current = nextNight;
          setIsNightMode(nextNight);
          nightModeLamp.triggerPull(nextNight);
          trackStudioInteraction(
            {
              action: 'theme_toggle',
              targetId: nextNight ? 'night' : 'day',
              detail: '3d_lamp',
            },
            getAnalyticsCtx(),
          );
          setHoveredStation((prev) =>
            prev
              ? {
                  ...prev,
                  actionHint: resolveHoverActionHint(
                    NIGHT_MODE_LAMP_PROP_ID,
                    null,
                    false,
                    nextNight,
                  ),
                }
              : prev,
          );
          return;
        }
        case 'drawer': {
          e.stopPropagation();
          clearFreeNavKeys();
          void handleToggleDrawer(route.drawerId);
          return;
        }
        case 'monitor-uv': {
          e.stopPropagation();
          clearFreeNavKeys();
          handleInteractWithMonitor();
          const nativeMonitorRoute = resolveRouteForStudioTarget({
            monitorUvHit: route.monitorUvHit,
          });
          if (nativeMonitorRoute) {
            if (nativeMonitorRoute.page === 'project') {
              trackProjectOpen(
                {
                  slug: nativeMonitorRoute.slug,
                  title: nativeMonitorRoute.slug,
                  surface: '3d_monitor_uv',
                },
                getAnalyticsCtx(),
              );
            }
            navigateToRouteRef.current(nativeMonitorRoute, {
              fromWorkspace: true,
            });
          }
          return;
        }
        case 'section': {
          e.stopPropagation();
          clearFreeNavKeys();
          if (route.sectionId === 'monitor') {
            handleInteractWithMonitor();
          }
          if (route.alreadyOnSection) {
            if (route.galleryId) {
              setActiveGalleryId(route.galleryId);
            }
            return;
          }
          // Exit any active prop inspection or open drawer before flying straight to the target section
          if (selectedPropInfoRef.current || openDrawerIdRef.current) {
            handleResetFreeLook();
          }
          jumpToSectionRef.current(route.sectionIndex);
          return;
        }
        case 'prop': {
          e.stopPropagation();
          clearFreeNavKeys();
          if (route.propId === BEHANCE_DISPLAY_PROP_ID) {
            const wasAlreadyFocused =
              selectedPropInfoRef.current?.propId === BEHANCE_DISPLAY_PROP_ID;
            const tileIdx =
              behanceUvHit?.type === 'project' ? behanceUvHit.index : null;
            const targetBehanceUrl =
              behanceUvHit?.type === 'project'
                ? behanceUvHit.project.behanceUrl
                : BEHANCE_PROFILE_URL;

            setHighlightedBehanceProjectIndex(tileIdx);
            behanceController?.setDisplayHovered(true);
            behanceController?.setHoveredTileIndex(tileIdx);

            // First click ANYWHERE on the 3D Behance poster always enters the Close-Up Section
            // first so the visitor sees the close-up 3D display alongside the 21-project list.
            // Once inside the Close-Up Section, clicking any tile or the footer on the 3D poster
            // routes straight into the corresponding redesigned native page.
            if (wasAlreadyFocused) {
              const nativeBehanceRoute = resolveRouteForStudioTarget({
                propId: BEHANCE_DISPLAY_PROP_ID,
                behanceProject:
                  behanceUvHit?.type === 'project' ? behanceUvHit.project : null,
              });
              if (nativeBehanceRoute) {
                navigateToRouteRef.current(nativeBehanceRoute, {
                  fromWorkspace: true,
                });
              }
            } else {
              handleFocusPropById(route.propId);
            }
            return;
          } else {
            setHighlightedBehanceProjectIndex(null);
            behanceController?.setDisplayHovered(false);
            behanceController?.focusProjectIndex(null);
          }
          if (
            selectedPropInfoRef.current?.propId === route.propId &&
            route.galleryId
          ) {
            setActiveGalleryId(route.galleryId);
            return;
          }
          handleFocusPropById(route.propId);
          return;
        }
        case 'empty': {
          // Clicking empty room/canvas while inspecting any 3D object or open drawer returns smoothly to the room view
          if (selectedPropInfoRef.current || openDrawerIdRef.current) {
            clearFreeNavKeys();
            handleResetFreeLook();
          }
          return;
        }
      }
    };

    const onCanvasClick = () => {
      // Handled via pointerup raycasting and native routing
    };

    const onWheelCancelAssemblyCam = () => {
      if (isChromeUnlockedRef.current) {
        roomAssemblyRef.current?.cancelCameraTween();
      }
    };
    window.addEventListener('wheel', onWheelCancelAssemblyCam, { passive: true });
    window.addEventListener('mousedown', onMouseDownPreventMiddleScroll);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('click', onCanvasClick);

    // 8. Responsive Resize Handler
    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      ssaoPipeline?.setSize(w, h, renderer.getPixelRatio());
      if (
        viewModeRef.current === '3d' &&
        !cameraController.hasCustomFocus() &&
        !cameraController.isIntroSweeping()
      ) {
        cameraController.snapImmediately(continuousProgressRef.current);
      }
    };
    window.addEventListener('resize', handleResize);

    // 9. Single Animation Loop (Supports 3D Full-Room Mode & 2D Editorial Multi-Vignette Scissor Mode)
    let lastFrameTime = performance.now();
    let lastMonitorRedrawTime = 0;
    let lastMonitorGalleryState = false;
    let lastMonitorHoverIdx: number | null = null;
    let frameId = 0;
    let isDisposed = false;
    let hasMarkedFirstRender = false;

    const motionQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let cachedPrefersReducedMotion = Boolean(motionQuery?.matches);
    const onMotionQueryChange = (e: MediaQueryListEvent) => {
      cachedPrefersReducedMotion = e.matches;
    };
    motionQuery?.addEventListener?.('change', onMotionQueryChange);

    // Pre-compile materials & shaders during initialization so the first frame/hover does not hitch
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (isDisposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    let loadingCompleteTimer = 0;
    const bypassStartup = shouldBypassStartupAnimation();
    const shouldGateWithStartupPreload =
      !bypassStartup && viewModeRef.current === '3d';
    let lastUiPhase: AssemblyPhaseId = 'foundation';

    const roomAssembly = createRoomAssemblyController({
      scene,
      onProgress: (progress, activePhase, beatState) => {
        if (isDisposed) return;
        assemblyBeatStateRef.current = beatState;
        const pct = Math.max(50, Math.min(100, Math.round(50 + progress * 50)));
        loadingProgressRef.current = pct;
        assemblyPhaseRef.current = activePhase;
        if (activePhase !== lastUiPhase) {
          lastUiPhase = activePhase;
          setAssemblyPhase(activePhase);
        }
      },
      onInteriorLightRevealUpdate: (reveal) => {
        interiorLightRevealRef.current = reveal;
      },
      onCameraOffsetUpdate: (offset) => {
        cameraController.setAssemblyCameraOffset(offset);
      },
      onComplete: () => {
        if (isDisposed) return;
        window.clearTimeout(loadingCompleteTimer);
        loadingCompleteTimer = window.setTimeout(() => {
          if (isDisposed) return;
          lastFrameTime = performance.now();
          loadingProgressRef.current = 100;
          loadingStageTagRef.current = null;
          setLoadingProgress(100);
          setLoadingStage('Creative workspace ready.');
          setIsSceneReady(true);
        }, 160);
      },
    });
    roomAssemblyRef.current = roomAssembly;

    if (!shouldGateWithStartupPreload) {
      roomAssembly.skipToAssembled();
      interiorLightRevealRef.current = 1;
      loadingProgressRef.current = 100;
      loadingStageTagRef.current = null;
      setLoadingProgress(100);
      setAssemblyPhase('lighting');
      setLoadingStage('Creative workspace ready.');
      setIsSceneReady(true);
      setIsTapeSettled(true);
    } else {
      // Keep canvas hidden while textures download/decode and GPU warmup compiles shaders cleanly
      renderer.domElement.style.visibility = 'hidden';
      loadingStageTagRef.current = 'VERIFYING ASSETS';
      loadingProgressRef.current = 24;
    }

    function tick() {
      if (isDisposed) return;
      if (activeRouteRef.current.page !== 'home') {
        lastFrameTime = performance.now();
        if (isSoftwareGl) {
          frameId = window.setTimeout(tick, 180);
        } else {
          frameId = requestAnimationFrame(tick);
        }
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.65, Math.max(0.001, (now - lastFrameTime) * 0.001));
      lastFrameTime = now;

      const elapsedSec = now * 0.001;

      // Update interactive drawer loading indicator, individual prop highlights, and software display badges
      const isAssemblingNow = roomAssembly.isPlaying();
      if (!isAssemblingNow) {
        drawerSystem.update(elapsedSec);
        propInspector.update(dt, elapsedSec);
        softwareDisplay.update(
          dt,
          hoveredPropIdRef.current,
          selectedPropInfoRef.current?.propId ?? null,
        );
      }

      if (viewModeRef.current === '2d') {
        // ====================================================================
        // 2D ACCESSIBLE MODE: Single-Canvas Multi-Vignette Scissor Rendering
        // ====================================================================
        const vpW = window.innerWidth;
        const vpH = window.innerHeight;

        scene.background = null;
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.density = 0.0004;
        }

        const lightDampDt2D = Math.min(dt, 0.1);
        const targetNightBlend2D = isNightModeRef.current ? 1 : 0;
        nightBlend = THREE.MathUtils.damp(
          nightBlend,
          targetNightBlend2D,
          6.5,
          lightDampDt2D,
        );
        nightModeLamp.update(dt, nightBlend, elapsedSec);

        const apply2DLighting = (useRoomNightRig: boolean) => {
          const nb = useRoomNightRig ? nightBlend : 0;
          if (!useRoomNightRig) {
            scene.environmentIntensity = 0.86;
            keyLight.intensity = 1.88;
            keyLight.color.copy(dayKeyColor);
            fillRimLight.intensity = 0.26;
            fillRimLight.color.copy(dayFillRimColor);
            hemiLight.intensity = 1.15;
            hemiLight.color.copy(dayHemiSkyColor);
            hemiLight.groundColor.copy(
              isNightModeRef.current
                ? nightIsolatedGroundColor
                : isolatedGroundColor,
            );
            paintingWarmLight.intensity = 0.56;
            printerBayLight.intensity = 0.45;
            printerBayLight.distance = 1.45;
            leftCornerLampLight.intensity = 0.25;
            leftCornerLampLight.distance = 1.4;
            rightDeskLampLight.intensity = 0.25;
            nightLampLight.intensity = 0.2;
            nightLampLight.distance = 4.2;
            monitorScreenGlowLight.intensity = 0.0;
            behanceWallGlowLight.intensity = 0.0;
            portraitHaloLight.intensity = 0.0;
            easelNightLight.intensity = 0.0;
            printerNightLight.intensity = 0.0;
            nightWallBlueFillLight.intensity = 0.0;
            electronicsCoolLight.intensity = 0.32;
            electronicsCoolLight.color.copy(dayElectronicsColor);
            electronicsCoolLight.distance = 1.05;
            centerRackWarmLight.intensity = 0.5;
            centerRackWarmLight.color.copy(dayShelfAccentColor);
            rackWarmLight.intensity = 0.44;
            rackWarmLight.color.copy(dayShelfAccentColor);
            softwareGalleryAccentLight.intensity = 0.36;
            softwareGalleryAccentLight.color.copy(dayShelfAccentColor);
            drawerFillLight.intensity = 0.45;
            leftCornerLampShadeMat.emissiveIntensity = 1.85;
            (roomGroup.userData.setNightBlend as ((b: number) => void) | undefined)?.(0);
            (rackGroup.userData.setNightBlend as ((b: number) => void) | undefined)?.(0);
            return;
          }

          scene.environmentIntensity = THREE.MathUtils.lerp(0.54, 0.06, nb);
          keyLight.intensity = THREE.MathUtils.lerp(1.88, 0.02, nb);
          keyLight.color.lerpColors(dayKeyColor, nightKeyColor, nb);
          fillRimLight.intensity = THREE.MathUtils.lerp(0.26, 0.14, nb);
          fillRimLight.color.lerpColors(dayFillRimColor, nightFillRimColor, nb);
          hemiLight.intensity = THREE.MathUtils.lerp(0.68, 0.18, nb);
          hemiLight.color.lerpColors(dayHemiSkyColor, nightHemiSkyColor, nb);
          hemiLight.groundColor.lerpColors(
            studioGroundColor,
            nightStudioGroundColor,
            nb,
          );
          paintingWarmLight.intensity = THREE.MathUtils.lerp(0.56, 0.0, nb);
          drawerFillLight.intensity = THREE.MathUtils.lerp(0.36, 0.08, nb);
          nightLampLight.intensity = THREE.MathUtils.lerp(0.2, 4.1, nb);
          nightLampLight.distance = THREE.MathUtils.lerp(4.2, 2.75, nb);
          leftCornerLampLight.intensity = THREE.MathUtils.lerp(0.85, 3.4, nb);
          leftCornerLampLight.distance = THREE.MathUtils.lerp(1.4, 2.6, nb);
          portraitHaloLight.intensity = THREE.MathUtils.lerp(0.0, 1.45, nb);
          easelNightLight.intensity = THREE.MathUtils.lerp(0.0, 1.85, nb);
          printerNightLight.intensity = THREE.MathUtils.lerp(0.0, 1.65, nb);
          nightWallBlueFillLight.intensity = THREE.MathUtils.lerp(0.0, 1.25, nb);
          rightDeskLampLight.intensity = THREE.MathUtils.lerp(0.9, 0.12, nb);
          monitorScreenGlowLight.intensity = THREE.MathUtils.lerp(0.0, 1.55, nb);
          behanceWallGlowLight.intensity = THREE.MathUtils.lerp(0.0, 1.35, nb);
          printerBayLight.intensity = THREE.MathUtils.lerp(1.65, 2.25, nb);
          printerBayLight.distance = THREE.MathUtils.lerp(1.45, 2.1, nb);
          electronicsCoolLight.color.lerpColors(
            dayElectronicsColor,
            nightElectronicsColor,
            nb,
          );
          electronicsCoolLight.intensity = THREE.MathUtils.lerp(0.32, 2.15, nb);
          electronicsCoolLight.distance = THREE.MathUtils.lerp(1.05, 2.3, nb);
          centerRackWarmLight.color.lerpColors(
            dayShelfAccentColor,
            nightShelfAccentColor,
            nb,
          );
          centerRackWarmLight.intensity = THREE.MathUtils.lerp(0.5, 1.25, nb);
          rackWarmLight.color.lerpColors(
            dayShelfAccentColor,
            nightShelfAccentColor,
            nb,
          );
          rackWarmLight.intensity = THREE.MathUtils.lerp(0.44, 0.95, nb);
          softwareGalleryAccentLight.color.lerpColors(
            dayShelfAccentColor,
            nightSoftwareWallColor,
            nb,
          );
          softwareGalleryAccentLight.intensity = THREE.MathUtils.lerp(
            0.36,
            0.95,
            nb,
          );
          leftCornerLampShadeMat.emissiveIntensity = THREE.MathUtils.lerp(
            1.85,
            3.1,
            nb,
          );
          (roomGroup.userData.setNightBlend as ((b: number) => void) | undefined)?.(nb);
          (rackGroup.userData.setNightBlend as ((b: number) => void) | undefined)?.(nb);
        };

        const overviewStage = vignetteStagesRef.current.get('overview');
        if ((overviewStage?.entranceBlend ?? 0) > 0.01) {
          behanceController?.update(dt, true);
        }

        if (
          monitorDisplayRef.current &&
          (lastMonitorGalleryState !== false ||
            now - lastMonitorRedrawTime > 240)
        ) {
          lastMonitorGalleryState = false;
          lastMonitorRedrawTime = now;
          monitorDisplayRef.current.redraw({
            isGalleryActive: false,
            hoveredProjectIndex: null,
            pulsePhase: elapsedSec * 2.2,
            aspect: 0.8 / 0.428,
          });
        }

        propInspector.setHoveredProp(null);
        for (const h of stationHandles) {
          const stRuntime = vignetteStagesRef.current.get(h.station.id);

          if (h.updateStationAnimation) {
            const animWeight =
              stRuntime && stRuntime.entranceBlend > 0.25 ? 1.0 : 0.0;
            h.updateStationAnimation(animWeight, dt, elapsedSec);
          }

          h.shaderUniforms.uTime.value = elapsedSec;
          h.shaderUniforms.uHover.value = 0;
          h.shaderUniforms.uFocus.value = 0;
          h.shaderUniforms.uOutlineThickness.value = 0;

          for (const outlineMesh of h.outlineMeshes) {
            outlineMesh.visible = false;
          }
        }

        renderer.setScissorTest(false);
        renderer.setViewport(0, 0, vpW, vpH);
        renderer.setClearColor(0x000000, 0);
        renderer.clear();
        renderer.setScissorTest(true);

        let last2DLightingOverview: boolean | null = null;

        for (const [stageId, stageRuntime] of vignetteStagesRef.current.entries()) {
          if (!stageRuntime.isDragging && !stageRuntime.isHovered) {
            stageRuntime.targetYaw = THREE.MathUtils.damp(
              stageRuntime.targetYaw,
              0,
              2.2,
              Math.min(dt, 0.1),
            );
            stageRuntime.targetPitch = THREE.MathUtils.damp(
              stageRuntime.targetPitch,
              0,
              2.2,
              Math.min(dt, 0.1),
            );
          }
          stageRuntime.currentYaw = THREE.MathUtils.damp(
            stageRuntime.currentYaw,
            stageRuntime.targetYaw,
            10,
            Math.min(dt, 0.1),
          );
          stageRuntime.currentPitch = THREE.MathUtils.damp(
            stageRuntime.currentPitch,
            stageRuntime.targetPitch,
            10,
            Math.min(dt, 0.1),
          );

          if (stageId === 'overview') {
            const isMobileVp = vpW < 768;
            const shouldTour =
              !cachedPrefersReducedMotion &&
              !stageRuntime.isTourPaused &&
              !stageRuntime.isDragging &&
              (isMobileVp || !stageRuntime.isHovered) &&
              Math.abs(stageRuntime.targetYaw) < 0.02 &&
              Math.abs(stageRuntime.targetPitch) < 0.02 &&
              stageRuntime.entranceBlend > 0.25;
            const nextTourBlend = THREE.MathUtils.damp(
              stageRuntime.tourBlend ?? (shouldTour ? 1 : 0),
              shouldTour ? 1 : 0,
              4.0,
              Math.min(dt, 0.1),
            );
            stageRuntime.tourBlend = nextTourBlend;
            if (shouldTour && nextTourBlend > 0.05) {
              stageRuntime.tourTime =
                (stageRuntime.tourTime ?? 0) + Math.min(dt, 0.1);
            }
          }

          const el = stageRuntime.element;
          if (!el || stageRuntime.entranceBlend <= 0.008) continue;

          const rect = el.getBoundingClientRect();
          if (
            rect.bottom <= 0 ||
            rect.top >= vpH ||
            rect.right <= 0 ||
            rect.left >= vpW ||
            rect.width < 12 ||
            rect.height < 12
          ) {
            continue;
          }

          const clipLeft = Math.max(0, rect.left);
          const clipRight = Math.min(vpW, rect.right);
          const clipTop = Math.max(0, rect.top);
          const clipBottom = Math.min(vpH, rect.bottom);
          const clipW = clipRight - clipLeft;
          const clipH = clipBottom - clipTop;
          if (clipW <= 4 || clipH <= 4) continue;

          const viewportLeft = rect.left;
          const viewportBottom = vpH - rect.bottom;
          const scissorLeft = clipLeft;
          const scissorBottom = vpH - clipBottom;

          renderer.setViewport(
            viewportLeft,
            viewportBottom,
            rect.width,
            rect.height,
          );
          renderer.setScissor(scissorLeft, scissorBottom, clipW, clipH);

          const aspect = Math.max(0.4, rect.width / Math.max(1, rect.height));
          const isOverviewVignette = stageId === 'overview';
          if (last2DLightingOverview !== isOverviewVignette) {
            apply2DLighting(isOverviewVignette);
            last2DLightingOverview = isOverviewVignette;
          }
          applyVignetteStagePose(stageId, stageRuntime, aspect, elapsedSec);

          renderer.render(scene, vignetteCamera);
        }

        renderer.setScissorTest(false);
        renderer.setViewport(0, 0, vpW, vpH);

        for (const h of stationHandles) {
          h.rootGroup.position.y = h.station.position[1];
        }
      } else {
        // ====================================================================
        // 3D ROOM MODE: Full-Viewport Camera Controller Rendering
        // ====================================================================
        renderer.setScissorTest(false);
        renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);

        cameraController.update(
          continuousProgressRef.current,
          dt,
          pointerParallaxX,
          pointerParallaxY,
          freeNavInput,
          elapsedSec,
        );

        const freeActive = cameraController.isFreeLookActive();
        if (freeActive !== isFreeLookActiveRef.current) {
          isFreeLookActiveRef.current = freeActive;
          setIsFreeLookActive(freeActive);
        }

        const activeHoverId = hoveredIdRef.current;
        const activeHoverStationFromProp = resolveStationIdFromPropId(
          hoveredPropIdRef.current,
        );
        const selectedStationFromProp = resolveStationIdFromPropId(
          selectedPropInfoRef.current?.propId,
        );
        const focusedIndex = Math.round(continuousProgressRef.current);
        const isIsolatedHobby =
          focusedIndex >= 2 &&
          !freeActive &&
          !selectedPropInfoRef.current &&
          !openDrawerIdRef.current;
        const activeStationId = CAMERA_STATES[focusedIndex]?.id;

        // Toggle 3D Object Isolation for non-Monitor hobby & software sections (focusedIndex >= 2)
        roomGroup.visible = !isIsolatedHobby;
        furnitureGroup.visible = !isIsolatedHobby;
        rackGroup.visible = !isIsolatedHobby;
        softwareDisplay.rootGroup.visible =
          !isIsolatedHobby || activeStationId === 'software';

        // Animate the left-wall Behance Showcase reel (skip during assembly or isolated views to avoid mid-tween texture uploads)
        const showBehanceReel =
          roomGroup.visible &&
          !isAssemblingNow &&
          (focusedIndex !== 1 || freeActive);
        behanceController?.update(dt, showBehanceReel);

        const lightDampDt = Math.min(dt, 0.1);
        // Smooth Day <-> Night Easter egg transition (active in full 3D room; isolated showcase stays crisp & evenly lit)
        const targetNightBlend =
          !isIsolatedHobby && isNightModeRef.current ? 1 : 0;
        nightBlend = THREE.MathUtils.damp(
          nightBlend,
          targetNightBlend,
          6.5,
          lightDampDt,
        );

        // Update Botanical Pull-Chain Lamp, Portrait Halo & Shelf LED Night Accents
        nightModeLamp.update(dt, nightBlend, elapsedSec);
        (roomGroup.userData.setNightBlend as ((b: number) => void) | undefined)?.(
          nightBlend,
        );
        (rackGroup.userData.setNightBlend as ((b: number) => void) | undefined)?.(
          nightBlend,
        );
        leftCornerLampShadeMat.emissiveIntensity = THREE.MathUtils.lerp(
          1.85,
          3.1,
          nightBlend,
        );

        const isContactStation =
          isIsolatedHobby && activeStationId === 'contact';
        if (isContactStation) {
          scratchTargetBg.copy(
            isNightModeRef.current ? nightContactBgColor : contactBgColor,
          );
        } else if (isIsolatedHobby) {
          scratchTargetBg.copy(
            isNightModeRef.current ? nightIsolatedBgColor : isolatedBgColor,
          );
        } else {
          scratchTargetBg.lerpColors(
            studioBgColor,
            nightStudioBgColor,
            nightBlend,
          );
        }
        if (!(scene.background instanceof THREE.Color)) {
          scene.background = scratchTargetBg.clone();
        } else {
          scene.background.lerp(scratchTargetBg, Math.min(1, dt * 8));
        }
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.lerp(scratchTargetBg, Math.min(1, dt * 8));
          scene.fog.density = THREE.MathUtils.damp(
            scene.fog.density,
            isIsolatedHobby
              ? 0.001
              : THREE.MathUtils.lerp(0.004, 0.0065, nightBlend),
            8,
            lightDampDt,
          );
        }

        // Global Lighting Rig: turns OFF in Night Mode so the room's own practical lights shine
        scratchTargetSky.lerpColors(
          dayHemiSkyColor,
          nightHemiSkyColor,
          nightBlend,
        );
        hemiLight.color.lerp(scratchTargetSky, Math.min(1, dt * 8));

        if (isContactStation) {
          scratchTargetGround.copy(
            isNightModeRef.current
              ? nightContactGroundColor
              : contactGroundColor,
          );
        } else if (isIsolatedHobby) {
          scratchTargetGround.copy(
            isNightModeRef.current
              ? nightIsolatedGroundColor
              : isolatedGroundColor,
          );
        } else {
          scratchTargetGround.lerpColors(
            studioGroundColor,
            nightStudioGroundColor,
            nightBlend,
          );
        }
        hemiLight.groundColor.lerp(scratchTargetGround, Math.min(1, dt * 8));

        scratchTargetKey.lerpColors(dayKeyColor, nightKeyColor, nightBlend);
        keyLight.color.lerp(scratchTargetKey, Math.min(1, dt * 8));
        keyLight.intensity = THREE.MathUtils.damp(
          keyLight.intensity,
          isIsolatedHobby ? 1.88 : THREE.MathUtils.lerp(1.88, 0.02, nightBlend),
          7,
          lightDampDt,
        );

        scratchTargetFill.lerpColors(
          dayFillRimColor,
          nightFillRimColor,
          nightBlend,
        );
        fillRimLight.color.lerp(scratchTargetFill, Math.min(1, dt * 8));
        fillRimLight.intensity = THREE.MathUtils.damp(
          fillRimLight.intensity,
          isIsolatedHobby ? 0.26 : THREE.MathUtils.lerp(0.26, 0.14, nightBlend),
          7,
          lightDampDt,
        );

        scene.environmentIntensity = THREE.MathUtils.damp(
          scene.environmentIntensity,
          isIsolatedHobby ? 0.86 : THREE.MathUtils.lerp(0.44, 0.06, nightBlend),
          7,
          lightDampDt,
        );
        hemiLight.intensity = THREE.MathUtils.damp(
          hemiLight.intensity,
          isIsolatedHobby ? 1.22 : THREE.MathUtils.lerp(0.56, 0.18, nightBlend),
          7,
          lightDampDt,
        );
        const lr = roomAssembly.isPlaying()
          ? interiorLightRevealRef.current
          : 1;
        paintingWarmLight.intensity =
          THREE.MathUtils.damp(
            paintingWarmLight.intensity,
            (isIsolatedHobby ? 0.56 : THREE.MathUtils.lerp(0.56, 0.0, nightBlend)) * lr,
            7,
            lightDampDt,
          );
        drawerFillLight.intensity = THREE.MathUtils.damp(
          drawerFillLight.intensity,
          (isIsolatedHobby
            ? 0.45
            : openDrawerIdRef.current !== null
              ? THREE.MathUtils.lerp(0.88, 0.78, nightBlend)
              : THREE.MathUtils.lerp(0.34, 0.08, nightBlend)) * lr,
          7,
          lightDampDt,
        );

        // In-Room Practical Lights: warm golden focal pools + cool blue wall fill so walls stay blue rather than green!
        nightLampLight.intensity = THREE.MathUtils.damp(
          nightLampLight.intensity,
          (isIsolatedHobby ? 0.2 : THREE.MathUtils.lerp(0.2, 4.1, nightBlend)) * lr,
          7,
          lightDampDt,
        );
        nightLampLight.distance = THREE.MathUtils.lerp(4.2, 2.75, nightBlend);
        leftCornerLampLight.intensity = THREE.MathUtils.damp(
          leftCornerLampLight.intensity,
          (isIsolatedHobby ? 0.25 : THREE.MathUtils.lerp(0.85, 3.4, nightBlend)) * lr,
          7,
          lightDampDt,
        );
        leftCornerLampLight.distance = THREE.MathUtils.lerp(
          1.4,
          2.6,
          nightBlend,
        );
        portraitHaloLight.intensity = THREE.MathUtils.damp(
          portraitHaloLight.intensity,
          (isIsolatedHobby ? 0.0 : THREE.MathUtils.lerp(0.0, 1.45, nightBlend)) * lr,
          7,
          lightDampDt,
        );
        easelNightLight.intensity = THREE.MathUtils.damp(
          easelNightLight.intensity,
          (isIsolatedHobby ? 0.0 : THREE.MathUtils.lerp(0.0, 1.85, nightBlend)) * lr,
          7,
          lightDampDt,
        );
        printerNightLight.intensity = THREE.MathUtils.damp(
          printerNightLight.intensity,
          (isIsolatedHobby ? 0.0 : THREE.MathUtils.lerp(0.0, 1.65, nightBlend)) * lr,
          7,
          lightDampDt,
        );
        nightWallBlueFillLight.intensity = THREE.MathUtils.damp(
          nightWallBlueFillLight.intensity,
          (isIsolatedHobby ? 0.0 : THREE.MathUtils.lerp(0.0, 1.25, nightBlend)) * lr,
          7,
          lightDampDt,
        );
        rightDeskLampLight.intensity = THREE.MathUtils.damp(
          rightDeskLampLight.intensity,
          (isIsolatedHobby ? 0.25 : THREE.MathUtils.lerp(0.90, 0.12, nightBlend)) * lr,
          7,
          lightDampDt,
        );
        monitorScreenGlowLight.intensity = THREE.MathUtils.damp(
          monitorScreenGlowLight.intensity,
          (isIsolatedHobby ? 0.0 : THREE.MathUtils.lerp(0.0, 1.55, nightBlend)) * lr,
          7,
          lightDampDt,
        );
        behanceWallGlowLight.intensity = THREE.MathUtils.damp(
          behanceWallGlowLight.intensity,
          (isIsolatedHobby ? 0.0 : THREE.MathUtils.lerp(0.0, 1.35, nightBlend)) * lr,
          7,
          lightDampDt,
        );
        printerBayLight.intensity = THREE.MathUtils.damp(
          printerBayLight.intensity,
          (isIsolatedHobby ? 0.45 : THREE.MathUtils.lerp(1.65, 2.25, nightBlend)) * lr,
          7,
          lightDampDt,
        );
        printerBayLight.distance = THREE.MathUtils.lerp(1.45, 2.1, nightBlend);
        electronicsCoolLight.color.lerpColors(
          dayElectronicsColor,
          nightElectronicsColor,
          nightBlend,
        );
        electronicsCoolLight.intensity = THREE.MathUtils.damp(
          electronicsCoolLight.intensity,
          (isIsolatedHobby ? 0.32 : THREE.MathUtils.lerp(0.32, 2.15, nightBlend)) * lr,
          7,
          lightDampDt,
        );
        electronicsCoolLight.distance = THREE.MathUtils.lerp(
          1.05,
          2.3,
          nightBlend,
        );

        scratchShelfAccent.lerpColors(
          dayShelfAccentColor,
          nightShelfAccentColor,
          nightBlend,
        );
        centerRackWarmLight.color.copy(scratchShelfAccent);
        centerRackWarmLight.intensity = THREE.MathUtils.damp(
          centerRackWarmLight.intensity,
          (isIsolatedHobby ? 0.50 : THREE.MathUtils.lerp(0.50, 1.25, nightBlend)) * lr,
          7,
          lightDampDt,
        );
        rackWarmLight.color.copy(scratchShelfAccent);
        rackWarmLight.intensity = THREE.MathUtils.damp(
          rackWarmLight.intensity,
          (isIsolatedHobby ? 0.44 : THREE.MathUtils.lerp(0.44, 0.95, nightBlend)) * lr,
          7,
          lightDampDt,
        );
        scratchSoftwareAccent.lerpColors(
          dayShelfAccentColor,
          nightSoftwareWallColor,
          nightBlend,
        );
        softwareGalleryAccentLight.color.copy(scratchSoftwareAccent);
        softwareGalleryAccentLight.intensity = THREE.MathUtils.damp(
          softwareGalleryAccentLight.intensity,
          (isIsolatedHobby ? 0.36 : THREE.MathUtils.lerp(0.36, 0.95, nightBlend)) * lr,
          7,
          lightDampDt,
        );

        // Update the 3D Monitor Screen CanvasTexture (switches to 2x2 gallery immediately when zooming into or hovering the monitor)
        const monitorFocusBlend = THREE.MathUtils.clamp(
          1 - Math.abs(continuousProgressRef.current - 1),
          0,
          1,
        );
        const isMonitorGalleryActive =
          activeSectionRef.current === 1 ||
          focusedIndex === 1 ||
          monitorFocusBlend > 0.05 ||
          activeHoverId === 'monitor';
        const currentProjHover = hoveredMonitorProjectIndexRef.current;
        const effectiveMonitorAspect = THREE.MathUtils.lerp(
          0.8 / 0.428,
          camera.aspect,
          monitorFocusBlend,
        );
        if (
          monitorDisplayRef.current &&
          !isAssemblingNow &&
          (isMonitorGalleryActive !== lastMonitorGalleryState ||
            currentProjHover !== lastMonitorHoverIdx ||
            monitorFocusBlend > 0.01 ||
            (!isMonitorGalleryActive && now - lastMonitorRedrawTime > 120))
        ) {
          lastMonitorGalleryState = isMonitorGalleryActive;
          lastMonitorHoverIdx = currentProjHover;
          lastMonitorRedrawTime = now;
          monitorDisplayRef.current.redraw({
            isGalleryActive: isMonitorGalleryActive,
            hoveredProjectIndex: currentProjHover,
            pulsePhase: elapsedSec * 2.2,
            aspect: effectiveMonitorAspect,
          });
        }

        // Update visibility, looping hover/selection animations, turntable sway, and Hover Shaders across all interactive stations
        for (const h of stationHandles) {
          h.rootGroup.position.y = h.station.position[1];
          if (h.station.id === 'monitor' && h.updateMonitorAspect) {
            h.updateMonitorAspect(camera.aspect, monitorFocusBlend);
          }
          const isDirectOrPropHover =
            h.station.id === activeHoverId ||
            h.station.id === activeHoverStationFromProp;
          // Also animate the mechanical keyboard ('gaming') whenever the Monitor screen is hovered or focused
          const isKeyboardLinkedToScreen =
            h.station.id === 'gaming' &&
            (activeHoverId === 'monitor' ||
              (activeStationId === 'monitor' && focusedIndex === 1));
          const isHovered = isDirectOrPropHover;
          const isFocused =
            h.station.id === activeStationId && focusedIndex > 0;
          const isPropSelected = h.station.id === selectedStationFromProp;

          const stationStateIdx = CAMERA_STATES.findIndex(
            (s) => s.id === h.station.id,
          );
          const stationFocusBlend =
            stationStateIdx >= 0
              ? THREE.MathUtils.clamp(
                  1 -
                    Math.abs(
                      continuousProgressRef.current - stationStateIdx,
                    ),
                  0,
                  1,
                )
              : 0;

          if (h.updateStationAnimation && !roomAssembly.isPlaying()) {
            const activeTarget =
              isHovered ||
              isFocused ||
              isPropSelected ||
              isKeyboardLinkedToScreen ||
              stationFocusBlend > 0.35
                ? 1.0
                : stationFocusBlend;
            h.updateStationAnimation(activeTarget, dt, elapsedSec);
          }
          h.rootGroup.visible =
            !isIsolatedHobby || h.station.id === activeStationId;
          h.rootGroup.position.y = h.station.position[1];
          // Keep floor shader pads hidden so no dotted/corner-bracket box appears under stations
          h.shaderPad.visible = false;

          if (isIsolatedHobby && isFocused) {
            const targetRotY =
              h.station.rotation[1] + Math.sin(elapsedSec * 0.55) * 0.14;
            h.rootGroup.rotation.y = THREE.MathUtils.damp(
              h.rootGroup.rotation.y,
              targetRotY,
              6,
              Math.min(dt, 0.1),
            );
          } else {
            h.rootGroup.rotation.y = THREE.MathUtils.damp(
              h.rootGroup.rotation.y,
              h.station.rotation[1],
              10,
              Math.min(dt, 0.1),
            );
          }

          // Initial monitor guidance: when in Overview (00) and settled, gently pulse the Monitor outline & glow
          const isMonitorInitialGuidance =
            isChromeUnlockedRef.current &&
            !roomAssembly.isPlaying() &&
            h.station.id === 'monitor' &&
            focusedIndex === 0 &&
            monitorFocusBlend < 0.04 &&
            !selectedPropInfoRef.current;

          const shaderWeights = computeShaderHoverWeights(
            isHovered,
            isIsolatedHobby ? false : isFocused,
            h.shaderUniforms.uHover.value,
            h.shaderUniforms.uFocus.value,
            dt,
            isMonitorInitialGuidance,
            elapsedSec,
          );
          h.shaderUniforms.uTime.value = elapsedSec;
          h.shaderUniforms.uHover.value = shaderWeights.hover;
          h.shaderUniforms.uFocus.value = shaderWeights.focus;
          h.shaderUniforms.uOutlineThickness.value =
            shaderWeights.outlineThickness;

          const isDivingIntoMonitor =
            h.station.id === 'monitor' &&
            (focusedIndex === 1 || monitorFocusBlend > 0.04);
          const showOutline =
            !isIsolatedHobby &&
            !isDivingIntoMonitor &&
            shaderWeights.outlineThickness > 0.00015;
          for (const outlineMesh of h.outlineMeshes) {
            outlineMesh.visible = showOutline;
          }

          const targetScale = h.baseScale.x * (isHovered ? 1.032 : 1.0);
          const nextScale = THREE.MathUtils.damp(
            h.rootGroup.scale.x,
            targetScale,
            12,
            Math.min(dt, 0.1),
          );
          h.rootGroup.scale.setScalar(nextScale);

          const isWarmCraft =
            h.station.id === 'painting' ||
            h.station.id === 'digitalpainting' ||
            h.station.id === 'photography' ||
            h.station.id === 'piano';
          const highlightHex = isWarmCraft ? 0xf2b84b : 0x2ec4b6;
          // Keep monitor chassis dark & sleek so its Fresnel rim + cyan contour shine without washing out the bezel
          const hoverEmissiveTarget =
            h.station.id === 'monitor' ? 0.045 : 0.12;
          const guidanceEmissiveTarget =
            h.station.id === 'monitor' ? 0.02 : 0.06;
          for (const em of h.emissiveMaterials) {
            if (isHovered || isMonitorInitialGuidance) {
              em.material.emissive.setHex(highlightHex);
              const targetEmissive = isHovered
                ? hoverEmissiveTarget
                : guidanceEmissiveTarget;
              em.material.emissiveIntensity = THREE.MathUtils.damp(
                em.material.emissiveIntensity,
                targetEmissive,
                12,
                Math.min(dt, 0.1),
              );
            } else {
              em.material.emissive.setHex(em.baseEmissiveHex);
              em.material.emissiveIntensity = THREE.MathUtils.damp(
                em.material.emissiveIntensity,
                em.baseIntensity,
                12,
                Math.min(dt, 0.1),
              );
            }
          }
        }

        if (ssaoPipeline) {
          ssaoPipeline.setIntensity(
            computeDynamicSSAOIntensity(monitorFocusBlend, isIsolatedHobby),
          );
          ssaoPipeline.render();
        } else {
          renderer.render(scene, camera);
        }
      }

      if (!hasMarkedFirstRender) {
        hasMarkedFirstRender = true;
        if (!bypassStartup && viewModeRef.current === '3d') {
          roomAssembly.playAssembly();
        }
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    const waitAnimationFrame = (): Promise<void> =>
      new Promise((resolve) => {
        frameId = requestAnimationFrame(() => resolve());
      });

    if (!shouldGateWithStartupPreload) {
      tick();
    } else {
      void (async () => {
        const assetTasks: Promise<unknown>[] = [
          softwareDisplay.readyPromise,
          ...collectSceneTextureAssetPromises(scene),
        ];
        if (behanceController?.readyPromise) {
          assetTasks.push(behanceController.readyPromise);
        }
        if (monitorDisplayRef.current?.readyPromise) {
          assetTasks.push(monitorDisplayRef.current.readyPromise);
        }

        await awaitStartupAssets(assetTasks, {
          timeoutMs: 5500,
          includeFonts: true,
          onProgress: (fraction) => {
            if (isDisposed) return;
            loadingProgressRef.current = Math.max(
              loadingProgressRef.current,
              Math.round(24 + fraction * 22),
            );
          },
        });
        if (isDisposed) return;

        loadingStageTagRef.current = 'PREPARING STUDIO';
        loadingProgressRef.current = Math.max(loadingProgressRef.current, 47);

        // Ensure all dynamic 2D canvas atlases reflect decoded images before GPU upload
        behanceController?.flushPaint();
        monitorDisplayRef.current?.redraw({
          isGalleryActive: false,
          hoveredProjectIndex: null,
          pulsePhase: 0,
          aspect: camera.aspect,
        });

        // Pre-compile shaders & execute one hidden full-scene warmup render while everything is visible
        // so all textures, mipmaps, shadow maps, and SSAO buffers reside in VRAM before animation starts.
        if (!isSoftwareGl) {
          try {
            renderer.compile(scene, camera);
          } catch (err) {
            console.warn('Warmup shader compile warning:', err);
          }
        }
        if (ssaoPipeline) {
          ssaoPipeline.setIntensity(computeDynamicSSAOIntensity(0, false));
          ssaoPipeline.render();
        } else {
          renderer.render(scene, camera);
        }
        loadingProgressRef.current = 49;

        // Yield one frame so driver texture uploads & compilation settle cleanly before tween frame 0
        await waitAnimationFrame();
        if (isDisposed) return;

        if (activeRouteRef.current.page !== 'home') {
          roomAssembly.skipToAssembled();
          interiorLightRevealRef.current = 1;
          loadingProgressRef.current = 100;
          loadingStageTagRef.current = null;
          setLoadingProgress(100);
          setAssemblyPhase('lighting');
          setLoadingStage('Creative workspace ready.');
          setIsSceneReady(true);
          setIsTapeSettled(true);
          renderer.domElement.style.visibility = 'visible';
          tick();
          return;
        }

        // Now move objects to their offscreen initial choreography positions without exposing any assembled flash
        roomAssembly.prepareInitialState();
        cameraController.setAssemblyCameraOffset(
          {
            pos: [0.54, 0.3, 0.62],
            target: [0, -0.05, 0],
            fovDelta: 3.2,
          },
          true,
        );
        loadingStageTagRef.current = null;
        loadingProgressRef.current = 50;
        renderer.domElement.style.visibility = 'visible';

        await waitAnimationFrame();
        if (isDisposed) return;

        lastFrameTime = performance.now();
        hasMarkedFirstRender = true;
        roomAssembly.playAssembly();
        tick();
      })();
    }

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      clearTimeout(loadingCompleteTimer);
      roomAssembly.dispose();
      roomAssemblyRef.current = null;
      document.body.style.cursor = 'default';
      delete window.__DEEN_WORKSPACE__;
      softwareDisplay.dispose();
      behanceController?.dispose();
      behanceControllerRef.current = null;
      drawerSystem.dispose();
      window.removeEventListener('keydown', handleWasdKeyDown);
      window.removeEventListener('keyup', handleWasdKeyUp);
      window.removeEventListener('blur', clearFreeNavKeys);
      document.removeEventListener('visibilitychange', clearFreeNavKeys);
      motionQuery?.removeEventListener?.('change', onMotionQueryChange);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('click', onCanvasClick);
      window.removeEventListener('wheel', onWheelCancelAssemblyCam);
      window.removeEventListener('mousedown', onMouseDownPreventMiddleScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      ssaoPipeline?.dispose();
      renderer.dispose();
    };
  }, [
    continuousProgressRef,
    handleFocusPropById,
    handleInteractWithMonitor,
    handleResetFreeLook,
    handleToggleDrawer,
    isDesktopViewport,
    onSnapResetRef,
    onWheelZoomRef,
    setActiveSectionSilently,
    setViewMode,
  ]);

  const is2DMode = viewMode === '2d';
  const is3DMode = viewMode === '3d';
  const isWorkspaceHome = activeRoute.page === 'home';
  const isIsolatedObjectView =
    is3DMode &&
    activeSection >= 2 &&
    !isFreeLookActive &&
    !selectedPropInfo &&
    !openDrawerId;
  const isContactView =
    is3DMode &&
    isIsolatedObjectView &&
    CAMERA_STATES[activeSection]?.id === 'contact';

  const activeStationId = CAMERA_STATES[activeSection]?.id ?? 'overview';

  const handle2DActiveSectionChange = useCallback(
    (idx: number) => {
      if (
        viewModeRef.current === '2d' &&
        activeRouteRef.current.page === 'home' &&
        activeSectionRef.current !== idx
      ) {
        setActiveSectionSilently(idx);
      }
    },
    [setActiveSectionSilently],
  );

  return (
    <main
      data-view-mode={viewMode}
      data-active-section={activeSection}
      data-active-station={activeStationId}
      data-free-look={isFreeLookActive ? 'true' : 'false'}
      data-night-mode={isNightMode ? 'true' : 'false'}
      data-selected-prop={selectedPropInfo?.propId ?? ''}
      data-open-drawer={openDrawerId ?? ''}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        backgroundImage: !isDesktopViewport
          ? undefined
          : isNightMode
            ? isContactView
              ? 'radial-gradient(circle at 42% 46%, #0C2833 0%, #071722 52%, #040B14 100%)'
              : is2DMode
                ? 'radial-gradient(circle at 46% 42%, #111D30 0%, #09111F 56%, #040812 100%)'
                : isIsolatedObjectView
                  ? 'radial-gradient(circle at 38% 50%, #101F32 0%, #091220 58%, #040914 100%)'
                  : 'radial-gradient(circle at 48% 46%, #131E33 0%, #09111F 54%, #040812 100%)'
            : isContactView
              ? 'linear-gradient(135deg, #E0F2FE 0%, #E4FBF8 48%, #F0FDFA 100%)'
              : is2DMode
                ? 'radial-gradient(circle at 46% 42%, #FAF8F4 0%, #F4F2EE 58%, #E8E1D5 100%)'
                : isIsolatedObjectView
                  ? 'radial-gradient(circle at 38% 50%, #FBF9F5 0%, #F5F1E9 62%, #ECE5DA 100%)'
                  : 'radial-gradient(circle at 46% 44%, #EBE1D4 0%, #DFD3C3 56%, #D1C2B0 100%)',
      }}
      className={`fixed inset-0 w-screen h-dvh overflow-hidden select-none transition-colors duration-200 md:duration-700 ${
        isNightMode
          ? isContactView
            ? 'bg-[#06141F] text-[#F1F5F9]'
            : is2DMode
              ? 'bg-[#08101D] text-[#F1F5F9]'
              : isIsolatedObjectView
                ? 'bg-[#08101C] text-[#F1F5F9]'
                : 'bg-[#070E1A] text-[#F1F5F9]'
          : isContactView
            ? 'bg-[#E6FAF8] text-[#1C1B18]'
            : is2DMode
              ? 'bg-[#F4F2EE] text-[#1C1B18]'
              : isIsolatedObjectView
                ? 'bg-[#F5F1E9] text-[#1C1B18]'
                : 'bg-[#DFD3C3] text-[#1C1B18]'
      }`}
    >
      {/* Redesigned Native Project Case-Study, Archive, Resume & Contact Views */}
      <PortfolioWebsiteShell
        isActive={!isWorkspaceHome}
        route={activeRoute}
        isNightMode={isNightMode}
        onToggleNightMode={handleToggleNightMode}
        onNavigate={(nextRoute) => navigateToRoute(nextRoute)}
        cameFromVisuals={cameFromVisuals}
        onBack={() => {
          if (cameFromVisuals) {
            navigateToRoute({ page: 'visual-design' });
          } else if (typeof window !== 'undefined' && window.history.length > 1) {
            window.history.back();
          } else {
            navigateToRoute({ page: 'work' });
          }
        }}
        viewMode={viewMode}
        onSelectWorkspaceMode={(mode) => {
          const isMobileViewport =
            typeof window !== 'undefined' && window.innerWidth < 768;
          const nextMode: WorkspaceViewMode = isMobileViewport ? '2d' : mode;
          const activePersona =
            workspaceReturnContextRef.current?.persona ??
            workspacePersonaRef.current;
          workspaceReturnContextRef.current = null;
          setWorkspaceReturnContext(null);
          setActiveRoute({ page: 'home' });
          activeRouteRef.current = { page: 'home' };
          if (typeof window !== 'undefined') {
            window.history.pushState(
              { viewMode: nextMode, persona: activePersona },
              '',
              serializeWorkspaceLocation(nextMode, activePersona),
            );
          }
          setViewMode(nextMode, { skipHistoryPush: true });
        }}
        returnToStudioMode={Boolean(workspaceReturnContext)}
        onReturnToStudio={
          workspaceReturnContext ? handleReturnToWorkspace : undefined
        }
      />

      {/* Desktop-only Crossed Turquoise Hazard Tape & 120 BPM Live Assembly Overlay */}
      {isWorkspaceHome && (
        <LoadingScreen
          progress={loadingProgress}
          stageLabel={loadingStage}
          phase={assemblyPhase}
          beatStateRef={assemblyBeatStateRef}
          progressRef={loadingProgressRef}
          phaseRef={assemblyPhaseRef}
          stageTagRef={loadingStageTagRef}
          isReady={isSceneReady}
          errorMessage={loadingError}
          onRetry={() => {
            setLoadingError(null);
            setIsSceneReady(true);
            setIsTapeSettled(true);
          }}
          onPeelComplete={() => setIsTapeSettled(true)}
        />
      )}

      {/* Smooth Mode Switch Crossfade & Backdrop Blur Transition Overlay (Desktop only) */}
      <div
        aria-hidden="true"
        className={`hidden md:block pointer-events-none fixed inset-0 z-25 backdrop-blur-md transition-opacity duration-300 ${
          isNightMode ? 'bg-[#070E1A]/55' : 'bg-[#F4F2EE]/45'
        } ${isModeTransitioning ? 'opacity-100' : 'opacity-0'}`}
      />

      {/* Persistent Single Full-Viewport WebGL Canvas on Desktop (>= 768px); mobile (< 768px) stays 100% 2D WebGL-free */}
      {!isDesktopViewport ? null : webglAvailable ? (
        <div
          ref={canvasMountRef}
          className={`fixed inset-0 z-0 w-screen h-dvh overflow-hidden transition-opacity duration-400 ${
            is2DMode || !isWorkspaceHome ? 'pointer-events-none' : 'pointer-events-auto'
          } ${isModeTransitioning ? 'opacity-70' : 'opacity-100'}`}
        />
      ) : (
        <div
          className={`fixed inset-0 z-0 flex items-center justify-center p-6 ${
            is2DMode || !isWorkspaceHome ? 'hidden' : ''
          } ${isNightMode ? 'bg-[#070E1A]' : 'bg-[#F6F3EC]'}`}
        >
          <div
            className={`max-w-lg w-full p-6 border ${
              isNightMode
                ? 'bg-[#0D1624] border-white/15 text-[#F1F5F9] rounded-2xl'
                : 'editorial-paper-sheet border-[#C8BCA9]'
            }`}
          >
            <h2
              className={`type-secondary-heading ${
                isNightMode ? 'text-[#F8FAFC]' : 'text-[#292B28]'
              }`}
            >
              Deen&apos;s Workspace | Dinesh A
            </h2>
            <p
              className={`type-support mt-2 ${
                isNightMode ? 'text-[#B2C2D2]' : 'text-[#5E584E]'
              }`}
            >
              Explore the studio stations and game design portfolio below:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
              {HOBBY_STATIONS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    const targetRoute = resolveRouteForStudioTarget({
                      hobbyId: st.id,
                    });
                    navigateToRoute(targetRoute ?? { page: 'work' });
                  }}
                  className={`p-3 text-left cursor-pointer ${
                    isNightMode
                      ? 'rounded-xl bg-white/[0.05] border border-white/10 hover:border-[#42C2C9]/45'
                      : 'editorial-paper-card'
                  }`}
                >
                  <div
                    className={`type-project-title ${
                      isNightMode ? 'text-[#F8FAFC]' : 'text-[#292B28]'
                    }`}
                  >
                    {st.name}
                  </div>
                  <div
                    className={`type-support mt-1 ${
                      isNightMode ? 'text-[#A8BACB]' : 'text-[#5E584E]'
                    }`}
                  >
                    {st.tagline}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2D Accessible View (z-10; active on mobile and in Desktop 2D mode; hidden/invisible in 3D mode) */}
      <Editorial2DView
        isActive={is2DMode && isWorkspaceHome}
        isNightMode={isNightMode}
        workspacePersona={workspacePersona}
        vignetteStagesRef={vignetteStagesRef}
        scrollToSectionRequest={scrollTo2DSectionRequest}
        onActiveSectionChange={handle2DActiveSectionChange}
        hoveredMonitorProjectIndex={hoveredMonitorProjectIndex}
        onHoverMonitorProject={setHoveredMonitorProjectIndex}
        onOpenSubpage={handleOpenSubpageAsRoute}
        onOpenRoute={(route) => navigateToRoute(route, { fromWorkspace: true })}
        onOpenGallery={setActiveGalleryId}
        onOpenResume={() => setIsResumeOpen(true)}
        onVignettePointerMove={(stageId, x, y, rect) =>
          vignetteInteractionRef.current.onPointerMove?.(stageId, x, y, rect)
        }
        onVignetteClick={(stageId, x, y, rect) =>
          vignetteInteractionRef.current.onClick?.(stageId, x, y, rect)
        }
        onVignettePointerLeave={(stageId) =>
          vignetteInteractionRef.current.onPointerLeave?.(stageId)
        }
      />

      {/* 3D Hover Label (3D mode only; disabled in 2D mode and folio section) */}
      <HoverLabel
        hoveredState={hoveredStation}
        activeSection={activeSection}
        isNightMode={isNightMode}
        disabled={!is3DMode || !isWorkspaceHome || activeSection === 1}
        isScrolling={
          !is3DMode ||
          !isWorkspaceHome ||
          activeSection === 1 ||
          (is3DMode &&
            (isScrollSnapActive ||
              (activeSection >= 2 &&
                !isFreeLookActive &&
                activeStationId !== 'software'))) ||
          Boolean(activeGalleryId) ||
          Boolean(popupSubpageTarget)
        }
      />

      {/* Shared Persistent Workspace Chrome, Section Rail & Global [ 3D | 2D ] Mode Switch */}
      {isWorkspaceHome && (
        <PortfolioHUD
          activeSection={activeSection}
          onSelectSection={handleSelectSection}
          onStep={stepSection}
          hasInteractedWithMonitor={hasInteractedWithMonitor}
          onInteractWithMonitor={handleInteractWithMonitor}
          hoveredMonitorProjectIndex={hoveredMonitorProjectIndex}
          onHoverMonitorProject={setHoveredMonitorProjectIndex}
          isFreeLookActive={isFreeLookActive}
          onResetFreeLook={handleResetFreeLook}
          onFreeNavStep={handleFreeNavStep}
          isScrollSnapActive={isScrollSnapActive}
          selectedPropInfo={selectedPropInfo}
          onFocusPropById={handleFocusPropById}
          openDrawerId={openDrawerId}
          onToggleDrawer={handleToggleDrawer}
          popupSubpageTarget={popupSubpageTarget}
          onOpenSubpage={handleOpenSubpageAsRoute}
          onCloseSubpage={() => setPopupSubpageTarget(null)}
          onOpenRoute={(route) => navigateToRoute(route, { fromWorkspace: true })}
          activeGalleryId={activeGalleryId}
          onOpenGallery={setActiveGalleryId}
          onCloseGallery={() => setActiveGalleryId(null)}
          viewMode={viewMode}
          workspacePersona={workspacePersona}
          onToggleViewMode={(mode) =>
            setViewMode(mode ?? (viewMode === '3d' ? '2d' : '3d'))
          }
          customRailItems={
            is2DMode ? getEditorial2DRailItems(!isDesktopViewport) : undefined
          }
          externalResumeOpen={isResumeOpen}
          onExternalResumeChange={setIsResumeOpen}
          isSceneReady={isSceneReady}
          isChromeVisible={isSceneReady && isTapeSettled}
          highlightedBehanceProjectIndex={highlightedBehanceProjectIndex}
          onHoverBehanceProject={handleHoverBehanceProject}
          isNightMode={isNightMode}
          onToggleNightMode={handleToggleNightMode}
        />
      )}
    </main>
  );
}

