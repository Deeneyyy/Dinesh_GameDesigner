import React, { useState } from 'react';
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
 */
export const MobileStickerStage: React.FC<MobileStickerStageProps> = ({
  stageId,
  alt,
  isNightMode = false,
  scrollDelta = 0,
  presence = 1,
  onTap,
  className = '',
}) => {
  const [tilt, setTilt] = useState<{ rx: number; ry: number; active: boolean }>({
    rx: 0,
    ry: 0,
    active: false,
  });

  const src = getMobileStickerSrc(stageId);
  const clampedPresence = Math.max(0.25, Math.min(1, presence));
  const scrollTiltDeg = tilt.active ? 0 : Math.max(-1.6, Math.min(1.6, -scrollDelta * 1.4));
  const sheenOffsetPct = tilt.active ? Math.max(-28, Math.min(28, tilt.ry * 3.2)) : 0;

  const updateTiltFromPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({
      rx: Math.max(-6, Math.min(6, -ny * 6)),
      ry: Math.max(-7, Math.min(7, nx * 7)),
      active: true,
    });
  };

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0, active: false });
  };

  return (
    <div
      data-testid={`mobile-sticker-${stageId}`}
      onPointerDown={updateTiltFromPointer}
      onPointerMove={(e) => {
        if (tilt.active) updateTiltFromPointer(e);
      }}
      onPointerUp={resetTilt}
      onPointerCancel={resetTilt}
      onPointerLeave={resetTilt}
      onClick={onTap}
      className={`relative w-full h-full flex items-center justify-center select-none ${
        onTap ? 'cursor-pointer' : ''
      } ${className}`}
      style={{
        perspective: '760px',
        filter: isNightMode
          ? 'drop-shadow(0 6px 10px rgba(0, 0, 0, 0.38))'
          : 'drop-shadow(0 5px 8px rgba(24, 20, 16, 0.14))',
      }}
    >
      <div
        className="relative w-full h-full flex items-center justify-center transition-transform duration-100 ease-out will-change-transform"
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(
            2,
          )}deg) rotateZ(${scrollTiltDeg.toFixed(2)}deg) scale(${(
            (tilt.active ? 1.035 : 1) *
            (0.95 + 0.05 * clampedPresence)
          ).toFixed(3)})`,
        }}
      >
        <img
          src={src}
          alt={alt}
          loading="eager"
          decoding="async"
          draggable={false}
          className="block w-full h-full max-w-full max-h-full object-contain pointer-events-none"
        />

        {/* Silhouette-masked matte-paper specular sheen streak synced to scroll & touch */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{
            WebkitMaskImage: `url(${src})`,
            maskImage: `url(${src})`,
            WebkitMaskSize: 'contain',
            maskSize: 'contain',
            WebkitMaskRepeat: 'no-repeat',
            maskRepeat: 'no-repeat',
            WebkitMaskPosition: 'center',
            maskPosition: 'center',
          }}
        >
          <div
            className="absolute inset-y-[-20%] w-[160%] -left-[30%]"
            style={{
              background: isNightMode
                ? 'linear-gradient(116deg, rgba(255,255,255,0) 38%, rgba(165,243,252,0.16) 50%, rgba(255,255,255,0) 62%)'
                : 'linear-gradient(116deg, rgba(255,255,255,0) 38%, rgba(255,255,255,0.32) 50%, rgba(255,255,255,0) 62%)',
              transform: `translate3d(${sheenOffsetPct.toFixed(1)}%, 0, 0)`,
            }}
          />
        </div>
      </div>
    </div>
  );
};
