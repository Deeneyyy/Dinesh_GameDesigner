export const BEHANCE_PROFILE_URL = 'https://www.behance.net/deendinesh';
export const BEHANCE_HANDLE = '@deendinesh';

export const BEHANCE_CANVAS_W = 768;
export const BEHANCE_CANVAS_H = 1376;
export const BEHANCE_FOOTER_HEIGHT = 216;
export const BEHANCE_FEED_VIEWPORT_H = BEHANCE_CANVAS_H - BEHANCE_FOOTER_HEIGHT;

export type BehanceTileLayoutStyle = 'hero' | 'wide' | 'pair-left' | 'pair-right';

export interface BehanceShowcaseProject {
  id: string;
  behanceId: number;
  title: string;
  category: string;
  year: string;
  appreciations: number;
  views: number;
  imagePath: string;
  /** Exact official Behance gallery URL for this project */
  behanceUrl: string;
  accentHex: string;
}

export interface BehanceFeedTileLayout {
  index: number;
  project: BehanceShowcaseProject;
  style: BehanceTileLayoutStyle;
  /** Virtual pixel coordinates inside the seamless scrolling canvas feed */
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Complete catalog of all 24 published visual & Behance showcase projects
 * using local cover thumbnails stored in /public/assets/behance/
 */
export const BEHANCE_SHOWCASE_PROJECTS: BehanceShowcaseProject[] = [
  {
    id: 'behance-double-stats',
    behanceId: 20260401,
    title: 'Double Stats, Courtside Doubles Analytics',
    category: 'UI / UX Case Study & Design System',
    year: '2026',
    appreciations: 12,
    views: 240,
    imagePath: '/assets/behance/double-stats.png',
    behanceUrl: '/double-stats/showcase/index.html',
    accentHex: '#22C55E',
  },
  {
    id: 'behance-184620287',
    behanceId: 184620287,
    title: 'Digital Game Design, Identity & Motion',
    category: 'Brand Identity & Motion System',
    year: '2026',
    appreciations: 1,
    views: 32,
    imagePath: '/assets/behance/digital-game-design-logo.png',
    behanceUrl: '/digital-game-design/index.html',
    accentHex: '#3680FF',
  },
  {
    id: 'behance-co-stargaze',
    behanceId: 20260402,
    title: 'Co-starGaze, Shared Night Sky',
    category: 'UI / UX Case Study & 3D Web App',
    year: '2026',
    appreciations: 9,
    views: 185,
    imagePath: '/assets/behance/co-stargaze.png',
    behanceUrl: '/co-stargaze/index.html',
    accentHex: '#0A84FF',
  },
  {
    id: 'behance-skygrid',
    behanceId: 20260403,
    title: 'SkyGrid, Atmospheric Display',
    category: 'UI / UX Case Study & Generative System',
    year: '2026',
    appreciations: 11,
    views: 215,
    imagePath: '/assets/behance/skygrid.png',
    behanceUrl: '/skygrid/index.html',
    accentHex: '#3C80C7',
  },
  {
    id: 'behance-195796309',
    behanceId: 195796309,
    title: 'Enhance Google Pay Experience',
    category: 'UI / UX Case Study',
    year: '2024',
    appreciations: 3,
    views: 110,
    imagePath: '/assets/behance/enhance-google-pay-experience.png',
    behanceUrl:
      'https://www.behance.net/gallery/195796309/Enhance-Google-Pay-Experience',
    accentHex: '#14B8A6',
  },
  {
    id: 'behance-182340095',
    behanceId: 182340095,
    title: 'OctoPhase',
    category: 'Game Design',
    year: '2023',
    appreciations: 5,
    views: 79,
    imagePath: '/assets/behance/octophase.png',
    behanceUrl: 'https://www.behance.net/gallery/182340095/OctoPhase',
    accentHex: '#0EA5E9',
  },
  {
    id: 'behance-184691717',
    behanceId: 184691717,
    title: 'Octapuss',
    category: 'Character & Game Art',
    year: '2023',
    appreciations: 2,
    views: 28,
    imagePath: '/assets/behance/octapuss.png',
    behanceUrl: 'https://www.behance.net/gallery/184691717/Octapuss',
    accentHex: '#A855F7',
  },
  {
    id: 'behance-182136195',
    behanceId: 182136195,
    title: 'Edge Runner',
    category: 'Level & Arcade Design',
    year: '2023',
    appreciations: 0,
    views: 22,
    imagePath: '/assets/behance/edge-runner.png',
    behanceUrl: 'https://www.behance.net/gallery/182136195/Edge-Runner',
    accentHex: '#0C636A',
  },
  {
    id: 'behance-182235817',
    behanceId: 182235817,
    title: 'Edge Runner 2.0',
    category: 'Isometric Game Prototype',
    year: '2023',
    appreciations: 6,
    views: 51,
    imagePath: '/assets/behance/edge-runner-20.png',
    behanceUrl: 'https://www.behance.net/gallery/182235817/Edge-Runner-20',
    accentHex: '#F59E0B',
  },
  {
    id: 'behance-184692233',
    behanceId: 184692233,
    title: 'Thawn',
    category: 'Visual Worldbuilding',
    year: '2023',
    appreciations: 1,
    views: 25,
    imagePath: '/assets/behance/thawn.png',
    behanceUrl: 'https://www.behance.net/gallery/184692233/Thawn',
    accentHex: '#38BDF8',
  },
  {
    id: 'behance-181973631',
    behanceId: 181973631,
    title: 'Three Robots: Cats',
    category: 'Character Illustration',
    year: '2023',
    appreciations: 0,
    views: 29,
    imagePath: '/assets/behance/three-robots-cats.png',
    behanceUrl: 'https://www.behance.net/gallery/181973631/Three-Robots-Cats',
    accentHex: '#6366F1',
  },
  {
    id: 'behance-184702923',
    behanceId: 184702923,
    title: 'Grimreapers Clan Logo Design',
    category: 'Esports Identity',
    year: '2023',
    appreciations: 0,
    views: 19,
    imagePath: '/assets/behance/grimreapers-clan-logo-design.png',
    behanceUrl:
      'https://www.behance.net/gallery/184702923/Grimreapers-Clan-Logo-Design',
    accentHex: '#2563EB',
  },
  {
    id: 'behance-182066631',
    behanceId: 182066631,
    title: 'Agent D',
    category: 'Character & Concept Art',
    year: '2023',
    appreciations: 0,
    views: 14,
    imagePath: '/assets/behance/agent-d.png',
    behanceUrl: 'https://www.behance.net/gallery/182066631/Agent-D',
    accentHex: '#06B6D4',
  },
  {
    id: 'behance-181990395',
    behanceId: 181990395,
    title: 'Mukti',
    category: 'Visual Storytelling',
    year: '2023',
    appreciations: 0,
    views: 11,
    imagePath: '/assets/behance/mukti.png',
    behanceUrl: 'https://www.behance.net/gallery/181990395/Mukti',
    accentHex: '#8B5CF6',
  },
  {
    id: 'behance-142511925',
    behanceId: 142511925,
    title: 'Arc Reactor',
    category: '3D Modeling & Render',
    year: '2022',
    appreciations: 1,
    views: 37,
    imagePath: '/assets/behance/arc-reactor.png',
    behanceUrl: 'https://www.behance.net/gallery/142511925/Arc-Reactor',
    accentHex: '#0EA5E9',
  },
  {
    id: 'behance-182414941',
    behanceId: 182414941,
    title: 'Skip & Conquer',
    category: 'Board & Tile Game Design',
    year: '2023',
    appreciations: 3,
    views: 52,
    imagePath: '/assets/behance/skip-conquer.png',
    behanceUrl: 'https://www.behance.net/gallery/182414941/Skip-Conquer',
    accentHex: '#EAB308',
  },
  {
    id: 'behance-184609833',
    behanceId: 184609833,
    title: 'Zombie Crossing',
    category: 'Game Prototype',
    year: '2023',
    appreciations: 0,
    views: 7,
    imagePath: '/assets/behance/zombie-crossing.png',
    behanceUrl: 'https://www.behance.net/gallery/184609833/Zombie-Crossing',
    accentHex: '#22C55E',
  },
  {
    id: 'behance-182153045',
    behanceId: 182153045,
    title: 'Thadaaladi Crew',
    category: 'Graphic & Brand Art',
    year: '2023',
    appreciations: 2,
    views: 10,
    imagePath: '/assets/behance/thadaaladi-crew.png',
    behanceUrl: 'https://www.behance.net/gallery/182153045/Thadaaladi-Crew',
    accentHex: '#14B8A6',
  },
  {
    id: 'behance-182151813',
    behanceId: 182151813,
    title: 'Gloomsmile',
    category: 'Illustration & Visual Art',
    year: '2023',
    appreciations: 0,
    views: 9,
    imagePath: '/assets/behance/gloomsmile.png',
    behanceUrl: 'https://www.behance.net/gallery/182151813/Gloomsmile',
    accentHex: '#3B82F6',
  },
  {
    id: 'behance-142506045',
    behanceId: 142506045,
    title: 'Swing',
    category: 'Visual & Motion Study',
    year: '2022',
    appreciations: 2,
    views: 46,
    imagePath: '/assets/behance/swing.png',
    behanceUrl: 'https://www.behance.net/gallery/142506045/Swing',
    accentHex: '#C084FC',
  },
  {
    id: 'behance-182146103',
    behanceId: 182146103,
    title: 'Astra Veil',
    category: 'Visual Worldbuilding',
    year: '2023',
    appreciations: 0,
    views: 8,
    imagePath: '/assets/behance/astra-veil.png',
    behanceUrl: 'https://www.behance.net/gallery/182146103/Astra-Veil',
    accentHex: '#14B8A6',
  },
  {
    id: 'behance-181965715',
    behanceId: 181965715,
    title: 'Sightrail',
    category: 'Framing & Visual Narrative',
    year: '2023',
    appreciations: 0,
    views: 20,
    imagePath: '/assets/behance/sightrail.png',
    behanceUrl: 'https://www.behance.net/gallery/181965715/Sightrail',
    accentHex: '#6366F1',
  },
  {
    id: 'behance-61656859',
    behanceId: 61656859,
    title: 'Web Layouts',
    category: 'Web & UI Design',
    year: '2018',
    appreciations: 11,
    views: 123,
    imagePath: '/assets/behance/web-layouts.png',
    behanceUrl: 'https://www.behance.net/gallery/61656859/Web-Layouts',
    accentHex: '#0EA5E9',
  },
  {
    id: 'behance-143837577',
    behanceId: 143837577,
    title: 'PORTFOLIO',
    category: 'Design Archive',
    year: '2022',
    appreciations: 0,
    views: 41,
    imagePath: '/assets/behance/portfolio.png',
    behanceUrl: 'https://www.behance.net/gallery/143837577/PORTFOLIO',
    accentHex: '#0C636A',
  },
];

/**
 * Builds the seamless editorial bento reel layout (repeating hero -> wide -> 2-column pair)
 * across all 21 Behance projects so the 3D wall display scrolls continuously with zero gaps.
 */
function buildBehanceFeedLayout(projects: BehanceShowcaseProject[]): {
  tiles: BehanceFeedTileLayout[];
  totalLoopHeight: number;
} {
  const padX = 28;
  const gap = 22;
  const fullW = BEHANCE_CANVAS_W - padX * 2;
  const halfW = Math.floor((fullW - gap) / 2);

  const heroH = 420;
  const wideH = 340;
  const pairH = 296;

  const tiles: BehanceFeedTileLayout[] = [];
  let cursorY = gap;
  let i = 0;

  while (i < projects.length) {
    const posInGroup = i % 4;
    const remaining = projects.length - i;

    if (posInGroup === 0) {
      tiles.push({
        index: i,
        project: projects[i],
        style: 'hero',
        x: padX,
        y: cursorY,
        w: fullW,
        h: heroH,
      });
      cursorY += heroH + gap;
      i += 1;
    } else if (posInGroup === 1 || remaining === 1) {
      tiles.push({
        index: i,
        project: projects[i],
        style: 'wide',
        x: padX,
        y: cursorY,
        w: fullW,
        h: wideH,
      });
      cursorY += wideH + gap;
      i += 1;
    } else {
      // Paired 2-column row
      tiles.push({
        index: i,
        project: projects[i],
        style: 'pair-left',
        x: padX,
        y: cursorY,
        w: halfW,
        h: pairH,
      });
      tiles.push({
        index: i + 1,
        project: projects[i + 1],
        style: 'pair-right',
        x: padX + halfW + gap,
        y: cursorY,
        w: halfW,
        h: pairH,
      });
      cursorY += pairH + gap;
      i += 2;
    }
  }

  return {
    tiles,
    totalLoopHeight: cursorY,
  };
}

export const BEHANCE_FEED_LAYOUT = buildBehanceFeedLayout(
  BEHANCE_SHOWCASE_PROJECTS,
);

export type BehanceScreenHit =
  | { type: 'project'; project: BehanceShowcaseProject; index: number }
  | { type: 'footer'; url: string }
  | null;

/**
 * Resolves a Three.js PlaneGeometry UV coordinate (u: 0..1 L->R, v: 0..1 B->T)
 * against the live animated scroll offset of the 3D Behance Showcase screen,
 * returning the exact Behance project card currently under the cursor or the footer.
 */
export function resolveBehanceScreenUV(
  u: number,
  v: number,
  scrollOffsetPx = 0,
): BehanceScreenHit {
  if (u < 0 || u > 1 || v < 0 || v > 1) return null;

  const canvasX = u * BEHANCE_CANVAS_W;
  const canvasY = (1 - v) * BEHANCE_CANVAS_H;

  if (canvasY >= BEHANCE_FEED_VIEWPORT_H) {
    return { type: 'footer', url: BEHANCE_PROFILE_URL };
  }

  const loopH = BEHANCE_FEED_LAYOUT.totalLoopHeight;
  if (loopH <= 0) return null;

  const normalizedScroll = ((scrollOffsetPx % loopH) + loopH) % loopH;
  const virtualY = (canvasY + normalizedScroll) % loopH;

  for (const tile of BEHANCE_FEED_LAYOUT.tiles) {
    if (
      canvasX >= tile.x &&
      canvasX <= tile.x + tile.w &&
      virtualY >= tile.y &&
      virtualY <= tile.y + tile.h
    ) {
      return {
        type: 'project',
        project: tile.project,
        index: tile.index,
      };
    }
  }

  return null;
}

export const BEHANCE_TO_NATIVE_PROJECT_SLUG: Record<string, string> = {
  'behance-double-stats': 'double-stats',
  'behance-184620287': 'digital-game-design',
  'behance-co-stargaze': 'co-stargaze',
  'behance-skygrid': 'skygrid',
  'behance-182340095': 'octophase',
  'behance-184691717': 'octapuss',
  'behance-182136195': 'edge-runner',
  'behance-182235817': 'edge-runner-20',
  'behance-184692233': 'thawn',
  'behance-181973631': 'three-robots-cats',
  'behance-181990395': 'mukti',
  'behance-182414941': 'skip-conquer',
  'behance-184609833': 'zombie-crossing',
  'behance-182153045': 'thadaaladi-crew',
  'behance-182151813': 'gloomsmile',
  'behance-182146103': 'astra-veil',
  'behance-181965715': 'sightrail',
};

export function resolveNativeSlugForBehanceProject(
  project: BehanceShowcaseProject | null | undefined,
): string | null {
  if (!project) return null;
  return BEHANCE_TO_NATIVE_PROJECT_SLUG[project.id] ?? null;
}
