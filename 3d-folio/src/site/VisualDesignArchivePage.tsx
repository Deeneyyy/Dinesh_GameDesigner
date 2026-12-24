import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  LayoutGrid,
  List,
  Search,
  X,
} from 'lucide-react';
import {
  BEHANCE_PROFILE_URL,
  BEHANCE_SHOWCASE_PROJECTS,
  resolveNativeSlugForBehanceProject,
} from '../content/behanceProjects';
import { visualDesignProjects } from '../content/featuredProjects';
import {
  GALLERY_COLLECTIONS,
  GalleryCollectionId,
} from '../content/visualArtsGallery';
import {
  PortfolioRoute,
  VisualDesignTab,
  serializeRouteToPath,
} from '../routing/portfolioRoutes';
import { getSiteTheme } from './themeTokens';

type VisualDesignArchivePageProps = {
  isNightMode: boolean;
  initialTab?: VisualDesignTab;
  initialBehanceId?: string;
  onNavigate: (route: PortfolioRoute) => void;
};

type BehanceCategoryBucket =
  | 'all'
  | 'ui-ux'
  | 'game-art'
  | 'branding'
  | 'worldbuilding';

function classifyBehanceCategory(rawCategory: string): Exclude<BehanceCategoryBucket, 'all'> {
  const c = rawCategory.toLowerCase();
  if (c.includes('brand') || c.includes('logo') || c.includes('identity')) {
    return 'branding';
  }
  if (c.includes('ui') || c.includes('web') || c.includes('design archive')) {
    return 'ui-ux';
  }
  if (
    c.includes('worldbuilding') ||
    c.includes('3d') ||
    c.includes('storytelling') ||
    c.includes('motion') ||
    c.includes('framing')
  ) {
    return 'worldbuilding';
  }
  return 'game-art';
}

type ArchiveItem = {
  key: string;
  source: 'visual-design' | 'behance' | GalleryCollectionId;
  behanceBucket?: Exclude<BehanceCategoryBucket, 'all'>;
  title: string;
  subtitle: string;
  year: string;
  imageUrl: string;
  cssFilter?: string;
  mirrorX?: boolean;
  linkedProjectSlug?: string | null;
  externalUrl?: string;
};

export const VisualDesignArchivePage: React.FC<VisualDesignArchivePageProps> = ({
  isNightMode,
  initialTab = 'behance',
  initialBehanceId,
  onNavigate,
}) => {
  const t = getSiteTheme(isNightMode);
  const [activeTab, setActiveTab] = useState<VisualDesignTab>(initialTab);
  const [behanceCategory, setBehanceCategory] =
    useState<BehanceCategoryBucket>('all');
  const [viewLayout, setViewLayout] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [lightboxKey, setLightboxKey] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const behanceItems: ArchiveItem[] = useMemo(
    () =>
      BEHANCE_SHOWCASE_PROJECTS.map((b) => ({
        key: b.id,
        source: 'behance',
        behanceBucket: classifyBehanceCategory(b.category),
        title: b.title,
        subtitle: b.category,
        year: b.year,
        imageUrl: b.imagePath,
        linkedProjectSlug: resolveNativeSlugForBehanceProject(b),
        externalUrl: b.behanceUrl,
      })),
    [],
  );

  const allArchiveItems: ArchiveItem[] = useMemo(() => {
    const vdItems: ArchiveItem[] = visualDesignProjects.map((p) => ({
      key: `vd-${p.id}`,
      source: 'visual-design',
      title: p.title,
      subtitle: p.category.split('·')[0].trim(),
      year: p.year,
      imageUrl: p.thumbnail,
      linkedProjectSlug: p.slug,
      externalUrl: p.url,
    }));

    const galleryIds: GalleryCollectionId[] = [
      'painting',
      'digital-painting',
      'photography',
    ];
    const galleryItems: ArchiveItem[] = galleryIds.flatMap((gid) =>
      GALLERY_COLLECTIONS[gid].items.map((plate) => ({
        key: `${gid}-${plate.id}`,
        source: gid,
        title: plate.title,
        subtitle: `${plate.discipline} · ${plate.medium}`,
        year: plate.year,
        imageUrl: plate.imageUrl,
        cssFilter: plate.cssFilter,
        mirrorX: plate.mirrorX,
      })),
    );

    return [...behanceItems, ...vdItems, ...galleryItems];
  }, [behanceItems]);

  useEffect(() => {
    if (initialBehanceId) {
      const found = allArchiveItems.find((i) => i.key === initialBehanceId);
      if (found) {
        setLightboxKey(found.key);
      }
    }
  }, [initialBehanceId, allArchiveItems]);

  const dynamicBehanceFilters = useMemo(() => {
    const counts: Record<Exclude<BehanceCategoryBucket, 'all'>, number> = {
      'ui-ux': 0,
      'game-art': 0,
      branding: 0,
      worldbuilding: 0,
    };
    for (const item of behanceItems) {
      if (item.behanceBucket) {
        counts[item.behanceBucket] += 1;
      }
    }
    return [
      { id: 'all' as const, label: `All (${behanceItems.length})` },
      { id: 'ui-ux' as const, label: `UI / UX (${counts['ui-ux']})` },
      {
        id: 'game-art' as const,
        label: `Game Art & Design (${counts['game-art']})`,
      },
      {
        id: 'branding' as const,
        label: `Branding & Logos (${counts.branding})`,
      },
      {
        id: 'worldbuilding' as const,
        label: `Worldbuilding & 3D (${counts.worldbuilding})`,
      },
    ];
  }, [behanceItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allArchiveItems.filter((item) => {
      if (activeTab === 'all') {
        if (
          item.source === 'painting' ||
          item.source === 'digital-painting' ||
          item.source === 'photography'
        ) {
          const num = Number(item.key.split('-').pop() ?? 99);
          if (num > 5) return false;
        }
      } else if (item.source !== activeTab) {
        return false;
      }

      if (
        activeTab === 'behance' &&
        behanceCategory !== 'all' &&
        item.behanceBucket !== behanceCategory
      ) {
        return false;
      }

      if (!q) return true;
      return `${item.title} ${item.subtitle} ${item.year}`
        .toLowerCase()
        .includes(q);
    });
  }, [allArchiveItems, activeTab, behanceCategory, searchQuery]);

  const lightboxIndex = useMemo(
    () =>
      lightboxKey
        ? filteredItems.findIndex((item) => item.key === lightboxKey)
        : -1,
    [filteredItems, lightboxKey],
  );
  const lightboxItem =
    lightboxIndex >= 0 ? filteredItems[lightboxIndex] : null;

  useEffect(() => {
    if (!lightboxItem || filteredItems.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setLightboxKey(null);
      } else if (e.key === 'ArrowRight') {
        const nextIdx = (lightboxIndex + 1) % filteredItems.length;
        setLightboxKey(filteredItems[nextIdx].key);
      } else if (e.key === 'ArrowLeft') {
        const prevIdx =
          (lightboxIndex - 1 + filteredItems.length) % filteredItems.length;
        setLightboxKey(filteredItems[prevIdx].key);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [lightboxItem, lightboxIndex, filteredItems]);

  const handleCopyVisualsLink = () => {
    const path = serializeRouteToPath({ page: 'visual-design', tab: 'behance' });
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${path}`
        : `https://deendesigns.in${path}`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(shareUrl);
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const tabs: { id: VisualDesignTab; label: string }[] = [
    { id: 'behance', label: `Behance (${BEHANCE_SHOWCASE_PROJECTS.length})` },
    { id: 'visual-design', label: `Case Studies (${visualDesignProjects.length})` },
    { id: 'painting', label: 'Painting' },
    { id: 'digital-painting', label: 'Digital Painting' },
    { id: 'photography', label: 'Photography' },
    { id: 'all', label: 'All Works' },
  ];

  const handleTabSelect = (tabId: VisualDesignTab) => {
    setActiveTab(tabId);
    setBehanceCategory('all');
    onNavigate({ page: 'visual-design', tab: tabId });
  };

  const handleItemActivate = (item: ArchiveItem) => {
    if (item.linkedProjectSlug) {
      onNavigate({ page: 'project', slug: item.linkedProjectSlug });
    } else {
      setLightboxKey(item.key);
    }
  };

  return (
    <div
      data-testid="visuals-showcase-page"
      className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12"
    >
      {/* Editorial Header */}
      <div className={`pb-6 border-b ${t.border}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p
            className={`font-mono text-[11px] uppercase tracking-[0.08em] ${t.accentText}`}
          >
            Visuals &amp; Arts Archive · /visual-design
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="copy-visuals-link-btn"
              onClick={handleCopyVisualsLink}
              className={`inline-flex items-center gap-1.5 min-h-[44px] md:min-h-[38px] px-3 rounded-lg border font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer ${t.secondaryBtn} ${t.focusRing}`}
            >
              {copiedLink ? (
                <>
                  <Check className={`w-3.5 h-3.5 ${t.accentText}`} />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy archive link</span>
                </>
              )}
            </button>

            <a
              href={BEHANCE_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 min-h-[44px] md:min-h-[38px] px-3 rounded-lg border font-mono text-xs uppercase tracking-wider transition-colors ${t.secondaryBtn} ${t.focusRing}`}
            >
              <span>behance.net/deendinesh</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <h1
          className={`mt-3 font-sans text-3xl sm:text-4xl font-extrabold tracking-[-0.025em] ${t.textPrimary}`}
        >
          Visuals and Behance archive
        </h1>
        <p className={`mt-2 font-sans text-sm sm:text-base max-w-[64ch] ${t.textSecondary}`}>
          Visual design case studies, branding, concept art, and studio photography from Behance and fine-art practice.
        </p>

        {/* Collection Tabs */}
        <div className="mt-6 flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Visuals collections">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`visual-tab-${tab.id}`}
                onClick={() => handleTabSelect(tab.id)}
                className={`min-h-[44px] md:min-h-[38px] px-3.5 py-2 rounded-lg border font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                  active ? t.primaryBtn : t.secondaryBtn
                } ${t.focusRing}`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Dynamic Behance Category Filter Bar + Search + Grid/List Toggle */}
        <div className="mt-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          {activeTab === 'behance' ? (
            <div
              role="group"
              aria-label="Filter Behance visual categories"
              className="flex flex-wrap items-center gap-1.5"
            >
              {dynamicBehanceFilters.map((cat) => {
                const active = behanceCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={active}
                    data-testid={`behance-cat-${cat.id}`}
                    onClick={() => setBehanceCategory(cat.id)}
                    className={`min-h-[44px] md:min-h-[36px] px-3 py-1.5 rounded-lg border font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? isNightMode
                          ? 'bg-[#42C2C9]/18 border-[#42C2C9]/60 text-[#5EEAD4]'
                          : 'bg-[#0C636A]/10 border-[#0C636A]/55 text-[#0C636A] font-semibold'
                        : t.secondaryBtn
                    } ${t.focusRing}`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative flex-1 sm:w-64 sm:flex-none">
              <Search
                className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${t.textMuted}`}
              />
              <input
                type="search"
                role="searchbox"
                aria-label="Search visual works"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter title, category..."
                className={`w-full min-h-[44px] md:min-h-[38px] pl-9 pr-8 py-1.5 rounded-lg border font-sans text-sm ${
                  isNightMode
                    ? 'bg-[#0C1524] border-[#F1F5F9]/16 text-[#F1F5F9] placeholder:text-[#7D90A5]'
                    : 'bg-white border-[#142024]/16 text-[#142024] placeholder:text-[#7A8286]'
                } ${t.focusRing}`}
              />
            </div>

            <div
              role="group"
              aria-label="Listing presentation"
              className={`inline-flex items-center p-0.5 rounded-lg border shrink-0 ${t.border} ${t.surfaceBg}`}
            >
              <button
                type="button"
                data-testid="visuals-view-grid"
                aria-pressed={viewLayout === 'grid'}
                aria-label="Grid view"
                title="Grid view"
                onClick={() => setViewLayout('grid')}
                className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-[36px] md:min-h-[36px] rounded-md transition-colors cursor-pointer ${
                  viewLayout === 'grid'
                    ? t.primaryBtn
                    : `${t.textMuted} hover:${t.textPrimary}`
                } ${t.focusRing}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                data-testid="visuals-view-list"
                aria-pressed={viewLayout === 'list'}
                aria-label="List view"
                title="List view"
                onClick={() => setViewLayout('list')}
                className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-[36px] md:min-h-[36px] rounded-md transition-colors cursor-pointer ${
                  viewLayout === 'list'
                    ? t.primaryBtn
                    : `${t.textMuted} hover:${t.textPrimary}`
                } ${t.focusRing}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Coming Soon / Empty Search Fallback */}
      {(activeTab === 'painting' || activeTab === 'photography') &&
      GALLERY_COLLECTIONS[activeTab].comingSoon &&
      !searchQuery.trim() ? (
        <div
          data-testid={`visual-tab-coming-soon-${activeTab}`}
          className={`mt-8 rounded-2xl border p-8 sm:p-12 text-center max-w-2xl mx-auto ${t.cardBg} ${t.border}`}
        >
          <p className={`font-mono text-[11px] uppercase tracking-[0.12em] ${t.accentText}`}>
            {GALLERY_COLLECTIONS[activeTab].kicker}
          </p>
          <h2 className={`mt-2.5 font-sans text-2xl sm:text-3xl font-extrabold tracking-tight ${t.textPrimary}`}>
            {GALLERY_COLLECTIONS[activeTab].title} gallery in preparation
          </h2>
          <p className={`mt-2.5 font-sans text-sm sm:text-base max-w-[52ch] mx-auto ${t.textSecondary}`}>
            {GALLERY_COLLECTIONS[activeTab].subtitle}
          </p>
          <button
            type="button"
            onClick={() => handleTabSelect('digital-painting')}
            className={`mt-6 inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-lg font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer ${t.primaryBtn} ${t.focusRing}`}
          >
            <span>Browse digital painting ({GALLERY_COLLECTIONS['digital-painting'].items.length})</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className={`py-16 text-center font-sans text-sm ${t.textMuted}`}>
          No visual works matched &ldquo;{searchQuery}&rdquo;. Clear the search box or switch tabs to browse all plates.
        </div>
      ) : viewLayout === 'grid' ? (
        /* Grid Presentation (uncropped 404:316 Behance framing, zero static pill badges) */
        <div
          data-testid="visuals-grid-container"
          className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6"
        >
          {filteredItems.map((item) => (
            <article
              key={item.key}
              className={`group rounded-xl overflow-hidden border flex flex-col transition-colors ${t.cardBg} ${t.cardHoverBg} ${t.border} ${t.accentBorderHover}`}
            >
              <button
                type="button"
                data-testid={`visual-item-${item.key}`}
                onClick={() => handleItemActivate(item)}
                className={`w-full text-left flex-1 flex flex-col cursor-pointer ${t.focusRing}`}
              >
                <div
                  className={`w-full aspect-[404/316] overflow-hidden flex items-center justify-center ${
                    item.source === 'behance' ? 'bg-[#06090C]' : t.matteBg
                  }`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    style={{
                      transform: item.mirrorX ? 'scaleX(-1)' : undefined,
                      filter: item.cssFilter,
                    }}
                    className="w-full h-full object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  />
                </div>

                <div className={`p-4 flex-1 flex flex-col justify-between border-t ${t.border}`}>
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2
                        className={`font-sans text-[15px] font-bold leading-snug group-hover:${t.accentText} ${t.textPrimary}`}
                      >
                        {item.title}
                      </h2>
                      <ArrowUpRight
                        className={`w-4 h-4 shrink-0 mt-0.5 ${t.textMuted} group-hover:${t.accentText}`}
                      />
                    </div>
                    <p
                      className={`mt-1 font-mono text-[11px] tabular-nums truncate ${t.textMuted}`}
                    >
                      {item.subtitle} · {item.year}
                    </p>
                  </div>
                </div>
              </button>
            </article>
          ))}
        </div>
      ) : (
        /* Compact Editorial Index List Presentation */
        <div
          data-testid="visuals-list-container"
          className={`mt-8 border-y divide-y ${t.border}`}
        >
          {filteredItems.map((item) => (
            <div
              key={item.key}
              className={`group flex items-center justify-between gap-3 sm:gap-5 py-3 px-2 rounded-lg transition-colors ${t.cardHoverBg}`}
            >
              <button
                type="button"
                data-testid={`visual-list-item-${item.key}`}
                onClick={() => handleItemActivate(item)}
                className={`flex-1 min-w-0 flex items-center gap-3.5 sm:gap-5 text-left min-h-[44px] cursor-pointer ${t.focusRing}`}
              >
                <div
                  className={`w-24 sm:w-32 aspect-[404/316] rounded-md overflow-hidden shrink-0 flex items-center justify-center border ${t.border} ${
                    item.source === 'behance' ? 'bg-[#06090C]' : t.matteBg
                  }`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    style={{
                      transform: item.mirrorX ? 'scaleX(-1)' : undefined,
                      filter: item.cssFilter,
                    }}
                    className="w-full h-full object-contain object-center"
                  />
                </div>

                <div className="min-w-0 flex-1 grid grid-cols-1 md:grid-cols-12 gap-1 md:gap-4 items-center">
                  <div
                    className={`md:col-span-5 font-sans text-sm sm:text-[15px] font-bold truncate group-hover:${t.accentText} ${t.textPrimary}`}
                  >
                    {item.title}
                  </div>
                  <div
                    className={`md:col-span-5 font-mono text-[11px] truncate ${t.textMuted}`}
                  >
                    {item.subtitle}
                  </div>
                  <div
                    className={`md:col-span-2 font-mono text-[11px] tabular-nums ${t.textSecondary}`}
                  >
                    {item.year}
                  </div>
                </div>

                <span
                  className={`hidden sm:inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider shrink-0 ${t.accentText}`}
                >
                  <span>{item.linkedProjectSlug ? 'Case Study' : 'Preview'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>

              {item.externalUrl && (
                <a
                  href={item.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${item.title} on Behance`}
                  title="View Full Case Study on Behance"
                  className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-[36px] md:min-h-[36px] rounded-lg border shrink-0 ${t.secondaryBtn} ${t.focusRing}`}
                >
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {/* High-Resolution Preview Lightbox for Behance-Exclusive & Fine-Art Plates */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          data-testid="visual-archive-lightbox"
          onClick={() => setLightboxKey(null)}
          className={`fixed inset-0 z-50 flex flex-col justify-between p-4 sm:p-8 backdrop-blur-md ${
            isNightMode ? 'bg-[#040913]/95' : 'bg-[#142024]/92'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 text-[#F1F5F9]">
            <div className="min-w-0">
              <div className="font-sans text-sm sm:text-base font-bold truncate">
                {lightboxItem.title}
              </div>
              <div className="font-mono text-[11px] text-[#9FB2C6] tabular-nums truncate">
                {lightboxItem.subtitle} · {lightboxItem.year}
              </div>
            </div>

            <div
              className="flex items-center gap-2 shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              {lightboxItem.linkedProjectSlug && (
                <button
                  type="button"
                  onClick={() => {
                    const slug = lightboxItem.linkedProjectSlug!;
                    setLightboxKey(null);
                    onNavigate({ page: 'project', slug });
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg bg-[#0C636A] hover:bg-[#0F7E7B] text-white font-mono text-xs uppercase tracking-wider cursor-pointer"
                >
                  <span>Case Study</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}

              {lightboxItem.externalUrl && (
                <a
                  href={lightboxItem.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="lightbox-open-behance-cta"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg bg-[#0C636A] hover:bg-[#0F7E7B] text-white font-mono text-xs uppercase tracking-wider"
                >
                  <span>
                    {lightboxItem.externalUrl.includes('behance.net')
                      ? 'View Full Case Study on Behance'
                      : 'Open Interactive Showcase'}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}

              <button
                type="button"
                onClick={() => setLightboxKey(null)}
                aria-label="Close lightbox"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div
            className="relative flex-1 min-h-0 flex items-center justify-center my-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Previous artwork"
              onClick={() => {
                const prevIdx =
                  (lightboxIndex - 1 + filteredItems.length) %
                  filteredItems.length;
                setLightboxKey(filteredItems[prevIdx].key);
              }}
              className="absolute left-2 sm:left-4 z-10 inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-black/55 hover:bg-black/80 text-white cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <img
              src={lightboxItem.imageUrl}
              alt={lightboxItem.title}
              style={{
                transform: lightboxItem.mirrorX ? 'scaleX(-1)' : undefined,
                filter: lightboxItem.cssFilter,
              }}
              className="max-w-full max-h-full object-contain rounded-lg"
            />

            <button
              type="button"
              aria-label="Next artwork"
              onClick={() => {
                const nextIdx = (lightboxIndex + 1) % filteredItems.length;
                setLightboxKey(filteredItems[nextIdx].key);
              }}
              className="absolute right-2 sm:right-4 z-10 inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-black/55 hover:bg-black/80 text-white cursor-pointer"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
