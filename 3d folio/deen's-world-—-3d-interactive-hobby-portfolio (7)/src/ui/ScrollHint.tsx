import React, { useEffect, useState } from 'react';
import { ChevronDown, RotateCcw } from 'lucide-react';

type ScrollHintProps = {
  isFreeLookActive?: boolean;
  isNightMode?: boolean;
  onResetFreeLook?: () => void;
};

/**
 * Shared architectural scroll-track glyph:
 * A sleek vertical hairline track with a luminous downward-sweeping beam and minimal chevron tick.
 * Replaces generic desktop mouse silhouettes across all 3D and 2D scroll prompts.
 */
export const ScrollBeamGlyph: React.FC<{
  accentClass: string;
  chevronClass: string;
  trackClass: string;
  heightClass?: string;
}> = ({ accentClass, chevronClass, trackClass, heightClass = 'h-7' }) => (
  <span
    aria-hidden="true"
    className="inline-flex flex-col items-center justify-center shrink-0"
  >
    <span
      className={`relative block w-[1.5px] ${heightClass} rounded-full overflow-hidden ${trackClass}`}
    >
      <span
        className={`absolute inset-x-0 top-0 h-[46%] rounded-full animate-scroll-beam ${accentClass}`}
      />
    </span>
    <ChevronDown
      className={`w-3 h-3 -mt-1 animate-scroll-chevron ${chevronClass}`}
      strokeWidth={2.1}
    />
  </span>
);

/**
 * Interactive inline scroll-next cue for 3D station and software cards.
 * Clicking smoothly steps to the next section; adapts cleanly to Day, Night, and Contact surfaces.
 */
export const InlineScrollCue: React.FC<{
  onNext?: () => void;
  isNightMode?: boolean;
  isContactAccent?: boolean;
  label?: string;
}> = ({ onNext, isNightMode = false, isContactAccent = false, label = 'Scroll' }) => {
  const accentBg = isNightMode
    ? 'bg-[#42C2C9]'
    : isContactAccent
      ? 'bg-[#0D9494]'
      : 'bg-[#0C636A]';
  const chevronText = isNightMode
    ? 'text-[#42C2C9]'
    : isContactAccent
      ? 'text-[#0D9494]'
      : 'text-[#0C636A]';
  const trackBg = isNightMode
    ? 'bg-white/15'
    : isContactAccent
      ? 'bg-[#0D9494]/22'
      : 'bg-[#142024]/15';
  const textTone = isNightMode
    ? 'text-[#9AB2C6] hover:text-[#5EEAD4]'
    : isContactAccent
      ? 'text-[#0B7A75] hover:text-[#0A2E30]'
      : 'text-[#5A5349] hover:text-[#0C636A]';

  if (!onNext) return null;

  return (
    <button
      type="button"
      onClick={onNext}
      aria-label="Scroll to next section"
      title="Scroll to next section"
      className={`group inline-flex items-center gap-2 min-h-[40px] px-2 -mr-2 rounded-lg transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 ${
        isNightMode
          ? 'focus-visible:ring-[#42C2C9]'
          : 'focus-visible:ring-[#0C636A]'
      } ${textTone}`}
    >
      <span className="font-mono text-[10px] font-medium tracking-[0.06em] uppercase whitespace-nowrap">
        {label}
      </span>
      <ScrollBeamGlyph
        accentClass={accentBg}
        chevronClass={chevronText}
        trackClass={trackBg}
        heightClass="h-5"
      />
    </button>
  );
};

/**
 * Minimal camera reset action shown only when the user has nudged the camera via WASD/drag.
 */
export const ScrollHint: React.FC<ScrollHintProps> = ({
  isFreeLookActive = false,
  isNightMode = false,
  onResetFreeLook,
}) => {
  if (!isFreeLookActive) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
      <button
        type="button"
        onClick={onResetFreeLook}
        className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full border type-meta backdrop-blur-md cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 ${
          isNightMode
            ? 'bg-[#0C1524]/88 hover:bg-[#142238] text-[#E6EEF6] border-[#42C2C9]/45 focus-visible:ring-[#42C2C9]'
            : 'bg-[#F6F1E8]/92 text-[#1F2421] border-[#142024]/15 hover:bg-white focus-visible:ring-[#0C636A]'
        }`}
      >
        <RotateCcw
          className={`w-3.5 h-3.5 ${isNightMode ? 'text-[#42C2C9]' : 'text-[#0C636A]'}`}
          strokeWidth={1.75}
        />
        <span>Reset Camera View [R]</span>
      </button>
    </div>
  );
};

export type IdleScrollPromptVariant =
  | 'overview'
  | 'monitor'
  | 'isolated'
  | 'accessible2d';

export type IdleScrollPromptProps = {
  activeSection: number;
  totalSections: number;
  nextSectionLabel?: string;
  isPaused: boolean;
  variant: IdleScrollPromptVariant;
  isNightMode?: boolean;
  idleDelayMs?: number;
  onScrollNext: () => void;
};

/**
 * Architectural idle scroll dock that fades in gently after stillness.
 * Pairs a crisp tabular step index, next section name, and traveling vertical hairline beam.
 * Clicking or tapping advances cleanly to the next section.
 */
export const IdleScrollPrompt: React.FC<IdleScrollPromptProps> = ({
  activeSection,
  totalSections,
  nextSectionLabel,
  isPaused,
  variant,
  isNightMode = false,
  idleDelayMs = 3800,
  onScrollNext,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const hasNextSection = activeSection < totalSections - 1;

  useEffect(() => {
    setIsVisible(false);
    if (isPaused || !hasNextSection) {
      return;
    }

    const timerId = window.setTimeout(() => {
      setIsVisible(true);
    }, idleDelayMs);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [activeSection, hasNextSection, isPaused, idleDelayMs]);

  if (!hasNextSection || isPaused) return null;

  const isDarkSurface = variant === 'monitor' || isNightMode;

  const positionClasses =
    variant === 'monitor'
      ? 'fixed bottom-12 left-1/2 -translate-x-1/2 z-25 inline-flex'
      : variant === 'isolated'
        ? 'fixed bottom-7 left-[28%] -translate-x-1/2 z-25 hidden md:inline-flex'
        : 'fixed bottom-4 right-3.5 sm:bottom-7 sm:right-9 z-25 inline-flex';

  const surfaceClasses = isDarkSurface
    ? 'bg-[#09121F]/80 hover:bg-[#101E33]/92 text-[#F1F5F9] border border-white/14 hover:border-[#42C2C9]/50 shadow-[0_12px_32px_rgba(0,0,0,0.45)] focus-visible:ring-[#42C2C9]'
    : 'bg-[#FAF7F2]/88 hover:bg-white text-[#142024] border border-[#142024]/[0.12] hover:border-[#0C636A]/45 shadow-[0_10px_28px_rgba(20,32,36,0.10)] focus-visible:ring-[#0C636A]';

  const chevronClass = isDarkSurface ? 'text-[#42C2C9]' : 'text-[#0C636A]';
  const subLabelClass = isDarkSurface ? 'text-[#8FA8BF]' : 'text-[#6A6257]';
  const accentBg = isDarkSurface ? 'bg-[#42C2C9]' : 'bg-[#0C636A]';
  const trackBg = isDarkSurface ? 'bg-white/15' : 'bg-[#142024]/15';

  return (
    <button
      type="button"
      data-testid="idle-scroll-prompt"
      data-visible={isVisible ? 'true' : 'false'}
      onClick={onScrollNext}
      tabIndex={isVisible ? 0 : -1}
      aria-hidden={!isVisible}
      aria-label={
        nextSectionLabel
          ? `Scroll to ${nextSectionLabel}`
          : 'Scroll to next section'
      }
      title={
        nextSectionLabel
          ? `Scroll to ${nextSectionLabel}`
          : 'Scroll to next section'
      }
      className={`${positionClasses} group items-center gap-2.5 pl-4 pr-3 py-2 min-h-[44px] rounded-full backdrop-blur-md backdrop-saturate-150 transition-[opacity,transform,background-color,border-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 cursor-pointer select-none active:scale-[0.98] ${surfaceClasses} ${
        isVisible
          ? 'opacity-100 translate-y-0 pointer-events-auto visible'
          : 'opacity-0 translate-y-2.5 pointer-events-none invisible'
      }`}
    >
      <span className="inline-flex items-center gap-1.5 font-sans text-[12px] font-semibold tracking-[-0.01em] whitespace-nowrap shrink-0">
        {nextSectionLabel ? (
          <>
            <span className={`font-medium ${subLabelClass}`}>Next</span>
            <span>{nextSectionLabel}</span>
          </>
        ) : (
          <span>Scroll</span>
        )}
      </span>

      <ScrollBeamGlyph
        accentClass={accentBg}
        chevronClass={chevronClass}
        trackClass={trackBg}
        heightClass="h-5"
      />
    </button>
  );
};
