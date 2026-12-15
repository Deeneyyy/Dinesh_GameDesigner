import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  MoveHorizontal,
  MoveVertical,
  X,
} from 'lucide-react';
import {
  GALLERY_COLLECTIONS,
  GalleryCollectionId,
  VisualArtPlateItem,
} from '../content/visualArtsGallery';

interface PortfolioPlateCardProps {
  item: VisualArtPlateItem;
  isHovered: boolean;
  isNightMode?: boolean;
  onMouseEnterPlate: (item: VisualArtPlateItem) => void;
  onMouseLeavePlate: () => void;
  onSelectPlate: (item: VisualArtPlateItem) => void;
  layoutMode: 'horizontal' | 'vertical';
}

export const PortfolioPlateCard: React.FC<PortfolioPlateCardProps> = ({
  item,
  isHovered,
  isNightMode = false,
  onMouseEnterPlate,
  onMouseLeavePlate,
  onSelectPlate,
  layoutMode,
}) => {
  const [imageError, setImageError] = useState(false);

  return (
    <div
      data-testid={`gallery-plate-${item.galleryId}-${item.id}`}
      className={`group relative select-none cursor-pointer transition-transform duration-300 ease-out will-change-transform ${
        layoutMode === 'horizontal' ? 'shrink-0' : 'w-full'
      } ${isHovered ? 'z-20 scale-[1.08]' : 'z-0 scale-100'}`}
      onMouseEnter={() => onMouseEnterPlate(item)}
      onMouseLeave={onMouseLeavePlate}
      onClick={() => onSelectPlate(item)}
      role="button"
      tabIndex={0}
      aria-label={item.title}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectPlate(item);
        }
      }}
    >
      <div
        style={{
          aspectRatio: `${item.widthAt1080p} / 1080`,
        }}
        className={`${
          layoutMode === 'horizontal'
            ? 'relative h-[min(22dvh,160px)] sm:h-[185px] lg:h-[210px] w-auto overflow-hidden'
            : 'relative w-full h-auto overflow-hidden'
        } ${isNightMode ? 'bg-[#0C1422]' : 'bg-white'}`}
      >
        {!imageError ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            width={item.widthAt1080p}
            height={1080}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImageError(true)}
            style={{
              transform: item.mirrorX ? 'scaleX(-1)' : 'none',
              filter: item.cssFilter,
            }}
            className="w-full h-full object-cover block pointer-events-none"
          />
        ) : (
          <div
            className={`w-full h-full ${isNightMode ? 'bg-[#0C1422]' : 'bg-white'}`}
          />
        )}
      </div>
    </div>
  );
};

interface KineticLoopGalleryProps {
  items: VisualArtPlateItem[];
  axis: 'horizontal' | 'vertical';
  hoveredItem: VisualArtPlateItem | null;
  isPaused?: boolean;
  isNightMode?: boolean;
  onHoverPlate: (item: VisualArtPlateItem, trackIndex: number) => void;
  onLeavePlate: () => void;
  onSelectPlate: (item: VisualArtPlateItem) => void;
}

const TRACK_COUNT = 3;
const BASE_TRACK_SPEEDS = [34, 26, 38];

function wrapOffset(offset: number, halfSpan: number): number {
  if (halfSpan <= 0) return offset;
  let next = offset % halfSpan;
  if (next > 0) next -= halfSpan;
  if (next <= -halfSpan) next += halfSpan;
  return next;
}

export const KineticLoopGallery: React.FC<KineticLoopGalleryProps> = ({
  items,
  axis,
  hoveredItem,
  isPaused = false,
  isNightMode = false,
  onHoverPlate,
  onLeavePlate,
  onSelectPlate,
}) => {
  const tracks = useMemo(() => {
    const buckets: VisualArtPlateItem[][] = Array.from(
      { length: TRACK_COUNT },
      () => [],
    );
    items.forEach((item, idx) => {
      buckets[idx % TRACK_COUNT].push(item);
    });
    return buckets;
  }, [items]);

  const trackRefs = useRef<Array<HTMLDivElement | null>>([null, null, null]);
  const offsetsRef = useRef<number[]>([0, 0, 0]);
  const currentVelocitiesRef = useRef<number[]>([1, 1, 1]);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: false,
  });
  const suppressClickRef = useRef(false);

  const applyOffsetsDelta = (deltaPx: number) => {
    for (let i = 0; i < TRACK_COUNT; i++) {
      const el = trackRefs.current[i];
      if (!el) continue;
      if (axis === 'horizontal') {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          offsetsRef.current[i] = wrapOffset(
            offsetsRef.current[i] + deltaPx,
            halfWidth,
          );
          el.style.transform = `translate3d(${offsetsRef.current[i].toFixed(2)}px, 0px, 0px)`;
        }
      } else {
        const halfHeight = el.scrollHeight / 2;
        if (halfHeight > 0) {
          offsetsRef.current[i] = wrapOffset(
            offsetsRef.current[i] + deltaPx,
            halfHeight,
          );
          el.style.transform = `translate3d(0px, ${offsetsRef.current[i].toFixed(2)}px, 0px)`;
        }
      }
    }
  };

  useEffect(() => {
    offsetsRef.current = [0, 0, 0];
    trackRefs.current.forEach((el) => {
      if (el) {
        el.style.transform = 'translate3d(0px, 0px, 0px)';
      }
    });
  }, [axis, items]);

  useEffect(() => {
    let animationFrameId: number;
    let lastTimestamp = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTimestamp) / 1000, 0.064);
      lastTimestamp = now;

      for (let i = 0; i < TRACK_COUNT; i++) {
        const el = trackRefs.current[i];
        if (!el) continue;

        const isTrackPaused =
          isPaused || hoveredItem !== null || dragRef.current.active;
        const targetFactor = isTrackPaused ? 0 : 1;
        const smoothing = 1 - Math.exp(-18 * dt);
        currentVelocitiesRef.current[i] +=
          (targetFactor - currentVelocitiesRef.current[i]) * smoothing;

        if (Math.abs(currentVelocitiesRef.current[i]) < 0.001) {
          currentVelocitiesRef.current[i] = 0;
        }

        const direction = i % 2 === 0 ? -1 : 1;
        const speedPxPerSec =
          BASE_TRACK_SPEEDS[i] * currentVelocitiesRef.current[i];

        if (axis === 'horizontal') {
          const halfWidth = el.scrollWidth / 2;
          if (halfWidth > 0) {
            offsetsRef.current[i] = wrapOffset(
              offsetsRef.current[i] + direction * speedPxPerSec * dt,
              halfWidth,
            );
            el.style.transform = `translate3d(${offsetsRef.current[i].toFixed(2)}px, 0px, 0px)`;
          }
        } else {
          const halfHeight = el.scrollHeight / 2;
          if (halfHeight > 0) {
            offsetsRef.current[i] = wrapOffset(
              offsetsRef.current[i] + direction * speedPxPerSec * dt,
              halfHeight,
            );
            el.style.transform = `translate3d(0px, ${offsetsRef.current[i].toFixed(2)}px, 0px)`;
          }
        }
      }

      animationFrameId = requestAnimationFrame(step);
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [axis, hoveredItem, isPaused]);

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.lastX;
    const dy = e.clientY - drag.lastY;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 8) {
        drag.moved = true;
        onLeavePlate();
      }
    }
    if (drag.moved) {
      applyOffsetsDelta(axis === 'horizontal' ? dx : dy);
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    if (drag.moved) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    }
    dragRef.current.active = false;
    dragRef.current.pointerId = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLElement>) => {
    const dominant =
      Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (dominant !== 0) {
      applyOffsetsDelta(-dominant * 0.65);
    }
  };

  const handleCardSelect = (item: VisualArtPlateItem) => {
    if (suppressClickRef.current) return;
    onSelectPlate(item);
  };

  if (axis === 'horizontal') {
    return (
      <section
        aria-label="Kinetic Horizontal Gallery"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onWheel={handleWheel}
        className={`w-full py-2 space-y-4 sm:space-y-6 overflow-x-hidden select-none touch-none flex flex-col justify-center ${
          isNightMode ? 'bg-[#070E1A]' : 'bg-white'
        }`}
      >
        {tracks.map((trackItems, trackIndex) => {
          const loopedItems = [...trackItems, ...trackItems];
          return (
            <div key={`h-track-${trackIndex}`} className="relative w-full py-1.5 sm:py-2">
              <div
                ref={(el) => {
                  trackRefs.current[trackIndex] = el;
                }}
                className="flex items-center gap-6 sm:gap-12 w-max px-6 sm:px-8 will-change-transform"
              >
                {loopedItems.map((item, idx) => (
                  <PortfolioPlateCard
                    key={`h-${trackIndex}-${item.id}-${idx}`}
                    item={item}
                    isHovered={hoveredItem?.id === item.id}
                    isNightMode={isNightMode}
                    onMouseEnterPlate={(it) => onHoverPlate(it, trackIndex)}
                    onMouseLeavePlate={onLeavePlate}
                    onSelectPlate={handleCardSelect}
                    layoutMode="horizontal"
                  />
                ))}
              </div>
            </div>
          );
        })}
      </section>
    );
  }

  return (
    <section
      aria-label="Kinetic Vertical Gallery"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onWheel={handleWheel}
      className={`w-full max-w-[1360px] mx-auto px-4 sm:px-12 h-full flex-1 min-h-0 select-none touch-none ${
        isNightMode ? 'bg-[#070E1A]' : 'bg-white'
      }`}
    >
      <div
        className={`relative h-full overflow-hidden ${
          isNightMode ? 'bg-[#070E1A]' : 'bg-white'
        }`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-14 h-full">
          {tracks.map((trackItems, trackIndex) => {
            const loopedItems = [...trackItems, ...trackItems];
            return (
              <div
                key={`v-track-${trackIndex}`}
                className={`relative h-full px-2 sm:px-3 ${
                  trackIndex === 1 ? 'hidden sm:block' : ''
                } ${trackIndex === 2 ? 'hidden lg:block' : ''}`}
              >
                <div
                  ref={(el) => {
                    trackRefs.current[trackIndex] = el;
                  }}
                  className="flex flex-col items-center gap-8 sm:gap-10 pb-10 will-change-transform"
                >
                  {loopedItems.map((item, idx) => (
                    <PortfolioPlateCard
                      key={`v-${trackIndex}-${item.id}-${idx}`}
                      item={item}
                      isHovered={hoveredItem?.id === item.id}
                      isNightMode={isNightMode}
                      onMouseEnterPlate={(it) => onHoverPlate(it, trackIndex)}
                      onMouseLeavePlate={onLeavePlate}
                      onSelectPlate={handleCardSelect}
                      layoutMode="vertical"
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

interface PortfolioLightboxModalProps {
  item: VisualArtPlateItem | null;
  allItems: VisualArtPlateItem[];
  isNightMode?: boolean;
  onClose: () => void;
  onSelectItem: (item: VisualArtPlateItem) => void;
}

export const PortfolioLightboxModal: React.FC<PortfolioLightboxModalProps> = ({
  item,
  allItems,
  isNightMode = false,
  onClose,
  onSelectItem,
}) => {
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowRight') {
        const currentIndex = allItems.findIndex((i) => i.id === item.id);
        if (currentIndex !== -1) {
          const nextIndex = (currentIndex + 1) % allItems.length;
          onSelectItem(allItems[nextIndex]);
        }
      } else if (e.key === 'ArrowLeft') {
        const currentIndex = allItems.findIndex((i) => i.id === item.id);
        if (currentIndex !== -1) {
          const prevIndex =
            (currentIndex - 1 + allItems.length) % allItems.length;
          onSelectItem(allItems[prevIndex]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [item, allItems, onClose, onSelectItem]);

  if (!item) return null;

  const currentIndex = allItems.findIndex((i) => i.id === item.id);
  const prevItem =
    currentIndex !== -1
      ? allItems[(currentIndex - 1 + allItems.length) % allItems.length]
      : null;
  const nextItem =
    currentIndex !== -1
      ? allItems[(currentIndex + 1) % allItems.length]
      : null;

  return (
    <div
      data-testid="visual-arts-lightbox"
      className={`fixed inset-0 h-[100dvh] z-[70] flex items-center justify-center p-4 sm:p-10 select-none ${
        isNightMode ? 'bg-[#050A14]' : 'bg-white'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Expanded 1080p Image"
      onClick={onClose}
      onTouchStart={(e) => {
        if (e.touches.length === 1) {
          swipeStartRef.current = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY,
          };
        }
      }}
      onTouchEnd={(e) => {
        const start = swipeStartRef.current;
        swipeStartRef.current = null;
        if (!start || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - start.x;
        const dy = e.changedTouches[0].clientY - start.y;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          if (dx < 0 && nextItem) onSelectItem(nextItem);
          if (dx > 0 && prevItem) onSelectItem(prevItem);
        }
      }}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label="Close expanded image"
        className={`fixed top-4 right-4 sm:top-6 sm:right-6 z-20 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-2 transition-colors cursor-pointer ${
          isNightMode
            ? 'text-[#9FB2C6] hover:text-white'
            : 'text-zinc-500 hover:text-zinc-900'
        }`}
      >
        <X className="w-5 h-5" />
      </button>

      {prevItem && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectItem(prevItem);
          }}
          aria-label="Previous image"
          className={`fixed left-2 sm:left-8 top-1/2 -translate-y-1/2 z-20 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-2 transition-colors cursor-pointer ${
            isNightMode
              ? 'text-[#9FB2C6] hover:text-white'
              : 'text-zinc-400 hover:text-zinc-900'
          }`}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      )}

      {nextItem && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectItem(nextItem);
          }}
          aria-label="Next image"
          className={`fixed right-2 sm:right-8 top-1/2 -translate-y-1/2 z-20 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-2 transition-colors cursor-pointer ${
            isNightMode
              ? 'text-[#9FB2C6] hover:text-white'
              : 'text-zinc-400 hover:text-zinc-900'
          }`}
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      )}

      {/* Expanded 1080p Height Uncropped Image */}
      <div
        style={{
          aspectRatio: `${item.widthAt1080p} / 1080`,
          width: `min(90vw, calc(86dvh * ${item.widthAt1080p} / 1080), ${item.widthAt1080p}px)`,
        }}
        className={`relative overflow-hidden flex items-center justify-center ${
          isNightMode ? 'bg-[#050A14]' : 'bg-white'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={item.imageUrl}
          alt={item.title}
          width={item.widthAt1080p}
          height={1080}
          referrerPolicy="no-referrer"
          style={{
            transform: item.mirrorX ? 'scaleX(-1)' : 'none',
            filter: item.cssFilter,
          }}
          className="w-full h-full object-contain block"
        />
      </div>
    </div>
  );
};

interface VisualArtsGalleryModalProps {
  activeGalleryId: GalleryCollectionId | null;
  isNightMode?: boolean;
  onSelectGallery: (galleryId: GalleryCollectionId) => void;
  onClose: () => void;
}

export const VisualArtsGalleryModal: React.FC<VisualArtsGalleryModalProps> = ({
  activeGalleryId,
  isNightMode = false,
  onSelectGallery,
  onClose,
}) => {
  const [axis, setAxis] = useState<'horizontal' | 'vertical'>('horizontal');
  const [hoveredItem, setHoveredItem] = useState<VisualArtPlateItem | null>(
    null,
  );
  const [expandedItem, setExpandedItem] = useState<VisualArtPlateItem | null>(
    null,
  );

  useEffect(() => {
    setHoveredItem(null);
    setExpandedItem(null);
  }, [activeGalleryId]);

  useEffect(() => {
    if (!activeGalleryId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !expandedItem) {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeGalleryId, expandedItem, onClose]);

  if (!activeGalleryId) return null;

  const collection = GALLERY_COLLECTIONS[activeGalleryId];
  const isComingSoon =
    collection.comingSoon || collection.items.length === 0;

  return (
    <div
      data-testid="visual-arts-gallery-modal"
      data-gallery-id={collection.id}
      role="dialog"
      aria-modal="true"
      aria-label={collection.title}
      className={`fixed inset-0 h-[100dvh] z-[60] pointer-events-auto flex flex-col justify-between overflow-hidden select-none transition-colors ${
        isNightMode
          ? 'bg-[#070E1A] text-[#F1F5F9]'
          : 'bg-white text-zinc-900'
      }`}
    >
      {/* Minimal Top Bar (Horizontal / Vertical Loop Toggle + Close Icon) */}
      <header
        className={`w-full px-4 sm:px-12 pt-3 sm:pt-5 pb-2 flex items-center justify-end gap-2 z-30 ${
          isNightMode ? 'bg-[#070E1A]' : 'bg-white'
        }`}
      >
        {!isComingSoon && (
          <div
            role="group"
            aria-label="Loop Direction"
            className="flex items-center gap-1"
          >
            <button
              type="button"
              onClick={() => setAxis('horizontal')}
              aria-label="Horizontal Loop"
              title="Horizontal Loop"
              className={`min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-2 rounded transition-colors cursor-pointer ${
                axis === 'horizontal'
                  ? isNightMode
                    ? 'bg-[#0F7E7B] text-white'
                    : 'bg-zinc-900 text-white'
                  : isNightMode
                    ? 'text-[#8FA4B8] hover:text-white'
                    : 'text-zinc-400 hover:text-zinc-900'
              }`}
            >
              <MoveHorizontal className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setAxis('vertical')}
              aria-label="Vertical Loop"
              title="Vertical Loop"
              className={`min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-2 rounded transition-colors cursor-pointer ${
                axis === 'vertical'
                  ? isNightMode
                    ? 'bg-[#0F7E7B] text-white'
                    : 'bg-zinc-900 text-white'
                  : isNightMode
                    ? 'text-[#8FA4B8] hover:text-white'
                    : 'text-zinc-400 hover:text-zinc-900'
              }`}
            >
              <MoveVertical className="w-4 h-4" />
            </button>
          </div>
        )}

        <button
          type="button"
          data-testid="close-visual-arts-gallery-btn"
          onClick={onClose}
          aria-label="Close Gallery"
          title="Close Gallery"
          className={`min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-2 rounded transition-colors cursor-pointer ${
            isNightMode
              ? 'text-[#9FB2C6] hover:text-white'
              : 'text-zinc-500 hover:text-zinc-900'
          }`}
        >
          <X className="w-5 h-5" />
        </button>
      </header>

      {/* Centered Pure Image Kinetic Stage or Coming Soon State */}
      <main
        className={`flex-1 min-h-0 flex flex-col justify-center overflow-hidden ${
          isNightMode ? 'bg-[#070E1A]' : 'bg-white'
        }`}
      >
        {isComingSoon ? (
          <div
            data-testid="gallery-coming-soon"
            className="max-w-lg mx-auto px-6 text-center flex flex-col items-center"
          >
            <p
              className={`font-mono text-[11px] uppercase tracking-[0.14em] ${
                isNightMode ? 'text-[#5EEAD4]' : 'text-[#0C636A]'
              }`}
            >
              {collection.kicker}
            </p>
            <h2
              className={`mt-3 font-sans text-2xl sm:text-4xl font-extrabold tracking-tight ${
                isNightMode ? 'text-[#F8FAFC]' : 'text-zinc-900'
              }`}
            >
              {collection.title}
            </h2>
            <p
              className={`mt-3 font-sans text-sm sm:text-base leading-relaxed ${
                isNightMode ? 'text-[#9FB2C6]' : 'text-zinc-600'
              }`}
            >
              {collection.subtitle}
            </p>
            <div
              className={`mt-6 inline-flex items-center px-3.5 py-1.5 rounded-full border font-mono text-[11px] uppercase tracking-[0.14em] ${
                isNightMode
                  ? 'border-[#42C2C9]/35 bg-[#0F7E7B]/20 text-[#5EEAD4]'
                  : 'border-zinc-300 bg-zinc-100 text-zinc-700'
              }`}
            >
              Gallery Coming Soon
            </div>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onSelectGallery('digital-painting')}
                className={`min-h-[44px] px-5 py-2.5 rounded-lg font-mono text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
                  isNightMode
                    ? 'bg-[#0F7E7B] hover:bg-[#139692] text-white'
                    : 'bg-[#095C63] hover:bg-[#0D6E76] text-white'
                }`}
              >
                Explore Digital Painting Gallery
              </button>
              <button
                type="button"
                onClick={onClose}
                className={`min-h-[44px] px-4 py-2.5 rounded-lg border font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                  isNightMode
                    ? 'border-white/15 text-[#CBD8E6] hover:bg-white/[0.06]'
                    : 'border-zinc-300 text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                Back to Studio
              </button>
            </div>
          </div>
        ) : (
          <KineticLoopGallery
            items={collection.items}
            axis={axis}
            hoveredItem={hoveredItem}
            isPaused={expandedItem !== null}
            isNightMode={isNightMode}
            onHoverPlate={(item) => setHoveredItem(item)}
            onLeavePlate={() => setHoveredItem(null)}
            onSelectPlate={(item) => {
              setHoveredItem(null);
              setExpandedItem(item);
            }}
          />
        )}
      </main>

      {/* Pure Frameless Fullscreen 1080p Image Expansion on Click */}
      <PortfolioLightboxModal
        item={expandedItem}
        allItems={collection.items}
        isNightMode={isNightMode}
        onClose={() => {
          setHoveredItem(null);
          setExpandedItem(null);
        }}
        onSelectItem={(item) => setExpandedItem(item)}
      />
    </div>
  );
};
