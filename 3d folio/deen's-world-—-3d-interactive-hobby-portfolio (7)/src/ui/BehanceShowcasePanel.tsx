import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, ExternalLink, Eye, RotateCcw, ThumbsUp, X } from 'lucide-react';
import {
  BEHANCE_HANDLE,
  BEHANCE_PROFILE_URL,
  BEHANCE_SHOWCASE_PROJECTS,
  BehanceShowcaseProject,
} from '../content/behanceProjects';
import {
  PortfolioRoute,
  resolveRouteForStudioTarget,
} from '../routing/portfolioRoutes';

type BehanceShowcasePanelProps = {
  /** Project index pre-highlighted when clicking a specific scrolling card on the 3D Behance display */
  highlightedProjectIndex?: number | null;
  /** Syncs card hover in the side panel back to the 3D wall display's live scroll & highlight */
  onHoverProjectIndex?: (index: number | null) => void;
  onOpenRoute?: (route: PortfolioRoute) => void;
  isNightMode?: boolean;
  onClose: () => void;
};

/**
 * Editorial showcase panel & direct 3D-poster launch bar for the left-wall backlit Behance display.
 * - Routes directly into the corresponding redesigned native Case Study or Visual Design & Arts Archive,
 *   while offering a quiet external `↗` escape hatch to Behance.
 */
export const BehanceShowcasePanel: React.FC<BehanceShowcasePanelProps> = ({
  highlightedProjectIndex = null,
  onHoverProjectIndex,
  onOpenRoute,
  isNightMode = false,
  onClose,
}) => {
  const openNativeForBehance = (project?: BehanceShowcaseProject | null) => {
    if (!onOpenRoute) return false;
    const route = resolveRouteForStudioTarget({
      propId: 'behance-showcase',
      behanceProject: project ?? null,
    });
    if (route) {
      onOpenRoute(route);
      return true;
    }
    return false;
  };
  const cardRefs = useRef<Array<HTMLElement | null>>([]);

  const selectedProject =
    highlightedProjectIndex !== null &&
    highlightedProjectIndex >= 0 &&
    highlightedProjectIndex < BEHANCE_SHOWCASE_PROJECTS.length
      ? BEHANCE_SHOWCASE_PROJECTS[highlightedProjectIndex]
      : null;

  useEffect(() => {
    if (
      highlightedProjectIndex !== null &&
      highlightedProjectIndex >= 0 &&
      highlightedProjectIndex < cardRefs.current.length
    ) {
      const targetCard = cardRefs.current[highlightedProjectIndex];
      targetCard?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [highlightedProjectIndex]);

  return (
    <>
      {/* Direct 3D-Poster Close-Up Section Launch Bar (bottom-left beneath the zoomed 3D Behance poster on desktop) */}
      <div
        data-testid="behance-poster-direct-bar"
        className="pointer-events-none hidden md:flex fixed left-24 lg:left-28 bottom-7 z-30 items-center"
      >
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl bg-[#0F1B26] border border-[#2DD4BF]/45 px-3.5 py-2 shadow-[0_14px_34px_rgba(8,15,24,0.42)] text-[#FAF8F5]">
          <div className="pr-1">
            <p className="text-[10px] font-mono uppercase tracking-[0.09em] text-[#5EEAD4]">
              Close-Up View
            </p>
            <p className="text-xs font-bold text-[#FAF8F5]">
              Bēhance Display
            </p>
          </div>
          {selectedProject ? (
            <button
              type="button"
              onClick={() => openNativeForBehance(selectedProject)}
              data-testid="behance-poster-open-selected-link"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0D9494] hover:bg-[#10ABA9] text-white px-3.5 py-2 text-xs font-bold tracking-[0.02em] transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4]"
            >
              <span>Open &ldquo;{selectedProject.title}&rdquo;</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => openNativeForBehance(null)}
            data-testid="behance-poster-visit-website-link"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold tracking-[0.03em] transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4] ${
              selectedProject
                ? 'bg-[#192A3A] hover:bg-[#23394D] text-[#D7ECEF] border border-white/15'
                : 'bg-[#0D9494] hover:bg-[#10ABA9] text-white'
            }`}
          >
            <span>Open Visual Archive</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
          </button>

          <a
            href={selectedProject ? selectedProject.behanceUrl : BEHANCE_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Open on Behance in new tab"
            aria-label="Open on Behance in new tab"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#192A3A] hover:bg-[#23394D] text-[#D7ECEF] border border-white/15 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" strokeWidth={2} />
          </a>
        </div>
      </div>

      {/* Right-Hand Editorial Showcase Panel */}
      <aside
        data-testid="behance-showcase-panel"
        aria-label="Behance Showcase Project Previews"
        className="pointer-events-none fixed inset-x-0 bottom-0 md:inset-y-0 md:left-auto md:right-0 z-30 flex items-end md:items-center justify-center md:justify-end px-3 pb-3 sm:px-6 sm:pb-6 md:px-10 md:py-20"
      >
        <div
          data-touch-scroll="true"
          className={`pointer-events-auto relative w-full max-w-xl md:w-[448px] lg:w-[476px] max-h-[58vh] md:max-h-[82vh] flex flex-col rounded-2xl backdrop-blur-xl overflow-hidden transition-colors ${
            isNightMode
              ? 'bg-[#0C1524]/95 border border-white/15 ring-1 ring-[#42C2C9]/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_22px_54px_rgba(0,0,0,0.62)] text-[#F1F5F9]'
              : 'bg-[#F6F1E9] border border-[#D4C7B4] ring-1 ring-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_22px_52px_rgba(24,20,16,0.20)] text-[#142024]'
          }`}
        >
          {/* Hairline Peacock-Teal Architectural Top Bar matching the 3D screen's cyan-teal glow */}
          <div
            aria-hidden="true"
            className="h-[3px] w-full shrink-0 bg-gradient-to-r from-[#095C63] via-[#14B8A6] to-[#095C63]"
          />

          {/* Fixed Header + Immediate Go-to-Behance Action Row */}
          <div
            className={`px-5 pt-5 pb-4 sm:px-6 sm:pt-5 shrink-0 border-b ${
              isNightMode ? 'border-white/12' : 'border-[#DED4C4]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div
                  className={`flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.09em] font-semibold ${
                    isNightMode ? 'text-[#42C2C9]' : 'text-[#095C63]'
                  }`}
                >
                  <span>Bēhance Showcase</span>
                  <span
                    aria-hidden="true"
                    className={isNightMode ? 'text-white/25' : 'text-[#B8A994]'}
                  >
                    ·
                  </span>
                  <span
                    className={isNightMode ? 'text-[#9FB2C6]' : 'text-[#6B5A46]'}
                  >
                    {BEHANCE_HANDLE}
                  </span>
                  <span
                    aria-hidden="true"
                    className={isNightMode ? 'text-white/25' : 'text-[#B8A994]'}
                  >
                    ·
                  </span>
                  <span
                    className={isNightMode ? 'text-[#9FB2C6]' : 'text-[#6B5A46]'}
                  >
                    {BEHANCE_SHOWCASE_PROJECTS.length} Projects
                  </span>
                </div>
                <h2
                  className={`mt-1 font-sans text-2xl sm:text-[26px] font-bold tracking-[-0.02em] leading-tight ${
                    isNightMode ? 'text-[#F8FAFC]' : 'text-[#142024]'
                  }`}
                >
                  {selectedProject ? selectedProject.title : 'All Behance Works'}
                </h2>
                <p
                  className={`mt-1 text-xs sm:text-[13px] leading-relaxed ${
                    isNightMode ? 'text-[#A8BACB]' : 'text-[#4D453B]'
                  }`}
                >
                  {selectedProject
                    ? 'Click again on any tile on the 3D poster or use the buttons below to open Behance in a new tab.'
                    : 'Click any scrolling project on the 3D poster or below to open it on Behance in a new tab.'}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Behance showcase panel"
                className={`inline-flex items-center justify-center w-9 h-9 rounded-lg transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 ${
                  isNightMode
                    ? 'bg-white/[0.08] hover:bg-white/[0.15] text-[#E6EEF6] focus-visible:ring-[#42C2C9]'
                    : 'bg-[#ECE4D7] hover:bg-[#E1D7C6] text-[#142024] focus-visible:ring-[#095C63]'
                }`}
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>

            {/* Immediate Top Native & External Escape-Hatch Buttons */}
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              {selectedProject ? (
                <button
                  type="button"
                  onClick={() => openNativeForBehance(selectedProject)}
                  data-testid="panel-open-selected-behance-btn"
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-[0.04em] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 ${
                    isNightMode
                      ? 'bg-[#0F7E7B] hover:bg-[#139692] text-[#F0FDFA] border border-[#42C2C9]/45 shadow-[0_4px_16px_rgba(15,126,123,0.35)] focus-visible:ring-[#42C2C9]'
                      : 'bg-[#095C63] hover:bg-[#0D6E76] text-[#FAF8F5] shadow-[0_4px_12px_rgba(9,92,99,0.24)] focus-visible:ring-[#095C63]'
                  }`}
                >
                  <span>Open in Portfolio</span>
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => openNativeForBehance(null)}
                data-testid="visit-behance-website-top-btn"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-[0.04em] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 ${
                  selectedProject
                    ? isNightMode
                      ? 'bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-[#E6EEF6] focus-visible:ring-[#42C2C9]'
                      : 'bg-[#ECE4D7] hover:bg-[#E1D7C6] border border-[#D4C7B4] text-[#142024] focus-visible:ring-[#095C63]'
                    : isNightMode
                      ? 'bg-[#0F7E7B] hover:bg-[#139692] text-[#F0FDFA] border border-[#42C2C9]/45 shadow-[0_4px_16px_rgba(15,126,123,0.35)] focus-visible:ring-[#42C2C9]'
                      : 'bg-[#095C63] hover:bg-[#0D6E76] text-[#FAF8F5] shadow-[0_4px_12px_rgba(9,92,99,0.24)] focus-visible:ring-[#095C63]'
                }`}
              >
                <span>Open Visual Archive</span>
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
              </button>

              <a
                href={selectedProject ? selectedProject.behanceUrl : BEHANCE_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                title="Open on Behance in new tab"
                aria-label="Open on Behance in new tab"
                className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-colors ${
                  isNightMode
                    ? 'bg-white/[0.07] hover:bg-white/[0.14] border-white/15 text-[#E6EEF6]'
                    : 'bg-[#ECE4D7] hover:bg-[#E1D7C6] border-[#D4C7B4] text-[#142024]'
                }`}
              >
                <ExternalLink className="w-3.5 h-3.5" strokeWidth={2} />
              </a>
            </div>
          </div>

          {/* Scrollable 2-Column Editorial Grid of All 21 Official Behance Projects */}
          <div
            data-touch-scroll="true"
            className="flex-1 overflow-y-auto editorial-scroll px-5 py-4 sm:px-6"
          >
            <div className="grid grid-cols-2 gap-3">
              {BEHANCE_SHOWCASE_PROJECTS.map((project, index) => {
                const isFeaturedFull = index === 0;
                const isHighlighted = highlightedProjectIndex === index;

                return (
                  <article
                    key={project.id}
                    ref={(el) => {
                      cardRefs.current[index] = el;
                    }}
                    onMouseEnter={() => onHoverProjectIndex?.(index)}
                    onMouseLeave={() => onHoverProjectIndex?.(null)}
                    className={`${isFeaturedFull ? 'col-span-2' : 'col-span-2 sm:col-span-1'} group rounded-xl overflow-hidden border transition-all duration-200 ${
                      isNightMode
                        ? isHighlighted
                          ? 'bg-[#132236] border-[#42C2C9] ring-2 ring-[#42C2C9]/35 shadow-[0_10px_28px_rgba(0,0,0,0.45)]'
                          : 'bg-[#111E30] border-white/10 hover:border-[#42C2C9]/55 shadow-[0_6px_18px_rgba(0,0,0,0.32)]'
                        : isHighlighted
                          ? 'bg-[#FDFBF7] border-[#0D9494] ring-2 ring-[#14B8A6]/40 shadow-[0_10px_26px_rgba(9,92,99,0.18)]'
                          : 'bg-[#FDFBF7] border-[#DFD5C5] hover:border-[#095C63]/65 shadow-[0_4px_14px_rgba(20,32,36,0.06)] hover:shadow-[0_10px_24px_rgba(20,32,36,0.12)]'
                    }`}
                  >
                    <a
                      href={project.behanceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (openNativeForBehance(project)) {
                          e.preventDefault();
                        }
                      }}
                      data-testid={`behance-project-link-${project.id}`}
                      className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#42C2C9]"
                    >
                      <div
                        className={`relative w-full overflow-hidden bg-[#101B27] ${
                          isFeaturedFull ? 'aspect-[16/9]' : 'aspect-[404/316]'
                        }`}
                      >
                        <img
                          src={project.imagePath}
                          alt={project.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#0D1622]/80 via-[#0D1622]/25 to-transparent"
                        />
                        <span className="absolute top-2 right-2 inline-flex items-center justify-center w-7 h-7 rounded-md bg-[#0D1622]/82 text-[#FAF8F5] border border-white/20 group-hover:bg-[#095C63] group-hover:border-[#2DD4BF]/60 transition-colors">
                          <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
                        </span>
                        <span className="absolute bottom-1.5 left-2.5 right-2.5 text-[10px] font-mono uppercase tracking-[0.07em] text-[#E2EEF4] truncate">
                          {project.category} · {project.year}
                        </span>
                      </div>

                      <div className="px-3 py-2.5">
                        <h3
                          className={`font-sans text-[13px] sm:text-sm font-bold tracking-[-0.01em] leading-snug transition-colors truncate ${
                            isNightMode
                              ? 'text-[#F1F5F9] group-hover:text-[#5EEAD4]'
                              : 'text-[#142024] group-hover:text-[#095C63]'
                          }`}
                        >
                          {project.title}
                        </h3>
                        <div
                          className={`mt-1.5 flex items-center justify-between gap-2 text-[11px] ${
                            isNightMode ? 'text-[#8FA4B8]' : 'text-[#6E6050]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 font-mono">
                            <span className="inline-flex items-center gap-1">
                              <ThumbsUp
                                className={`w-3 h-3 ${
                                  isNightMode ? 'text-[#42C2C9]' : 'text-[#095C63]'
                                }`}
                                strokeWidth={1.8}
                              />
                              {project.appreciations}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Eye
                                className={`w-3 h-3 ${
                                  isNightMode ? 'text-[#8FA4B8]' : 'text-[#6B5A46]'
                                }`}
                                strokeWidth={1.8}
                              />
                              {project.views}
                            </span>
                          </div>
                          <span
                            className={`inline-flex items-center gap-0.5 font-sans font-bold ${
                              isNightMode
                                ? 'text-[#42C2C9] group-hover:text-[#5EEAD4]'
                                : 'text-[#095C63] group-hover:text-[#0D7E87]'
                            }`}
                          >
                            <span>Open</span>
                            <ArrowUpRight className="w-3 h-3" strokeWidth={2} />
                          </span>
                        </div>
                      </div>
                    </a>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Fixed Footer Action Bar */}
          <div
            className={`px-5 py-3.5 sm:px-6 shrink-0 border-t flex flex-wrap items-center justify-between gap-2.5 ${
              isNightMode
                ? 'border-white/12 bg-[#09111E]'
                : 'border-[#DED4C4] bg-[#F2ECE2]'
            }`}
          >
            <a
              href={BEHANCE_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="visit-behance-profile-btn"
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-[0.05em] transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 ${
                isNightMode
                  ? 'bg-[#0F7E7B] hover:bg-[#139692] text-[#F0FDFA] border border-[#42C2C9]/45 shadow-[0_4px_16px_rgba(15,126,123,0.35)] focus-visible:ring-[#42C2C9]'
                  : 'bg-[#095C63] hover:bg-[#0D6E76] text-[#FAF8F5] shadow-[0_4px_12px_rgba(9,92,99,0.24)] focus-visible:ring-[#095C63]'
              }`}
            >
              <span>Open Bēhance Profile</span>
              <ArrowUpRight className="w-4 h-4" strokeWidth={1.8} />
            </a>

            <button
              type="button"
              onClick={onClose}
              data-testid="exit-behance-showcase-btn"
              className={`inline-flex items-center gap-1.5 px-3.5 h-10 rounded-lg border text-xs font-bold uppercase tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 ${
                isNightMode
                  ? 'bg-white/[0.07] hover:bg-white/[0.14] border-white/15 text-[#E6EEF6] focus-visible:ring-[#42C2C9]'
                  : 'bg-[#ECE4D7] hover:bg-[#E1D7C6] border-[#DDD2C0] text-[#142024] focus-visible:ring-[#095C63]'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Room (Esc)</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
