import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Compass,
  Copy,
  Globe,
  House,
  Mail,
  Moon,
  Phone,
  RotateCcw,
  Sun,
  X,
} from 'lucide-react';
import { CAMERA_STATES } from '../config/cameraStates';
import { HOBBY_STATION_MAP, HobbyId } from '../config/hobbyStations';
import { FreeNavInputState } from '../components/CameraController';
import { PortfolioRoute, WorkspacePersona } from '../routing/portfolioRoutes';
import {
  contactDetails,
  resumeProfile,
  resumeSkills,
} from '../content/resume';
import {
  openProtectedMail,
  openProtectedTel,
} from '../utils/contactProtection';
import { experienceEntries } from '../content/experience';
import { educationEntries } from '../content/education';
import { certificationEntries } from '../content/certifications';
import { DrawerId } from '../components/DrawerSystem';
import { InspectedPropInfo } from '../components/PropInspector';
import {
  ProgressRail,
  ProgressRailItem,
  SHORT_NAV_LABELS,
} from './ProgressRail';
import {
  IdleScrollPrompt,
  IdleScrollPromptVariant,
  InlineScrollCue,
} from './ScrollHint';
import {
  EdgeToEdgeMonitorScreen,
  SubpagePopupModal,
  SubpagePopupTarget,
} from './SubpagePopupModal';
import {
  GALLERY_COLLECTIONS,
  GalleryCollectionId,
  resolveGalleryIdForTarget,
} from '../content/visualArtsGallery';
import { VisualArtsGalleryModal } from './VisualArtsGalleryModal';
import {
  SOFTWARE_CATEGORIES,
  getActiveSoftwareTools,
  getSoftwarePropId,
  getSoftwareToolByPropId,
  getSoftwareToolsByCategory,
} from '../components/software-display/softwareData';
import { SoftwareInspectionPanel } from '../components/software-display/SoftwareInspectionPanel';
import { PropDetailsPanel } from './PropDetailsPanel';
import { BehanceShowcasePanel } from './BehanceShowcasePanel';

type PortfolioHUDProps = {
  activeSection: number;
  onSelectSection: (index: number) => void;
  onStep: (delta: number) => void;
  hasInteractedWithMonitor: boolean;
  onInteractWithMonitor: () => void;
  hoveredMonitorProjectIndex: number | null;
  onHoverMonitorProject: (index: number | null) => void;
  isFreeLookActive?: boolean;
  onResetFreeLook?: () => void;
  onFreeNavStep?: (
    input: Partial<FreeNavInputState>,
    lookYawDelta?: number,
    lookPitchDelta?: number,
  ) => void;
  isScrollSnapActive?: boolean;
  selectedPropInfo?: InspectedPropInfo | null;
  onFocusPropById?: (propId: string) => boolean;
  openDrawerId?: DrawerId | null;
  onToggleDrawer?: (id: DrawerId) => void;
  popupSubpageTarget?: SubpagePopupTarget | null;
  onOpenSubpage?: (target: SubpagePopupTarget) => void;
  onCloseSubpage?: () => void;
  onOpenRoute?: (route: PortfolioRoute) => void;
  activeGalleryId?: GalleryCollectionId | null;
  onOpenGallery?: (galleryId: GalleryCollectionId) => void;
  onCloseGallery?: () => void;
  viewMode?: WorkspaceViewMode;
  workspacePersona?: WorkspacePersona;
  onToggleViewMode?: (mode?: WorkspaceViewMode) => void;
  customRailItems?: ProgressRailItem[];
  externalResumeOpen?: boolean;
  onExternalResumeChange?: (open: boolean) => void;
  isSceneReady?: boolean;
  isChromeVisible?: boolean;
  highlightedBehanceProjectIndex?: number | null;
  onHoverBehanceProject?: (index: number | null) => void;
  isNightMode?: boolean;
  onToggleNightMode?: () => void;
};

export type WorkspaceViewMode = '3d' | '2d';

export const PortfolioHUD: React.FC<PortfolioHUDProps> = ({
  activeSection,
  onSelectSection,
  onStep,
  onInteractWithMonitor,
  hoveredMonitorProjectIndex,
  onHoverMonitorProject,
  isFreeLookActive = false,
  onResetFreeLook,
  onFreeNavStep,
  isScrollSnapActive = false,
  selectedPropInfo = null,
  onFocusPropById,
  openDrawerId = null,
  onToggleDrawer,
  popupSubpageTarget = null,
  onOpenSubpage,
  onCloseSubpage,
  onOpenRoute,
  activeGalleryId = null,
  onOpenGallery,
  onCloseGallery,
  viewMode = '3d',
  workspacePersona = 'default',
  onToggleViewMode,
  customRailItems,
  externalResumeOpen,
  onExternalResumeChange,
  isSceneReady = true,
  isChromeVisible = true,
  highlightedBehanceProjectIndex = null,
  onHoverBehanceProject,
  isNightMode = false,
  onToggleNightMode,
}) => {
  const [localResumeOpen, setLocalResumeOpen] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [localPopupTarget, setLocalPopupTarget] =
    useState<SubpagePopupTarget | null>(null);
  const [localGalleryId, setLocalGalleryId] =
    useState<GalleryCollectionId | null>(null);

  const isResumeOpen = externalResumeOpen ?? localResumeOpen;
  const setIsResumeOpen = (open: boolean) => {
    setLocalResumeOpen(open);
    onExternalResumeChange?.(open);
  };

  const handleCopyText = (key: string, value: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(value);
    }
    setCopiedField(key);
    window.setTimeout(() => {
      setCopiedField((prev) => (prev === key ? null : prev));
    }, 2000);
  };

  const activePopupTarget = popupSubpageTarget ?? localPopupTarget;
  const handleOpenSubpage = (target: SubpagePopupTarget) => {
    if (onOpenSubpage) {
      onOpenSubpage(target);
    } else {
      setLocalPopupTarget(target);
    }
  };
  const handleCloseSubpage = () => {
    if (onCloseSubpage) {
      onCloseSubpage();
    }
    setLocalPopupTarget(null);
  };

  const currentGalleryId = activeGalleryId ?? localGalleryId;
  const handleOpenGallery = (galleryId: GalleryCollectionId) => {
    if (onOpenGallery) {
      onOpenGallery(galleryId);
    } else {
      setLocalGalleryId(galleryId);
    }
  };
  const handleCloseGallery = () => {
    if (onCloseGallery) {
      onCloseGallery();
    }
    setLocalGalleryId(null);
  };

  const mappedPropGalleryId = resolveGalleryIdForTarget(
    selectedPropInfo?.propId,
  );
  const inspectedSoftwareTool = getSoftwareToolByPropId(
    selectedPropInfo?.propId,
  );

  const is3DMode = viewMode === '3d';
  const currentState = CAMERA_STATES[activeSection] ?? CAMERA_STATES[0];
  const isOverview = is3DMode && activeSection === 0 && !selectedPropInfo;
  const isMonitorView =
    is3DMode &&
    activeSection === 1 &&
    !isFreeLookActive &&
    !selectedPropInfo;
  const isIsolatedHobby =
    is3DMode &&
    activeSection >= 2 &&
    !isFreeLookActive &&
    !selectedPropInfo;

  const isSoftwareSection =
    isIsolatedHobby && currentState.id === 'software';

  const activeStation =
    is3DMode &&
    activeSection > 0 &&
    currentState.id !== 'overview' &&
    currentState.id !== 'software'
      ? HOBBY_STATION_MAP[currentState.id as HobbyId]
      : null;

  const navItems =
    customRailItems && customRailItems.length > 0
      ? customRailItems
      : CAMERA_STATES;
  const totalNavSections = navItems.length;
  const nextNavItem = navItems[activeSection + 1];
  const nextSectionLabel = nextNavItem
    ? (SHORT_NAV_LABELS[nextNavItem.id] ?? nextNavItem.name)
    : undefined;

  const scrollPromptVariant: IdleScrollPromptVariant = !is3DMode
    ? 'accessible2d'
    : isMonitorView
      ? 'monitor'
      : isIsolatedHobby
        ? 'isolated'
        : 'overview';

  const isScrollPromptPaused =
    !isSceneReady ||
    !isChromeVisible ||
    isScrollSnapActive ||
    isFreeLookActive ||
    (!is3DMode && activeSection === 0) ||
    Boolean(selectedPropInfo) ||
    Boolean(openDrawerId) ||
    isResumeOpen ||
    Boolean(activePopupTarget) ||
    Boolean(currentGalleryId);

  return (
    <div
      data-testid="portfolio-hud"
      data-chrome-visible={isChromeVisible ? 'true' : 'false'}
      aria-hidden={!isChromeVisible || undefined}
      style={{ visibility: isChromeVisible ? 'visible' : 'hidden' }}
      className={`fixed inset-0 z-20 pointer-events-none flex flex-col justify-between overflow-hidden transition-[opacity,visibility] duration-500 ease-out ${
        isChromeVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* LEFT-SIDE SCROLL & SNAP NAVIGATION RAIL ("Home", "Portfolio", "Painting", etc.) */}
      <ProgressRail
        activeSection={activeSection}
        onSelectSection={onSelectSection}
        isScrollSnapActive={isScrollSnapActive}
        isLightBackdrop={isIsolatedHobby || !is3DMode}
        isNightMode={isNightMode}
        customItems={customRailItems}
      />

      {/* IDLE MOUSE SCROLL INDICATOR (appears only when user lingers without moving to another section) */}
      <IdleScrollPrompt
        activeSection={activeSection}
        totalSections={totalNavSections}
        nextSectionLabel={nextSectionLabel}
        isPaused={isScrollPromptPaused}
        variant={scrollPromptVariant}
        isNightMode={isNightMode}
        onScrollNext={() => {
          if (is3DMode) {
            onStep(1);
          } else {
            onSelectSection(Math.min(totalNavSections - 1, activeSection + 1));
          }
        }}
      />

      {/* 1. MINIMAL TOP BAR WITH UNIFORM BUTTON HEIGHTS, [ 3D | 2D ] SEGMENTED TOGGLE & DAY/NIGHT FROSTED GLASS SURFACES */}
      <header className="w-full px-3 sm:px-10 pt-2.5 sm:pt-5 pb-1.5 sm:pb-3 flex items-center justify-between gap-2 sm:gap-4 pointer-events-auto">
        <button
          type="button"
          onClick={() => onSelectSection(0)}
          aria-label="Deen's Workspace Home"
          className={`inline-flex items-center justify-center min-h-[44px] sm:min-h-[40px] h-11 sm:h-10 px-3 sm:px-4.5 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0C636A] cursor-pointer shrink-0 rounded-lg md:backdrop-blur-md md:backdrop-saturate-150 transition-colors duration-150 md:duration-250 ${
            isNightMode
              ? 'bg-[#0C1524]/74 hover:bg-[#142238]/88 border border-white/15 ring-1 ring-white/[0.06] hover:border-[#38B6BE]/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_24px_rgba(0,0,0,0.42)]'
              : 'bg-[#F4EFE8]/90 hover:bg-white border border-white/90 ring-1 ring-[#142024]/[0.08] hover:ring-[#0C636A]/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_6px_20px_rgba(20,32,36,0.08)]'
          }`}
        >
          <span
            className={`font-sans text-[11px] sm:text-[13px] font-extrabold uppercase tracking-[0.03em] leading-none transition-colors whitespace-nowrap ${
              isNightMode
                ? 'text-[#E6EEF6] group-hover:text-[#4ED2D8]'
                : 'text-[#142024] group-hover:text-[#0C636A]'
            }`}
          >
            DEEN&apos;S WORKSPACE
          </span>
        </button>

        {/* Right Controls: [ 3D | 2D ] Segmented Pill Switch (Desktop) + Theme + Re-center + Home Icon + Roam Room Icon + Resume */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {onToggleViewMode && (
            <button
              type="button"
              role="switch"
              aria-checked={!is3DMode}
              aria-label={
                is3DMode
                  ? 'Switch to 2D Accessible View (Shortcut: M)'
                  : '3D Spatial Room (Shortcut: M)'
              }
              title={
                is3DMode
                  ? 'Switch to 2D Accessible View (Shortcut: M)'
                  : '3D Spatial Room (Shortcut: M)'
              }
              data-testid="view-mode-toggle"
              onClick={() => onToggleViewMode(is3DMode ? '2d' : '3d')}
              className={`hidden md:inline-flex items-center h-10 p-1 rounded-full backdrop-blur-md backdrop-saturate-150 select-none transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6] ${
                isNightMode
                  ? 'bg-[#0C1524]/78 border border-white/15 ring-1 ring-[#14B8A6]/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_24px_rgba(0,0,0,0.42)]'
                  : 'bg-[#F4EFE8]/92 border border-white/95 ring-1 ring-[#0F766E]/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_6px_20px_rgba(20,32,36,0.08)]'
              }`}
            >
              {(
                [
                  { id: '3d', label: '3D', title: '3D Spatial Room' },
                  {
                    id: '2d',
                    label: '2D',
                    title: 'Switch to 2D Accessible View',
                  },
                ] as const
              ).map((opt) => {
                const active = viewMode === opt.id;
                return (
                  <span
                    key={opt.id}
                    data-testid={`hud-mode-${opt.id}`}
                    title={opt.title}
                    onClick={(e) => {
                      if (!active) {
                        e.stopPropagation();
                        onToggleViewMode(opt.id);
                      }
                    }}
                    className={`inline-flex items-center justify-center h-8 px-3 rounded-full font-sans text-xs font-extrabold uppercase tracking-[0.04em] transition-all duration-200 whitespace-nowrap ${
                      active
                        ? isNightMode
                          ? 'bg-[#0F7E7B] text-white shadow-[0_0_14px_rgba(20,184,166,0.45)] ring-1 ring-[#2DD4BF]/50'
                          : 'bg-[#0F766E] text-white shadow-[0_2px_8px_rgba(15,118,110,0.32)] ring-1 ring-[#14B8A6]/40'
                        : isNightMode
                          ? 'text-[#9BB0C4] hover:text-white'
                          : 'text-[#2C3539] hover:text-[#0F766E]'
                    }`}
                  >
                    {opt.label}
                  </span>
                );
              })}
            </button>
          )}

          {onToggleNightMode && (
            <button
              type="button"
              data-testid="hud-theme-toggle-btn"
              onClick={onToggleNightMode}
              aria-label={isNightMode ? 'Switch to Day Mode' : 'Switch to Night Mode'}
              title={isNightMode ? 'Switch to Day Mode' : 'Switch to Night Mode'}
              className={`inline-flex items-center justify-center w-11 h-11 sm:w-10 sm:h-10 rounded-lg md:backdrop-blur-md md:backdrop-saturate-150 transition-colors duration-150 md:duration-250 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#0C636A] ${
                isNightMode
                  ? 'bg-[#0C1524]/74 hover:bg-[#142238]/88 text-[#42C2C9] border border-white/15 ring-1 ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_24px_rgba(0,0,0,0.42)]'
                  : 'bg-[#F4EFE8]/90 hover:bg-white text-[#0C636A] border border-white/90 ring-1 ring-[#142024]/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_6px_20px_rgba(20,32,36,0.08)]'
              }`}
            >
              {isNightMode ? (
                <Sun className="w-4 h-4" strokeWidth={1.75} />
              ) : (
                <Moon className="w-4 h-4" strokeWidth={1.75} />
              )}
            </button>
          )}

          {is3DMode && isFreeLookActive && onResetFreeLook && (
            <button
              type="button"
              onClick={onResetFreeLook}
              className={`pointer-events-auto inline-flex items-center justify-center gap-1.5 h-11 sm:h-10 px-3 sm:px-3.5 rounded-lg type-nav uppercase backdrop-blur-md backdrop-saturate-150 transition-all duration-300 cursor-pointer shrink-0 focus-visible:ring-2 focus-visible:ring-[#0C636A] ${
                isNightMode
                  ? 'bg-[#0C1524]/74 hover:bg-[#142238]/88 text-[#E6EEF6] hover:text-[#4ED2D8] border border-white/15 ring-1 ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_24px_rgba(0,0,0,0.42)]'
                  : 'bg-[#F4EFE8]/92 hover:bg-white text-[#142024] hover:text-[#0C636A] border border-white/90 ring-1 ring-[#0C636A]/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_6px_18px_rgba(20,32,36,0.08)]'
              }`}
              title="Exit inspection or snap back to station camera (Esc)"
            >
              <RotateCcw
                className={`w-4 h-4 ${isNightMode ? 'text-[#42C2C9]' : 'text-[#0C636A]'}`}
                strokeWidth={1.75}
              />
              <span className="hidden sm:inline">Re-center</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onSelectSection(0)}
            aria-label="Reset camera to desk overview"
            title="Reset camera to desk overview"
            className={`hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-lg backdrop-blur-md backdrop-saturate-150 transition-all duration-300 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#0C636A] ${
              isNightMode
                ? 'bg-[#0C1524]/74 hover:bg-[#142238]/88 text-[#E6EEF6] hover:text-[#4ED2D8] border border-white/15 ring-1 ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_24px_rgba(0,0,0,0.42)]'
                : 'bg-[#F4EFE8]/90 hover:bg-white text-[#142024] hover:text-[#0C636A] border border-white/90 ring-1 ring-[#142024]/[0.08] hover:ring-[#0C636A]/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_6px_20px_rgba(20,32,36,0.08)]'
            }`}
          >
            <House className="w-4 h-4" strokeWidth={1.75} />
          </button>

          {is3DMode && onFreeNavStep && (
            <button
              type="button"
              onClick={() => onFreeNavStep({ backward: true }, 0.12, 0)}
              aria-label="Walk around room (WASD)"
              title="Walk around room (WASD)"
              className={`inline-flex items-center justify-center w-10 h-10 rounded-lg backdrop-blur-md backdrop-saturate-150 transition-all duration-300 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#0C636A] ${
                isNightMode
                  ? 'bg-[#0C1524]/74 hover:bg-[#142238]/88 text-[#E6EEF6] hover:text-[#4ED2D8] border border-white/15 ring-1 ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_24px_rgba(0,0,0,0.42)]'
                  : 'bg-[#F4EFE8]/90 hover:bg-white text-[#142024] hover:text-[#0C636A] border border-white/90 ring-1 ring-[#142024]/[0.08] hover:ring-[#0C636A]/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_6px_20px_rgba(20,32,36,0.08)]'
              }`}
            >
              <Compass className="w-4 h-4" strokeWidth={1.75} />
            </button>
          )}

          <button
            type="button"
            data-testid="hud-resume-btn"
            onClick={() =>
              onOpenRoute
                ? onOpenRoute({ page: 'resume' })
                : setIsResumeOpen(true)
            }
            className={`inline-flex items-center justify-center min-h-[44px] sm:min-h-[40px] h-11 sm:h-10 px-3.5 sm:px-4 rounded-lg type-nav uppercase md:backdrop-blur-md md:backdrop-saturate-150 transition-colors duration-150 md:duration-250 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0C636A] whitespace-nowrap ${
              isNightMode
                ? 'bg-[#0C1524]/74 hover:bg-[#142238]/88 text-[#E6EEF6] hover:text-[#4ED2D8] border border-white/15 ring-1 ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_24px_rgba(0,0,0,0.42)]'
                : 'bg-[#F4EFE8]/90 hover:bg-white text-[#142024] hover:text-[#0C636A] border border-white/90 ring-1 ring-[#142024]/[0.08] hover:ring-[#0C636A]/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_6px_20px_rgba(20,32,36,0.08)]'
            }`}
          >
            Resume
          </button>
        </div>
      </header>

      {/* 1A. SOFTWARE & CREATIVE TOOLS SIDE INSPECTION PANEL */}
      {is3DMode && inspectedSoftwareTool && !isScrollSnapActive && (
        <SoftwareInspectionPanel
          tool={inspectedSoftwareTool}
          isNightMode={isNightMode}
          onSelectToolByPropId={(propId) => {
            onFocusPropById?.(propId);
          }}
          onClose={() => {
            onResetFreeLook?.();
          }}
        />
      )}

      {/* 1A-2. BEHANCE SHOWCASE WALL DISPLAY PREVIEW PANEL */}
      {is3DMode &&
        selectedPropInfo?.propId === 'behance-showcase' &&
        !isScrollSnapActive && (
          <BehanceShowcasePanel
            highlightedProjectIndex={highlightedBehanceProjectIndex}
            onHoverProjectIndex={onHoverBehanceProject}
            onOpenRoute={onOpenRoute}
            isNightMode={isNightMode}
            onClose={() => {
              onResetFreeLook?.();
            }}
          />
        )}

      {/* 1B. INDIVIDUAL 3D OBJECT / STATION / DRAWER DETAILS PANEL */}
      {is3DMode &&
        selectedPropInfo &&
        selectedPropInfo.propId !== 'behance-showcase' &&
        !inspectedSoftwareTool &&
        !isScrollSnapActive && (
          <PropDetailsPanel
            propInfo={selectedPropInfo}
            mappedGalleryId={mappedPropGalleryId}
            openDrawerId={openDrawerId}
            isNightMode={isNightMode}
            onFocusPropById={onFocusPropById}
            onSelectSection={onSelectSection}
            onToggleDrawer={onToggleDrawer}
            onOpenGallery={handleOpenGallery}
            onOpenSubpage={handleOpenSubpage}
            onOpenRoute={onOpenRoute}
            onOpenResume={() => setIsResumeOpen(true)}
            onClose={() => {
              onResetFreeLook?.();
            }}
          />
        )}

      {/* 2. HOME STATE (INDEX 0): EDITORIAL STUDIO INTRODUCTION (LIGHT IN DAY MODE, SMOKED OBSIDIAN GLASS IN NIGHT MODE) */}
      {isOverview && (
        <section
          aria-label="Studio introduction"
          className="w-full px-4 sm:px-6 md:pl-20 lg:pl-24 md:pr-12 pb-4 sm:pb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 pointer-events-none select-none"
        >
          <div
            className={`max-w-xl rounded-2xl backdrop-blur-lg backdrop-saturate-150 px-5 sm:px-7 py-4 sm:py-6 pointer-events-none transition-all duration-500 ${
              isNightMode
                ? 'bg-[#0A111D]/72 border border-white/15 ring-1 ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.09),0_20px_48px_rgba(0,0,0,0.52)]'
                : 'bg-[#F2EDE6]/86 border border-white/90 ring-1 ring-[#142024]/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_14px_36px_rgba(20,32,36,0.12)]'
            }`}
          >
            <p
              className={`font-sans text-xs sm:text-[13px] font-extrabold uppercase tracking-[0.04em] mb-1.5 sm:mb-2 transition-colors duration-300 ${
                isNightMode ? 'text-[#DCE6F2]' : 'text-[#142024]'
              }`}
            >
              DINESH A | GAME DESIGNER &amp; VISUAL ARTIST
            </p>
            <h1
              className={`font-sans text-2xl sm:text-4xl md:text-[40px] font-black uppercase leading-[1.06] tracking-[-0.02em] transition-colors duration-300 ${
                isNightMode ? 'text-[#F8FAFC]' : 'text-[#142024]'
              }`}
            >
              BUILDING WORLDS.
              <br />
              <span
                className={isNightMode ? 'text-[#42C2C9]' : 'text-[#0C636A]'}
              >
                DESIGNING EXPERIENCES.
              </span>
            </h1>
            <p
              className={`font-sans text-[11px] sm:text-xs font-bold uppercase tracking-[0.03em] leading-relaxed mt-2.5 sm:mt-3 max-w-lg transition-colors duration-300 ${
                isNightMode ? 'text-[#B2C2D2]' : 'text-[#243035]'
              }`}
            >
              EXPLORE MY GAME DESIGN PORTFOLIO, INTERACTIVE PROJECTS, AND VISUAL
              WORKS.
            </p>

            <div className="mt-3.5 sm:mt-4 flex flex-wrap items-center gap-2.5 sm:gap-3 pointer-events-auto">
              <button
                type="button"
                onClick={() => {
                  onInteractWithMonitor();
                  onSelectSection(1);
                }}
                className={`inline-flex items-center justify-center gap-2 rounded-lg backdrop-blur-md backdrop-saturate-150 type-nav uppercase px-4 sm:px-5 h-10 sm:h-11 transition-all duration-200 cursor-pointer ${
                  isNightMode
                    ? 'bg-[#0D6268]/78 hover:bg-[#127C84]/88 text-[#F0FDFA] border border-[#38B6BE]/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_6px_20px_rgba(13,98,104,0.38)]'
                    : 'bg-[#095C63] hover:bg-[#0D6E76] text-[#FAF8F5] border border-[#07474D]/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_14px_rgba(9,92,99,0.24)]'
                }`}
              >
                <span>EXPLORE PORTFOLIO</span>
                <ArrowUpRight className="w-[18px] h-[18px]" strokeWidth={1.75} />
              </button>

              <button
                type="button"
                onClick={() =>
                  handleOpenSubpage({
                    url: resumeProfile.links.gameDesignWork,
                    title: 'Deen Designs | Game Design & Visual Portfolio',
                  })
                }
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 sm:px-4 h-10 sm:h-11 backdrop-blur-md backdrop-saturate-150 type-nav uppercase transition-all duration-200 cursor-pointer ${
                  isNightMode
                    ? 'bg-white/[0.06] hover:bg-white/[0.13] border border-white/20 hover:border-[#42C2C9]/60 text-[#E6EEF6] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_6px_18px_rgba(0,0,0,0.3)]'
                    : 'bg-[#F7F4EE]/95 hover:bg-white border border-[#142024]/35 hover:border-[#0C636A]/60 text-[#142024] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_4px_12px_rgba(20,32,36,0.06)]'
                }`}
              >
                <span>DEENDESIGNS.IN</span>
                <ArrowUpRight
                  className={`w-4 h-4 ${isNightMode ? 'text-[#E6EEF6]' : 'text-[#142024]'}`}
                  strokeWidth={1.75}
                />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 3. MONITOR STATE (INDEX 1): EDGE-TO-EDGE FULL RESOLUTION MONITOR SCREEN + 5% TV SCANLINES */}
      <EdgeToEdgeMonitorScreen
        isActive={isMonitorView}
        hoveredProjectIndex={hoveredMonitorProjectIndex}
        onHoverProject={onHoverMonitorProject}
        onOpenSubpage={handleOpenSubpage}
        onStepSection={onStep}
        workspacePersona={workspacePersona}
      />

      {/* 3B. FREE-ROAM BANNER WHEN EXPLORING THE ROOM FROM A SNAPPED SECTION */}
      {activeSection >= 2 &&
        isFreeLookActive &&
        !selectedPropInfo &&
        (activeStation || currentState.id === 'software') && (
          <section
            aria-label="Room free roam active"
            className="w-full px-5 md:pl-44 md:pr-12 pb-7 flex flex-wrap items-center justify-between gap-4 pointer-events-none"
          >
            <div
              className={`pointer-events-auto flex flex-wrap items-center gap-3 rounded-md backdrop-blur-md backdrop-saturate-150 px-4 py-2 border transition-colors ${
                isNightMode
                  ? 'bg-[#0C1524]/84 border-white/15 ring-1 ring-[#42C2C9]/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_22px_rgba(0,0,0,0.45)]'
                  : 'bg-white/72 border-white/85 ring-1 ring-[#1C1B18]/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_6px_18px_rgba(28,25,22,0.08)]'
              }`}
            >
              <span
                className={`type-project-title ${
                  isNightMode ? 'text-[#F1F5F9]' : 'text-[#1C1B18]'
                }`}
              >
                Free Roam
              </span>
            </div>
            {onResetFreeLook && (
              <button
                type="button"
                onClick={onResetFreeLook}
                className={`pointer-events-auto inline-flex items-center gap-2 rounded-md px-5 py-2.5 backdrop-blur-md backdrop-saturate-150 border type-nav uppercase transition-colors cursor-pointer shadow-sm ${
                  isNightMode
                    ? 'bg-[#0F7E7B]/90 hover:bg-[#139692] border-[#42C2C9]/45 text-[#F0FDFA]'
                    : 'bg-[#1C1B18]/88 hover:bg-[#2E2620]/95 border-[#1C1B18]/15 text-[#FAF7F2]'
                }`}
              >
                <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
                <span>Return to {currentState.shortLabel}</span>
              </button>
            )}
          </section>
        )}

      {/* 3C. SOFTWARE & CREATIVE TOOLS SNAPPED SECTION PANEL */}
      {isSoftwareSection && (
        <section
          aria-label={currentState.name}
          data-testid="software-section-panel"
          className="flex-1 w-full px-3 sm:px-5 md:px-10 lg:px-12 pb-3 sm:pb-5 md:pb-8 pt-2 flex flex-col justify-end md:justify-center items-center md:items-end pointer-events-none"
        >
          <div
            data-touch-scroll="true"
            className={`w-full md:w-1/2 max-w-xl md:max-w-none max-h-[44vh] md:max-h-[82vh] overflow-y-auto editorial-scroll rounded-xl backdrop-blur-lg backdrop-saturate-150 p-4 sm:p-7 lg:p-9 pointer-events-auto transition-colors duration-300 ${
              isNightMode
                ? 'bg-[#0B1320]/86 border border-white/15 ring-1 ring-[#42C2C9]/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_50px_rgba(0,0,0,0.55)] text-[#F1F5F9]'
                : 'bg-white/78 border border-white/85 ring-1 ring-[#1C1B18]/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_14px_36px_rgba(28,25,22,0.08)]'
            }`}
          >
            <p
              className={`type-meta mb-2 ${
                isNightMode ? 'text-[#D8B67A]' : 'text-[#8C6432]'
              }`}
            >
              {currentState.categoryMeta}
            </p>
            <h1
              className={`type-station-heading ${
                isNightMode ? 'text-[#F8FAFC]' : 'text-[#1C1B18]'
              }`}
            >
              {currentState.name}
            </h1>
            <p
              className={`type-secondary-heading mt-2 sm:mt-2.5 ${
                isNightMode ? 'text-[#42C2C9]' : 'text-[#6E4F37]'
              }`}
            >
              {currentState.tagline}
            </p>
            <p
              className={`type-body mt-2.5 sm:mt-3.5 max-w-[60ch] ${
                isNightMode ? 'text-[#C6D5E4]' : 'text-[#36332E]'
              }`}
            >
              {currentState.description}
            </p>

            {/* 6-Category Verified Tool Stack (click any tool to zoom straight into its 3D badge) */}
            <div
              className={`mt-4 sm:mt-5 pt-4 border-t grid grid-cols-1 sm:grid-cols-2 gap-3.5 ${
                isNightMode ? 'border-white/12' : 'border-[#DFD5C5]/85'
              }`}
            >
              {SOFTWARE_CATEGORIES.map((cat, idx) => {
                const tools = getSoftwareToolsByCategory(cat.id);
                return (
                  <div
                    key={cat.id}
                    className={`rounded-lg border px-3.5 py-3 ${
                      isNightMode
                        ? 'bg-[#121F32]/85 border-white/10'
                        : 'bg-[#F7F3EC]/85 border-[#E3D9C8]'
                    }`}
                  >
                    <div
                      className={`flex items-center gap-1.5 text-[10px] font-mono font-semibold uppercase tracking-[0.08em] mb-2 ${
                        isNightMode ? 'text-[#9FB2C6]' : 'text-[#7A6347]'
                      }`}
                    >
                      <span
                        className={
                          isNightMode ? 'text-[#42C2C9]' : 'text-[#9E7238]'
                        }
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span
                        aria-hidden="true"
                        className={isNightMode ? 'text-white/25' : 'text-[#C7B8A1]'}
                      >
                        |
                      </span>
                      <span className="truncate">{cat.label}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {tools.map((tool) => (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() =>
                            onFocusPropById?.(getSoftwarePropId(tool.id))
                          }
                          className={`group inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 border text-xs font-semibold transition-colors cursor-pointer shadow-2xs ${
                            isNightMode
                              ? 'bg-white/[0.07] hover:bg-[#0F7E7B] border-white/14 hover:border-[#42C2C9]/60 text-[#EAF1F8] hover:text-white'
                              : 'bg-white hover:bg-[#095C63] border-[#DDD2C0] hover:border-[#095C63] text-[#1C1B18] hover:text-[#FAF8F5]'
                          }`}
                        >
                          {tool.svgPath && (
                            <img
                              src={tool.svgPath}
                              alt=""
                              aria-hidden="true"
                              className="w-3.5 h-3.5 object-contain shrink-0"
                              style={
                                isNightMode && tool.useLightMonochromeVariant
                                  ? { filter: 'invert(100%)' }
                                  : undefined
                              }
                            />
                          )}
                          <span>{tool.shortLabel}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Navigation & Scroll Wheel Indicator Row */}
            <div
              className={`mt-4 sm:mt-6 pt-3 sm:pt-4 border-t flex flex-wrap items-center justify-between gap-3 sm:gap-4 ${
                isNightMode ? 'border-white/12' : 'border-[#DFD5C5]/85'
              }`}
            >
              <div className="flex flex-wrap items-center gap-3.5 sm:gap-5">
                <button
                  type="button"
                  onClick={() => onStep(-1)}
                  aria-label="Back"
                  title="Back"
                  className={`inline-flex items-center justify-center rounded-md p-1.5 -ml-1.5 transition-colors cursor-pointer min-h-[36px] ${
                    isNightMode
                      ? 'text-[#DCE7F2] hover:bg-white/10 hover:text-[#5EEAD4]'
                      : 'text-[#1C1B18] hover:bg-[#F0EAE0]/80 hover:text-[#6E4F37]'
                  }`}
                >
                  <ArrowLeft className="w-[18px] h-[18px]" strokeWidth={1.75} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const firstTool = getActiveSoftwareTools()[0];
                    if (firstTool) {
                      onFocusPropById?.(getSoftwarePropId(firstTool.id));
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 type-nav uppercase transition-colors min-h-[38px] cursor-pointer ${
                    isNightMode
                      ? 'text-[#42C2C9] hover:text-[#F8FAFC]'
                      : 'text-[#095C63] hover:text-[#1C1B18]'
                  }`}
                >
                  <span>Inspect Badges Close-Up</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>

              <InlineScrollCue
                isNightMode={isNightMode}
                label="Next"
                onNext={() => onStep(1)}
              />
            </div>
          </div>
        </section>
      )}

      {/* 4. ISOLATED 3D OBJECT VIEW (NON-MONITOR HOBBIES):
             - Desktop: 3D Object framed between left section title rail and right 50% description card.
             - Mobile: 3D Object centered in the upper 52% viewport above a compact bottom sheet. */}
      {isIsolatedHobby && activeStation && (
        <section
          aria-label={activeStation.name}
          className="flex-1 w-full px-3 sm:px-5 md:px-10 lg:px-12 pb-3 sm:pb-5 md:pb-8 pt-2 flex flex-col justify-end md:justify-center items-center md:items-end pointer-events-none"
        >
          <div
            data-touch-scroll="true"
            className={`w-full md:w-1/2 max-w-xl md:max-w-none max-h-[44vh] md:max-h-[82vh] overflow-y-auto editorial-scroll rounded-xl backdrop-blur-lg backdrop-saturate-150 p-4 sm:p-7 lg:p-10 pointer-events-auto transition-colors duration-300 ${
              activeStation.id === 'contact'
                ? isNightMode
                  ? 'bg-[#091822]/92 border border-[#42C2C9]/40 ring-1 ring-[#42C2C9]/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_52px_rgba(0,0,0,0.58)] text-[#F1F5F9]'
                  : 'bg-white/95 border-2 border-[#2EC4B6]/65 ring-1 ring-[#0D9494]/20 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_16px_42px_rgba(13,148,148,0.14)]'
                : isNightMode
                  ? 'bg-[#0B1320]/86 border border-white/15 ring-1 ring-[#42C2C9]/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_50px_rgba(0,0,0,0.55)] text-[#F1F5F9]'
                  : 'bg-white/72 border border-white/85 ring-1 ring-[#1C1B18]/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_14px_36px_rgba(28,25,22,0.08)]'
            }`}
          >
            {/* Station Category Metadata */}
            <p
              className={`type-meta mb-2 ${
                activeStation.id === 'contact'
                  ? isNightMode
                    ? 'text-[#42C2C9] font-bold'
                    : 'text-[#0D9494] font-bold'
                  : isNightMode
                    ? 'text-[#D8B67A]'
                    : 'text-[#6E4F37]'
              }`}
            >
              {activeStation.categoryMeta}
            </p>

            {/* Station Display Heading (42px desktop / 30px mobile, weight 700) */}
            <h1
              className={`type-station-heading ${
                isNightMode
                  ? 'text-[#F8FAFC]'
                  : activeStation.id === 'contact'
                    ? 'text-[#0A2E30]'
                    : 'text-[#1C1B18]'
              }`}
            >
              {activeStation.name}
            </h1>

            {/* Secondary Editorial Subheading (26px desktop / 21px mobile, weight 600) */}
            <p
              className={`type-secondary-heading mt-2 sm:mt-3 ${
                activeStation.id === 'contact'
                  ? isNightMode
                    ? 'text-[#42C2C9]'
                    : 'text-[#0D9494]'
                  : isNightMode
                    ? 'text-[#42C2C9]'
                    : 'text-[#6E4F37]'
              }`}
            >
              {activeStation.tagline}
            </p>

            {/* Primary Editorial Body Copy */}
            <p
              className={`type-body mt-3 sm:mt-4 max-w-[60ch] ${
                isNightMode
                  ? 'text-[#C6D5E4]'
                  : activeStation.id === 'contact'
                    ? 'text-[#1F4A4C]'
                    : 'text-[#36332E]'
              }`}
            >
              {activeStation.description}
            </p>

            {/* CONTACT NUMBER, MAIL ID & SOCIALS SECTION (FOR CONTACT ENVELOPE STATION) */}
            {activeStation.id === 'contact' && (
              <div
                data-testid="contact-station-details"
                className={`mt-5 sm:mt-6 pt-4 sm:pt-5 border-t space-y-3.5 ${
                  isNightMode ? 'border-[#42C2C9]/22' : 'border-[#BCECE9]'
                }`}
              >
                {/* 1. Contact Number Card */}
                <div
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                    isNightMode
                      ? 'bg-[#0F2230]/90 border-[#42C2C9]/30'
                      : 'bg-[#F2FBFB] border-[#2EC4B6]/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#0D9494] text-white shrink-0 shadow-sm">
                      <Phone className="w-4 h-4" strokeWidth={2} />
                    </span>
                    <div>
                      <div
                        className={`type-meta ${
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
                        className={`text-left cursor-pointer font-sans text-base sm:text-lg font-extrabold tracking-tight transition-colors ${
                          isNightMode
                            ? 'text-[#F8FAFC] hover:text-[#5EEAD4]'
                            : 'text-[#0A2E30] hover:text-[#0D9494]'
                        }`}
                      >
                        {contactDetails.phoneDisplay}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyText('phone', contactDetails.phone)
                      }
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 border type-nav uppercase transition-colors cursor-pointer ${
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
                      className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 bg-[#0D9494] hover:bg-[#0B7A75] text-white type-nav uppercase transition-colors cursor-pointer shadow-sm"
                    >
                      <span>Call</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* 2. Mail ID Card (Primary + Academic NID Mail) */}
                <div
                  className={`rounded-xl border px-4 py-3 space-y-2.5 ${
                    isNightMode
                      ? 'bg-[#0F2230]/90 border-[#42C2C9]/30'
                      : 'bg-[#F2FBFB] border-[#2EC4B6]/60'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#0D9494] text-white shrink-0 shadow-sm">
                        <Mail className="w-4 h-4" strokeWidth={2} />
                      </span>
                      <div className="min-w-0">
                        <div
                          className={`type-meta ${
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
                          className={`block truncate text-left cursor-pointer font-sans text-sm sm:text-base font-extrabold transition-colors ${
                            isNightMode
                              ? 'text-[#F8FAFC] hover:text-[#5EEAD4]'
                              : 'text-[#0A2E30] hover:text-[#0D9494]'
                          }`}
                        >
                          {contactDetails.email}
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText('email', contactDetails.email)
                        }
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 border type-nav uppercase transition-colors cursor-pointer ${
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
                        onClick={() => openProtectedMail(contactDetails.email)}
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 bg-[#0D9494] hover:bg-[#0B7A75] text-white type-nav uppercase transition-colors cursor-pointer shadow-sm"
                      >
                        <span>Mail</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div
                    className={`pt-2 border-t flex flex-wrap items-center justify-between gap-2 pl-12 ${
                      isNightMode
                        ? 'border-[#42C2C9]/20'
                        : 'border-[#BCECE9]/80'
                    }`}
                  >
                    <div className="min-w-0">
                      <span
                        className={`type-meta mr-2 ${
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
                        className={`text-left cursor-pointer font-sans text-xs sm:text-sm font-bold transition-colors ${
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
                      onClick={() =>
                        handleCopyText(
                          'academicEmail',
                          contactDetails.academicEmail,
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 border text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        isNightMode
                          ? 'bg-white/[0.07] hover:bg-white/[0.14] border-[#42C2C9]/40 text-[#E6F8F8]'
                          : 'bg-white hover:bg-[#E6FAFA] border-[#2EC4B6]/80 text-[#0B7A75]'
                      }`}
                    >
                      {copiedField === 'academicEmail' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                {/* 3. Socials & Links Grid */}
                <div className="pt-1">
                  <div
                    className={`type-meta font-bold mb-2 ${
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
                        className={`group inline-flex items-center gap-2 rounded-lg px-3.5 py-2 border transition-all duration-200 shadow-xs ${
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
                        <span className="font-sans text-xs font-extrabold uppercase tracking-wider">
                          {social.label}
                        </span>
                        <span
                          className={`font-sans text-xs font-medium transition-colors ${
                            isNightMode
                              ? 'text-[#9FB2C6] group-hover:text-[#E6FAFA]'
                              : 'text-[#0D9494] group-hover:text-[#E6FAFA]'
                          }`}
                        >
                          {social.handle}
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
                {onOpenRoute && (
                  <div
                    className={`pt-2 border-t flex items-center justify-end ${
                      isNightMode ? 'border-[#42C2C9]/20' : 'border-[#BCECE9]/80'
                    }`}
                  >
                    <button
                      type="button"
                      data-testid="hud-open-contact-page-btn"
                      onClick={() => onOpenRoute({ page: 'contact' })}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 type-nav uppercase transition-colors cursor-pointer ${
                        isNightMode
                          ? 'bg-[#0F7E7B] hover:bg-[#139692] text-[#F0FDFA]'
                          : 'bg-[#0D9494] hover:bg-[#0B7A75] text-white'
                      }`}
                    >
                      <span>Open Contact Page</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Project Links (open in Popup Subpage) */}
            {activeStation.projects.length > 0 && (
              <div
                className={`mt-4 sm:mt-6 pt-3.5 sm:pt-5 border-t flex flex-wrap items-center gap-x-5 sm:gap-x-7 gap-y-2.5 ${
                  isNightMode ? 'border-white/12' : 'border-[#DFD5C5]/85'
                }`}
              >
                {activeStation.projects.slice(0, 3).map((proj) => (
                  <button
                    key={proj.title}
                    type="button"
                    onClick={() =>
                      handleOpenSubpage({
                        url: proj.url,
                        title: proj.title,
                      })
                    }
                    className={`group inline-flex items-center gap-1.5 type-project-title transition-colors cursor-pointer text-left ${
                      isNightMode
                        ? 'text-[#F1F5F9] hover:text-[#5EEAD4]'
                        : 'text-[#1C1B18] hover:text-[#6E4F37]'
                    }`}
                  >
                    <span>{proj.title}</span>
                    <ArrowUpRight
                      className={`w-[18px] h-[18px] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                        isNightMode
                          ? 'text-[#42C2C9] group-hover:text-[#F8FAFC]'
                          : 'text-[#6E4F37] group-hover:text-[#1C1B18]'
                      }`}
                      strokeWidth={1.75}
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Primary Visual Arts Gallery Triggers for Painting (Canvas), Digital Painting (iPad), and Photography (Camera) */}
            {(activeStation.id === 'painting' ||
              activeStation.id === 'digitalpainting' ||
              activeStation.id === 'photography') && (
              <div
                className={`mt-4 sm:mt-6 pt-3.5 sm:pt-5 border-t flex flex-wrap items-center gap-3 ${
                  isNightMode ? 'border-white/12' : 'border-[#DFD5C5]/85'
                }`}
              >
                {activeStation.id === 'painting' && (
                  <button
                    type="button"
                    data-testid="station-open-painting-gallery-btn"
                    onClick={() => handleOpenGallery('painting')}
                    className={`inline-flex items-center gap-2 rounded-lg type-nav uppercase px-4 py-2.5 border transition-colors cursor-pointer shadow-sm ${
                      isNightMode
                        ? 'bg-[#0F7E7B] hover:bg-[#139692] text-[#F0FDFA] border-[#42C2C9]/45'
                        : 'bg-[#095C63] hover:bg-[#0D6E76] text-[#FAF8F5] border-[#07474D]/30'
                    }`}
                  >
                    <span>
                      {GALLERY_COLLECTIONS.painting.comingSoon
                        ? 'Painting Gallery · Coming Soon'
                        : 'Open Painting Gallery'}
                    </span>
                    <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                )}
                {activeStation.id === 'digitalpainting' && (
                  <button
                    type="button"
                    data-testid="station-open-digital-painting-gallery-btn"
                    onClick={() => handleOpenGallery('digital-painting')}
                    className={`inline-flex items-center gap-2 rounded-lg type-nav uppercase px-4 py-2.5 border transition-colors cursor-pointer shadow-sm ${
                      isNightMode
                        ? 'bg-[#0F7E7B] hover:bg-[#139692] text-[#F0FDFA] border-[#42C2C9]/45'
                        : 'bg-[#095C63] hover:bg-[#0D6E76] text-[#FAF8F5] border-[#07474D]/30'
                    }`}
                  >
                    <span>Open Digital Painting Gallery</span>
                    <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                )}
                {activeStation.id === 'photography' && (
                  <button
                    type="button"
                    data-testid="station-open-photography-gallery-btn"
                    onClick={() => handleOpenGallery('photography')}
                    className={`inline-flex items-center gap-2 rounded-lg type-nav uppercase px-4 py-2.5 border transition-colors cursor-pointer shadow-sm ${
                      isNightMode
                        ? 'bg-[#0F7E7B] hover:bg-[#139692] text-[#F0FDFA] border-[#42C2C9]/45'
                        : 'bg-[#095C63] hover:bg-[#0D6E76] text-[#FAF8F5] border-[#07474D]/30'
                    }`}
                  >
                    <span>
                      {GALLERY_COLLECTIONS.photography.comingSoon
                        ? 'Photography Gallery · Coming Soon'
                        : 'Open Photography Gallery'}
                    </span>
                    <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                )}
              </div>
            )}

            {/* Navigation & Scroll Wheel Indicator Row */}
            <div
              className={`mt-4 sm:mt-7 pt-3 sm:pt-4 border-t flex flex-wrap items-center justify-between gap-3 sm:gap-4 ${
                activeStation.id === 'contact'
                  ? isNightMode
                    ? 'border-[#42C2C9]/22'
                    : 'border-[#BCECE9]'
                  : isNightMode
                    ? 'border-white/12'
                    : 'border-[#DFD5C5]/85'
              }`}
            >
              <div className="flex flex-wrap items-center gap-3.5 sm:gap-5">
                <button
                  type="button"
                  onClick={() => onStep(-1)}
                  aria-label="Back"
                  title="Back"
                  className={`inline-flex items-center justify-center rounded-md p-1.5 -ml-1.5 transition-colors cursor-pointer min-h-[36px] ${
                    isNightMode
                      ? 'text-[#DCE7F2] hover:bg-white/10 hover:text-[#5EEAD4]'
                      : activeStation.id === 'contact'
                        ? 'text-[#0A2E30] hover:bg-[#E6FAFA] hover:text-[#0D9494]'
                        : 'text-[#1C1B18] hover:bg-[#F0EAE0]/80 hover:text-[#6E4F37]'
                  }`}
                >
                  <ArrowLeft className="w-[18px] h-[18px]" strokeWidth={1.75} />
                </button>

                {activeStation.id === 'contact' ? (
                  <button
                    type="button"
                    onClick={() => onSelectSection(0)}
                    className={`inline-flex items-center gap-1.5 type-nav uppercase transition-colors min-h-[38px] cursor-pointer ${
                      isNightMode
                        ? 'text-[#42C2C9] hover:text-[#F8FAFC]'
                        : 'text-[#0D9494] hover:text-[#0A2E30]'
                    }`}
                  >
                    <span>Back to Workspace Overview</span>
                    <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const stationGal = resolveGalleryIdForTarget(
                        activeStation.id,
                      );
                      if (stationGal) {
                        handleOpenGallery(stationGal);
                      } else {
                        handleOpenSubpage({
                          url: activeStation.url,
                          title: `${activeStation.name} | Subpage`,
                        });
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 type-nav uppercase transition-colors min-h-[38px] cursor-pointer ${
                      isNightMode
                        ? 'text-[#42C2C9] hover:text-[#F8FAFC]'
                        : 'text-[#6E4F37] hover:text-[#1C1B18]'
                    }`}
                  >
                    <span>
                      {activeStation.id === 'painting'
                        ? 'Open Painting Gallery'
                        : activeStation.id === 'digitalpainting'
                          ? 'Open Digital Painting Gallery'
                          : activeStation.id === 'photography'
                            ? 'Open Photography Gallery'
                            : 'Open Archive'}
                    </span>
                    <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                )}
              </div>

              {activeStation.id !== 'contact' && (
                <InlineScrollCue
                  isNightMode={isNightMode}
                  label="Next"
                  onNext={() => onStep(1)}
                />
              )}
            </div>
          </div>
        </section>
      )}

      {/* 5. RESUME & CREDENTIALS OVERLAY */}
      {isResumeOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dinesh A Resume & Credentials"
          className={`fixed inset-0 z-50 pointer-events-auto backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto ${
            isNightMode ? 'bg-[#030711]/78' : 'bg-[#1C1B18]/65'
          }`}
        >
          <div
            className={`max-w-3xl w-full rounded-xl backdrop-blur-xl backdrop-saturate-150 border p-6 sm:p-10 max-h-[90vh] overflow-y-auto editorial-scroll transition-colors ${
              isNightMode
                ? 'bg-[#0B1424]/95 text-[#F1F5F9] border-white/15 ring-1 ring-[#42C2C9]/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_24px_64px_rgba(0,0,0,0.68)]'
                : 'bg-white/88 text-[#1C1B18] border-white/90 ring-1 ring-[#1C1B18]/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_24px_60px_rgba(0,0,0,0.22)]'
            }`}
          >
            <div
              className={`flex items-start justify-between gap-4 pb-6 border-b ${
                isNightMode ? 'border-white/12' : 'border-[#DFD5C5]'
              }`}
            >
              <div>
                <p
                  className={`type-meta ${
                    isNightMode ? 'text-[#42C2C9]' : 'text-[#6E4F37]'
                  }`}
                >
                  Curriculum Vitae
                </p>
                <h2
                  className={`type-station-heading mt-1 ${
                    isNightMode ? 'text-[#F8FAFC]' : 'text-[#1C1B18]'
                  }`}
                >
                  {resumeProfile.name}
                </h2>
                <p
                  className={`type-support mt-1 ${
                    isNightMode ? 'text-[#A8BACB]' : 'text-[#4A453E]'
                  }`}
                >
                  {resumeProfile.title} · {resumeProfile.subheadline}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsResumeOpen(false)}
                aria-label="Close resume"
                className={`rounded-md p-2 transition-colors cursor-pointer ${
                  isNightMode
                    ? 'text-[#9FB2C6] hover:bg-white/10 hover:text-white'
                    : 'text-[#4A453E] hover:bg-[#F0EAE0]/80 hover:text-[#1C1B18]'
                }`}
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-6">
              <div>
                <h3
                  className={`type-meta mb-3 ${
                    isNightMode ? 'text-[#D8B67A]' : 'text-[#6E4F37]'
                  }`}
                >
                  Experience
                </h3>
                <div className="space-y-4">
                  {experienceEntries.map((exp) => (
                    <div key={exp.id}>
                      <div
                        className={`type-project-title ${
                          isNightMode ? 'text-[#F8FAFC]' : 'text-[#1C1B18]'
                        }`}
                      >
                        {exp.role} · {exp.organization}
                      </div>
                      <div
                        className={`type-meta mt-0.5 ${
                          isNightMode ? 'text-[#42C2C9]' : 'text-[#6E4F37]'
                        }`}
                      >
                        {exp.periodLabel}
                      </div>
                      <p
                        className={`type-support mt-1 ${
                          isNightMode ? 'text-[#C6D5E4]' : 'text-[#36332E]'
                        }`}
                      >
                        {exp.highlights[0]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3
                  className={`type-meta mb-3 ${
                    isNightMode ? 'text-[#D8B67A]' : 'text-[#6E4F37]'
                  }`}
                >
                  Education
                </h3>
                <div className="space-y-3 mb-6">
                  {educationEntries.map((edu) => (
                    <div key={edu.id}>
                      <div
                        className={`type-project-title ${
                          isNightMode ? 'text-[#F8FAFC]' : 'text-[#1C1B18]'
                        }`}
                      >
                        {edu.qualification}
                      </div>
                      <div
                        className={`type-support ${
                          isNightMode ? 'text-[#A8BACB]' : 'text-[#4A453E]'
                        }`}
                      >
                        {edu.institution} ({edu.startDate} to {edu.endDate})
                      </div>
                      {(edu.distinction || edu.result) && (
                        <div
                          className={`type-meta mt-0.5 ${
                            isNightMode ? 'text-[#42C2C9]' : 'text-[#6E4F37]'
                          }`}
                        >
                          {[edu.distinction, edu.result].filter(Boolean).join(' · ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <h3
                  className={`type-meta mb-2 ${
                    isNightMode ? 'text-[#D8B67A]' : 'text-[#6E4F37]'
                  }`}
                >
                  Certifications &amp; Skills
                </h3>
                <div className="space-y-2 mb-4">
                  {certificationEntries.map((cert) => (
                    <div
                      key={cert.id}
                      className={`flex items-center gap-2.5 type-support ${
                        isNightMode ? 'text-[#DCE7F2]' : 'text-[#1C1B18]'
                      }`}
                    >
                      {cert.logoUrl && (
                        <img
                          src={cert.logoUrl}
                          alt={cert.brand}
                          className="w-4 h-4 object-contain shrink-0"
                        />
                      )}
                      <div>
                        <span className="font-semibold">{cert.brand}:</span>{' '}
                        {cert.title}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {resumeSkills
                    .flatMap((g) => g.items)
                    .map((skill) => (
                      <span
                        key={skill}
                        className={`type-meta rounded-md px-2.5 py-1 backdrop-blur-sm border ${
                          isNightMode
                            ? 'bg-white/[0.06] border-white/14 text-[#DCE7F2]'
                            : 'bg-[#F3EFE7]/75 border-[#DFD5C5] text-[#1C1B18]'
                        }`}
                      >
                        {skill}
                      </span>
                    ))}
                </div>
              </div>
            </div>

            <div
              className={`pt-4 border-t flex flex-wrap items-center justify-between gap-3 ${
                isNightMode ? 'border-white/12' : 'border-[#DFD5C5]'
              }`}
            >
              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={() => {
                    setIsResumeOpen(false);
                    handleOpenSubpage({
                      title: 'Deen Designs | Full Portfolio',
                      url: resumeProfile.links.portfolioHome,
                      subtitle: 'Dinesh A | Game Designer & Visual Artist',
                    });
                  }}
                  className={`inline-flex items-center gap-1 type-nav transition-colors cursor-pointer ${
                    isNightMode
                      ? 'text-[#42C2C9] hover:text-[#F8FAFC]'
                      : 'text-[#6E4F37] hover:text-[#1C1B18]'
                  }`}
                >
                  <span>deendesigns.in</span>
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
                <a
                  href={resumeProfile.links.githubRepo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 type-nav transition-colors ${
                    isNightMode
                      ? 'text-[#DCE7F2] hover:text-[#42C2C9]'
                      : 'text-[#1C1B18] hover:text-[#6E4F37]'
                  }`}
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </a>
              </div>
              <button
                type="button"
                onClick={() => setIsResumeOpen(false)}
                className={`rounded-md px-4 py-2 type-nav uppercase transition-colors cursor-pointer ${
                  isNightMode
                    ? 'bg-[#0F7E7B] hover:bg-[#139692] text-[#F0FDFA] border border-[#42C2C9]/45'
                    : 'bg-[#1C1B18]/88 hover:bg-[#2E2620]/95 text-[#FAF7F2]'
                }`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. POPUP SUBPAGE MODAL FOR ALL PROJECT & PORTFOLIO WEBSITES */}
      <SubpagePopupModal
        target={activePopupTarget}
        onClose={handleCloseSubpage}
        onSelectTarget={handleOpenSubpage}
      />

      {/* 7. VISUAL ARTS KINETIC LOOP GALLERY MODAL (Painting, Digital Painting & Photography) */}
      <VisualArtsGalleryModal
        activeGalleryId={currentGalleryId}
        isNightMode={isNightMode}
        onSelectGallery={handleOpenGallery}
        onClose={handleCloseGallery}
      />
    </div>
  );
};
