import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Box } from 'lucide-react';
import {
  allPortfolioProjects,
  featuredProjects,
  gameDesignProjects,
  visualDesignProjects,
} from '../content/featuredProjects';
import { BEHANCE_SHOWCASE_PROJECTS } from '../content/behanceProjects';
import { experienceEntries } from '../content/experience';
import { resumeProfile } from '../content/resume';
import { PortfolioRoute } from '../routing/portfolioRoutes';
import { AdaptiveFeaturedGrid } from '../ui/AdaptiveFeaturedGrid';
import { getSiteTheme } from './themeTokens';

type LandingPageProps = {
  isNightMode: boolean;
  onNavigate: (route: PortfolioRoute) => void;
  onEnterStudioMode?: () => void;
};

export const LandingPage: React.FC<LandingPageProps> = ({
  isNightMode,
  onNavigate,
  onEnterStudioMode,
}) => {
  const t = getSiteTheme(isNightMode);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <div className="w-full">
      {/* 1. EDITORIAL HERO SECTION */}
      <section
        aria-label="Portfolio introduction"
        className={`border-b ${t.border}`}
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-8">
              {/* Quiet Inline Identity Line (Zero Pill-Badge Clutter) */}
              <p
                className={`font-mono text-xs sm:text-[13px] tracking-[0.04em] uppercase ${t.textMuted}`}
              >
                <span className={`font-semibold ${t.textPrimary}`}>
                  {resumeProfile.name}
                </span>
                <span aria-hidden="true" className="mx-2 opacity-45">
                  ·
                </span>
                <span>{resumeProfile.title}</span>
                <span
                  aria-hidden="true"
                  className="hidden sm:inline mx-2 opacity-45"
                >
                  ·
                </span>
                <span className="hidden sm:inline">
                  M.Des Game Design · BFA Painting
                </span>
              </p>

              {/* Editorial Display Headline */}
              <h1
                style={{ textWrap: 'balance' }}
                className={`mt-4 font-sans text-[34px] sm:text-5xl lg:text-[56px] font-extrabold leading-[1.04] tracking-[-0.03em] ${t.textPrimary}`}
              >
                Building worlds.
                <br />
                <span className={t.accentText}>Designing experiences.</span>
              </h1>

              <p
                className={`mt-4 sm:mt-5 font-sans text-[15px] sm:text-[17px] leading-[1.62] max-w-[58ch] ${t.textSecondary}`}
              >
                Game designer, level architect, and visual artist crafting
                tactical gameplay systems, player-first onboarding, and
                expressive visual worlds from concept sketch to playable build.
              </p>

              {/* Action Row (Thumb-friendly >=44px targets) */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  data-testid="landing-explore-work-btn"
                  onClick={() => onNavigate({ page: 'work' })}
                  className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg border font-sans text-[13px] font-bold tracking-[0.02em] transition-colors cursor-pointer ${t.primaryBtn} ${t.focusRing}`}
                >
                  <span>Explore Game Design</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </button>

                <button
                  type="button"
                  data-testid="landing-visual-design-btn"
                  onClick={() => onNavigate({ page: 'visual-design' })}
                  className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg border font-sans text-[13px] font-semibold transition-colors cursor-pointer ${t.secondaryBtn} ${t.focusRing}`}
                >
                  <span>Visual Design &amp; Arts</span>
                </button>

                {onEnterStudioMode && (
                  <button
                    type="button"
                    data-testid="landing-enter-3d-btn"
                    onClick={onEnterStudioMode}
                    className={`hidden md:inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg border font-sans text-[13px] font-semibold transition-colors cursor-pointer ${t.secondaryBtn} ${t.focusRing}`}
                  >
                    <Box className={`w-4 h-4 ${t.accentText}`} strokeWidth={1.85} />
                    <span>Enter 3D Studio</span>
                  </button>
                )}

                <a
                  href={resumeProfile.links.portfolioHome}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 min-h-[44px] px-2 font-mono text-xs transition-colors ${t.textMuted} hover:${t.accentText} ${t.focusRing}`}
                >
                  <span>deendesigns.in</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Right Editorial Index Column */}
            <div className="lg:col-span-4">
              <div className={`border-t ${t.border} pt-4 lg:pt-0 lg:border-t-0`}>
                <div
                  className={`font-mono text-[11px] uppercase tracking-[0.08em] mb-3 ${t.textMuted}`}
                >
                  Portfolio Index
                </div>
                <div className={`divide-y ${t.border} border-y ${t.border}`}>
                  {[
                    {
                      num: '01',
                      label: 'Game Design Archive',
                      meta: `${gameDesignProjects.length} Projects`,
                      route: { page: 'work' } as PortfolioRoute,
                    },
                    {
                      num: '02',
                      label: 'Visual Design & Behance',
                      meta: `${visualDesignProjects.length + BEHANCE_SHOWCASE_PROJECTS.length} Works`,
                      route: { page: 'visual-design' } as PortfolioRoute,
                    },
                    {
                      num: '03',
                      label: 'Curriculum Vitae',
                      meta: 'Experience · Tools',
                      route: { page: 'resume' } as PortfolioRoute,
                    },
                    {
                      num: '04',
                      label: 'Studio Contact',
                      meta: 'Direct Mail & Socials',
                      route: { page: 'contact' } as PortfolioRoute,
                    },
                  ].map((item) => (
                    <button
                      key={item.num}
                      type="button"
                      onClick={() => onNavigate(item.route)}
                      className={`group w-full min-h-[44px] py-2.5 px-1 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${t.focusRing}`}
                    >
                      <span className="inline-flex items-center gap-3 min-w-0">
                        <span
                          className={`font-mono text-xs tabular-nums ${t.accentText}`}
                        >
                          {item.num}
                        </span>
                        <span
                          className={`font-sans text-sm font-semibold truncate group-hover:${t.accentText} transition-colors ${t.textPrimary}`}
                        >
                          {item.label}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-2 shrink-0">
                        <span
                          className={`font-mono text-[11px] tabular-nums ${t.textMuted}`}
                        >
                          {item.meta}
                        </span>
                        <ArrowUpRight
                          className={`w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${t.textMuted} group-hover:${t.accentText}`}
                        />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ADAPTIVE FEATURED (4) CASE STUDIES — ZERO-CROP 23:18 FRAMING */}
      <section
        aria-label="Featured Game Design Works"
        className={`border-b ${t.border}`}
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <p
                className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}
              >
                01 · Selected Game Design
              </p>
              <h2
                className={`mt-1.5 font-sans text-2xl sm:text-3xl font-bold tracking-[-0.02em] ${t.textPrimary}`}
              >
                Featured Case Studies
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate({ page: 'work' })}
              className={`inline-flex items-center gap-1.5 min-h-[44px] px-2 font-mono text-xs uppercase tracking-wider cursor-pointer transition-colors ${t.accentText} hover:underline ${t.focusRing}`}
            >
              <span>All {allPortfolioProjects.length} Works</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile (<640px): Clean Uncropped 23:18 Vertical Stack */}
          <div className="grid grid-cols-1 gap-4 sm:hidden">
            {featuredProjects.map((proj) => (
              <button
                key={proj.id}
                type="button"
                data-testid={`landing-mobile-featured-${proj.id}`}
                onClick={() =>
                  onNavigate({ page: 'project', slug: proj.slug })
                }
                className={`group w-full rounded-xl overflow-hidden border text-left transition-colors cursor-pointer ${t.cardBg} ${t.border} ${t.accentBorderHover} ${t.focusRing}`}
              >
                <div
                  className={`w-full aspect-[23/18] flex items-center justify-center overflow-hidden ${t.matteBg}`}
                >
                  <img
                    src={proj.thumbnail}
                    alt={proj.title}
                    className="w-full h-full object-contain object-center"
                  />
                </div>
                <div className={`px-4 py-3 border-t ${t.border}`}>
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className={`font-sans text-base font-bold ${t.textPrimary}`}
                    >
                      {proj.title}
                    </h3>
                    <span
                      className={`font-mono text-xs tabular-nums ${t.accentText}`}
                    >
                      {proj.year} ↗
                    </span>
                  </div>
                  <p
                    className={`mt-1 font-mono text-[11px] truncate ${t.textMuted}`}
                  >
                    {proj.category}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Tablet & Desktop (>=640px): Proportional Viewport-Adaptive 23:18 Grid */}
          <div className="hidden sm:block h-[min(64vh,640px)] min-h-[380px] w-full">
            <AdaptiveFeaturedGrid
              projects={featuredProjects}
              hoveredIndex={hoveredIdx}
              onHoverProject={setHoveredIdx}
              onSelectProject={(proj) =>
                onNavigate({ page: 'project', slug: proj.slug })
              }
              testIdPrefix="landing-featured-card"
              imageLoading="eager"
              maxGridWidth={1280}
              theme={isNightMode ? 'night' : 'day'}
            />
          </div>
        </div>
      </section>

      {/* 3. PRACTICE & EXPERIENCE SNAPSHOT */}
      <section aria-label="Practice and recent experience">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4">
              <p
                className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}
              >
                02 · Practice
              </p>
              <h2
                className={`mt-1.5 font-sans text-2xl sm:text-[28px] font-bold tracking-[-0.02em] ${t.textPrimary}`}
              >
                Systems, Space &amp; Craft
              </h2>
              <p className={`mt-3 font-sans text-sm leading-relaxed ${t.textSecondary}`}>
                Combining fine-art foundations from GCFA Chennai with Master of
                Design training in Game Design to ship readable mechanics,
                responsive player onboarding, and cohesive visual direction.
              </p>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'resume' })}
                className={`mt-5 inline-flex items-center gap-1.5 min-h-[44px] font-mono text-xs uppercase tracking-wider cursor-pointer ${t.accentText} hover:underline ${t.focusRing}`}
              >
                <span>Full Resume &amp; Credentials</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="lg:col-span-8">
              <div className={`divide-y ${t.border} border-y ${t.border}`}>
                {experienceEntries.map((exp) => (
                  <div
                    key={exp.id}
                    className="py-4 sm:py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4"
                  >
                    <div
                      className={`sm:col-span-4 font-mono text-xs tabular-nums ${t.textMuted}`}
                    >
                      {exp.periodLabel}
                    </div>
                    <div className="sm:col-span-8">
                      <div
                        className={`font-sans text-[15px] font-bold ${t.textPrimary}`}
                      >
                        {exp.role}
                        <span className="mx-1.5 opacity-45">·</span>
                        <span className={t.accentText}>{exp.organization}</span>
                      </div>
                      <p
                        className={`mt-1.5 font-sans text-sm leading-relaxed ${t.textSecondary}`}
                      >
                        {exp.summary}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
