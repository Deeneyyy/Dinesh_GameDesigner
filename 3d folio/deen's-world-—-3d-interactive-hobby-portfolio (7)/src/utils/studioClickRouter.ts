import { CAMERA_STATES, PrimarySectionId } from '../config/cameraStates';
import { HobbyId } from '../config/hobbyStations';
import { DrawerId } from '../components/DrawerSystem';
import {
  GalleryCollectionId,
  resolveGalleryIdForTarget,
} from '../content/visualArtsGallery';
import { MonitorScreenHit } from './materials';

export type PrimarySectionTarget = {
  sectionIndex: number;
  sectionId: PrimarySectionId;
  galleryId: GalleryCollectionId | null;
};

export type Studio3DClickRoute =
  | {
      kind: 'drawer';
      drawerId: DrawerId;
    }
  | {
      kind: 'monitor-uv';
      monitorUvHit: NonNullable<MonitorScreenHit>;
    }
  | {
      kind: 'section';
      sectionIndex: number;
      sectionId: PrimarySectionId;
      galleryId: GalleryCollectionId | null;
      alreadyOnSection: boolean;
    }
  | {
      kind: 'prop';
      propId: string;
      galleryId: GalleryCollectionId | null;
    }
  | {
      kind: 'night-mode-toggle';
    }
  | {
      kind: 'empty';
    };

/**
 * Maps individual 3D sub-props that belong directly to one of the 6 primary
 * scroll-snapping portfolio sections so clicking them from anywhere in 3D space
 * immediately navigates straight to that section with its full detail panel.
 */
const PROP_ID_TO_PRIMARY_SECTION_ID: Record<string, PrimarySectionId> = {
  monitor: 'monitor',
  'station-monitor': 'monitor',
  'painting-easel': 'painting',
  'painting-palette': 'painting',
  'painting-brushes': 'painting',
  'rolled-canvas': 'painting',
  'station-painting': 'painting',
  ipad: 'digitalpainting',
  'apple-pencil': 'digitalpainting',
  'station-digitalpainting': 'digitalpainting',
  'photography-camera': 'photography',
  'camera-lens': 'photography',
  'station-photography': 'photography',
  'software-board': 'software',
  'contact-phone': 'contact',
  'contact-envelope': 'contact',
  'station-contact': 'contact',
};

/**
 * Resolves whether a clicked or hovered 3D prop or station maps directly to one
 * of the primary scroll-snapping portfolio sections (`CAMERA_STATES`).
 */
export function resolvePrimarySectionForTarget(
  propId: string | null | undefined,
  hobbyId: HobbyId | null | undefined,
): PrimarySectionTarget | null {
  let candidateStationId: PrimarySectionId | null = null;

  if (propId && PROP_ID_TO_PRIMARY_SECTION_ID[propId]) {
    candidateStationId = PROP_ID_TO_PRIMARY_SECTION_ID[propId];
  } else if (hobbyId) {
    candidateStationId = hobbyId;
  }

  if (!candidateStationId) return null;

  const snapState = CAMERA_STATES.find((s) => s.id === candidateStationId);
  if (!snapState || snapState.id === 'overview') {
    return null;
  }

  return {
    sectionIndex: snapState.index,
    sectionId: snapState.id,
    galleryId: resolveGalleryIdForTarget(propId ?? snapState.id),
  };
}

/**
 * Unified deterministic router for 3D scene clicks:
 * 1. Interactive drawers toggle open/closed and lazy-load their contents.
 * 2. Primary section objects (Monitor, Painting easel/palette/brushes/rolled canvas,
 *    iPad/Apple Pencil, Camera/Lens, Contact Envelope) jump straight to their section
 *    with its full editorial detail panel (or open their gallery/project if already there).
 * 3. Secondary studio objects & stations (3D Printer, Piano, NAS, Gaming, Electronics,
 *    Books, Awards, GPU, Blog Notebook, Shuttlecock, Software Badges, etc.) smoothly zoom
 *    in and display their rich 3D Object Detail Card.
 */
export function resolve3DClickRoute(params: {
  propId: string | null;
  hobbyId: HobbyId | null;
  drawerId: DrawerId | null;
  monitorUvHit: MonitorScreenHit;
  activeSection: number;
}): Studio3DClickRoute {
  const { propId, hobbyId, drawerId, monitorUvHit, activeSection } = params;

  // 0. Physical Night-Mode Lamp pull-chain Easter egg immediately toggles studio Day/Night lighting
  if (propId === 'night-mode-lamp') {
    return { kind: 'night-mode-toggle' };
  }

  // 1. Drawer faces / handles always toggle that drawer
  if (drawerId) {
    return { kind: 'drawer', drawerId };
  }

  // 2. When already inside the Monitor OS section (index 1), clicking a UV-mapped project opens it directly
  if (hobbyId === 'monitor' && activeSection === 1 && monitorUvHit) {
    return { kind: 'monitor-uv', monitorUvHit };
  }

  // 3. Any object or sub-prop belonging to a main scroll-snapping section jumps straight to that section
  const primarySection = resolvePrimarySectionForTarget(propId, hobbyId);
  if (primarySection) {
    return {
      kind: 'section',
      sectionIndex: primarySection.sectionIndex,
      sectionId: primarySection.sectionId,
      galleryId: primarySection.galleryId,
      alreadyOnSection: activeSection === primarySection.sectionIndex,
    };
  }

  // 4. Secondary 3D props (books, awards, GPU, notebook, drawers' items, software badges, secondary stations)
  if (propId) {
    return {
      kind: 'prop',
      propId,
      galleryId: resolveGalleryIdForTarget(propId),
    };
  }

  // 5. Fallback for non-snapping hobby station meshes without explicit propId
  if (hobbyId) {
    return {
      kind: 'prop',
      propId: `station-${hobbyId}`,
      galleryId: resolveGalleryIdForTarget(hobbyId),
    };
  }

  return { kind: 'empty' };
}

/**
 * Returns a concise, plain-language action cue for the 3D hover tooltip so users
 * immediately know whether clicking jumps to a section, inspects details, or opens a drawer.
 */
export function resolveHoverActionHint(
  propId: string | null | undefined,
  hobbyId: HobbyId | null | undefined,
  isDrawer = false,
  isNightMode = false,
): string {
  if (propId === 'night-mode-lamp') {
    return isNightMode ? 'Pull for Day Mode' : 'Pull for Night Mode';
  }
  if (isDrawer || (propId && propId.startsWith('drawer-'))) {
    return 'Open Drawer';
  }
  if (propId === 'behance-showcase') {
    return 'Open Behance';
  }
  if (resolvePrimarySectionForTarget(propId, hobbyId)) {
    return 'View Section';
  }
  return 'Inspect';
}
