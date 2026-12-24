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
      'Connected mobile football match design built around 4-3-3 role logic, off-ball AI, motion-matching animation review, and reactive crowd audio.',
    overview:
      'During my Game Designer internship at Terrabyte Technologies, I designed Pro Football as a single system linking player input, tactical roles, motion-matching animations, and match audio.',
    role: 'Game Designer, Match Systems, Tactical AI, UX / FTUE and Dynamic Audio',
    contribution: [
      'Documented action intent, assisted controls, input timing, pass/shot variants, defensive actions, and match conditions.',
      'Designed 4-3-3 and 3-4-3 role positioning matrices and off-ball support triangles across defensive, midfield, and attacking phases.',
      'Directed context-aware dynamic sound logic linking crowd swell, commentary cues, pitch zones, and shot danger to live match states.',
      'Conducted motion-matching animation coverage analysis and coordinated feedback across movement and ball-action transitions.',
      'Designed player journeys, tournament flows, and guided FTUE tutorials for shooting, passing, switching, and tackling.',
    ],
    designObjectives: [
      'Express rich football intent through compact mobile touch gestures without cluttering the viewport.',
      'Give solo players intelligent off-ball AI teammates who actively open passing lanes and respect formation shape.',
      'Ensure FTUE teaches objective, input cue, execution, and resolution inside the first match.',
    ],
    gameplaySystems: [
      '4-3-3 & 3-4-3 Zonal and Role-Based Pitch Positioning Grid',
      'Gesture-Driven Ground, Lofted & Through-Ball Assist Heuristics',
      'Adaptive AI Pressing, Switching & Off-Ball Support State Machine',
      'Event-Driven Dynamic Stadium Crowd & Pitch Audio Architecture',
    ],
    designDecisions: [
      'Balanced input assistance against player agency by coupling directional swipe magnitude with receiver intent heuristics.',
      'Replaced rigid lane-locked AI positioning with role-tendency zones so midfielders naturally cover overlapping fullbacks.',
      'Tied dynamic audio stems to ball progression zones and penalty-box tension rather than isolated button triggers.',
    ],
    systemLoop: [
      {
        code: '01',
        title: 'Player Input',
        detail: 'Direction, hold duration, swipe/flick intent, and assist weight.',
      },
      {
        code: '02',
        title: 'Game State',
        detail: 'Possession, open space, defensive pressure, pitch zone, and match phase.',
      },
      {
        code: '03',
        title: 'AI Response',
        detail: 'Support runs, pressing triggers, marking switches, and keeper states.',
      },
      {
        code: '04',
        title: 'Action Response',
        detail: 'Ball trajectory, player locomotion, and motion-matching clip selection.',
      },
      {
        code: '05',
        title: 'Match Feedback',
        detail: 'Animation punch, dynamic crowd swell, commentary, and HUD confirmation.',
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
        caption:
          'Pro Football, 4-3-3 tactical AI and match gameplay systems',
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
      'Combat racing prototype with adaptive AI opponent pressure, weapon pickup balancing, track pacing, and combat hit feedback.',
    overview:
      'Built at Terrabyte Technologies for a multi-game mobile platform, Death Race pairs fast driving with rockets, nitro, shields, and health pickups. I owned the lock-and-go entry flow, track battle zones, adaptive AI curves, conditional AI repositioning, sound design, and VFX supervision.',
    role: 'Game Designer, Entry Flow, Track Layout, AI Balancing, Audio and VFX Supervision',
    contribution: [
      'Designed the lock-and-go entry path from platform hub to live race and staged the tutorial directly inside the first race.',
      'Planned track zones balancing combat & pressure, resource collection, recovery segments, hazards, and racing lines across Map A, Map B, and the FTUE route.',
      'Built an adaptive AI classification and datasheet tuning system across Existing, Noob, Easy, New Easy, Medium, and Hard profiles.',
      'Designed conditional AI repositioning around player-camera visibility when opponents drifted behind due to engine physics constraints.',
      'Created 19 sound design cues across vehicle, collisions, power-ups, music, and race start, and supervised 22 VFX implementations.',
    ],
    designObjectives: [
      'Get players from the platform hub into active driving in seconds, not screens.',
      'Serve both racing veterans and newcomers without relying on one static AI difficulty.',
      'Keep opponents feeling present and competitive without breaking fairness or popping visibly into view.',
    ],
    gameplaySystems: [
      'Lock-and-Go Entry Flow & In-Race Staged FTUE',
      '5-Zone Combat Track Architecture (Combat, Recovery, Pickups, Hazards, Racing Line)',
      'Player-Performance Classification & Adaptive AI Datasheet Tuning',
      'Camera-Aware Conditional AI Repositioning System',
    ],
    designDecisions: [
      'Replaced pre-race tutorial popups with sequential in-race prompts while the player is already moving.',
      'Tuned MaxThrottle, TargetMinSpeed, ShootingProbability, and ShieldingProbability separately per skill bracket so newcomers get room to recover while veterans face aggressive pressure.',
      'Gated AI catch-up repositioning strictly behind camera sightline and distance thresholds so opponents never pop in front of the player.',
    ],
    systemLoop: [
      {
        code: '01',
        title: 'Platform Hub -> Play',
        detail: 'Single-tap entry straight from hero screen into active racing.',
      },
      {
        code: '02',
        title: 'Route & Pickups',
        detail: 'Split lines force trade-offs between nitro pads, rockets, shields, and health.',
      },
      {
        code: '03',
        title: 'Adaptive AI Pressure',
        detail: 'Score classification tunes MaxThrottle, TargetMinSpeed, and weapon odds.',
      },
      {
        code: '04',
        title: 'Combat & Feedback',
        detail: '19 audio cues + 22 VFX assets communicate speed, locks, shields, and hits.',
      },
    ],
    metricsNote:
      '4 pickup types (rockets, nitros, shields, health) · 6 AI tuning profiles · 19 audio cues · 22 supervised VFX items.',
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
        caption: 'Death Race, combat racing loop, FTUE and adaptive AI pressure',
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
      'Toy-scale multiplayer brawler arena with readable sightlines, jump-pad shortcuts, and environmental hazards.',
    overview:
      'Toyland Tussle turns everyday playroom objects into a vertical multiplayer arena. I led spatial blockouts, sightline checks, jump-pad routes, and 3D-printed maquettes.',
    role: 'Level and Systems Designer, Arena Layout and Encounter Pacing',
    contribution: [
      'Blocked out multi-tier toyroom arena geometry in Maya and Unreal Engine with clear colour-coded landmarks.',
      'Designed dynamic environmental hazards and bounce-pad traversal shortcuts connecting lower skirmish zones to high-ground power positions.',
      'Fabricated physical 3D-printed maquettes to test miniature scale readability and cover proportions.',
    ],
    designObjectives: [
      'Make player orientation instantaneous from any spawn point using oversized toy landmarks.',
      'Eliminate campable high ground by giving every vantage point at least two flanking approaches.',
      'Blend slapstick physics knockbacks with predictable competitive arena footing.',
    ],
    gameplaySystems: [
      'Three-Tier Vertical Arena Flow & Jump-Pad Shortcuts',
      'Knockback Ring-Out Zones & Environmental Toy Hazards',
      'Landmark-Driven Sightline & Cover Architecture',
      'Power-Up Spawn Timing & Central Contest Loop',
    ],
    designDecisions: [
      'Angled oversized building-block cover at 30-degree offsets to break long sightlines while preserving mid-range brawler visibility.',
      'Placed high-value power pickups along active traversal routes to force periodic movement across the central arena.',
    ],
    tools: ['Unreal Engine', 'Maya', '3ds Max', '3D Printing', 'Greybox Playtesting'],
    screenshots: [
      {
        src: '/assets/portfolio/toyland-tussle.png',
        caption: 'Toyland Tussle, arena overview and vertical playroom scale',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/toyland-tussle/slide-01.png',
        caption: 'Spatial Concept, Scale Landmarks & Level Flow Breakdown',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/toyland-tussle/slide-02.png',
        caption: 'Arena Sightline Mapping & Multi-Tier Traversal Routes',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/toyland-tussle/slide-03.png',
        caption: 'Environmental Hazards, Jump Pads & Encounter Pacing',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/toyland-tussle/slide-04.png',
        caption: '3D Blockout Geometry & Cover Proportions',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/toyland-tussle/slide-05.png',
        caption: 'Playtest Iteration & Arena Contest Zones',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/toyland-tussle/slide-06.png',
        caption: 'Final Environment Polish & Lighting Readability',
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
    category: 'Level Architecture & Deconstruction · 2023',
    year: '2023',
    description:
      'Tactical choke-point, sightline, and timing deconstruction of Dust 2 paired with an original custom map layout.',
    overview:
      'This study breaks down Counter-Strike’s four-square cloverleaf layout on De Dust 2 across rotation timings, choke angles, and sightline control, followed by an original 5v5 defusal map greybox.',
    role: 'Level Designer, Tactical Map Analysis and Competitive Greyboxing',
    contribution: [
      'Mapped attacker vs. defender contact timings, sniper sightlines, and utility lineups across Long A, Mid, and B Tunnels.',
      'Deconstructed the four-square rotation loop to quantify how Mid control compresses defender rotation times.',
      'Designed and greyboxed an original 5v5 tactical map applying three-lane connectivity and balanced retake angles.',
    ],
    designObjectives: [
      'Understand why Dust 2’s sightline hierarchy remains readable across both casual and tournament play.',
      'Translate analytical findings into a playable custom greybox with distinct engagement distances per lane.',
    ],
    gameplaySystems: [
      'Four-Square Cloverleaf Connectivity & Rotation Timing Model',
      'Choke-Point Sightline & Peek-Advantage Geometry',
      'Bombsite After-Plant Cover & Retake Entry Vectors',
      'Custom 5v5 Defusal Greybox & Callout Architecture',
    ],
    designDecisions: [
      'Carved a recessed mid-connector underpass in the custom map to give rotating defenders a smoke-viable flank without exposing them to spawn snipers.',
      'Calibrated site headshot angles against utility bounce geometry so attackers can clear entrenched defenders with coordinated flashes.',
    ],
    tools: ['Level Greyboxing', 'Top-Down CAD Diagrams', 'Sightline Heatmaps', 'Figma'],
    screenshots: [
      {
        src: '/assets/portfolio/de-dust-2.png',
        caption: 'De Dust 2, tactical deconstruction and custom map overview',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/de-dust-2/slide-01.png',
        caption: 'Four-Square Cloverleaf Flow & Lane Connectivity Diagram',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/de-dust-2/slide-02.png',
        caption: 'Contact Timings & Mid Control Rotation Metrics',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/de-dust-2/slide-03.png',
        caption: 'Choke-Point Sightlines & Sniper Lane Geometry',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/de-dust-2/slide-04.png',
        caption: 'Bombsite Cover Angles & Retake Entry Vectors',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/de-dust-2/slide-05.png',
        caption: 'Original Custom 5v5 Map Top-Down Callout Layout',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/de-dust-2/slide-06.png',
        caption: 'Custom Map 3D Greybox Elevation & Sightline Validation',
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
    id: 'edge-runner',
    slug: 'edge-runner',
    aliases: ['edge-runner.html'],
    discipline: 'game-design',
    title: 'Edge Runner',
    category: 'Arcade Action & Level Flow · 2023',
    year: '2023',
    description:
      'Fast parkour and obstacle rhythm prototype built around momentum preservation and hazard telegraphing.',
    overview:
      'Edge Runner tests obstacle cadence and reactive player movement loops built in Unity and playable on Itch.io.',
    role: 'Game & Level Designer',
    contribution: [
      'Designed obstacle rhythm templates and speed-scaling difficulty tiers.',
      'Tuned jump arcs, coyote time, and recovery windows for responsive arcade feel.',
    ],
    designObjectives: [
      'Maintain high-speed flow state without unfair blind collisions.',
    ],
    gameplaySystems: [
      'Momentum Traversal & Obstacle Rhythm',
      'Progressive Speed & Hazard Scaling',
    ],
    designDecisions: [
      'Colour-coded obstacle silhouettes by required player action for instant peripheral recognition.',
    ],
    tools: ['Unity', 'C#', 'Level Pacing', 'Playtest Telemetry'],
    screenshots: [
      {
        src: '/assets/portfolio/edge-runner.png',
        caption: 'Edge Runner, traversal pacing and arcade flow',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/edge-runner/slide-01.png',
        caption: 'Core Movement Loop & Obstacle Cadence Study',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/edge-runner/slide-02.png',
        caption: 'Jump Arc Tuning & Hazard Telegraphing',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/edge-runner/slide-03.png',
        caption: 'Level Section Pacing & Speed Scaling',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/edge-runner/slide-04.png',
        caption: 'UI Feedback & Run Restart Flow',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/edge-runner/slide-06.png',
        caption: 'Playable Build Screens & Telemetry Notes',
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
      'Isometric runner sequel with spatial lane shifting, shifted camera angles, and layered obstacle timing.',
    overview:
      'Building on the first Edge Runner prototype, Edge Runner 2.0 moves the run into an isometric 3D view with multi-lane platforming, clear drop shadows, and rhythmic hazard waves.',
    role: 'Game & Level Designer',
    contribution: [
      'Translated side-scrolling runner mechanics into an isometric 3D coordinate space with crisp depth cues.',
      'Authored modular track chunks and difficulty pacing curves tested across iterative builds.',
    ],
    designObjectives: [
      'Ensure isometric depth perception remains unambiguous during high-speed platform jumps.',
    ],
    gameplaySystems: [
      'Isometric Multi-Lane Traversal Controller',
      'Modular Procedural Track Chunk Assembly',
      'Depth-Shadow Landing Guides',
    ],
    designDecisions: [
      'Added high-contrast ground drop shadows and directional rim lighting so players can judge jump landings accurately in isometric view.',
    ],
    tools: ['Unity', 'Blender', 'Isometric Level Design', 'Playtesting'],
    screenshots: [
      {
        src: '/assets/portfolio/edge-runner-20.png',
        caption: 'Edge Runner 2.0, isometric prototype overview',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/edge-runner-20/slide-01.png',
        caption: 'Isometric Perspective & Depth Readability Study',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/edge-runner-20/slide-02.png',
        caption: 'Modular Track Chunk Design & Lane Transitions',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/edge-runner-20/slide-03.png',
        caption: 'Obstacle Choreography & Rhythm Curves',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/edge-runner-20/slide-04.png',
        caption: 'Visual Style & Contrast Hierarchy',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/edge-runner-20/slide-06.png',
        caption: 'In-Engine Gameplay & HUD Integration',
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
      'Rule-based state shifts, phase-switching mechanics, and tactile arcade puzzle-action experiments.',
    overview:
      'OctoPhase experiments with binary state-switching traversal and timing puzzles where players toggle environmental phases to navigate shifting hazards.',
    role: 'Game Systems Designer',
    contribution: [
      'Designed binary phase-shift mechanics and hazard state synchronization.',
      'Iterated level difficulty progression through rapid prototype playtesting.',
    ],
    designObjectives: [
      'Create deep mechanical mastery from a single phase-toggle input.',
    ],
    gameplaySystems: [
      'Phase-State Toggle Mechanics',
      'Rhythmic Hazard Synchronization',
    ],
    designDecisions: [
      'Paired phase state changes with distinct colour and audio cues so players anticipate platform transitions peripheral-first.',
    ],
    tools: ['Unity', 'Rapid Prototyping', 'Level Pacing'],
    screenshots: [
      {
        src: '/assets/portfolio/octophase.png',
        caption: 'OctoPhase, phase-switching state systems',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/octophase/slide-01.png',
        caption: 'Binary Phase-Shift Concept & Core Mechanics',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/octophase/slide-02.png',
        caption: 'State Synchronization & Obstacle Timing',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/octophase/slide-03.png',
        caption: 'Level Progression & Puzzle Escalation',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/octophase/slide-04.png',
        caption: 'Visual State Feedback & Colour Coding',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/octophase/slide-05.png',
        caption: 'Playtest Tuning & Recovery Windows',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/octophase/slide-06.png',
        caption: 'Playable Build & System Breakdown',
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
      'Interactive systems prototype turning everyday urban commute friction into fast lane-avoidance choices.',
    overview:
      'Pothole Project turns everyday road hazards into a focused UX and systems study. It balances reaction speed, lane-choice risk, and dry civic commentary.',
    role: 'Game & Systems Designer',
    contribution: [
      'Defined core hazard-avoidance rules, vehicle handling feel, and escalating urban road scenarios.',
      'Designed clear visual hazard silhouettes and rapid feedback loops.',
    ],
    designObjectives: [
      'Make split-second lane-choice decisions immediately readable and rewarding.',
    ],
    gameplaySystems: [
      'Dynamic Road Hazard Spawning & Telegraphing',
      'Risk-Reward Lane Speed Multiplier',
    ],
    designDecisions: [
      'Used stark asphalt-vs-hazard contrast so players read upcoming road defects early enough to swerve or brake.',
    ],
    tools: ['Unity', 'Figma', 'Systems Prototyping'],
    screenshots: [
      {
        src: '/assets/portfolio/pothole-project.png',
        caption: 'Pothole Project, urban hazard navigation concept',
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
      'Turn-based spatial control prototype built around jump-capture chains and territory dominance.',
    overview:
      'Skip & Conquer turns board adjacency rules and leap captures from paper prototypes into quick turn-based digital matches.',
    role: 'Game Systems Designer',
    contribution: [
      'Formulated tile adjacency, leap-capture rulesets, and victory scoring matrices.',
      'Balanced board topologies through iterative paper playtesting to prevent first-turn stalemates.',
    ],
    designObjectives: [
      'Generate emergent multi-jump combos from simple positional rules.',
    ],
    gameplaySystems: [
      'Chain-Jump Capture Resolution',
      'Territory Control Scoring Matrix',
    ],
    designDecisions: [
      'Introduced central high-value bonus tiles to incentivize aggressive mid-board engagements.',
    ],
    tools: ['Unity', 'Paper Prototyping', 'Systems Balancing'],
    screenshots: [
      {
        src: '/assets/portfolio/skip-conquer.png',
        caption: 'Skip & Conquer, turn-based tile capture system',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/skip-conquer/slide-01.png',
        caption: 'Board Topology & Core Jump-Capture Rules',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/skip-conquer/slide-02.png',
        caption: 'Paper Prototyping & Rule Balancing Iterations',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/skip-conquer/slide-03.png',
        caption: 'Multi-Jump Chain Scenarios & Territory Control',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/skip-conquer/slide-04.png',
        caption: 'Tile State Visuals & UI Legibility',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/skip-conquer/slide-05.png',
        caption: 'Playtest Telemetry & First-Turn Balance Fixes',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/skip-conquer/slide-06.png',
        caption: 'Digital Prototype & Final Board Presentation',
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
      'Timing-driven lane-crossing survival prototype pitting pathfinding reads against moving zombie traffic.',
    overview:
      'Zombie Crossing pairs classic lane-crossing timing tension with zombie-horde pathing patterns, escalating wave speeds, and fast arcade restarts.',
    role: 'Game & Level Designer',
    contribution: [
      'Designed enemy wave speed bands, safe-pocket timing windows, and multi-lane spawn rhythms.',
      'Built playable Unity builds and published gameplay demos on Itch.io.',
    ],
    designObjectives: [
      'Keep dense obstacle lanes readable at a glance so every failure feels earned.',
    ],
    gameplaySystems: [
      'Multi-Band Horde Spawn & Rhythm Controller',
      'Grid-Snapped Arcade Dash & Safe-Zone Timing',
    ],
    designDecisions: [
      'Staggered zombie movement speeds across alternating lanes to create rhythmic passing pockets.',
    ],
    tools: ['Unity', 'C#', 'Level Pacing', 'Itch.io'],
    screenshots: [
      {
        src: '/assets/portfolio/zombie-crossing.png',
        caption: 'Zombie Crossing, arcade survival overview',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/zombie-crossing/slide-01.png',
        caption: 'Core Crossing Loop & Lane Rhythm Concept',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/zombie-crossing/slide-02.png',
        caption: 'Enemy Archetypes & Movement Cadence',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/zombie-crossing/slide-03.png',
        caption: 'Level Layouts & Safe-Pocket Spacing',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/zombie-crossing/slide-04.png',
        caption: 'Visual Direction & Character Silhouettes',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/zombie-crossing/slide-05.png',
        caption: 'Playtest Balancing & Escalation Curves',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/zombie-crossing/slide-06.png',
        caption: 'Playable Build & HUD Feedback',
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
      'Systems deconstruction of Marvel Snap’s 6-turn energy curve, cube wagering tension, 3-location variance, and collection economy.',
    overview:
      'This breakdown examines how Marvel Snap compresses card battler strategy into 3-minute matches using simultaneous turns, location variance, and the Cube doubling system.',
    role: 'Game Systems Analyst',
    contribution: [
      'Broken down how Marvel Snap uses its 6-turn energy curve and 3 locations to pace matches.',
      'Analyzed the psychological risk/reward loop of the 1-to-8 Cube doubling stakes system.',
      'Mapped the Collection Level progression track and token acquisition pacing.',
    ],
    designObjectives: [
      'Identify how location variance prevents solved meta decks from dominating every match.',
      'Evaluate how simultaneous turn resolution eliminates waiting downtime on mobile.',
    ],
    gameplaySystems: [
      '6-Turn Energy Escalation & Simultaneous Reveal System',
      'Three-Location Spatial Rule Modifiers',
      'Cube Doubling Stakes & Retreat Economy',
    ],
    designDecisions: [
      'Showed how retreating for a 1-cube loss turns bluffing and hidden information into core ladder skills.',
    ],
    tools: ['Systems Modelling', 'Probability Sheets', 'UX Flow Mapping'],
    screenshots: [
      {
        src: '/assets/portfolio/marvel-snap.png',
        caption: 'Marvel Snap, systems and economy deconstruction',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/marvel-snap-deconstruction/slide-01.png',
        caption: 'Core 6-Turn Energy Curve & Match Compression',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/marvel-snap-deconstruction/slide-02.png',
        caption: 'Three-location variance and card combo rules',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/marvel-snap-deconstruction/slide-03.png',
        caption: 'Cube Doubling Stakes & Bluffing Psychology',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/marvel-snap-deconstruction/slide-04.png',
        caption: 'Collection Level Track & Economy Loops',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/marvel-snap-deconstruction/slide-05.png',
        caption: 'UX Flow & Simultaneous Turn Clarity',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/marvel-snap-deconstruction/slide-06.png',
        caption: 'Key Takeaways for Fast-Session Strategy Design',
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
      'Quiet traversal prototype built around environmental storytelling, light-guided navigation, and unhurried pacing.',
    overview:
      'Solace in Solitude is an exploration prototype focused on non-verbal spatial cues, architectural mood, and minimalist piano motifs.',
    role: 'Game & Level Designer',
    contribution: [
      'Designed light-and-shadow architectural framing to guide players without HUD waypoints.',
      'Composed minimalist piano sketches synchronized with environmental camera reveals.',
    ],
    designObjectives: [
      'Guide player curiosity purely through contrast, silhouette, and acoustic cues.',
    ],
    gameplaySystems: [
      'Waypoint-Free Architectural Guidance',
      'Dynamic Camera Framing Triggers',
      'Ambient Motif Progression',
    ],
    designDecisions: [
      'Used warm horizon apertures at the end of narrow monolithic corridors to naturally draw the player forward.',
    ],
    tools: ['Unreal Engine', 'Lighting Design', 'MIDI Piano'],
    screenshots: [
      {
        src: '/assets/portfolio/solace-in-solitude.png',
        caption: 'Solace in Solitude, atmospheric traversal prototype',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/solace-in-solitude/slide-01.png',
        caption: 'Waypoint-Free Light Guidance & Spatial Framing',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/solace-in-solitude/slide-02.png',
        caption: 'Monolithic Architecture & Chiaroscuro Mood Keys',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/solace-in-solitude/slide-03.png',
        caption: 'Traversal Beat Map & Camera Reveal Triggers',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/solace-in-solitude/slide-04.png',
        caption: 'Environmental Storytelling & Pacing Study',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/solace-in-solitude/slide-05.png',
        caption: 'Acoustic Motif Synchronization',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/solace-in-solitude/slide-06.png',
        caption: 'Final Real-Time Lighting & Atmosphere Captures',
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
      'Modular environmental props, relic silhouettes, and spatial puzzle geometry.',
    overview:
      'An exploration of ancient architectural modular kits, spatial puzzle chambers, and environmental discovery cues.',
    role: '3D Level & Prop Designer',
    contribution: [
      'Modeled modular temple kit pieces in Maya/3ds Max and assembled multi-room puzzle sequences.',
      'Designed line-of-sight alignment puzzles and relic interaction feedback.',
    ],
    designObjectives: [
      'Teach puzzle rules organically through room architecture before introducing multi-step combinations.',
    ],
    gameplaySystems: [
      'Modular Environment Kit Architecture',
      'Spatial Sightline & Relic Alignment Puzzles',
    ],
    designDecisions: [
      'Positioned entry camera vistas to immediately reveal the locked sanctum goal before routing the player through side mechanism chambers.',
    ],
    tools: ['Unreal Engine', 'Maya', '3ds Max'],
    screenshots: [
      {
        src: '/assets/portfolio/unearthed-secrets.png',
        caption: 'Unearthed Secrets, 3D environment and puzzle design',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/unearthed-secrets/slide-01.png',
        caption: 'Modular Temple Kit & Environmental Blockout',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/unearthed-secrets/slide-02.png',
        caption: 'Sanctum Sightline Framing & Puzzle Chambers',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/unearthed-secrets/slide-03.png',
        caption: 'Relic Props & Spatial Interaction Cues',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/unearthed-secrets/slide-04.png',
        caption: 'Lighting Atmosphere & Final Chamber Polish',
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
      'Archaeological memory-matching and glyph sequencing game pairing puzzle mechanics with ruin exploration.',
    overview:
      'Ancient Recall pairs pattern-recall puzzle mechanics with ancient glyph iconography and playable builds hosted on Itch.io.',
    role: 'Game & Systems Designer',
    contribution: [
      'Designed escalating symbol-recall rulesets, combo streaks, and atmospheric ruin UI.',
      'Iterated difficulty curves and feedback audio/visual cues for playable web/desktop release.',
    ],
    designObjectives: [
      'Transform classic pattern memory into a tense archaeological decoding experience.',
    ],
    gameplaySystems: [
      'Progressive Glyph Sequence Recall',
      'Time-Pressure & Streak Scoring Multipliers',
    ],
    designDecisions: [
      'Paired distinct geometric silhouettes with warm/cool accent glows so symbol recognition stays sharp under time pressure.',
    ],
    tools: ['Unity', 'UI/UX Design', 'Itch.io'],
    screenshots: [
      {
        src: '/assets/portfolio/ancient-recall.png',
        caption: 'Ancient Recall, archaeological puzzle prototype',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/ancient-recall/slide-01.png',
        caption: 'World Premise & Glyph Iconography System',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/ancient-recall/slide-02.png',
        caption: 'Core Memory-Decoding Loop & Progression',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/ancient-recall/slide-03.png',
        caption: 'Tile Board States & Feedback States',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/ancient-recall/slide-04.png',
        caption: 'HUD Layout & Diegetic Stone Framing',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/ancient-recall/slide-05.png',
        caption: 'Difficulty Tiers & Streak Tuning',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/ancient-recall/slide-06.png',
        caption: 'Playable Build Screens & Release Summary',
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
      'UI/UX product design and living design system for an offline-first doubles badminton analytics app with radial shot logging, voice capture, and partner chemistry networks.',
    overview:
      'Double Stats turns casual and competitive doubles badminton sessions into scannable post-match reports. Built for one-handed courtside use, it pairs Court Daylight and Arena Night themes with a 32-token design system, 4 color-vision modes, and SVG charts for momentum, partner chemistry, and rivalries.',
    role: 'Product Designer, UI/UX Systems & Visual Designer',
    contribution: [
      'Architected a dual-theme semantic token system across Court Daylight and Arena Night palettes, plus Protanopia, Deuteranopia, Tritanopia, and High-Contrast overrides.',
      'Designed the one-handed radial match logging wheel, live courtside voice logger, and zero-network offline-first sync workflow.',
      'Built custom data visualizations including the Chemistry Web partner graph, 12-hour Rivalry Clock Ring, and 3-column podium rankings.',
      'Authored a companion interactive showcase and living design-system specification comparing 390px mobile, 768px tablet, and desktop breakpoints.',
    ],
    designObjectives: [
      'Keep live score and shot logging under 1.5 seconds per rally with one thumb while holding a racket.',
      'Ensure every status indicator, chart series, and action remains distinguishable across 4 color-vision deficiency modes.',
      'Translate multi-match win/loss telemetry into playful, shareable summaries without dashboard clutter.',
    ],
    gameplaySystems: [
      'Radial Shot & Point Logging Wheel',
      'Hands-Free Courtside Voice Match Logger',
      'Chemistry Web Partner Synergy Visualization',
      'Rivalry Clock Ring & Podium Ranking Hierarchy',
    ],
    designDecisions: [
      'Adopted Barlow Semi Condensed and Bebas Neue tabular numerals to lock high-velocity court score changes without horizontal jitter.',
      'Replaced dense spreadsheet tables with high-contrast bento snapshots, sparklines, and a Volt Lime accent token anchored against slate ink.',
      'Isolated surface elevation tokens from semantic win/loss tokens so switching themes or CVD palettes never breaks legibility.',
    ],
    tools: [
      'Figma',
      'Design Tokens CSS',
      'HTML / SVG Motion',
      'Accessibility Audits',
      'Android Mobile UI',
    ],
    screenshots: [
      {
        src: '/assets/case-studies/double-stats/cover.png',
        caption: 'Double Stats, courtside doubles analytics and design system',
        metricLabel: 'FEATURED COVER',
      },
      {
        src: '/assets/case-studies/double-stats/match-logging-wheel.png',
        caption: 'One-Handed Radial Match Logging Wheel & Rally State Controls',
        metricLabel: 'COURTSIDE UX',
      },
      {
        src: '/assets/case-studies/double-stats/voice-recording.png',
        caption: 'Hands-Free Voice Score Capture & Audio Parsing Feedback',
        metricLabel: 'VOICE LOGGER',
      },
      {
        src: '/assets/case-studies/double-stats/chemistry-web.png',
        caption: 'Partner Synergy Graph & Doubles Chemistry Network',
        metricLabel: 'CHEMISTRY WEB',
      },
      {
        src: '/assets/case-studies/double-stats/rivalry-clock-ring.png',
        caption: '12-Hour Rivalry Clock Ring & Head-to-Head Matchup Telemetry',
        metricLabel: 'RIVALRY CLOCK',
      },
      {
        src: '/assets/case-studies/double-stats/summaries-wrapped.png',
        caption: 'Shareable Season Wrapped & Post-Match Performance Cards',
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
          'Log point winners, errors, and court events effortlessly between rallies offline or courtside.',
      },
      {
        code: 'ANALYZE',
        title: 'Chemistry Web & Rivalry Ring',
        detail:
          'Surface partner win-rate synergies, momentum swings, and recurring head-to-head matchups.',
      },
      {
        code: 'ADAPT',
        title: 'Dual Theme + 4 CVD Palettes',
        detail:
          '32 semantic CSS tokens swap Court Daylight, Arena Night, and color-vision accessible palettes live.',
      },
    ],
    metricsNote:
      'Dual-page interactive UX case study + 32-token design system verified across mobile (390px), tablet (768px), and device captures.',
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
      'Stylized 3D character combining feline posture with cephalopod tentacles, sculpted and presented in real-time 3D.',
    overview:
      'Octapuss turns 2D hybrid creature turnarounds into a stylized 3D sculpt with a readable silhouette and real-time turntable presentation.',
    role: '3D Character Artist & Visual Designer',
    contribution: [
      'Developed creature concept sketches balancing cat-like facial expressions with octopus tentacle posture.',
      'Sculpted, retopologized, textured, and published an interactive real-time 3D model on Sketchfab.',
    ],
    designObjectives: [
      'Ensure the hybrid creature reads instantly in silhouette from every camera angle.',
    ],
    gameplaySystems: [
      '3D Character Sculpting & Silhouette Language',
      'Stylized PBR Shading & Turntable Look-Dev',
    ],
    designDecisions: [
      'Concentrated colour saturation around the expressive eyes and tentacle undersides to anchor viewer focus.',
    ],
    tools: ['Blender', 'Maya', 'Adobe Photoshop', 'Sketchfab'],
    screenshots: [
      {
        src: '/assets/portfolio/octapuss.png',
        caption: 'Octapuss, stylized 3D character design',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/octapuss/slide-01.png',
        caption: 'Concept Exploration & Hybrid Anatomy Studies',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/octapuss/slide-02.gif',
        caption: 'Animated 3D Turntable & Silhouette Motion',
        metricLabel: 'TURNTABLE',
      },
      {
        src: '/assets/case-studies/octapuss/slide-03.png',
        caption: 'Shader Look-Dev & Surface Material Passes',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/octapuss/slide-04.gif',
        caption: 'Interactive Pose & Expression Loop',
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
      'Atmospheric worldbuilding, environmental mood keyframes, and motion look-development contrasting icy stillness with slow thaw.',
    overview:
      'Thawn is a visual development and motion direction piece studying high tonal contrast, atmospheric perspective, and composition.',
    role: 'Visual Designer & Environment Artist',
    contribution: [
      'Authored sequential environment frames and colour scripts establishing atmospheric depth.',
      'Produced a looping motion visual reel capturing environmental transitions.',
    ],
    designObjectives: [
      'Evoke scale and quiet tension through restrained value palettes and directional rim light.',
    ],
    gameplaySystems: [
      'Atmospheric Colour Scripting',
      'Environment Keyframe & Motion Look-Dev',
    ],
    designDecisions: [
      'Paired muted glacial blues with warm highlights to separate foreground ice from background peaks.',
    ],
    tools: ['Adobe Photoshop', 'After Effects', 'Blender'],
    screenshots: [
      {
        src: '/assets/portfolio/thawn.png',
        caption: 'Thawn, atmospheric worldbuilding cover',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/thawn/slide-01.png',
        caption: 'World Mood Keyframe & Tonal Separation',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/thawn/slide-02.png',
        caption: 'Architectural Scale & Horizon Framing',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/thawn/slide-03.png',
        caption: 'Lighting Temperature & Atmospheric Depth',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/thawn/slide-04.png',
        caption: 'Detail Textures & Surface Studies',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/thawn/slide-05.png',
        caption: 'Sequential Story Beats',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/thawn/slide-06.png',
        caption: 'Final Key Art Composition',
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
      'Energetic brand identity, custom lettering, and animated emblem system created for an expressive crew collective.',
    overview:
      'Thadaaladi Crew combines South-Indian street vernacular with geometric iconography, kinetic logo animations, and matching apparel and social assets.',
    role: 'Brand & Motion Designer',
    contribution: [
      'Designed custom display wordmarks, mascot badges, and high-contrast brand colour palettes.',
      'Animated kinetic logo stings and looping social motion assets.',
    ],
    designObjectives: [
      'Capture kinetic crew energy across both static emblems and looping motion graphics.',
    ],
    gameplaySystems: [
      'Custom Display Typography & Mascot Marks',
      'Kinetic Motion Identity System',
    ],
    designDecisions: [
      'Constructed thick-stroke modular letterforms that hold clarity at small avatar sizes and high-motion loops.',
    ],
    tools: ['Adobe Illustrator', 'Photoshop', 'After Effects'],
    screenshots: [
      {
        src: '/assets/portfolio/thadaaladi-crew-1.png',
        caption: 'Thadaaladi Crew, brand identity cover',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/thadaaladi-crew-1/slide-01.png',
        caption: 'Wordmark Construction & Brand System',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/thadaaladi-crew-1/slide-02.png',
        caption: 'Iconography & Merchandise Applications',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/thadaaladi-crew-1/slide-03.gif',
        caption: 'Animated Identity Loop 01',
        metricLabel: 'MOTION 01',
      },
      {
        src: '/assets/case-studies/thadaaladi-crew-1/slide-04.gif',
        caption: 'Animated Identity Loop 02',
        metricLabel: 'MOTION 02',
      },
      {
        src: '/assets/case-studies/thadaaladi-crew-1/slide-05.gif',
        caption: 'Kinetic Sticker & Emblem Study',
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
      'Expressive character silhouettes, stylized framing, and visual narrative studies.',
    overview:
      'A visual storytelling study focusing on mechanical silhouette contrast, playful staging, and expressive gesture inspired by stylized sci-fi animation.',
    role: 'Visual Designer & Illustrator',
    contribution: [
      'Developed character shape language contrasting angular robotics with organic feline motion.',
      'Framed sequential story panels emphasizing visual punchlines and colour contrast.',
    ],
    designObjectives: [
      'Communicate personality and narrative beats without dialogue.',
    ],
    gameplaySystems: [
      'Shape-Language Silhouette Design',
      'Sequential Visual Staging',
    ],
    designDecisions: [
      'Used high-contrast turquoise and warm amber rim highlights to separate mechanical forms from dark industrial backgrounds.',
    ],
    tools: ['Adobe Photoshop', 'Illustrator', 'Digital Illustration'],
    screenshots: [
      {
        src: '/assets/portfolio/three-robots-cats.png',
        caption: 'Three Robots: Cats, character and narrative study',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/three-robots-cats/slide-01.png',
        caption: 'Character Lineup & Shape-Language Contrast',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/three-robots-cats/slide-02.png',
        caption: 'Sequential Story Beats & Staging',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/three-robots-cats/slide-03.png',
        caption: 'Rim Lighting & Colour Contrast Pass',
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
      'Expressive portrait illustration, typography pairing, and poster composition rooted in music and South-Asian contemporary culture.',
    overview:
      'Dhee studies sharp tonal contrast, rhythmic poster layouts, and painterly portrait rendering.',
    role: 'Visual Artist & Graphic Designer',
    contribution: [
      'Painted expressive portrait studies combining fine-art brushwork with bold graphic poster framing.',
      'Developed bespoke display typography lockups and colour variations.',
    ],
    designObjectives: [
      'Balance expressive human likeness with disciplined poster grid structure.',
    ],
    gameplaySystems: [
      'Editorial Poster Typography',
      'Digital Portrait Colour Studies',
    ],
    designDecisions: [
      'Anchored the composition around saturated warm skin tones framed by stark negative space.',
    ],
    tools: ['Adobe Photoshop', 'Illustrator', 'Procreate'],
    screenshots: [
      {
        src: '/assets/portfolio/dhee.png',
        caption: 'Dhee, portrait and poster art',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/dhee/slide-01.png',
        caption: 'Primary Poster Composition & Colour Key',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/dhee/slide-02.png',
        caption: 'Typography Lockups & Print Framing',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/dhee/slide-03.png',
        caption: 'Brushwork & Lighting Study Details',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/dhee/slide-05.png',
        caption: 'Alternate Colourway & Editorial Variant',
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
      'Character illustration examining bittersweet expression, chiaroscuro lighting, and textured digital brushwork.',
    overview:
      'Gloomsmile investigates emotional duality through restrained shadow palettes, subtle smile tension, and fine-art portrait lighting.',
    role: 'Illustrator & Concept Artist',
    contribution: [
      'Executed full value-to-colour digital painting passes exploring chiaroscuro mood.',
    ],
    designObjectives: [
      'Convey quiet psychological tension with minimal background clutter.',
    ],
    gameplaySystems: [
      'Chiaroscuro Value Hierarchy',
      'Expressive Facial Lighting',
    ],
    designDecisions: [
      'Used cool shadowed ambient fill contrasted against a single warm key light across the face.',
    ],
    tools: ['Adobe Photoshop', 'Procreate', 'Digital Painting'],
    screenshots: [
      {
        src: '/assets/portfolio/gloomsmile.png',
        caption: 'Gloomsmile, expressive illustration',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/gloomsmile/slide-01.png',
        caption: 'Value Structure & Lighting Breakdown',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/gloomsmile/slide-02.png',
        caption: 'Final Colour Render & Texture Detail',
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
      'Observational framing, shadow geometry, and cinematic composition informing virtual camera placement.',
    overview:
      'Sightrail studies leading lines, natural aperture framing, and tonal contrast across architectural and transit environments.',
    role: 'Visual Artist & Photographer',
    contribution: [
      'Shot and sequenced studies on perspective compression and chiaroscuro lighting.',
      'Edited a companion visual motion study synchronizing rhythm and environmental geometry.',
    ],
    designObjectives: [
      'Apply optical framing discipline directly to 3D environment camera staging.',
    ],
    gameplaySystems: [
      'Leading-Line Sightline Guidance',
      'Chiaroscuro Value Hierarchy',
    ],
    designDecisions: [
      'Emphasized strong foreground frames to establish immediate depth scale.',
    ],
    tools: ['Prime Lenses', 'Adobe Lightroom', 'DaVinci Resolve'],
    screenshots: [
      {
        src: '/assets/portfolio/sightrail.png',
        caption: 'Sightrail, optical framing and shadow geometry',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/sightrail/slide-01.png',
        caption: 'Leading Lines & Transit Architecture Framing',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/sightrail/slide-02.png',
        caption: 'Light Aperture & Silhouette Contrast',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/sightrail/slide-03.png',
        caption: 'Perspective Compression Study',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/sightrail/slide-04.png',
        caption: 'Lightroom Colour Grading & Mood',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/sightrail/slide-05.png',
        caption: 'Sequential Motion & Rhythm Study',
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
      'Sequential visual narrative and concept plates studying light emergence, confinement, and symbolic framing.',
    overview:
      'Mukti presents a multi-plate visual story built from environment studies, motif design, and shifting lighting moods.',
    role: 'Visual Storyteller & Concept Artist',
    contribution: [
      'Created sequential narrative illustrations and environmental mood boards.',
      'Unified colour transitions across story chapters to reflect emotional progression.',
    ],
    designObjectives: [
      'Guide emotional cadence purely through scale, light aperture, and colour warmth.',
    ],
    gameplaySystems: [
      'Sequential Narrative Framing',
      'Emotional Colour Arc',
    ],
    designDecisions: [
      'Transitioned from tight, cool-toned compositions into expansive warm horizons at the narrative climax.',
    ],
    tools: ['Adobe Photoshop', 'Procreate', 'Visual Storytelling'],
    screenshots: [
      {
        src: '/assets/portfolio/mukti.png',
        caption: 'Mukti, visual storytelling overview',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/mukti/slide-01.png',
        caption: 'Opening Frame & Visual Motif',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/mukti/slide-02.png',
        caption: 'Environment Mood & Scale Study',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/mukti/slide-03.png',
        caption: 'Sequential Story Beat 03',
        metricLabel: 'SLIDE 03',
      },
      {
        src: '/assets/case-studies/mukti/slide-04.png',
        caption: 'Light Emergence & Value Transition',
        metricLabel: 'SLIDE 04',
      },
      {
        src: '/assets/case-studies/mukti/slide-05.png',
        caption: 'Character & Silhouette Integration',
        metricLabel: 'SLIDE 05',
      },
      {
        src: '/assets/case-studies/mukti/slide-06.png',
        caption: 'Climactic Warm Horizon Plate',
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
      'Atmospheric colour keys, environment silhouettes, and painterly light studies for narrative game worlds.',
    overview:
      'Astra Veil explores visual development and worldbuilding through fine-art colour scripting, architectural scale studies, and narrative lighting.',
    role: 'Visual & Concept Designer',
    contribution: [
      'Created sequential colour keys establishing emotional beats across chapters.',
      'Designed environment silhouettes combining fine-art brushwork with readable game-space composition.',
    ],
    designObjectives: [
      'Bridge traditional BFA painting principles with interactive environment readability.',
    ],
    gameplaySystems: [
      'Narrative Colour Scripting',
      'Foreground-Midground-Background Silhouette Separation',
    ],
    designDecisions: [
      'Restricted each biome to a disciplined 3-value tonal structure so gameplay silhouettes remain legible against painterly backdrops.',
    ],
    tools: ['Adobe Photoshop', 'Illustrator', 'Colour Scripting'],
    screenshots: [
      {
        src: '/assets/portfolio/astra-veil.png',
        caption: 'Astra Veil, visual worldbuilding cover',
        metricLabel: 'COVER ART',
      },
      {
        src: '/assets/case-studies/astra-veil/slide-01.png',
        caption: 'Biome Colour Script & Three-Value Separation',
        metricLabel: 'SLIDE 01',
      },
      {
        src: '/assets/case-studies/astra-veil/slide-02.png',
        caption: 'Environment Silhouette & Scale Keyframe',
        metricLabel: 'SLIDE 02',
      },
      {
        src: '/assets/case-studies/astra-veil/slide-03.png',
        caption: 'Atmospheric Lighting & Narrative Beat Study',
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
  {
    id: 'enhance-google-pay-experience',
    slug: 'enhance-google-pay-experience',
    discipline: 'visual-design',
    title: 'Enhance Google Pay Experience',
    category: 'UI / UX Case Study · 2024',
    year: '2024',
    description:
      'Product UX and interface redesign built around faster bill splitting, clearer transaction states, and calmer mobile payment flows.',
    overview:
      'Published UI / UX case study on Behance examining friction points across peer-to-peer payment confirmation, bill categorization, and quick-action ergonomics.',
    role: 'UI / UX & Visual Designer',
    contribution: [
      'Audited end-to-end payment confirmation and bill-management journeys to reduce visual clutter and tap depth.',
      'Designed refined component hierarchy, scannable receipt states, and high-contrast mobile screens.',
    ],
    designObjectives: [
      'Make frequent financial actions faster to reach while keeping trust and clarity high.',
    ],
    gameplaySystems: [
      'Payment Flow Information Architecture',
      'Mobile Transaction State Hierarchy',
    ],
    designDecisions: [
      'Grouped contextual quick actions directly inside active threads so users complete split payments without menu hopping.',
    ],
    tools: ['Figma', 'Adobe Photoshop', 'UI / UX Case Study'],
    screenshots: [
      {
        src: '/assets/behance/enhance-google-pay-experience.png',
        caption: 'Enhance Google Pay Experience, Behance cover showcase',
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
  buildVisualsFeaturedEntry(
    'octapuss',
    'behance-184691717',
    '/assets/behance/octapuss.png',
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
        'Atmospheric colour keys, environment silhouettes, and painterly light studies for narrative worlds.',
      url: `${PORTFOLIO_BASE_URL}/astra-veil.html`,
    },
  ],
  selfhosting: [
    {
      title: 'Personal 4-Bay NAS & Self-Hosted Digital Studio',
      category: 'Home Storage & Local-First Infrastructure',
      year: '2025',
      description:
        'Compact personal network-attached storage managing raw game builds, texture libraries, and Git repositories.',
      url: PORTFOLIO_GITHUB_REPO_URL,
    },
  ],
  electronics: [
    {
      title: 'OctoPhase, interactive state systems',
      category: 'Experimental Game & System Design',
      year: '2024',
      description:
        'Rule-based state machines, feedback loops, and hardware-inspired interaction experiments.',
      url: `${PORTFOLIO_BASE_URL}/octophase.html`,
    },
  ],
  photography: [
    {
      title: 'Sightrail and Mukti, visual composition studies',
      category: 'Framing, Light & Visual Narrative',
      year: '2023',
      description:
        'Observational framing, shadow geometry, and cinematic composition informing virtual camera placement in games.',
      url: `${PORTFOLIO_BASE_URL}/sightrail.html`,
    },
  ],
  piano: [
    {
      title: 'Pro Football, dynamic match sound design',
      category: 'Interactive Audio & Crowd State System',
      year: '2025',
      description:
        'Designed the reactive match-context audio architecture linking crowd swell, pass tempo, and goal tension to live pitch events.',
      url: `${PORTFOLIO_BASE_URL}/pro-football.html`,
    },
  ],
  printing: [
    {
      title: 'Toyland Tussle, miniature physical blockouts',
      category: 'Tactile Level & Prop Prototyping',
      year: '2024',
      description:
        'Translating 3D digital meshes from Maya and 3ds Max into physical tabletop scale studies and character maquettes.',
      url: `${PORTFOLIO_BASE_URL}/toyland-tussle.html`,
    },
  ],
};
