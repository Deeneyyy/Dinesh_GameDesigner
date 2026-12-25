import * as THREE from 'three';
import {
  BEHANCE_CANVAS_H,
  BEHANCE_CANVAS_W,
  BEHANCE_FEED_LAYOUT,
  BEHANCE_FEED_VIEWPORT_H,
  BEHANCE_HANDLE,
  BEHANCE_SHOWCASE_PROJECTS,
  BehanceFeedTileLayout,
} from '../content/behanceProjects';

export const BEHANCE_DISPLAY_PROP_ID = 'behance-showcase';
export const BEHANCE_SCREEN_MESH_NAME = 'BehanceShowcaseScreen';
export const BEHANCE_GLOW_MESH_NAME = 'BehanceBacklightHalo';

/** Normal ambient vertical reel velocity in canvas px/sec */
export const BEHANCE_BASE_SCROLL_SPEED = 62;
/** Slowed-down velocity in canvas px/sec while hovering or inspecting the Behance display */
export const BEHANCE_HOVER_SCROLL_SPEED = 10;

export interface BehanceWallDisplayController {
  group: THREE.Group;
  screenMesh: THREE.Mesh;
  /** Advances smooth vertical scrolling and hover deceleration each animation frame */
  update: (dt: number, isVisible?: boolean) => void;
  /** Engages or releases smooth hover slow-down on the 3D display */
  setDisplayHovered: (hovered: boolean) => void;
  /** Sets the currently highlighted Behance project tile index (from 3D hover or side-panel hover) */
  setHoveredTileIndex: (index: number | null) => void;
  /** Smoothly brings a specific project into the center of the 3D viewport (e.g. from side-panel hover) */
  focusProjectIndex: (index: number | null) => void;
  /** Returns current live scroll offset in canvas pixels for exact UV hit-testing */
  getScrollOffsetPx: () => number;
  /** Returns current damped scroll speed in canvas px/sec */
  getCurrentSpeedPx: () => number;
  /** Resolves once all cover images have loaded & decoded (or errored safely) */
  readyPromise: Promise<void>;
  /** Immediately repaints the wall canvas when preloaded images are settled */
  flushPaint: () => void;
  dispose: () => void;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Draws an official Behance cover image into a rounded card using cover framing.
 */
function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const imgW = img.naturalWidth || img.width || 1;
  const imgH = img.naturalHeight || img.height || 1;
  const imgAspect = imgW / imgH;
  const boxAspect = w / h;

  let sx = 0;
  let sy = 0;
  let sw = imgW;
  let sh = imgH;

  if (imgAspect > boxAspect) {
    sw = imgH * boxAspect;
    sx = (imgW - sw) * 0.5;
  } else {
    sh = imgW / boxAspect;
    sy = (imgH - sh) * 0.5;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawFallbackTileArtwork(
  ctx: CanvasRenderingContext2D,
  tile: BehanceFeedTileLayout,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#162436');
  grad.addColorStop(1, '#0F1A28');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = tile.project.accentHex;
  ctx.beginPath();
  ctx.arc(x + w * 0.72, y + h * 0.36, Math.min(w, h) * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Creates a soft cyan-teal perimeter backlight halo texture for the left wall
 * behind the vertical Behance showcase bezel.
 */
function createBehanceBacklightTexture(
  maxAnisotropy = 4,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const w = 512;
  const h = 896;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);

  const insetX = 64;
  const insetY = 64;
  const coreW = w - insetX * 2;
  const coreH = h - insetY * 2;

  ctx.save();
  ctx.shadowColor = 'rgba(46, 213, 219, 0.78)';
  ctx.shadowBlur = 52;
  ctx.fillStyle = 'rgba(20, 184, 166, 0.42)';
  drawRoundedRectPath(ctx, insetX, insetY, coreW, coreH, 24);
  ctx.fill();

  ctx.shadowColor = 'rgba(103, 232, 249, 0.65)';
  ctx.shadowBlur = 28;
  ctx.fillStyle = 'rgba(45, 212, 191, 0.32)';
  drawRoundedRectPath(ctx, insetX + 6, insetY + 6, coreW - 12, coreH - 12, 20);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = 'rgba(0,0,0,0.72)';
  drawRoundedRectPath(
    ctx,
    insetX + 18,
    insetY + 18,
    coreW - 36,
    coreH - 36,
    14,
  );
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds the vertical wall-mounted Behance Showcase Display mounted on the right
 * half of the left studio wall:
 * - Soft cyan-teal perimeter backlight halo (excluded from SSAO G-buffer)
 * - Slim matte charcoal-slate architectural bezel
 * - Live animated vertical showcase reel scrolling seamlessly through all 21 official
 *   Behance projects & covers, smoothly decelerating on hover
 */
export function buildBehanceWallDisplay(
  maxAnisotropy = 4,
): BehanceWallDisplayController {
  const group = new THREE.Group();
  group.name = 'BehanceShowcaseDisplay';

  const frameW = 0.58;
  const frameH = 1.04;
  const frameD = 0.026;
  const screenW = 0.544;
  const screenH = 1.004;

  // 1. Soft Cyan-Teal Backlit Wall Halo
  const backlightTex = createBehanceBacklightTexture(maxAnisotropy);
  const backlightMat = new THREE.MeshBasicMaterial({
    map: backlightTex ?? undefined,
    color: 0x38e0dc,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    toneMapped: false,
  });
  const backlightPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(frameW + 0.16, frameH + 0.16),
    backlightMat,
  );
  backlightPlane.name = BEHANCE_GLOW_MESH_NAME;
  backlightPlane.position.set(0, 0, 0.003);
  backlightPlane.userData.excludeFromSSAO = true;
  group.add(backlightPlane);

  // 2. Slim Matte Charcoal-Slate Bezel Housing
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x202b30,
    roughness: 0.44,
    metalness: 0.35,
  });
  const bezelMesh = new THREE.Mesh(
    new THREE.BoxGeometry(frameW, frameH, frameD),
    bezelMat,
  );
  bezelMesh.name = 'BehanceDisplayBezel';
  bezelMesh.position.set(0, 0, frameD * 0.5 + 0.003);
  bezelMesh.castShadow = true;
  bezelMesh.receiveShadow = true;
  group.add(bezelMesh);

  const innerRimMat = new THREE.MeshStandardMaterial({
    color: 0x0f1820,
    roughness: 0.55,
    metalness: 0.2,
  });
  const innerRim = new THREE.Mesh(
    new THREE.PlaneGeometry(screenW + 0.012, screenH + 0.012),
    innerRimMat,
  );
  innerRim.position.set(0, 0, frameD + 0.0035);
  group.add(innerRim);

  // 3. Live Animated Behance Reel CanvasTexture
  const loadedImages = new Map<string, HTMLImageElement>();
  const loopHeight = BEHANCE_FEED_LAYOUT.totalLoopHeight;

  let scrollOffsetPx = 0;
  let currentSpeedPx = BEHANCE_BASE_SCROLL_SPEED;
  let isDisplayHovered = false;
  let hoveredTileIndex: number | null = null;
  let focusedTargetScrollPx: number | null = null;
  let repaintAccumulator = 0;
  let needsImmediatePaint = true;

  let canvas: HTMLCanvasElement | null = null;
  let ctx: CanvasRenderingContext2D | null = null;
  let screenTex: THREE.CanvasTexture | null = null;

  const paintScreen = () => {
    if (!ctx || !screenTex) return;

    // Deep midnight slate canvas background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, BEHANCE_CANVAS_H);
    bgGrad.addColorStop(0, '#0F1A26');
    bgGrad.addColorStop(0.84, '#13202F');
    bgGrad.addColorStop(1, '#0C1520');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, BEHANCE_CANVAS_W, BEHANCE_CANVAS_H);

    // Clip animated scrolling project feed cleanly above the Behance footer
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, BEHANCE_CANVAS_W, BEHANCE_FEED_VIEWPORT_H);
    ctx.clip();

    const normalizedScroll =
      loopHeight > 0
        ? ((scrollOffsetPx % loopHeight) + loopHeight) % loopHeight
        : 0;

    // Draw both loop cycle 0 and wrapped cycle +1 so the reel loops infinitely without seams
    for (let cycle = 0; cycle <= 1; cycle++) {
      const cycleOffsetY = cycle * loopHeight - normalizedScroll;

      for (const tile of BEHANCE_FEED_LAYOUT.tiles) {
        const drawY = tile.y + cycleOffsetY;
        // Cull off-screen cards for fast 30fps canvas redraws
        if (drawY + tile.h < -16 || drawY > BEHANCE_FEED_VIEWPORT_H + 16) {
          continue;
        }

        const radius = 16;
        const isHovered = hoveredTileIndex === tile.index;

        ctx.save();
        drawRoundedRectPath(ctx, tile.x, drawY, tile.w, tile.h, radius);
        ctx.clip();

        const img = loadedImages.get(tile.project.id);
        if (img && img.complete && img.naturalWidth > 0) {
          drawImageCover(ctx, img, tile.x, drawY, tile.w, tile.h);
        } else {
          drawFallbackTileArtwork(ctx, tile, tile.x, drawY, tile.w, tile.h);
        }

        // Bottom gradient scrim for crisp title legibility over bright or dark Behance covers
        const scrimH = Math.min(92, tile.h * 0.4);
        const scrim = ctx.createLinearGradient(
          0,
          drawY + tile.h - scrimH,
          0,
          drawY + tile.h,
        );
        scrim.addColorStop(0, 'rgba(9, 16, 24, 0)');
        scrim.addColorStop(0.55, 'rgba(9, 16, 24, 0.54)');
        scrim.addColorStop(1, 'rgba(9, 16, 24, 0.86)');
        ctx.fillStyle = scrim;
        ctx.fillRect(tile.x, drawY + tile.h - scrimH, tile.w, scrimH);

        // Micro editorial title & year anchored bottom-left inside each card
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillStyle = '#F8FAFC';
        const isPair =
          tile.style === 'pair-left' || tile.style === 'pair-right';
        const titleSize = isPair ? 19 : 23;
        ctx.font = `700 ${titleSize}px "Manrope", "Inter", sans-serif`;
        ctx.fillText(
          tile.project.title,
          tile.x + 16,
          drawY + tile.h - 14,
          tile.w - 32,
        );

        ctx.restore();

        // Crisp border (or vibrant cyan-teal highlight outline when hovered)
        ctx.save();
        drawRoundedRectPath(ctx, tile.x, drawY, tile.w, tile.h, radius);
        ctx.lineWidth = isHovered ? 5 : 2;
        ctx.strokeStyle = isHovered
          ? 'rgba(45, 212, 191, 0.96)'
          : 'rgba(255, 255, 255, 0.14)';
        ctx.stroke();
        ctx.restore();
      }
    }

    // Soft top & bottom gradient vignettes so scrolling cards enter & exit gracefully
    const topFade = ctx.createLinearGradient(0, 0, 0, 44);
    topFade.addColorStop(0, 'rgba(15, 26, 38, 0.82)');
    topFade.addColorStop(1, 'rgba(15, 26, 38, 0)');
    ctx.fillStyle = topFade;
    ctx.fillRect(0, 0, BEHANCE_CANVAS_W, 44);

    const botFade = ctx.createLinearGradient(
      0,
      BEHANCE_FEED_VIEWPORT_H - 64,
      0,
      BEHANCE_FEED_VIEWPORT_H,
    );
    botFade.addColorStop(0, 'rgba(19, 32, 47, 0)');
    botFade.addColorStop(1, 'rgba(19, 32, 47, 0.96)');
    ctx.fillStyle = botFade;
    ctx.fillRect(0, BEHANCE_FEED_VIEWPORT_H - 64, BEHANCE_CANVAS_W, 64);

    // Subtle right-edge reel progress track showing continuous scroll position through all 21 projects
    const trackX = BEHANCE_CANVAS_W - 11;
    const trackTop = 28;
    const trackH = BEHANCE_FEED_VIEWPORT_H - 56;
    ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
    drawRoundedRectPath(ctx, trackX, trackTop, 4, trackH, 2);
    ctx.fill();

    const thumbH = Math.max(
      48,
      (BEHANCE_FEED_VIEWPORT_H / Math.max(1, loopHeight)) * trackH,
    );
    const scrollRatio = loopHeight > 0 ? normalizedScroll / loopHeight : 0;
    const thumbY = trackTop + scrollRatio * (trackH - thumbH);
    ctx.fillStyle = isDisplayHovered
      ? 'rgba(45, 212, 191, 0.95)'
      : 'rgba(45, 212, 191, 0.58)';
    drawRoundedRectPath(ctx, trackX, thumbY, 4, thumbH, 2);
    ctx.fill();

    ctx.restore();

    // 4. Fixed Dark Navy Behance Footer Band
    const footerTop = BEHANCE_FEED_VIEWPORT_H;
    const footerGrad = ctx.createLinearGradient(
      0,
      footerTop,
      0,
      BEHANCE_CANVAS_H,
    );
    footerGrad.addColorStop(0, '#14202F');
    footerGrad.addColorStop(1, '#0D1622');
    ctx.fillStyle = footerGrad;
    ctx.fillRect(0, footerTop, BEHANCE_CANVAS_W, BEHANCE_CANVAS_H - footerTop);

    ctx.fillStyle = isDisplayHovered
      ? 'rgba(45, 212, 191, 0.55)'
      : 'rgba(148, 163, 184, 0.20)';
    ctx.fillRect(28, footerTop + 2, BEHANCE_CANVAS_W - 56, 2);

    // Bold "Bēhance" wordmark centered in footer
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 62px "Manrope", "Inter", "Helvetica Neue", sans-serif';
    const wordmarkY = footerTop + 90;
    ctx.fillText('Behance', BEHANCE_CANVAS_W * 0.5, wordmarkY);
    ctx.fillRect(BEHANCE_CANVAS_W * 0.5 - 64, wordmarkY - 26, 26, 6);

    // Tracked subtitle
    ctx.fillStyle = '#9FB3C8';
    ctx.font = '600 21px "Manrope", "Inter", sans-serif';
    ctx.fillText(
      `BEHANCE SHOWCASE / ${BEHANCE_HANDLE} · ${BEHANCE_SHOWCASE_PROJECTS.length} PROJECTS`,
      BEHANCE_CANVAS_W * 0.5,
      footerTop + 156,
    );

    screenTex.needsUpdate = true;
  };

  let readyPromise: Promise<void> = Promise.resolve();

  if (typeof document !== 'undefined') {
    canvas = document.createElement('canvas');
    canvas.width = BEHANCE_CANVAS_W;
    canvas.height = BEHANCE_CANVAS_H;
    ctx = canvas.getContext('2d');
    if (ctx) {
      screenTex = new THREE.CanvasTexture(canvas);
      screenTex.colorSpace = THREE.SRGBColorSpace;
      screenTex.anisotropy = maxAnisotropy;
      paintScreen();

      if (typeof Image !== 'undefined') {
        const imageLoads = BEHANCE_SHOWCASE_PROJECTS.map(
          (proj) =>
            new Promise<void>((resolve) => {
              const img = new Image();
              let settled = false;
              const complete = () => {
                if (settled) return;
                settled = true;
                resolve();
              };
              img.crossOrigin = 'anonymous';
              img.decoding = 'async';
              img.onload = () => {
                const finalize = () => {
                  loadedImages.set(proj.id, img);
                  needsImmediatePaint = true;
                  complete();
                };
                if (typeof img.decode === 'function') {
                  void img.decode().catch(() => undefined).then(finalize);
                } else {
                  finalize();
                }
              };
              img.onerror = complete;
              img.src = proj.imagePath;
              if (img.complete && img.naturalWidth > 0) {
                loadedImages.set(proj.id, img);
                needsImmediatePaint = true;
                complete();
              }
            }),
        );
        readyPromise = Promise.all(imageLoads).then(() => {
          paintScreen();
          needsImmediatePaint = false;
        });
      }
    }
  }

  // Glare-free luminous gallery display material
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: screenTex ?? undefined,
    emissive: 0xffffff,
    emissiveMap: screenTex ?? undefined,
    emissiveIntensity: 0.78,
    roughness: 0.78,
    metalness: 0.04,
  });

  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(screenW, screenH),
    screenMat,
  );
  screenMesh.name = BEHANCE_SCREEN_MESH_NAME;
  screenMesh.position.set(0, 0, frameD + 0.005);
  group.add(screenMesh);

  group.traverse((child) => {
    child.userData.inspectPropId = BEHANCE_DISPLAY_PROP_ID;
    child.userData.propTitle = 'Behance Showcase';
    child.userData.propCategory = `BEHANCE · ${BEHANCE_HANDLE}`;
    child.userData.propSubtitle =
      'Hover to slow scroll · Click to explore all 21 Behance projects';
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
    }
  });

  const controller: BehanceWallDisplayController = {
    group,
    screenMesh,
    update: (dt: number, isVisible = true) => {
      const clampedDt = Math.min(Math.max(dt, 0), 0.1);
      if (clampedDt <= 0 || loopHeight <= 0) return;

      // Smoothly damp scroll velocity: normal cruise vs slow-motion glide on hover
      const targetSpeed =
        focusedTargetScrollPx !== null
          ? 0
          : isDisplayHovered
            ? BEHANCE_HOVER_SCROLL_SPEED
            : BEHANCE_BASE_SCROLL_SPEED;

      currentSpeedPx = THREE.MathUtils.damp(
        currentSpeedPx,
        targetSpeed,
        6.5,
        clampedDt,
      );

      if (focusedTargetScrollPx !== null) {
        // Compute shortest wrap-around signed distance toward the focused tile
        const curr = ((scrollOffsetPx % loopHeight) + loopHeight) % loopHeight;
        let diff = focusedTargetScrollPx - curr;
        if (diff > loopHeight * 0.5) diff -= loopHeight;
        if (diff < -loopHeight * 0.5) diff += loopHeight;
        scrollOffsetPx =
          (curr + diff * (1 - Math.exp(-7.5 * clampedDt)) + loopHeight) %
          loopHeight;
      } else {
        scrollOffsetPx = (scrollOffsetPx + currentSpeedPx * clampedDt) % loopHeight;
      }

      if (!isVisible || !ctx || !screenTex) return;

      // Cap canvas redraws to ~30fps for smooth motion with low GPU upload overhead
      repaintAccumulator += clampedDt;
      if (needsImmediatePaint || repaintAccumulator >= 1 / 30) {
        repaintAccumulator = 0;
        needsImmediatePaint = false;
        paintScreen();
      }
    },
    setDisplayHovered: (hovered: boolean) => {
      if (isDisplayHovered === hovered) return;
      isDisplayHovered = hovered;
      needsImmediatePaint = true;
    },
    setHoveredTileIndex: (index: number | null) => {
      if (hoveredTileIndex === index) return;
      hoveredTileIndex = index;
      needsImmediatePaint = true;
    },
    focusProjectIndex: (index: number | null) => {
      if (index === null || index < 0 || index >= BEHANCE_FEED_LAYOUT.tiles.length) {
        focusedTargetScrollPx = null;
        return;
      }
      const tile = BEHANCE_FEED_LAYOUT.tiles[index];
      const desired =
        tile.y + tile.h * 0.5 - BEHANCE_FEED_VIEWPORT_H * 0.5;
      focusedTargetScrollPx = ((desired % loopHeight) + loopHeight) % loopHeight;
      needsImmediatePaint = true;
    },
    getScrollOffsetPx: () => scrollOffsetPx,
    getCurrentSpeedPx: () => currentSpeedPx,
    readyPromise,
    flushPaint: () => {
      if (ctx && screenTex) {
        paintScreen();
        needsImmediatePaint = false;
      }
    },
    dispose: () => {
      backlightTex?.dispose();
      screenTex?.dispose();
      backlightMat.dispose();
      bezelMat.dispose();
      innerRimMat.dispose();
      screenMat.dispose();
      backlightPlane.geometry.dispose();
      bezelMesh.geometry.dispose();
      innerRim.geometry.dispose();
      screenMesh.geometry.dispose();
    },
  };

  group.userData.behanceController = controller;
  return controller;
}
