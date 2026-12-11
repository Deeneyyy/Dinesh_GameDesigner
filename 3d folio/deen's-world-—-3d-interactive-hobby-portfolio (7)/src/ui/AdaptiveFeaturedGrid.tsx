import React, { useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PortfolioProject } from '../content/featuredProjects';

/**
 * Exact natural aspect ratio of the 4 featured game design covers
 * (920×720, 920×720, 1381×1080 → 1.278; de_dust2 1050×788 → 1.332).
 */
export const FEATURED_THUMBNAIL_ASPECT = 23 / 18;

export type FeaturedGridLayoutMetrics = {
  columns: 2 | 4;
  rows: 2 | 1;
  gap: number;
  captionHeight: number;
  cardWidth: number;
  imageHeight: number;
  cardHeight: number;
  gridWidth: number;
  gridHeight: number;
};

/**
 * Computes the largest zero-crop grid dimensions for 4 featured thumbnails
 * so every thumbnail preserves its full 23:18 artwork and all 4 cards + caption bars
 * fit simultaneously inside the available container width and height without clipping.
 *
 * - Prefers a balanced 2×2 grid on standard desktop, tablet, and portrait screens.
 * - Automatically switches to a 1×4 horizontal row on ultra-wide or very short
 *   landscape screens whenever 1×4 yields noticeably larger uncropped thumbnails.
 */
export function computeFeaturedGridMetrics(
  containerWidth: number,
  containerHeight: number,
  options?: {
    maxGridWidth?: number;
  },
): FeaturedGridLayoutMetrics {
  const safeW = Math.max(220, Math.floor(containerWidth));
  const safeH = Math.max(140, Math.floor(containerHeight));
  const effectiveMaxW = options?.maxGridWidth
    ? Math.min(safeW, options.maxGridWidth)
    : safeW;

  const isCompactWidth = safeW < 520;
  const isCompactHeight = safeH < 420;
  const gap = isCompactWidth || isCompactHeight ? 10 : 14;
  const captionHeight = isCompactWidth || isCompactHeight ? 32 : 38;

  // Border + rounding safety buffer (2px top/bottom per card)
  const borderAllowance = 2;

  // Candidate A: 2 columns × 2 rows
  const maxCardW2x2ByWidth = (effectiveMaxW - gap) / 2;
  const maxImgH2x2ByHeight =
    (safeH - gap) / 2 - captionHeight - borderAllowance;
  const maxCardW2x2ByHeight =
    Math.max(48, maxImgH2x2ByHeight) * FEATURED_THUMBNAIL_ASPECT;
  const cardW2x2 = Math.max(
    64,
    Math.floor(Math.min(maxCardW2x2ByWidth, maxCardW2x2ByHeight)),
  );

  // Candidate B: 4 columns × 1 row (for ultra-wide / short landscape viewports)
  const maxCardW1x4ByWidth = (effectiveMaxW - gap * 3) / 4;
  const maxImgH1x4ByHeight = safeH - captionHeight - borderAllowance;
  const maxCardW1x4ByHeight =
    Math.max(48, maxImgH1x4ByHeight) * FEATURED_THUMBNAIL_ASPECT;
  const cardW1x4 = Math.max(
    64,
    Math.floor(Math.min(maxCardW1x4ByWidth, maxCardW1x4ByHeight)),
  );

  // Use 1×4 only when screen is wide enough and it yields meaningfully larger thumbnails
  const useSingleRow = safeW >= 540 && cardW1x4 > cardW2x2 * 1.08;

  const columns: 2 | 4 = useSingleRow ? 4 : 2;
  const rows: 2 | 1 = useSingleRow ? 1 : 2;
  const cardWidth = useSingleRow ? cardW1x4 : cardW2x2;
  const imageHeight = Math.floor(cardWidth / FEATURED_THUMBNAIL_ASPECT);
  const cardHeight = imageHeight + captionHeight + borderAllowance;
  const gridWidth = columns * cardWidth + gap * (columns - 1);
  const gridHeight = rows * cardHeight + gap * (rows - 1);

  return {
    columns,
    rows,
    gap,
    captionHeight,
    cardWidth,
    imageHeight,
    cardHeight,
    gridWidth,
    gridHeight,
  };
}

export type AdaptiveFeaturedGridTheme = 'monitor' | 'day' | 'night';

export type AdaptiveFeaturedGridProps = {
  projects: PortfolioProject[];
  hoveredIndex: number | null;
  onHoverProject: (index: number | null) => void;
  onSelectProject: (project: PortfolioProject) => void;
  testIdPrefix: string;
  imageLoading?: 'eager' | 'lazy';
  maxGridWidth?: number;
  /** Optional scroll choreography vertical offset multiplier (used in 2D slide transitions) */
  staggerDelta?: number;
  theme?: AdaptiveFeaturedGridTheme;
  className?: string;
};

/**
 * Viewport-adaptive zero-crop showcase grid for the 4 featured game design covers.
 * Observes its own available stage dimensions and scales the 2×2 (or 1×4 on ultra-wide/short screens)
 * layout proportionally so all 4 thumbnails stay completely visible and uncropped on every screen size.
 */
export const AdaptiveFeaturedGrid: React.FC<AdaptiveFeaturedGridProps> = ({
  projects,
  hoveredIndex,
  onHoverProject,
  onSelectProject,
  testIdPrefix,
  imageLoading = 'eager',
  maxGridWidth = 1240,
  staggerDelta = 0,
  theme = 'monitor',
  className = '',
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>(
    () => ({
      width: typeof window !== 'undefined' ? Math.min(window.innerWidth - 64, 1120) : 960,
      height: typeof window !== 'undefined' ? Math.max(320, window.innerHeight * 0.62) : 560,
    }),
  );

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nextW = Math.floor(rect.width);
        const nextH = Math.floor(rect.height);
        setStageSize((prev) =>
          Math.abs(prev.width - nextW) > 1 || Math.abs(prev.height - nextH) > 1
            ? { width: nextW, height: nextH }
            : prev,
        );
      }
    };

    measure();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const metrics = computeFeaturedGridMetrics(stageSize.width, stageSize.height, {
    maxGridWidth,
  });

  const isCompactCaption = metrics.captionHeight <= 32 || metrics.cardWidth < 210;

  return (
    <div
      ref={stageRef}
      className={`relative w-full h-full min-h-0 flex items-center justify-center overflow-hidden ${className}`}
    >
      <div
        data-testid={`${testIdPrefix}-grid`}
        data-columns={metrics.columns}
        style={{
          width: `${metrics.gridWidth}px`,
          maxWidth: '100%',
          gap: `${metrics.gap}px`,
          gridTemplateColumns: `repeat(${metrics.columns}, minmax(0, 1fr))`,
        }}
        className="grid items-stretch"
      >
        {projects.map((proj, idx) => {
          const isHovered = hoveredIndex === idx;
          const cardStaggerY =
            staggerDelta !== 0 ? staggerDelta * (28 + (idx % 4) * 14) : 0;

          return (
            <button
              key={proj.id}
              type="button"
              data-testid={`${testIdPrefix}-${proj.id}`}
              onMouseEnter={() => onHoverProject(idx)}
              onMouseLeave={() => onHoverProject(null)}
              onClick={() => onSelectProject(proj)}
              style={
                cardStaggerY !== 0
                  ? { transform: `translate3d(0, ${cardStaggerY.toFixed(1)}px, 0)` }
                  : undefined
              }
              className={`group relative w-full rounded-lg sm:rounded-xl overflow-hidden border text-left flex flex-col transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 ${
                theme === 'day'
                  ? `bg-[#FAF7F2] focus-visible:ring-[#0C636A] ${
                      isHovered
                        ? 'border-[#0C636A] shadow-[0_12px_28px_rgba(12,99,106,0.14)] scale-[1.005]'
                        : 'border-[#142024]/12 hover:border-[#0C636A]/65'
                    }`
                  : theme === 'night'
                    ? `bg-[#0C1524] focus-visible:ring-[#42C2C9] ${
                        isHovered
                          ? 'border-[#42C2C9] shadow-[0_0_24px_rgba(66,194,201,0.2)] scale-[1.005]'
                          : 'border-[#F1F5F9]/12 hover:border-[#42C2C9]/65'
                      }`
                    : `bg-[#06090C] focus-visible:ring-[#40E8F5] ${
                        isHovered
                          ? 'border-[#40E8F5] shadow-[0_0_24px_rgba(64,232,245,0.22)] scale-[1.005]'
                          : 'border-white/[0.12] hover:border-[#40E8F5]/70'
                      }`
              }`}
            >
              {/* Full-frame 23:18 Uncropped Thumbnail Container */}
              <div
                className={`relative w-full aspect-[23/18] overflow-hidden flex items-center justify-center ${
                  theme === 'day'
                    ? 'bg-[#EFEAE1]'
                    : theme === 'night'
                      ? 'bg-[#070E1A]'
                      : 'bg-[#06090C]'
                }`}
              >
                <img
                  src={proj.thumbnail}
                  alt={proj.title}
                  loading={imageLoading}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                />
              </div>

              {/* Crisp 1-Line Caption Bar */}
              <div
                style={{ height: `${metrics.captionHeight}px` }}
                className={`w-full shrink-0 border-t flex items-center justify-between gap-1.5 ${
                  theme === 'day'
                    ? 'bg-[#FAF7F2] border-[#142024]/10'
                    : theme === 'night'
                      ? 'bg-[#0C1524] border-[#F1F5F9]/10'
                      : 'bg-[#10171B] border-white/[0.08]'
                } ${isCompactCaption ? 'px-2.5' : 'px-3.5 sm:px-4'}`}
              >
                <span
                  className={`font-sans font-bold tracking-tight truncate ${
                    theme === 'day' ? 'text-[#142024]' : 'text-[#FAF8F5]'
                  } ${isCompactCaption ? 'text-[11px]' : 'text-xs sm:text-sm'}`}
                >
                  {proj.title}
                </span>
                <span
                  className={`font-mono font-semibold uppercase tracking-wider shrink-0 inline-flex items-center gap-0.5 tabular-nums ${
                    theme === 'day'
                      ? 'text-[#0C636A]'
                      : theme === 'night'
                        ? 'text-[#42C2C9]'
                        : 'text-[#40E8F5]'
                  } ${
                    isCompactCaption ? 'text-[9.5px]' : 'text-[10.5px] sm:text-[11px]'
                  }`}
                >
                  <span className={metrics.cardWidth < 155 ? 'hidden' : 'inline'}>
                    {proj.year}
                  </span>
                  <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
