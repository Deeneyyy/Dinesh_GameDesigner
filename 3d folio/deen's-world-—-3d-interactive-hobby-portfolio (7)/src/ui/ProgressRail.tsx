import React, { useState } from 'react';
import { CAMERA_STATES } from '../config/cameraStates';

export type ProgressRailItem = {
  id: string;
  index: number;
  name: string;
  shortLabel: string;
};

type ProgressRailProps = {
  activeSection: number;
  onSelectSection: (index: number) => void;
  isScrollSnapActive?: boolean;
  isLightBackdrop?: boolean;
  isNightMode?: boolean;
  isInspectingCredentials?: boolean;
  onInspectCredentials?: () => void;
  customItems?: ProgressRailItem[];
};

export const SHORT_NAV_LABELS: Record<string, string> = {
  overview: 'Home',
  monitor: 'Portfolio',
  painting: 'Painting',
  digitalpainting: 'Digital Painting',
  gaming: 'Gaming',
  selfhosting: 'Self-Hosting',
  electronics: 'Arduino',
  photography: 'Photography',
  piano: 'Piano',
  printing: '3D Print',
  software: 'Software',
  contact: 'Contact',
};

/**
 * Left-side Vertical Dot & Vertical-Text Navigation Rail.
 * - Inactive items render as minimal dots along a single vertical axis.
 * - Active (or hovered) item places vertical text directly inside the button space.
 */
export const ProgressRail: React.FC<ProgressRailProps> = ({
  activeSection,
  onSelectSection,
  isNightMode = false,
  isInspectingCredentials = false,
  onInspectCredentials,
  customItems,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const railItems: ProgressRailItem[] = customItems ?? CAMERA_STATES;

  const isDenseRail = railItems.length > 7;
  const maxIndex = Math.max(1, railItems.length - 1);
  const clampedActive = Math.max(0, Math.min(activeSection, maxIndex));
  const progressRatio = isInspectingCredentials ? 1 : clampedActive / maxIndex;

  return (
    <nav
      aria-label="Workspace station navigation"
      className={`flex fixed left-1 sm:left-3.5 lg:left-6 ${
        isDenseRail ? 'top-1/2 gap-0 sm:gap-1.5 md:gap-2' : 'top-[29%] md:top-1/2 gap-0.5 md:gap-2.5'
      } -translate-y-1/2 z-30 pointer-events-auto flex-col items-center py-1 md:py-3 select-none`}
    >
      {/* Architectural vertical hairline spine & smooth scroll-progress fill */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-4 left-1/2 -translate-x-1/2 w-[1.5px] rounded-full overflow-hidden ${
          isNightMode ? 'bg-white/14' : 'bg-[#142024]/14'
        }`}
      >
        <span
          style={{ transform: `scaleY(${progressRatio.toFixed(4)})` }}
          className={`block w-full h-full origin-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] rounded-full ${
            isNightMode ? 'bg-[#42C2C9]' : 'bg-[#0C636A]'
          }`}
        />
      </span>

      {railItems.map((state) => {
        const isActive =
          state.index === activeSection && !isInspectingCredentials;
        const isPassed =
          !isInspectingCredentials && state.index < activeSection;
        const isHovered = hoveredIndex === state.index;
        const showTopic = isActive || isHovered;
        const label = SHORT_NAV_LABELS[state.id] ?? state.shortLabel;

        return (
          <button
            key={state.id}
            type="button"
            onClick={() => onSelectSection(state.index)}
            onMouseEnter={() => setHoveredIndex(state.index)}
            onMouseLeave={() => setHoveredIndex(null)}
            aria-label={state.name}
            aria-current={isActive ? 'step' : undefined}
            className={`group relative z-10 flex flex-col items-center justify-center rounded-md transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 ${
              isNightMode
                ? 'focus-visible:ring-[#42C2C9]'
                : 'focus-visible:ring-[#0C636A]'
            }`}
          >
            {showTopic ? (
              <span
                className={`inline-flex flex-col items-center justify-center rounded-md ${
                  isDenseRail
                    ? 'py-1.5 md:py-2 px-0.5 md:px-1.5'
                    : 'py-2 md:py-2.5 px-1 md:px-1.5'
                } border backdrop-blur-md backdrop-saturate-150 overflow-hidden animate-rail-expand transition-[background-color,border-color,color,padding] duration-250 ease-out ${
                  isNightMode
                    ? isActive
                      ? 'bg-[#0C1524]/88 border-white/20 ring-1 ring-[#38B6BE]/45 text-[#F0FDFA] shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_6px_18px_rgba(0,0,0,0.45)]'
                      : 'bg-[#0C1524]/76 border-white/14 ring-1 ring-white/[0.06] text-[#CBD8E6] shadow-[0_4px_14px_rgba(0,0,0,0.36)]'
                    : isActive
                      ? 'bg-white/94 border-white/95 ring-1 ring-[#0F766E]/35 text-[#142024] shadow-[inset_0_1px_0_rgba(255,255,255,0.98),0_4px_14px_rgba(28,25,22,0.1)]'
                      : 'bg-white/78 border-white/85 ring-1 ring-[#1C1B18]/[0.08] text-[#36332E] shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_4px_12px_rgba(28,25,22,0.06)]'
                }`}
              >
                <span
                  className={`block type-nav uppercase tracking-[0.09em] md:tracking-[0.11em] leading-none [writing-mode:vertical-rl] rotate-180 whitespace-nowrap ${
                    isDenseRail ? 'text-[8px] sm:text-[9px] md:text-[11px]' : ''
                  }`}
                >
                  {label}
                </span>
              </span>
            ) : (
              <span
                className={`flex items-center justify-center ${
                  isDenseRail
                    ? 'w-5 sm:w-6 h-5 md:h-4'
                    : 'w-6 sm:w-7 h-6 md:h-5'
                } animate-rail-collapse`}
              >
                <span
                  className={`block rounded-full w-1.5 h-1.5 sm:w-2 sm:h-2 group-hover:w-2.5 group-hover:h-2.5 transition-[width,height,background-color] duration-200 ${
                    isNightMode
                      ? isPassed
                        ? 'bg-[#42C2C9] ring-2 ring-[#0C1524]/80 group-hover:bg-[#5EEAD4]'
                        : 'bg-[#7A90A6] ring-2 ring-[#0C1524]/80 group-hover:bg-[#42C2C9]'
                      : isPassed
                        ? 'bg-[#0C636A] ring-2 ring-[#FAF7F2]/90 group-hover:bg-[#0D9494]'
                        : 'bg-[#7A7267] ring-2 ring-[#FAF7F2]/90 group-hover:bg-[#0F766E]'
                  }`}
                />
              </span>
            )}
          </button>
        );
      })}

      {onInspectCredentials && (
        <button
          type="button"
          onClick={onInspectCredentials}
          onMouseEnter={() => setHoveredIndex(99)}
          onMouseLeave={() => setHoveredIndex(null)}
          aria-label="Credentials"
          className={`group relative z-10 flex flex-col items-center justify-center rounded-md transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 ${
            isNightMode
              ? 'focus-visible:ring-[#42C2C9]'
              : 'focus-visible:ring-[#0C636A]'
          }`}
        >
          {isInspectingCredentials || hoveredIndex === 99 ? (
            <span
              className={`inline-flex flex-col items-center justify-center rounded-md py-2.5 px-1.5 border backdrop-blur-md backdrop-saturate-150 overflow-hidden animate-rail-expand transition-[background-color,border-color,color,padding] duration-250 ease-out ${
                isNightMode
                  ? isInspectingCredentials
                    ? 'bg-[#0C1524]/84 border-white/20 ring-1 ring-[#38B6BE]/45 text-[#F0FDFA] shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_6px_18px_rgba(0,0,0,0.45)]'
                    : 'bg-[#0C1524]/68 border-white/14 ring-1 ring-white/[0.06] text-[#CBD8E6] shadow-[0_4px_14px_rgba(0,0,0,0.36)]'
                  : isInspectingCredentials
                    ? 'bg-white/86 border-white/95 ring-1 ring-[#1C1B18]/[0.18] text-[#1C1B18] shadow-[inset_0_1px_0_rgba(255,255,255,0.98),0_4px_14px_rgba(28,25,22,0.1)]'
                    : 'bg-white/68 border-white/85 ring-1 ring-[#1C1B18]/[0.08] text-[#36332E] shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_4px_12px_rgba(28,25,22,0.06)]'
              }`}
            >
              <span className="block type-nav uppercase tracking-[0.12em] leading-none [writing-mode:vertical-rl] rotate-180 whitespace-nowrap">
                Credentials
              </span>
            </span>
          ) : (
            <span className="flex items-center justify-center w-6 h-4 animate-rail-collapse">
              <span
                className={`block rounded-full w-2 h-2 group-hover:w-2.5 group-hover:h-2.5 transition-[width,height,background-color] duration-200 ${
                  isNightMode
                    ? 'bg-white/45 ring-1 ring-white/25 group-hover:bg-[#42C2C9]'
                    : 'bg-[#4A453E]/55 ring-1 ring-white/85 group-hover:bg-[#6E4F37]'
                }`}
              />
            </span>
          )}
        </button>
      )}
    </nav>
  );
};
