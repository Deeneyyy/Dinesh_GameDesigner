import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import {
  PortfolioProject,
  allPortfolioProjects,
} from '../content/featuredProjects';
import { PortfolioRoute } from '../routing/portfolioRoutes';
import { getSiteTheme } from './themeTokens';

type WorkIndexPageProps = {
  isNightMode: boolean;
  initialCategory?: string;
  onNavigate: (route: PortfolioRoute) => void;
};

type DisciplineFilter = 'all' | 'game-design' | 'visual-design' | 'featured';
type SortMode = 'curated' | 'year-desc' | 'year-asc' | 'title-asc';

export const WorkIndexPage: React.FC<WorkIndexPageProps> = ({
  isNightMode,
  initialCategory,
  onNavigate,
}) => {
  const t = getSiteTheme(isNightMode);

  const [filter, setFilter] = useState<DisciplineFilter>(() => {
    if (initialCategory === 'visual-design') return 'visual-design';
    if (initialCategory === 'featured') return 'featured';
    if (initialCategory === 'game-design') return 'game-design';
    return 'all';
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('curated');

  const counts = useMemo(() => {
    return {
      all: allPortfolioProjects.length,
      featured: allPortfolioProjects.filter((p) => p.isPrimaryFeatured).length,
      gameDesign: allPortfolioProjects.filter(
        (p) => p.discipline === 'game-design',
      ).length,
      visualDesign: allPortfolioProjects.filter(
        (p) => p.discipline === 'visual-design',
      ).length,
    };
  }, []);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = allPortfolioProjects.filter((p) => {
      if (filter === 'featured' && !p.isPrimaryFeatured) return false;
      if (filter === 'game-design' && p.discipline !== 'game-design')
        return false;
      if (filter === 'visual-design' && p.discipline !== 'visual-design')
        return false;

      if (!q) return true;
      const haystack = [
        p.title,
        p.category,
        p.description,
        p.role,
        p.year,
        ...p.tags,
        ...p.tools,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    if (sortMode === 'year-desc') {
      list = [...list].sort((a, b) => Number(b.year) - Number(a.year));
    } else if (sortMode === 'year-asc') {
      list = [...list].sort((a, b) => Number(a.year) - Number(b.year));
    } else if (sortMode === 'title-asc') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    }

    return list;
  }, [filter, searchQuery, sortMode]);

  const filterButtons: { id: DisciplineFilter; label: string; count: number }[] =
    [
      { id: 'all', label: 'All Works', count: counts.all },
      { id: 'game-design', label: 'Game Design', count: counts.gameDesign },
      { id: 'visual-design', label: 'Visual Design', count: counts.visualDesign },
      { id: 'featured', label: 'Featured', count: counts.featured },
    ];

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12">
      {/* Header */}
      <div className={`pb-6 border-b ${t.border}`}>
        <p
          className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}
        >
          Work Index · deendesigns.in Archive
        </p>
        <div className="mt-2 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1
              className={`font-sans text-3xl sm:text-4xl font-extrabold tracking-[-0.025em] ${t.textPrimary}`}
            >
              Game design and visual works
            </h1>
            <p className={`mt-2 font-sans text-sm sm:text-base max-w-[60ch] ${t.textSecondary}`}>
              Catalog of {allPortfolioProjects.length} shipped game systems,
              level deconstructions, prototypes, and visual studies.
            </p>
          </div>
          <div
            className={`font-mono text-xs tabular-nums shrink-0 ${t.textMuted}`}
          >
            Showing {filteredProjects.length} of {allPortfolioProjects.length}
          </div>
        </div>

        {/* Filter Tabs + Search + Sort Controls */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter works by discipline"
            className="flex flex-wrap items-center gap-1.5"
          >
            {filterButtons.map((btn) => {
              const active = filter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`work-filter-${btn.id}`}
                  onClick={() => setFilter(btn.id)}
                  className={`min-h-[44px] md:min-h-[38px] px-3.5 py-2 rounded-lg border font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                    active ? t.primaryBtn : t.secondaryBtn
                  } ${t.focusRing}`}
                >
                  <span>{btn.label}</span>
                  <span className="ml-1.5 opacity-75 tabular-nums">
                    ({btn.count})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search
                className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${t.textMuted}`}
              />
              <input
                type="search"
                role="searchbox"
                aria-label="Search works"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, tool, tag..."
                className={`w-full min-h-[44px] md:min-h-[38px] pl-9 pr-8 py-1.5 rounded-lg border font-sans text-sm transition-colors ${
                  isNightMode
                    ? 'bg-[#0C1524] border-[#F1F5F9]/16 text-[#F1F5F9] placeholder:text-[#7D90A5]'
                    : 'bg-white border-[#142024]/16 text-[#142024] placeholder:text-[#7A8286]'
                } ${t.focusRing}`}
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                  className={`absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded cursor-pointer ${t.textMuted} hover:${t.textPrimary}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <label className="inline-flex items-center gap-2">
              <span className={`font-mono text-[11px] uppercase ${t.textMuted}`}>
                Sort
              </span>
              <select
                aria-label="Sort works"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className={`min-h-[44px] md:min-h-[38px] px-3 py-1.5 rounded-lg border font-mono text-xs cursor-pointer ${
                  isNightMode
                    ? 'bg-[#0C1524] border-[#F1F5F9]/16 text-[#F1F5F9]'
                    : 'bg-white border-[#142024]/16 text-[#142024]'
                } ${t.focusRing}`}
              >
                <option value="curated">Featured order</option>
                <option value="year-desc">Newest first</option>
                <option value="year-asc">Oldest first</option>
                <option value="title-asc">Title A to Z</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Works Grid */}
      {filteredProjects.length === 0 ? (
        <div
          className={`mt-10 p-10 rounded-xl border text-center ${t.surfaceBg} ${t.border}`}
        >
          <p className={`font-sans text-base font-semibold ${t.textPrimary}`}>
            No works matched &ldquo;{searchQuery}&rdquo;. Clear the search or
            switch tabs to see all {allPortfolioProjects.length} projects.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setSearchQuery('');
            }}
            className={`mt-4 inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-lg border font-mono text-xs uppercase tracking-wider cursor-pointer ${t.primaryBtn} ${t.focusRing}`}
          >
            Show all works
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filteredProjects.map((proj: PortfolioProject) => (
            <button
              key={proj.id}
              type="button"
              data-testid={`work-card-${proj.slug}`}
              onClick={() =>
                onNavigate({ page: 'project', slug: proj.slug })
              }
              className={`group rounded-xl overflow-hidden border text-left flex flex-col transition-all duration-200 cursor-pointer ${t.cardBg} ${t.cardHoverBg} ${t.border} ${t.accentBorderHover} ${t.focusRing}`}
            >
              {/* Uncropped 23:18 Cover Framing */}
              <div
                className={`w-full aspect-[23/18] overflow-hidden flex items-center justify-center ${t.matteBg}`}
              >
                <img
                  src={proj.thumbnail}
                  alt={proj.title}
                  loading="lazy"
                  className="w-full h-full object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                />
              </div>

              <div
                className={`p-4 sm:p-5 flex-1 flex flex-col justify-between border-t ${t.border}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h2
                      className={`font-sans text-base sm:text-[17px] font-bold tracking-[-0.01em] group-hover:${t.accentText} transition-colors ${t.textPrimary}`}
                    >
                      {proj.title}
                    </h2>
                    <ArrowUpRight
                      className={`w-4 h-4 shrink-0 mt-0.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${t.accentText}`}
                    />
                  </div>

                  {/* Quiet inline metadata with · separator (no pill clutter) */}
                  <p
                    className={`mt-1 font-mono text-[11px] tabular-nums ${t.textMuted}`}
                  >
                    {proj.discipline === 'game-design'
                      ? 'Game Design'
                      : 'Visual Design'}
                    <span className="mx-1.5 opacity-45">·</span>
                    {proj.year}
                    {proj.isPrimaryFeatured ? (
                      <>
                        <span className="mx-1.5 opacity-45">·</span>
                        <span className={t.accentText}>Featured</span>
                      </>
                    ) : null}
                  </p>

                  <p
                    className={`mt-2.5 font-sans text-xs sm:text-[13px] leading-relaxed line-clamp-2 ${t.textSecondary}`}
                  >
                    {proj.description}
                  </p>
                </div>

                <p
                  className={`mt-3 pt-2.5 border-t font-mono text-[10.5px] truncate ${t.border} ${t.textMuted}`}
                >
                  {proj.tools.slice(0, 4).join(' · ')}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
