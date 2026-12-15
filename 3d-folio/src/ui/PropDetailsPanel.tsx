import React from 'react';
import {
  ArrowUpRight,
  ExternalLink,
  FileText,
  Globe,
  Images,
  RotateCcw,
  X,
} from 'lucide-react';
import { DrawerId } from '../components/DrawerSystem';
import { InspectedPropInfo } from '../components/PropInspector';
import {
  GALLERY_COLLECTIONS,
  GalleryCollectionId,
} from '../content/visualArtsGallery';
import { getRichPropDetails } from '../content/propDetails';
import { SubpagePopupTarget } from './SubpagePopupModal';
import { resolvePrimarySectionForTarget } from '../utils/studioClickRouter';
import {
  PortfolioRoute,
  resolveRouteForStudioTarget,
  resolveRouteFromPortfolioUrl,
} from '../routing/portfolioRoutes';

type PropDetailsPanelProps = {
  propInfo: InspectedPropInfo;
  mappedGalleryId?: GalleryCollectionId | null;
  openDrawerId?: DrawerId | null;
  isNightMode?: boolean;
  onFocusPropById?: (propId: string) => boolean;
  onSelectSection?: (index: number) => void;
  onToggleDrawer?: (id: DrawerId) => void;
  onOpenGallery?: (id: GalleryCollectionId) => void;
  onOpenSubpage?: (target: SubpagePopupTarget) => void;
  onOpenRoute?: (route: PortfolioRoute) => void;
  onOpenResume?: () => void;
  onClose: () => void;
};

/**
 * Close-up 3D component showcase section (left-framed 3D close-up + right editorial panel on desktop,
 * bottom sheet on mobile) matching the studio's warm alabaster palette in Day Mode and
 * smoked obsidian + luminous turquoise in Night Mode.
 */
export const PropDetailsPanel: React.FC<PropDetailsPanelProps> = ({
  propInfo,
  mappedGalleryId = null,
  openDrawerId = null,
  isNightMode = false,
  onFocusPropById,
  onSelectSection,
  onToggleDrawer,
  onOpenGallery,
  onOpenSubpage,
  onOpenRoute,
  onOpenResume,
  onClose,
}) => {
  const details = getRichPropDetails(propInfo);
  const propNativeRoute = resolveRouteForStudioTarget({
    propId: propInfo.propId,
    drawerId: openDrawerId,
  });

  const primaryWebsiteUrl =
    details.relevantWebsites?.[0]?.url ??
    (details.linkAction?.kind === 'subpage' ? details.linkAction.url : null) ??
    details.collectionItems?.[0]?.url ??
    null;

  const primaryWebsiteLabel =
    details.relevantWebsites?.[0]?.label ??
    (details.linkAction?.kind === 'subpage' ? details.linkAction.label : null) ??
    (details.collectionItems?.[0] ? `Open ${details.collectionItems[0].title}` : null);

  const openPortfolioUrlOrRoute = (url: string, title?: string) => {
    const resolved = resolveRouteFromPortfolioUrl(url);
    if (resolved && onOpenRoute) {
      onOpenRoute(resolved);
      return true;
    }
    if (onOpenSubpage) {
      onOpenSubpage({ url, title });
      return true;
    }
    return false;
  };

  const handleRelatedClick = (targetPropId: string) => {
    if (targetPropId.startsWith('drawer-') && onToggleDrawer) {
      const idNum = Number(targetPropId.replace('drawer-', '')) as DrawerId;
      if (idNum === 1 || idNum === 2 || idNum === 3) {
        onToggleDrawer(idNum);
        return;
      }
    }
    const primarySection = resolvePrimarySectionForTarget(targetPropId, null);
    if (primarySection && onSelectSection) {
      onClose();
      onSelectSection(primarySection.sectionIndex);
      return;
    }
    onFocusPropById?.(targetPropId);
  };

  return (
    <>
      {/* Bottom-Left Close-Up Section Caption & Direct Launch Bar beneath the zoomed-in 3D component */}
      <div
        data-testid="prop-closeup-direct-bar"
        className="pointer-events-none hidden md:flex fixed left-24 lg:left-28 bottom-7 z-30 items-center"
      >
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl bg-[#0F1B26] border border-[#2DD4BF]/35 px-3.5 py-2 shadow-[0_14px_34px_rgba(8,15,24,0.38)] text-[#FAF8F5]">
          <div className="min-w-0 pr-1">
            <p className="text-[10px] font-mono uppercase tracking-[0.09em] text-[#5EEAD4]">
              Close-Up View
            </p>
            <p className="text-xs font-bold tracking-[0.01em] text-[#FAF8F5] max-w-[210px] truncate">
              {details.title}
            </p>
          </div>

          {propNativeRoute && onOpenRoute ? (
            <button
              type="button"
              onClick={() => onOpenRoute(propNativeRoute)}
              data-testid="prop-closeup-primary-website-link"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9494] hover:bg-[#10ABA9] text-white px-3 py-1.5 text-xs font-bold tracking-[0.02em] transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4]"
            >
              <span>
                {primaryWebsiteLabel ?? 'Open in Portfolio'}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
            </button>
          ) : primaryWebsiteUrl && primaryWebsiteLabel ? (
            <a
              href={primaryWebsiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (openPortfolioUrlOrRoute(primaryWebsiteUrl, primaryWebsiteLabel)) {
                  e.preventDefault();
                }
              }}
              data-testid="prop-closeup-primary-website-link"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9494] hover:bg-[#10ABA9] text-white px-3 py-1.5 text-xs font-bold tracking-[0.02em] transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4]"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
              <span>{primaryWebsiteLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
            </a>
          ) : null}
        </div>
      </div>

      {/* Right-Hand Editorial Close-Up Section Panel */}
      <aside
        data-testid="prop-inspection-banner"
        aria-label={`Close-up section: ${details.title}`}
        className="pointer-events-none fixed inset-x-0 bottom-0 md:inset-y-0 md:left-auto md:right-0 z-30 flex items-end md:items-center justify-center md:justify-end px-3 pb-3 sm:px-6 sm:pb-6 md:px-10 md:py-20"
      >
        <div
          data-touch-scroll="true"
          className={`pointer-events-auto relative w-full max-w-lg md:w-[424px] lg:w-[452px] max-h-[54vh] md:max-h-[82vh] overflow-y-auto editorial-scroll rounded-2xl backdrop-blur-xl transition-colors ${
            isNightMode
              ? 'bg-[#0C1524]/95 border border-white/15 ring-1 ring-[#42C2C9]/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_22px_54px_rgba(0,0,0,0.62)] text-[#F1F5F9]'
              : 'bg-[#F6F1E9] border border-[#D4C7B4] ring-1 ring-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_22px_52px_rgba(24,20,16,0.18)] text-[#142024]'
          }`}
        >
          {/* Hairline Architectural Top Accent Bar */}
          <div
            aria-hidden="true"
            className={`h-[3px] w-full rounded-t-2xl ${
              isNightMode
                ? 'bg-gradient-to-r from-[#0F7E7B] via-[#42C2C9] to-[#D8B67A]'
                : 'bg-gradient-to-r from-[#095C63] via-[#B88C4A] to-[#DFC08A]'
            }`}
          />

          <div className="p-5 sm:p-6">
            {/* Header Row: Category Eyebrow + Close Button */}
            <div className="flex items-start justify-between gap-3">
              <p
                className={`text-[11px] font-mono font-semibold uppercase tracking-[0.09em] pt-1 leading-snug ${
                  isNightMode ? 'text-[#42C2C9]' : 'text-[#095C63]'
                }`}
              >
                {details.eyebrow}
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label={`Close ${details.title} details`}
                className={`inline-flex items-center justify-center w-9 h-9 rounded-lg transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 ${
                  isNightMode
                    ? 'bg-white/[0.08] hover:bg-white/[0.15] text-[#E6EEF6] focus-visible:ring-[#42C2C9]'
                    : 'bg-[#ECE4D7] hover:bg-[#E1D7C6] text-[#142024] focus-visible:ring-[#095C63]'
                }`}
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>

            {/* Object Title & Editorial Headline */}
            <div className="mt-2.5">
              <h2
                className={`font-sans text-2xl sm:text-[26px] font-bold tracking-[-0.02em] leading-tight ${
                  isNightMode ? 'text-[#F8FAFC]' : 'text-[#142024]'
                }`}
              >
                {details.title}
              </h2>
              <p
                className={`mt-1.5 text-sm font-medium leading-snug ${
                  isNightMode ? 'text-[#A8BACB]' : 'text-[#5A4F43]'
                }`}
              >
                {details.headline}
              </p>
            </div>

            {/* Hairline Editorial Rule */}
            <div
              className={`my-4 h-px w-full ${
                isNightMode
                  ? 'bg-gradient-to-r from-white/15 via-white/10 to-transparent'
                  : 'bg-gradient-to-r from-[#D9CEBC] via-[#C8B9A2] to-transparent'
              }`}
            />

            {/* Main Grounded Description */}
            <p
              className={`text-sm sm:text-[15px] leading-relaxed ${
                isNightMode ? 'text-[#D5E1EC]' : 'text-[#253035]'
              }`}
            >
              {details.description}
            </p>

            {/* Curated Interactive Item List (Books, Manga, Games, Design Links) with New-Tab Website Links */}
            {details.collectionItems && details.collectionItems.length > 0 && (
              <div
                data-testid="prop-collection-list"
                className={`mt-4 pt-4 border-t ${
                  isNightMode ? 'border-white/12' : 'border-[#DED4C4]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <p
                    className={`text-[10.5px] font-mono font-semibold uppercase tracking-[0.09em] ${
                      isNightMode ? 'text-[#42C2C9]' : 'text-[#095C63]'
                    }`}
                  >
                    {details.collectionTitle || 'Included Collection'}
                  </p>
                  <span
                    className={`text-[10px] font-mono uppercase tracking-[0.06em] ${
                      isNightMode ? 'text-[#8FA4B8]' : 'text-[#7A6347]'
                    }`}
                  >
                    Opens in New Tab
                  </span>
                </div>
                <ul className="space-y-1.5">
                  {details.collectionItems.map((item) => (
                    <li key={`${item.title}-${item.url}`}>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => {
                          if (openPortfolioUrlOrRoute(item.url, item.title)) {
                            e.preventDefault();
                          }
                        }}
                        className={`group flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition-all focus:outline-none focus-visible:ring-2 ${
                          isNightMode
                            ? 'bg-[#121F32]/90 hover:bg-[#172840] border-white/10 hover:border-[#42C2C9]/55 shadow-[0_4px_14px_rgba(0,0,0,0.28)] focus-visible:ring-[#42C2C9]'
                            : 'bg-[#FDFBF7] hover:bg-white border-[#DFD5C5] hover:border-[#095C63]/65 shadow-[0_2px_8px_rgba(20,32,36,0.04)] hover:shadow-[0_6px_16px_rgba(20,32,36,0.09)] focus-visible:ring-[#095C63]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            aria-hidden="true"
                            className="w-2.5 h-8 rounded-sm shrink-0 border border-white/15"
                            style={{
                              backgroundColor: item.accentHex || '#095C63',
                            }}
                          />
                          <div className="min-w-0">
                            <p
                              className={`font-sans text-[13px] font-bold transition-colors truncate ${
                                isNightMode
                                  ? 'text-[#F1F5F9] group-hover:text-[#5EEAD4]'
                                  : 'text-[#142024] group-hover:text-[#095C63]'
                              }`}
                            >
                              {item.title}
                            </p>
                            {item.subtitle && (
                              <p
                                className={`text-[11px] truncate ${
                                  isNightMode
                                    ? 'text-[#95A8BC]'
                                    : 'text-[#66594A]'
                                }`}
                              >
                                {item.subtitle}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {item.badge && (
                            <span
                              className={`hidden sm:inline-block text-[10px] font-mono uppercase tracking-[0.05em] px-2 py-0.5 rounded ${
                                isNightMode
                                  ? 'text-[#C6D6E6] bg-white/[0.08]'
                                  : 'text-[#6B5A46] bg-[#EFE8DC]'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                          <span
                            className={`inline-flex items-center justify-center w-7 h-7 rounded-md transition-colors ${
                              isNightMode
                                ? 'bg-white/[0.08] group-hover:bg-[#0F7E7B] text-[#DCE7F2] group-hover:text-white'
                                : 'bg-[#ECE4D7] group-hover:bg-[#095C63] text-[#142024] group-hover:text-[#FAF8F5]'
                            }`}
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
                          </span>
                        </div>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Relevant External Websites Section */}
            {details.relevantWebsites && details.relevantWebsites.length > 0 && (
              <div
                data-testid="prop-relevant-websites"
                className={`mt-4 pt-4 border-t ${
                  isNightMode ? 'border-white/12' : 'border-[#DED4C4]'
                }`}
              >
                <p
                  className={`text-[10.5px] font-mono font-semibold uppercase tracking-[0.09em] mb-2 ${
                    isNightMode ? 'text-[#D8B67A]' : 'text-[#7A6347]'
                  }`}
                >
                  Relevant Websites
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {details.relevantWebsites.map((site) => (
                    <a
                      key={`${site.label}-${site.url}`}
                      href={site.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`group flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-all focus:outline-none focus-visible:ring-2 ${
                        isNightMode
                          ? 'bg-[#121F32]/90 hover:bg-[#172840] border-white/10 hover:border-[#42C2C9]/55 focus-visible:ring-[#42C2C9]'
                          : 'bg-[#FDFBF7] hover:bg-white border-[#DFD5C5] hover:border-[#095C63]/65 focus-visible:ring-[#095C63]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-bold transition-colors truncate ${
                            isNightMode
                              ? 'text-[#F1F5F9] group-hover:text-[#5EEAD4]'
                              : 'text-[#142024] group-hover:text-[#095C63]'
                          }`}
                        >
                          {site.label}
                        </p>
                        <p
                          className={`text-[10.5px] font-mono truncate flex items-center gap-1 mt-0.5 ${
                            isNightMode ? 'text-[#8FA4B8]' : 'text-[#6E6050]'
                          }`}
                        >
                          <Globe
                            className={`w-3 h-3 shrink-0 ${
                              isNightMode ? 'text-[#42C2C9]' : 'text-[#095C63]'
                            }`}
                            strokeWidth={1.8}
                          />
                          <span className="truncate">{site.domain}</span>
                        </p>
                      </div>
                      <ArrowUpRight
                        className={`w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                          isNightMode ? 'text-[#42C2C9]' : 'text-[#095C63]'
                        }`}
                        strokeWidth={2}
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Optional Studio / Craft Note */}
            {details.studioNote && (
              <div
                className={`mt-4 rounded-xl border px-3.5 py-3 ${
                  isNightMode
                    ? 'bg-[#121F32]/85 border-white/10'
                    : 'bg-[#EFE8DC]/75 border-[#DDD2C0]'
                }`}
              >
                {details.studioNoteLabel && (
                  <p
                    className={`text-[10.5px] font-mono uppercase tracking-[0.09em] mb-1 ${
                      isNightMode ? 'text-[#D8B67A]' : 'text-[#7A6347]'
                    }`}
                  >
                    {details.studioNoteLabel}
                  </p>
                )}
                <p
                  className={`text-[13px] leading-relaxed ${
                    isNightMode ? 'text-[#C6D5E4]' : 'text-[#384247]'
                  }`}
                >
                  {details.studioNote}
                </p>
              </div>
            )}

            {/* Optional Course / Feature Highlights List */}
            {details.highlights && details.highlights.length > 0 && (
              <div
                className={`mt-4 pt-3.5 border-t ${
                  isNightMode ? 'border-white/12' : 'border-[#DED4C4]'
                }`}
              >
                <p
                  className={`text-[10.5px] font-mono uppercase tracking-[0.09em] mb-2 ${
                    isNightMode ? 'text-[#D8B67A]' : 'text-[#7A6347]'
                  }`}
                >
                  Included Modules
                </p>
                <ul className="space-y-1.5">
                  {details.highlights.map((item) => (
                    <li
                      key={item}
                      className={`flex items-start gap-2 text-[13px] ${
                        isNightMode ? 'text-[#D5E1EC]' : 'text-[#222D32]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`font-medium shrink-0 ${
                          isNightMode ? 'text-[#42C2C9]' : 'text-[#095C63]'
                        }`}
                      >
                        ·
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Architectural Specification Metadata Rows */}
            {details.specs.length > 0 && (
              <div
                className={`mt-4 pt-3.5 border-t ${
                  isNightMode ? 'border-white/12' : 'border-[#DED4C4]'
                }`}
              >
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5">
                  {details.specs.map((spec) => (
                    <div key={spec.label} className="min-w-0">
                      <dt
                        className={`text-[10px] font-mono uppercase tracking-[0.09em] ${
                          isNightMode ? 'text-[#D8B67A]' : 'text-[#7A6347]'
                        }`}
                      >
                        {spec.label}
                      </dt>
                      <dd
                        className={`text-[13px] font-medium leading-snug mt-0.5 ${
                          isNightMode ? 'text-[#EAF1F8]' : 'text-[#182328]'
                        }`}
                      >
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* Clean Unboxed Typographic Discipline Metadata */}
            {details.tags.length > 0 && (
              <div
                className={`mt-4 pt-3.5 border-t flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono ${
                  isNightMode
                    ? 'border-white/12 text-[#9FB2C6]'
                    : 'border-[#DED4C4] text-[#5B5246]'
                }`}
              >
                {details.tags.map((tag, index) => (
                  <React.Fragment key={tag}>
                    {index > 0 && (
                      <span
                        aria-hidden="true"
                        className={isNightMode ? 'text-white/25' : 'text-[#B8A996]'}
                      >
                        ·
                      </span>
                    )}
                    <span>{tag}</span>
                  </React.Fragment>
                ))}
              </div>
            )}

            {/* Related Nearby 3D Objects Quick-Hop */}
            {details.relatedProps.length > 0 && onFocusPropById && (
              <div
                className={`mt-4 pt-3.5 border-t ${
                  isNightMode ? 'border-white/12' : 'border-[#DED4C4]'
                }`}
              >
                <p
                  className={`text-[10.5px] font-mono uppercase tracking-[0.09em] mb-2 ${
                    isNightMode ? 'text-[#D8B67A]' : 'text-[#7A6347]'
                  }`}
                >
                  Inspect Nearby
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {details.relatedProps.map((rel) => (
                    <button
                      key={rel.propId}
                      type="button"
                      onClick={() => handleRelatedClick(rel.propId)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        isNightMode
                          ? 'bg-white/[0.07] hover:bg-white/[0.14] border-white/14 text-[#DCE7F2] hover:text-[#5EEAD4]'
                          : 'bg-[#ECE4D7] hover:bg-[#E1D7C6] border-[#D8CCB8] text-[#182328] hover:text-[#095C63]'
                      }`}
                    >
                      <span>{rel.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Primary Actions Bar */}
            <div
              className={`mt-5 pt-4 border-t flex flex-wrap items-center justify-between gap-2.5 ${
                isNightMode ? 'border-white/12' : 'border-[#DED4C4]'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                {mappedGalleryId && onOpenGallery && (
                  <button
                    type="button"
                    data-testid={`open-${mappedGalleryId}-gallery-btn`}
                    onClick={() => onOpenGallery(mappedGalleryId)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-[0.05em] transition-colors cursor-pointer whitespace-nowrap ${
                      isNightMode
                        ? 'bg-[#0F7E7B] hover:bg-[#139692] text-[#F0FDFA] border border-[#42C2C9]/45 shadow-[0_4px_16px_rgba(15,126,123,0.35)]'
                        : 'bg-[#095C63] hover:bg-[#0D6E76] text-[#FAF8F5] shadow-[0_4px_12px_rgba(9,92,99,0.22)]'
                    }`}
                  >
                    <Images className="w-3.5 h-3.5" strokeWidth={1.8} />
                    <span>
                      {GALLERY_COLLECTIONS[mappedGalleryId].comingSoon
                        ? `${GALLERY_COLLECTIONS[mappedGalleryId].title} · Coming Soon`
                        : `Open ${GALLERY_COLLECTIONS[mappedGalleryId].title}`}
                    </span>
                  </button>
                )}

                {details.linkAction &&
                  (details.linkAction.kind === 'resume' ? (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenRoute
                          ? onOpenRoute({ page: 'resume' })
                          : onOpenResume?.()
                      }
                      className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-[0.05em] transition-colors cursor-pointer whitespace-nowrap ${
                        mappedGalleryId
                          ? isNightMode
                            ? 'bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-[#E6EEF6]'
                            : 'bg-[#ECE4D7] hover:bg-[#E1D7C6] border border-[#DDD2C0] text-[#142024]'
                          : isNightMode
                            ? 'bg-[#0F7E7B] hover:bg-[#139692] text-[#F0FDFA] border border-[#42C2C9]/45 shadow-[0_4px_16px_rgba(15,126,123,0.35)]'
                            : 'bg-[#095C63] hover:bg-[#0D6E76] text-[#FAF8F5] shadow-[0_4px_12px_rgba(9,92,99,0.22)]'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" strokeWidth={1.8} />
                      <span>{details.linkAction.label}</span>
                    </button>
                  ) : (
                    <a
                      href={details.linkAction.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (
                          openPortfolioUrlOrRoute(
                            details.linkAction!.kind === 'subpage'
                              ? details.linkAction!.url
                              : '',
                            details.linkAction!.label,
                          )
                        ) {
                          e.preventDefault();
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-[0.05em] transition-colors cursor-pointer whitespace-nowrap ${
                        mappedGalleryId
                          ? isNightMode
                            ? 'bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-[#E6EEF6]'
                            : 'bg-[#ECE4D7] hover:bg-[#E1D7C6] border border-[#DDD2C0] text-[#142024]'
                          : isNightMode
                            ? 'bg-[#0F7E7B] hover:bg-[#139692] text-[#F0FDFA] border border-[#42C2C9]/45 shadow-[0_4px_16px_rgba(15,126,123,0.35)]'
                            : 'bg-[#095C63] hover:bg-[#0D6E76] text-[#FAF8F5] shadow-[0_4px_12px_rgba(9,92,99,0.22)]'
                      }`}
                    >
                      <span>{details.linkAction.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.8} />
                    </a>
                  ))}

                {!details.linkAction && !mappedGalleryId && propNativeRoute && onOpenRoute && (
                  <button
                    type="button"
                    data-testid="prop-open-native-route-btn"
                    onClick={() => onOpenRoute(propNativeRoute)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-[0.05em] transition-colors cursor-pointer whitespace-nowrap ${
                      isNightMode
                        ? 'bg-[#0F7E7B] hover:bg-[#139692] text-[#F0FDFA] border border-[#42C2C9]/45 shadow-[0_4px_16px_rgba(15,126,123,0.35)]'
                        : 'bg-[#095C63] hover:bg-[#0D6E76] text-[#FAF8F5] shadow-[0_4px_12px_rgba(9,92,99,0.22)]'
                    }`}
                  >
                    <span>Open Related Case Study</span>
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.8} />
                  </button>
                )}

                {openDrawerId && onToggleDrawer && (
                  <button
                    type="button"
                    data-testid="close-active-drawer-btn"
                    onClick={() => onToggleDrawer(openDrawerId)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border text-xs font-bold uppercase tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap ${
                      isNightMode
                        ? 'bg-white/[0.07] hover:bg-white/[0.14] border-white/15 text-[#E6EEF6]'
                        : 'bg-[#ECE4D7] hover:bg-[#E1D7C6] border-[#DDD2C0] text-[#142024]'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.8} />
                    <span>Close Drawer</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                data-testid="exit-prop-inspection-btn"
                onClick={onClose}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border text-xs font-bold uppercase tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 ${
                  isNightMode
                    ? 'bg-white/[0.07] hover:bg-white/[0.14] border-white/15 text-[#E6EEF6] focus-visible:ring-[#42C2C9]'
                    : 'bg-[#ECE4D7] hover:bg-[#E1D7C6] border-[#DDD2C0] text-[#142024] focus-visible:ring-[#095C63]'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>Return to Room (Esc)</span>
              </button>
            </div>

            {/* Subtle 3D Close-Up Controls Hint */}
            <p
              className={`mt-3 text-[11px] font-mono ${
                isNightMode ? 'text-[#7F95AA]' : 'text-[#7C7163]'
              }`}
            >
              Drag to orbit close-up · Scroll to switch sections · Esc to return
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
