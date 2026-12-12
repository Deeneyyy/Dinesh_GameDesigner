import React from 'react';
import type { VignetteStageId } from './Editorial2DView';

type MobileStickerStageProps = {
  stageId: VignetteStageId;
  alt: string;
  isNightMode?: boolean;
  scrollDelta?: number;
  presence?: number;
  onTap?: () => void;
  className?: string;
};

export const MOBILE_STICKER_STAGE_IDS: readonly VignetteStageId[] = [
  'overview',
  'painting',
  'digitalpainting',
  'printing',
  'electronics',
  'selfhosting',
  'photography',
  'piano',
  'gaming',
  'contact',
] as const;

export function getMobileStickerSrc(stageId: VignetteStageId): string {
  const safeId = stageId === 'monitor' ? 'overview' : stageId;
  return `/assets/mobile-stickers/${safeId}.png`;
}

/**
 * Lightweight 2D Die-Cut Paper Sticker stage used on mobile viewports (< 768px)
 * instead of live Three.js WebGL scissor rendering so scrolling stays effortless.
 * Relies solely on baked die-cut contour PNGs + compositor-friendly press scale
 * (zero CSS drop-shadow filters, zero mask-image overlays, zero pointer tilt state).
 */
export const MobileStickerStage: React.FC<MobileStickerStageProps> = ({
  stageId,
  alt,
  onTap,
  className = '',
}) => {
  const src = getMobileStickerSrc(stageId);
  const isAboveTheFoldHero = stageId === 'overview';

  return (
    <div
      data-testid={`mobile-sticker-${stageId}`}
      onClick={onTap}
      className={`relative w-full h-full flex items-center justify-center select-none transition-transform duration-75 active:scale-[0.97] ${
        onTap ? 'cursor-pointer' : ''
      } ${className}`}
    >
      <img
        src={src}
        alt={alt}
        loading="eager"
        decoding={isAboveTheFoldHero ? 'sync' : 'async'}
        fetchPriority={isAboveTheFoldHero ? 'high' : 'auto'}
        draggable={false}
        className="block w-full h-full max-w-full max-h-full object-contain pointer-events-none"
      />
    </div>
  );
};
