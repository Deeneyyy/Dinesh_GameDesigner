import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Maximize2,
  Play,
  X,
} from 'lucide-react';
import {
  PortfolioProject,
  allPortfolioProjects,
  findProjectBySlug,
} from '../content/featuredProjects';
import { PortfolioRoute } from '../routing/portfolioRoutes';
import { getSiteTheme } from './themeTokens';

type ProjectCaseStudyPageProps = {
  slug: string;
  isNightMode: boolean;
  onNavigate: (route: PortfolioRoute) => void;
  onBack?: () => void;
  backLabel?: string;
};

export const ProjectCaseStudyPage: React.FC<ProjectCaseStudyPageProps> = ({
  slug,
  isNightMode,
  onNavigate,
  onBack,
  backLabel = 'Work Index',
}) => {
  const t = getSiteTheme(isNightMode);
  const project: PortfolioProject =
    findProjectBySlug(slug) ?? allPortfolioProjects[0];

  const currentIdx = allPortfolioProjects.findIndex(
    (p) => p.id === project.id,
  );
  const prevProject =
    allPortfolioProjects[
      (currentIdx - 1 + allPortfolioProjects.length) %
        allPortfolioProjects.length
    ];
  const nextProject =
    allPortfolioProjects[(currentIdx + 1) % allPortfolioProjects.length];

  const [zoomedSlideIdx, setZoomedSlideIdx] = useState<number | null>(null);
  const [activeEmbedUrl, setActiveEmbedUrl] = useState<string | null>(null);

  useEffect(() => {
    setZoomedSlideIdx(null);
    setActiveEmbedUrl(null);
  }, [project.id]);

  // Keyboard navigation inside the click-to-zoom media lightbox
  useEffect(() => {
    if (zoomedSlideIdx === null) return;
    const slides = project.screenshots;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setZoomedSlideIdx(null);
      } else if (e.key === 'ArrowRight' && slides.length > 0) {
        setZoomedSlideIdx((idx) =>
          idx === null ? 0 : (idx + 1) % slides.length,
        );
      } else if (e.key === 'ArrowLeft' && slides.length > 0) {
        setZoomedSlideIdx((idx) =>
          idx === null ? 0 : (idx - 1 + slides.length) % slides.length,
        );
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [zoomedSlideIdx, project.screenshots]);

  const zoomedSlide =
    zoomedSlideIdx !== null ? project.screenshots[zoomedSlideIdx] ?? null : null;

  return (
    <article
      data-testid={`case-study-${project.slug}`}
      className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12"
    >
      {/* Breadcrumb & Quiet External Link */}
      <div
        className={`pb-5 border-b flex flex-wrap items-center justify-between gap-3 ${t.border}`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onBack ? onBack() : onNavigate({ page: 'work' })
            }
            className={`inline-flex items-center gap-1.5 min-h-[44px] md:min-h-[36px] px-3 rounded-lg border font-mono text-xs uppercase tracking-wider cursor-pointer transition-colors ${t.secondaryBtn} ${t.focusRing}`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{backLabel}</span>
          </button>
          <span className={`font-mono text-xs ${t.textMuted}`}>/</span>
          <span className={`font-mono text-xs uppercase tracking-wider ${t.accentText}`}>
            {project.title}
          </span>
        </div>

        <a
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          title="Open legacy deendesigns.in page in new tab"
          className={`inline-flex items-center gap-1.5 min-h-[44px] md:min-h-[36px] px-3 rounded-lg border font-mono text-[11px] uppercase tracking-wider transition-colors ${t.secondaryBtn} ${t.focusRing}`}
        >
          <span>Legacy Page</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Editorial Project Header + Full Uncropped Hero Media */}
      <header className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p
            className={`font-mono text-xs uppercase tracking-[0.08em] ${t.accentText}`}
          >
            {project.category}
          </p>

          <h1
            className={`font-sans text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-[1.06] ${t.textPrimary}`}
          >
            {project.title}
          </h1>

          <p
            className={`font-sans text-base sm:text-[17px] leading-[1.65] ${t.textSecondary}`}
          >
            {project.description}
          </p>

          {/* Quiet Metadata Strip with · Separators & tabular-nums (Zero Pill Clutter) */}
          <dl
            className={`pt-4 border-t grid grid-cols-1 sm:grid-cols-2 gap-4 ${t.border}`}
          >
            <div>
              <dt
                className={`font-mono text-[10.5px] uppercase tracking-[0.08em] ${t.textMuted}`}
              >
                Role
              </dt>
              <dd
                className={`mt-1 font-sans text-sm font-semibold ${t.textPrimary}`}
              >
                {project.role}
              </dd>
            </div>
            <div>
              <dt
                className={`font-mono text-[10.5px] uppercase tracking-[0.08em] ${t.textMuted}`}
              >
                Discipline · Year
              </dt>
              <dd
                className={`mt-1 font-mono text-sm tabular-nums ${t.textPrimary}`}
              >
                {project.discipline === 'game-design'
                  ? 'Game Design'
                  : 'Visual Design'}{' '}
                · {project.year}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt
                className={`font-mono text-[10.5px] uppercase tracking-[0.08em] ${t.textMuted}`}
              >
                Tools &amp; Pipeline
              </dt>
              <dd
                className={`mt-1 font-mono text-xs leading-relaxed ${t.textSecondary}`}
              >
                {project.tools.join(' · ')}
              </dd>
            </div>
          </dl>

          {project.metricsNote && (
            <p
              className={`pt-3 border-t font-mono text-xs tabular-nums ${t.border} ${t.accentText}`}
            >
              {project.metricsNote}
            </p>
          )}

          {/* Optional Interactive Media Links (Gameplay Video / Itch.io / 3D Model) */}
          {project.mediaLinks && project.mediaLinks.length > 0 && (
            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              {project.mediaLinks.map((media) => (
                <React.Fragment key={media.url}>
                  {media.embedUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setActiveEmbedUrl((prev) =>
                          prev === media.embedUrl ? null : media.embedUrl!,
                        )
                      }
                      className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border font-sans text-xs font-bold uppercase tracking-[0.04em] transition-colors cursor-pointer ${t.primaryBtn} ${t.focusRing}`}
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>
                        {activeEmbedUrl === media.embedUrl
                          ? 'Hide Interactive Media'
                          : media.label}
                      </span>
                    </button>
                  )}
                  <a
                    href={media.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg border font-mono text-xs uppercase tracking-wider transition-colors ${t.secondaryBtn} ${t.focusRing}`}
                  >
                    <span>
                      {media.kind === 'itch'
                        ? 'Itch.io'
                        : media.kind === 'sketchfab'
                          ? 'Sketchfab'
                          : media.kind === 'vimeo'
                            ? 'Vimeo'
                            : media.kind === 'youtube'
                              ? 'YouTube'
                              : media.embedUrl
                                ? 'Open Fullscreen'
                                : media.label}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        {/* Full Uncropped Hero Thumbnail (Click to Zoom) */}
        <div className="lg:col-span-6">
          <button
            type="button"
            onClick={() => setZoomedSlideIdx(0)}
            aria-label={`Zoom ${project.title} hero artwork`}
            className={`group relative w-full aspect-[23/18] rounded-xl overflow-hidden border cursor-zoom-in flex items-center justify-center ${t.matteBg} ${t.border} ${t.accentBorderHover} ${t.focusRing}`}
          >
            <img
              src={project.thumbnail}
              alt={project.title}
              className="w-full h-full object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.015]"
            />
            <span
              className={`absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-mono text-[10.5px] uppercase tracking-wider backdrop-blur-md ${
                isNightMode
                  ? 'bg-[#070E1A]/85 border-white/15 text-[#F1F5F9]'
                  : 'bg-[#FAF7F2]/90 border-[#142024]/15 text-[#142024]'
              }`}
            >
              <Maximize2 className="w-3 h-3" />
              <span>Zoom</span>
            </span>
          </button>
        </div>
      </header>

      {/* Expandable Interactive Media Embed (User-Activated Only) */}
      {activeEmbedUrl && (
        <section
          aria-label="Embedded interactive gameplay or 3D showcase"
          className={`mb-10 rounded-xl overflow-hidden border ${t.border} ${t.matteBg}`}
        >
          <div
            className={`px-4 py-2.5 border-b flex items-center justify-between ${t.surfaceBg} ${t.border}`}
          >
            <span className={`font-mono text-xs uppercase tracking-wider ${t.accentText}`}>
              Interactive Media Player
            </span>
            <button
              type="button"
              onClick={() => setActiveEmbedUrl(null)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-mono text-xs cursor-pointer ${t.textSecondary} hover:${t.textPrimary}`}
            >
              <X className="w-3.5 h-3.5" />
              <span>Close</span>
            </button>
          </div>
          <div className="w-full aspect-video bg-black">
            <iframe
              src={activeEmbedUrl}
              title={`${project.title} interactive media`}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          </div>
        </section>
      )}

      {/* Structured Case-Study Sections */}
      <div className={`border-t ${t.border} pt-10 space-y-12`}>
        {/* 01 Overview & 02 Contribution */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5">
            <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}>
              01 · Overview
            </p>
            <h2 className={`mt-1.5 font-sans text-2xl font-bold tracking-[-0.02em] ${t.textPrimary}`}>
              Context and scope
            </h2>
            <p className={`mt-3 font-sans text-[15px] leading-[1.68] ${t.textSecondary}`}>
              {project.overview}
            </p>
          </div>

          <div className="lg:col-span-7">
            <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}>
              02 · Contribution
            </p>
            <h2 className={`mt-1.5 font-sans text-2xl font-bold tracking-[-0.02em] ${t.textPrimary}`}>
              What I built
            </h2>
            <ul className={`mt-3 divide-y ${t.border} border-y ${t.border}`}>
              {project.contribution.map((item, idx) => (
                <li key={item} className="py-3 flex items-start gap-3">
                  <span className={`font-mono text-xs tabular-nums mt-0.5 ${t.accentText}`}>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className={`font-sans text-sm sm:text-[15px] leading-relaxed ${t.textPrimary}`}>
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* System Loop (When present, e.g. Pro Football & Death Race) */}
        {project.systemLoop && project.systemLoop.length > 0 && (
          <section className={`pt-10 border-t ${t.border}`}>
            <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}>
              Core Architecture
            </p>
            <h2 className={`mt-1.5 font-sans text-2xl font-bold tracking-[-0.02em] ${t.textPrimary}`}>
              Connected system loop
            </h2>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {project.systemLoop.map((step) => (
                <div
                  key={step.code}
                  className={`p-4 rounded-xl border ${t.surfaceBg} ${t.border}`}
                >
                  <div className={`font-mono text-xs tabular-nums ${t.accentText}`}>
                    STEP {step.code}
                  </div>
                  <div className={`mt-1.5 font-sans text-base font-bold ${t.textPrimary}`}>
                    {step.title}
                  </div>
                  <p className={`mt-1.5 font-sans text-xs leading-relaxed ${t.textSecondary}`}>
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 03 Objectives, 04 Systems, 05 Design Decisions */}
        <section className={`pt-10 border-t ${t.border} grid grid-cols-1 md:grid-cols-3 gap-6`}>
          <div className={`p-5 sm:p-6 rounded-xl border ${t.surfaceBg} ${t.border}`}>
            <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}>
              03 · Design Objectives
            </p>
            <ul className="mt-4 space-y-3">
              {project.designObjectives.map((obj) => (
                <li
                  key={obj}
                  className={`font-sans text-sm leading-relaxed flex items-start gap-2.5 ${t.textSecondary}`}
                >
                  <span aria-hidden="true" className={`font-bold ${t.accentText}`}>
                    ·
                  </span>
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className={`p-5 sm:p-6 rounded-xl border ${t.surfaceBg} ${t.border}`}>
            <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}>
              04 · Gameplay Systems
            </p>
            <ul className="mt-4 space-y-3">
              {project.gameplaySystems.map((sys) => (
                <li
                  key={sys}
                  className={`font-sans text-sm leading-relaxed flex items-start gap-2.5 ${t.textSecondary}`}
                >
                  <span aria-hidden="true" className={`font-bold ${t.accentText}`}>
                    ·
                  </span>
                  <span>{sys}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className={`p-5 sm:p-6 rounded-xl border ${t.surfaceBg} ${t.border}`}>
            <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}>
              05 · Key Design Decisions
            </p>
            <ul className="mt-4 space-y-3">
              {project.designDecisions.map((dec) => (
                <li
                  key={dec}
                  className={`font-sans text-sm leading-relaxed flex items-start gap-2.5 ${t.textSecondary}`}
                >
                  <span aria-hidden="true" className={`font-bold ${t.accentText}`}>
                    ·
                  </span>
                  <span>{dec}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Interactive Click-to-Zoom Media Gallery */}
        {project.screenshots.length > 0 && (
          <section
            aria-label="Project media gallery"
            className={`pt-10 border-t ${t.border}`}
          >
            <div className="flex flex-wrap items-end justify-between gap-2 mb-6">
              <div>
                <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}>
                  06 · Process &amp; Plates
                </p>
                <h2 className={`mt-1 font-sans text-2xl font-bold tracking-[-0.02em] ${t.textPrimary}`}>
                  Click-to-zoom media gallery
                </h2>
              </div>
              <span className={`font-mono text-xs tabular-nums ${t.textMuted}`}>
                {project.screenshots.length} Plates · Click any frame to inspect
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {project.screenshots.map((shot, idx) => (
                <button
                  key={`${shot.src}-${idx}`}
                  type="button"
                  data-testid={`case-study-gallery-item-${idx}`}
                  onClick={() => setZoomedSlideIdx(idx)}
                  className={`group rounded-xl overflow-hidden border text-left flex flex-col cursor-zoom-in transition-colors ${t.cardBg} ${t.border} ${t.accentBorderHover} ${t.focusRing}`}
                >
                  <div
                    className={`relative w-full aspect-[23/18] overflow-hidden flex items-center justify-center ${t.matteBg}`}
                  >
                    <img
                      src={shot.src}
                      alt={shot.caption}
                      loading="lazy"
                      className="w-full h-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className={`px-4 py-3 border-t ${t.border}`}>
                    {shot.metricLabel && (
                      <div
                        className={`font-mono text-[10px] uppercase tracking-[0.08em] tabular-nums ${t.accentText}`}
                      >
                        {shot.metricLabel}
                      </div>
                    )}
                    <p className={`mt-0.5 font-sans text-xs sm:text-sm font-medium ${t.textPrimary}`}>
                      {shot.caption}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Previous / Next Project Navigation */}
        <nav
          aria-label="Previous and Next Project"
          className={`pt-8 border-t ${t.border} grid grid-cols-1 sm:grid-cols-2 gap-4`}
        >
          <button
            type="button"
            data-testid="prev-project-btn"
            onClick={() =>
              onNavigate({ page: 'project', slug: prevProject.slug })
            }
            className={`group p-5 rounded-xl border text-left transition-colors cursor-pointer min-h-[72px] ${t.surfaceBg} ${t.border} ${t.accentBorderHover} ${t.focusRing}`}
          >
            <div className={`inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider ${t.textMuted}`}>
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous Project</span>
            </div>
            <div className={`mt-1.5 font-sans text-lg font-bold group-hover:${t.accentText} ${t.textPrimary}`}>
              {prevProject.title}
            </div>
            <div className={`mt-0.5 font-mono text-xs tabular-nums ${t.textMuted}`}>
              {prevProject.year} · {prevProject.category.split('·')[0].trim()}
            </div>
          </button>

          <button
            type="button"
            data-testid="next-project-btn"
            onClick={() =>
              onNavigate({ page: 'project', slug: nextProject.slug })
            }
            className={`group p-5 rounded-xl border text-left sm:text-right transition-colors cursor-pointer min-h-[72px] ${t.surfaceBg} ${t.border} ${t.accentBorderHover} ${t.focusRing}`}
          >
            <div className={`inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider ${t.textMuted}`}>
              <span>Next Project</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
            <div className={`mt-1.5 font-sans text-lg font-bold group-hover:${t.accentText} ${t.textPrimary}`}>
              {nextProject.title}
            </div>
            <div className={`mt-0.5 font-mono text-xs tabular-nums ${t.textMuted}`}>
              {nextProject.year} · {nextProject.category.split('·')[0].trim()}
            </div>
          </button>
        </nav>
      </div>

      {/* Fullscreen Click-to-Zoom Lightbox */}
      {zoomedSlide && zoomedSlideIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} zoomed media`}
          data-testid="case-study-lightbox"
          onClick={() => setZoomedSlideIdx(null)}
          className={`fixed inset-0 z-50 flex flex-col justify-between p-4 sm:p-8 backdrop-blur-md ${
            isNightMode ? 'bg-[#040913]/94' : 'bg-[#142024]/92'
          }`}
        >
          <div className="flex items-center justify-between gap-4 text-[#F1F5F9]">
            <span className="font-mono text-xs tabular-nums">
              {String(zoomedSlideIdx + 1).padStart(2, '0')} /{' '}
              {String(project.screenshots.length).padStart(2, '0')} ·{' '}
              {zoomedSlide.caption}
            </span>
            <button
              type="button"
              onClick={() => setZoomedSlideIdx(null)}
              aria-label="Close zoomed media"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="relative flex-1 min-h-0 flex items-center justify-center my-4"
            onClick={(e) => e.stopPropagation()}
          >
            {project.screenshots.length > 1 && (
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() =>
                  setZoomedSlideIdx(
                    (zoomedSlideIdx - 1 + project.screenshots.length) %
                      project.screenshots.length,
                  )
                }
                className="absolute left-2 sm:left-4 z-10 inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-black/50 hover:bg-black/75 text-white cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}

            <img
              src={zoomedSlide.src}
              alt={zoomedSlide.caption}
              className="max-w-full max-h-full object-contain rounded-lg"
            />

            {project.screenshots.length > 1 && (
              <button
                type="button"
                aria-label="Next slide"
                onClick={() =>
                  setZoomedSlideIdx(
                    (zoomedSlideIdx + 1) % project.screenshots.length,
                  )
                }
                className="absolute right-2 sm:right-4 z-10 inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-black/50 hover:bg-black/75 text-white cursor-pointer"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}
    </article>
  );
};
