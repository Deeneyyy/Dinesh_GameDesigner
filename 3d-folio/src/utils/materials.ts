import * as THREE from 'three';
import { EducationEntry } from '../content/education';
import { CertificationEntry } from '../content/certifications';
import {
  PORTFOLIO_GAME_DESIGN_URL,
  PortfolioProject,
  featuredProjects,
} from '../content/featuredProjects';

/**
 * Generates a rich procedural wood grain & plank CanvasTexture for floor and desk surfaces.
 */
export function createWoodTexture(options: {
  baseHex: string;
  grainHex: string;
  plankLines?: boolean;
  verticalGrain?: boolean;
  repeatX?: number;
  repeatY?: number;
  maxAnisotropy?: number;
}): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = options.plankLines ? 1024 : 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  if (options.verticalGrain) {
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate(Math.PI / 2);
    ctx.translate(-size / 2, -size / 2);
  }

  ctx.fillStyle = options.baseHex;
  ctx.fillRect(0, 0, size, size);

  if (options.plankLines) {
    // Rich warm walnut-sienna (#7C472A / #874E30) plank tonal variation for the studio floor
    const bandCount = 10;
    const bandStep = size / bandCount;
    for (let p = 0; p < bandCount; p++) {
      ctx.fillStyle =
        p % 3 === 0
          ? 'rgba(162, 96, 58, 0.06)'
          : p % 3 === 1
            ? 'rgba(46, 22, 10, 0.075)'
            : 'rgba(132, 74, 44, 0.055)';
      ctx.fillRect(0, p * bandStep, size, bandStep);
    }
  } else {
    // Smooth, continuous satin warm walnut (#7A462A) wood sheen
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, 'rgba(158, 94, 56, 0.05)');
    grad.addColorStop(0.5, 'rgba(40, 18, 8, 0.06)');
    grad.addColorStop(1, 'rgba(158, 94, 56, 0.05)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  // Fine, nearly-linear organic wood fibers (periodic at endpoints so tiling is 100% seamless)
  ctx.strokeStyle = options.grainHex;
  const fiberCount = options.plankLines ? 320 : 220;
  for (let i = 0; i < fiberCount; i++) {
    const y = ((i + 0.5) * size) / fiberCount;
    const wave = Math.sin(i * 1.37) * (options.plankLines ? 1.6 : 1.1);
    ctx.globalAlpha = options.plankLines
      ? 0.11 + (i % 4) * 0.032
      : 0.09 + (i % 3) * 0.028;
    ctx.lineWidth = 0.8 + (i % 3) * 0.45;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(
      size * 0.33,
      y + wave,
      size * 0.66,
      y - wave,
      size,
      y,
    );
    ctx.stroke();
  }

  if (options.plankLines) {
    const bandCount = 10;
    const bandStep = size / bandCount;
    ctx.globalAlpha = 0.24;
    ctx.strokeStyle = '#381C0C';
    ctx.lineWidth = 1.5;
    for (let p = 0; p < bandCount; p++) {
      const py = p * bandStep;
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(size, py);
      ctx.stroke();

      const jointX = ((p * 293) % (size - 160)) + 80;
      ctx.beginPath();
      ctx.moveTo(jointX, py);
      ctx.lineTo(jointX, py + bandStep);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1.0;

  if (options.verticalGrain) {
    ctx.restore();
  }

  const repX = options.repeatX ?? 1;
  const repY = options.repeatY ?? 1;

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repX, repY);
  if (options.maxAnisotropy) {
    map.anisotropy = options.maxAnisotropy;
  }

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);
  bCtx.strokeStyle = '#878787';
  bCtx.lineWidth = 1;
  for (let i = 0; i < 64; i++) {
    const pos = (i * 4) % 256;
    bCtx.beginPath();
    if (options.verticalGrain) {
      bCtx.moveTo(pos, 0);
      bCtx.lineTo(pos, 256);
    } else {
      bCtx.moveTo(0, pos);
      bCtx.lineTo(256, pos);
    }
    bCtx.stroke();
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repX, repY);

  return { map, bumpMap };
}

/**
 * Generates the warm Alpine Mountain Landscape texture used on
 * the tabletop easel canvas matching the reference image.
 */
export function createMountainPaintingTexture(
  maxAnisotropy = 4,
): THREE.Texture {
  if (typeof document === 'undefined') {
    return new THREE.DataTexture(new Uint8Array([240, 232, 218, 255]), 1, 1);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // 1. Soft warm ivory-cream sky gradient matching the easel canvas in image_e4e30eb7.png
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 310);
  skyGrad.addColorStop(0, '#F5F0E6');
  skyGrad.addColorStop(0.5, '#F2EAD9');
  skyGrad.addColorStop(1, '#EFE3CC');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 640, 512);

  // Soft sunlit cloud puffs
  ctx.fillStyle = 'rgba(255, 253, 248, 0.72)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(85 + i * 95, 72 + (i % 3) * 22, 68, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Distant hazy slate-taupe alpine range
  ctx.fillStyle = '#9D8C82';
  ctx.beginPath();
  ctx.moveTo(0, 290);
  ctx.lineTo(95, 195);
  ctx.lineTo(190, 250);
  ctx.lineTo(310, 155);
  ctx.lineTo(430, 235);
  ctx.lineTo(555, 120);
  ctx.lineTo(640, 195);
  ctx.lineTo(640, 512);
  ctx.lineTo(0, 512);
  ctx.closePath();
  ctx.fill();

  // 3. Midground dramatic slate-teal alpine peaks with warm ochre sunlit facets
  ctx.fillStyle = '#4B636E';
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.lineTo(135, 215);
  ctx.lineTo(255, 315);
  ctx.lineTo(415, 165);
  ctx.lineTo(545, 95);
  ctx.lineTo(640, 210);
  ctx.lineTo(640, 512);
  ctx.lineTo(0, 512);
  ctx.closePath();
  ctx.fill();

  // Golden ochre sunlit ridge highlights
  ctx.fillStyle = '#E0A868';
  ctx.beginPath();
  ctx.moveTo(135, 215);
  ctx.lineTo(188, 285);
  ctx.lineTo(92, 310);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(415, 165);
  ctx.lineTo(475, 260);
  ctx.lineTo(335, 295);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(545, 95);
  ctx.lineTo(595, 225);
  ctx.lineTo(485, 265);
  ctx.closePath();
  ctx.fill();

  // 4. Lush vibrant green valley hills (left & right slopes)
  const meadowLeft = ctx.createLinearGradient(0, 300, 0, 512);
  meadowLeft.addColorStop(0, '#789A3C');
  meadowLeft.addColorStop(0.5, '#54752C');
  meadowLeft.addColorStop(1, '#314D1E');
  ctx.fillStyle = meadowLeft;
  ctx.beginPath();
  ctx.moveTo(0, 315);
  ctx.quadraticCurveTo(185, 345, 340, 410);
  ctx.lineTo(340, 512);
  ctx.lineTo(0, 512);
  ctx.closePath();
  ctx.fill();

  const meadowRight = ctx.createLinearGradient(0, 290, 0, 512);
  meadowRight.addColorStop(0, '#88A642');
  meadowRight.addColorStop(0.5, '#5E7F2F');
  meadowRight.addColorStop(1, '#365220');
  ctx.fillStyle = meadowRight;
  ctx.beginPath();
  ctx.moveTo(640, 295);
  ctx.quadraticCurveTo(455, 340, 265, 420);
  ctx.lineTo(265, 512);
  ctx.lineTo(640, 512);
  ctx.closePath();
  ctx.fill();

  // 5. Winding golden-sky-reflecting river through the valley
  const riverGrad = ctx.createLinearGradient(0, 365, 0, 512);
  riverGrad.addColorStop(0, '#F5D69B');
  riverGrad.addColorStop(0.5, '#E4B878');
  riverGrad.addColorStop(1, '#8FA89E');
  ctx.fillStyle = riverGrad;
  ctx.beginPath();
  ctx.moveTo(312, 370);
  ctx.bezierCurveTo(255, 405, 375, 445, 205, 512);
  ctx.lineTo(315, 512);
  ctx.bezierCurveTo(435, 448, 302, 405, 332, 370);
  ctx.closePath();
  ctx.fill();

  // 6. Conifer pine trees along left and right valley ridges
  const drawPine = (tx: number, ty: number, scale: number, col: string) => {
    ctx.fillStyle = col;
    for (let tier = 0; tier < 3; tier++) {
      ctx.beginPath();
      ctx.moveTo(tx, ty - (tier * 15 + 34) * scale);
      ctx.lineTo(tx - (18 - tier * 3.5) * scale, ty - tier * 12 * scale);
      ctx.lineTo(tx + (18 - tier * 3.5) * scale, ty - tier * 12 * scale);
      ctx.closePath();
      ctx.fill();
    }
  };
  const leftPines = [
    [38, 435, 1.25],
    [76, 455, 1.05],
    [115, 425, 0.95],
    [152, 448, 1.1],
    [195, 430, 0.85],
    [55, 488, 1.35],
    [130, 492, 1.15],
  ];
  for (const [px, py, ps] of leftPines) {
    drawPine(px, py, ps, '#1E3119');
  }
  const rightPines = [
    [445, 425, 0.9],
    [485, 445, 1.15],
    [532, 415, 1.25],
    [578, 442, 1.35],
    [612, 420, 1.1],
    [508, 488, 1.25],
    [565, 495, 1.4],
  ];
  for (const [px, py, ps] of rightPines) {
    drawPine(px, py, ps, '#1A2B16');
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Pure UV hit-test helper for the 3D Monitor Screen.
 * Maps UV coordinates (u in [0..1], v in [0..1] where v=1 is top, v=0 is bottom)
 * to one of the 4 featured project cards or the bottom full-portfolio bar.
 */
export type MonitorScreenHit =
  | { type: 'project'; index: number; project: PortfolioProject }
  | { type: 'full-portfolio'; url: string }
  | null;

export function resolveMonitorUvHit(
  uv: {
    x: number;
    y: number;
  },
  _aspect?: number,
  curatedProjects: PortfolioProject[] = featuredProjects,
  fullPortfolioUrl: string = PORTFOLIO_GAME_DESIGN_URL,
): MonitorScreenHit {
  const u = uv.x;
  const cy = 1 - uv.y; // Canvas Y normalized [0..1] from top to bottom

  // Top-right link or Bottom bar (cy >= 0.87 or cy <= 0.11) -> full portfolio subpage popup
  if (cy >= 0.87 && cy <= 0.99 && u >= 0.03 && u <= 0.97) {
    return { type: 'full-portfolio', url: fullPortfolioUrl };
  }

  // 2x2 thumbnail grid occupies cy in [0.12, 0.86], u in [0.03, 0.97]
  if (cy >= 0.12 && cy < 0.87 && u >= 0.03 && u <= 0.97) {
    const col = u < 0.5 ? 0 : 1;
    const row = cy < 0.495 ? 0 : 1;
    const idx = row * 2 + col;
    const project = curatedProjects[idx];
    if (project) {
      return { type: 'project', index: idx, project };
    }
  }

  return null;
}

export type InteractiveMonitorDisplay = {
  texture: THREE.CanvasTexture;
  redraw: (options: {
    isGalleryActive: boolean;
    hoveredProjectIndex: number | null;
    pulsePhase?: number;
    aspect?: number;
  }) => void;
  setCuratedProjects?: (
    projects: PortfolioProject[],
    persona?: 'default' | 'visuals',
  ) => void;
  readyPromise?: Promise<void>;
};

/**
 * Creates a dynamic, interactive CanvasTexture for the 3D Computer Monitor.
 * - Matches the user's monitor aspect ratio so the 3D monitor is edge-to-edge when scrolled.
 * - Renders the authentic GitHub cover thumbnails full-bleed inside a clean 2x2 grid with minimal text.
 * - Applies a subtle 5% opacity TV scanline overlay across the screen.
 */
export function createInteractiveMonitorDisplay(
  maxAnisotropy = 4,
): InteractiveMonitorDisplay {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d')!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;

  let activeCuratedProjects: PortfolioProject[] = featuredProjects.slice(0, 4);
  let activePersona: 'default' | 'visuals' = 'default';
  const loadedImages: (HTMLImageElement | null)[] = [null, null, null, null];
  let lastState = {
    isGalleryActive: false,
    hoveredProjectIndex: null as number | null,
    pulsePhase: 0,
    aspect: 16 / 9,
  };

  const preloadProjectImages = (projects: PortfolioProject[]): Promise<void> => {
    if (typeof Image === 'undefined') return Promise.resolve();
    const loads = projects.slice(0, 4).map(
      (proj, idx) =>
        new Promise<void>((resolve) => {
          loadedImages[idx] = null;
          const img = new Image();
          let settled = false;
          const done = () => {
            if (settled) return;
            settled = true;
            resolve();
          };
          img.crossOrigin = 'anonymous';
          img.decoding = 'async';
          img.onload = () => {
            const commit = () => {
              if (activeCuratedProjects[idx]?.id === proj.id) {
                loadedImages[idx] = img;
                redraw(lastState);
              }
              done();
            };
            if (typeof img.decode === 'function') {
              void img.decode().catch(() => undefined).then(commit);
            } else {
              commit();
            }
          };
          img.onerror = done;
          img.src = proj.thumbnail;
          if (img.complete && img.naturalWidth > 0) {
            if (activeCuratedProjects[idx]?.id === proj.id) {
              loadedImages[idx] = img;
              redraw(lastState);
            }
            done();
          }
        }),
    );
    return Promise.all(loads).then(() => undefined);
  };

  const drawRoundedRect = (
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  /**
   * Draws an image using `object-fit: contain` inside `(dx, dy, dw, dh)` so 100% of
   * every featured cover artwork stays visible with zero cropping.
   */
  const drawImageContain = (
    img: HTMLImageElement,
    dx: number,
    dy: number,
    dw: number,
    dh: number,
  ) => {
    const iw = img.naturalWidth || img.width || dw;
    const ih = img.naturalHeight || img.height || dh;
    const scale = Math.min(dw / iw, dh / ih);
    const renderW = iw * scale;
    const renderH = ih * scale;
    const rx = dx + (dw - renderW) * 0.5;
    const ry = dy + (dh - renderH) * 0.5;
    ctx.drawImage(img, 0, 0, iw, ih, rx, ry, renderW, renderH);
  };

  /**
   * Applies a subtle 5% opacity horizontal TV scanline & phosphor screen overlay on top of the monitor.
   */
  const drawTvScanlinesOverlay = (W: number, H: number) => {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    for (let y = 0; y < H; y += 4) {
      ctx.fillRect(0, y, W, 2);
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
    for (let y = 2; y < H; y += 4) {
      ctx.fillRect(0, y, W, 1);
    }
    // Subtle CRT edge vignette (5% opacity)
    const vig = ctx.createRadialGradient(
      W * 0.5,
      H * 0.5,
      Math.min(W, H) * 0.38,
      W * 0.5,
      H * 0.5,
      Math.max(W, H) * 0.72,
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(0, 0, 0, 0.06)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  };

  const redraw = (options: {
    isGalleryActive: boolean;
    hoveredProjectIndex: number | null;
    pulsePhase?: number;
    aspect?: number;
  }) => {
    const defaultAspect =
      typeof window !== 'undefined' && window.innerHeight > 0
        ? window.innerWidth / window.innerHeight
        : 16 / 9;
    const rawAspect = options.aspect ?? lastState.aspect ?? defaultAspect;
    const clampedAspect = Math.min(2.35, Math.max(1.25, rawAspect));

    lastState = {
      isGalleryActive: options.isGalleryActive,
      hoveredProjectIndex: options.hoveredProjectIndex,
      pulsePhase: options.pulsePhase ?? 0,
      aspect: clampedAspect,
    };

    const W = canvas.width;
    const H = canvas.height;

    const sy = (val512: number) => (val512 / 512) * H;
    const sx = (val1024: number) => (val1024 / 1024) * W;

    if (!options.isGalleryActive) {
      // SCENIC ALPINE MOUNTAIN & RIVER VALLEY WALLPAPER (Crisp sky blue -> teal mountains -> lush green valley matching image_e4e30eb7.png)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, sy(320));
      skyGrad.addColorStop(0, '#2B8CE8');
      skyGrad.addColorStop(0.45, '#5AB0F2');
      skyGrad.addColorStop(0.85, '#9BD4F8');
      skyGrad.addColorStop(1, '#CBEAFD');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Soft sunlit white clouds
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.ellipse(
          sx(140 + i * 155),
          sy(85 + (i % 2) * 28),
          sx(95),
          sy(22),
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }

      // Distant blue-teal alpine range
      ctx.fillStyle = '#4B829E';
      ctx.beginPath();
      ctx.moveTo(0, sy(310));
      ctx.lineTo(sx(175), sy(185));
      ctx.lineTo(sx(340), sy(265));
      ctx.lineTo(sx(540), sy(150));
      ctx.lineTo(sx(720), sy(240));
      ctx.lineTo(sx(890), sy(115));
      ctx.lineTo(W, sy(215));
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Midground slate-teal peaks with sunlit facets
      ctx.fillStyle = '#204A5E';
      ctx.beginPath();
      ctx.moveTo(0, sy(355));
      ctx.lineTo(sx(240), sy(215));
      ctx.lineTo(sx(445), sy(325));
      ctx.lineTo(sx(695), sy(175));
      ctx.lineTo(sx(885), sy(95));
      ctx.lineTo(W, sy(230));
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#6FA8B4';
      ctx.beginPath();
      ctx.moveTo(sx(695), sy(175));
      ctx.lineTo(sx(775), sy(285));
      ctx.lineTo(sx(590), sy(315));
      ctx.closePath();
      ctx.fill();

      // Lush green valley hills
      ctx.fillStyle = '#34662E';
      ctx.beginPath();
      ctx.moveTo(0, sy(335));
      ctx.quadraticCurveTo(sx(320), sy(365), sx(560), sy(435));
      ctx.lineTo(sx(560), H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#4A7F34';
      ctx.beginPath();
      ctx.moveTo(W, sy(315));
      ctx.quadraticCurveTo(sx(720), sy(360), sx(440), sy(440));
      ctx.lineTo(sx(440), H);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // Winding aqua-blue river
      ctx.fillStyle = '#8AD2E6';
      ctx.beginPath();
      ctx.moveTo(sx(510), sy(385));
      ctx.bezierCurveTo(sx(420), sy(425), sx(590), sy(465), sx(360), H);
      ctx.lineTo(sx(515), H);
      ctx.bezierCurveTo(sx(680), sy(465), sx(495), sy(425), sx(540), sy(385));
      ctx.closePath();
      ctx.fill();

      // Minimal OS dock bar at the bottom of the monitor screen
      const pulse = 0.5 + 0.5 * Math.sin(lastState.pulsePhase);
      const pillW = sx(440);
      const pillH = Math.max(38, sy(46));
      const pillX = (W - pillW) / 2;
      const pillY = H - pillH - sy(22);
      drawRoundedRect(pillX, pillY, pillW, pillH, pillH / 2);
      ctx.fillStyle = 'rgba(20, 32, 36, 0.90)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = `rgba(64, 232, 245, ${0.55 + pulse * 0.4})`;
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 ${Math.round(sy(16))}px "Manrope", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PORTFOLIO · CLICK MONITOR ↗', W / 2, pillY + pillH / 2);
      ctx.textBaseline = 'alphabetic';

      drawTvScanlinesOverlay(W, H);
      texture.needsUpdate = true;
      return;
    }

    // ACTIVE MONITOR 2x2 FULL-THUMBNAIL GALLERY SCREEN (Minimal text + authentic GitHub cover thumbnails)
    ctx.fillStyle = '#111618';
    ctx.fillRect(0, 0, W, H);

    // Minimal top bar (0..10% of H)
    const headerH = Math.round(H * 0.105);
    ctx.fillStyle = '#161D20';
    ctx.fillRect(0, 0, W, headerH);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, headerH);
    ctx.lineTo(W, headerH);
    ctx.stroke();

    const padX = Math.round(W * 0.035);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#F4EFE8';
    ctx.font = `800 ${Math.round(H * 0.028)}px "Manrope", sans-serif`;
    ctx.fillText(
      activePersona === 'visuals'
        ? 'DINESH A | VISUALS & BEHANCE'
        : 'DINESH A | GAME DESIGN',
      padX,
      headerH * 0.52,
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = '#5CEEFF';
    ctx.font = `600 ${Math.round(H * 0.02)}px "IBM Plex Mono", monospace`;
    ctx.fillText('CLICK TO OPEN SUBPAGE ↗', W - padX, headerH * 0.52);

    // 2x2 Zero-Crop 23:18 Featured Cover Thumbnail Grid (12%..86% of H)
    const gridTop = Math.round(H * 0.125);
    const gridBottom = Math.round(H * 0.86);
    const gapX = Math.round(W * 0.022);
    const gapY = Math.round(H * 0.026);
    const maxCardW = Math.floor((W - padX * 2 - gapX) / 2);
    const cardH = Math.floor((gridBottom - gridTop - gapY) / 2);
    const barH = Math.round(cardH * 0.21);
    const imgH = cardH - barH;
    // Match exact 23:18 natural aspect ratio of featured covers and center grid horizontally
    const cardW = Math.min(maxCardW, Math.floor(imgH * (23 / 18)));
    const totalGridW = cardW * 2 + gapX;
    const gridStartX = Math.round((W - totalGridW) / 2);

    activeCuratedProjects.slice(0, 4).forEach((proj, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = gridStartX + col * (cardW + gapX);
      const cy = gridTop + row * (cardH + gapY);
      const isHovered = options.hoveredProjectIndex === idx;

      ctx.save();
      drawRoundedRect(cx, cy, cardW, cardH, 12);
      ctx.clip();

      // Dedicated dark matte behind uncropped artwork
      ctx.fillStyle = '#06090C';
      ctx.fillRect(cx, cy, cardW, imgH);

      // Full-frame uncropped cover artwork above caption bar
      const img = loadedImages[idx];
      if (img && img.complete && img.naturalWidth > 0) {
        drawImageContain(img, cx, cy, cardW, imgH);
      } else {
        ctx.fillStyle = '#1E292E';
        ctx.fillRect(cx, cy, cardW, imgH);
      }

      // Dedicated solid 1-line title caption bar below the artwork (never overlaps image)
      ctx.fillStyle = '#10171B';
      ctx.fillRect(cx, cy + imgH, cardW, barH);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, cy + imgH);
      ctx.lineTo(cx + cardW, cy + imgH);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FAF8F5';
      ctx.font = `700 ${Math.round(H * 0.023)}px "Manrope", sans-serif`;
      ctx.fillText(proj.title, cx + 14, cy + imgH + barH * 0.52);

      ctx.textAlign = 'right';
      ctx.fillStyle = isHovered ? '#5CEEFF' : '#C8D6D9';
      ctx.font = `600 ${Math.round(H * 0.018)}px "IBM Plex Mono", monospace`;
      ctx.fillText(`${proj.year} ↗`, cx + cardW - 14, cy + imgH + barH * 0.52);

      ctx.restore();

      // Clean border highlight
      drawRoundedRect(cx, cy, cardW, cardH, 12);
      ctx.lineWidth = isHovered ? 3 : 1.5;
      ctx.strokeStyle = isHovered ? '#5CEEFF' : 'rgba(255, 255, 255, 0.14)';
      ctx.stroke();
    });

    // Minimal Bottom Archive Bar (88%..97% of H)
    const footerY = Math.round(H * 0.88);
    const footerH = Math.round(H * 0.085);
    drawRoundedRect(padX, footerY, W - padX * 2, footerH, 10);
    ctx.fillStyle = '#1A2428';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(92, 238, 255, 0.28)';
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FAF8F5';
    ctx.font = `700 ${Math.round(H * 0.022)}px "Manrope", sans-serif`;
    ctx.fillText(
      activePersona === 'visuals'
        ? 'ALL 21 BEHANCE VISUALS & ARCHIVE'
        : 'ALL PROJECTS & ARCHIVE',
      padX + 22,
      footerY + footerH / 2,
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = '#5CEEFF';
    ctx.font = `600 ${Math.round(H * 0.02)}px "IBM Plex Mono", monospace`;
    ctx.fillText(
      activePersona === 'visuals'
        ? 'BEHANCE · VISUAL ARCHIVE ↗'
        : 'DEENDESIGNS.IN/WORK.HTML ↗',
      W - padX - 22,
      footerY + footerH / 2,
    );
    ctx.textBaseline = 'alphabetic';

    // Apply 5% opacity TV scanline overlay on top of the monitor
    drawTvScanlinesOverlay(W, H);

    texture.needsUpdate = true;
  };

  // Preload the 4 verified project thumbnails asynchronously and re-render canvas texture
  let currentReadyPromise: Promise<void> = preloadProjectImages(
    activeCuratedProjects,
  );

  redraw(lastState);

  const setCuratedProjects = (
    projects: PortfolioProject[],
    persona: 'default' | 'visuals' = 'default',
  ) => {
    const nextList = projects.slice(0, 4);
    const sameOrder =
      activePersona === persona &&
      nextList.length === activeCuratedProjects.length &&
      nextList.every((p, idx) => activeCuratedProjects[idx]?.id === p.id);
    if (sameOrder) return;
    activeCuratedProjects = nextList;
    activePersona = persona;
    currentReadyPromise = preloadProjectImages(activeCuratedProjects);
    redraw(lastState);
  };

  return {
    texture,
    redraw,
    setCuratedProjects,
    get readyPromise() {
      return currentReadyPromise;
    },
  };
}

/**
 * Legacy helper preserved for tests/fallback compatibility.
 */
export function createMonitorScreenTexture(
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  return createInteractiveMonitorDisplay(maxAnisotropy).texture;
}

/**
 * Generates a high-resolution formal Academic Certificate CanvasTexture
 * with cream paper, fine ornamental double border, institution name, degree title,
 * graduation year, and embossed academic seal.
 */
export function createAcademicCertificateTexture(
  entry: EducationEntry,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  // Cream archival certificate paper (#F5EFE2)
  ctx.fillStyle = '#F5EFE2';
  ctx.fillRect(0, 0, 512, 384);

  // Outer fine walnut/gold border
  ctx.strokeStyle = '#684831';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 476, 348);

  // Inner ornamental hairline border
  ctx.strokeStyle = '#C57D59';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, 456, 328);

  // Corner flourishes
  const corners: [number, number][] = [
    [28, 28],
    [484, 28],
    [28, 356],
    [484, 356],
  ];
  ctx.fillStyle = '#C57D59';
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = 'center';

  // Institution Header
  ctx.fillStyle = '#624832';
  ctx.font = '700 17px "Manrope", sans-serif';
  ctx.fillText(entry.institution.toUpperCase(), 256, 76);

  // Decorative divider line
  ctx.strokeStyle = '#C8BCA9';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(140, 92);
  ctx.lineTo(372, 92);
  ctx.stroke();

  // Formal conferral line
  ctx.fillStyle = '#624832';
  ctx.font = '500 14px "Manrope", sans-serif';
  ctx.fillText('This Academic Credential Certifies That', 256, 124);

  // Recipient Name
  ctx.fillStyle = '#292B28';
  ctx.font = '700 24px "Manrope", sans-serif';
  ctx.fillText('DINESH A', 256, 158);

  // Qualification / Degree Title
  ctx.fillStyle = entry.prominence === 'primary' ? '#624832' : '#292B28';
  ctx.font = '700 21px "Manrope", sans-serif';
  ctx.fillText(entry.qualification, 256, 198);

  // Distinction / Percentage if applicable (e.g. BFA First Class Distinction 76.3%)
  if (entry.distinction || entry.result) {
    ctx.fillStyle = '#626B52';
    ctx.font = '600 15px "Manrope", sans-serif';
    const meta = [entry.distinction, entry.result].filter(Boolean).join(' · ');
    ctx.fillText(meta, 256, 228);
  } else {
    ctx.fillStyle = '#626B52';
    ctx.font = '500 14px "IBM Plex Mono", monospace';
    ctx.fillText(entry.disciplineTag, 256, 228);
  }

  // Academic Period / Graduation Year
  ctx.fillStyle = '#352C26';
  ctx.font = '500 15px "IBM Plex Mono", monospace';
  ctx.fillText(`${entry.startDate} – ${entry.endDate}`, 256, 264);

  // Embossed Gold & Brass Seal at bottom right
  const sealX = 396;
  const sealY = 304;
  ctx.fillStyle = entry.prominence === 'primary' ? '#8B674A' : '#B58A55';
  ctx.beginPath();
  ctx.arc(sealX, sealY, 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#F2EBDD';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 20, 0, Math.PI * 2);
  ctx.stroke();

  // Signature lines on bottom left
  ctx.strokeStyle = '#9C907E';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(76, 316);
  ctx.lineTo(200, 316);
  ctx.stroke();
  ctx.fillStyle = '#624832';
  ctx.font = '500 12px "IBM Plex Mono", monospace';
  ctx.fillText('ACADEMIC SENATE', 138, 334);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

const UNITY_LOGO_SVG_PATH =
  'M25.94 25.061l-5.382-9.060 5.382-9.064 2.598 9.062-2.599 9.060zM13.946 24.191l-6.768-6.717h10.759l5.38 9.061-9.372-2.342zM13.946 7.809l9.371-2.342-5.379 9.061h-10.761zM30.996 12.917l-3.282-11.913-12.251 3.193-1.812 3.112-3.68-0.027-8.966 8.719 8.967 8.72 3.678-0.029 1.817 3.112 12.246 3.192 3.283-11.908-1.864-3.087z';

const EPIC_SHIELD_SVG_PATH =
  'M4.719 0c-1.833 0-2.505 0.677-2.505 2.505v22.083c0 0.209 0.011 0.401 0.027 0.579 0.047 0.401 0.047 0.792 0.421 1.229 0.036 0.052 0.412 0.328 0.412 0.328 0.203 0.099 0.343 0.172 0.572 0.265l11.115 4.656c0.573 0.261 0.819 0.371 1.235 0.355h0.005c0.421 0.016 0.667-0.093 1.24-0.355l11.109-4.656c0.235-0.093 0.369-0.167 0.577-0.265 0 0 0.376-0.287 0.412-0.328 0.375-0.437 0.375-0.828 0.421-1.229 0.016-0.177 0.027-0.369 0.027-0.573v-22.088c0-1.828-0.677-2.505-2.505-2.505zM22.527 4.145h0.905c1.511 0 2.251 0.735 2.251 2.267v2.505h-1.833v-2.407c0-0.489-0.224-0.713-0.699-0.713h-0.312c-0.489 0-0.713 0.224-0.713 0.713v7.749c0 0.489 0.224 0.713 0.713 0.713h0.349c0.468 0 0.692-0.224 0.692-0.713v-2.771h1.833v2.86c0 1.525-0.749 2.276-2.265 2.276h-0.921c-1.521 0-2.267-0.756-2.267-2.276v-7.923c0-1.525 0.745-2.281 2.267-2.281zM6.276 4.251h4.151v1.703h-2.287v3.468h2.204v1.699h-2.204v3.697h2.319v1.704h-4.183zM11.364 4.251h2.928c1.515 0 2.265 0.755 2.265 2.28v3.261c0 1.525-0.751 2.276-2.265 2.276h-1.057v4.453h-1.871zM17.401 4.251h1.864v12.271h-1.864zM13.229 5.901v4.52h0.771c0.469 0 0.693-0.228 0.693-0.719v-3.083c0-0.489-0.224-0.719-0.693-0.719zM10.683 27.615h10.681l-5.452 1.797z';

const GOOGLE_LOGO_SVG_PATHS: { d: string; fill: string }[] = [
  {
    d: 'M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622 38.755 30.023 2.685.268c24.659-22.774 38.875-56.282 38.875-96.027',
    fill: '#4285F4',
  },
  {
    d: 'M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055-34.523 0-63.824-22.773-74.269-54.25l-1.531.13-40.298 31.187-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1',
    fill: '#34A853',
  },
  {
    d: 'M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82 0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602l42.356-32.782',
    fill: '#FBBC05',
  },
  {
    d: 'M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0 79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251',
    fill: '#EB4335',
  },
];

/**
 * Generates a recognizable Brand Certification Plaque CanvasTexture for
 * Unity, Google, Epic Games, and Adobe credentials using the uploaded SVG assets.
 */
export function createBrandPlaqueTexture(
  cert: CertificationEntry,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d')!;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;

  const drawRoundedBadge = (
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  const renderPlaque = (loadedLogo?: HTMLImageElement | null) => {
    // Dark archival slate/espresso plaque face with warm brass border
    ctx.fillStyle = '#1E232A';
    ctx.fillRect(0, 0, 512, 340);

    ctx.strokeStyle = cert.accentHex;
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, 488, 316);

    // Warm ivory logo container badge on top-left so black/multicolor SVG logos have crisp contrast
    const badgeX = 28;
    const badgeY = 28;
    const badgeSize = 92;
    drawRoundedBadge(badgeX, badgeY, badgeSize, badgeSize, 16);
    ctx.fillStyle = '#FAF7F2';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#DFD5C5';
    ctx.stroke();

    const iconX = badgeX + 12;
    const iconY = badgeY + 12;
    const iconSize = badgeSize - 24; // 68x68

    ctx.save();
    if (loadedLogo && loadedLogo.complete && loadedLogo.naturalWidth > 0) {
      ctx.drawImage(loadedLogo, iconX, iconY, iconSize, iconSize);
    } else if (typeof Path2D !== 'undefined') {
      if (cert.brand === 'Unity') {
        ctx.translate(iconX, iconY);
        ctx.scale(iconSize / 32, iconSize / 32);
        ctx.fillStyle = '#000000';
        ctx.fill(new Path2D(UNITY_LOGO_SVG_PATH));
      } else if (cert.brand === 'Google') {
        ctx.translate(iconX + (3 * iconSize) / 262, iconY);
        ctx.scale(iconSize / 262, iconSize / 262);
        for (const seg of GOOGLE_LOGO_SVG_PATHS) {
          ctx.fillStyle = seg.fill;
          ctx.fill(new Path2D(seg.d));
        }
      } else if (cert.brand === 'Epic Games') {
        ctx.translate(iconX, iconY);
        ctx.scale(iconSize / 32, iconSize / 32);
        ctx.fillStyle = '#000000';
        ctx.fill(new Path2D(EPIC_SHIELD_SVG_PATH));
        ctx.fillStyle = '#FAF7F2';
        ctx.font = '800 5.4px "Manrope", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('GAMES', 16, 22.8);
      } else if (cert.brand === 'Adobe') {
        ctx.fillStyle = '#EB1000';
        ctx.fillRect(iconX + 4, iconY + 4, iconSize - 8, iconSize - 8);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 42px "Manrope", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('A', iconX + iconSize / 2, iconY + iconSize / 2 + 15);
      }
    } else {
      ctx.fillStyle = '#1E232A';
      ctx.font = '700 22px "Manrope", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        cert.brand.slice(0, 4).toUpperCase(),
        badgeX + badgeSize / 2,
        badgeY + badgeSize / 2 + 8,
      );
    }
    ctx.restore();

    // Brand Issuer Header
    ctx.textAlign = 'left';
    ctx.fillStyle = cert.accentHex;
    ctx.font = '700 21px "IBM Plex Mono", monospace';
    ctx.fillText(cert.brand.toUpperCase(), 138, 66);

    ctx.fillStyle = '#C4BBB0';
    ctx.font = '600 16px "Manrope", sans-serif';
    ctx.fillText('VERIFIED CREDENTIAL', 138, 96);

    // Title / Courses
    ctx.fillStyle = '#F2EBDD';
    ctx.font = '700 22px "Manrope", sans-serif';

    if (cert.courses && cert.courses.length > 0) {
      ctx.fillText('Unreal & Game Design:', 32, 162);
      ctx.font = '500 18px "Manrope", sans-serif';
      ctx.fillStyle = '#E7DDCD';
      cert.courses.forEach((c, idx) => {
        ctx.fillText(`• ${c}`, 32, 198 + idx * 34);
      });
    } else {
      const words = cert.title.split(' ');
      let l1 = '';
      let l2 = '';
      for (const w of words) {
        if ((l1 + w).length < 25) l1 += (l1 ? ' ' : '') + w;
        else l2 += (l2 ? ' ' : '') + w;
      }
      ctx.fillText(l1, 32, 184);
      if (l2) ctx.fillText(l2, 32, 220);
    }

    tex.needsUpdate = true;
  };

  renderPlaque(null);

  const plaqueLogoUrl = cert.logoUrl;
  if (plaqueLogoUrl && typeof Image !== 'undefined') {
    tex.userData.readyPromise = new Promise<void>((resolve) => {
      const img = new Image();
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.onload = () => {
        const paint = () => {
          renderPlaque(img);
          done();
        };
        if (typeof img.decode === 'function') {
          void img.decode().catch(() => undefined).then(paint);
        } else {
          paint();
        }
      };
      img.onerror = done;
      img.src = plaqueLogoUrl;
      if (img.complete && img.naturalWidth > 0) {
        renderPlaque(img);
        done();
      }
    });
  }

  return tex;
}

/**
 * Generates a readable 3D Book Spine texture with title and category banding.
 */
export function createBookSpineTexture(
  title: string,
  spineColor: string,
  textColor: string,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = spineColor;
  ctx.fillRect(0, 0, 64, 256);

  // Subtle top and bottom bookbinding bands
  ctx.fillStyle = textColor;
  ctx.globalAlpha = 0.35;
  ctx.fillRect(0, 18, 64, 4);
  ctx.fillRect(0, 234, 64, 4);
  ctx.globalAlpha = 1.0;

  // Vertical spine text
  ctx.save();
  ctx.translate(32, 128);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textColor;
  ctx.font = '700 16px "Manrope", sans-serif';
  ctx.fillText(title, 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates the physical engraved brass workshop plate texture: "I FIX MY OWN PC"
 */
export function createWorkshopPlateTexture(
  text = 'I FIX MY OWN PC',
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#292B28';
  ctx.fillRect(0, 0, 256, 64);

  ctx.strokeStyle = '#B58A55';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 56);

  // Brass corner rivets
  ctx.fillStyle = '#B58A55';
  for (const [rx, ry] of [
    [14, 14],
    [242, 14],
    [14, 50],
    [242, 50],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#F2EBDD';
  ctx.font = '600 19px "IBM Plex Mono", monospace';
  ctx.fillText(text, 128, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates the miniature 4-3-3 Soccer Tactics Pitch texture representing
 * Dinesh's Pro Football game design work at Terrabyte Technologies.
 */
export function createSoccerTacticsTexture(
  maxAnisotropy = 4,
): THREE.Texture {
  if (typeof document === 'undefined') {
    return new THREE.DataTexture(new Uint8Array([43, 76, 56, 255]), 1, 1);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#2B4C38';
  ctx.fillRect(0, 0, 256, 192);

  // Pitch boundary, halfway line, center circle, penalty boxes
  ctx.strokeStyle = 'rgba(242, 235, 221, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(12, 12, 232, 168);
  ctx.beginPath();
  ctx.moveTo(128, 12);
  ctx.lineTo(128, 180);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 96, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeRect(12, 52, 36, 88);
  ctx.strokeRect(208, 52, 36, 88);

  // 4-3-3 Tactical Passing Lanes & Role Nodes
  const nodes: [number, number, string][] = [
    [28, 96, '#B58A55'], // GK
    [68, 36, '#89917A'], // LB
    [64, 76, '#89917A'], // CB
    [64, 116, '#89917A'], // CB
    [68, 156, '#89917A'], // RB
    [118, 96, '#F2EBDD'], // DM
    [142, 52, '#F2EBDD'], // CM
    [142, 140, '#F2EBDD'], // CM
    [196, 40, '#8B674A'], // LW
    [206, 96, '#8B674A'], // ST
    [196, 152, '#8B674A'], // RW
  ];

  ctx.strokeStyle = 'rgba(231, 183, 126, 0.65)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(64, 76);
  ctx.lineTo(118, 96);
  ctx.lineTo(142, 52);
  ctx.lineTo(196, 40);
  ctx.lineTo(206, 96);
  ctx.moveTo(118, 96);
  ctx.lineTo(142, 140);
  ctx.lineTo(196, 152);
  ctx.stroke();
  ctx.setLineDash([]);

  for (const [nx, ny, col] of nodes) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(nx, ny, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates an organic mid-century wavy tufted area rug texture in
 * Peacock Teal (#266C70), Warm Sand (#C9B196), and Soft Cream (#F4EDE1)
 * matching the studio reference pattern.
 */
export function createRugTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // 1. Soft cream tufted base
  ctx.fillStyle = '#F4EDE1';
  ctx.fillRect(0, 0, 512, 512);

  // 2. Organic flowing mid-century sand wave band (upper-left to lower-right diagonal)
  ctx.fillStyle = '#C9B196';
  ctx.beginPath();
  ctx.moveTo(0, 118);
  ctx.bezierCurveTo(148, 56, 260, 212, 412, 146);
  ctx.bezierCurveTo(462, 124, 492, 112, 512, 122);
  ctx.lineTo(512, 344);
  ctx.bezierCurveTo(382, 408, 264, 274, 122, 340);
  ctx.bezierCurveTo(64, 366, 26, 358, 0, 340);
  ctx.closePath();
  ctx.fill();

  // 3. Signature deep peacock-teal organic wave lobe across top-right & center-right
  ctx.fillStyle = '#266C70';
  ctx.beginPath();
  ctx.moveTo(156, 0);
  ctx.lineTo(512, 0);
  ctx.lineTo(512, 236);
  ctx.bezierCurveTo(418, 272, 336, 174, 248, 198);
  ctx.bezierCurveTo(176, 218, 134, 118, 156, 0);
  ctx.closePath();
  ctx.fill();

  // 4. Complementary peacock-teal curved organic lobe anchored at bottom-left
  ctx.fillStyle = '#266C70';
  ctx.beginPath();
  ctx.moveTo(0, 294);
  ctx.bezierCurveTo(104, 256, 188, 344, 292, 352);
  ctx.bezierCurveTo(372, 358, 414, 434, 430, 512);
  ctx.lineTo(0, 512);
  ctx.closePath();
  ctx.fill();

  // 5. Crisp cream inner accent ribbon separating the sand and teal lobes
  ctx.strokeStyle = '#F4EDE1';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, 278);
  ctx.bezierCurveTo(118, 224, 216, 326, 336, 314);
  ctx.bezierCurveTo(418, 306, 468, 272, 524, 292);
  ctx.stroke();

  // 6. Subtle tufted wool weave grain & soft stitched edge binding
  ctx.fillStyle = 'rgba(255, 250, 240, 0.08)';
  for (let y = 0; y < 512; y += 3) {
    ctx.fillRect(0, y, 512, 1);
  }
  ctx.fillStyle = 'rgba(30, 24, 18, 0.05)';
  for (let x = 0; x < 512; x += 5) {
    ctx.fillRect(x, 0, 1, 512);
  }

  ctx.strokeStyle = 'rgba(244, 237, 225, 0.72)';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 502);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates a PCB circuit trace texture for the Arduino/ESP station.
 */
export function createPcbTexture(maxAnisotropy = 4): THREE.Texture {
  if (typeof document === 'undefined') {
    return new THREE.DataTexture(new Uint8Array([13, 74, 62, 255]), 1, 1);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0D4A3E';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#268972';
  ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const y = 20 + i * 16;
    ctx.beginPath();
    ctx.moveTo(16, y);
    ctx.lineTo(90 + (i % 3) * 25, y);
    ctx.lineTo(120 + (i % 3) * 25, y + 12);
    ctx.lineTo(240, y + 12);
    ctx.stroke();
  }

  ctx.fillStyle = '#E5B85B';
  for (let i = 0; i < 16; i++) {
    ctx.fillRect(12 + i * 15, 10, 7, 7);
    ctx.fillRect(12 + i * 15, 238, 7, 7);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Soft radial contact shadow texture to ground props on the desk, shelves, and floor.
 */
let _sharedShadowTex: THREE.CanvasTexture | null = null;
export function createContactShadowMesh(
  width: number,
  depth: number,
  opacity = 0.42,
): THREE.Mesh {
  if (!_sharedShadowTex && typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
    grad.addColorStop(0, 'rgba(8, 10, 15, 0.85)');
    grad.addColorStop(0.55, 'rgba(8, 10, 15, 0.35)');
    grad.addColorStop(1, 'rgba(8, 10, 15, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    _sharedShadowTex = new THREE.CanvasTexture(canvas);
  }

  const geo = new THREE.PlaneGeometry(width, depth);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: _sharedShadowTex,
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'ContactShadow';
  mesh.userData.isContactShadow = true;
  mesh.position.y = 0.003;
  return mesh;
}

/**
 * Generates an authentic Manga Tankobon Spine CanvasTexture with:
 * - Top publisher imprint badge (SJ / KC)
 * - Bold vertical series title
 * - Signature series accent band
 * - Bottom volume number box (e.g., "01", "34", "100", "72", "23")
 */
export function createMangaSpineTexture(
  title: string,
  volumeLabel: string,
  spineColor: string,
  textColor: string,
  accentColor: string,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = spineColor;
  ctx.fillRect(0, 0, 64, 256);

  // Top publisher badge box
  ctx.fillStyle = accentColor;
  ctx.fillRect(8, 10, 48, 22);
  ctx.fillStyle = '#141518';
  ctx.font = '800 11px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('JUMP', 32, 21);

  // Decorative character art / series stripe block below title
  ctx.fillStyle = accentColor;
  ctx.globalAlpha = 0.85;
  ctx.fillRect(0, 184, 64, 14);
  ctx.globalAlpha = 1.0;

  // Vertical Manga Series Title
  ctx.save();
  ctx.translate(32, 108);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textColor;
  ctx.font = '800 14px "Manrope", sans-serif';
  ctx.fillText(title, 0, 0);
  ctx.restore();

  // Bottom Volume Number Box
  ctx.fillStyle = '#FAF7F2';
  ctx.fillRect(10, 208, 44, 34);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(10, 208, 44, 34);

  ctx.fillStyle = '#16181D';
  ctx.font = '800 16px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(volumeLabel, 32, 225);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates a physical Game CD / Collector's Case Spine CanvasTexture
 * for titles like GRIS, RAINBOW SIX SIEGE, CELESTE, HADES, etc.
 */
export function createGameCaseSpineTexture(
  title: string,
  platformTag: string,
  spineColor: string,
  accentColor: string,
  textColor: string,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = spineColor;
  ctx.fillRect(0, 0, 64, 256);

  // Top platform header bar (e.g. PC CD / COLLECTOR)
  ctx.fillStyle = '#12151B';
  ctx.fillRect(0, 0, 64, 34);
  ctx.fillStyle = accentColor;
  ctx.fillRect(0, 34, 64, 4);

  ctx.fillStyle = '#FAF7F2';
  ctx.font = '700 9px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(platformTag, 32, 17);

  // Vertical Game Title
  ctx.save();
  ctx.translate(32, 134);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textColor;
  ctx.font = '800 14px "Manrope", sans-serif';
  ctx.fillText(title, 0, 0);
  ctx.restore();

  // Bottom CD-ROM / studio emblem
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(32, 232, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(32, 232, 4, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates a physical Game CD Front Cover Artwork CanvasTexture
 * for displayed jewel cases (e.g., GRIS, CELESTE, HADES, RAINBOW SIX SIEGE).
 */
export function createGameCaseCoverTexture(
  title: string,
  primaryHex: string,
  accentHex: string,
  subtitle = 'COLLECTOR EDITION',
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, primaryHex);
  grad.addColorStop(1, '#141820');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Top collector edition header strip
  ctx.fillStyle = '#0F1318';
  ctx.fillRect(0, 0, 256, 32);
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 32, 256, 3);
  ctx.fillStyle = '#FAF7F2';
  ctx.font = '700 12px "IBM Plex Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(subtitle, 14, 16);

  // Stylized geometric cover artwork emblem in center
  ctx.save();
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 122, 54, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.28;
  ctx.beginPath();
  ctx.moveTo(128, 62);
  ctx.lineTo(182, 162);
  ctx.lineTo(74, 162);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Game Title & Subtitle
  ctx.fillStyle = '#FAF7F2';
  ctx.font = '800 24px "Manrope", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 128, 198);

  ctx.fillStyle = accentHex;
  ctx.font = '600 11px "IBM Plex Mono", monospace';
  ctx.fillText(subtitle, 128, 224);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates a realistic circular Optical Game CD-ROM Disc CanvasTexture
 * with silver polycarbonate tracks, iridescent rainbow reflection cones,
 * printed half-disc game artwork, and center clamping spindle ring.
 */
export function createGameCdDiscTexture(
  title: string,
  primaryHex: string,
  accentHex: string,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 256, 256);
  const cx = 128;
  const cy = 128;

  // 1. Metallic silver optical polycarbonate disc base
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 120, 0, Math.PI * 2);
  ctx.clip();

  const baseGrad = ctx.createRadialGradient(cx, cy, 18, cx, cy, 120);
  baseGrad.addColorStop(0, '#D8DEE6');
  baseGrad.addColorStop(0.28, '#EFF3F8');
  baseGrad.addColorStop(0.65, '#C4CDD8');
  baseGrad.addColorStop(0.95, '#E2E8F0');
  baseGrad.addColorStop(1, '#94A3B8');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 256, 256);

  // 2. Printed silkscreen game art on upper half of the CD
  ctx.fillStyle = primaryHex;
  ctx.beginPath();
  ctx.arc(cx, cy, 114, Math.PI * 1.05, Math.PI * 1.95);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 94, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();

  // 3. Iridescent rainbow diffraction sheen wedges on lower optical data half
  const sheenColors = [
    'rgba(69, 214, 198, 0.36)',
    'rgba(240, 78, 120, 0.30)',
    'rgba(242, 196, 78, 0.32)',
  ];
  sheenColors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    const startA = 0.25 + i * 0.42;
    ctx.arc(cx, cy, 118, startA, startA + 0.34);
    ctx.closePath();
    ctx.fill();
  });

  // Concentric fine optical data track rings
  ctx.strokeStyle = 'rgba(30, 41, 59, 0.16)';
  ctx.lineWidth = 1.2;
  for (let r = 42; r <= 112; r += 8) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Printed game title on the CD face
  ctx.fillStyle = '#FAF7F2';
  ctx.font = '800 17px "Manrope", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, cx, cy - 64);

  ctx.fillStyle = accentHex;
  ctx.font = '700 10px "IBM Plex Mono", monospace';
  ctx.fillText('CD-ROM · DISC 1', cx, cy + 72);

  ctx.restore();

  // 4. Inner polycarbonate clamping ring & dark spindle hole
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 32, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#1B2028';
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates the large dimensional left-wall typography & chamfered Peacock-Teal
 * ribbon badge reading:
 *   DINESH A
 *   [ DESIGNER | ARTIST ]
 * with a transparent background so it mounts directly onto the alabaster studio wall.
 */
export function createWallIdentityPlaqueTexture(
  maxAnisotropy = 4,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 1024, 512);

  // 1. Giant 3D-extruded block wordmark "DINESH A"
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  ctx.font = '900 184px "Manrope", "Inter", "Arial Black", sans-serif';

  // Soft wall drop-shadow + 3D side extrusion layers
  ctx.fillStyle = 'rgba(7, 32, 38, 0.18)';
  ctx.fillText('DINESH A', 512 - 10, 242 + 10);

  for (let d = 7; d >= 1; d--) {
    ctx.fillStyle = '#061B20';
    ctx.fillText('DINESH A', 512 - d * 1.2, 242 + d * 0.9);
  }

  // Front face of "DINESH A" in deep dark charcoal-teal (#0B2830) matching image_e4e30eb7.png
  ctx.fillStyle = '#0B2830';
  ctx.fillText('DINESH A', 512, 242);

  // 2. Chamfered Rich Peacock-Teal Ribbon Banner beneath "DINESH A"
  const bx = 46;
  const by = 294;
  const bw = 932;
  const bh = 128;
  const ch = 26; // 45-degree corner chamfer

  const drawChamferedRect = (ox: number, oy: number) => {
    ctx.beginPath();
    ctx.moveTo(bx + ch + ox, by + oy);
    ctx.lineTo(bx + bw - ch + ox, by + oy);
    ctx.lineTo(bx + bw + ox, by + ch + oy);
    ctx.lineTo(bx + bw + ox, by + bh - ch + oy);
    ctx.lineTo(bx + bw - ch + ox, by + bh + oy);
    ctx.lineTo(bx + ch + ox, by + bh + oy);
    ctx.lineTo(bx + ox, by + bh - ch + oy);
    ctx.lineTo(bx + ox, by + ch + oy);
    ctx.closePath();
  };

  // Soft wall shadow under the ribbon badge
  drawChamferedRect(-10, 12);
  ctx.fillStyle = 'rgba(7, 38, 44, 0.22)';
  ctx.fill();

  // 3D beveled side/bottom extrusion of the ribbon badge
  drawChamferedRect(-6, 7);
  ctx.fillStyle = '#08565E';
  ctx.fill();

  // Main Saturated Peacock-Teal ribbon face (#08757E -> #0E8790) matching image_e4e30eb7.png
  drawChamferedRect(0, 0);
  const badgeGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  badgeGrad.addColorStop(0, '#08757E');
  badgeGrad.addColorStop(0.5, '#0B7F88');
  badgeGrad.addColorStop(1, '#0F8992');
  ctx.fillStyle = badgeGrad;
  ctx.fill();

  // Subtle top highlight bevel on the chamfered badge
  ctx.strokeStyle = 'rgba(180, 245, 248, 0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 3. Crisp White Role Typography "DESIGNER  |  ARTIST"
  ctx.fillStyle = '#FAF8F4';
  ctx.font = '800 66px "Manrope", "Inter", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('DESIGNER  |  ARTIST', 512, by + bh * 0.52);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates the unframed Deen portrait logo CanvasTexture (`/assets/aistudio/Deenlogo_b036336c.svg`)
 * with a rich peacock-teal circular backdrop matching `image_e4e30eb7.png`.
 */
export function createDeenLogoTexture(
  maxAnisotropy = 4,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;

  ctx.clearRect(0, 0, 512, 512);

  // Initial stylized circular portrait placeholder in rich peacock teal (#0F8E98) before SVG finishes loading
  ctx.fillStyle = '#0F8E98';
  ctx.beginPath();
  ctx.arc(256, 256, 236, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#331016';
  ctx.beginPath();
  ctx.arc(256, 204, 84, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(256, 412, 148, Math.PI * 1.12, Math.PI * 1.88);
  ctx.fill();
  tex.needsUpdate = true;

  if (typeof Image !== 'undefined') {
    tex.userData.readyPromise = new Promise<void>((resolve) => {
      const img = new Image();
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      const drawLogo = () => {
        ctx.clearRect(0, 0, 512, 512);
        ctx.save();
        ctx.shadowColor = 'rgba(7, 32, 38, 0.16)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetX = -5;
        ctx.shadowOffsetY = 6;
        const pad = 16;
        ctx.drawImage(img, pad, pad, 512 - pad * 2, 512 - pad * 2);
        ctx.restore();
        tex.needsUpdate = true;
        done();
      };
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.onload = () => {
        if (typeof img.decode === 'function') {
          void img.decode().catch(() => undefined).then(drawLogo);
        } else {
          drawLogo();
        }
      };
      img.onerror = done;
      img.src = '/assets/aistudio/Deenlogo_b036336c.svg';
      if (img.complete && img.naturalWidth > 0) {
        drawLogo();
      }
    });
  }

  return tex;
}

/**
 * Generates the clean, bright architectural alabaster Left Wall texture
 * matching `image_e4e30eb7.png` (smooth studio-lit warm alabaster-white #EDE8DF -> #E5DFD5
 * with high-contrast clarity for the DINESH A + DESIGNER | ARTIST signage and Deen logo).
 */
export function createLeftWallSunlightTexture(
  maxAnisotropy = 4,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Smooth, bright warm alabaster studio wall gradient (#EFEBE3 -> #EBE6DC -> #E3DDD2)
  const baseGrad = ctx.createLinearGradient(0, 0, 1024, 1024);
  baseGrad.addColorStop(0, '#EFEBE3');
  baseGrad.addColorStop(0.5, '#EBE6DC');
  baseGrad.addColorStop(1, '#E3DDD2');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Soft studio key-light wash across the upper-center wall
  const studioGlow = ctx.createRadialGradient(512, 320, 40, 512, 320, 620);
  studioGlow.addColorStop(0, 'rgba(255, 253, 249, 0.38)');
  studioGlow.addColorStop(0.65, 'rgba(255, 251, 245, 0.14)');
  studioGlow.addColorStop(1, 'rgba(255, 251, 245, 0)');
  ctx.fillStyle = studioGlow;
  ctx.fillRect(0, 0, 1024, 1024);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates the Back Wall Rich Saturated Peacock-Teal Feature Arch texture matching `image_e4e30eb7.png`:
 * - Rich saturated peacock/cyan-teal (#0B8E99 -> #097A84 -> #07666F) across the main back wall
 * - Curved upper-left architectural arch transition where the top-left spandrel
 *   is clean warm alabaster (#EBE6DC) matching the left wall
 * - Crisp glowing cyan-white LED cove line tracing the curved arch.
 */
export function createBackWallTealArchTexture(
  maxAnisotropy = 4,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // 1. Clean full-span Peacock-Teal studio wall gradient matching the recomposed back wall
  const tealGrad = ctx.createLinearGradient(0, 0, 1024, 1024);
  tealGrad.addColorStop(0, '#1C9AA6');
  tealGrad.addColorStop(0.38, '#118792');
  tealGrad.addColorStop(0.74, '#0B747F');
  tealGrad.addColorStop(1, '#08606A');
  ctx.fillStyle = tealGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle architectural plaster sheen centered softly behind the shelf & tools board
  const upperSheen = ctx.createRadialGradient(480, 320, 40, 480, 340, 560);
  upperSheen.addColorStop(0, 'rgba(185, 248, 252, 0.14)');
  upperSheen.addColorStop(0.6, 'rgba(90, 224, 232, 0.05)');
  upperSheen.addColorStop(1, 'rgba(8, 109, 119, 0)');
  ctx.fillStyle = upperSheen;
  ctx.fillRect(0, 0, 1024, 1024);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}





