import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/**
 * Balanced Architectural Depth SSAO preset calibrated for the 3.2m x 2.8m x 2.48m
 * studio diorama. Deepens natural ambient occlusion in wall-floor seams, beneath
 * the L-desk, around drawer plinths, and between tightly packed bookshelf items
 * without noisy stippling or crushed midtones.
 */
export const STUDIO_SSAO_PRESET = {
  /** World-space sampling radius in meters (reaches desk corners & shelf gaps cleanly) */
  radius: 0.24,
  /** Distance falloff exponent for crisp contact darkening near seams */
  distanceExponent: 1.85,
  /** Surface thickness factor preventing false darkening behind thin tabletops & shelves */
  thickness: 0.65,
  /** Smooth outer falloff */
  distanceFallOff: 0.92,
  /** Subtle contrast scaling */
  scale: 1.05,
  /** Hemisphere horizon sample count */
  samples: 16,
  /** Use physical world-space meters rather than screen-space pixels */
  screenSpaceRadius: false,
  /** Edge-preserving Poisson-disk denoiser settings */
  denoise: {
    lumaPhi: 10,
    depthPhi: 2.0,
    normalPhi: 3.0,
    radius: 6,
    radiusExponent: 2,
    rings: 2,
    samples: 12,
  },
  /** Balanced architectural occlusion intensity in full 3D room view */
  roomBlendIntensity: 0.82,
  /** Gentle self-occlusion when viewing isolated objects on the alabaster backdrop */
  isolatedBlendIntensity: 0.24,
} as const;

/**
 * Computes the dynamic SSAO blend intensity for the current frame so full-room views
 * receive rich architectural corner & under-desk shadows while flat Monitor OS and
 * bright isolated object backdrops stay clean and halo-free.
 */
export function computeDynamicSSAOIntensity(
  monitorFocusBlend: number,
  isIsolatedView: boolean,
): number {
  const clampedMonitor = THREE.MathUtils.clamp(monitorFocusBlend, 0, 1);
  // Smoothly fade AO out as the camera flies flush into the flat Monitor OS screen
  const monitorFactor = 1 - THREE.MathUtils.smoothstep(clampedMonitor, 0.08, 0.42);
  const baseIntensity = isIsolatedView
    ? STUDIO_SSAO_PRESET.isolatedBlendIntensity
    : STUDIO_SSAO_PRESET.roomBlendIntensity;
  return baseIntensity * monitorFactor;
}

/**
 * Determines whether a Three.js object should be temporarily hidden during the
 * SSAO G-buffer normal/depth override pass so transparent glass enclosures,
 * contact shadow decals, hover outlines, and line helpers never cast opaque AO blocks.
 */
export function shouldExcludeFromSSAOGBuffer(object: THREE.Object3D): boolean {
  if (!object.visible) return false;
  if (object.userData?.excludeFromSSAO === true) return true;

  const anyObj = object as THREE.Object3D & {
    isPoints?: boolean;
    isLine?: boolean;
    isLine2?: boolean;
    isSprite?: boolean;
    isMesh?: boolean;
    material?: THREE.Material | THREE.Material[];
  };
  if (anyObj.isPoints || anyObj.isLine || anyObj.isLine2 || anyObj.isSprite) {
    return true;
  }

  if (anyObj.isMesh && anyObj.material) {
    const mats = Array.isArray(anyObj.material)
      ? anyObj.material
      : [anyObj.material];
    // Exclude non-depth-writing overlays, semi-transparent glass panes, and alpha-cutout
    // decal planes (wall logo/typography, software board headers/icons) because GTAOPass's
    // override normal/depth shader ignores per-material alphaTest and otherwise casts solid
    // rectangular quad shadows onto the surface behind them.
    const allNonOccluding =
      mats.length > 0 &&
      mats.every(
        (m) =>
          m.depthWrite === false ||
          m.alphaTest > 0 ||
          (m.transparent === true && m.opacity < 0.85),
      );
    if (allNonOccluding) {
      return true;
    }
  }

  return false;
}

export type StudioSSAOPipeline = {
  composer: EffectComposer;
  gtaoPass: GTAOPass;
  setIntensity: (intensity: number) => void;
  render: () => void;
  setSize: (width: number, height: number, pixelRatio: number) => void;
  dispose: () => void;
};

/**
 * Builds the multisampled WebGL2 EffectComposer pipeline with Ground-Truth SSAO
 * (`GTAOPass` + Poisson-disk denoise) and ACES Filmic `OutputPass`.
 * Returns null if WebGL2/composer initialization is unavailable so callers can
 * seamlessly fall back to direct `renderer.render(scene, camera)`.
 */
export function createStudioSSAOPipeline(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  width: number,
  height: number,
  pixelRatio: number,
): StudioSSAOPipeline | null {
  try {
    const safeW = Math.max(1, Math.floor(width));
    const safeH = Math.max(1, Math.floor(height));
    // Cap composer & GTAO G-buffer DPR at 1.5x to prevent 4x fill-rate stutters on HiDPI displays
    const safeDpr = Math.max(1, Math.min(pixelRatio, 1.5));

    const maxSamples = renderer.capabilities.isWebGL2
      ? safeDpr > 1.2
        ? Math.min(2, renderer.capabilities.maxSamples || 2)
        : Math.min(4, renderer.capabilities.maxSamples || 4)
      : 0;

    const renderTarget = new THREE.WebGLRenderTarget(
      Math.max(1, Math.floor(safeW * safeDpr)),
      Math.max(1, Math.floor(safeH * safeDpr)),
      {
        type: THREE.HalfFloatType,
        samples: maxSamples,
      },
    );

    const composer = new EffectComposer(renderer, renderTarget);
    composer.setPixelRatio(safeDpr);
    composer.setSize(safeW, safeH);

    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const gtaoPass = new GTAOPass(
      scene,
      camera,
      Math.max(1, Math.floor(safeW * safeDpr)),
      Math.max(1, Math.floor(safeH * safeDpr)),
    );
    gtaoPass.output = GTAOPass.OUTPUT.Default;
    gtaoPass.blendIntensity = STUDIO_SSAO_PRESET.roomBlendIntensity;

    gtaoPass.updateGtaoMaterial({
      radius: STUDIO_SSAO_PRESET.radius,
      distanceExponent: STUDIO_SSAO_PRESET.distanceExponent,
      thickness: STUDIO_SSAO_PRESET.thickness,
      distanceFallOff: STUDIO_SSAO_PRESET.distanceFallOff,
      scale: STUDIO_SSAO_PRESET.scale,
      samples: STUDIO_SSAO_PRESET.samples,
      screenSpaceRadius: STUDIO_SSAO_PRESET.screenSpaceRadius,
    });

    gtaoPass.updatePdMaterial({
      lumaPhi: STUDIO_SSAO_PRESET.denoise.lumaPhi,
      depthPhi: STUDIO_SSAO_PRESET.denoise.depthPhi,
      normalPhi: STUDIO_SSAO_PRESET.denoise.normalPhi,
      radius: STUDIO_SSAO_PRESET.denoise.radius,
      radiusExponent: STUDIO_SSAO_PRESET.denoise.radiusExponent,
      rings: STUDIO_SSAO_PRESET.denoise.rings,
      samples: STUDIO_SSAO_PRESET.denoise.samples,
    });

    // Clip AO computation tightly around the studio diorama bounds so outer void stays spotless
    gtaoPass.setSceneClipBox(
      new THREE.Box3(
        new THREE.Vector3(-2.4, -0.35, -2.1),
        new THREE.Vector3(2.4, 2.9, 2.2),
      ),
    );

    // Override GTAOPass visibility filter so glass enclosures (3D printer, PC tower),
    // contact shadow decals, and hover outline shells never write opaque depth into AO
    const gtaoInternal = gtaoPass as GTAOPass & {
      _visibilityCache: THREE.Object3D[];
      _overrideVisibility: () => void;
    };
    gtaoInternal._overrideVisibility = function overrideStudioVisibility() {
      const cache = this._visibilityCache;
      this.scene.traverse((object: THREE.Object3D) => {
        if (shouldExcludeFromSSAOGBuffer(object)) {
          object.visible = false;
          cache.push(object);
        }
      });
    };

    composer.addPass(gtaoPass);

    const outputPass = new OutputPass();
    composer.addPass(outputPass);

    return {
      composer,
      gtaoPass,
      setIntensity: (intensity: number) => {
        const clamped = THREE.MathUtils.clamp(intensity, 0, 1.25);
        gtaoPass.blendIntensity = clamped;
        gtaoPass.enabled = clamped > 0.01;
      },
      render: () => {
        composer.render();
      },
      setSize: (nextW: number, nextH: number, nextDpr: number) => {
        const clampedW = Math.max(1, Math.floor(nextW));
        const clampedH = Math.max(1, Math.floor(nextH));
        const clampedDpr = Math.max(1, Math.min(nextDpr, 1.5));
        composer.setPixelRatio(clampedDpr);
        composer.setSize(clampedW, clampedH);
      },
      dispose: () => {
        gtaoPass.dispose();
        outputPass.dispose();
        renderPass.dispose();
        composer.dispose();
        renderTarget.dispose();
      },
    };
  } catch (err) {
    console.warn('Studio SSAO pipeline fallback to direct WebGL rendering:', err);
    return null;
  }
}
