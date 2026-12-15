/**
 * Configuration-driven inventory & verification manifest for the 3D Studio
 * Software & Creative Tools Display.
 *
 * - Confirmed tools (plus Procreate, approved for inclusion) are set to `included: true`.
 * - Affinity is pre-configured with its verified SVG and `included: false` so it can be
 *   toggled on/off with a single boolean change without modifying any 3D scene code.
 * - Spline is recorded with `verificationStatus: 'unavailable'` and `included: false`
 *   because spline.design distributes its official 3D-shaded mark exclusively as a raster
 *   PNG/WebP rather than a pure vector SVG (never substituted with an invented/generic icon).
 * - Sketchfab is intentionally excluded as a model hosting platform rather than creative software.
 */

export type SoftwareCategoryId =
  | 'design-visual-art'
  | '3d-visual-dev'
  | 'game-dev'
  | 'ai-visual-dev'
  | 'motion-video'
  | 'interactive-web';

export type BadgeShapeVariant = 'rounded-square' | 'circle' | 'chamfered-hex';

export type LogoVerificationStatus =
  | 'verified'
  | 'awaiting_verification'
  | 'unavailable';

export type CategoryMaterialSpec = {
  id: SoftwareCategoryId;
  label: string;
  shortHeader: string;
  column: 0 | 1;
  row: 0 | 1 | 2;
  /** Plaque body base hex */
  bodyColor: number;
  bodyRoughness: number;
  bodyMetalness: number;
  bodyClearcoat?: number;
  /** Outer bevel / rim trim hex */
  rimColor: number;
  rimRoughness: number;
  rimMetalness: number;
  /** Subtle inset face backdrop behind the SVG mark */
  faceBackdropHex: string;
  /** Whether dark-surface official monochrome logos (e.g. Unity / Unreal) invert to light */
  isDarkFace: boolean;
  finishLabel: string;
};

export type SoftwareToolItem = {
  id: string;
  name: string;
  shortLabel: string;
  categoryId: SoftwareCategoryId;
  categoryLabel: string;
  /** Local hosted SVG path under public/assets/software-logos/, or null if official SVG unavailable */
  svgPath: string | null;
  logoSource: string;
  verificationStatus: LogoVerificationStatus;
  verificationNote?: string;
  /** Controls whether the plaque is mounted on the 3D board */
  included: boolean;
  displayOrder: number;
  badgeShape: BadgeShapeVariant;
  /** True only for official monochrome SVG marks (Unity, Unreal Engine) rendered light on dark graphite */
  useLightMonochromeVariant?: boolean;
  /** Optional per-tool backdrop override when an official brand mark (e.g. ComfyUI yellow) requires a dark face */
  faceBackdropHexOverride?: string;
  isDarkFaceOverride?: boolean;
  /** Grounded description of how the tool supports the creative workflow */
  workflowSummary: string;
  officialUrl: string;
};

export const SOFTWARE_BADGE_PROP_PREFIX = 'software-badge-';

export function getSoftwarePropId(toolId: string): string {
  return `${SOFTWARE_BADGE_PROP_PREFIX}${toolId}`;
}

export function isSoftwareBadgePropId(propId: string | null | undefined): boolean {
  return Boolean(propId && propId.startsWith(SOFTWARE_BADGE_PROP_PREFIX));
}

export function getSoftwareToolIdFromPropId(propId: string): string | null {
  if (!propId.startsWith(SOFTWARE_BADGE_PROP_PREFIX)) return null;
  return propId.slice(SOFTWARE_BADGE_PROP_PREFIX.length);
}

/**
 * 6 creative disciplines arranged in a balanced 2-column x 3-row architectural board
 * with category-coded ceramic, brushed metal, and warm enamel physical finishes.
 */
export const SOFTWARE_CATEGORIES: readonly CategoryMaterialSpec[] = [
  {
    id: 'design-visual-art',
    label: 'Design & Visual Art',
    shortHeader: 'DESIGN & VISUAL ART',
    column: 0,
    row: 0,
    bodyColor: 0xf4f1eb, // Crisp porcelain ivory enamel
    bodyRoughness: 0.24,
    bodyMetalness: 0.04,
    bodyClearcoat: 0.55,
    rimColor: 0xcfa463, // Satin brushed brass bevel
    rimRoughness: 0.26,
    rimMetalness: 0.88,
    faceBackdropHex: '#F0EDE6',
    isDarkFace: false,
    finishLabel: 'Porcelain Enamel · Satin Brass',
  },
  {
    id: '3d-visual-dev',
    label: '3D & Visual Development',
    shortHeader: '3D & VISUAL DEV',
    column: 0,
    row: 1,
    bodyColor: 0xdbe0e6, // Brushed anodized aluminium
    bodyRoughness: 0.28,
    bodyMetalness: 0.80,
    rimColor: 0x3d444c, // Machined gunmetal rim
    rimRoughness: 0.36,
    rimMetalness: 0.68,
    faceBackdropHex: '#E6E9EE',
    isDarkFace: false,
    finishLabel: 'Brushed Aluminium · Gunmetal Trim',
  },
  {
    id: 'game-dev',
    label: 'Game Development',
    shortHeader: 'GAME DEVELOPMENT',
    column: 0,
    row: 2,
    bodyColor: 0x1b1f25, // Deep anodized obsidian graphite
    bodyRoughness: 0.30,
    bodyMetalness: 0.74,
    bodyClearcoat: 0.26,
    rimColor: 0xd4aa68, // Satin champagne brass bevel
    rimRoughness: 0.24,
    rimMetalness: 0.90,
    faceBackdropHex: '#181C22',
    isDarkFace: true,
    finishLabel: 'Obsidian Graphite · Satin Brass',
  },
  {
    id: 'ai-visual-dev',
    label: 'AI Visual Development',
    shortHeader: 'AI VISUAL DEV',
    column: 1,
    row: 0,
    bodyColor: 0xeeebe5, // Clean matte ceramic
    bodyRoughness: 0.48,
    bodyMetalness: 0.04,
    rimColor: 0xa4abb3, // Satin brushed pewter trim
    rimRoughness: 0.28,
    rimMetalness: 0.84,
    faceBackdropHex: '#EAE7E0',
    isDarkFace: false,
    finishLabel: 'Matte Ceramic · Brushed Pewter',
  },
  {
    id: 'motion-video',
    label: 'Motion & Video',
    shortHeader: 'MOTION & VIDEO',
    column: 1,
    row: 1,
    bodyColor: 0x1d252c, // Architectural deep slate ceramic
    bodyRoughness: 0.42,
    bodyMetalness: 0.14,
    bodyClearcoat: 0.28,
    rimColor: 0xc5975a, // Burnished warm bronze bevel
    rimRoughness: 0.26,
    rimMetalness: 0.86,
    faceBackdropHex: '#171E25',
    isDarkFace: true,
    finishLabel: 'Slate Ceramic · Warm Bronze',
  },
  {
    id: 'interactive-web',
    label: 'Interactive & Web',
    shortHeader: 'INTERACTIVE & WEB',
    column: 1,
    row: 2,
    bodyColor: 0xf2f0eb, // Pure gallery alabaster enamel
    bodyRoughness: 0.24,
    bodyMetalness: 0.06,
    bodyClearcoat: 0.50,
    rimColor: 0xc2c8cf, // Satin silver-aluminium edge
    rimRoughness: 0.24,
    rimMetalness: 0.88,
    faceBackdropHex: '#EFECE6',
    isDarkFace: false,
    finishLabel: 'Alabaster Enamel · Satin Silver',
  },
];

export const SOFTWARE_CATEGORY_MAP: Record<
  SoftwareCategoryId,
  CategoryMaterialSpec
> = SOFTWARE_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SoftwareCategoryId, CategoryMaterialSpec>,
);

/**
 * Authoritative software inventory & SVG verification manifest.
 * Reorder, enable, or disable entries here without touching the 3D scene code.
 */
export const SOFTWARE_INVENTORY: readonly SoftwareToolItem[] = [
  // ROW 1 (LEFT) — DESIGN & VISUAL ART
  {
    id: 'adobe-photoshop',
    name: 'Adobe Photoshop',
    shortLabel: 'Photoshop',
    categoryId: 'design-visual-art',
    categoryLabel: 'Graphic Design & Visual Communication',
    svgPath: '/assets/software-logos/adobe-photoshop.svg',
    logoSource: 'Wikimedia Commons (Official Adobe CC Vector SVG)',
    verificationStatus: 'verified',
    included: true,
    displayOrder: 1,
    badgeShape: 'rounded-square',
    workflowSummary:
      'Used for concept paintover, texture creation, key art retouching, visual development plates, and UI asset refinement.',
    officialUrl: 'https://www.adobe.com/products/photoshop.html',
  },
  {
    id: 'adobe-illustrator',
    name: 'Adobe Illustrator',
    shortLabel: 'Illustrator',
    categoryId: 'design-visual-art',
    categoryLabel: 'Graphic Design & Visual Communication',
    svgPath: '/assets/software-logos/adobe-illustrator.svg',
    logoSource: 'Wikimedia Commons (Official Adobe CC Vector SVG)',
    verificationStatus: 'verified',
    included: true,
    displayOrder: 2,
    badgeShape: 'rounded-square',
    workflowSummary:
      'Used for vector iconography, game HUD emblems, graphic typography, clean brand marks, and scalable illustration.',
    officialUrl: 'https://www.adobe.com/products/illustrator.html',
  },
  {
    id: 'figma',
    name: 'Figma',
    shortLabel: 'Figma',
    categoryId: 'design-visual-art',
    categoryLabel: 'UI/UX & Interface Design',
    svgPath: '/assets/software-logos/figma.svg',
    logoSource: 'Devicon (Official Figma Brand SVG)',
    verificationStatus: 'verified',
    included: true,
    displayOrder: 3,
    badgeShape: 'circle',
    workflowSummary:
      'Used for game UI wireframes, interactive interface prototypes, design systems, menu flows, and portfolio layout exploration.',
    officialUrl: 'https://www.figma.com/',
  },
  {
    id: 'procreate',
    name: 'Procreate',
    shortLabel: 'Procreate',
    categoryId: 'design-visual-art',
    categoryLabel: 'Visual Development & Concept Art',
    svgPath: '/assets/software-logos/procreate.svg',
    logoSource: 'Procreate Official Press Page (procreate.com/press Vector Wordmark SVG)',
    verificationStatus: 'verified',
    included: true,
    displayOrder: 4,
    badgeShape: 'rounded-square',
    workflowSummary:
      'Used on iPad for environment sketches, character thumbnails, value studies, and expressive digital painting.',
    officialUrl: 'https://procreate.com/',
  },
  {
    id: 'affinity',
    name: 'Affinity',
    shortLabel: 'Affinity',
    categoryId: 'design-visual-art',
    categoryLabel: 'Graphic Design & Illustration',
    svgPath: '/assets/software-logos/affinity.svg',
    logoSource: 'Simple Icons (Official Affinity Vector Mark)',
    verificationStatus: 'verified',
    verificationNote:
      'Kept disabled in config until explicitly enabled by the portfolio owner.',
    included: false,
    displayOrder: 5,
    badgeShape: 'rounded-square',
    workflowSummary:
      'Vector illustration and raster layout suite available for graphic design and print-ready editorial workflows.',
    officialUrl: 'https://affinity.serif.com/',
  },

  // ROW 2 (LEFT) — 3D & VISUAL DEVELOPMENT
  {
    id: 'blender',
    name: 'Blender',
    shortLabel: 'Blender',
    categoryId: '3d-visual-dev',
    categoryLabel: '3D Modelling / Animation / CGI',
    svgPath: '/assets/software-logos/blender.svg',
    logoSource: 'Devicon (Official Blender Foundation Vector SVG)',
    verificationStatus: 'verified',
    included: true,
    displayOrder: 1,
    badgeShape: 'circle',
    workflowSummary:
      'Used for 3D modelling, environment blockouts, lighting studies, look development, rendering, and asset preparation.',
    officialUrl: 'https://www.blender.org/',
  },
  {
    id: 'maya',
    name: 'Autodesk Maya',
    shortLabel: 'Maya',
    categoryId: '3d-visual-dev',
    categoryLabel: '3D Modelling / Animation / CGI',
    svgPath: '/assets/software-logos/maya.svg',
    logoSource: 'Devicon (Official Autodesk Maya Vector SVG)',
    verificationStatus: 'verified',
    included: true,
    displayOrder: 2,
    badgeShape: 'chamfered-hex',
    workflowSummary:
      'Used for 3D asset production, animation pipelines, rigging workflows, and structured scene assembly.',
    officialUrl: 'https://www.autodesk.com/products/maya/overview',
  },
  {
    id: '3ds-max',
    name: 'Autodesk 3ds Max',
    shortLabel: '3ds Max',
    categoryId: '3d-visual-dev',
    categoryLabel: '3D Modelling / Animation / CGI',
    svgPath: '/assets/software-logos/3ds-max.svg',
    logoSource: 'Devicon (Official Autodesk 3ds Max Vector SVG)',
    verificationStatus: 'verified',
    included: true,
    displayOrder: 3,
    badgeShape: 'chamfered-hex',
    workflowSummary:
      'Used for hard-surface modelling, architectural and environmental props, and polygon-level game asset construction.',
    officialUrl: 'https://www.autodesk.com/products/3ds-max/overview',
  },

  // ROW 3 (LEFT) — GAME DEVELOPMENT
  {
    id: 'unity',
    name: 'Unity',
    shortLabel: 'Unity',
    categoryId: 'game-dev',
    categoryLabel: 'Game Design & Game Development',
    svgPath: '/assets/software-logos/unity.svg',
    logoSource: 'Simple Icons (Official Unity Monochrome Brand SVG)',
    verificationStatus: 'verified',
    included: true,
    displayOrder: 1,
    badgeShape: 'chamfered-hex',
    useLightMonochromeVariant: true,
    workflowSummary:
      'Used for playable game prototypes, gameplay systems, level iteration, UI integration, and interactive real-time builds.',
    officialUrl: 'https://unity.com/',
  },
  {
    id: 'unreal-engine',
    name: 'Unreal Engine',
    shortLabel: 'Unreal',
    categoryId: 'game-dev',
    categoryLabel: 'Game Design & Game Development',
    svgPath: '/assets/software-logos/unreal-engine.svg',
    logoSource: 'Simple Icons (Official Unreal Engine Monochrome Brand SVG)',
    verificationStatus: 'verified',
    included: true,
    displayOrder: 2,
    badgeShape: 'circle',
    useLightMonochromeVariant: true,
    workflowSummary:
      'Used for real-time 3D environments, level design blockouts, lighting mood exploration, and playable spatial experiences.',
    officialUrl: 'https://www.unrealengine.com/',
  },

  // ROW 1 (RIGHT) — AI VISUAL DEVELOPMENT
  {
    id: 'comfyui',
    name: 'ComfyUI',
    shortLabel: 'ComfyUI',
    categoryId: 'ai-visual-dev',
    categoryLabel: 'AI-Assisted Visual Development',
    svgPath: '/assets/software-logos/comfyui.svg',
    logoSource: 'LobeHub Icons (Official ComfyUI Vector Mark)',
    verificationStatus: 'verified',
    included: true,
    displayOrder: 1,
    badgeShape: 'rounded-square',
    faceBackdropHexOverride: '#161A22',
    isDarkFaceOverride: true,
    workflowSummary:
      'Used to build node-based visual exploration pipelines, rapid concept variations, and controlled style look-dev.',
    officialUrl: 'https://www.comfy.org/',
  },
  {
    id: 'higgsfield',
    name: 'Higgsfield',
    shortLabel: 'Higgsfield',
    categoryId: 'ai-visual-dev',
    categoryLabel: 'AI-Assisted Visual Development',
    svgPath: '/assets/software-logos/higgsfield.svg',
    logoSource: 'Dashboard Icons (Official Higgsfield Brand Vector SVG)',
    verificationStatus: 'verified',
    included: true,
    displayOrder: 2,
    badgeShape: 'rounded-square',
    workflowSummary:
      'Used for AI-assisted motion concepting, camera movement studies, and cinematic visual pre-visualization.',
    officialUrl: 'https://higgsfield.ai/',
  },
  {
    id: 'magnific',
    name: 'Magnific',
    shortLabel: 'Magnific',
    categoryId: 'ai-visual-dev',
    categoryLabel: 'AI-Assisted Visual Development',
    svgPath: '/assets/software-logos/magnific.svg',
    logoSource: 'Official Magnific Media CDN (media.magnific.com favicon.svg)',
    verificationStatus: 'verified',
    included: true,
    displayOrder: 3,
    badgeShape: 'rounded-square',
    workflowSummary:
      'Used for detail enhancement, high-resolution texture refinement, and upscaling visual development renders.',
    officialUrl: 'https://magnific.ai/',
  },

  // ROW 2 (RIGHT) — MOTION & VIDEO
  {
    id: 'davinci-resolve',
    name: 'DaVinci Resolve',
    shortLabel: 'DaVinci',
    categoryId: 'motion-video',
    categoryLabel: 'Video Editing, Motion Graphics & Compositing',
    svgPath: '/assets/software-logos/davinci-resolve.svg',
    logoSource: 'Wikimedia Commons (Official DaVinci Resolve Vector SVG)',
    verificationStatus: 'verified',
    included: true,
    displayOrder: 1,
    badgeShape: 'circle',
    workflowSummary:
      'Used for video assembly, colour grading, showreel pacing, and finishing visual presentation edits.',
    officialUrl: 'https://www.blackmagicdesign.com/products/davinciresolve',
  },
  {
    id: 'premiere-pro',
    name: 'Adobe Premiere Pro',
    shortLabel: 'Premiere',
    categoryId: 'motion-video',
    categoryLabel: 'Video Editing, Motion Graphics & Compositing',
    svgPath: '/assets/software-logos/premiere-pro.svg',
    logoSource: 'Wikimedia Commons (Official Adobe CC Vector SVG)',
    verificationStatus: 'verified',
    included: true,
    displayOrder: 2,
    badgeShape: 'rounded-square',
    workflowSummary:
      'Used for gameplay trailer editing, timeline assembly, audio sync, and project showcase reels.',
    officialUrl: 'https://www.adobe.com/products/premiere.html',
  },
  {
    id: 'after-effects',
    name: 'Adobe After Effects',
    shortLabel: 'After Effects',
    categoryId: 'motion-video',
    categoryLabel: 'Video Editing, Motion Graphics & Compositing',
    svgPath: '/assets/software-logos/after-effects.svg',
    logoSource: 'Wikimedia Commons (Official Adobe CC Vector SVG)',
    verificationStatus: 'verified',
    included: true,
    displayOrder: 3,
    badgeShape: 'rounded-square',
    workflowSummary:
      'Used for UI motion prototypes, title sequences, visual compositing, and animated presentation breakdowns.',
    officialUrl: 'https://www.adobe.com/products/aftereffects.html',
  },

  // ROW 3 (RIGHT) — INTERACTIVE & WEB
  {
    id: 'framer',
    name: 'Framer',
    shortLabel: 'Framer',
    categoryId: 'interactive-web',
    categoryLabel: 'Interactive Design & Web Experiences',
    svgPath: '/assets/software-logos/framer.svg',
    logoSource: 'Simple Icons (Official Framer Monochrome Brand SVG)',
    verificationStatus: 'verified',
    included: true,
    displayOrder: 1,
    badgeShape: 'rounded-square',
    workflowSummary:
      'Used for designing and publishing responsive interactive web pages, motion-driven layouts, and portfolio prototypes.',
    officialUrl: 'https://www.framer.com/',
  },
  {
    id: 'spline',
    name: 'Spline',
    shortLabel: 'Spline',
    categoryId: 'interactive-web',
    categoryLabel: 'Interactive Design & Web Experiences',
    svgPath: null,
    logoSource: 'Unavailable as official pure vector SVG (spline.design serves raster WebP/PNG only)',
    verificationStatus: 'unavailable',
    verificationNote:
      'Official spline.design brand mark is distributed as a 3D raster PNG/WebP rather than a pure vector SVG; withheld from board display rather than substituting a fabricated or generic icon.',
    included: false,
    displayOrder: 2,
    badgeShape: 'circle',
    workflowSummary:
      'Used for interactive 3D web scenes, real-time material exploration, and web-embedded spatial components.',
    officialUrl: 'https://spline.design/',
  },
];

export function getActiveSoftwareTools(): SoftwareToolItem[] {
  return SOFTWARE_INVENTORY.filter(
    (item) =>
      item.included &&
      item.verificationStatus === 'verified' &&
      Boolean(item.svgPath),
  );
}

export function getSoftwareToolsByCategory(
  categoryId: SoftwareCategoryId,
): SoftwareToolItem[] {
  return getActiveSoftwareTools()
    .filter((item) => item.categoryId === categoryId)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export function getSoftwareToolById(toolId: string): SoftwareToolItem | null {
  return SOFTWARE_INVENTORY.find((item) => item.id === toolId) ?? null;
}

export function getSoftwareToolByPropId(
  propId: string | null | undefined,
): SoftwareToolItem | null {
  if (!propId) return null;
  const toolId = getSoftwareToolIdFromPropId(propId);
  if (!toolId) return null;
  return getSoftwareToolById(toolId);
}
