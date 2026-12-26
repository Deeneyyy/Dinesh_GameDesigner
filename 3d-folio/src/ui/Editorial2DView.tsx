import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Globe,
  Mail,
  Monitor,
  Phone,
  Rotate3d,
} from 'lucide-react';
import {
  HOBBY_STATION_MAP,
  HobbyId,
  HobbyStation,
} from '../config/hobbyStations';
import {
  PORTFOLIO_GAME_DESIGN_URL,
  PORTFOLIO_VISUAL_DESIGN_URL,
  allOsProjects,
  featuredProjects,
  visualsFeaturedProjects,
} from '../content/featuredProjects';
import {
  BEHANCE_SHOWCASE_PROJECTS,
  resolveNativeSlugForBehanceProject,
} from '../content/behanceProjects';
import { contactDetails, resumeProfile } from '../content/resume';
import {
  openProtectedMail,
  openProtectedTel,
} from '../utils/contactProtection';
import {
  GalleryCollectionId,
  resolveGalleryIdForTarget,
} from '../content/visualArtsGallery';
import { SubpagePopupTarget } from './SubpagePopupModal';
import { ProgressRailItem } from './ProgressRail';
import { ScrollBeamGlyph } from './ScrollHint';
import { AdaptiveFeaturedGrid } from './AdaptiveFeaturedGrid';
import { MobileStickerStage } from './MobileStickerStage';
import {
  PortfolioRoute,
  WorkspacePersona,
  resolveRouteForStudioTarget,
} from '../routing/portfolioRoutes';
import {
  getLatestAnalyticsContext,
  trackStudioInteraction,
} from '../utils/analytics';
import {
  WHEEL_REVERSE_COOLDOWN_MS,
  WheelSnapGateState,
  createWheelSnapGateState,
  normalizeWheelDelta,
  processWheelSnapGesture,
  shouldYieldWheelToScrollPanel,
} from '../hooks/useScrollCamera';

export type VignetteStageId = 'overview' | HobbyId;

export type VignetteStageRuntime = {
  id: VignetteStageId;
  element: HTMLDivElement | null;
  /** Smooth 0..1 visibility/entrance weight */
  entranceBlend: number;
  /** Signed viewport offset: -1 (entering from next/below), 0 (centered), +1 (exiting to previous/above) */
  scrollOffset: number;
  /** User interactive drag-to-orbit angles (radians) */
  targetYaw: number;
  targetPitch: number;
  currentYaw: number;
  currentPitch: number;
  isDragging: boolean;
  isHovered: boolean;
  /** Accumulated mobile workspace camera tour clock (seconds) */
  tourTime?: number;
  /** Smooth 0..1 blend weight for automatic mobile workspace tour */
  tourBlend?: number;
  /** Allows mobile visitors to pause or resume the studio camera tour */
  isTourPaused?: boolean;
};

export type EditorialSectionSpec = {
  index: number;
  id: VignetteStageId;
  name: string;
  shortLabel: string;
  kind: 'hero' | 'monitor' | 'hobby' | 'contact';
  station?: HobbyStation;
  ctaLabel?: string;
  objectOnRight?: boolean;
};

export const EDITORIAL_2D_SECTIONS: EditorialSectionSpec[] = [
  {
    index: 0,
    id: 'overview',
    name: 'Workspace Overview',
    shortLabel: 'Home',
    kind: 'hero',
  },
  {
    index: 1,
    id: 'monitor',
    name: 'Game Design Portfolio',
    shortLabel: 'Portfolio',
    kind: 'monitor',
    station: HOBBY_STATION_MAP.monitor,
  },
  {
    index: 2,
    id: 'painting',
    name: HOBBY_STATION_MAP.painting.name,
    shortLabel: 'Painting',
    kind: 'hobby',
    station: HOBBY_STATION_MAP.painting,
    ctaLabel: 'OPEN PAINTING GALLERY',
    objectOnRight: false,
  },
  {
    index: 3,
    id: 'digitalpainting',
    name: HOBBY_STATION_MAP.digitalpainting.name,
    shortLabel: 'Digital Painting',
    kind: 'hobby',
    station: HOBBY_STATION_MAP.digitalpainting,
    ctaLabel: 'OPEN DIGITAL PAINTING GALLERY',
    objectOnRight: true,
  },
  {
    index: 4,
    id: 'printing',
    name: HOBBY_STATION_MAP.printing.name,
    shortLabel: '3D Print',
    kind: 'hobby',
    station: HOBBY_STATION_MAP.printing,
    ctaLabel: 'EXPLORE 3D BUILDS',
    objectOnRight: false,
  },
  {
    index: 5,
    id: 'electronics',
    name: HOBBY_STATION_MAP.electronics.name,
    shortLabel: 'Arduino',
    kind: 'hobby',
    station: HOBBY_STATION_MAP.electronics,
    ctaLabel: 'EXPLORE HARDWARE PROTOTYPES',
    objectOnRight: true,
  },
  {
    index: 6,
    id: 'selfhosting',
    name: HOBBY_STATION_MAP.selfhosting.name,
    shortLabel: 'Self-Hosting',
    kind: 'hobby',
    station: HOBBY_STATION_MAP.selfhosting,
    ctaLabel: 'EXPLORE HOMELAB & REPOS',
    objectOnRight: false,
  },
  {
    index: 7,
    id: 'photography',
    name: HOBBY_STATION_MAP.photography.name,
    shortLabel: 'Photography',
    kind: 'hobby',
    station: HOBBY_STATION_MAP.photography,
    ctaLabel: 'OPEN PHOTOGRAPHY GALLERY',
    objectOnRight: true,
  },
  {
    index: 8,
    id: 'piano',
    name: HOBBY_STATION_MAP.piano.name,
    shortLabel: 'Piano',
    kind: 'hobby',
    station: HOBBY_STATION_MAP.piano,
    ctaLabel: 'EXPLORE AUDIO & SOUND DESIGN',
    objectOnRight: false,
  },
  {
    index: 9,
    id: 'gaming',
    name: HOBBY_STATION_MAP.gaming.name,
    shortLabel: 'Gaming',
    kind: 'hobby',
    station: HOBBY_STATION_MAP.gaming,
    ctaLabel: 'EXPLORE SYSTEMS & AI',
    objectOnRight: true,
  },
  {
    index: 10,
    id: 'contact',
    name: HOBBY_STATION_MAP.contact.name,
    shortLabel: 'Contact',
    kind: 'contact',
    station: HOBBY_STATION_MAP.contact,
  },
];

export const MOBILE_EXCLUDED_2D_SECTION_IDS: ReadonlySet<VignetteStageId> =
  new Set<VignetteStageId>([
    'painting',
    'printing',
    'electronics',
    'selfhosting',
    'photography',
    'piano',
    'gaming',
  ]);

export function getEditorial2DSections(
  isMobile: boolean,
): EditorialSectionSpec[] {
  if (!isMobile) return EDITORIAL_2D_SECTIONS;
  return EDITORIAL_2D_SECTIONS.filter(
    (s) => !MOBILE_EXCLUDED_2D_SECTION_IDS.has(s.id),
  ).map((s, idx) => ({ ...s, index: idx }));
}

export function getEditorial2DRailItems(isMobile: boolean): ProgressRailItem[] {
  return getEditorial2DSections(isMobile).map((s) => ({
    id: s.id,
    index: s.index,
    name: s.name,
    shortLabel: s.shortLabel,
  }));
}

export const EDITORIAL_2D_RAIL_ITEMS: ProgressRailItem[] =
  getEditorial2DRailItems(false);

type Editorial2DViewProps = {
  isActive: boolean;
  isNightMode?: boolean;
  workspacePersona?: WorkspacePersona;
  vignetteStagesRef: React.MutableRefObject<
    Map<VignetteStageId, VignetteStageRuntime>
  >;
  scrollToSectionRequest: {
    index: number;
    nonce: number;
    immediate?: boolean;
  } | null;
  onActiveSectionChange: (index: number) => void;
  hoveredMonitorProjectIndex: number | null;
  onHoverMonitorProject: (index: number | null) => void;
  onOpenSubpage: (target: SubpagePopupTarget) => void;
  onOpenRoute?: (route: PortfolioRoute) => void;
  onOpenGallery: (galleryId: GalleryCollectionId) => void;
  onOpenResume: () => void;
  onVignettePointerMove?: (
    stageId: VignetteStageId,
    clientX: number,
    clientY: number,
    rect: DOMRect,
  ) => void;
  onVignetteClick?: (
    stageId: VignetteStageId,
    clientX: number,
    clientY: number,
    rect: DOMRect,
  ) => void;
  onVignettePointerLeave?: (stageId: VignetteStageId) => void;
};

export const Editorial2DView: React.FC<Editorial2DViewProps> = ({
  isActive,
  isNightMode = false,
  workspacePersona = 'default',
  vignetteStagesRef,
  scrollToSectionRequest,
  onActiveSectionChange,
  hoveredMonitorProjectIndex,
  onHoverMonitorProject,
  onOpenSubpage,
  onOpenRoute,
  onOpenGallery,
  onOpenResume,
  onVignettePointerMove,
  onVignetteClick,
  onVignettePointerLeave,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const waypointElsRef = useRef<Map<number, HTMLDivElement>>(new Map());
  const [filterMode, setFilterMode] = useState<'featured' | 'all' | 'visuals'>(
    'featured',
  );
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [isMobileStickerMode, setIsMobileStickerMode] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );

  useEffect(() => {
    const syncViewportFlag = () => {
      setIsMobileStickerMode(window.innerWidth < 768);
    };
    syncViewportFlag();
    window.addEventListener('resize', syncViewportFlag);
    return () => window.removeEventListener('resize', syncViewportFlag);
  }, []);

  const activeSections = useMemo(
    () => getEditorial2DSections(isMobileStickerMode),
    [isMobileStickerMode],
  );

  const dragStateRef = useRef<{
    stageId: VignetteStageId | null;
    pointerId: number | null;
    pointerType: string;
    hasCaptured: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    moved: boolean;
  }>({
    stageId: null,
    pointerId: null,
    pointerType: 'mouse',
    hasCaptured: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: false,
  });

  const handleCopyText = (key: string, value: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(value);
    }
    trackStudioInteraction(
      { action: 'contact_copy', targetId: key },
      getLatestAnalyticsContext(),
    );
    setCopiedField(key);
    window.setTimeout(() => {
      setCopiedField((prev) => (prev === key ? null : prev));
    }, 2000);
  };

  // Register or update a 3D vignette stage DOM node in the shared ref map
  const bindStageRef = useCallback(
    (id: VignetteStageId) => (el: HTMLDivElement | null) => {
      const map = vignetteStagesRef.current;
      const existing = map.get(id);
      if (el) {
        if (existing) {
          existing.element = el;
        } else {
          map.set(id, {
            id,
            element: el,
            entranceBlend: id === 'overview' ? 1 : 0,
            scrollOffset: 0,
            targetYaw: 0,
            targetPitch: 0,
            currentYaw: 0,
            currentPitch: 0,
            isDragging: false,
            isHovered: false,
            tourTime: 0,
            tourBlend: 1,
            isTourPaused: false,
          });
        }
      } else if (existing) {
        existing.element = null;
      }
    },
    [vignetteStagesRef],
  );

  const onActiveSectionChangeRef = useRef(onActiveSectionChange);
  onActiveSectionChangeRef.current = onActiveSectionChange;

  const currentSectionIdxRef = useRef<number>(0);
  const lastEmittedActiveIdxRef = useRef<number>(-1);
  const lastStateProgressRef = useRef<number>(-1);
  const scrollRafIdRef = useRef<number | null>(null);
  const programmaticScrollUntilRef = useRef<number>(0);
  const scrollTweenRef = useRef<gsap.core.Tween | null>(null);
  const lastHandledScrollRequestNonceRef = useRef<number | null>(null);
  const wheelGateRef = useRef<WheelSnapGateState>(createWheelSnapGateState());

  // Compute continuous single-stage scroll progress on desktop, and zero-state section sync on mobile
  const updateScrollChoreography = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const totalSteps = Math.max(1, activeSections.length - 1);
    if (isMobileStickerMode) {
      const slideHeight = Math.max(1, container.clientHeight);
      const rawIdx = Math.round(container.scrollTop / slideHeight);
      const activeIdx = Math.max(0, Math.min(totalSteps, rawIdx));
      if (performance.now() >= programmaticScrollUntilRef.current) {
        currentSectionIdxRef.current = activeIdx;
      }
      if (activeIdx !== lastEmittedActiveIdxRef.current) {
        lastEmittedActiveIdxRef.current = activeIdx;
        onActiveSectionChangeRef.current(activeIdx);
      }
      return;
    }

    const maxScroll = Math.max(
      1,
      container.scrollHeight - container.clientHeight,
    );
    const rawProgress = (container.scrollTop / maxScroll) * totalSteps;
    const clampedProgress = Math.max(0, Math.min(totalSteps, rawProgress));
    const activeIdx = Math.round(clampedProgress);
    if (performance.now() >= programmaticScrollUntilRef.current) {
      currentSectionIdxRef.current = activeIdx;
    }

    const fadeSpan = 0.78;
    for (const spec of activeSections) {
      // delta > 0 means incoming from below; delta === 0 means active; delta < 0 means exiting above
      const delta = spec.index - clampedProgress;
      const absDelta = Math.abs(delta);
      const rawPresence = Math.max(0, Math.min(1, 1 - absDelta / fadeSpan));
      const smoothPresence =
        rawPresence * rawPresence * (3 - 2 * rawPresence);
      const signedOffset = Math.max(-1.25, Math.min(1.25, -delta));

      const stageRuntime = vignetteStagesRef.current.get(spec.id);
      if (stageRuntime) {
        stageRuntime.entranceBlend = smoothPresence;
        stageRuntime.scrollOffset = signedOffset;
      }
    }

    if (Math.abs(clampedProgress - lastStateProgressRef.current) > 0.0005) {
      lastStateProgressRef.current = clampedProgress;
      setScrollProgress(clampedProgress);
    }
    if (activeIdx !== lastEmittedActiveIdxRef.current) {
      lastEmittedActiveIdxRef.current = activeIdx;
      onActiveSectionChangeRef.current(activeIdx);
    }
  }, [activeSections, isMobileStickerMode, vignetteStagesRef]);

  const scrollToSectionIndex = useCallback(
    (rawTargetIndex: number, immediate = false): number => {
      const container = scrollContainerRef.current;
      if (!container) return 0;

      const totalSteps = Math.max(1, activeSections.length - 1);
      const targetIndex = Math.max(0, Math.min(totalSteps, Math.round(rawTargetIndex)));

      if (isMobileStickerMode) {
        const applyMobileJump = (behavior: ScrollBehavior) => {
          const slideHeight = Math.max(1, container.clientHeight);
          const targetTop = targetIndex * slideHeight;
          currentSectionIdxRef.current = targetIndex;
          programmaticScrollUntilRef.current =
            performance.now() + (behavior === 'smooth' ? 280 : 100);
          if (behavior === 'smooth') {
            container.scrollTo({ top: targetTop, behavior: 'smooth' });
          } else {
            container.scrollTop = targetTop;
          }
          if (targetIndex !== lastEmittedActiveIdxRef.current) {
            lastEmittedActiveIdxRef.current = targetIndex;
            onActiveSectionChangeRef.current(targetIndex);
          }
        };

        if (immediate) {
          applyMobileJump('auto');
          return window.requestAnimationFrame(() => {
            applyMobileJump('auto');
          });
        }
        applyMobileJump('smooth');
        return 0;
      }

      const fadeSpan = 0.78;

      const applyImmediateScroll = () => {
        if (scrollTweenRef.current) {
          scrollTweenRef.current.kill();
          scrollTweenRef.current = null;
        }
        container.style.scrollSnapType = '';
        const maxScroll = Math.max(
          0,
          container.scrollHeight - container.clientHeight,
        );
        const targetTop = (targetIndex / totalSteps) * maxScroll;
        currentSectionIdxRef.current = targetIndex;
        programmaticScrollUntilRef.current = performance.now() + 100;
        container.scrollTop = targetTop;

        for (const spec of activeSections) {
          const delta = spec.index - targetIndex;
          const absDelta = Math.abs(delta);
          const rawPresence = Math.max(0, Math.min(1, 1 - absDelta / fadeSpan));
          const smoothPresence =
            rawPresence * rawPresence * (3 - 2 * rawPresence);
          const signedOffset = Math.max(-1.25, Math.min(1.25, -delta));
          const stageRuntime = vignetteStagesRef.current.get(spec.id);
          if (stageRuntime) {
            stageRuntime.entranceBlend = smoothPresence;
            stageRuntime.scrollOffset = signedOffset;
          }
        }
        lastStateProgressRef.current = targetIndex;
        setScrollProgress(targetIndex);
        if (targetIndex !== lastEmittedActiveIdxRef.current) {
          lastEmittedActiveIdxRef.current = targetIndex;
          onActiveSectionChangeRef.current(targetIndex);
        }
      };

      if (immediate) {
        applyImmediateScroll();
        return window.requestAnimationFrame(() => {
          applyImmediateScroll();
        });
      }

      if (scrollTweenRef.current) {
        scrollTweenRef.current.kill();
        scrollTweenRef.current = null;
      }

      const maxScroll = Math.max(
        0,
        container.scrollHeight - container.clientHeight,
      );
      const targetTop = (targetIndex / totalSteps) * maxScroll;
      currentSectionIdxRef.current = targetIndex;
      const tweenDuration = 0.52;
      programmaticScrollUntilRef.current = performance.now() + 650;

      // Temporarily suspend CSS mandatory scroll-snap during GSAP animation so Chromium never fights programmatic scrollTo
      container.style.scrollSnapType = 'none';
      scrollTweenRef.current = gsap.to(container, {
        scrollTop: targetTop,
        duration: tweenDuration,
        ease: 'power3.out',
        overwrite: 'auto',
        onUpdate: () => {
          updateScrollChoreography();
        },
        onComplete: () => {
          scrollTweenRef.current = null;
          container.scrollTop = targetTop;
          container.style.scrollSnapType = '';
          programmaticScrollUntilRef.current = 0;
          updateScrollChoreography();
        },
      });
      return 0;
    },
    [activeSections, isMobileStickerMode, updateScrollChoreography, vignetteStagesRef],
  );

  // Respond to external navigation requests ONCE per nonce (e.g. ProgressRail click, Top Bar Home, or 3D -> 2D sync)
  useEffect(() => {
    if (!isActive || !scrollToSectionRequest) return;
    if (lastHandledScrollRequestNonceRef.current === scrollToSectionRequest.nonce) {
      return;
    }
    lastHandledScrollRequestNonceRef.current = scrollToSectionRequest.nonce;
    const rafId = scrollToSectionIndex(
      scrollToSectionRequest.index,
      Boolean(scrollToSectionRequest.immediate),
    );
    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isActive, scrollToSectionRequest, scrollToSectionIndex]);

  useEffect(() => {
    wheelGateRef.current = createWheelSnapGateState();
    if (!isActive) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    updateScrollChoreography();
    const rafId = window.requestAnimationFrame(() => {
      updateScrollChoreography();
    });
    const handleScroll = () => {
      if (scrollRafIdRef.current !== null) return;
      scrollRafIdRef.current = window.requestAnimationFrame(() => {
        scrollRafIdRef.current = null;
        updateScrollChoreography();
      });
    };

    const handleWheelSnap = (e: WheelEvent) => {
      // Ignore trackpad pinch-to-zoom synthetic wheel events
      if (e.ctrlKey) return;

      const rawTarget = e.target;
      const targetEl =
        rawTarget instanceof Element
          ? rawTarget
          : rawTarget instanceof Node
            ? rawTarget.parentElement
            : null;
      if (targetEl?.closest('[role="dialog"]')) return;

      const viewportHeight =
        typeof window !== 'undefined' ? window.innerHeight : 900;
      const normalizedDelta = normalizeWheelDelta(
        e.deltaY,
        e.deltaX,
        e.deltaMode,
        viewportHeight,
      );

      // Allow horizontal wheel gestures inside horizontal strips (e.g. mobile Selected Works strip)
      const horizontalStrip = targetEl?.closest(
        '[data-horizontal-scroll="true"]',
      ) as HTMLElement | null;
      if (
        horizontalStrip &&
        Math.abs(e.deltaX) >= Math.abs(e.deltaY) &&
        horizontalStrip.scrollWidth > horizontalStrip.clientWidth
      ) {
        return;
      }
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaY) < 4) {
        return;
      }

      // Allow nested scrollable panels inside slides (e.g. "All Works" grid or mobile reading card)
      // to scroll internally until they reach their top or bottom edge.
      const nestedScrollable = targetEl?.closest(
        '[data-touch-scroll="true"]',
      ) as HTMLElement | null;
      if (nestedScrollable && nestedScrollable !== container) {
        const overflowY =
          typeof window !== 'undefined'
            ? window.getComputedStyle(nestedScrollable).overflowY
            : undefined;
        if (
          shouldYieldWheelToScrollPanel(
            nestedScrollable,
            normalizedDelta,
            overflowY,
          )
        ) {
          return;
        }
      }

      if (e.cancelable) {
        e.preventDefault();
      }

      if (Math.abs(normalizedDelta) < 0.5) return;

      const now = performance.now();
      const wheelDeltaY = (e as WheelEvent & { wheelDeltaY?: number })
        .wheelDeltaY;
      const direction = processWheelSnapGesture(
        wheelGateRef.current,
        {
          deltaY: e.deltaY,
          deltaX: e.deltaX,
          deltaMode: e.deltaMode,
          wheelDeltaY,
          viewportHeight,
        },
        now,
      );
      if (direction === 0) return;

      const nextIdx = Math.max(
        0,
        Math.min(
          activeSections.length - 1,
          currentSectionIdxRef.current + direction,
        ),
      );
      if (nextIdx !== currentSectionIdxRef.current) {
        scrollToSectionIndex(nextIdx);
      } else {
        wheelGateRef.current.lastStepAt = now - WHEEL_REVERSE_COOLDOWN_MS;
      }
    };

    const handleKeyDownSnap = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        const nextIdx = Math.min(
          activeSections.length - 1,
          currentSectionIdxRef.current + 1,
        );
        scrollToSectionIndex(nextIdx);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        const prevIdx = Math.max(0, currentSectionIdxRef.current - 1);
        scrollToSectionIndex(prevIdx);
      } else if (e.key === 'Home') {
        e.preventDefault();
        scrollToSectionIndex(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        scrollToSectionIndex(activeSections.length - 1);
      }
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    if (!isMobileStickerMode) {
      window.addEventListener('wheel', handleWheelSnap, {
        passive: false,
        capture: true,
      });
    }
    window.addEventListener('keydown', handleKeyDownSnap);
    window.addEventListener('resize', handleScroll);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (scrollTweenRef.current) {
        scrollTweenRef.current.kill();
        scrollTweenRef.current = null;
      }
      container.style.scrollSnapType = '';
      container.removeEventListener('scroll', handleScroll);
      if (!isMobileStickerMode) {
        window.removeEventListener('wheel', handleWheelSnap, true);
      }
      window.removeEventListener('keydown', handleKeyDownSnap);
      window.removeEventListener('resize', handleScroll);
    };
  }, [activeSections, isActive, isMobileStickerMode, scrollToSectionIndex, updateScrollChoreography]);

  // Pointer drag-to-orbit & sub-prop raycast handlers for any 3D vignette stage
  const handleStagePointerDown = (
    stageId: VignetteStageId,
    e: React.PointerEvent<HTMLDivElement>,
  ) => {
    const isTouch = e.pointerType === 'touch';
    if (!isTouch) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    dragStateRef.current = {
      stageId,
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      hasCaptured: !isTouch,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false,
    };
    const st = vignetteStagesRef.current.get(stageId);
    if (st) {
      st.isDragging = !isTouch;
    }
  };

  const handleStagePointerMove = (
    stageId: VignetteStageId,
    e: React.PointerEvent<HTMLDivElement>,
  ) => {
    const st = vignetteStagesRef.current.get(stageId);
    if (st && e.pointerType !== 'touch') {
      st.isHovered = true;
    }

    const drag = dragStateRef.current;
    if (drag.stageId === stageId && st) {
      const totalDx = e.clientX - drag.startX;
      const totalDy = e.clientY - drag.startY;

      // On touchscreens, yield immediately to native vertical page scroll when vertical swipe dominates
      if (drag.pointerType === 'touch' && !drag.hasCaptured) {
        if (Math.abs(totalDy) > 7 && Math.abs(totalDy) > Math.abs(totalDx)) {
          dragStateRef.current.stageId = null;
          st.isDragging = false;
          return;
        }
        if (Math.abs(totalDx) > 8 && Math.abs(totalDx) >= Math.abs(totalDy)) {
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.hasCaptured = true;
          } catch {
            // Pointer capture may fail if gesture was already claimed by scroll container
          }
          drag.moved = true;
          st.isDragging = true;
        } else {
          return;
        }
      }

      if (st.isDragging) {
        const dx = e.clientX - drag.lastX;
        const dy = e.clientY - drag.lastY;
        drag.lastX = e.clientX;
        drag.lastY = e.clientY;

        if (Math.hypot(totalDx, totalDy) > 5) {
          drag.moved = true;
        }

        const maxYaw = stageId === 'overview' ? 0.65 : 0.85;
        const maxPitch = stageId === 'overview' ? 0.28 : 0.38;
        st.targetYaw = Math.max(
          -maxYaw,
          Math.min(maxYaw, st.targetYaw + dx * 0.0075),
        );
        st.targetPitch = Math.max(
          -maxPitch,
          Math.min(maxPitch, st.targetPitch + dy * 0.0055),
        );
        return;
      }
    }

    if (onVignettePointerMove && e.pointerType !== 'touch') {
      const rect = e.currentTarget.getBoundingClientRect();
      onVignettePointerMove(stageId, e.clientX, e.clientY, rect);
    }
  };

  const handleStagePointerUp = (
    stageId: VignetteStageId,
    e: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const st = vignetteStagesRef.current.get(stageId);
    if (st) {
      st.isDragging = false;
    }

    const drag = dragStateRef.current;
    const wasMoved = drag.stageId === stageId && drag.moved;
    const wasClick = drag.stageId === stageId && !drag.moved;
    dragStateRef.current.stageId = null;
    dragStateRef.current.hasCaptured = false;

    if (wasMoved) {
      trackStudioInteraction(
        { action: 'diorama_drag', targetId: stageId },
        getLatestAnalyticsContext(),
      );
    }

    if (wasClick && onVignetteClick) {
      const rect = e.currentTarget.getBoundingClientRect();
      onVignetteClick(stageId, e.clientX, e.clientY, rect);
    }
  };

  const handleStageDoubleClick = (stageId: VignetteStageId) => {
    const st = vignetteStagesRef.current.get(stageId);
    if (st) {
      st.targetYaw = 0;
      st.targetPitch = 0;
    }
  };

  const handleStagePointerLeave = (stageId: VignetteStageId) => {
    const st = vignetteStagesRef.current.get(stageId);
    if (st) {
      st.isHovered = false;
      st.isDragging = false;
    }
    onVignettePointerLeave?.(stageId);
  };

  const curatedProjects =
    workspacePersona === 'visuals' ? visualsFeaturedProjects : featuredProjects;

  const displayedProjects =
    filterMode === 'featured' ? curatedProjects : allOsProjects;

  const activeSectionIdx = Math.round(scrollProgress);

  // Compute slide metrics helper for any section index
  const getSlideChoreography = (index: number) => {
    const delta = index - scrollProgress;
    const absDelta = Math.abs(delta);
    const fadeSpan = isMobileStickerMode ? 0.56 : 0.78;
    const rawPresence = Math.max(0, Math.min(1, 1 - absDelta / fadeSpan));
    const presence = rawPresence * rawPresence * (3 - 2 * rawPresence);
    const isPrimary = index === activeSectionIdx;
    const isVisible = presence > 0.004;
    return { delta, absDelta, presence, isPrimary, isVisible };
  };

  const heroChoreo = getSlideChoreography(0);
  const monitorChoreo = getSlideChoreography(1);
  const contactSectionIndex =
    activeSections.find((s) => s.id === 'contact')?.index ??
    activeSections.length - 1;
  const contactChoreo = getSlideChoreography(contactSectionIndex);

  return (
    <div
      ref={scrollContainerRef}
      data-testid="editorial-2d-scroll-container"
      data-touch-scroll={isActive ? 'true' : undefined}
      aria-hidden={!isActive}
      className={`fixed inset-0 z-10 w-screen h-dvh overflow-y-auto overflow-x-hidden editorial-scroll snap-y snap-mandatory transition-opacity duration-200 md:duration-400 ${
        isActive
          ? 'block visible opacity-100 pointer-events-auto'
          : 'hidden opacity-0 pointer-events-none'
      } ${!isActive ? 'invisible' : ''}`}
    >
      {/* ============================================================================
          MOBILE (< 768px): Native compositor-driven normal-flow snap stack.
          DESKTOP (>= 768px): Sticky single stage synced with live WebGL vignettes.
          ============================================================================ */}
      <div
        className={
          isMobileStickerMode
            ? 'w-full flex flex-col select-none'
            : 'sticky top-0 left-0 w-full h-dvh overflow-hidden select-none'
        }
      >
        {/* ==========================================================================
            SLIDE 0: HERO OVERVIEW (Architectural Split-Screen Editorial Monograph
            + Framed Live 3D Studio Diorama + Full-Width Selected Works Strip)
            ========================================================================== */}
        <section
          data-section-id="overview"
          aria-label="Workspace Hero Overview"
          aria-hidden={
            isMobileStickerMode ? !isActive : !isActive || !heroChoreo.isVisible
          }
          style={
            isMobileStickerMode
              ? undefined
              : {
                  opacity: heroChoreo.presence,
                  visibility:
                    isActive && heroChoreo.isVisible ? 'visible' : 'hidden',
                }
          }
          className={`w-full flex flex-col justify-between pt-[54px] sm:pt-[70px] lg:pt-[74px] pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:pb-4 lg:pb-6 pl-7 pr-3 sm:px-8 md:pl-20 lg:pl-24 md:pr-10 lg:pr-12 ${
            isMobileStickerMode
              ? 'relative h-dvh shrink-0 overflow-hidden snap-start snap-always z-10 pointer-events-auto'
              : `absolute inset-0 h-full ${
                  isActive && heroChoreo.isPrimary
                    ? 'z-20 pointer-events-auto'
                    : 'z-10 pointer-events-none'
                }`
          }`}
        >
          <div className="w-full max-w-[1380px] mx-auto flex-1 min-h-0 flex flex-col justify-start sm:justify-between gap-2 sm:gap-4 lg:gap-5">
            {/* MAIN 12-COLUMN SPLIT-SCREEN STAGE */}
            <div className="shrink-0 sm:flex-1 sm:min-h-0 flex flex-col-reverse sm:justify-between lg:grid lg:grid-cols-12 gap-1.5 sm:gap-5 lg:gap-8 items-stretch">
              {/* LEFT COLUMN: Editorial Typographic Stage + Interactive Discipline Index */}
              <div
                style={
                  isMobileStickerMode
                    ? undefined
                    : {
                        transform: `translate3d(${(heroChoreo.delta * -22).toFixed(1)}px, ${(
                          heroChoreo.delta * 42
                        ).toFixed(1)}px, 0)`,
                      }
                }
                className="lg:col-span-5 flex flex-col justify-between min-w-0 py-0 lg:py-2"
              >
                <div className="flex flex-col justify-center lg:my-auto">
                  {/* Clean Unboxed Metadata Kicker (Zero Pills) */}
                  <div
                    className={`flex flex-wrap items-center gap-x-1.5 sm:gap-x-2 gap-y-0.5 text-[11px] sm:text-[13px] font-medium tracking-[0.01em] mb-1 sm:mb-3.5 ${
                      isNightMode ? 'text-[#9FB6CA]' : 'text-[#5C554B]'
                    }`}
                  >
                    <span
                      className={`font-semibold ${
                        isNightMode ? 'text-[#E6EEF6]' : 'text-[#142024]'
                      }`}
                    >
                      Dinesh A
                    </span>
                    <span aria-hidden="true" className="opacity-45">
                      ·
                    </span>
                    <span>MDes NID Bengaluru</span>
                    <span
                      aria-hidden="true"
                      className="hidden sm:inline opacity-45"
                    >
                      ·
                    </span>
                    <span className="hidden sm:inline">BFA Painting</span>
                  </div>

                  {/* Balanced Display Headline */}
                  <h1
                    style={{ textWrap: 'balance' }}
                    className={`font-sans text-[23px] sm:text-[42px] lg:text-[clamp(2.5rem,3.85vw,3.75rem)] font-extrabold leading-[1.04] tracking-[-0.035em] ${
                      isNightMode ? 'text-[#F8FAFC]' : 'text-[#142024]'
                    }`}
                  >
                    Game systems and level greyboxes.
                    <br />
                    <span
                      className={
                        isNightMode ? 'text-[#42C2C9]' : 'text-[#0C636A]'
                      }
                    >
                      10 studio stations in 2D or 3D.
                    </span>
                  </h1>

                  {/* Concise First-Person Editorial Lead */}
                  <p
                    className={`font-sans text-[12px] sm:text-[15px] leading-[1.42] sm:leading-[1.6] mt-1.5 sm:mt-4 max-w-[44ch] line-clamp-2 sm:line-clamp-none ${
                      isNightMode ? 'text-[#B2C4D6]' : 'text-[#443F38]'
                    }`}
                  >
                    Inspect Pro Football AI, Death Race balancing, De Dust 2
                    sightlines, and the Double Stats UI inside the studio or
                    archive.
                  </p>

                  {/* Primary + Secondary Action Row (Thumb-Friendly 44px Targets on Mobile) */}
                  <div className="mt-2.5 sm:mt-6 flex flex-wrap items-center gap-2 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => scrollToSectionIndex(1)}
                      className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl sm:rounded-lg font-sans text-[13px] font-semibold px-3.5 sm:px-5 min-h-[44px] h-11 border transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.98] focus:outline-none focus-visible:ring-2 ${
                        isNightMode
                          ? 'bg-[#0F7E7B] hover:bg-[#139692] text-[#F8FAFC] border-[#42C2C9]/45 shadow-[0_8px_24px_rgba(15,126,123,0.34)] focus-visible:ring-[#42C2C9]'
                          : 'bg-[#095C63] hover:bg-[#0D6E76] text-[#FAF8F5] border-[#07474D]/25 shadow-[0_6px_18px_rgba(9,92,99,0.22)] focus-visible:ring-[#095C63]'
                      }`}
                    >
                      <span>Explore Works</span>
                      <ArrowUpRight
                        className="w-4 h-4 transition-transform duration-150"
                        strokeWidth={1.85}
                      />
                    </button>

                    <button
                      type="button"
                      data-testid="editorial-hero-visuals-btn"
                      onClick={() =>
                        onOpenRoute
                          ? onOpenRoute({ page: 'visual-design', tab: 'behance' })
                          : onOpenSubpage({
                              url: PORTFOLIO_VISUAL_DESIGN_URL,
                              title: 'Visuals & Behance Archive',
                            })
                      }
                      className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl sm:rounded-lg font-sans text-[13px] font-semibold px-3 sm:px-4 min-h-[44px] h-11 border transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.98] focus:outline-none focus-visible:ring-2 ${
                        isNightMode
                          ? 'bg-white/[0.05] hover:bg-white/[0.11] border-white/15 hover:border-[#42C2C9]/55 text-[#E6EEF6] focus-visible:ring-[#42C2C9]'
                          : 'bg-[#FAF8F4]/90 hover:bg-white border-[#142024]/18 hover:border-[#0C636A]/55 text-[#142024] focus-visible:ring-[#095C63]'
                      }`}
                    >
                      <span>Visuals</span>
                      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.8} />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onOpenRoute
                          ? onOpenRoute({ page: 'work' })
                          : onOpenSubpage({
                              url: resumeProfile.links.gameDesignWork,
                              title: 'Deen Designs | Game Design & Visual Portfolio',
                            })
                      }
                      className={`hidden sm:inline-flex items-center justify-center gap-1.5 rounded-lg font-sans text-[13px] font-semibold px-4 min-h-[44px] h-11 border transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.98] focus:outline-none focus-visible:ring-2 ${
                        isNightMode
                          ? 'bg-white/[0.05] hover:bg-white/[0.11] border-white/15 hover:border-[#42C2C9]/55 text-[#E6EEF6] focus-visible:ring-[#42C2C9]'
                          : 'bg-[#FAF8F4]/90 hover:bg-white border-[#142024]/18 hover:border-[#0C636A]/55 text-[#142024] focus-visible:ring-[#095C63]'
                      }`}
                    >
                      <span>deendesigns.in</span>
                      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.8} />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onOpenRoute
                          ? onOpenRoute({ page: 'resume' })
                          : onOpenResume()
                      }
                      className={`hidden sm:inline-flex items-center justify-center rounded-lg font-sans text-[13px] font-semibold px-3 min-h-[44px] h-11 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 ${
                        isNightMode
                          ? 'text-[#B8CBDC] hover:text-[#5EEAD4] focus-visible:ring-[#42C2C9]'
                          : 'text-[#4A443B] hover:text-[#0C636A] focus-visible:ring-[#095C63]'
                      }`}
                    >
                      <span>Resume</span>
                    </button>
                  </div>

                  {/* Subtle Mobile-Only Hint for Full Interactive 3D PC Experience */}
                  <p
                    data-testid="mobile-pc-experience-hint"
                    className={`md:hidden mt-1.5 inline-flex items-center gap-1.5 font-mono text-[10px] leading-tight tracking-[0.015em] ${
                      isNightMode ? 'text-[#89A0B6]' : 'text-[#6A6257]'
                    }`}
                  >
                    <Monitor
                      className="w-3 h-3 shrink-0 opacity-75"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>Designed best on PC for the interactive 3D studio</span>
                  </p>
                </div>

                {/* Interactive Discipline Jump Index (Desktop) */}
                <div
                  className={`hidden lg:grid grid-cols-2 gap-x-6 mt-5 pt-3 border-t ${
                    isNightMode ? 'border-white/[0.10]' : 'border-[#142024]/[0.11]'
                  }`}
                >
                  {[
                    { num: '01', label: 'Game Systems', target: 1 },
                    { num: '02', label: 'Fine Arts', target: 2 },
                    { num: '03', label: 'Concept Art', target: 3 },
                    { num: '04', label: 'Photography', target: 7 },
                  ].map((chapter) => (
                    <button
                      key={chapter.num}
                      type="button"
                      onClick={() => scrollToSectionIndex(chapter.target)}
                      className={`group flex items-center justify-between py-2 border-b text-left transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 ${
                        isNightMode
                          ? 'border-white/[0.07] hover:border-[#42C2C9]/45 text-[#C6D6E6] hover:text-[#F8FAFC] focus-visible:ring-[#42C2C9]'
                          : 'border-[#142024]/[0.07] hover:border-[#0C636A]/45 text-[#3B362F] hover:text-[#142024] focus-visible:ring-[#095C63]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 min-w-0">
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            isNightMode ? 'text-[#42C2C9]' : 'text-[#0C636A]'
                          }`}
                        >
                          {chapter.num}
                        </span>
                        <span className="font-sans text-[13px] font-semibold truncate">
                          {chapter.label}
                        </span>
                      </span>
                      <ArrowUpRight
                        className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                          isNightMode
                            ? 'text-[#7F98AF] group-hover:text-[#42C2C9]'
                            : 'text-[#877D70] group-hover:text-[#0C636A]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* RIGHT COLUMN (TOP ON MOBILE): Open Floating 3D Miniature Studio Diorama */}
              <div
                style={
                  isMobileStickerMode
                    ? undefined
                    : {
                        transform: `translate3d(${(heroChoreo.delta * 20).toFixed(1)}px, ${(
                          heroChoreo.delta * 34
                        ).toFixed(1)}px, 0) scale(${(
                          0.88 +
                          0.12 * heroChoreo.presence
                        ).toFixed(3)})`,
                      }
                }
                className="lg:col-span-7 relative flex flex-col shrink-0 h-[clamp(118px,20dvh,178px)] sm:h-auto sm:flex-1 sm:max-h-[42dvh] lg:flex-none lg:max-h-none lg:min-h-0"
              >
                {/* Soft Sculpted Contact Shadow Beneath the Floating 3D Miniature (Desktop WebGL) */}
                <div
                  aria-hidden="true"
                  className="hidden md:block pointer-events-none absolute inset-x-[12%] bottom-[3%] lg:bottom-[6%] h-[22%] rounded-full blur-2xl transition-opacity duration-500"
                  style={{
                    background: isNightMode
                      ? 'radial-gradient(ellipse at center, rgba(2, 8, 18, 0.72) 0%, rgba(16, 86, 98, 0.16) 52%, rgba(2, 8, 18, 0) 78%)'
                      : 'radial-gradient(ellipse at center, rgba(44, 34, 22, 0.20) 0%, rgba(44, 34, 22, 0.08) 48%, rgba(44, 34, 22, 0) 76%)',
                  }}
                />

                {isMobileStickerMode ? (
                  <div
                    data-testid="vignette-stage-overview"
                    className="relative w-full h-full flex items-center justify-center p-1"
                  >
                    <MobileStickerStage
                      stageId="overview"
                      alt="Dinesh A's Isometric 3D Studio Workspace"
                      isNightMode={isNightMode}
                      scrollDelta={heroChoreo.delta}
                      presence={heroChoreo.presence}
                      onTap={() => scrollToSectionIndex(1)}
                    />
                  </div>
                ) : (
                  /* Frameless Transparent WebGL Scissor Space for the Floating 3D Miniature (Desktop >= 768px) */
                  <div
                    ref={bindStageRef('overview')}
                    data-testid="vignette-stage-overview"
                    onPointerDown={(e) => handleStagePointerDown('overview', e)}
                    onPointerMove={(e) => handleStagePointerMove('overview', e)}
                    onPointerUp={(e) => handleStagePointerUp('overview', e)}
                    onDoubleClick={() => handleStageDoubleClick('overview')}
                    onPointerLeave={() => handleStagePointerLeave('overview')}
                    className="relative w-full h-full bg-transparent cursor-grab active:cursor-grabbing select-none touch-pan-y"
                  />
                )}
              </div>
            </div>

            {/* FULL-WIDTH BOTTOM SHOWCASE STRIP: Adaptive 2x2 Visual Grid on Mobile, 4-Col Bar on Tablet/Desktop */}
            <div
              data-testid="hero-selected-works-strip"
              style={
                isMobileStickerMode
                  ? undefined
                  : {
                      transform: `translate3d(0, ${(heroChoreo.delta * 52).toFixed(1)}px, 0)`,
                    }
              }
              className={`flex-1 min-h-0 sm:flex-none sm:shrink-0 pt-2 sm:pt-3.5 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 ${
                isNightMode ? 'border-white/[0.10]' : 'border-[#142024]/[0.11]'
              }`}
            >
              {/* Mobile-Only Header Above 2x2 Visual Showcase Grid */}
              <div className="flex sm:hidden items-center justify-between gap-2 shrink-0">
                <span
                  className={`font-mono text-[10px] font-semibold uppercase tracking-[0.06em] ${
                    isNightMode ? 'text-[#8FA8BF]' : 'text-[#6A6257]'
                  }`}
                >
                  {workspacePersona === 'visuals'
                    ? 'Featured Visuals'
                    : 'Featured Works'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setFilterMode(
                      workspacePersona === 'visuals' ? 'visuals' : 'all',
                    );
                    scrollToSectionIndex(1);
                  }}
                  className={`inline-flex items-center gap-1 min-h-[44px] -my-2.5 px-2 -mr-2 rounded-md font-sans text-[11px] font-semibold cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 ${
                    isNightMode
                      ? 'text-[#42C2C9] focus-visible:ring-[#42C2C9]'
                      : 'text-[#0C636A] focus-visible:ring-[#095C63]'
                  }`}
                >
                  <span>
                    {workspacePersona === 'visuals'
                      ? 'All Visuals'
                      : 'All Projects'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 items-center sm:items-stretch content-center sm:content-normal">
                {curatedProjects.map((proj, idx) => (
                  <button
                    key={proj.id}
                    type="button"
                    data-testid={`hero-project-card-${proj.id}`}
                    onClick={() =>
                      onOpenSubpage({
                        url: proj.url,
                        title: proj.title,
                        project: proj,
                      })
                    }
                    className={`group w-full h-auto min-h-[44px] flex flex-col sm:flex-row sm:items-center sm:gap-2.5 sm:p-2 rounded-xl border text-left overflow-hidden transition-all duration-150 cursor-pointer min-w-0 active:scale-[0.98] focus:outline-none focus-visible:ring-2 ${
                      isNightMode
                        ? 'bg-[#0B1422]/92 hover:bg-[#101D30] border-white/[0.11] hover:border-[#42C2C9]/45 focus-visible:ring-[#42C2C9]'
                        : 'bg-[#FAF8F4]/95 hover:bg-white border-[#142024]/[0.10] hover:border-[#0C636A]/45 sm:shadow-[0_2px_10px_rgba(20,32,36,0.04)] focus-visible:ring-[#095C63]'
                    }`}
                  >
                    <div className="relative w-full h-[clamp(68px,13.2dvh,122px)] sm:w-[54px] sm:h-[42px] sm:rounded-lg overflow-hidden bg-[#06090C] shrink-0 flex items-center justify-center">
                      <img
                        src={proj.thumbnail}
                        alt={proj.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain object-center transition-transform duration-200 group-hover:scale-105"
                      />
                    </div>
                    <div
                      className={`w-full sm:w-auto sm:flex-1 min-w-0 shrink-0 px-2 py-1.5 sm:p-0 border-t sm:border-t-0 flex items-center justify-between gap-1.5 sm:block ${
                        isNightMode
                          ? 'border-white/[0.08]'
                          : 'border-[#142024]/[0.07]'
                      }`}
                    >
                      <div
                        className={`font-sans text-[11px] sm:text-[12px] font-bold leading-tight truncate transition-colors duration-150 ${
                          isNightMode
                            ? 'text-[#EDF4FA] group-hover:text-[#5EEAD4]'
                            : 'text-[#142024] group-hover:text-[#0C636A]'
                        }`}
                      >
                        {proj.title}
                      </div>
                      <div
                        className={`sm:mt-0.5 flex items-center gap-1 font-mono text-[9.5px] sm:text-[10px] tabular-nums shrink-0 sm:truncate ${
                          isNightMode ? 'text-[#89A0B6]' : 'text-[#6A6257]'
                        }`}
                      >
                        <span className="hidden sm:inline">0{idx + 1}</span>
                        <span
                          aria-hidden="true"
                          className="hidden sm:inline opacity-45"
                        >
                          ·
                        </span>
                        <span>{proj.year}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Clickable Architectural Scroll Cue (Desktop) */}
              <button
                type="button"
                onClick={() => scrollToSectionIndex(1)}
                className={`hidden xl:inline-flex items-center gap-3 shrink-0 pl-5 border-l transition-colors duration-150 cursor-pointer group focus:outline-none focus-visible:ring-2 rounded ${
                  isNightMode
                    ? 'border-white/[0.10] text-[#9EB5CA] hover:text-[#42C2C9] focus-visible:ring-[#42C2C9]'
                    : 'border-[#142024]/[0.11] text-[#5B544A] hover:text-[#0C636A] focus-visible:ring-[#095C63]'
                }`}
              >
                <span className="font-sans text-[12px] font-semibold whitespace-nowrap">
                  Enter Portfolio
                </span>
                <ScrollBeamGlyph
                  accentClass={isNightMode ? 'bg-[#42C2C9]' : 'bg-[#0C636A]'}
                  chevronClass={isNightMode ? 'text-[#42C2C9]' : 'text-[#0C636A]'}
                  trackClass={
                    isNightMode ? 'bg-white/15' : 'bg-[#142024]/15'
                  }
                  heightClass="h-6"
                />
              </button>
            </div>
          </div>
        </section>

        {/* ==========================================================================
            SLIDE 1: FEATURED GAMES SHOWCASE (Widescreen Monitor Bezel Animating In/Out)
            ========================================================================== */}
        <section
          data-section-id="monitor"
          aria-label="Featured Games Showcase"
          aria-hidden={
            isMobileStickerMode ? !isActive : !isActive || !monitorChoreo.isVisible
          }
          style={
            isMobileStickerMode
              ? undefined
              : {
                  opacity: monitorChoreo.presence,
                  visibility:
                    isActive && monitorChoreo.isVisible ? 'visible' : 'hidden',
                  background: isNightMode
                    ? 'linear-gradient(180deg, rgba(7,22,32,0.97) 0%, rgba(5,13,22,0.99) 50%, rgba(7,20,30,0.97) 100%)'
                    : 'linear-gradient(180deg, rgba(13,92,99,0.96) 0%, rgba(9,72,78,0.98) 50%, rgba(11,82,89,0.96) 100%)',
                }
          }
          className={`w-full flex items-center justify-center pt-[60px] sm:pt-[76px] pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:pb-6 pl-7 pr-2.5 sm:px-8 md:pl-20 lg:pl-24 md:pr-12 ${
            isMobileStickerMode
              ? `relative h-dvh shrink-0 overflow-hidden snap-start snap-always z-10 pointer-events-auto ${
                  isNightMode ? 'bg-[#06111B]' : 'bg-[#094A50]'
                }`
              : `absolute inset-0 h-full ${
                  isActive && monitorChoreo.isPrimary
                    ? 'z-20 pointer-events-auto'
                    : 'z-10 pointer-events-none'
                }`
          }`}
        >
          <div
            style={
              isMobileStickerMode
                ? undefined
                : {
                    transform: `translate3d(0, ${(monitorChoreo.delta * 72).toFixed(1)}px, 0) scale(${(
                      0.86 +
                      0.14 * monitorChoreo.presence
                    ).toFixed(3)})`,
                  }
            }
            className="w-full max-w-[1320px] h-full max-h-[calc(100dvh-74px)] sm:h-[82dvh] sm:max-h-[820px] mx-auto flex flex-col"
          >
            {/* Stylized Widescreen Studio Monitor Outer Bezel */}
            <div className="relative flex-1 min-h-0 flex flex-col rounded-[18px] sm:rounded-[30px] bg-[#161D22] p-1.5 sm:p-3.5 lg:p-4 border-2 sm:border-[6px] border-[#222C33] shadow-sm sm:shadow-[0_28px_80px_rgba(0,0,0,0.52),inset_0_1px_0_rgba(255,255,255,0.12)]">
              {/* Inner Monitor Screen Panel */}
              <div className="relative flex-1 min-h-0 rounded-[13px] sm:rounded-[20px] bg-[#0B1013] text-[#F4EFE8] overflow-hidden border border-white/[0.08] flex flex-col justify-between">
                {/* Monitor Header Bar */}
                <div className="relative z-10 w-full px-2.5 sm:px-6 py-2 sm:py-3.5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-1.5 sm:gap-2 border-b border-white/[0.08] bg-[#11181C]/95 shrink-0">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-sans text-[11px] sm:text-sm font-extrabold uppercase tracking-[0.06em] text-[#F4EFE8] truncate">
                      {workspacePersona === 'visuals'
                        ? 'VISUAL DESIGN & BEHANCE PORTFOLIO'
                        : 'GAME DESIGN & VISUAL PORTFOLIO'}
                    </h2>
                  </div>

                  <div
                    data-horizontal-scroll="true"
                    className="flex items-center gap-1.5 sm:gap-2.5 overflow-x-auto no-scrollbar sm:overflow-visible"
                  >
                    <div
                      role="group"
                      aria-label="Filter projects"
                      className="inline-flex items-center p-0.5 rounded-lg bg-[#090D10] border border-white/[0.1]"
                    >
                      <button
                        type="button"
                        aria-pressed={filterMode === 'featured'}
                        onClick={() => {
                          setFilterMode('featured');
                          trackStudioInteraction(
                            { action: 'monitor_filter', targetId: 'featured' },
                            getLatestAnalyticsContext(),
                          );
                        }}
                        className={`min-h-[44px] sm:min-h-0 px-3 py-1.5 sm:py-1 rounded-md font-mono text-[10px] sm:text-[11px] uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#40E8F5] ${
                          filterMode === 'featured'
                            ? 'bg-[#0C636A] text-white font-semibold'
                            : 'text-[#B2C5CB] hover:text-white'
                        }`}
                      >
                        Featured (4)
                      </button>
                      <button
                        type="button"
                        aria-pressed={filterMode === 'all'}
                        onClick={() => {
                          setFilterMode('all');
                          trackStudioInteraction(
                            { action: 'monitor_filter', targetId: 'all' },
                            getLatestAnalyticsContext(),
                          );
                        }}
                        className={`min-h-[44px] sm:min-h-0 px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-md font-mono text-[10px] sm:text-[11px] uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#40E8F5] ${
                          filterMode === 'all'
                            ? 'bg-[#0C636A] text-white font-semibold'
                            : 'text-[#B2C5CB] hover:text-white'
                        }`}
                      >
                        All ({allOsProjects.length})
                      </button>
                      <button
                        type="button"
                        data-testid="monitor-filter-visuals"
                        aria-pressed={filterMode === 'visuals'}
                        onClick={() => {
                          setFilterMode('visuals');
                          trackStudioInteraction(
                            { action: 'monitor_filter', targetId: 'visuals' },
                            getLatestAnalyticsContext(),
                          );
                        }}
                        className={`min-h-[44px] sm:min-h-0 px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-md font-mono text-[10px] sm:text-[11px] uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#40E8F5] ${
                          filterMode === 'visuals'
                            ? 'bg-[#0C636A] text-white font-semibold'
                            : 'text-[#B2C5CB] hover:text-white'
                        }`}
                      >
                        Visuals ({BEHANCE_SHOWCASE_PROJECTS.length})
                      </button>
                    </div>

                    <button
                      type="button"
                      data-testid="monitor-open-visuals-btn"
                      onClick={() =>
                        onOpenRoute
                          ? onOpenRoute({ page: 'visual-design', tab: 'behance' })
                          : onOpenSubpage({
                              url: PORTFOLIO_VISUAL_DESIGN_URL,
                              title: 'Visuals & Behance Archive',
                            })
                      }
                      className="hidden sm:inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-[#0C636A] border border-white/[0.12] hover:border-[#40E8F5]/40 font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[#E6F4F6] transition-all cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#40E8F5]"
                    >
                      <span>Visual Archive</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#40E8F5]" />
                    </button>
                  </div>
                </div>

                {/* Monitor Featured Games Grid (Adaptive Zero-Crop 4-Card Stage + Scrollable All Works / Visuals 21) */}
                <div
                  data-touch-scroll={filterMode !== 'featured' ? 'true' : undefined}
                  className={`relative z-10 flex-1 min-h-0 w-full px-2.5 sm:px-6 lg:px-10 py-2.5 sm:py-4 flex ${
                    filterMode === 'featured'
                      ? 'overflow-hidden items-center justify-center'
                      : 'overflow-y-auto editorial-scroll items-start justify-center'
                  }`}
                >
                  {filterMode === 'featured' ? (
                    <AdaptiveFeaturedGrid
                      projects={curatedProjects}
                      hoveredIndex={hoveredMonitorProjectIndex}
                      onHoverProject={onHoverMonitorProject}
                      onSelectProject={(proj) =>
                        onOpenSubpage({
                          url: proj.url,
                          title: proj.title,
                          project: proj,
                        })
                      }
                      testIdPrefix="editorial-monitor-card"
                      imageLoading="lazy"
                      maxGridWidth={1180}
                      staggerDelta={isMobileStickerMode ? 0 : monitorChoreo.delta}
                    />
                  ) : filterMode === 'visuals' ? (
                    <div
                      data-testid="monitor-visuals-grid"
                      className="w-full my-auto grid gap-2.5 sm:gap-4 grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                    >
                      {BEHANCE_SHOWCASE_PROJECTS.map((proj, idx) => {
                        const nativeSlug = resolveNativeSlugForBehanceProject(proj);
                        const cardStaggerY = isMobileStickerMode
                          ? 0
                          : monitorChoreo.delta * (28 + (idx % 4) * 14);
                        return (
                          <button
                            key={proj.id}
                            type="button"
                            data-testid={`editorial-visual-card-${proj.id}`}
                            onClick={() => {
                              if (onOpenRoute) {
                                if (nativeSlug) {
                                  onOpenRoute({ page: 'project', slug: nativeSlug });
                                } else {
                                  onOpenRoute({
                                    page: 'visual-design',
                                    tab: 'behance',
                                    behanceId: proj.id,
                                  });
                                }
                              } else {
                                onOpenSubpage({
                                  url: PORTFOLIO_VISUAL_DESIGN_URL,
                                  title: proj.title,
                                });
                              }
                            }}
                            style={{
                              transform: `translate3d(0, ${cardStaggerY.toFixed(1)}px, 0)`,
                            }}
                            className="group relative w-full rounded-lg sm:rounded-xl overflow-hidden bg-[#06090C] border border-white/[0.12] hover:border-[#40E8F5]/75 text-left flex flex-col transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#40E8F5]"
                          >
                            <div className="relative w-full aspect-[404/316] overflow-hidden bg-[#06090C] flex items-center justify-center">
                              <img
                                src={proj.imagePath}
                                alt={proj.title}
                                loading="lazy"
                                className="w-full h-full object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                              />
                            </div>

                            <div className="w-full shrink-0 bg-[#10171B] border-t border-white/[0.08] py-2 px-2.5 sm:px-3.5">
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="font-sans text-[11px] sm:text-[13px] font-bold text-[#FAF8F5] tracking-tight truncate">
                                  {proj.title}
                                </span>
                                <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#40E8F5] shrink-0" />
                              </div>
                              <div className="mt-0.5 font-mono text-[9px] sm:text-[10px] text-[#9EB5BC] truncate tabular-nums">
                                {proj.category} · {proj.year}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="w-full my-auto grid gap-2.5 sm:gap-4 grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {displayedProjects.map((proj, idx) => {
                        const isHovered = hoveredMonitorProjectIndex === idx;
                        const cardStaggerY = isMobileStickerMode
                          ? 0
                          : monitorChoreo.delta * (28 + (idx % 4) * 14);
                        return (
                          <button
                            key={proj.id}
                            type="button"
                            data-testid={`editorial-monitor-card-${proj.id}`}
                            onMouseEnter={() => onHoverMonitorProject(idx)}
                            onMouseLeave={() => onHoverMonitorProject(null)}
                            onClick={() =>
                              onOpenSubpage({
                                url: proj.url,
                                title: proj.title,
                                project: proj,
                              })
                            }
                            style={{
                              transform: `translate3d(0, ${cardStaggerY.toFixed(1)}px, 0)`,
                            }}
                            className={`group relative w-full rounded-lg sm:rounded-xl overflow-hidden bg-[#06090C] border text-left flex flex-col transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#40E8F5] ${
                              isHovered
                                ? 'border-[#40E8F5] shadow-[0_0_24px_rgba(64,232,245,0.22)]'
                                : 'border-white/[0.12] hover:border-[#40E8F5]/70'
                            }`}
                          >
                            <div className="relative w-full aspect-[23/18] overflow-hidden bg-[#06090C] flex items-center justify-center">
                              <img
                                src={proj.thumbnail}
                                alt={proj.title}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                              />
                            </div>

                            <div className="w-full shrink-0 bg-[#10171B] border-t border-white/[0.08] py-1.5 sm:py-2.5 px-2.5 sm:px-4 flex items-center justify-between gap-1.5">
                              <span className="font-sans text-[11px] sm:text-sm font-bold text-[#FAF8F5] tracking-tight truncate">
                                {proj.title}
                              </span>
                              <span className="font-mono text-[9px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#40E8F5] shrink-0 inline-flex items-center gap-0.5 tabular-nums">
                                <span className="hidden xs:inline">
                                  {proj.year}
                                </span>
                                <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Monitor Bottom Status Bar */}
                <div className="relative z-10 w-full px-3 sm:px-6 py-2 sm:py-2.5 border-t border-white/[0.08] bg-[#11181C]/95 flex flex-wrap items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => scrollToSectionIndex(0)}
                      className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-0 px-3 py-1.5 sm:py-1 rounded-md bg-white/[0.06] hover:bg-white/[0.12] font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[#D0DFE3] transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#40E8F5]"
                    >
                      <span>&lt; Room</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSectionIndex(2)}
                      className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-0 px-3 py-1.5 sm:py-1 rounded-md bg-white/[0.06] hover:bg-white/[0.12] font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[#D0DFE3] transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#40E8F5]"
                    >
                      <span>{isMobileStickerMode ? 'Digital Painting >' : 'Painting >'}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3">
                    <button
                      type="button"
                      data-testid="monitor-bottom-visuals-link"
                      onClick={() =>
                        onOpenRoute
                          ? onOpenRoute({ page: 'visual-design', tab: 'behance' })
                          : onOpenSubpage({
                              url: PORTFOLIO_VISUAL_DESIGN_URL,
                              title: 'Visuals & Behance Archive',
                            })
                      }
                      className="inline-flex items-center min-h-[44px] sm:min-h-0 px-1.5 rounded font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[#B2C5CB] hover:text-[#40E8F5] transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#40E8F5]"
                    >
                      Visuals ↗
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenRoute
                          ? onOpenRoute({ page: 'work' })
                          : onOpenSubpage({
                              url: PORTFOLIO_GAME_DESIGN_URL,
                              title: 'All Game Design Projects | deendesigns.in',
                            })
                      }
                      className="inline-flex items-center min-h-[44px] sm:min-h-0 px-1.5 rounded font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-[#40E8F5] hover:underline transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#40E8F5]"
                    >
                      Full Portfolio ↗
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==========================================================================
            SLIDES 2..9: HOBBY & CRAFT STATIONS (Same Persistent Stage; 3D Objects
            and Editorial Elements Come & Go with Choreographed Motion)
            ========================================================================== */}
        {activeSections.filter((s) => s.kind === 'hobby').map((spec) => {
          const station = spec.station!;
          const choreo = getSlideChoreography(spec.index);
          const galleryId = resolveGalleryIdForTarget(station.id);

          // 3D Stage and Card enter/exit vectors
          const sideSign = spec.objectOnRight ? 1 : -1;
          const stageShiftX = sideSign * (1 - choreo.presence) * 42;
          const stageShiftY = choreo.delta * 64;
          const stageScale = 0.72 + 0.28 * choreo.presence;

          const cardShiftX = -sideSign * (1 - choreo.presence) * 36;
          const cardShiftY = choreo.delta * 74;
          const cardScale = 0.88 + 0.12 * choreo.presence;

          return (
            <section
              key={spec.id}
              data-section-id={spec.id}
              aria-label={station.name}
              aria-hidden={
                isMobileStickerMode ? !isActive : !isActive || !choreo.isVisible
              }
              style={
                isMobileStickerMode
                  ? undefined
                  : {
                      opacity: choreo.presence,
                      visibility:
                        isActive && choreo.isVisible ? 'visible' : 'hidden',
                    }
              }
              className={`w-full flex items-center pt-[56px] sm:pt-18 lg:pt-16 pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:pb-6 pl-7 pr-3 sm:px-8 md:pl-20 lg:pl-24 md:pr-12 ${
                isMobileStickerMode
                  ? 'relative h-dvh shrink-0 overflow-hidden snap-start snap-always z-10 pointer-events-auto'
                  : `absolute inset-0 h-full ${
                      isActive && choreo.isPrimary
                        ? 'z-20 pointer-events-auto'
                        : 'z-10 pointer-events-none'
                    }`
              }`}
            >
              <div className="max-w-[1320px] mx-auto w-full h-full lg:h-auto flex flex-col justify-center sm:justify-between lg:grid lg:grid-cols-12 gap-2 sm:gap-6 lg:gap-12 items-center">
                {/* Top on Mobile (24dvh 2D Sticker) / 50% Left-or-Right on Desktop (WebGL 3D Vignette) */}
                <div
                  className={`w-full lg:col-span-6 shrink-0 ${
                    spec.objectOnRight ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  {isMobileStickerMode ? (
                    <div
                      data-testid={`vignette-stage-${spec.id}`}
                      className="relative w-full h-[24dvh] sm:h-[36dvh] flex items-center justify-center py-1 select-none"
                    >
                      <MobileStickerStage
                        stageId={spec.id}
                        alt={station.name}
                        isNightMode={isNightMode}
                        onTap={() => {
                          if (galleryId) {
                            onOpenGallery(galleryId);
                            return;
                          }
                          const targetRoute = resolveRouteForStudioTarget({
                            hobbyId: station.id,
                          });
                          if (onOpenRoute && targetRoute) {
                            onOpenRoute(targetRoute);
                          } else {
                            onOpenSubpage({
                              url: station.url,
                              title: `${station.name} | Portfolio Archive`,
                            });
                          }
                        }}
                      />
                    </div>
                  ) : (
                    <div
                      ref={bindStageRef(spec.id)}
                      data-testid={`vignette-stage-${spec.id}`}
                      onPointerDown={(e) => handleStagePointerDown(spec.id, e)}
                      onPointerMove={(e) => handleStagePointerMove(spec.id, e)}
                      onPointerUp={(e) => handleStagePointerUp(spec.id, e)}
                      onDoubleClick={() => handleStageDoubleClick(spec.id)}
                      onPointerLeave={() => handleStagePointerLeave(spec.id)}
                      style={{
                        transform: `translate3d(${stageShiftX.toFixed(1)}px, ${stageShiftY.toFixed(1)}px, 0) scale(${stageScale.toFixed(3)})`,
                      }}
                      className="relative w-full h-[24dvh] sm:h-[40dvh] lg:h-[520px] rounded-2xl cursor-grab active:cursor-grabbing select-none touch-pan-y"
                    />
                  )}
                </div>

                {/* Bottom on Mobile / 50% Opposite Side on Desktop: Stagger-Animated Accessible Station Card */}
                <div
                  data-touch-scroll="true"
                  style={
                    isMobileStickerMode
                      ? undefined
                      : {
                          transform: `translate3d(${cardShiftX.toFixed(1)}px, ${cardShiftY.toFixed(1)}px, 0) scale(${cardScale.toFixed(3)})`,
                        }
                  }
                  className={`w-full lg:col-span-6 max-h-[62dvh] sm:max-h-none overflow-y-auto editorial-scroll sm:my-auto lg:my-0 ${
                    spec.objectOnRight ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <div
                    className={`rounded-2xl sm:backdrop-blur-md p-3.5 sm:p-7 lg:p-10 md:transition-colors md:duration-300 ${
                      isNightMode
                        ? 'bg-[#0B1320]/94 border border-white/15 ring-1 ring-[#42C2C9]/20 shadow-sm sm:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_50px_rgba(0,0,0,0.55)]'
                        : 'bg-[#FAF8F4]/98 border border-white/95 ring-1 ring-[#1C1B18]/[0.07] shadow-sm sm:shadow-[inset_0_1px_0_rgba(255,255,255,0.98),0_16px_40px_rgba(28,25,22,0.08)]'
                    }`}
                  >
                    {/* Category Eyebrow (Stagger Step 1) */}
                    <div
                      style={
                        isMobileStickerMode
                          ? undefined
                          : { transform: `translate3d(0, ${(choreo.delta * 16).toFixed(1)}px, 0)` }
                      }
                      className="flex items-start sm:items-center justify-between gap-2 mb-1 sm:mb-2"
                    >
                      <p
                        className={`min-w-0 type-meta text-[10px] sm:text-xs ${
                          isNightMode ? 'text-[#D8B67A]' : 'text-[#6E4F37]'
                        }`}
                      >
                        {station.categoryMeta}
                      </p>
                      <span
                        className={`shrink-0 whitespace-nowrap font-mono text-[10px] font-semibold tabular-nums px-2 py-0.5 rounded-full ${
                          isNightMode
                            ? 'text-[#5EEAD4] bg-[#0F7E7B]/35 border border-[#42C2C9]/30'
                            : 'text-[#0C636A] bg-[#0C636A]/10'
                        }`}
                      >
                        {String(spec.index).padStart(2, '0')} /{' '}
                        {String(activeSections.length - 1).padStart(2, '0')}
                      </span>
                    </div>

                    {/* Bold Editorial Heading (Stagger Step 2) */}
                    <h2
                      style={
                        isMobileStickerMode
                          ? undefined
                          : { transform: `translate3d(0, ${(choreo.delta * 28).toFixed(1)}px, 0)` }
                      }
                      className={`font-sans text-xl sm:text-3xl lg:text-[34px] font-black tracking-tight leading-[1.1] text-balance ${
                        isNightMode ? 'text-[#F8FAFC]' : 'text-[#1C1B18]'
                      }`}
                    >
                      {station.name}
                    </h2>

                    {/* Secondary Editorial Tagline (Stagger Step 3) */}
                    <p
                      style={
                        isMobileStickerMode
                          ? undefined
                          : { transform: `translate3d(0, ${(choreo.delta * 38).toFixed(1)}px, 0)` }
                      }
                      className={`font-sans text-xs sm:text-base font-bold mt-1.5 sm:mt-2.5 text-balance ${
                        isNightMode ? 'text-[#42C2C9]' : 'text-[#6E4F37]'
                      }`}
                    >
                      {station.tagline}
                    </p>

                    {/* Primary Summary Copy (Stagger Step 4) */}
                    <p
                      style={
                        isMobileStickerMode
                          ? undefined
                          : { transform: `translate3d(0, ${(choreo.delta * 48).toFixed(1)}px, 0)` }
                      }
                      className={`font-sans text-[13px] sm:text-[15px] leading-relaxed mt-2 sm:mt-3.5 max-w-[62ch] ${
                        isNightMode ? 'text-[#C6D5E4]' : 'text-[#36332E]'
                      }`}
                    >
                      {station.description}
                    </p>

                    {/* Featured Project / Craft Note (Stagger Step 5) */}
                    <div
                      style={
                        isMobileStickerMode
                          ? undefined
                          : { transform: `translate3d(0, ${(choreo.delta * 58).toFixed(1)}px, 0)` }
                      }
                      className={`mt-3 sm:mt-5 pt-2.5 sm:pt-4 border-t ${
                        isNightMode ? 'border-white/12' : 'border-[#DFD5C5]/80'
                      }`}
                    >
                      <div
                        className={`type-meta text-[10px] sm:text-xs ${
                          isNightMode ? 'text-[#D8B67A]' : 'text-[#6E4F37]'
                        }`}
                      >
                        {station.featuredProject.title} ·{' '}
                        {station.featuredProject.year}
                      </div>
                      <p
                        className={`font-mono text-[10px] sm:text-xs mt-0.5 leading-snug break-words ${
                          isNightMode ? 'text-[#95A8BC]' : 'text-[#4A453E]'
                        }`}
                      >
                        {station.featuredProject.specs}
                      </p>
                    </div>

                    {/* Primary Solid Turquoise CTA Button + 44px Prev/Next Controls (Stagger Step 6) */}
                    <div
                      style={
                        isMobileStickerMode
                          ? undefined
                          : { transform: `translate3d(0, ${(choreo.delta * 70).toFixed(1)}px, 0)` }
                      }
                      className="mt-3.5 sm:mt-6 flex flex-wrap items-center justify-between gap-2.5"
                    >
                      <button
                        type="button"
                        data-testid={`editorial-cta-${station.id}`}
                        onClick={() => {
                          if (galleryId) {
                            onOpenGallery(galleryId);
                            return;
                          }
                          const targetRoute = resolveRouteForStudioTarget({
                            hobbyId: station.id,
                          });
                          if (onOpenRoute && targetRoute) {
                            onOpenRoute(targetRoute);
                          } else {
                            onOpenSubpage({
                              url: station.url,
                              title: `${station.name} | Portfolio Archive`,
                            });
                          }
                        }}
                        className={`inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg type-nav uppercase px-4 sm:px-5 py-2.5 sm:py-3 border transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 text-[11px] sm:text-xs focus:outline-none focus-visible:ring-2 ${
                          isNightMode
                            ? 'bg-[#0F7E7B] hover:bg-[#139692] text-[#F0FDFA] border-[#42C2C9]/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_6px_18px_rgba(15,126,123,0.35)] focus-visible:ring-[#42C2C9]'
                            : 'bg-[#095C63] hover:bg-[#0D6E76] text-[#FAF8F5] border-[#07474D]/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_6px_16px_rgba(9,92,99,0.22)] focus-visible:ring-[#095C63]'
                        }`}
                      >
                        <span>{spec.ctaLabel ?? 'EXPLORE ARCHIVE'}</span>
                        <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Previous section"
                          onClick={() => scrollToSectionIndex(spec.index - 1)}
                          className={`inline-flex items-center justify-center min-h-[44px] min-w-[56px] px-3.5 py-2 rounded-lg border font-mono text-[11px] uppercase tracking-wider cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 ${
                            isNightMode
                              ? 'bg-white/[0.06] hover:bg-white/[0.14] border-white/14 text-[#C6D5E4] focus-visible:ring-[#42C2C9]'
                              : 'bg-[#EFEAE1] hover:bg-white border-[#DFD5C5] text-[#4A453E] focus-visible:ring-[#095C63]'
                          }`}
                        >
                          Prev
                        </button>
                        <button
                          type="button"
                          aria-label="Next section"
                          onClick={() => scrollToSectionIndex(spec.index + 1)}
                          className={`inline-flex items-center justify-center min-h-[44px] min-w-[56px] px-3.5 py-2 rounded-lg border font-mono text-[11px] uppercase tracking-wider font-semibold cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 ${
                            isNightMode
                              ? 'bg-white/[0.06] hover:bg-white/[0.14] border-[#42C2C9]/35 text-[#5EEAD4] focus-visible:ring-[#42C2C9]'
                              : 'bg-[#EFEAE1] hover:bg-white border-[#DFD5C5] text-[#0C636A] focus-visible:ring-[#095C63]'
                          }`}
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          );
        })}

        {/* ==========================================================================
            SLIDE 10: CONTACT & PROFILE FOOTER (3D Business Card + Get in Touch Card)
            ========================================================================== */}
        <section
          data-section-id="contact"
          aria-label="Get in Touch & Contact Profile"
          aria-hidden={
            isMobileStickerMode ? !isActive : !isActive || !contactChoreo.isVisible
          }
          style={
            isMobileStickerMode
              ? undefined
              : {
                  opacity: contactChoreo.presence,
                  visibility:
                    isActive && contactChoreo.isVisible ? 'visible' : 'hidden',
                }
          }
          className={`w-full flex items-center pt-[56px] sm:pt-18 lg:pt-16 pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:pb-6 pl-7 pr-3 sm:px-8 md:pl-20 lg:pl-24 md:pr-12 ${
            isMobileStickerMode
              ? 'relative h-dvh shrink-0 overflow-hidden snap-start snap-always z-10 pointer-events-auto'
              : `absolute inset-0 h-full ${
                  isActive && contactChoreo.isPrimary
                    ? 'z-20 pointer-events-auto'
                    : 'z-10 pointer-events-none'
                }`
          }`}
        >
          <div className="sr-only" role="status" aria-live="polite">
            {copiedField ? `Copied ${copiedField} to clipboard` : ''}
          </div>
          <div className="max-w-[1320px] mx-auto w-full h-full lg:h-auto flex flex-col justify-center sm:justify-between lg:grid lg:grid-cols-12 gap-2 sm:gap-6 lg:gap-12 items-center">
            {/* Top on Mobile (23dvh 2D Sticker) / Left 50% on Desktop (WebGL 3D Telephone) */}
            <div className="w-full lg:col-span-6 shrink-0">
              {isMobileStickerMode ? (
                <div
                  data-testid="vignette-stage-contact"
                  className="relative w-full h-[23dvh] sm:h-[36dvh] flex items-center justify-center py-1 select-none"
                >
                  <MobileStickerStage
                    stageId="contact"
                    alt={HOBBY_STATION_MAP.contact.name}
                    isNightMode={isNightMode}
                    onTap={() => onOpenRoute?.({ page: 'contact' })}
                  />
                </div>
              ) : (
                <div
                  ref={bindStageRef('contact')}
                  data-testid="vignette-stage-contact"
                  onPointerDown={(e) => handleStagePointerDown('contact', e)}
                  onPointerMove={(e) => handleStagePointerMove('contact', e)}
                  onPointerUp={(e) => handleStagePointerUp('contact', e)}
                  onDoubleClick={() => handleStageDoubleClick('contact')}
                  onPointerLeave={() => handleStagePointerLeave('contact')}
                  style={{
                    transform: `translate3d(${(
                      -(1 - contactChoreo.presence) * 38
                    ).toFixed(1)}px, ${(contactChoreo.delta * 58).toFixed(1)}px, 0) scale(${(
                      0.74 +
                      0.26 * contactChoreo.presence
                    ).toFixed(3)})`,
                  }}
                  className="relative w-full h-[23dvh] sm:h-[38dvh] lg:h-[520px] rounded-2xl cursor-grab active:cursor-grabbing select-none touch-pan-y"
                />
              )}
            </div>

            {/* Bottom on Mobile / Right 50% on Desktop: "Get in Touch" Card */}
            <div
              data-touch-scroll="true"
              style={
                isMobileStickerMode
                  ? undefined
                  : {
                      transform: `translate3d(${(
                        (1 - contactChoreo.presence) * 38
                      ).toFixed(1)}px, ${(contactChoreo.delta * 68).toFixed(1)}px, 0) scale(${(
                        0.88 +
                        0.12 * contactChoreo.presence
                      ).toFixed(3)})`,
                    }
              }
              className="w-full lg:col-span-6 max-h-[62dvh] sm:max-h-[54vh] lg:max-h-none overflow-y-auto editorial-scroll sm:my-auto lg:my-0"
            >
              <div
                className={`rounded-2xl p-3.5 sm:p-7 lg:p-9 md:transition-colors md:duration-300 ${
                  isNightMode
                    ? 'bg-[#091822]/96 border border-[#42C2C9]/40 ring-1 ring-[#42C2C9]/20 shadow-sm sm:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_52px_rgba(0,0,0,0.58)]'
                    : 'bg-white/98 border-2 border-[#2EC4B6]/65 ring-1 ring-[#0D9494]/20 shadow-sm sm:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_18px_48px_rgba(13,148,148,0.14)]'
                }`}
              >
                <p
                  className={`type-meta font-bold mb-1 text-[10px] sm:text-xs ${
                    isNightMode ? 'text-[#42C2C9]' : 'text-[#0D9494]'
                  }`}
                >
                  {HOBBY_STATION_MAP.contact.categoryMeta}
                </p>
                <h2
                  className={`font-sans text-xl sm:text-3xl font-black ${
                    isNightMode ? 'text-[#F8FAFC]' : 'text-[#0A2E30]'
                  }`}
                >
                  {HOBBY_STATION_MAP.contact.name}
                </h2>
                <p
                  className={`font-sans text-xs sm:text-sm font-bold mt-1 sm:mt-2 ${
                    isNightMode ? 'text-[#5EEAD4]' : 'text-[#0D9494]'
                  }`}
                >
                  {HOBBY_STATION_MAP.contact.tagline}
                </p>

                <div
                  className={`mt-3 sm:mt-5 pt-3 sm:pt-4 border-t space-y-2.5 sm:space-y-3 ${
                    isNightMode ? 'border-[#42C2C9]/22' : 'border-[#BCECE9]'
                  }`}
                >
                  {/* 1. Contact Number Card */}
                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 sm:px-4 py-2 sm:py-2.5 ${
                      isNightMode
                        ? 'bg-[#0F2230]/90 border-[#42C2C9]/30'
                        : 'bg-[#F2FBFB] border-[#2EC4B6]/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#0D9494] text-white shrink-0 shadow-sm">
                        <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={2} />
                      </span>
                      <div>
                        <div
                          className={`type-meta text-[9px] sm:text-[10px] ${
                            isNightMode ? 'text-[#5EEAD4]' : 'text-[#0D9494]'
                          }`}
                        >
                          Contact Number
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            openProtectedTel(contactDetails.phoneDial)
                          }
                          className={`text-left cursor-pointer font-sans text-sm sm:text-base font-extrabold tracking-tight transition-colors tabular-nums ${
                            isNightMode
                              ? 'text-[#F8FAFC] hover:text-[#5EEAD4]'
                              : 'text-[#0A2E30] hover:text-[#0D9494]'
                          }`}
                        >
                          {contactDetails.phoneDisplay}
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Copy phone number"
                        onClick={() =>
                          handleCopyText('phone', contactDetails.phone)
                        }
                        className={`inline-flex items-center justify-center gap-1 min-h-[44px] sm:min-h-[34px] rounded-lg px-3 py-1.5 sm:py-1 border type-nav uppercase transition-colors cursor-pointer text-[10px] sm:text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#42C2C9] ${
                          isNightMode
                            ? 'bg-white/[0.07] hover:bg-white/[0.14] border-[#42C2C9]/45 text-[#E6F8F8]'
                            : 'bg-white hover:bg-[#E6FAFA] border-[#2EC4B6] text-[#0B7A75]'
                        }`}
                      >
                        {copiedField === 'phone' ? (
                          <>
                            <Check
                              className={`w-3.5 h-3.5 ${
                                isNightMode ? 'text-[#5EEAD4]' : 'text-[#0D9494]'
                              }`}
                            />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy
                              className={`w-3.5 h-3.5 ${
                                isNightMode ? 'text-[#5EEAD4]' : 'text-[#0D9494]'
                              }`}
                            />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openProtectedTel(contactDetails.phoneDial)
                        }
                        className="inline-flex items-center justify-center gap-1 min-h-[44px] sm:min-h-[34px] rounded-lg px-3 py-1.5 sm:py-1 bg-[#0D9494] hover:bg-[#0B7A75] text-white type-nav uppercase transition-colors cursor-pointer shadow-sm text-[10px] sm:text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#42C2C9]"
                      >
                        <span>Call</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* 2. Primary & Academic Mail ID Card */}
                  <div
                    className={`rounded-xl border px-3 sm:px-4 py-2 sm:py-2.5 space-y-2 ${
                      isNightMode
                        ? 'bg-[#0F2230]/90 border-[#42C2C9]/30'
                        : 'bg-[#F2FBFB] border-[#2EC4B6]/60'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#0D9494] text-white shrink-0 shadow-sm">
                          <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={2} />
                        </span>
                        <div className="min-w-0">
                          <div
                            className={`type-meta text-[9px] sm:text-[10px] ${
                              isNightMode ? 'text-[#5EEAD4]' : 'text-[#0D9494]'
                            }`}
                          >
                            Primary Mail ID
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              openProtectedMail(contactDetails.email)
                            }
                            className={`block truncate text-left cursor-pointer font-sans text-xs sm:text-sm font-extrabold transition-colors ${
                              isNightMode
                                ? 'text-[#F8FAFC] hover:text-[#5EEAD4]'
                                : 'text-[#0A2E30] hover:text-[#0D9494]'
                            }`}
                          >
                            {contactDetails.email}
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Copy primary email address"
                          onClick={() =>
                            handleCopyText('email', contactDetails.email)
                          }
                          className={`inline-flex items-center justify-center gap-1 min-h-[44px] sm:min-h-[34px] rounded-lg px-3 py-1.5 sm:py-1 border type-nav uppercase transition-colors cursor-pointer text-[10px] sm:text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#42C2C9] ${
                            isNightMode
                              ? 'bg-white/[0.07] hover:bg-white/[0.14] border-[#42C2C9]/45 text-[#E6F8F8]'
                              : 'bg-white hover:bg-[#E6FAFA] border-[#2EC4B6] text-[#0B7A75]'
                          }`}
                        >
                          {copiedField === 'email' ? (
                            <>
                              <Check
                                className={`w-3.5 h-3.5 ${
                                  isNightMode ? 'text-[#5EEAD4]' : 'text-[#0D9494]'
                                }`}
                              />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy
                                className={`w-3.5 h-3.5 ${
                                  isNightMode ? 'text-[#5EEAD4]' : 'text-[#0D9494]'
                                }`}
                              />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            openProtectedMail(contactDetails.email)
                          }
                          className="inline-flex items-center justify-center gap-1 min-h-[44px] sm:min-h-[34px] rounded-lg px-3 py-1.5 sm:py-1 bg-[#0D9494] hover:bg-[#0B7A75] text-white type-nav uppercase transition-colors cursor-pointer shadow-sm text-[10px] sm:text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#42C2C9]"
                        >
                          <span>Mail</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div
                      className={`pt-2 border-t flex flex-wrap items-center justify-between gap-2 pl-0 sm:pl-10 ${
                        isNightMode
                          ? 'border-[#42C2C9]/20'
                          : 'border-[#BCECE9]/80'
                      }`}
                    >
                      <div className="min-w-0">
                        <span
                          className={`type-meta mr-1.5 text-[9px] sm:text-[10px] ${
                            isNightMode ? 'text-[#5EEAD4]' : 'text-[#0D9494]'
                          }`}
                        >
                          NID Mail:
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            openProtectedMail(contactDetails.academicEmail)
                          }
                          className={`text-left cursor-pointer font-sans text-[11px] sm:text-xs font-bold transition-colors break-all ${
                            isNightMode
                              ? 'text-[#E6F2F8] hover:text-[#5EEAD4]'
                              : 'text-[#0A2E30] hover:text-[#0D9494]'
                          }`}
                        >
                          {contactDetails.academicEmail}
                        </button>
                      </div>
                      <button
                        type="button"
                        aria-label="Copy NID email address"
                        onClick={() =>
                          handleCopyText(
                            'academicEmail',
                            contactDetails.academicEmail,
                          )
                        }
                        className={`inline-flex items-center justify-center gap-1 min-h-[44px] sm:min-h-[30px] rounded-md px-3 py-1 border text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#42C2C9] ${
                          isNightMode
                            ? 'bg-white/[0.07] hover:bg-white/[0.14] border-[#42C2C9]/40 text-[#E6F8F8]'
                            : 'bg-white hover:bg-[#E6FAFA] border-[#2EC4B6]/80 text-[#0B7A75]'
                        }`}
                      >
                        {copiedField === 'academicEmail' ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>

                  {/* 3. Socials & Profiles */}
                  <div className="pt-0.5">
                    <div
                      className={`type-meta font-bold mb-1.5 text-[9px] sm:text-[10px] ${
                        isNightMode ? 'text-[#5EEAD4]' : 'text-[#0D9494]'
                      }`}
                    >
                      Socials &amp; Profiles
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {contactDetails.socials.map((social) => (
                        <a
                          key={social.id}
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`group inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg px-3 py-1.5 border transition-all duration-200 shadow-2xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#42C2C9] ${
                            isNightMode
                              ? 'bg-white/[0.06] hover:bg-[#0D9494] border-[#42C2C9]/40 hover:border-[#42C2C9] text-[#F1F5F9] hover:text-white'
                              : 'bg-white hover:bg-[#0D9494] border-[#2EC4B6] hover:border-[#0D9494] text-[#0A2E30] hover:text-white'
                          }`}
                        >
                          <Globe
                            className={`w-3.5 h-3.5 transition-colors ${
                              isNightMode
                                ? 'text-[#42C2C9] group-hover:text-white'
                                : 'text-[#0D9494] group-hover:text-white'
                            }`}
                          />
                          <span className="font-sans text-[11px] sm:text-xs font-extrabold uppercase tracking-wider">
                            {social.label}
                          </span>
                          <ArrowUpRight
                            className={`w-3.5 h-3.5 transition-colors ${
                              isNightMode
                                ? 'text-[#42C2C9] group-hover:text-white'
                                : 'text-[#0D9494] group-hover:text-white'
                            }`}
                          />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer Back to Top & Native Contact Page Row */}
                <div
                  className={`mt-4 sm:mt-6 pt-3 border-t flex flex-wrap items-center justify-between gap-4 ${
                    isNightMode ? 'border-[#42C2C9]/22' : 'border-[#BCECE9]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => scrollToSectionIndex(0)}
                    className={`inline-flex items-center gap-1.5 min-h-[44px] px-2 -ml-2 rounded-lg type-nav uppercase transition-colors cursor-pointer text-[11px] sm:text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#42C2C9] ${
                      isNightMode
                        ? 'text-[#42C2C9] hover:text-[#F8FAFC]'
                        : 'text-[#0D9494] hover:text-[#0A2E30]'
                    }`}
                  >
                    <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
                    <span>Back to Workspace Overview</span>
                  </button>
                  {onOpenRoute && (
                    <button
                      type="button"
                      data-testid="editorial-open-contact-page-btn"
                      onClick={() => onOpenRoute({ page: 'contact' })}
                      className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg type-nav uppercase transition-colors cursor-pointer text-[11px] sm:text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#42C2C9] ${
                        isNightMode
                          ? 'bg-[#0F7E7B] hover:bg-[#139692] text-[#F0FDFA]'
                          : 'bg-[#0D9494] hover:bg-[#0B7A75] text-white'
                      }`}
                    >
                      <span>Contact Page</span>
                      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ============================================================================
          VIRTUAL SCROLL WAYPOINT TRACK (Desktop >= 768px only): Drives native
          scrolling & snap points while keeping the Sticky Stage locked in the viewport.
          ============================================================================ */}
      {!isMobileStickerMode && (
        <div
          aria-hidden="true"
          className="relative -mt-[100dvh] w-full pointer-events-none"
        >
          {activeSections.map((spec) => (
            <div
              key={`waypoint-${spec.id}`}
              ref={(el) => {
                if (el) waypointElsRef.current.set(spec.index, el);
              }}
              data-waypoint-index={spec.index}
              className="w-full h-[100dvh] snap-start snap-always"
            />
          ))}
        </div>
      )}
    </div>
  );
};
