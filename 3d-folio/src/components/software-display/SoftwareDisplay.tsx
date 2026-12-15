import * as THREE from 'three';
import { InspectableSubPropMeta } from '../DrawerSystem';
import { buildSoftwareBoard } from './SoftwareBoard';
import { SoftwareBadgeHandle } from './SoftwareBadge';

export type SoftwareDisplayController = {
  rootGroup: THREE.Group;
  badges: SoftwareBadgeHandle[];
  propMetas: InspectableSubPropMeta[];
  readyPromise: Promise<void>;
  /** Smoothly animates subtle hover elevation, gallery specular tilt, scale, and warm brass highlight */
  update: (
    dt: number,
    hoveredPropId: string | null,
    selectedPropId: string | null,
  ) => void;
  dispose: () => void;
};

const WARM_BRASS_HIGHLIGHT_HEX = 0xd6a85c;

export const SOFTWARE_BOARD_PROP_ID = 'software-board';

/**
 * Orchestrates the 3D Software & Creative Tools collector display, exposing
 * `InspectableSubPropMeta` records so every individual badge plugs directly into
 * the existing `PropInspectionManager`, raycaster, and `CameraController`, while
 * clicking the walnut board frame or backing jumps smoothly to the Software section.
 */
export function createSoftwareDisplayController(
  maxAnisotropy = 4,
): SoftwareDisplayController {
  const { boardGroup, badges, readyPromise, dispose } =
    buildSoftwareBoard(maxAnisotropy);

  const propMetas: InspectableSubPropMeta[] = [
    ...badges.map((badge) => ({
      propId: badge.propId,
      title: badge.tool.name,
      category: badge.tool.categoryLabel,
      subtitle: badge.tool.workflowSummary,
      object: badge.rootGroup,
    })),
    {
      propId: SOFTWARE_BOARD_PROP_ID,
      title: 'Software & Creative Tools',
      category: 'SOFTWARE & CREATIVE TOOLS · 16 TOOLS',
      subtitle:
        'My end-to-end toolset across illustration, 3D modeling, Unity & Unreal, UI/UX, motion, and interactive web.',
      object: boardGroup,
    },
  ];

  const update = (
    dt: number,
    hoveredPropId: string | null,
    selectedPropId: string | null,
  ) => {
    const clampedDt = Math.min(dt, 0.1);

    for (const badge of badges) {
      const isHovered = hoveredPropId === badge.propId;
      const isSelected = selectedPropId === badge.propId;

      const targetHover = isHovered ? 1 : 0;
      const targetSelect = isSelected ? 1 : 0;

      badge.hoverBlend = THREE.MathUtils.damp(
        badge.hoverBlend,
        targetHover,
        14,
        clampedDt,
      );
      badge.selectBlend = THREE.MathUtils.damp(
        badge.selectBlend,
        targetSelect,
        12,
        clampedDt,
      );

      const activeWeight = Math.max(badge.hoverBlend, badge.selectBlend);

      // Subtle, physically grounded forward elevation (+13mm), gentle scale (1.06x),
      // and a whisper-subtle upward pitch (-0.045 rad) to catch the overhead gallery lamp sheen.
      // Zero continuous spinning, bouncing, or arcade effects.
      const liftZ = badge.baseZ + activeWeight * 0.013 + badge.selectBlend * 0.005;
      const scaleFactor = 1 + activeWeight * 0.06 + badge.selectBlend * 0.025;
      const galleryTiltX = -activeWeight * 0.045;

      badge.plaquePivot.position.z = liftZ;
      badge.plaquePivot.scale.setScalar(scaleFactor);
      badge.plaquePivot.rotation.x = galleryTiltX;

      // Soften the baked wall-contact shadow slightly as the plaque lifts off the linen
      if (badge.shadowMaterial) {
        badge.shadowMaterial.opacity = 0.78 - activeWeight * 0.24;
      }

      // Subtle warm champagne-brass rim sheen when hovered or selected
      if (activeWeight > 0.01) {
        badge.rimMaterial.emissive.setHex(WARM_BRASS_HIGHLIGHT_HEX);
        badge.rimMaterial.emissiveIntensity =
          badge.hoverBlend * 0.24 + badge.selectBlend * 0.30;
      } else {
        badge.rimMaterial.emissive.setHex(badge.rimBaseEmissiveHex);
        badge.rimMaterial.emissiveIntensity = 0;
      }
    }
  };

  return {
    rootGroup: boardGroup,
    badges,
    propMetas,
    readyPromise,
    update,
    dispose,
  };
}
