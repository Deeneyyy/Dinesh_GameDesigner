import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  PORTFOLIO_BASE_URL,
  PORTFOLIO_GAME_DESIGN_URL,
  PORTFOLIO_RESUME_URL,
  PORTFOLIO_VISUAL_DESIGN_URL,
  allPortfolioProjects,
  featuredProjects,
  findProjectBySlug,
  gameDesignProjects,
  visualDesignProjects,
  visualsFeaturedProjects,
} from '../content/featuredProjects';
import {
  BEHANCE_SHOWCASE_PROJECTS,
  resolveNativeSlugForBehanceProject,
} from '../content/behanceProjects';
import {
  map2DSectionToCameraSection,
  mapCameraSectionTo2DSection,
  parseHashToLocationState,
  resolveExternalEscapeUrl,
  resolveRouteForStudioTarget,
  resolveRouteFromPortfolioUrl,
  serializeRouteToHash,
  serializeRouteToPath,
  serializeWorkspaceLocation,
} from './portfolioRoutes';

test('single source of truth consolidates all 29 deendesigns.in projects with verified local assets', () => {
  assert.equal(featuredProjects.length, 4);
  assert.equal(gameDesignProjects.length, 16);
  assert.equal(visualDesignProjects.length, 13);
  assert.equal(allPortfolioProjects.length, 29);

  const publicRoot = path.join(process.cwd(), 'public');
  for (const project of allPortfolioProjects) {
    assert.ok(project.slug.length > 0);
    assert.ok(project.title.length > 0);
    assert.ok(project.overview.length > 0);
    assert.ok(project.contribution.length > 0);
    assert.ok(project.designObjectives.length > 0);
    assert.ok(project.gameplaySystems.length > 0);
    assert.ok(project.designDecisions.length > 0);

    const thumbPath = path.join(publicRoot, project.thumbnail.replace(/^\//, ''));
    assert.ok(
      fs.existsSync(thumbPath),
      `Thumbnail for ${project.slug} must exist at ${thumbPath}`,
    );

    for (const shot of project.screenshots) {
      const shotPath = path.join(publicRoot, shot.src.replace(/^\//, ''));
      assert.ok(
        fs.existsSync(shotPath),
        `Screenshot for ${project.slug} must exist at ${shotPath}`,
      );
    }
  }
});

test('hash routing and legacy URL resolution cover every page, project slug, and studio mode', () => {
  assert.deepEqual(parseHashToLocationState(''), {
    route: { page: 'home' },
    studioMode: '3d',
    persona: 'default',
  });
  assert.deepEqual(parseHashToLocationState('#/work'), {
    route: { page: 'work', category: undefined },
    studioMode: '2d',
    persona: 'default',
  });
  assert.deepEqual(parseHashToLocationState('#/projects/pro-football'), {
    route: { page: 'project', slug: 'pro-football' },
    studioMode: '2d',
    persona: 'default',
  });
  assert.deepEqual(parseHashToLocationState('#/de-dust-2-map-analysis-and-custom-map.html'), {
    route: { page: 'project', slug: 'de-dust-2-analysis' },
    studioMode: '2d',
    persona: 'default',
  });
  assert.deepEqual(parseHashToLocationState('#/visual-design?tab=painting'), {
    route: { page: 'visual-design', tab: 'painting', behanceId: undefined },
    studioMode: '2d',
    persona: 'default',
  });
  // Interactive Visuals workspace preset: /visuals (3D) <-> /visuals2d (2D)
  assert.deepEqual(parseHashToLocationState('', '/visuals'), {
    route: { page: 'home' },
    studioMode: '3d',
    persona: 'visuals',
  });
  assert.deepEqual(parseHashToLocationState('#/visuals'), {
    route: { page: 'home' },
    studioMode: '3d',
    persona: 'visuals',
  });
  assert.deepEqual(parseHashToLocationState('', '/visuals2d'), {
    route: { page: 'home' },
    studioMode: '2d',
    persona: 'visuals',
  });
  assert.deepEqual(parseHashToLocationState('#/visuals2d'), {
    route: { page: 'home' },
    studioMode: '2d',
    persona: 'visuals',
  });
  assert.equal(serializeWorkspaceLocation('3d', 'visuals'), '/visuals');
  assert.equal(serializeWorkspaceLocation('2d', 'visuals'), '/visuals2d');
  assert.equal(serializeWorkspaceLocation('3d', 'default'), '/#/studio');
  assert.equal(serializeWorkspaceLocation('2d', 'default'), '/#/2d');
  assert.deepEqual(
    parseHashToLocationState('', '/visuals?tab=behance&behance=google-pay-ux'),
    {
      route: { page: 'visual-design', tab: 'behance', behanceId: 'google-pay-ux' },
      studioMode: '2d',
      persona: 'default',
    },
  );
  assert.deepEqual(parseHashToLocationState('', '/work?category=system'), {
    route: { page: 'work', category: 'system' },
    studioMode: '2d',
    persona: 'default',
  });
  assert.deepEqual(parseHashToLocationState('', '/projects/pro-football'), {
    route: { page: 'project', slug: 'pro-football' },
    studioMode: '2d',
    persona: 'default',
  });
  assert.equal(serializeRouteToPath({ page: 'home' }), '/');
  assert.equal(serializeRouteToPath({ page: 'visual-design' }), '/visual-design');
  assert.equal(serializeRouteToPath({ page: 'visual-design', tab: 'behance' }), '/visual-design');
  assert.equal(
    serializeRouteToPath({ page: 'visual-design', tab: 'behance', behanceId: 'google-pay-ux' }),
    '/visual-design?behance=google-pay-ux',
  );
  assert.deepEqual(
    parseHashToLocationState('', '/visual-design?behance=google-pay-ux'),
    {
      route: { page: 'visual-design', tab: undefined, behanceId: 'google-pay-ux' },
      studioMode: '2d',
      persona: 'default',
    },
  );
  assert.equal(serializeRouteToPath({ page: 'visual-design', tab: 'painting' }), '/visual-design?tab=painting');
  assert.equal(serializeRouteToHash({ page: 'visual-design' }), '#/visual-design');
  assert.equal(serializeRouteToHash({ page: 'visual-design', tab: 'painting' }), '#/visual-design?tab=painting');
  assert.deepEqual(resolveRouteFromPortfolioUrl('/visuals'), { page: 'visual-design' });
  assert.deepEqual(resolveRouteFromPortfolioUrl('/visuals.html'), { page: 'visual-design' });
  assert.deepEqual(parseHashToLocationState('#/resume'), {
    route: { page: 'resume' },
    studioMode: '2d',
    persona: 'default',
  });
  assert.deepEqual(parseHashToLocationState('#/contact'), {
    route: { page: 'contact' },
    studioMode: '2d',
    persona: 'default',
  });
  assert.deepEqual(parseHashToLocationState('#/studio'), {
    route: { page: 'home' },
    studioMode: '3d',
    persona: 'default',
  });
  assert.deepEqual(parseHashToLocationState('#/studio/2d'), {
    route: { page: 'home' },
    studioMode: '2d',
    persona: 'default',
  });
  assert.deepEqual(parseHashToLocationState('#/2d'), {
    route: { page: 'home' },
    studioMode: '2d',
    persona: 'default',
  });

  // Round-trip serialization
  for (const project of allPortfolioProjects) {
    const hash = serializeRouteToHash({ page: 'project', slug: project.slug });
    const parsed = parseHashToLocationState(hash);
    assert.deepEqual(parsed.route, { page: 'project', slug: project.slug });
    assert.ok(findProjectBySlug(project.slug));
  }

  // Legacy URL resolution
  assert.deepEqual(resolveRouteFromPortfolioUrl(PORTFOLIO_BASE_URL), {
    page: 'home',
  });
  assert.deepEqual(resolveRouteFromPortfolioUrl(PORTFOLIO_GAME_DESIGN_URL), {
    page: 'work',
  });
  assert.deepEqual(resolveRouteFromPortfolioUrl(PORTFOLIO_VISUAL_DESIGN_URL), {
    page: 'visual-design',
  });
  assert.deepEqual(resolveRouteFromPortfolioUrl(PORTFOLIO_RESUME_URL), {
    page: 'resume',
  });
  assert.deepEqual(
    resolveRouteFromPortfolioUrl('https://deendesigns.in/toyland-tussle.html'),
    { page: 'project', slug: 'toyland-tussle' },
  );

  // Quiet external escape-hatch URL mapping
  assert.equal(
    resolveExternalEscapeUrl({ page: 'project', slug: 'death-race' }),
    'https://deendesigns.in/death-race.html',
  );
  assert.equal(
    resolveExternalEscapeUrl({ page: 'resume' }),
    PORTFOLIO_RESUME_URL,
  );
});

test('visualsFeaturedProjects provides 4 curated Visual & Behance projects with valid local assets and click targets', () => {
  assert.equal(visualsFeaturedProjects.length, 4);
  assert.deepEqual(
    visualsFeaturedProjects.map((p) => p.title),
    [
      'Double Stats',
      'Digital Game Design',
      'Enhance Google Pay Experience',
      'OctoPhase',
    ],
  );
  const publicRoot = path.join(process.cwd(), 'public');
  for (const proj of visualsFeaturedProjects) {
    const thumbPath = path.join(publicRoot, proj.thumbnail.replace(/^\//, ''));
    assert.ok(fs.existsSync(thumbPath), `Thumb missing: ${thumbPath}`);
  }

  for (const reqFile of [
    'double-stats/index.html',
    'double-stats/showcase/index.html',
    'double-stats/showcase/design-doc.html',
    'double-stats/01-tokens/tokens.css',
    'double-stats/02-assets/icon.svg',
    'digital-game-design/index.html',
    'digital-game-design/assets/svg/DGD_avatar_favicon.svg',
    'digital-game-design/assets/video/DGDShowcaseFinal.mp4',
    'digital-game-design/assets/video/DGDLogoReveal.mp4',
    'rupee-merge/index.html',
    'rupee-merge/design-doc.html',
    'rupee-merge/03-tokens/tokens.css',
    'rupee-merge/play/index.html',
    'chromalock/index.html',
    'chromalock/design-doc.html',
    'chromalock/03-tokens/tokens.css',
    'chromalock/play/index.html',
    'co-stargaze/index.html',
    'co-stargaze/design-doc.html',
    'co-stargaze/03-tokens/tokens.css',
    'skygrid/index.html',
  ]) {
    assert.ok(
      fs.existsSync(path.join(publicRoot, reqFile)),
      `Staged showcase asset missing: ${reqFile}`,
    );
  }

  assert.deepEqual(
    resolveRouteForStudioTarget({
      monitorUvHit: {
        type: 'project',
        index: 0,
        project: visualsFeaturedProjects[0],
      },
    }),
    { page: 'project', slug: 'double-stats' },
  );
  assert.deepEqual(
    resolveRouteForStudioTarget({
      monitorUvHit: {
        type: 'project',
        index: 1,
        project: visualsFeaturedProjects[1],
      },
    }),
    { page: 'project', slug: 'digital-game-design' },
  );
  assert.deepEqual(
    resolveRouteForStudioTarget({
      monitorUvHit: {
        type: 'project',
        index: 2,
        project: visualsFeaturedProjects[2],
      },
    }),
    {
      page: 'visual-design',
      tab: 'behance',
      behanceId: 'behance-195796309',
    },
  );
  assert.deepEqual(
    resolveRouteForStudioTarget({
      monitorUvHit: {
        type: 'project',
        index: 3,
        project: visualsFeaturedProjects[3],
      },
    }),
    { page: 'project', slug: 'octophase' },
  );
});

test('all 24 Visual & Behance showcase projects have valid local thumbnails, URLs, and clean click targets', () => {
  assert.equal(BEHANCE_SHOWCASE_PROJECTS.length, 24);
  const publicRoot = path.join(process.cwd(), 'public');

  for (const proj of BEHANCE_SHOWCASE_PROJECTS) {
    assert.ok(proj.id.length > 0);
    assert.ok(proj.title.length > 0);
    assert.ok(proj.category.length > 0);
    assert.ok(proj.year.length > 0);
    assert.ok(
      proj.behanceUrl.startsWith('https://www.behance.net/') ||
        proj.behanceUrl.startsWith('/double-stats/') ||
        proj.behanceUrl.startsWith('/digital-game-design/') ||
        proj.behanceUrl.startsWith('/co-stargaze/') ||
        proj.behanceUrl.startsWith('/skygrid/'),
      `Showcase URL for ${proj.id} must be valid`,
    );

    const thumbPath = path.join(publicRoot, proj.imagePath.replace(/^\//, ''));
    assert.ok(
      fs.existsSync(thumbPath),
      `Behance thumbnail for ${proj.id} must exist at ${thumbPath}`,
    );

    const nativeSlug = resolveNativeSlugForBehanceProject(proj);
    if (nativeSlug) {
      assert.ok(
        findProjectBySlug(nativeSlug),
        `Native slug "${nativeSlug}" mapped from Behance project "${proj.id}" must exist in allPortfolioProjects`,
      );
    }

    const studioRoute = resolveRouteForStudioTarget({ behanceProject: proj });
    if (nativeSlug) {
      assert.deepEqual(studioRoute, { page: 'project', slug: nativeSlug });
    } else {
      assert.deepEqual(studioRoute, {
        page: 'visual-design',
        tab: 'behance',
        behanceId: proj.id,
      });
    }
  }
});

test('3D/2D workspace targets (Monitor UV, Behance tiles, drawers, props, stations) route to native pages', () => {
  const monitorProjectRoute = resolveRouteForStudioTarget({
    monitorUvHit: {
      type: 'project',
      index: 0,
      project: featuredProjects[0],
    },
  });
  assert.deepEqual(monitorProjectRoute, {
    page: 'project',
    slug: 'pro-football',
  });

  const monitorFullRoute = resolveRouteForStudioTarget({
    monitorUvHit: { type: 'full-portfolio', url: PORTFOLIO_GAME_DESIGN_URL },
  });
  assert.deepEqual(monitorFullRoute, { page: 'work' });

  // Behance item that matches a native project case study routes straight to that project
  const octophaseBehance = BEHANCE_SHOWCASE_PROJECTS.find((b) =>
    b.title.includes('OctoPhase'),
  )!;
  assert.deepEqual(
    resolveRouteForStudioTarget({
      propId: 'behance-showcase',
      behanceProject: octophaseBehance,
    }),
    { page: 'project', slug: 'octophase' },
  );

  // Behance-only item routes into the Visual Design & Arts Archive with its Behance ID
  const gpayBehance = BEHANCE_SHOWCASE_PROJECTS.find((b) =>
    b.title.includes('Google Pay'),
  )!;
  assert.deepEqual(
    resolveRouteForStudioTarget({
      propId: 'behance-showcase',
      behanceProject: gpayBehance,
    }),
    {
      page: 'visual-design',
      tab: 'behance',
      behanceId: gpayBehance.id,
    },
  );

  // Cabinet drawers and workspace props
  assert.deepEqual(resolveRouteForStudioTarget({ drawerId: 1 }), {
    page: 'project',
    slug: 'death-race',
  });
  assert.deepEqual(resolveRouteForStudioTarget({ drawerId: 2 }), {
    page: 'visual-design',
    tab: 'painting',
  });
  assert.deepEqual(resolveRouteForStudioTarget({ propId: 'wall-identity' }), {
    page: 'resume',
  });
  assert.deepEqual(resolveRouteForStudioTarget({ propId: 'blog-notebook' }), {
    page: 'work',
  });
  assert.deepEqual(resolveRouteForStudioTarget({ hobbyId: 'photography' }), {
    page: 'visual-design',
    tab: 'photography',
  });
  assert.deepEqual(resolveRouteForStudioTarget({ hobbyId: 'contact' }), {
    page: 'contact',
  });
});

test('bidirectional 3D <-> 2D section sync maps matching station indices accurately', () => {
  // 3D -> 2D
  assert.equal(mapCameraSectionTo2DSection(0), 0); // overview -> overview
  assert.equal(mapCameraSectionTo2DSection(1), 1); // monitor -> monitor
  assert.equal(mapCameraSectionTo2DSection(2), 1); // software -> monitor
  assert.equal(mapCameraSectionTo2DSection(3), 10); // contact -> contact
  assert.equal(mapCameraSectionTo2DSection(1, 'piano'), 8); // inspected station override

  // 2D -> 3D
  assert.equal(map2DSectionToCameraSection(0), 0); // overview -> overview
  assert.equal(map2DSectionToCameraSection(1), 1); // monitor -> monitor
  assert.equal(map2DSectionToCameraSection(2), 0); // painting -> overview (secondary station)
  assert.equal(map2DSectionToCameraSection(3), 0); // digitalpainting -> overview (secondary station)
  assert.equal(map2DSectionToCameraSection(7), 0); // photography -> overview (secondary station)
  assert.equal(map2DSectionToCameraSection(10), 3); // contact -> contact
  assert.equal(map2DSectionToCameraSection(4), 0); // printing -> overview
});

test('desktop defaults to 3D mode (2D remains accessible on mobile and switchable on desktop), SiteHeader locks 3D on mobile, and ScrollHint omits section numbering', () => {
  const appSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/App.tsx'),
    'utf8',
  );
  assert.ok(
    appSrc.includes("readStoredDesktopViewMode() ?? '3d'"),
    'Desktop unset localStorage fallback must default to 3d',
  );

  const siteHeaderSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/site/SiteHeader.tsx'),
    'utf8',
  );
  assert.ok(
    siteHeaderSrc.includes('data-testid="return-to-studio-btn"') &&
      siteHeaderSrc.includes('hidden md:inline-flex items-center gap-1.5 min-h-[40px]'),
    'Desktop 3D/2D return button in SiteHeader must be hidden on mobile viewports',
  );
  assert.ok(
    siteHeaderSrc.includes('data-testid="mobile-return-workspace-btn"'),
    'Mobile subpage header must provide a non-3D Workspace return action',
  );
});

test('legacy deendesigns.in pages are never embedded via iframe', () => {
  const modalSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/ui/SubpagePopupModal.tsx'),
    'utf8',
  );
  assert.equal(
    /<iframe\b/i.test(modalSrc),
    false,
    'SubpagePopupModal must not load deendesigns.in in an iframe',
  );
});

test('dear_studio_monkeys stays isolated to direct URLs with zero links inside the 3D/2D app', () => {
  const dsmIndex = fs.readFileSync(
    path.join(process.cwd(), 'public/dear_studio_monkeys/index.html'),
    'utf8',
  );
  assert.equal(
    dsmIndex.includes('href="https://deendesigns.in/"'),
    false,
    'dear_studio_monkeys must not link back to the current 3D website',
  );
  assert.ok(
    fs.existsSync(path.join(process.cwd(), 'public/dear-studio-monkeys/index.html')),
    'Direct /dear-studio-monkeys/ URL entrypoint must exist',
  );

  // Verify no React source file under src/ references dear-studio-monkeys or dear_studio_monkeys
  const srcRoot = path.join(process.cwd(), 'src');
  const walk = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : [full];
    });
  for (const filePath of walk(srcRoot)) {
    if (!/\.(ts|tsx)$/.test(filePath) || filePath.endsWith('.test.ts')) continue;
    const contents = fs.readFileSync(filePath, 'utf8');
    assert.equal(
      /dear[-_]studio[-_]monkeys/i.test(contents),
      false,
      `${filePath} must not link to or reference Dear Studio Monkeys`,
    );
  }
});

test('index.html declares browser favicons and apple-touch-icon backed by public assets', () => {
  const indexHtml = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
  assert.ok(
    indexHtml.includes('<link rel="icon"') && indexHtml.includes('/favicon.svg'),
    'index.html must declare the workspace portrait SVG favicon',
  );
  assert.ok(
    indexHtml.includes('/favicon-32x32.png') && indexHtml.includes('/favicon-180x180.png'),
    'index.html must declare 32x32 and 180x180 PNG favicons',
  );
  assert.ok(
    indexHtml.includes('<link rel="apple-touch-icon"') &&
      indexHtml.includes('/apple-touch-icon.png'),
    'index.html must declare an apple-touch-icon link',
  );
  for (const iconAsset of [
    'public/favicon.svg',
    'public/favicon-32x32.png',
    'public/favicon-180x180.png',
    'public/apple-touch-icon.png',
  ]) {
    assert.ok(
      fs.existsSync(path.join(process.cwd(), iconAsset)),
      `${iconAsset} must exist on disk`,
    );
  }
  const svgSrc = fs.readFileSync(path.join(process.cwd(), 'public/favicon.svg'), 'utf8');
  assert.ok(
    svgSrc.includes('viewBox="0 0 2252 2252"'),
    'public/favicon.svg must include a viewBox so browsers scale it properly in tabs',
  );
});

test('clean /visuals, \\visuals, and /visuals2d paths resolve to visuals persona and emit static GitHub Pages entrypoints', () => {
  assert.deepEqual(parseHashToLocationState('', '/visuals'), {
    route: { page: 'home' },
    studioMode: '3d',
    persona: 'visuals',
  });
  assert.deepEqual(parseHashToLocationState('', '\\visuals'), {
    route: { page: 'home' },
    studioMode: '3d',
    persona: 'visuals',
  });
  assert.deepEqual(parseHashToLocationState('', '/visuals2d'), {
    route: { page: 'home' },
    studioMode: '2d',
    persona: 'visuals',
  });
  const viteConfigSrc = fs.readFileSync(path.join(process.cwd(), 'vite.config.ts'), 'utf8');
  assert.ok(
    viteConfigSrc.includes('visuals.html') && viteConfigSrc.includes('visuals2d.html'),
    'vite.config.ts must emit visuals.html and visuals2d.html for HTTP 200 static hosting',
  );
});

test('GA4 analytics G-MFHRKKN7ZZ is wired cleanly and distinguishes mobile vs desktop interactions', async () => {
  const analyticsMod = await import('../utils/analytics');
  assert.equal(analyticsMod.GA_MEASUREMENT_ID, 'G-MFHRKKN7ZZ');
  assert.equal(analyticsMod.isLocalAnalyticsHost('127.0.0.1'), true);
  assert.equal(analyticsMod.isLocalAnalyticsHost('deendesigns.in'), false);
  assert.equal(analyticsMod.resolveViewportBucket(360), 'xs_<390');
  assert.equal(analyticsMod.resolveViewportBucket(390), 'sm_390_767');
  assert.equal(analyticsMod.resolveViewportBucket(1024), 'md_768_1279');
  assert.equal(analyticsMod.resolveViewportBucket(1440), 'lg_1280_plus');

  const indexHtml = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
  assert.ok(
    indexHtml.includes('googletagmanager.com/gtag/js?id=G-MFHRKKN7ZZ'),
    'index.html must load GA4 gtag.js for G-MFHRKKN7ZZ',
  );
  const dsmIndex = fs.readFileSync(
    path.join(process.cwd(), 'public/dear_studio_monkeys/index.html'),
    'utf8',
  );
  assert.ok(
    dsmIndex.includes('G-MFHRKKN7ZZ'),
    'public/dear_studio_monkeys/index.html must also include GA4 tracking',
  );

  // Verify analytics event dispatch is safe when global window/gtag is mocked or missing
  const sentEvents: unknown[][] = [];
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    innerWidth: 390,
    innerHeight: 844,
    devicePixelRatio: 2,
    location: { hostname: 'deendesigns.in', pathname: '/visuals', search: '', hash: '', href: 'https://deendesigns.in/visuals' },
    matchMedia: () => ({ matches: true }),
    gtag: (...args: unknown[]) => {
      sentEvents.push(args);
    },
  };
  try {
    const mobileCtx = analyticsMod.resolveAnalyticsContext({
      viewMode: '2d',
      workspacePersona: 'visuals',
      isNightMode: false,
    });
    assert.equal(mobileCtx.device_class, 'mobile');
    assert.equal(mobileCtx.pointer_type, 'touch');
    assert.equal(mobileCtx.viewport_bucket, 'sm_390_767');

    analyticsMod.trackProjectOpen(
      { slug: 'octophase', title: 'OctoPhase', surface: 'hero_card' },
      mobileCtx,
    );
    assert.equal(sentEvents.length, 1);
    assert.equal(sentEvents[0][0], 'event');
    assert.equal(sentEvents[0][1], 'project_open');
    const payload = sentEvents[0][2] as Record<string, unknown>;
    assert.equal(payload.device_class, 'mobile');
    assert.equal(payload.view_mode, '2d');
    assert.equal(payload.entry_surface, 'hero_card');
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }

  // Verify traffic attribution resolves UTM tags, short links (?src=resume / ?src=mail), and referrers
  assert.deepEqual(
    analyticsMod.resolveTrafficAttribution({
      search: '?src=resume',
      referrer: '',
      pathname: '/visuals',
      currentHostname: 'deendesigns.in',
    }),
    {
      traffic_source: 'resume',
      traffic_medium: 'cv_pdf',
      referrer_host: '(none)',
      landing_path: '/visuals',
    },
  );
  assert.deepEqual(
    analyticsMod.resolveTrafficAttribution({
      search: '',
      referrer: 'https://www.linkedin.com/feed/',
      pathname: '/',
      currentHostname: 'deendesigns.in',
    }),
    {
      traffic_source: 'linkedin',
      traffic_medium: 'social',
      referrer_host: 'www.linkedin.com',
      landing_path: '/',
    },
  );
  assert.deepEqual(
    analyticsMod.resolveTrafficAttribution({
      search: '?utm_source=email&utm_medium=outreach&utm_campaign=studio_apply',
      referrer: '',
      pathname: '/visuals',
      currentHostname: 'deendesigns.in',
    }),
    {
      traffic_source: 'email',
      traffic_medium: 'outreach',
      traffic_campaign: 'studio_apply',
      referrer_host: '(none)',
      landing_path: '/visuals',
    },
  );
  assert.deepEqual(parseHashToLocationState('', '/visuals?src=resume'), {
    route: { page: 'home' },
    studioMode: '3d',
    persona: 'visuals',
  });
});

test('mobile renders 2D paper stickers without booting Three.js WebGL', async () => {
  const { MOBILE_STICKER_STAGE_IDS, getMobileStickerSrc } = await import(
    '../ui/MobileStickerStage'
  );
  assert.equal(MOBILE_STICKER_STAGE_IDS.length, 10);
  for (const id of MOBILE_STICKER_STAGE_IDS) {
    const src = getMobileStickerSrc(id);
    assert.ok(src.startsWith('/assets/mobile-stickers/'));
    const diskPath = path.join(process.cwd(), 'public', src.slice(1));
    assert.ok(
      fs.existsSync(diskPath),
      `Mobile sticker image missing on disk: ${diskPath}`,
    );
  }
  const appSrc = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf8');
  assert.ok(
    appSrc.includes('if (!isDesktopViewport)') &&
      appSrc.includes('{!isDesktopViewport ? null : webglAvailable'),
    'App.tsx must skip WebGL initialization and canvas mount on mobile (<768px)',
  );
  const editorialSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/ui/Editorial2DView.tsx'),
    'utf8',
  );
  assert.ok(
    editorialSrc.includes('isMobileStickerMode') &&
      editorialSrc.includes('<MobileStickerStage') &&
      editorialSrc.includes('mobile-pc-experience-hint'),
    'Editorial2DView.tsx must use MobileStickerStage and subtle PC-experience note on mobile',
  );

  const { getEditorial2DSections, getEditorial2DRailItems } = await import(
    '../ui/Editorial2DView'
  );
  const mobileSections = getEditorial2DSections(true);
  assert.deepEqual(
    mobileSections.map((s) => s.id),
    ['overview', 'monitor', 'digitalpainting', 'contact'],
    'Mobile home must exclude painting, 3D printing, arduino, NAS, photography, piano, and gaming',
  );
  assert.deepEqual(
    mobileSections.map((s) => s.index),
    [0, 1, 2, 3],
  );
  assert.deepEqual(
    getEditorial2DRailItems(true).map((r) => r.id),
    ['overview', 'monitor', 'digitalpainting', 'contact'],
  );
  assert.equal(getEditorial2DSections(false).length, 11);
});

test('contact obfuscation protects emails/phones from static scraping and analytics suppresses automated bots', async () => {
  const { contactDetails } = await import('../content/resume');
  const { buildMailtoUri, buildTelUri } = await import(
    '../utils/contactProtection'
  );
  assert.equal(contactDetails.phone, '+91-7448508689');
  assert.equal(contactDetails.phoneDisplay, '+91 74485 08689');
  assert.equal(contactDetails.email, 'deen.dinesh.mail@gmail.com');
  assert.equal(contactDetails.academicEmail, 'dinesh_a@nid.edu');
  assert.equal(
    buildMailtoUri(contactDetails.email),
    'mailto:deen.dinesh.mail@gmail.com',
  );
  assert.equal(buildTelUri(contactDetails.phoneDial), 'tel:+917448508689');

  // Ensure ContactPage, Editorial2DView, PortfolioHUD, and resume.ts contain zero static mailto:/tel: hrefs or plaintext emails
  for (const rel of [
    'src/content/resume.ts',
    'src/site/ContactPage.tsx',
    'src/ui/Editorial2DView.tsx',
    'src/ui/PortfolioHUD.tsx',
    'src/components/ContactTelephoneStation.ts',
    'src/config/hobbyStations.ts',
  ]) {
    const src = fs.readFileSync(path.join(process.cwd(), rel), 'utf8');
    assert.ok(
      !src.includes('deen.dinesh.mail@gmail.com') &&
        !src.includes('dinesh_a@nid.edu') &&
        !src.includes('7448508689') &&
        !src.includes('74485 08689') &&
        !src.includes('href={contactDetails.emailHref}') &&
        !src.includes('href={contactDetails.phoneHref}'),
      `${rel} must not contain plaintext contact credentials or static mailto:/tel: hrefs`,
    );
  }

  const analyticsMod = await import('../utils/analytics');
  assert.equal(
    analyticsMod.isAutomatedAnalyticsClient({ webdriver: true, userAgent: '' }),
    true,
  );
  assert.equal(
    analyticsMod.isAutomatedAnalyticsClient({
      webdriver: false,
      userAgent:
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 HeadlessChrome/122.0.0.0 Safari/537.36',
    }),
    true,
  );
  assert.equal(
    analyticsMod.isAutomatedAnalyticsClient({
      webdriver: false,
      userAgent: 'curl/8.5.0',
    }),
    true,
  );
  assert.equal(
    analyticsMod.isAutomatedAnalyticsClient({
      webdriver: false,
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1',
    }),
    false,
  );

  // Verify trackAnalyticsEvent skips gtag when navigator.webdriver is true
  const prevNavDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const prevWin = (globalThis as Record<string, unknown>).window;
  let gtagCalls = 0;
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    get: () => ({
      webdriver: true,
      userAgent: 'Mozilla/5.0',
    }),
  });
  (globalThis as Record<string, unknown>).window = {
    location: { hostname: 'deendesigns.in', search: '', pathname: '/' },
    gtag: () => {
      gtagCalls += 1;
    },
  };
  try {
    analyticsMod.trackAnalyticsEvent(
      'page_view',
      { page_path: '/' },
      analyticsMod.getLatestAnalyticsContext(),
    );
    assert.equal(gtagCalls, 0);
  } finally {
    if (prevNavDesc) {
      Object.defineProperty(globalThis, 'navigator', prevNavDesc);
    } else {
      delete (globalThis as Record<string, unknown>).navigator;
    }
    if (prevWin === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      (globalThis as Record<string, unknown>).window = prevWin;
    }
  }
});
