import React from 'react';
import { HOBBY_STATION_MAP, HobbyId } from '../config/hobbyStations';

export type HoveredStationScreenState = {
  id?: HobbyId;
  x: number;
  y: number;
  monitorProjectTitle?: string;
  propTitle?: string;
  propCategory?: string;
  isDrawer?: boolean;
  actionHint?: string;
} | null;

type HoverLabelProps = {
  hoveredState: HoveredStationScreenState;
  isScrolling?: boolean;
  activeSection?: number;
  disabled?: boolean;
  isNightMode?: boolean;
};

const STATION_HOVER_TITLES: Record<HobbyId, string> = {
  monitor: 'Monitor',
  painting: 'Painting',
  digitalpainting: 'iPad',
  gaming: 'Gaming',
  selfhosting: 'NAS',
  electronics: 'Electronics',
  photography: 'Camera',
  piano: 'Piano',
  printing: '3D Printer',
  contact: 'Telephone',
};

/**
 * Minimal, non-intrusive editorial name label positioned near the hovered 3D object.
 * Shows the concise object/station title plus its click action cue (View Section,
 * Inspect, or Open Drawer) and hides automatically during scroll transitions or in the folio section.
 */
export const HoverLabel: React.FC<HoverLabelProps> = ({
  hoveredState,
  isScrolling = false,
  activeSection,
  disabled = false,
  isNightMode = false,
}) => {
  // Disable popup in the folio section (activeSection === 1), while scrolling, or when explicitly disabled
  if (!hoveredState || isScrolling || disabled || activeSection === 1) {
    return null;
  }

  // Ensure monitor hover label is never rendered in or around the folio section
  if (hoveredState.id === 'monitor' && activeSection === 1) {
    return null;
  }

  const station = hoveredState.id
    ? HOBBY_STATION_MAP[hoveredState.id]
    : undefined;
  if (!station && !hoveredState.propTitle) return null;

  const clampedX = Math.max(
    110,
    Math.min(
      typeof window !== 'undefined' ? window.innerWidth - 110 : 1200,
      hoveredState.x,
    ),
  );
  const clampedY = Math.max(68, hoveredState.y - 16);

  const titleText = hoveredState.propTitle
    ? hoveredState.propTitle
    : hoveredState.monitorProjectTitle
      ? hoveredState.monitorProjectTitle
      : station
        ? STATION_HOVER_TITLES[station.id] ?? station.name
        : '';

  if (!titleText) return null;

  const actionCue =
    hoveredState.actionHint ??
    (hoveredState.isDrawer ? 'Open Drawer' : 'Inspect');

  return (
    <div
      className="fixed z-30 pointer-events-none transition-opacity duration-150"
      style={{
        left: `${clampedX}px`,
        top: `${clampedY}px`,
        transform: 'translate(-50%, -100%)',
      }}
      role="status"
      aria-live="polite"
    >
      <div
        className={`rounded-md px-3 py-1.5 backdrop-blur-md transition-colors ${
          isNightMode
            ? 'bg-[#0B1320]/92 border border-white/15 ring-1 ring-[#42C2C9]/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_8px_22px_rgba(0,0,0,0.45)]'
            : 'bg-[#F6F1E9]/94 border border-white/90 ring-1 ring-[#1C1B18]/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_6px_16px_rgba(28,25,22,0.1)]'
        }`}
      >
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span
            className={`type-nav ${isNightMode ? 'text-[#F4F8FC]' : 'text-[#1C1B18]'}`}
          >
            {titleText}
          </span>
          <span
            aria-hidden="true"
            className={`text-xs ${isNightMode ? 'text-[#64748B]' : 'text-[#8B7D6B]'}`}
          >
            ·
          </span>
          <span
            className={`font-sans text-[11px] font-semibold tracking-[0.02em] ${
              isNightMode ? 'text-[#42C2C9]' : 'text-[#095C63]'
            }`}
          >
            {actionCue}
          </span>
        </div>
      </div>
    </div>
  );
};
