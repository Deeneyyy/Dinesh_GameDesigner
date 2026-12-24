import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  X,
} from 'lucide-react';
import {
  PORTFOLIO_GAME_DESIGN_URL,
  PORTFOLIO_VISUAL_DESIGN_URL,
  PortfolioProject,
  allOsProjects,
  featuredProjects,
  findProjectBySlug,
  visualsFeaturedProjects,
} from '../content/featuredProjects';
import { WorkspacePersona } from '../routing/portfolioRoutes';
import { AdaptiveFeaturedGrid } from './AdaptiveFeaturedGrid';

export type SubpagePopupTarget = {
  url: string;
  title?: string;
  subtitle?: string;
  project?: PortfolioProject | null;
};

/**
 * Resolves a URL (e.g. `https://deendesigns.in/pro-football.html`) to a matching `PortfolioProject` if one exists.
 */
export function resolveProjectFromUrl(
  url: string,
): PortfolioProject | null {
  if (!url) return null;
  const cleanUrl = url.split('?')[0].split('#')[0].toLowerCase();
  const matchByUrl = allOsProjects.find(
    (p) => p.url.toLowerCase() === cleanUrl,
  );
  if (matchByUrl) return matchByUrl;

  const filePart = cleanUrl.split('/').pop()?.replace(/\.html$/i, '') ?? '';
  return findProjectBySlug(filePart);
}

type EdgeToEdgeMonitorScreenProps = {
  isActive: boolean;
  hoveredProjectIndex: number | null;
  onHoverProject: (index: number | null) => void;
  onOpenSubpage: (target: SubpagePopupTarget) => void;
  onStepSection: (delta: number) => void;
  workspacePersona?: WorkspacePersona;
};

/**
 * Full-viewport Edge-to-Edge Monitor Display that matches the user's exact screen resolution
 * when scrolled to the Monitor section (`activeSection === 1`), featuring:
 * - Subtle 5% opacity horizontal TV scanline & CRT screen overlay
 * - Authentic GitHub cover thumbnails (`Deeneyyy/Dinesh_GameDesigner`) with minimal text
 * - Instant click-to-open Popup Subpage modal for every project and portfolio page
 */
export const EdgeToEdgeMonitorScreen: React.FC<
  EdgeToEdgeMonitorScreenProps
> = ({
  isActive,
  hoveredProjectIndex,
  onHoverProject,
  onOpenSubpage,
  onStepSection,
  workspacePersona = 'default',
}) => {
  const curatedFeatured =
    workspacePersona === 'visuals' ? visualsFeaturedProjects : featuredProjects;
  const [filterMode, setFilterMode] = useState<'featured' | 'all'>('featured');
  const [transitionPhase, setTransitionPhase] = useState<
    'hidden' | 'entering' | 'docked' | 'exiting'
  >(isActive ? 'docked' : 'hidden');

  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    let timer: number | undefined;

    if (isActive) {
      // Keep the 2D screen invisible while the 3D camera zooms across the desk and into
      // the physical 3D monitor (0..940ms), then trigger a fast 300ms inside-monitor lock-in
      // at the very last moment as the 3D monitor bezel crosses the edges of the viewport.
      setTransitionPhase('entering');
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setTransitionPhase('docked');
        });
      });
    } else {
      setTransitionPhase((prev) => {
        if (prev === 'hidden') return 'hidden';
        return 'exiting';
      });
      timer = window.setTimeout(() => {
        setTransitionPhase('hidden');
      }, 240);
    }

    return () => {
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [isActive]);

  if (transitionPhase === 'hidden') return null;

  const displayedProjects =
    filterMode === 'featured' ? curatedFeatured : allOsProjects;

  const isDocked = transitionPhase === 'docked';
  const isExiting = transitionPhase === 'exiting';

  return (
    <section
      data-testid="edge-to-edge-monitor-screen"
      data-transition-phase={transitionPhase}
      aria-label="Edge-to-Edge Studio Monitor Portfolio"
      style={{
        transform: isDocked
          ? 'perspective(1200px) translate3d(0, 0, 0) scale(1)'
          : isExiting
            ? 'perspective(1200px) translate3d(0, 0, 0) scale(0.94)'
            : 'perspective(1200px) translate3d(0, 0, 0) scale(0.90)',
        opacity: isDocked ? 1 : 0,
        transitionProperty: 'transform, opacity',
        transitionDuration: isExiting ? '220ms, 180ms' : '320ms, 260ms',
        transitionTimingFunction: isExiting
          ? 'cubic-bezier(0.4, 0, 0.2, 1)'
          : 'cubic-bezier(0.16, 1, 0.3, 1)',
        transitionDelay: isDocked ? '940ms' : '0ms',
      }}
      className={`fixed inset-0 z-10 w-screen h-dvh bg-[#0E1417] text-[#F4EFE8] flex flex-col justify-between overflow-hidden origin-center will-change-transform ${
        isDocked ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* 5% Opacity TV Scanlines & Subtle CRT Screen Overlay */}
      <div
        data-testid="monitor-tv-scanlines"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.05) 0px, rgba(0, 0, 0, 0.05) 2px, rgba(255, 255, 255, 0.015) 2px, rgba(255, 255, 255, 0.015) 4px), radial-gradient(circle at 50% 50%, rgba(12, 99, 106, 0) 55%, rgba(0, 0, 0, 0.06) 100%)',
        }}
      />

        {/* Top Monitor Sub-Bar (positioned cleanly below the main workspace top bar) */}
        <div className="w-full pt-16 sm:pt-20 px-4 sm:px-10 md:pl-20 md:pr-10 pb-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#121A1E]/90 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-3">
            <span className="inline-block w-2 h-2 rounded-full bg-[#40E8F5] shadow-[0_0_8px_#40E8F5]" />
            <h1 className="font-sans text-xs sm:text-sm font-extrabold uppercase tracking-[0.06em] text-[#F4EFE8]">
              {workspacePersona === 'visuals'
                ? 'VISUAL DESIGN & BEHANCE PORTFOLIO'
                : 'GAME DESIGN & VISUAL PORTFOLIO'}
            </h1>
          </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Segmented Filter Control */}
          <div className="inline-flex items-center p-0.5 rounded-lg bg-[#0A0F12] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setFilterMode('featured')}
              className={`px-3 py-1 rounded-md font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                filterMode === 'featured'
                  ? 'bg-[#0C636A] text-white font-semibold'
                  : 'text-[#9FB2B8] hover:text-white'
              }`}
            >
              Featured (4)
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`px-3 py-1 rounded-md font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                filterMode === 'all'
                  ? 'bg-[#0C636A] text-white font-semibold'
                  : 'text-[#9FB2B8] hover:text-white'
              }`}
            >
              All Works ({allOsProjects.length})
            </button>
          </div>

          <button
            type="button"
            data-testid="monitor-open-full-site-btn"
            onClick={() =>
              onOpenSubpage({
                url: PORTFOLIO_GAME_DESIGN_URL,
                title: 'Game Design Portfolio | deendesigns.in',
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-[#0C636A] border border-white/[0.12] hover:border-[#40E8F5]/40 font-mono text-[11px] uppercase tracking-wider text-[#E6F4F6] transition-all cursor-pointer"
          >
            <span>deendesigns.in</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#40E8F5]" />
          </button>
        </div>
      </div>

      {/* Main Edge-to-Edge Thumbnail Grid (Adaptive Zero-Crop Featured 4 + Scrollable All Works) */}
      <div
        data-touch-scroll={filterMode === 'all' ? 'true' : undefined}
        className={`flex-1 min-h-0 w-full px-4 sm:px-10 md:pl-20 md:pr-10 py-3 sm:py-4 flex flex-col ${
          filterMode === 'featured'
            ? 'overflow-hidden justify-center items-center'
            : 'overflow-y-auto editorial-scroll justify-start'
        }`}
      >
        {filterMode === 'featured' ? (
          <AdaptiveFeaturedGrid
            projects={curatedFeatured}
            hoveredIndex={hoveredProjectIndex}
            onHoverProject={onHoverProject}
            onSelectProject={(proj) =>
              onOpenSubpage({
                url: proj.url,
                title: proj.title,
                project: proj,
              })
            }
            testIdPrefix="monitor-project-card"
            imageLoading="eager"
            maxGridWidth={1280}
          />
        ) : (
          <div className="w-full grid gap-3.5 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 pb-4">
            {displayedProjects.map((proj, idx) => {
              const isHovered = hoveredProjectIndex === idx;
              return (
                <button
                  key={proj.id}
                  type="button"
                  data-testid={`monitor-project-card-${proj.id}`}
                  onMouseEnter={() => onHoverProject(idx)}
                  onMouseLeave={() => onHoverProject(null)}
                  onClick={() =>
                    onOpenSubpage({
                      url: proj.url,
                      title: proj.title,
                      project: proj,
                    })
                  }
                  className={`group relative w-full rounded-xl overflow-hidden bg-[#06090C] border text-left flex flex-col transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#40E8F5] ${
                    isHovered
                      ? 'border-[#40E8F5] shadow-[0_0_24px_rgba(64,232,245,0.22)] scale-[1.005]'
                      : 'border-white/[0.12] hover:border-[#40E8F5]/70'
                  }`}
                >
                  {/* Full-frame Uncropped Cover Thumbnail */}
                  <div className="relative w-full aspect-[23/18] overflow-hidden bg-[#06090C] flex items-center justify-center">
                    <img
                      src={proj.thumbnail}
                      alt={proj.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                    />
                  </div>

                  {/* Minimal 1-Line Caption Bar (Title + Year only) */}
                  <div className="w-full shrink-0 bg-[#10171B] border-t border-white/[0.08] py-2 px-3.5 sm:px-4 flex items-center justify-between gap-2">
                    <span className="font-sans text-xs sm:text-sm font-bold text-[#FAF8F5] tracking-tight truncate">
                      {proj.title}
                    </span>
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#40E8F5] shrink-0 inline-flex items-center gap-1 tabular-nums">
                      <span>{proj.year}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Minimal Monitor Bottom Status & Navigation Bar */}
      <div className="w-full px-4 sm:px-10 md:pl-20 md:pr-10 py-2.5 border-t border-white/[0.08] bg-[#121A1E]/90 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onStepSection(-1)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.06] hover:bg-white/[0.12] font-mono text-[11px] uppercase tracking-wider text-[#D0DFE3] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Room Overview</span>
          </button>
          <button
            type="button"
            onClick={() => onStepSection(1)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/[0.06] hover:bg-white/[0.12] font-mono text-[11px] uppercase tracking-wider text-[#D0DFE3] transition-colors cursor-pointer"
          >
            <span>Next: Painting</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            data-testid="3d-monitor-visuals-link"
            onClick={() =>
              onOpenSubpage({
                url: PORTFOLIO_VISUAL_DESIGN_URL,
                title: 'Visuals & Behance Archive',
              })
            }
            className="font-mono text-[11px] uppercase tracking-wider text-[#9FB2B8] hover:text-[#40E8F5] transition-colors cursor-pointer"
          >
            Visuals ↗
          </button>
          <button
            type="button"
            onClick={() =>
              onOpenSubpage({
                url: PORTFOLIO_GAME_DESIGN_URL,
                title: 'All Game Design Projects | deendesigns.in',
              })
            }
            className="font-mono text-[11px] uppercase tracking-wider text-[#40E8F5] hover:underline transition-colors cursor-pointer"
          >
            Full Portfolio Subpage ↗
          </button>
        </div>
      </div>
    </section>
  );
};

type SubpagePopupModalProps = {
  target: SubpagePopupTarget | null;
  onClose: () => void;
  onSelectTarget: (target: SubpagePopupTarget) => void;
};

/**
 * Native In-App Subpage Modal fallback (zero external iframes).
 * Displays structured native project breakdowns or the full work index, with a quiet external escape-hatch link.
 */
export const SubpagePopupModal: React.FC<SubpagePopupModalProps> = ({
  target,
  onClose,
  onSelectTarget,
}) => {
  const resolvedProject =
    target?.project ?? (target?.url ? resolveProjectFromUrl(target.url) : null);

  useEffect(() => {
    if (!target) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [target, onClose]);

  if (!target) return null;

  const displayUrl = target.url.replace(/^https?:\/\//i, '');
  const displayTitle =
    resolvedProject?.title ?? target.title ?? 'Portfolio Subpage';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={displayTitle}
      data-testid="subpage-popup-modal"
      onClick={onClose}
      className="fixed inset-0 z-50 pointer-events-auto bg-[#070E1A]/80 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-5 md:p-7"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-6xl h-[90vh] rounded-2xl bg-[#0C1524] text-[#F1F5F9] border border-white/15 shadow-[0_28px_80px_rgba(0,0,0,0.65)] flex flex-col overflow-hidden"
      >
        {/* Popup Subpage Window Header Chrome */}
        <header className="w-full px-4 sm:px-6 py-3 bg-[#0C1524] border-b border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            {resolvedProject && (
              <button
                type="button"
                onClick={() =>
                  onSelectTarget({
                    url: PORTFOLIO_GAME_DESIGN_URL,
                    title: 'All Projects | deendesigns.in',
                    project: null,
                  })
                }
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-[#D6E4E7] transition-colors cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">All Projects</span>
              </button>
            )}

            <div className="min-w-0">
              <div className="font-sans text-sm sm:text-base font-bold text-white truncate">
                {displayTitle}
              </div>
              <div className="font-mono text-[11px] text-[#42C2C9] truncate">
                {displayUrl}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={target.url}
              target="_blank"
              rel="noopener noreferrer"
              title="Open legacy deendesigns.in page in new browser tab"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] text-xs font-mono uppercase text-[#D6E4E7] transition-colors"
            >
              <span className="hidden md:inline">External</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              data-testid="close-subpage-popup-btn"
              onClick={onClose}
              aria-label="Close popup subpage"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.08] hover:bg-[#0C636A] text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Native Subpage Body */}
        <div
          data-touch-scroll="true"
          className="flex-1 w-full overflow-y-auto editorial-scroll relative z-10"
        >
          {resolvedProject ? (
            <div className="p-5 sm:p-8 md:p-10 space-y-8 max-w-5xl mx-auto">
              {/* Hero Cover Banner (23:18 uncropped framing) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-[#070E1A] rounded-xl p-4 sm:p-6 border border-white/10">
                <div className="lg:col-span-6 rounded-lg overflow-hidden border border-white/10 bg-[#050A14] aspect-[23/18] flex items-center justify-center">
                  <img
                    src={resolvedProject.thumbnail}
                    alt={resolvedProject.title}
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="lg:col-span-6 space-y-3">
                  <div className="font-mono text-xs uppercase tracking-widest text-[#42C2C9]">
                    {resolvedProject.category}
                  </div>
                  <h2 className="font-sans text-2xl sm:text-3xl font-black tracking-tight text-white">
                    {resolvedProject.title}
                  </h2>
                  <p className="font-sans text-sm sm:text-base text-[#D0DFE3] leading-relaxed">
                    {resolvedProject.overview}
                  </p>
                  <div className="pt-2 font-mono text-xs text-[#9FB2B8]">
                    {resolvedProject.role} · {resolvedProject.year}
                  </div>
                  {resolvedProject.mediaLinks && resolvedProject.mediaLinks.length > 0 && (
                    <div className="pt-2 flex flex-wrap gap-2">
                      {resolvedProject.mediaLinks.map((media) => (
                        <a
                          key={media.url}
                          href={media.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0C636A] hover:bg-[#0F7E7B] text-white font-mono text-xs uppercase tracking-wider transition-colors"
                        >
                          <span>{media.label}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Core Contributions & Gameplay Systems */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-[#070E1A]/80 rounded-xl p-5 border border-white/10 space-y-3">
                  <h3 className="font-mono text-xs uppercase tracking-widest text-[#42C2C9]">
                    Key Design Contributions
                  </h3>
                  <ul className="space-y-2 text-sm text-[#D8E4E7] leading-relaxed">
                    {resolvedProject.contribution.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-[#42C2C9] mt-0.5">·</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-[#070E1A]/80 rounded-xl p-5 border border-white/10 space-y-3">
                  <h3 className="font-mono text-xs uppercase tracking-widest text-[#42C2C9]">
                    Systems &amp; Architecture
                  </h3>
                  <ul className="space-y-2 text-sm text-[#D8E4E7] leading-relaxed">
                    {resolvedProject.gameplaySystems.map((sys) => (
                      <li key={sys} className="flex items-start gap-2">
                        <span className="text-[#42C2C9] mt-0.5">·</span>
                        <span>{sys}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-3 border-t border-white/10">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-[#9FB2B8] mb-1.5">
                      Tools &amp; Pipeline
                    </div>
                    <div className="font-mono text-xs text-white">
                      {resolvedProject.tools.join(' · ')}
                    </div>
                  </div>
                </div>
              </div>

              {/* Other Projects Quick Switcher */}
              <div className="pt-4 border-t border-white/10">
                <div className="font-mono text-xs uppercase tracking-widest text-[#9FB2B8] mb-3">
                  More Projects in Portfolio
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {allOsProjects
                    .filter((p) => p.id !== resolvedProject.id)
                    .slice(0, 4)
                    .map((proj) => (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() =>
                          onSelectTarget({
                            url: proj.url,
                            title: proj.title,
                            project: proj,
                          })
                        }
                        className="group rounded-lg overflow-hidden bg-[#070E1A] border border-white/10 hover:border-[#42C2C9] text-left transition-all cursor-pointer"
                      >
                        <div className="aspect-[23/18] w-full overflow-hidden bg-[#050A14] flex items-center justify-center">
                          <img
                            src={proj.thumbnail}
                            alt={proj.title}
                            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="p-2 flex items-center justify-between gap-1">
                          <span className="font-sans text-xs font-bold text-white truncate">
                            {proj.title}
                          </span>
                          <span className="font-mono text-[10px] text-[#42C2C9] shrink-0 tabular-nums">
                            {proj.year}
                          </span>
                        </div>
                      </button>
                    ))}
                </div>
              </div>
            </div>
          ) : (
            /* Native Portfolio Index Gallery */
            <div className="p-5 sm:p-8 space-y-6">
              <div>
                <div className="font-mono text-xs uppercase tracking-widest text-[#42C2C9]">
                  DEENDESIGNS.IN · NATIVE ARCHIVE
                </div>
                <h2 className="font-sans text-xl sm:text-2xl font-black text-white mt-1">
                  Select a case study
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {allOsProjects.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() =>
                      onSelectTarget({
                        url: proj.url,
                        title: proj.title,
                        project: proj,
                      })
                    }
                    className="group relative rounded-xl overflow-hidden bg-[#070E1A] border border-white/12 hover:border-[#42C2C9] text-left transition-all cursor-pointer flex flex-col"
                  >
                    <div className="aspect-[23/18] w-full overflow-hidden bg-[#050A14] flex items-center justify-center">
                      <img
                        src={proj.thumbnail}
                        alt={proj.title}
                        className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                    <div className="px-3.5 py-2.5 border-t border-white/10 flex items-center justify-between gap-2">
                      <span className="font-sans text-sm font-bold text-white truncate">
                        {proj.title}
                      </span>
                      <span className="font-mono text-[11px] text-[#42C2C9] shrink-0 tabular-nums">
                        {proj.year} ↗
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
