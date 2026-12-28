export type ProjectDiscipline = 'game-design' | 'visual-design';

export interface ProjectScreenshot {
  src: string;
  caption: string;
  metricLabel?: string;
}

export interface ProjectMediaLink {
  kind: 'youtube' | 'vimeo' | 'itch' | 'sketchfab' | 'external';
  label: string;
  url: string;
  embedUrl?: string;
}

export interface ProjectSystemHighlight {
  code: string;
  title: string;
  detail: string;
}

export interface PortfolioProject {
  id: string;
  slug: string;
  aliases?: string[];
  discipline: ProjectDiscipline;
  title: string;
  category: string;
  year: string;
  description: string;
  overview: string;
  role: string;
  contribution: string[];
  designObjectives: string[];
  gameplaySystems: string[];
  designDecisions: string[];
  tools: string[];
  screenshots: ProjectScreenshot[];
  thumbnail: string;
  url: string;
  accentColor: string;
  tags: string[];
  isPrimaryFeatured: boolean;
  /** Linked Behance gallery project id when showcased from Behance */
  behanceId?: string;
  mediaLinks?: ProjectMediaLink[];
  systemLoop?: ProjectSystemHighlight[];
  metricsNote?: string;
}

export const PORTFOLIO_BASE_URL = 'https://deendesigns.in';
export const PORTFOLIO_GAME_DESIGN_URL = 'https://deendesigns.in/work.html';
export const PORTFOLIO_VISUAL_DESIGN_URL =
  'https://deendesigns.in/visual-design.html';
export const PORTFOLIO_RESUME_URL = 'https://deendesigns.in/resume.html';
export const PORTFOLIO_GITHUB_REPO_URL =
  'https://github.com/Deeneyyy/Dinesh_GameDesigner';

/**
 * Four primary featured Game Design projects from deendesigns.in / GitHub
 * displayed as the Adaptive Featured (4) showcase and on the 3D Studio Monitor.
 */
export const featuredProjects: PortfolioProject[] = [
  {
    id: 'pro-football',
    slug: 'pro-football',
    aliases: ['pro-football.html'],
    discipline: 'game-design',
    title: 'Pro Football',
    category: 'Systems & Tactical AI · 2025',
    year: '2025',
    description:
      'Mobile football match design linking touch controls, 4-3-3 teammate movement, motion-matched animations, and reactive stadium crowd audio.',
    overview:
      'During my Game Designer internship at Terrabyte Technologies, I designed Pro Football so player touch inputs, teammate AI positioning, animations, and stadium crowd audio all respond together during a match.',
    role: 'Game Designer, Match Systems, Tactical AI, UX / FTUE and Match Audio',
    contribution: [
      'Mapped out player touch actions, assisted aiming, input timing, pass and shot types, defending moves, and match rules.',
      'Set up 4-3-3 and 3-4-3 player positioning zones and off-ball support runs across attack, midfield, and defense.',
      'Designed match audio rules linking crowd cheers, commentary cues, and shot danger directly to what happens on the pitch.',
      'Reviewed motion-matching animation clips and worked with animators to smooth out movement and ball touches.',
      'Built player menus, tournament brackets, and first-match tutorials covering shooting, passing, switching, and tackling.',
    ],
    designObjectives: [
      'Keep football passing, shooting, and defending intuitive with compact mobile touch controls.',
      'Give solo players smart AI teammates who run into open passing lanes and hold their formation shape.',
      'Teach the first-time player the controls and match goals smoothly during their opening game.',
    ],
    gameplaySystems: [
      '4-3-3 & 3-4-3 Pitch Positioning & Role Zones',
      'Touch-Assisted Ground, Lofted & Through-Ball Passing',
      'AI Pressing, Player Switching & Off-Ball Support Runs',
      'Match-Driven Crowd & Pitch Audio Cues',
    ],
    designDecisions: [
      'Balanced swipe direction and hold time with gentle aiming assistance so passes go where the player expects.',
      'Replaced rigid lane AI with flexible positioning zones so midfielders drop in to cover overlapping fullbacks.',
      'Tied crowd swells and audio stems to dangerous attacks and pitch zones instead of simple button clicks.',
    ],
    systemLoop: [
      {
        code: '01',
        title: 'Player Input',
        detail: 'Touch direction, hold time, swipe speed, and pass assist.',
      },
      {
        code: '02',
        title: 'Game State',
        detail: 'Ball possession, open space, defender pressure, and pitch zone.',
      },
      {
        code: '03',
        title: 'AI Response',
        detail: 'Teammate support runs, pressing triggers, marking, and keeper saves.',
      },
      {
        code: '04',
        title: 'Action Response',
        detail: 'Ball curve, player movement, and smooth motion-matched animations.',
      },
      {
        code: '05',
        title: 'Match Feedback',
        detail: 'Hit feel, rising crowd noise, commentary calls, and HUD updates.',
      },
    ],
    tools: [
      'Unity',
      'C# State Graphs',
      'Motion-Matching Review',
      'Figma',
      'Dynamic Audio Stems',
    ],
    screenshots: [
      {
        src: '/assets/portfolio/pro-football.png',
        caption: 'Pro Football · 4-3-3 match AI and gameplay loop',
        metricLabel: 'CASE STUDY COVER',
      },
    ],
    thumbnail: '/assets/portfolio/pro-football.png',
    url: `${PORTFOLIO_BASE_URL}/pro-football.html`,
    accentColor: '#89917A',
    tags: ['Gameplay Systems', 'Tactical AI', 'Dynamic Audio', 'Motion-Matching', 'FTUE'],
    isPrimaryFeatured: true,
    mediaLinks: [
      {
        kind: 'youtube',
        label: 'Watch Match Gameplay Footage',
        url: 'https://www.youtube.com/watch?v=w64Ju4dFF6E',
        embedUrl: 'https://www.youtube-nocookie.com/embed/w64Ju4dFF6E',
      },
    ],
  },
  {
    id: 'death-race',
    slug: 'death-race',
    aliases: ['death-race.html'],
    discipline: 'game-design',
    title: 'Death Race',
    category: 'Combat Racing & Balancing · 2025',
    year: '2025',
    description:
      'Arcade combat racer with 6 adaptive AI difficulty levels, weapon pickup balance, track pacing, and 19 custom audio cues.',
    overview:
      'Built at Terrabyte Technologies for a multi-game mobile platform, Death Race mixes fast arcade racing with rockets, nitro boosts, shields, and repair pickups. I owned the quick entry flow, track battle zones, 6 AI difficulty levels, off-camera opponent catch-up rules, 19 sound cues, and VFX review.',
    role: 'Game Designer, Entry Flow, Track Layout, AI Balancing, Audio and VFX Supervision',
    contribution: [
      'Cut extra menu steps so players jump straight from the main hub into their first race with an in-race tutorial.',
      'Mapped out combat sections, recovery stretches, pickup lanes, hazards, and fast racing lines across Map A, Map B, and the tutorial track.',
      'Tuned 6 AI difficulty levels (Existing, Noob, Easy, New Easy, Medium, and Hard) using performance data sheets.',
      'Set up rules to quietly reposition trailing AI cars only when out of the player camera view so races stay close.',
      'Created 19 sound cues for engines, crashes, pickups, music, and countdowns, and supervised 22 VFX effects.',
    ],
    designObjectives: [
      'Get players from the main hub onto the track driving in seconds.',
      'Keep races fun for both new players and fast drivers instead of locking into one flat AI speed.',
      'Keep AI rivals competitive without cheap pop-ins right in front of the player.',
    ],
    gameplaySystems: [
      'Quick-Start Hub Flow & In-Race First Tutorial',
      '5-Zone Track Layout (Combat, Recovery, Pickups, Hazards, Racing Line)',
      '6 Adaptive AI Difficulty Levels & Tuning Sheets',
      'Off-Camera AI Catch-Up Repositioning',
    ],
    designDecisions: [
      'Replaced static popup tutorials with live prompts shown while the player is already steering down the opening stretch.',
      'Tuned top speed, minimum pace, firing rate, and shield odds separately per difficulty level to reward good driving without punishing newcomers.',
      'Restricted AI catch-up spawns to hidden spots behind the camera view so opponents feel like they earned their comeback.',
    ],
    systemLoop: [
      {
        code: '01',
        title: 'Hub to Track',
        detail: 'One tap takes the player straight from the home banner onto the starting grid.',
      },
      {
        code: '02',
        title: 'Lanes & Pickups',
        detail: 'Split track routes force quick choices between nitro pads, rockets, shields, and health.',
      },
      {
        code: '03',
        title: 'Adaptive AI Pace',
        detail: 'Live skill tiers adjust AI speed, throttle, and weapon aggression.',
      },
      {
        code: '04',
        title: 'Hits & Feedback',
        detail: '19 audio cues and 22 VFX effects sell speed boosts, missile locks, shields, and crashes.',
      },
    ],
    metricsNote:
      '4 pickup types (rockets, nitro, shields, health) · 6 AI difficulty levels · 19 audio cues · 22 supervised VFX effects.',
    tools: [
      'Unity',
      'AI Tuning Datasheets',
      'Playtest Iteration',
      'Sound Design',
      'VFX Supervision',
    ],
    screenshots: [
      {
        src: '/assets/portfolio/death-race.png',
        caption: 'Death Race · combat racing loop and adaptive AI levels',
        metricLabel: 'CASE STUDY COVER',
      },
    ],
    thumbnail: '/assets/portfolio/death-race.png',
    url: `${PORTFOLIO_BASE_URL}/death-race.html`,
    accentColor: '#E5C99C',
    tags: ['Combat Racing', 'AI Difficulty', 'Track Layout', 'FTUE', 'Audio & VFX'],
    isPrimaryFeatured: true,
    mediaLinks: [
      {
        kind: 'youtube',
        label: 'Watch Death Race Gameplay Footage',
        url: 'https://youtu.be/YIWqi_ZsUBg',
        embedUrl: 'https://www.youtube-nocookie.com/embed/YIWqi_ZsUBg?rel=0&playsinline=1',
      },
    ],
  },
  {
    id: 'toyland-tussle',
    slug: 'toyland-tussle',
    aliases: ['toyland-tussle.html'],
    discipline: 'game-design',
    title: 'Toyland Tussle',
    category: 'Arena Action & Level Design · 2024',
    year: '2024',
    description:
      'Toy-scale multiplayer brawler arena designed around vertical jump pads, color-coded landmarks, clear sightlines, and knockback hazards.',
    overview:
      'Toyland Tussle turns a kid’s playroom into a vertical multiplayer brawler arena. I blocked out the three-tier layout, tested sightlines, placed jump-pad routes, and 3D-printed physical scale models.',
    role: 'Level and Systems Designer, Arena Layout and Fight Pacing',
    contribution: [
      'Blocked out the three-tier playroom arena in Maya and Unreal Engine using clear color-coded toy landmarks.',
      'Added knockback hazards and bounce-pad routes linking lower brawl areas to raised vantage points.',
      'Built 3D-printed physical scale models to check cover sizes and miniature proportions by hand.',
    ],
    designObjectives: [
      'Help players spot where they are from any spawn point using oversized toy landmarks.',
      'Stop campers from holding high ground by giving every raised platform at least two flanking routes.',
      'Pair bouncy physics knockbacks with predictable platform footing.',
    ],
    gameplaySystems: [
      'Three-Level Arena Flow & Bounce-Pad Shortcuts',
      'Ring-Out Drop Zones & Playroom Hazards',
      'Landmark Sightlines & Angled Block Cover',
      'Center Arena Power-Up Spawn Loop',
    ],
    designDecisions: [
      'Turned large building-block cover 30 degrees to break sniper lines while keeping brawls readable.',
      'Placed power pickups along busy jump routes so players constantly move through the middle of the arena.',
    ],
    tools: ['Unreal Engine', 'Maya', '3ds Max', '3D Printing', 'Greybox Playtesting'],
    screenshots: [
      {
        src: '/assets/portfolio/toyland-tussle.png',
        caption: 'Toyland Tussle · playroom arena layout and scale',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/toyland-tussle/slide-01.png',
        caption: 'Toy landmarks and early level flow map',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/toyland-tussle/slide-02.png',
        caption: 'Sightline checks and multi-level jump routes',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/toyland-tussle/slide-03.png',
        caption: 'Hazards, bounce pads, and fight pacing',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/toyland-tussle/slide-04.png',
        caption: '3D blockout shapes and cover sizes',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/toyland-tussle/slide-05.png',
        caption: 'Playtest notes and center contest zones',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/toyland-tussle/slide-06.png',
        caption: 'Final playroom lighting and readability',
        metricLabel: 'SLIDE 06',
      },
    ],
    thumbnail: '/assets/portfolio/toyland-tussle.png',
    url: `${PORTFOLIO_BASE_URL}/toyland-tussle.html`,
    accentColor: '#89917A',
    tags: ['Level Design', 'Multiplayer Arena', 'Game Feel', 'Encounter Pacing'],
    isPrimaryFeatured: true,
    mediaLinks: [
      {
        kind: 'youtube',
        label: 'Watch Toyland Tussle Walkthrough',
        url: 'https://www.youtube.com/watch?v=4H9BrN-T3eM',
        embedUrl: 'https://www.youtube.com/embed/4H9BrN-T3eM',
      },
    ],
  },
  {
    id: 'de-dust-2',
    slug: 'de-dust-2-analysis',
    aliases: [
      'de-dust-2',
      'de-dust-2-map-analysis-and-custom-map',
      'de-dust-2-map-analysis-and-custom-map.html',
    ],
    discipline: 'game-design',
    title: 'De Dust 2 Analysis & Custom Map',
    category: 'Level Layout & Deconstruction · 2023',
    year: '2023',
    description:
      'Breakdown of Dust 2 choke points, rotation timings, and sniper sightlines paired with an original 5v5 custom map greybox.',
    overview:
      'This study examines why Counter-Strike’s De Dust 2 plays so cleanly by measuring run timings, choke angles, and Mid control, then applies those lessons in an original 5v5 bomb defusal map.',
    role: 'Level Designer, Map Analysis and 5v5 Greyboxing',
    contribution: [
      'Timed first-contact runs, sniper angles, and grenade lineups across Long A, Mid, and B Tunnels.',
      'Mapped the four-square cloverleaf paths to show how taking Mid speeds up or slows down rotations.',
      'Designed and greyboxed an original 5v5 map with three main lanes and balanced bombsite retake routes.',
    ],
    designObjectives: [
      'Pinpoint why Dust 2 stays clear and readable for both casual matches and tournament play.',
      'Turn timing measurements into a playable custom greybox with clear close, mid, and long fight zones.',
    ],
    gameplaySystems: [
      'Four-Square Cloverleaf Paths & Rotation Timings',
      'Choke-Point Angles & Sniper Lane Checks',
      'Bombsite Cover & Retake Flank Routes',
      'Original 5v5 Defusal Map Layout & Callouts',
    ],
    designDecisions: [
      'Added a sunken mid-connector tunnel in the custom map so rotating defenders can cross safely with a smoke instead of walking past spawn snipers.',
      'Lined up bombsite cover with grenade bounce spots so attackers can clear defenders with team flashes.',
    ],
    tools: ['Level Greyboxing', 'Top-Down CAD Diagrams', 'Sightline Heatmaps', 'Figma'],
    screenshots: [
      {
        src: '/assets/portfolio/de-dust-2.png',
        caption: 'De Dust 2 · map breakdown and custom 5v5 greybox',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/de-dust-2/slide-01.png',
        caption: 'Four-square lane map and path connections',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/de-dust-2/slide-02.png',
        caption: 'First-contact timings and Mid rotation speed',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/de-dust-2/slide-03.png',
        caption: 'Choke points and long sniper sightlines',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/de-dust-2/slide-04.png',
        caption: 'Bombsite cover spots and retake entries',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/de-dust-2/slide-05.png',
        caption: 'Custom 5v5 map top-down callout plan',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/de-dust-2/slide-06.png',
        caption: 'Custom map 3D greybox and sightline views',
        metricLabel: 'SLIDE 06',
      },
    ],
    thumbnail: '/assets/portfolio/de-dust-2.png',
    url: `${PORTFOLIO_BASE_URL}/de-dust-2-map-analysis-and-custom-map.html`,
    accentColor: '#626B52',
    tags: ['Map Analysis', 'Choke Points', 'Sightlines', 'Custom Greybox'],
    isPrimaryFeatured: true,
  },
];

/**
 * Complete secondary Game Design archive from deendesigns.in/work.html
 */
export const secondaryGameDesignProjects: PortfolioProject[] = [
  {
    id: 'rupee-merge',
    slug: 'rupee-merge',
    aliases: ['rupee-merge.html', 'paisa-puzzle', 'rupee-merge/index.html'],
    discipline: 'game-design',
    title: 'Rupee Merge (Paisa Puzzle)',
    category: 'Systems Puzzle & Android Game · 2026',
    year: '2026',
    description:
      '5x5 Android swipe puzzle teaching all 11 official Indian Rupee denominations through multi-coin connected sum merges toward ₹2000.',
    overview:
      'Rupee Merge turns everyday Indian coin and currency math into a fast portrait 5x5 swipe puzzle. Instead of merging powers of two, players combine 2 or more adjacent coins along a swipe line whose sum equals an official Indian denomination from ₹1 up to ₹2000, picking up denomination hierarchy and mental addition purely through play.',
    role: 'Game Designer, Systems Architecture & Android UI Developer',
    contribution: [
      'Designed the 5x5 connected sum-merge engine evaluating adjacent multi-coin runs along swipe rows and columns up to ₹2000.',
      'Tuned a 4-tier weighted spawn progression funnel that unlocks ₹5, ₹10, and ₹20 drops gradually without starving the board of small ₹1 and ₹2 bridge coins.',
      'Styled 11 official denomination coins with distinct metal palettes, royal ₹500–₹2000 halos, en-IN formatted scores, and crisp emerald board contrast.',
      'Added procedural Web Audio feedback, triple-pulse milestone vibration, 3D coin flip celebrations, and an animated first-run sum-merge guide.',
    ],
    designObjectives: [
      'Teach real Indian Rupee denomination relationships through natural swipe play instead of text quizzes.',
      'Give players 25 cells (5x5) so 3-tile and 4-tile currency sums have room to line up before deadlocking.',
      'Make every denomination legible at phone arm-length in under a second.',
    ],
    gameplaySystems: [
      'Adjacent Multi-Coin Sum Merge Engine (₹1 to ₹2000)',
      '5x5 Portrait Board & Longest-Run Merge Tie-Breaker',
      '4-Tier Progression Drop Weight Funnel',
      'Procedural Audio, Haptic Pulses & 3D Milestone Celebrations',
    ],
    designDecisions: [
      'Expanded from a standard 4x4 grid to 5x5 because multi-coin combinations like ₹20 + ₹20 + ₹10 need staging squares.',
      'Awarded longest-run priority when multiple valid denomination sums start from the same cell so extra coins clear board space.',
      'Paired tabular en-IN numerals with matte emerald felt surfaces so bright gold, cyan, emerald, and magenta coins stay sharp.',
    ],
    systemLoop: [
      {
        code: '01',
        title: 'Swipe Direction',
        detail: 'One thumb swipe shifts all unlocked coins cleanly toward any board edge.',
      },
      {
        code: '02',
        title: 'Contiguous Sum Scan',
        detail: 'Adjacent coin runs adding up to an official rupee denomination fuse into one coin.',
      },
      {
        code: '03',
        title: 'Weighted Spawn',
        detail: 'An open square receives a new ₹1–₹20 coin driven by your highest board tier.',
      },
      {
        code: '04',
        title: 'Milestone Unlock',
        detail: 'Reaching a new denomination fires confetti, synthesized chime, and 3D coin flip.',
      },
    ],
    metricsNote:
      '11 rupee denominations · 5x5 grid (25 cells) · 4 spawn progression tiers · Playable Capacitor Android + Web build.',
    tools: [
      'React',
      'TypeScript',
      'Capacitor Android',
      'Web Audio & Haptics',
      'CSS Grid Motion',
    ],
    screenshots: [
      {
        src: '/assets/case-studies/rupee-merge/cover.png',
        caption: 'Rupee Merge · 5x5 portrait and desktop game overview',
        metricLabel: 'CASE STUDY COVER',
      },
      {
        src: '/assets/case-studies/rupee-merge/02-board-start-mobile.png',
        caption: 'Clean 5x5 opening felt board on Android portrait',
        metricLabel: 'OPENING BOARD',
      },
      {
        src: '/assets/case-studies/rupee-merge/03-board-active-mobile.png',
        caption: 'Mid-game ₹20, ₹10, ₹2, and ₹1 denomination staging',
        metricLabel: 'ACTIVE GAMEPLAY',
      },
      {
        src: '/assets/case-studies/rupee-merge/04-hint-modal-mobile.png',
        caption: 'How to Play modal illustrating multi-coin sum combos',
        metricLabel: 'SUM-MERGE GUIDE',
      },
      {
        src: '/assets/case-studies/rupee-merge/06-milestone-mobile.png',
        caption: '₹20 denomination unlock overlay with confetti shower',
        metricLabel: 'MILESTONE UNLOCK',
      },
      {
        src: '/assets/case-studies/rupee-merge/05-desktop-1440x900.png',
        caption: 'Responsive desktop web layout with score and restart bar',
        metricLabel: 'DESKTOP LAYOUT',
      },
    ],
    thumbnail: '/assets/portfolio/rupee-merge.png',
    url: '/rupee-merge/index.html',
    accentColor: '#10B981',
    tags: ['Puzzle Game', 'Android', 'Game Systems', 'Educational Math'],
    isPrimaryFeatured: false,
    mediaLinks: [
      {
        kind: 'external',
        label: 'Play Live 5x5 Puzzle',
        url: '/rupee-merge/play/index.html',
        embedUrl: '/rupee-merge/play/index.html',
      },
      {
        kind: 'external',
        label: 'Interactive Game Showcase',
        url: '/rupee-merge/index.html',
        embedUrl: '/rupee-merge/index.html',
      },
      {
        kind: 'external',
        label: 'Game & Visual Design Doc',
        url: '/rupee-merge/design-doc.html',
        embedUrl: '/rupee-merge/design-doc.html',
      },
    ],
  },
  {
    id: 'chromalock',
    slug: 'chromalock',
    aliases: ['chromalock.html', 'chromalock/index.html'],
    discipline: 'game-design',
    title: 'ChromaLock: Color Mixer',
    category: 'Systems Puzzle & Color Theory Game · 2026',
    year: '2026',
    description:
      'Three-dial combination lock game teaching subtractive Red, Yellow, and Blue mixing across 13 progressive Primary, Secondary, Tertiary, and Steel levels.',
    overview:
      'ChromaLock turns subtractive RYB color mixing into a tactile 3-tumbler puzzle lock. Players click drums or press keys 1, 2, and 3 to spin primary pigments into Secondary oranges, greens, and violets, weighted Tertiary mixes, and the final 3-primary Steel lock without timers or penalty counters.',
    role: 'Game Designer, Systems Architecture & UI Developer',
    contribution: [
      'Designed the 3-tumbler order-independent RYB solver handling single-primary, equal secondary, 2:1 tertiary, and 3-primary Steel targets.',
      'Structured a 13-level progression ring from pure Primary calibration to mixed neutral Steel without failing timers.',
      'Built synthesized Web Audio clicks, chord sweeps, subtle mobile haptic taps, and an interactive Spectral Wheel guide.',
      'Authored a visual showcase, living game design doc, and playable web build staged directly inside the portfolio.',
    ],
    designObjectives: [
      'Teach painters RYB proportion rules through physical dial combinations rather than dry color-wheel charts.',
      'Make target matching order-independent so 2 parts Red plus 1 part Yellow solves identically regardless of drum position.',
      'Keep ink legibility strong across bright Yellow, Green, and deep Steel swatches.',
    ],
    gameplaySystems: [
      '3-Tumbler RYB Combination Solver (64 States)',
      '13-Stage Primary to Steel Progression Queue',
      '12-Hue Interactive Spectral Wheel Manual',
      'Synthesized Lock Detent Audio & Haptic Feedback',
    ],
    designDecisions: [
      'Evaluated drum ratios instead of strict slot positions so players focus on pigment quantities rather than memorizing drum indices.',
      'Auto-advanced solved targets after 1.8 seconds with an emerald unlock wash so players stay in flow without extra confirmation taps.',
      'Framed brushed hardware drums over clean studio white surfaces so target hues read cleanly side-by-side.',
    ],
    systemLoop: [
      {
        code: '01',
        title: 'Inspect Target Shade',
        detail: 'Check the upper hardware vault swatch and formula tag on the level queue.',
      },
      {
        code: '02',
        title: 'Rotate 3 Pigment Drums',
        detail: 'Tap drums or keys 1 to 3 to cycle empty, Red, Yellow, and Blue cylinders.',
      },
      {
        code: '03',
        title: 'Ratio Solver Check',
        detail: 'Order-free ratio logic blends active channels and compares directly against the lock.',
      },
      {
        code: '04',
        title: 'Unlock & Advance',
        detail: 'Matching mixtures flash emerald, trigger a triad sweep, and step to the next hue.',
      },
    ],
    metricsNote:
      '13 RYB progression levels · 3 interactive pigment drums · 12-hue Spectral Wheel · Playable React web build.',
    tools: [
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Motion',
      'Web Audio API',
    ],
    screenshots: [
      {
        src: '/assets/case-studies/chromalock/cover.png',
        caption: 'ChromaLock · 3-tumbler RYB color mixer overview',
        metricLabel: 'CASE STUDY COVER',
      },
      {
        src: '/assets/case-studies/chromalock/01-hero-desktop-1440x900.png',
        caption: 'Desktop lock combinator balancing target swatch against active dial mix',
        metricLabel: 'DESKTOP COMBINATOR',
      },
      {
        src: '/assets/case-studies/chromalock/02-hero-mobile-390x844.png',
        caption: 'Portrait mobile layout calibrated for thumb reach on keys 1 to 3',
        metricLabel: 'MOBILE PORTRAIT',
      },
      {
        src: '/assets/case-studies/chromalock/03-active-mix-violet.png',
        caption: 'Equal Blue and Red inputs solving Violet secondary mixture',
        metricLabel: 'SECONDARY MIX',
      },
      {
        src: '/assets/case-studies/chromalock/04-solved-emerald-flash.png',
        caption: 'Solved state pulsing emerald across brushed zinc housing',
        metricLabel: 'UNLOCK STATE',
      },
      {
        src: '/assets/case-studies/chromalock/05-spectral-wheel-modal.png',
        caption: '12-hue Spectral Wheel modal pairing recipes with live wedges',
        metricLabel: 'SPECTRAL WHEEL',
      },
    ],
    thumbnail: '/assets/portfolio/chromalock.png',
    url: '/chromalock/index.html',
    accentColor: '#10B981',
    tags: ['Puzzle Game', 'Color Theory', 'Web Game', 'Educational Math'],
    isPrimaryFeatured: false,
    mediaLinks: [
      {
        kind: 'external',
        label: 'Play Live 3-Dial Puzzle',
        url: '/chromalock/play/index.html',
        embedUrl: '/chromalock/play/index.html',
      },
      {
        kind: 'external',
        label: 'Interactive Game Showcase',
        url: '/chromalock/index.html',
        embedUrl: '/chromalock/index.html',
      },
      {
        kind: 'external',
        label: 'Game & Living Design System',
        url: '/chromalock/design-doc.html',
        embedUrl: '/chromalock/design-doc.html',
      },
    ],
  },
  {
    id: 'edge-runner',
    slug: 'edge-runner',
    aliases: ['edge-runner.html'],
    discipline: 'game-design',
    title: 'Edge Runner',
    category: 'Arcade Action & Level Flow · 2023',
    year: '2023',
    description:
      'Fast side-scrolling parkour runner built in Unity around jump timing, speed ramps, and quick obstacle reads.',
    overview:
      'Edge Runner is a Unity parkour prototype focused on jump timing, clear obstacle spacing, and fast restarts playable on Itch.io.',
    role: 'Game & Level Designer',
    contribution: [
      'Designed repeating obstacle patterns and speed-up difficulty stages.',
      'Tuned jump arcs, ledge forgiveness, and landing feel for crisp arcade controls.',
    ],
    designObjectives: [
      'Keep high-speed runs feeling fair with zero surprise blind hits.',
    ],
    gameplaySystems: [
      'Momentum Jumps & Obstacle Spacing',
      'Gradual Speed & Hazard Ramp',
    ],
    designDecisions: [
      'Color-coded obstacle shapes by the move needed to clear them so players react out of the corner of their eye.',
    ],
    tools: ['Unity', 'C#', 'Level Pacing', 'Playtest Tuning'],
    screenshots: [
      {
        src: '/assets/portfolio/edge-runner.png',
        caption: 'Edge Runner · parkour pacing and arcade run loop',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/edge-runner/slide-01.png',
        caption: 'Run movement loop and obstacle rhythm',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/edge-runner/slide-02.png',
        caption: 'Jump height tuning and early obstacle warnings',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/edge-runner/slide-03.png',
        caption: 'Level section pacing and speed ramp',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/edge-runner/slide-04.png',
        caption: 'HUD feedback and instant restart flow',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/edge-runner/slide-06.png',
        caption: 'Playable Unity build and test run notes',
        metricLabel: 'SLIDE 05',
      },
    ],
    thumbnail: '/assets/portfolio/edge-runner.png',
    url: `${PORTFOLIO_BASE_URL}/edge-runner.html`,
    accentColor: '#0C636A',
    tags: ['Traversal Flow', 'Arcade Action', 'Level Design'],
    isPrimaryFeatured: false,
    mediaLinks: [
      {
        kind: 'youtube',
        label: 'Watch Gameplay Video',
        url: 'https://www.youtube.com/watch?v=UVrzsGultCc',
        embedUrl: 'https://www.youtube.com/embed/UVrzsGultCc',
      },
      {
        kind: 'itch',
        label: 'Play on Itch.io',
        url: 'https://deendinesh.itch.io/',
        embedUrl:
          'https://itch.io/embed/1981221?border_width=0&fg_color=9e2835&link_color=327345',
      },
    ],
  },
  {
    id: 'edge-runner-20',
    slug: 'edge-runner-20',
    aliases: ['edge-runner-2.0', 'edge-runner-20.html'],
    discipline: 'game-design',
    title: 'Edge Runner 2.0',
    category: 'Isometric Game Prototype · 2023',
    year: '2023',
    description:
      'Isometric runner sequel adding lane dodging, angled 3D cameras, ground drop shadows, and modular track pieces.',
    overview:
      'Building on the first Edge Runner game, Edge Runner 2.0 shifts into an angled 3D isometric camera with multi-lane dodging, crisp landing shadows, and escalating obstacle waves.',
    role: 'Game & Level Designer',
    contribution: [
      'Adapted side-scrolling runner movement into a three-lane 3D isometric view with clear depth cues.',
      'Built modular track pieces and tuned speed waves across playtest builds.',
    ],
    designObjectives: [
      'Make jump landings easy to read cleanly from an angled 3D camera.',
    ],
    gameplaySystems: [
      'Three-Lane Isometric Runner Controls',
      'Snap-Together Modular Track Chunks',
      'Drop-Shadow Jump Landing Markers',
    ],
    designDecisions: [
      'Added dark ground drop shadows and bright rim light on platforms so players never misjudge where they will land.',
    ],
    tools: ['Unity', 'Blender', 'Isometric Level Design', 'Playtesting'],
    screenshots: [
      {
        src: '/assets/portfolio/edge-runner-20.png',
        caption: 'Edge Runner 2.0 · angled 3D isometric runner',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/edge-runner-20/slide-01.png',
        caption: 'Isometric depth cues and jump readability',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/edge-runner-20/slide-02.png',
        caption: 'Modular track chunks and lane switches',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/edge-runner-20/slide-03.png',
        caption: 'Obstacle waves and pace curve',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/edge-runner-20/slide-04.png',
        caption: 'Visual contrast and color separation',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/edge-runner-20/slide-06.png',
        caption: 'Live Unity gameplay and HUD layout',
        metricLabel: 'SLIDE 05',
      },
    ],
    thumbnail: '/assets/portfolio/edge-runner-20.png',
    url: `${PORTFOLIO_BASE_URL}/edge-runner-20.html`,
    accentColor: '#F59E0B',
    tags: ['Isometric', 'Traversal', 'Unity Prototype'],
    isPrimaryFeatured: false,
    mediaLinks: [
      {
        kind: 'youtube',
        label: 'Watch Edge Runner 2.0 Gameplay',
        url: 'https://www.youtube.com/watch?v=N8YZhP6rKuE',
        embedUrl: 'https://www.youtube.com/embed/N8YZhP6rKuE',
      },
      {
        kind: 'itch',
        label: 'Play on Itch.io',
        url: 'https://deendinesh.itch.io/',
        embedUrl: 'https://itch.io/embed/1981277',
      },
    ],
  },
  {
    id: 'octophase',
    slug: 'octophase',
    aliases: ['octophase.html'],
    discipline: 'game-design',
    title: 'OctoPhase',
    category: 'Experimental Systems · 2023',
    year: '2023',
    description:
      'Puzzle-action prototype where a single toggle flips platform colors and hazards mid-jump.',
    overview:
      'OctoPhase is a timing-based puzzle platformer where players flip between two world states mid-run to make platforms solid or phase safely past hazards.',
    role: 'Game Systems Designer',
    contribution: [
      'Built the two-state phase switch rules and synced moving hazards to the beat.',
      'Reworked level difficulty step-by-step using quick playtest runs.',
    ],
    designObjectives: [
      'Get real mechanical depth from a single phase-flip button.',
    ],
    gameplaySystems: [
      'Two-State Phase Flip Controls',
      'Synced Platform & Hazard Timing',
    ],
    designDecisions: [
      'Tied each phase state to a bright color shift and sound cue so players anticipate upcoming flips right away.',
    ],
    tools: ['Unity', 'Rapid Prototyping', 'Level Pacing'],
    screenshots: [
      {
        src: '/assets/portfolio/octophase.png',
        caption: 'OctoPhase · phase-flipping platformer systems',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/octophase/slide-01.png',
        caption: 'Two-state phase flip concept and rules',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/octophase/slide-02.png',
        caption: 'Hazard timing and platform sync',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/octophase/slide-03.png',
        caption: 'Level order and challenge progression',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/octophase/slide-04.png',
        caption: 'Color coding and visual state feedback',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/octophase/slide-05.png',
        caption: 'Playtest fixes and landing timing',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/octophase/slide-06.png',
        caption: 'Playable build and rules overview',
        metricLabel: 'SLIDE 06',
      },
    ],
    thumbnail: '/assets/portfolio/octophase.png',
    url: `${PORTFOLIO_BASE_URL}/octophase.html`,
    accentColor: '#89917A',
    tags: ['State Machines', 'Arcade Mechanics', 'Prototyping'],
    isPrimaryFeatured: false,
    mediaLinks: [
      {
        kind: 'youtube',
        label: 'Watch OctoPhase Gameplay',
        url: 'https://www.youtube.com/watch?v=yk6ZMQdM-6M',
        embedUrl: 'https://www.youtube.com/embed/yk6ZMQdM-6M',
      },
      {
        kind: 'itch',
        label: 'Play on Itch.io',
        url: 'https://deendinesh.itch.io/',
        embedUrl:
          'https://itch.io/embed/2035189?border_width=0&bg_color=000000&fg_color=ffffff&link_color=00989c&border_color=000000',
      },
    ],
  },
  {
    id: 'pothole-project',
    slug: 'pothole-project',
    aliases: ['pothole-project.html'],
    discipline: 'game-design',
    title: 'Pothole Project',
    category: 'Civic & Serious Game Design · 2024',
    year: '2024',
    description:
      'Arcade road-dodge concept turning everyday city pothole dodging into split-second lane risk and speed choices.',
    overview:
      'Pothole Project turns everyday city commute hazards into a focused systems study balancing fast steering, lane risk, and wry civic commentary.',
    role: 'Game & Systems Designer',
    contribution: [
      'Set up hazard-dodge rules, vehicle steering feel, and tougher city street stages.',
      'Designed bold pothole silhouettes and punchy hit feedback.',
    ],
    designObjectives: [
      'Make split-second lane dodges easy to read and satisfying to nail.',
    ],
    gameplaySystems: [
      'Street Hazard Spawning & Early Warning Signs',
      'Risk-Reward Lane Speed Bonus',
    ],
    designDecisions: [
      'Used sharp dark-vs-bright road contrast so upcoming potholes pop early enough for players to swerve or brake.',
    ],
    tools: ['Unity', 'Figma', 'Systems Prototyping'],
    screenshots: [
      {
        src: '/assets/portfolio/pothole-project.png',
        caption: 'Pothole Project · city road hazard dodging',
        metricLabel: 'COVER ART',
      },
    ],
    thumbnail: '/assets/portfolio/pothole-project.png',
    url: `${PORTFOLIO_BASE_URL}/pothole-project.html`,
    accentColor: '#6E4F37',
    tags: ['Serious Game', 'Systems Design', 'UX Readability'],
    isPrimaryFeatured: false,
  },
  {
    id: 'skip-conquer',
    slug: 'skip-conquer',
    aliases: ['skip-conquer.html'],
    discipline: 'game-design',
    title: 'Skip & Conquer',
    category: 'Tactical Board & Tile Systems · 2023',
    year: '2023',
    description:
      'Turn-based board game prototype focused on leap-capture chains and holding center squares.',
    overview:
      'Skip & Conquer turns board adjacency rules and leap captures from paper prototypes into quick turn-based digital matches.',
    role: 'Game Systems Designer',
    contribution: [
      'Wrote the neighbor-tile, jump-capture, and win-score rules.',
      'Playtested board shapes on paper to stop opening turns from locking up.',
    ],
    designObjectives: [
      'Spark multi-jump chain moves out of just a couple simple movement rules.',
    ],
    gameplaySystems: [
      'Chain-Jump Capture Rules',
      'Board Square Control Scoring',
    ],
    designDecisions: [
      'Added high-value bonus squares in the middle of the board to pull players into direct clashes early.',
    ],
    tools: ['Unity', 'Paper Prototyping', 'Systems Balancing'],
    screenshots: [
      {
        src: '/assets/portfolio/skip-conquer.png',
        caption: 'Skip & Conquer · turn-based tile capture game',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/skip-conquer/slide-01.png',
        caption: 'Board layout and core jump-capture rules',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/skip-conquer/slide-02.png',
        caption: 'Paper board playtests and rule tweaks',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/skip-conquer/slide-03.png',
        caption: 'Chain-jump combos and board control',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/skip-conquer/slide-04.png',
        caption: 'Tile color states and board readability',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/skip-conquer/slide-05.png',
        caption: 'Playtest notes and opening-turn balance fixes',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/skip-conquer/slide-06.png',
        caption: 'Digital Unity board and final build',
        metricLabel: 'SLIDE 06',
      },
    ],
    thumbnail: '/assets/portfolio/skip-conquer.png',
    url: `${PORTFOLIO_BASE_URL}/skip-conquer.html`,
    accentColor: '#89917A',
    tags: ['Turn-Based Strategy', 'Rule Design', 'Paper Prototyping'],
    isPrimaryFeatured: false,
  },
  {
    id: 'zombie-crossing',
    slug: 'zombie-crossing',
    aliases: ['zombie-crossing.html'],
    discipline: 'game-design',
    title: 'Zombie Crossing',
    category: 'Arcade Survival & Crowd Pacing · 2023',
    year: '2023',
    description:
      'Arcade lane-crossing survival game where players thread through staggered waves of moving zombie crowds.',
    overview:
      'Zombie Crossing blends classic lane-crossing timing with zombie crowd waves, rising speeds, and quick one-tap restarts on Itch.io.',
    role: 'Game & Level Designer',
    contribution: [
      'Tuned zombie lane speeds, safe stopping gaps, and spawn timing.',
      'Built playable Unity builds and published web demos on Itch.io.',
    ],
    designObjectives: [
      'Keep busy lanes clear at a glance so players always see why a crossing failed.',
    ],
    gameplaySystems: [
      'Multi-Speed Zombie Lane Spawner',
      'Grid-Snapped Dash & Safe-Gap Timing',
    ],
    designDecisions: [
      'Varied zombie walk speeds from lane to lane so safe gaps naturally open and close in rhythm.',
    ],
    tools: ['Unity', 'C#', 'Level Pacing', 'Itch.io'],
    screenshots: [
      {
        src: '/assets/portfolio/zombie-crossing.png',
        caption: 'Zombie Crossing · arcade lane survival game',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/zombie-crossing/slide-01.png',
        caption: 'Crossing loop and lane gap timing',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/zombie-crossing/slide-02.png',
        caption: 'Zombie types and walking speed bands',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/zombie-crossing/slide-03.png',
        caption: 'Road layouts and safe rest pockets',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/zombie-crossing/slide-04.png',
        caption: 'Character shapes and readable silhouettes',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/zombie-crossing/slide-05.png',
        caption: 'Playtest speed tweaks and wave balance',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/zombie-crossing/slide-06.png',
        caption: 'Playable Unity build and score HUD',
        metricLabel: 'SLIDE 06',
      },
    ],
    thumbnail: '/assets/portfolio/zombie-crossing.png',
    url: `${PORTFOLIO_BASE_URL}/zombie-crossing.html`,
    accentColor: '#22C55E',
    tags: ['Arcade Survival', 'Timing Mechanics', 'Unity Prototype'],
    isPrimaryFeatured: false,
    mediaLinks: [
      {
        kind: 'youtube',
        label: 'Watch Zombie Crossing Gameplay',
        url: 'https://www.youtube.com/watch?v=X9U_SiJyRAA',
        embedUrl: 'https://www.youtube.com/embed/X9U_SiJyRAA',
      },
      {
        kind: 'itch',
        label: 'Play on Itch.io',
        url: 'https://deendinesh.itch.io/',
        embedUrl:
          'https://itch.io/embed/2274865?border_width=0&bg_color=cadbbd&fg_color=5f8643&link_color=ffffff',
      },
    ],
  },
  {
    id: 'marvel-snap-deconstruction',
    slug: 'marvel-snap-deconstruction',
    aliases: ['marvel-snap-deconstruction.html'],
    discipline: 'game-design',
    title: 'Marvel Snap Deconstruction',
    category: 'Systems & Economy Analysis · 2023',
    year: '2023',
    description:
      'Game design deconstruction of Marvel Snap covering its 6-turn energy curve, cube doubling bets, 3 locations, and card progression.',
    overview:
      'This breakdown studies how Marvel Snap packs full card-game tension into 3-minute matches using simultaneous turns, random location rules, and the poker-style Snap cube wager.',
    role: 'Game Systems Analyst',
    contribution: [
      'Broken down how Marvel Snap uses its 6-turn energy curve and 3 locations to pace matches.',
      'Studied the risk and reward loop behind raising stakes from 1 to 8 cubes.',
      'Mapped the Collection Level track and how players earn new cards and tokens.',
    ],
    designObjectives: [
      'Explain how random 3-location effects stop one top deck from solving every game.',
      'Show how simultaneous turns keep mobile matches brisk with zero dead wait time.',
    ],
    gameplaySystems: [
      '6-Turn Energy Curve & Simultaneous Card Reveals',
      'Three-Location Board Rule Modifiers',
      'Cube Doubling Stakes & Retreat Economy',
    ],
    designDecisions: [
      'Showed how retreating for a 1-cube loss turns bluffing and hidden cards into core ladder skills.',
    ],
    tools: ['Systems Modelling', 'Probability Sheets', 'UX Flow Mapping'],
    screenshots: [
      {
        src: '/assets/portfolio/marvel-snap.png',
        caption: 'Marvel Snap · game systems and economy breakdown',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/marvel-snap-deconstruction/slide-01.png',
        caption: '6-turn energy curve and 3-minute match pacing',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/marvel-snap-deconstruction/slide-02.png',
        caption: 'Three-location rules and card combo effects',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/marvel-snap-deconstruction/slide-03.png',
        caption: 'Cube doubling stakes and bluff timing',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/marvel-snap-deconstruction/slide-04.png',
        caption: 'Collection track and card unlock pacing',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/marvel-snap-deconstruction/slide-05.png',
        caption: 'Mobile UX flow and simultaneous turn clarity',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/marvel-snap-deconstruction/slide-06.png',
        caption: 'Design lessons for fast mobile card games',
        metricLabel: 'SLIDE 06',
      },
    ],
    thumbnail: '/assets/portfolio/marvel-snap.png',
    url: `${PORTFOLIO_BASE_URL}/marvel-snap-deconstruction.html`,
    accentColor: '#89917A',
    tags: ['Systems Analysis', 'Card Economy', 'Mobile UX'],
    isPrimaryFeatured: false,
  },
  {
    id: 'solace-in-solitude',
    slug: 'solace-in-solitude',
    aliases: ['solace-in-solitude.html'],
    discipline: 'game-design',
    title: 'Solace in Solitude',
    category: 'Atmospheric Level & Narrative · 2024',
    year: '2024',
    description:
      'Quiet exploration prototype guiding the player through giant spaces using light openings, shadow contrast, and piano music.',
    overview:
      'Solace in Solitude is an atmospheric exploration prototype built around light-guided navigation, towering structural scale, and minimalist piano notes instead of HUD markers.',
    role: 'Game & Level Designer',
    contribution: [
      'Used light shafts, open doorways, and shadow contrast to guide players naturally without UI arrows.',
      'Recorded simple piano melodies timed to open vistas and camera reveals.',
    ],
    designObjectives: [
      'Lead players forward using light, silhouette, and sound rather than screen markers.',
    ],
    gameplaySystems: [
      'Light-Guided Pathing Without Waypoints',
      'Timed Camera Vista Triggers',
      'Interactive Piano & Wind Audio',
    ],
    designDecisions: [
      'Placed warm horizon openings at the ends of narrow stone corridors so curiosity pulls the player forward naturally.',
    ],
    tools: ['Unreal Engine', 'Lighting Design', 'MIDI Piano'],
    screenshots: [
      {
        src: '/assets/portfolio/solace-in-solitude.png',
        caption: 'Solace in Solitude · quiet exploration prototype',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/solace-in-solitude/slide-01.png',
        caption: 'Light-guided paths without HUD waypoints',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/solace-in-solitude/slide-02.png',
        caption: 'Giant stone structures and shadow mood',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/solace-in-solitude/slide-03.png',
        caption: 'Walk pacing and camera reveal points',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/solace-in-solitude/slide-04.png',
        caption: 'Environmental storytelling and quiet pacing',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/solace-in-solitude/slide-05.png',
        caption: 'Piano motif timing with room reveals',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/solace-in-solitude/slide-06.png',
        caption: 'Real-time lighting captures in Unreal Engine',
        metricLabel: 'SLIDE 06',
      },
    ],
    thumbnail: '/assets/portfolio/solace-in-solitude.png',
    url: `${PORTFOLIO_BASE_URL}/solace-in-solitude.html`,
    accentColor: '#E5C99C',
    tags: ['Environmental Storytelling', 'Level Pacing', 'Audio Direction'],
    isPrimaryFeatured: false,
  },
  {
    id: 'unearthed-secrets',
    slug: 'unearthed-secrets',
    aliases: ['unearthed-secrets.html'],
    discipline: 'game-design',
    title: 'Unearthed Secrets',
    category: '3D Environment & Puzzle Design · 2023',
    year: '2023',
    description:
      'Modular ancient temple kit, relic props, and sightline puzzle rooms built for Unreal Engine exploration.',
    overview:
      'Unearthed Secrets explores modular temple building pieces, spatial puzzle chambers, and environmental clues that teach room mechanics naturally.',
    role: '3D Level & Prop Designer',
    contribution: [
      'Modeled modular temple stone pieces in Maya and 3ds Max and assembled connected puzzle rooms.',
      'Built line-of-sight alignment puzzles and clear relic interact prompts.',
    ],
    designObjectives: [
      'Teach puzzle logic directly through room layout before introducing multi-step combinations.',
    ],
    gameplaySystems: [
      'Snap-Together Modular Temple Kit',
      'Sightline Alignment & Relic Puzzles',
    ],
    designDecisions: [
      'Framed each room entrance so the player immediately spots the locked doorway before exploring side mechanism rooms.',
    ],
    tools: ['Unreal Engine', 'Maya', '3ds Max'],
    screenshots: [
      {
        src: '/assets/portfolio/unearthed-secrets.png',
        caption: 'Unearthed Secrets · 3D temple kit and puzzle rooms',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/unearthed-secrets/slide-01.png',
        caption: 'Modular stone kit and early room blockout',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/unearthed-secrets/slide-02.png',
        caption: 'Sanctum doorway framing and side puzzle rooms',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/unearthed-secrets/slide-03.png',
        caption: 'Relic props and interactive clue placement',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/unearthed-secrets/slide-04.png',
        caption: 'Torch lighting mood and final chamber look',
        metricLabel: 'SLIDE 04',
      },
    ],
    thumbnail: '/assets/portfolio/unearthed-secrets.png',
    url: `${PORTFOLIO_BASE_URL}/unearthed-secrets.html`,
    accentColor: '#626B52',
    tags: ['3D Blockouts', 'Puzzle Design', 'Modular Kits'],
    isPrimaryFeatured: false,
  },
  {
    id: 'ancient-recall',
    slug: 'ancient-recall',
    aliases: ['ancient-recall.html'],
    discipline: 'game-design',
    title: 'Ancient Recall',
    category: 'Memory Puzzle & Adventure Prototype · 2023',
    year: '2023',
    description:
      'Archaeological symbol-matching puzzle game pairing escalating sequence memory rounds with carved ruin UI.',
    overview:
      'Ancient Recall turns sequence memory puzzles into a brisk glyph-decoding game with carved stone UI and playable builds on Itch.io.',
    role: 'Game & Systems Designer',
    contribution: [
      'Designed rising symbol-sequence rounds, streak multipliers, and stone-framed puzzle screens.',
      'Balanced round timers and visual feedback cues for the web and desktop Itch.io release.',
    ],
    designObjectives: [
      'Give classic pattern matching the feel of cracking ancient temple locks against the clock.',
    ],
    gameplaySystems: [
      'Step-Up Glyph Sequence Memory',
      'Countdown Timer & Streak Score Multipliers',
    ],
    designDecisions: [
      'Gave each glyph a sharp shape and distinct glow color so players tell symbols apart fast under time pressure.',
    ],
    tools: ['Unity', 'UI/UX Design', 'Itch.io'],
    screenshots: [
      {
        src: '/assets/portfolio/ancient-recall.png',
        caption: 'Ancient Recall · glyph memory puzzle game',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/ancient-recall/slide-01.png',
        caption: 'Ruin theme and carved glyph icon set',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/ancient-recall/slide-02.png',
        caption: 'Pattern recall loop and level ramp',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/ancient-recall/slide-03.png',
        caption: 'Tile press states and match feedback',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/ancient-recall/slide-04.png',
        caption: 'Carved stone HUD layout and framing',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/ancient-recall/slide-05.png',
        caption: 'Timer tiers and streak multiplier tuning',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/ancient-recall/slide-06.png',
        caption: 'Playable Itch.io build screens',
        metricLabel: 'SLIDE 06',
      },
    ],
    thumbnail: '/assets/portfolio/ancient-recall.png',
    url: `${PORTFOLIO_BASE_URL}/ancient-recall.html`,
    accentColor: '#E84600',
    tags: ['Puzzle Design', 'Memory Mechanics', 'Itch.io Release'],
    isPrimaryFeatured: false,
    mediaLinks: [
      {
        kind: 'itch',
        label: 'Play Ancient Recall on Itch.io',
        url: 'https://deendinesh.itch.io/',
        embedUrl:
          'https://itch.io/embed/2290861?bg_color=e84600&fg_color=ffffff&link_color=73ebee',
      },
    ],
  },
];

/**
 * Complete Visual Design project archive from deendesigns.in/visual-design.html
 */
export const visualDesignProjects: PortfolioProject[] = [
  {
    id: 'double-stats',
    slug: 'double-stats',
    aliases: ['double-stats.html', 'double-stats/showcase/index.html'],
    discipline: 'visual-design',
    title: 'Double Stats',
    category: 'UI / UX Case Study & Design System · 2026',
    year: '2026',
    description:
      'UI/UX product design and design system for an offline-first doubles badminton tracker with radial shot logging, voice scoring, and partner chemistry webs.',
    overview:
      'Double Stats turns casual and competitive doubles badminton sessions into scannable post-match recaps. Built to work one-handed right beside the court, it pairs sunny Court Daylight and Arena Night themes with 4 color-blind modes and animated charts for match momentum, partner chemistry, and rivalries.',
    role: 'Product Designer, UI/UX Systems & Visual Designer',
    contribution: [
      'Built a dual daylight and night color system with dedicated overrides for Protanopia, Deuteranopia, Tritanopia, and High-Contrast visibility.',
      'Designed the one-handed radial match logging wheel, hands-free voice logger, and offline-first sync workflow.',
      'Created custom data visuals including the Chemistry Web partner graph, 12-hour Rivalry Clock Ring, and 3-column podium rankings.',
      'Put together a two-page interactive showcase and living design guide comparing 390px phone, 768px tablet, and laptop views.',
    ],
    designObjectives: [
      'Let players log scores and shots in under 1.5 seconds with one thumb while holding a racket.',
      'Keep every status color, chart line, and match badge readable across all 4 color-blind viewing modes.',
      'Turn multi-match win/loss history into shareable, playful recaps instead of dry spreadsheets.',
    ],
    gameplaySystems: [
      'Radial Shot & Point Logging Wheel',
      'Hands-Free Courtside Voice Match Logger',
      'Chemistry Web Partner Synergy Visualization',
      'Rivalry Clock Ring & Podium Rankings',
    ],
    designDecisions: [
      'Used Barlow Semi Condensed and Bebas Neue tabular numbers so rapid courtside score updates never jitter sideways.',
      'Swapped dense tables for clean bento summary cards, sparklines, and bright Volt Lime highlights over dark slate.',
      'Separated background surfaces from win/loss indicator colors so theme switches and color-blind modes never hurt contrast.',
    ],
    tools: [
      'Figma',
      'CSS Color System',
      'HTML / SVG Motion',
      'Accessibility Audits',
      'Android Mobile UI',
    ],
    screenshots: [
      {
        src: '/assets/case-studies/double-stats/cover.png',
        caption: 'Double Stats · courtside doubles tracker and design system',
        metricLabel: 'FEATURED COVER',
      },
      {
        src: '/assets/case-studies/double-stats/match-logging-wheel.png',
        caption: 'One-handed radial match wheel and rally score controls',
        metricLabel: 'COURTSIDE UX',
      },
      {
        src: '/assets/case-studies/double-stats/voice-recording.png',
        caption: 'Hands-free voice score entry and word check feedback',
        metricLabel: 'VOICE LOGGER',
      },
      {
        src: '/assets/case-studies/double-stats/chemistry-web.png',
        caption: 'Partner Synergy Graph & Doubles Chemistry Network',
        metricLabel: 'CHEMISTRY WEB',
      },
      {
        src: '/assets/case-studies/double-stats/rivalry-clock-ring.png',
        caption: '12-hour Rivalry Clock Ring and head-to-head match history',
        metricLabel: 'RIVALRY CLOCK',
      },
      {
        src: '/assets/case-studies/double-stats/summaries-wrapped.png',
        caption: 'Shareable Season Wrapped and match summary cards',
        metricLabel: 'SUMMARIES',
      },
    ],
    thumbnail: '/assets/portfolio/double-stats.png',
    url: '/double-stats/showcase/index.html',
    accentColor: '#16A34A',
    tags: [
      'UI/UX Case Study',
      'Design System',
      'Data Visualization',
      'Mobile Product',
    ],
    isPrimaryFeatured: true,
    behanceId: 'behance-double-stats',
    mediaLinks: [
      {
        kind: 'external',
        label: 'Interactive Case Study',
        url: '/double-stats/showcase/index.html',
        embedUrl: '/double-stats/showcase/index.html',
      },
      {
        kind: 'external',
        label: 'Living Design System Doc',
        url: '/double-stats/showcase/design-doc.html',
      },
    ],
    systemLoop: [
      {
        code: 'CAPTURE',
        title: 'One-Handed Radial & Voice Logging',
        detail:
          'Log point winners, errors, and court events between rallies offline right beside the court.',
      },
      {
        code: 'ANALYZE',
        title: 'Chemistry Web & Rivalry Ring',
        detail:
          'Surface partner win-rate synergies, momentum swings, and recurring head-to-head matchups.',
      },
      {
        code: 'ADAPT',
        title: 'Daylight, Night & 4 Color-Blind Modes',
        detail:
          'Shared CSS color variables switch Court Daylight, Arena Night, and 4 color-blind modes live.',
      },
    ],
    metricsNote:
      '2-page interactive UX case study + 32-color daylight & night system verified at 390px phone, 768px tablet, and desktop captures.',
  },
  {
    id: 'digital-game-design',
    slug: 'digital-game-design',
    aliases: ['digital-game-design.html', 'digital-game-design/index.html'],
    discipline: 'visual-design',
    title: 'Digital Game Design',
    category: 'Brand Identity & Motion System · 2026',
    year: '2026',
    description:
      'Brand identity and motion system for Digital Game Design at NID India, pairing a modular controller mark with high-contrast lime and blue surfaces, snap motion, and custom patterns.',
    overview:
      'Built for the Digital Game Design discipline at the National Institute of Design (NID India), this project turns a three-part controller mark into a full brand system spanning colorways, a motion showcase film, repeating surface patterns, event posters, and an interactive web page.',
    role: 'Brand Designer, Motion Director & Frontend Engineer',
    contribution: [
      'Built the three-part DGD logo on a clean geometric grid with simplified small-scale cuts for favicons and badges.',
      'Directed a 30-second brand film and 7-second logo sting built around magnetic snap motion, button presses, and music-timed cuts.',
      'Created three repeating SVG pattern families along with bold typography templates for game jams and showcases.',
      'Built the interactive responsive web presentation and automated the animated GIF and slide export workflow.',
    ],
    designObjectives: [
      'Keep the mark recognizable from large broadcast screens all the way down to small app icons.',
      'Balance dark navy screens with bright lime and blue accents so type and controls stay easy to read.',
      'Carry the tactile snap of handheld game controls directly into motion timing and poster layouts.',
    ],
    gameplaySystems: [
      'Geometric Grid & Small-Scale Icon Cuts',
      'Magnetic Rail Snap & Button Press Motion',
      'Six Brand Colorways & NID Institutional Lockups',
      'Repeating Surface Patterns & Event Posters',
    ],
    designDecisions: [
      'Anchored dark screens in deep navy while keeping bright lime and cobalt blue strictly for focus highlights, callouts, and motion hits.',
      'Built every pattern animation as a continuous loop so web playback and exported GIFs run smoothly without jumps.',
      'Framed the showcase site as edge-to-edge full-screen stages with autoplay muted videos and a single unmute button.',
    ],
    tools: [
      'Remotion',
      'Adobe Illustrator',
      'FFmpeg',
      'SVG Motion Systems',
      'HTML / CSS / JS',
    ],
    screenshots: [
      {
        src: '/assets/case-studies/digital-game-design/cover.png',
        caption: 'Digital Game Design, modular identity mark and colorways',
        metricLabel: 'FEATURED COVER',
      },
      {
        src: '/assets/case-studies/digital-game-design/kf_01_00_01_4.png',
        caption: '00:01.4 · Blueprint Grid & Mark Outline',
        metricLabel: 'GRID SYSTEM',
      },
      {
        src: '/assets/case-studies/digital-game-design/kf_02_00_03_2.png',
        caption: '00:03.2 · Magnetic Side-Rail Snap',
        metricLabel: 'SNAP MOTION',
      },
      {
        src: '/assets/case-studies/digital-game-design/kf_04_00_10_4.png',
        caption: '00:10.4 · Controller D-Pad & Button Press Sequence',
        metricLabel: 'INPUT MOTION',
      },
      {
        src: '/assets/case-studies/digital-game-design/kf_05_00_15_8.png',
        caption: '00:15.8 · Six Official Brand Colorways',
        metricLabel: 'COLORWAYS',
      },
      {
        src: '/assets/case-studies/digital-game-design/kf_06_00_20_6.png',
        caption: '00:20.6 · 48HR Game Jam Posters & Broadsides',
        metricLabel: 'BROADSIDES',
      },
      {
        src: '/assets/case-studies/digital-game-design/kf_07_00_24_2.png',
        caption: '00:24.2 · Play & Control Repeating Pattern',
        metricLabel: 'PATTERNS',
      },
      {
        src: '/assets/case-studies/digital-game-design/kf_logo_reveal.png',
        caption: 'Logo Reveal Sting · Institutional Lockup (NID India)',
        metricLabel: 'LOGO REVEAL',
      },
    ],
    thumbnail: '/assets/portfolio/digital-game-design.png',
    url: '/digital-game-design/index.html',
    accentColor: '#3680FF',
    tags: [
      'Brand Identity',
      'Motion Graphics',
      'Design System',
      'NID India',
    ],
    isPrimaryFeatured: true,
    behanceId: 'behance-184620287',
    mediaLinks: [
      {
        kind: 'external',
        label: 'Interactive Identity Showcase',
        url: '/digital-game-design/index.html',
        embedUrl: '/digital-game-design/index.html',
      },
      {
        kind: 'external',
        label: 'View on Behance',
        url: 'https://www.behance.net/gallery/184620287/Digital-Game-Design-Logo',
      },
    ],
    systemLoop: [
      {
        code: '01',
        title: 'Grid Construction',
        detail:
          'Clean geometric proportions align the chamfered side grips and central letterform across every scale.',
      },
      {
        code: '02',
        title: 'Tactile Snap Motion',
        detail:
          'Side rails lock inward with subtle recoil followed by sequenced D-pad and button presses.',
      },
      {
        code: '03',
        title: 'Patterns & Print',
        detail:
          'Three repeating geometric patterns and bold display typography carry across posters, signage, and web.',
      },
    ],
    metricsNote:
      '2 motion films (showcase reel + logo sting at 60fps) · 6 brand colorways · 3 repeating pattern families · NID India.',
  },
  {
    id: 'co-stargaze',
    slug: 'co-stargaze',
    aliases: ['co-stargaze.html', 'co-stargaze/index.html'],
    discipline: 'visual-design',
    title: 'Co-starGaze (Shared Night Sky)',
    category: 'UI / UX Case Study & 3D Web App · 2026',
    year: '2026',
    description:
      'Real-time 3D collaborative planetarium pairing astronomical coordinate sync over WebSockets with frosted-glass controls on a true-black sky.',
    overview:
      'Co-starGaze gives long-distance friends a shared sky backed by real geometry. When a host opens a 6-character room code and selects a star or constellation, their exact azimuth, altitude, FOV, time warp, location, and Bortle darkness sync live to connected observers.',
    role: 'Product Designer, UI Systems & Full-Stack Engineer',
    contribution: [
      'Designed the true-black planetarium interface with translucent glass sheets, 28px blurs, and tabular astronomical coordinates.',
      'Built the WebGL sky dome rendering a binary catalogue of 9,110 stars alongside live Milky Way, Moon phase, and twilight stages.',
      'Architected an Express and WebSocket sync room supporting host camera lock, Show Everyone beacons, and 0x to 3600x time warp.',
      'Authored the interactive showcase and living design system document detailing glass surfaces, twilight ramps, and auto-hiding HUD timing.',
    ],
    designObjectives: [
      'Keep UI chrome invisible while stargazing so stars, nebula depth, and horizon silhouettes own 90% of the viewport.',
      'Surface exact sky parity between host and participant devices across desktop browsers and phones.',
      'Prevent rapid coordinate updates from trembling horizontally using strict tabular numerals.',
    ],
    gameplaySystems: [
      'WebSocket Shared Sky Room Protocol (/ws)',
      '9,110-Star Binary WebGL Dome & Bortle 1-9 Extinction',
      'Auto-Hiding Frosted HUD & Show Everyone Beacon',
      '5 Twilight Atmospheres & 5 Horizon Presets',
    ],
    designDecisions: [
      'Used pure black backgrounds with subtle half-pixel borders and vibrant blue/green sync pills so controls sit cleanly above faint stars.',
      'Replaced crowded toolbars with a floating compass ribbon and collapsible inspector sheets that fade out when idle.',
      'Paired host-to-guest viewport illustrations with interactive sync controls in the case study to show multi-device parity at a glance.',
    ],
    systemLoop: [
      {
        code: 'SKY ENGINE',
        title: '9,110 Stars & Solar System Math',
        detail: 'Compute real local alt/az positions from observer latitude, longitude, time warp, and Bortle class.',
      },
      {
        code: 'LIVE SYNC',
        title: '6-Character WebSocket Room',
        detail: 'Broadcast host azimuth, altitude, FOV, and selected object to every guest viewport in real time.',
      },
      {
        code: 'BEACON',
        title: 'Show Everyone Camera Snap',
        detail: 'Jump connected friends onto a shared target constellation or star card with one tap.',
      },
    ],
    metricsNote:
      '9,110 stars (164 named) · 8 time warp speeds · Bortle 1 to 9 simulator · Interactive showcase & design system doc.',
    tools: [
      'React',
      'Three.js',
      'TypeScript',
      'Tailwind CSS',
      'WebSockets',
    ],
    screenshots: [
      {
        src: '/assets/case-studies/co-stargaze/cover.png',
        caption: 'Co-starGaze · collaborative 3D night sky planetarium',
        metricLabel: 'CASE STUDY COVER',
      },
      {
        src: '/assets/case-studies/co-stargaze/01-hero-desktop-1440x900.png',
        caption: 'Full-bleed 3D night sky desktop view with Sirius object card',
        metricLabel: 'DESKTOP SKY',
      },
      {
        src: '/assets/case-studies/co-stargaze/03-shared-sky-host-desktop.png',
        caption: 'Host room session framing target constellation and sync badge',
        metricLabel: 'HOST SYNC',
      },
      {
        src: '/assets/case-studies/co-stargaze/04-shared-sky-guest-mobile.png',
        caption: 'Connected mobile observer receiving identical sky framing',
        metricLabel: 'MOBILE GUEST',
      },
      {
        src: '/assets/case-studies/co-stargaze/05-settings-bortle-horizon.png',
        caption: 'Frosted settings sheet with Bortle darkness slider and horizon selector',
        metricLabel: 'HUD & BORTLE',
      },
      {
        src: '/assets/case-studies/co-stargaze/07-twilight-civil-palms.png',
        caption: 'Civil twilight atmospheric gradient paired with horizon silhouette',
        metricLabel: 'TWILIGHT STATE',
      },
    ],
    thumbnail: '/assets/portfolio/co-stargaze.png',
    url: '/co-stargaze/index.html',
    accentColor: '#0A84FF',
    tags: [
      'UI/UX Case Study',
      'Design System',
      'WebGL / Three.js',
      'Real-Time Sync',
    ],
    isPrimaryFeatured: false,
    behanceId: 'behance-co-stargaze',
    mediaLinks: [
      {
        kind: 'external',
        label: 'Interactive Visual Showcase',
        url: '/co-stargaze/index.html',
        embedUrl: '/co-stargaze/index.html',
      },
      {
        kind: 'external',
        label: 'Living Design System Doc',
        url: '/co-stargaze/design-doc.html',
        embedUrl: '/co-stargaze/design-doc.html',
      },
    ],
  },
  {
    id: 'skygrid',
    slug: 'skygrid',
    aliases: ['skygrid.html', 'skygrid/index.html'],
    discipline: 'visual-design',
    title: 'SkyGrid · Atmospheric Display',
    category: 'UI / UX Case Study & Generative System · 2026',
    year: '2026',
    description:
      'Atmospheric display and modular 6x6 / 10x10 color grid translating continuous solar, cloud, and humidity math into ambient UI and mobile widgets.',
    overview:
      'SkyGrid rethinks weather interfaces as live ambient light rather than dense rows of icons. Continuous fractal sky fields compress cleanly into discrete color grids, driving an iOS frosted-glass HUD, widget suite, and a 24-hour global city comparator across Chennai, Tokyo, Reykjavik, and more.',
    role: 'Product Designer, Creative Technologist & Visual System Architect',
    contribution: [
      'Designed the two-tier visual pipeline turning continuous procedural sky shaders into crisp 6x6 and 10x10 ambient grid tiles.',
      'Built an interactive solar-cycle engine covering midnight, dawn, daylight, golden hour, and twilight color transitions.',
      'Designed an iOS frosted-glass HUD, lock-screen widgets, and minimalist typographic hierarchy on paper surfaces.',
      'Assembled the interactive 13-stage web showcase and Behance motion sequence covering global cities and system specs.',
    ],
    designObjectives: [
      'Convey weather mood, light quality, and time of day in a single glance without dashboard overload.',
      'Bridge smooth atmospheric art with structured modular UI tiles across phone widgets and desktop displays.',
      'Maintain calm paper contrast outside active sky canvases so photography and glass surfaces stay sharp.',
    ],
    gameplaySystems: [
      'Continuous Atmospheric Field Generator',
      '6x6 & 10x10 Discrete Color Grid Compression',
      '24-Hour Solar Cycle Color Engine',
      'iOS Frosted-Glass HUD & Widget Architecture',
    ],
    designDecisions: [
      'Set the documentation shell on warm off-white paper surfaces while reserving saturated atmospheric gradients strictly for live sky frames.',
      'Compressed live sky shaders into low-resolution color grids so home-screen widgets feel dynamic without visual noise.',
      'Paired tabular time/latitude readouts with crisp grotesque display headings to balance technical telemetry with warmth.',
    ],
    systemLoop: [
      {
        code: 'FIELD',
        title: 'Procedural Sky Generation',
        detail: 'Compute continuous multi-stop sky luminance and cloud diffusion from solar elevation and humidity.',
      },
      {
        code: 'GRID',
        title: '6x6 / 10x10 Tile Sampling',
        detail: 'Sample the active field into balanced discrete cells for structured ambient displays and widgets.',
      },
      {
        code: 'HUD',
        title: 'Glass Widget & City View',
        detail: 'Overlay frosted metrics and live city presets across mobile and large-format screens.',
      },
    ],
    metricsNote:
      '13 editorial visual stages · 8 global city presets · Interactive solar studio + 6x6 / 10x10 grid morph.',
    tools: [
      'HTML5 Canvas',
      'CSS Color Systems',
      'SVG Vector Architecture',
      'iOS Widget UI',
      'Motion Design',
    ],
    screenshots: [
      {
        src: '/assets/case-studies/skygrid/cover.png',
        caption: 'SkyGrid · Feel the sky through your screen',
        metricLabel: 'CASE STUDY COVER',
      },
      {
        src: '/assets/case-studies/skygrid/02-atmospheric-field.png',
        caption: 'Continuous atmospheric probe sampling elevation, azimuth, and luminance',
        metricLabel: 'ATMOSPHERIC FIELD',
      },
      {
        src: '/assets/case-studies/skygrid/03-solar-cycle.png',
        caption: '24-hour solar cycle ribbon from polar night to golden hour',
        metricLabel: 'SOLAR CYCLE',
      },
      {
        src: '/assets/case-studies/skygrid/05-interactive-skyengine.png',
        caption: 'Interactive SkyEngine studio pairing live sky preview with parameter controls',
        metricLabel: 'SKY ENGINE',
      },
      {
        src: '/assets/case-studies/skygrid/06-app-ios-glass-hud.png',
        caption: 'iOS translucent HUD and layered ambient weather widgets',
        metricLabel: 'IOS GLASS HUD',
      },
      {
        src: '/assets/case-studies/skygrid/08-global-eight-cities.png',
        caption: 'Eight-city synchronized atmospheric matrix across time zones',
        metricLabel: 'GLOBAL MATRIX',
      },
    ],
    thumbnail: '/assets/portfolio/skygrid.png',
    url: '/skygrid/index.html',
    accentColor: '#3C80C7',
    tags: [
      'UI/UX Case Study',
      'Generative UI',
      'Design System',
      'Ambient Display',
    ],
    isPrimaryFeatured: false,
    behanceId: 'behance-skygrid',
    mediaLinks: [
      {
        kind: 'external',
        label: 'Interactive SkyGrid Showcase',
        url: '/skygrid/index.html',
        embedUrl: '/skygrid/index.html',
      },
    ],
  },
  {
    id: 'octapuss',
    slug: 'octapuss',
    aliases: ['octapuss.html'],
    discipline: 'visual-design',
    title: 'Octapuss',
    category: '3D Character & Creature Design · 2023',
    year: '2023',
    description:
      'Stylized 3D character mixing playful cat posture with octopus tentacles, sculpted, textured, and shared on Sketchfab.',
    overview:
      'Octapuss turns 2D hybrid creature sketches into a stylized 3D character with a clear silhouette and a live interactive turntable on Sketchfab.',
    role: '3D Character Artist & Visual Designer',
    contribution: [
      'Sketched hybrid creature concepts blending cat facial expressions with octopus tentacle poses.',
      'Sculpted, retopologized, textured, and published the live 3D model on Sketchfab.',
    ],
    designObjectives: [
      'Keep the creature’s silhouette easy to read from every camera angle.',
    ],
    gameplaySystems: [
      '3D Character Sculpting & Silhouette Language',
      'Stylized Materials & 360 Turntable',
    ],
    designDecisions: [
      'Put the richest color around the eyes and tentacle undersides to draw the viewer’s eye straight to the face.',
    ],
    tools: ['Blender', 'Maya', 'Adobe Photoshop', 'Sketchfab'],
    screenshots: [
      {
        src: '/assets/portfolio/octapuss.png',
        caption: 'Octapuss · stylized 3D character design',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/octapuss/slide-01.png',
        caption: 'Concept sketches and hybrid anatomy poses',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/octapuss/slide-02.gif',
        caption: 'Animated 3D turntable and silhouette spin',
        metricLabel: 'TURNTABLE',
      },
      {
        src: '/assets/case-studies/octapuss/slide-03.png',
        caption: 'Material passes and surface shading tests',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/octapuss/slide-04.gif',
        caption: 'Playful character pose and expression loop',
        metricLabel: 'ANIMATION',
      },
    ],
    thumbnail: '/assets/portfolio/octapuss.png',
    url: `${PORTFOLIO_BASE_URL}/octapuss.html`,
    accentColor: '#A855F7',
    tags: ['3D Character', 'Creature Design', 'Sketchfab'],
    isPrimaryFeatured: false,
    mediaLinks: [
      {
        kind: 'sketchfab',
        label: 'Inspect 3D Model on Sketchfab',
        url: 'https://sketchfab.com/3d-models/octapuss-c5ed4db916094be79f5f0887236b1fef',
        embedUrl:
          'https://sketchfab.com/models/c5ed4db916094be79f5f0887236b1fef/embed?autospin=1&autostart=1&preload=1',
      },
    ],
  },
  {
    id: 'thawn',
    slug: 'thawn',
    aliases: ['thawn.html'],
    discipline: 'visual-design',
    title: 'Thawn',
    category: 'Visual Worldbuilding & Motion · 2023',
    year: '2023',
    description:
      'Cold environment keyframes and animated mood studies contrasting quiet glacial ice with warm light breaks.',
    overview:
      'Thawn is an environment painting and short motion study built around stark light-and-dark contrast, misty depth, and quiet framing.',
    role: 'Visual Designer & Environment Artist',
    contribution: [
      'Painted sequential landscape frames and color scripts showing misty mountain depth.',
      'Animated a looping motion reel showing light shifting across the frozen scene.',
    ],
    designObjectives: [
      'Show scale and quiet tension with limited value palettes and bright edge highlights.',
    ],
    gameplaySystems: [
      'Cold-to-Warm Color Scripts',
      'Environment Keyframes & Motion Loops',
    ],
    designDecisions: [
      'Paired muted glacial blues with warm highlights to separate foreground ice from background peaks.',
    ],
    tools: ['Adobe Photoshop', 'After Effects', 'Blender'],
    screenshots: [
      {
        src: '/assets/portfolio/thawn.png',
        caption: 'Thawn · icy worldbuilding keyframes and motion',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/thawn/slide-01.png',
        caption: 'Mood keyframe and foreground-background split',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/thawn/slide-02.png',
        caption: 'Cliff scale and wide horizon framing',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/thawn/slide-03.png',
        caption: 'Cool mist depth and warm sun highlights',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/thawn/slide-04.png',
        caption: 'Snow, ice, and rock surface studies',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/thawn/slide-05.png',
        caption: 'Sequential beat sketches',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/thawn/slide-06.png',
        caption: 'Final key art frame',
        metricLabel: 'SLIDE 06',
      },
    ],
    thumbnail: '/assets/portfolio/thawn.png',
    url: `${PORTFOLIO_BASE_URL}/thawn.html`,
    accentColor: '#38BDF8',
    tags: ['Worldbuilding', 'Motion Study', 'Visual Development'],
    isPrimaryFeatured: false,
    mediaLinks: [
      {
        kind: 'vimeo',
        label: 'Watch Motion Reel on Vimeo',
        url: 'https://vimeo.com/885284080',
        embedUrl:
          'https://player.vimeo.com/video/885284080?autoplay=1&muted=1&loop=1',
      },
    ],
  },
  {
    id: 'thadaaladi-crew-1',
    slug: 'thadaaladi-crew',
    aliases: ['thadaaladi-crew-1', 'thadaaladi-crew-1.html'],
    discipline: 'visual-design',
    title: 'Thadaaladi Crew',
    category: 'Graphic & Brand Identity · 2023',
    year: '2023',
    description:
      'Street-inspired brand identity with custom display lettering, mascot badges, apparel graphics, and looping motion stings.',
    overview:
      'Thadaaladi Crew pairs South-Indian street culture with bold geometric icons, animated logo stings, and matching apparel and social graphics.',
    role: 'Brand & Motion Designer',
    contribution: [
      'Drew custom display wordmarks, mascot badges, and punchy brand color palettes.',
      'Animated bouncy logo reveals and looping social stickers.',
    ],
    designObjectives: [
      'Keep the crew identity punchy across static merch prints and looping social animations.',
    ],
    gameplaySystems: [
      'Custom Display Lettering & Mascot Marks',
      'Animated Logo Reveals & Social Stickers',
    ],
    designDecisions: [
      'Built heavy-stroke letter shapes that stay legible in tiny profile avatars and fast animation loops.',
    ],
    tools: ['Adobe Illustrator', 'Photoshop', 'After Effects'],
    screenshots: [
      {
        src: '/assets/portfolio/thadaaladi-crew-1.png',
        caption: 'Thadaaladi Crew · street brand identity',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/thadaaladi-crew-1/slide-01.png',
        caption: 'Custom wordmark layout and color set',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/thadaaladi-crew-1/slide-02.png',
        caption: 'Badge icons and merch print mockups',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/thadaaladi-crew-1/slide-03.gif',
        caption: 'Animated crew sting loop 01',
        metricLabel: 'MOTION 01',
      },
      {
        src: '/assets/case-studies/thadaaladi-crew-1/slide-04.gif',
        caption: 'Animated crew sting loop 02',
        metricLabel: 'MOTION 02',
      },
      {
        src: '/assets/case-studies/thadaaladi-crew-1/slide-05.gif',
        caption: 'Animated sticker and badge loop',
        metricLabel: 'MOTION 03',
      },
    ],
    thumbnail: '/assets/portfolio/thadaaladi-crew-1.png',
    url: `${PORTFOLIO_BASE_URL}/thadaaladi-crew-1.html`,
    accentColor: '#14B8A6',
    tags: ['Brand Identity', 'Typography', 'Motion Graphics'],
    isPrimaryFeatured: false,
  },
  {
    id: 'three-robots-cats',
    slug: 'three-robots-cats',
    aliases: ['three-robots-cats.html'],
    discipline: 'visual-design',
    title: 'Three Robots: Cats',
    category: 'Character & Visual Storytelling · 2023',
    year: '2023',
    description:
      'Playful character illustration study contrasting sharp robot shapes against lively cat poses and comic timing.',
    overview:
      'Three Robots: Cats studies shape contrast, funny staging, and visual punchlines inspired by animated sci-fi shorts.',
    role: 'Visual Designer & Illustrator',
    contribution: [
      'Contrasted blocky robot bodies with curvy, playful cat poses and expressions.',
      'Framed sequential story panels built around visual gags and strong color lighting.',
    ],
    designObjectives: [
      'Show character personality and story beats clearly without any spoken dialogue.',
    ],
    gameplaySystems: [
      'Character Shape Contrast',
      'Wordless Story Panel Framing',
    ],
    designDecisions: [
      'Used bright turquoise and warm amber edge lights so the mechanical forms stand out sharply against dark backgrounds.',
    ],
    tools: ['Adobe Photoshop', 'Illustrator', 'Digital Illustration'],
    screenshots: [
      {
        src: '/assets/portfolio/three-robots-cats.png',
        caption: 'Three Robots: Cats · character & story panels',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/three-robots-cats/slide-01.png',
        caption: 'Robot lineup and shape contrast',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/three-robots-cats/slide-02.png',
        caption: 'Comic beat panels and staging',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/three-robots-cats/slide-03.png',
        caption: 'Turquoise and amber lighting pass',
        metricLabel: 'SLIDE 03',
      },
    ],
    thumbnail: '/assets/portfolio/three-robots-cats.png',
    url: `${PORTFOLIO_BASE_URL}/three-robots-cats.html`,
    accentColor: '#E5C99C',
    tags: ['Character Silhouette', 'Visual Narrative', 'Illustration'],
    isPrimaryFeatured: false,
  },
  {
    id: 'dhee',
    slug: 'dhee',
    aliases: ['dhee.html'],
    discipline: 'visual-design',
    title: 'Dhee',
    category: 'Editorial Portrait & Visual Identity · 2023',
    year: '2023',
    description:
      'Painterly portrait illustration paired with bold poster typography inspired by South-Asian music and contemporary culture.',
    overview:
      'Dhee pairs expressive digital portraiture with bold poster typography and strong warm-against-dark color contrast.',
    role: 'Visual Artist & Graphic Designer',
    contribution: [
      'Painted textured portrait studies framed inside graphic music poster layouts.',
      'Created custom display type lockups and alternate print colorways.',
    ],
    designObjectives: [
      'Combine loose painterly brushwork with crisp, balanced poster typography.',
    ],
    gameplaySystems: [
      'Music Poster Typography',
      'Digital Portrait Lighting & Color',
    ],
    designDecisions: [
      'Centered the layout on warm, rich skin tones set against clean, open negative space.',
    ],
    tools: ['Adobe Photoshop', 'Illustrator', 'Procreate'],
    screenshots: [
      {
        src: '/assets/portfolio/dhee.png',
        caption: 'Dhee · portrait illustration and poster art',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/dhee/slide-01.png',
        caption: 'Main poster layout and warm color study',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/dhee/slide-02.png',
        caption: 'Display type lockups and print margin framing',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/dhee/slide-03.png',
        caption: 'Close-up brushwork and shadow transitions',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/dhee/slide-05.png',
        caption: 'Alternate colorway poster variation',
        metricLabel: 'SLIDE 04',
      },
    ],
    thumbnail: '/assets/portfolio/dhee.png',
    url: `${PORTFOLIO_BASE_URL}/dhee.html`,
    accentColor: '#D96B43',
    tags: ['Illustration', 'Poster Design', 'Portraiture'],
    isPrimaryFeatured: false,
  },
  {
    id: 'gloomsmile',
    slug: 'gloomsmile',
    aliases: ['gloomsmile.html'],
    discipline: 'visual-design',
    title: 'Gloomsmile',
    category: 'Illustration & Visual Art · 2023',
    year: '2023',
    description:
      'Mood-driven portrait illustration capturing a bittersweet smile through cool shadows, single-source warm light, and brushwork.',
    overview:
      'Gloomsmile studies quiet emotional tension using deep cool shadows, subtle facial muscles around a half-smile, and textured brushwork.',
    role: 'Illustrator & Concept Artist',
    contribution: [
      'Painted the portrait from early dark-and-light thumbnails through finished textured brushstrokes.',
    ],
    designObjectives: [
      'Show mixed emotion clearly on the face with minimal background distraction.',
    ],
    gameplaySystems: [
      'Dramatic Light & Dark Value Grouping',
      'Subtle Facial Expression Painting',
    ],
    designDecisions: [
      'Used cool blue-grey shadow areas to contrast a single warm key light across the face.',
    ],
    tools: ['Adobe Photoshop', 'Procreate', 'Digital Painting'],
    screenshots: [
      {
        src: '/assets/portfolio/gloomsmile.png',
        caption: 'Gloomsmile · portrait lighting study',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/gloomsmile/slide-01.png',
        caption: 'Light-and-shadow value breakdown',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/gloomsmile/slide-02.png',
        caption: 'Finished color painting and brush texture',
        metricLabel: 'SLIDE 02',
      },
    ],
    thumbnail: '/assets/portfolio/gloomsmile.png',
    url: `${PORTFOLIO_BASE_URL}/gloomsmile.html`,
    accentColor: '#3B82F6',
    tags: ['Digital Painting', 'Character Mood', 'Chiaroscuro'],
    isPrimaryFeatured: false,
  },
  {
    id: 'sightrail',
    slug: 'sightrail',
    aliases: ['sightrail.html'],
    discipline: 'visual-design',
    title: 'Sightrail',
    category: 'Framing, Light & Visual Narrative · 2023',
    year: '2023',
    description:
      'Street and transit photography series studying leading lines, natural doorways, and high-contrast shadow shapes.',
    overview:
      'Sightrail explores leading lines, doorway framing, and crisp shadow contrast across transit spaces and buildings.',
    role: 'Visual Artist & Photographer',
    contribution: [
      'Shot and sequenced studies on perspective depth and hard-edged shadow lighting.',
      'Edited a short film study pairing transit cuts with visual rhythm.',
    ],
    designObjectives: [
      'Carry real-world camera framing habits directly into 3D level staging.',
    ],
    gameplaySystems: [
      'Leading Lines & Sightline Framing',
      'Light-and-Shadow Contrast Grouping',
    ],
    designDecisions: [
      'Framed shots through dark doorways and railings in the foreground to give viewers an immediate sense of depth.',
    ],
    tools: ['Prime Lenses', 'Adobe Lightroom', 'DaVinci Resolve'],
    screenshots: [
      {
        src: '/assets/portfolio/sightrail.png',
        caption: 'Sightrail · street framing and shadow studies',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/sightrail/slide-01.png',
        caption: 'Leading lines and transit station framing',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/sightrail/slide-02.png',
        caption: 'Natural doorways and dark silhouette contrast',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/sightrail/slide-03.png',
        caption: 'Telephoto depth and perspective stacking',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/sightrail/slide-04.png',
        caption: 'Lightroom color grading and shadow tone',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/sightrail/slide-05.png',
        caption: 'Short film edit and movement pacing',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/sightrail/slide-06.png',
        caption: 'Selected gallery plates',
        metricLabel: 'SLIDE 06',
      },
    ],
    thumbnail: '/assets/portfolio/sightrail.png',
    url: `${PORTFOLIO_BASE_URL}/sightrail.html`,
    accentColor: '#626B52',
    tags: ['Photography', 'Sightlines', 'Composition'],
    isPrimaryFeatured: false,
    mediaLinks: [
      {
        kind: 'youtube',
        label: 'Watch Sightrail Film Study',
        url: 'https://www.youtube.com/watch?v=ftnf9zL_6ec',
        embedUrl: 'https://www.youtube.com/embed/ftnf9zL_6ec',
      },
    ],
  },
  {
    id: 'mukti',
    slug: 'mukti',
    aliases: ['mukti.html'],
    discipline: 'visual-design',
    title: 'Mukti',
    category: 'Visual Storytelling & Concept Art · 2023',
    year: '2023',
    description:
      'Multi-plate visual story following a character from tight cool shadows toward bright, open sunlit horizons.',
    overview:
      'Mukti tells a wordless multi-frame story using painted environment plates, recurring symbols, and a gradual shift from dark coolness to warm sunlight.',
    role: 'Visual Storyteller & Concept Artist',
    contribution: [
      'Painted sequential story illustrations and environment mood studies.',
      'Matched color shifts chapter by chapter to mirror the character’s emotional turn.',
    ],
    designObjectives: [
      'Tell the story purely through camera distance, light openings, and color warmth.',
    ],
    gameplaySystems: [
      'Wordless Story Frame Pacing',
      'Cool-to-Warm Emotional Color Shift',
    ],
    designDecisions: [
      'Moved from tight, cool-toned compositions into wide, warm horizons for the final climax.',
    ],
    tools: ['Adobe Photoshop', 'Procreate', 'Visual Storytelling'],
    screenshots: [
      {
        src: '/assets/portfolio/mukti.png',
        caption: 'Mukti · wordless visual story plates',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/mukti/slide-01.png',
        caption: 'Opening frame and recurring symbol',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/mukti/slide-02.png',
        caption: 'Small figure scale inside vast space',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/mukti/slide-03.png',
        caption: 'Mid-story emotional beat',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/mukti/slide-04.png',
        caption: 'First warm light break across shadows',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/mukti/slide-05.png',
        caption: 'Character silhouette entering open ground',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/mukti/slide-06.png',
        caption: 'Wide warm horizon finale plate',
        metricLabel: 'SLIDE 06',
      },
    ],
    thumbnail: '/assets/portfolio/mukti.png',
    url: `${PORTFOLIO_BASE_URL}/mukti.html`,
    accentColor: '#8B5CF6',
    tags: ['Visual Storytelling', 'Concept Art', 'Narrative Plates'],
    isPrimaryFeatured: false,
  },
  {
    id: 'astra-veil',
    slug: 'astra-veil',
    aliases: ['astra-veil.html'],
    discipline: 'visual-design',
    title: 'Astra Veil',
    category: 'Visual Worldbuilding · 2023',
    year: '2023',
    description:
      'Environment color scripts, clean three-value layer splits, and painted concept frames for game worlds.',
    overview:
      'Astra Veil pairs fine-art color scripting and giant monument silhouettes so game worlds stay painterly without hiding gameplay space.',
    role: 'Visual & Concept Designer',
    contribution: [
      'Painted sequential biome color keys showing mood shifts across story chapters.',
      'Built clean foreground-to-background silhouette layers tailored for game readability.',
    ],
    designObjectives: [
      'Bring traditional oil and gouache painting principles into readable game environments.',
    ],
    gameplaySystems: [
      'Chapter-by-Chapter Color Scripts',
      'Foreground, Midground & Background Silhouette Layers',
    ],
    designDecisions: [
      'Locked each biome to a clear 3-step light-mid-dark split so playable silhouettes pop cleanly against painted skies.',
    ],
    tools: ['Adobe Photoshop', 'Illustrator', 'Colour Scripting'],
    screenshots: [
      {
        src: '/assets/portfolio/astra-veil.png',
        caption: 'Astra Veil · painted world color keys',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/astra-veil/slide-01.png',
        caption: 'Biome color script and 3-step depth split',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/astra-veil/slide-02.png',
        caption: 'Giant world landmarks and silhouette scale',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/astra-veil/slide-03.png',
        caption: 'Misty lighting and story beat painting',
        metricLabel: 'SLIDE 03',
      },
    ],
    thumbnail: '/assets/portfolio/astra-veil.png',
    url: `${PORTFOLIO_BASE_URL}/astra-veil.html`,
    accentColor: '#89917A',
    tags: ['Worldbuilding', 'Colour Scripting', 'Visual Design'],
    isPrimaryFeatured: false,
  },
];

export const gameDesignProjects: PortfolioProject[] = [
  ...featuredProjects,
  ...secondaryGameDesignProjects,
];

export const allOsProjects: PortfolioProject[] = [
  ...featuredProjects,
  ...secondaryGameDesignProjects,
  ...visualDesignProjects,
];

export const allPortfolioProjects: PortfolioProject[] = allOsProjects;

function buildVisualsFeaturedEntry(
  slug: string,
  behanceId: string,
  behanceThumb: string,
): PortfolioProject {
  const native = allOsProjects.find((p) => p.slug === slug);
  if (!native) {
    throw new Error(`Missing native project for slug: ${slug}`);
  }
  return {
    ...native,
    thumbnail: behanceThumb,
    behanceId,
  };
}

/**
 * Four curated Behance showcase projects rendered in the Homepage strip,
 * Folio Featured (4) grid, and 3D Monitor when the app is loaded on /visuals or /visuals2d.
 */
export const visualsFeaturedProjects: PortfolioProject[] = [
  buildVisualsFeaturedEntry(
    'double-stats',
    'behance-double-stats',
    '/assets/behance/double-stats.png',
  ),
  buildVisualsFeaturedEntry(
    'digital-game-design',
    'behance-184620287',
    '/assets/behance/digital-game-design-logo.png',
  ),
  {
    id: 'enhance-google-pay-experience',
    slug: 'enhance-google-pay-experience',
    discipline: 'visual-design',
    title: 'Enhance Google Pay Experience',
    category: 'UI / UX Case Study · 2024',
    year: '2024',
    description:
      'Mobile payment UX redesign built around faster bill splitting, clearer confirmation screens, and less clutter.',
    overview:
      'This UI/UX case study published on Behance reviews everyday peer-to-peer payment pain points, bill splits, and quick actions in Google Pay.',
    role: 'UI / UX & Visual Designer',
    contribution: [
      'Reviewed end-to-end payment confirmations and bill splitting screens to trim extra taps and visual noise.',
      'Designed cleaner card layouts, clearer receipt statuses, and thumb-friendly mobile screens.',
    ],
    designObjectives: [
      'Put everyday payment and split actions within easy thumb reach without hurting trust.',
    ],
    gameplaySystems: [
      'Payment Flow Screen Structure',
      'Clear Receipt & Transaction States',
    ],
    designDecisions: [
      'Moved shared quick actions straight into active chat threads so groups can split bills without bouncing between menus.',
    ],
    tools: ['Figma', 'Adobe Photoshop', 'UI / UX Case Study'],
    screenshots: [
      {
        src: '/assets/behance/enhance-google-pay-experience.png',
        caption: 'Enhance Google Pay Experience · Behance UI case study',
        metricLabel: 'BEHANCE CASE STUDY',
      },
    ],
    thumbnail: '/assets/behance/enhance-google-pay-experience.png',
    url: 'https://www.behance.net/gallery/195796309/Enhance-Google-Pay-Experience',
    accentColor: '#14B8A6',
    tags: ['UI / UX', 'Behance', 'Mobile Design'],
    isPrimaryFeatured: false,
    behanceId: 'behance-195796309',
  },
  buildVisualsFeaturedEntry(
    'octophase',
    'behance-182340095',
    '/assets/behance/octophase.png',
  ),
];

export const secondaryOsProjects: PortfolioProject[] = [
  ...secondaryGameDesignProjects,
  ...visualDesignProjects,
];

export function findProjectBySlug(
  slugOrId: string | null | undefined,
): PortfolioProject | null {
  if (!slugOrId) return null;
  const clean = slugOrId
    .trim()
    .toLowerCase()
    .replace(/^#?\/?(?:projects\/)?/, '')
    .replace(/\.html$/i, '');
  return (
    allOsProjects.find(
      (p) =>
        p.slug.toLowerCase() === clean ||
        p.id.toLowerCase() === clean ||
        (p.aliases &&
          p.aliases.some(
            (a) => a.toLowerCase().replace(/\.html$/i, '') === clean,
          )),
    ) ?? null
  );
}

/**
 * Legacy dictionary preserved for tests/reference compatibility.
 */
export const allRepositoryProjects: Record<
  string,
  {
    title: string;
    category: string;
    year: string;
    description: string;
    url: string;
  }[]
> = {
  gaming: featuredProjects.map((p) => ({
    title: p.title,
    category: p.category,
    year: p.year,
    description: p.description,
    url: p.url,
  })),
  painting: [
    {
      title: 'Astra Veil, visual worldbuilding and illustration',
      category: 'Visual Design & Concept Art',
      year: '2023',
      description:
        'Painted color keys, landscape silhouettes, and lighting studies for game worlds.',
      url: `${PORTFOLIO_BASE_URL}/astra-veil.html`,
    },
  ],
  selfhosting: [
    {
      title: 'Personal 4-Bay NAS & Self-Hosted Digital Studio',
      category: 'Home Storage & Local-First Infrastructure',
      year: '2025',
      description:
        'Home 4-bay network drive storing game builds, texture folders, and Git backups.',
      url: PORTFOLIO_GITHUB_REPO_URL,
    },
  ],
  electronics: [
    {
      title: 'OctoPhase, interactive state systems',
      category: 'Experimental Game & System Design',
      year: '2024',
      description:
        'Two-state puzzle platformer mechanics and hardware-inspired switch experiments.',
      url: `${PORTFOLIO_BASE_URL}/octophase.html`,
    },
  ],
  photography: [
    {
      title: 'Sightrail and Mukti, visual composition studies',
      category: 'Framing, Light & Visual Narrative',
      year: '2023',
      description:
        'Street framing, hard shadow shapes, and composition studies applied to game cameras.',
      url: `${PORTFOLIO_BASE_URL}/sightrail.html`,
    },
  ],
  piano: [
    {
      title: 'Pro Football, dynamic match sound design',
      category: 'Interactive Audio & Crowd State System',
      year: '2025',
      description:
        'Built match audio rules linking crowd cheers, pass tempo, and goal tension to live pitch events.',
      url: `${PORTFOLIO_BASE_URL}/pro-football.html`,
    },
  ],
  printing: [
    {
      title: 'Toyland Tussle, miniature physical blockouts',
      category: 'Tactile Level & Prop Prototyping',
      year: '2024',
      description:
        '3D-printed scale models from Maya and 3ds Max to check miniature level cover by hand.',
      url: `${PORTFOLIO_BASE_URL}/toyland-tussle.html`,
    },
  ],
};
