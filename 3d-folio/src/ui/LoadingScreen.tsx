import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AssemblyBeatState,
  AssemblyPhaseId,
  PHASE_SHORT_NAMES,
} from '../animations/roomAssembly';
import {
  ClothPointerState,
  ClothSimState,
  ClothSimulation,
  buildClothBandPolygonPath,
  buildClothEdgeStripPath,
  buildClothOffsetLinePath,
  buildClothSpinePath,
  createClothSimulation,
  hasClothFallenOffScreen,
  resizeClothSimulation,
  sampleClothPointAt,
  stepClothSimulation,
  triggerClothDrop,
} from '../animations/clothPhysics';

export type LoadingScreenProps = {
  progress: number; // 0..100
  stageLabel: string;
  phase?: AssemblyPhaseId;
  beatState?: AssemblyBeatState;
  beatStateRef?: React.MutableRefObject<AssemblyBeatState>;
  progressRef?: React.MutableRefObject<number>;
  phaseRef?: React.MutableRefObject<AssemblyPhaseId>;
  stageTagRef?: React.MutableRefObject<string | null>;
  isReady: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
  onPeelComplete?: () => void;
};

const EQUALIZER_DOT_COUNT = 14;
const TICKER_SEGMENT =
  "LOADING PORTFOLIO /// DESIGNER & ARTIST /// GAME DESIGNER /// DEEN'S PORTFOLIO /// CONSTRUCTION IN PROGRESS /// ";
const FULL_TICKER_TEXT = `${TICKER_SEGMENT}${TICKER_SEGMENT}${TICKER_SEGMENT}`;

const PCT_START_U = 0.556;
const STAGE_END_U = 0.788;

/**
 * Builds a true semicircular-end-cap stadium capsule following the curved Verlet ribbon spine.
 */
function buildCurvedCapsulePath(
  sim: ClothSimulation,
  uStart: number,
  uEnd: number,
  halfHeightPx: number,
  samples = 11,
): string {
  const clampedStart = Math.max(0.05, Math.min(0.95, uStart));
  const clampedEnd = Math.max(clampedStart + 0.002, Math.min(0.98, uEnd));

  const topPts: { x: number; y: number }[] = [];
  const botPts: { x: number; y: number }[] = [];

  for (let i = 0; i < samples; i++) {
    const t = i / (samples - 1);
    const u = clampedStart + (clampedEnd - clampedStart) * t;
    const pt = sampleClothPointAt(sim, u);
    const curlLift = pt.z * 0.08;
    topPts.push({
      x: pt.x + pt.nx * -halfHeightPx,
      y: pt.y + pt.ny * -halfHeightPx - curlLift,
    });
    botPts.push({
      x: pt.x + pt.nx * halfHeightPx,
      y: pt.y + pt.ny * halfHeightPx - curlLift,
    });
  }

  const startPt = sampleClothPointAt(sim, clampedStart);
  const endPt = sampleClothPointAt(sim, clampedEnd);
  const startCurl = startPt.z * 0.08;
  const endCurl = endPt.z * 0.08;

  let d = `M ${topPts[0].x.toFixed(2)} ${topPts[0].y.toFixed(2)}`;
  for (let i = 1; i < topPts.length; i++) {
    d += ` L ${topPts[i].x.toFixed(2)} ${topPts[i].y.toFixed(2)}`;
  }

  // Right semicircular end-cap (from -PI/2 through 0 to +PI/2 in local tangent/normal frame)
  const capSteps = 5;
  for (let s = 1; s <= capSteps; s++) {
    const ang = -Math.PI * 0.5 + (s / capSteps) * Math.PI;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const px = endPt.x + endPt.tx * (cosA * halfHeightPx) + endPt.nx * (sinA * halfHeightPx);
    const py =
      endPt.y +
      endPt.ty * (cosA * halfHeightPx) +
      endPt.ny * (sinA * halfHeightPx) -
      endCurl;
    d += ` L ${px.toFixed(2)} ${py.toFixed(2)}`;
  }

  for (let i = botPts.length - 2; i >= 0; i--) {
    d += ` L ${botPts[i].x.toFixed(2)} ${botPts[i].y.toFixed(2)}`;
  }

  // Left semicircular end-cap (from +PI/2 through PI to 3*PI/2)
  for (let s = 1; s < capSteps; s++) {
    const ang = Math.PI * 0.5 + (s / capSteps) * Math.PI;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const px =
      startPt.x + startPt.tx * (cosA * halfHeightPx) + startPt.nx * (sinA * halfHeightPx);
    const py =
      startPt.y +
      startPt.ty * (cosA * halfHeightPx) +
      startPt.ny * (sinA * halfHeightPx) -
      startCurl;
    d += ` L ${px.toFixed(2)} ${py.toFixed(2)}`;
  }

  d += ' Z';
  return d;
}

function computeCapsuleSpanU(
  spanPx: number,
  pctTextWidthPx: number,
  stageTextWidthPx: number,
): { capsuleStartU: number; capsuleEndU: number } {
  const padPx = 22;
  const minU = PCT_START_U + (pctTextWidthPx + padPx) / spanPx;
  const maxU = STAGE_END_U - (stageTextWidthPx + padPx) / spanPx;
  const availU = Math.max(0.028, maxU - minU);
  const desiredU = Math.min(availU, 136 / spanPx);
  const midU = (minU + maxU) * 0.5;
  return {
    capsuleStartU: midU - desiredU * 0.5,
    capsuleEndU: midU + desiredU * 0.5,
  };
}

function computeDotsSpanU(
  spanPx: number,
  constructionTextWidthPx: number,
): { dotsStartU: number; dotsEndU: number } {
  const textStartU = 0.215;
  const minGapU = Math.max(
    268 / spanPx,
    (constructionTextWidthPx + 28) / spanPx,
  );
  return {
    dotsStartU: Math.min(0.415, textStartU + minGapU),
    dotsEndU: 0.452,
  };
}

function createStripPair(vpW: number, vpH: number) {
  const bottomSim = createClothSimulation({
    id: 'bottom-telemetry',
    viewportWidth: vpW,
    viewportHeight: vpH,
    tiltDeg: -8.5,
    nodeCount: 23,
    spanRatio: 1.65,
    dropOrder: 'right-first',
    dropDelaySec: 0.08,
    peelDurationSec: 0.5,
    phaseOffset: 0.35,
  });
  const topSim = createClothSimulation({
    id: 'top-hazard',
    viewportWidth: vpW,
    viewportHeight: vpH,
    tiltDeg: 9.5,
    nodeCount: 23,
    spanRatio: 1.65,
    dropOrder: 'left-first',
    dropDelaySec: 0,
    peelDurationSec: 0.54,
    phaseOffset: 1.65,
  });
  return { bottomSim, topSim };
}

/**
 * Desktop-only transparent crossed turquoise hazard-tape & obsidian-teal telemetry loading overlay
 * layered directly over the live assembling 3D studio scene.
 * Rendered at 60fps via direct SVG DOM attribute mutations driven by the Verlet tape engine.
 */
export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  progress,
  phase = 'foundation',
  beatState,
  beatStateRef,
  progressRef,
  phaseRef,
  stageTagRef,
  isReady,
  errorMessage,
  onRetry,
  onPeelComplete,
}) => {
  const uid = useId().replace(/:/g, '');
  const bottomSpineId = `bottom-tape-spine-${uid}`;
  const topSpineId = `top-tape-spine-${uid}`;
  const darkGradId = `obsidian-tape-grad-${uid}`;
  const turqGradId = `turquoise-tape-grad-${uid}`;
  const chevronPatId = `hazard-chevron-pat-${uid}`;
  const capsuleFillGradId = `capsule-fill-grad-${uid}`;
  const capsuleGlowId = `capsule-glow-${uid}`;

  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );
  const [shouldUnmount, setShouldUnmount] = useState<boolean>(() =>
    Boolean(isReady && !errorMessage),
  );

  // Synchronous initial geometry so Frame 0 already renders tilted ribbons, borders, dots, capsule & text together
  const initialSvgGeometry = useMemo(() => {
    const vpW = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const vpH = typeof window !== 'undefined' ? window.innerHeight : 900;
    const { bottomSim, topSim } = createStripPair(vpW, vpH);
    const spanPx = bottomSim.viewportWidth * bottomSim.spanRatio;
    const { dotsStartU, dotsEndU } = computeDotsSpanU(spanPx, 232);
    const { capsuleStartU, capsuleEndU } = computeCapsuleSpanU(spanPx, 110, 154);

    const dots = Array.from({ length: EQUALIZER_DOT_COUNT }, (_, i) => {
      const tDot = i / (EQUALIZER_DOT_COUNT - 1);
      const uDot = dotsStartU + tDot * (dotsEndU - dotsStartU);
      const pt = sampleClothPointAt(bottomSim, uDot);
      return {
        cx: pt.x.toFixed(2),
        cy: pt.y.toFixed(2),
        r: '2.20',
        opacity: (0.45 * (1 - tDot * 0.65)).toFixed(3),
      };
    });

    return {
      vpW,
      vpH,
      bottomShadow: buildClothBandPolygonPath(bottomSim, 26.5, 0, 11),
      bottomBody: buildClothBandPolygonPath(bottomSim, 25),
      bottomSheen: buildClothBandPolygonPath(bottomSim, 20),
      bottomPinTop: buildClothOffsetLinePath(bottomSim, -20.5),
      bottomPinBot: buildClothOffsetLinePath(bottomSim, 20.5),
      bottomSpine: buildClothSpinePath(bottomSim),
      capsuleTrack: buildCurvedCapsulePath(
        bottomSim,
        capsuleStartU,
        capsuleEndU,
        6.2,
        11,
      ),
      capsuleFill: buildCurvedCapsulePath(
        bottomSim,
        capsuleStartU,
        capsuleStartU + (capsuleEndU - capsuleStartU) * 0.05,
        4.1,
        11,
      ),
      dots,
      topShadow: buildClothBandPolygonPath(topSim, 27.5, 0, 12),
      topBody: buildClothBandPolygonPath(topSim, 26),
      topSheen: buildClothBandPolygonPath(topSim, 20),
      topChevronTop: buildClothEdgeStripPath(topSim, -26, -20.5),
      topChevronBot: buildClothEdgeStripPath(topSim, 20.5, 26),
      topHairTopOuter: buildClothOffsetLinePath(topSim, -26),
      topHairTopInner: buildClothOffsetLinePath(topSim, -20.5),
      topHairBotInner: buildClothOffsetLinePath(topSim, 20.5),
      topHairBotOuter: buildClothOffsetLinePath(topSim, 26),
      topSpine: buildClothSpinePath(topSim),
    };
  }, []);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Bottom dark telemetry ribbon refs
  const bottomShadowRef = useRef<SVGPathElement | null>(null);
  const bottomBodyRef = useRef<SVGPathElement | null>(null);
  const bottomSheenRef = useRef<SVGPathElement | null>(null);
  const bottomPinTopRef = useRef<SVGPathElement | null>(null);
  const bottomPinBotRef = useRef<SVGPathElement | null>(null);
  const bottomSpineRef = useRef<SVGPathElement | null>(null);
  const constructionTextElRef = useRef<SVGTextElement | null>(null);
  const pctTextElRef = useRef<SVGTextElement | null>(null);
  const stageTextElRef = useRef<SVGTextElement | null>(null);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const pctTextPathRef = useRef<SVGTextPathElement | null>(null);
  const stageTextPathRef = useRef<SVGTextPathElement | null>(null);
  const capsuleTrackRef = useRef<SVGPathElement | null>(null);
  const capsuleFillRef = useRef<SVGPathElement | null>(null);

  // Top turquoise hazard ribbon refs
  const topShadowRef = useRef<SVGPathElement | null>(null);
  const topBodyRef = useRef<SVGPathElement | null>(null);
  const topSheenRef = useRef<SVGPathElement | null>(null);
  const topChevronTopRef = useRef<SVGPathElement | null>(null);
  const topChevronBotRef = useRef<SVGPathElement | null>(null);
  const topHairTopOuterRef = useRef<SVGPathElement | null>(null);
  const topHairTopInnerRef = useRef<SVGPathElement | null>(null);
  const topHairBotInnerRef = useRef<SVGPathElement | null>(null);
  const topHairBotOuterRef = useRef<SVGPathElement | null>(null);
  const topSpineRef = useRef<SVGPathElement | null>(null);

  const latestPropsRef = useRef({
    progress,
    phase,
    beatState: beatState ?? { beatIndex: 0, beatFraction: 0, pulse: 1 },
    beatStateRef,
    progressRef,
    phaseRef,
    stageTagRef,
    isReady,
    errorMessage,
    onPeelComplete,
  });
  latestPropsRef.current = {
    progress,
    phase,
    beatState: beatState ?? { beatIndex: 0, beatFraction: 0, pulse: 1 },
    beatStateRef,
    progressRef,
    phaseRef,
    stageTagRef,
    isReady,
    errorMessage,
    onPeelComplete,
  };

  const peelCompleteCalledRef = useRef(false);

  useEffect(() => {
    const onResizeCheck = () => {
      setIsMobileViewport(window.innerWidth < 768);
    };
    window.addEventListener('resize', onResizeCheck);
    return () => window.removeEventListener('resize', onResizeCheck);
  }, []);

  useEffect(() => {
    if (shouldUnmount || isMobileViewport) {
      if (!peelCompleteCalledRef.current) {
        peelCompleteCalledRef.current = true;
        latestPropsRef.current.onPeelComplete?.();
      }
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const vpW = window.innerWidth;
    const vpH = window.innerHeight;
    const { bottomSim, topSim } = createStripPair(vpW, vpH);

    const pointerState: ClothPointerState = {
      x: vpW * 0.5,
      y: vpH * 0.5,
      vx: 0,
      vy: 0,
      active: false,
    };
    let lastPointerTime = performance.now();

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(0.004, (now - lastPointerTime) * 0.001);
      pointerState.vx = (e.clientX - pointerState.x) / dt;
      pointerState.vy = (e.clientY - pointerState.y) / dt;
      pointerState.x = e.clientX;
      pointerState.y = e.clientY;
      pointerState.active = true;
      lastPointerTime = now;
    };

    const onPointerLeave = () => {
      pointerState.active = false;
      pointerState.vx = 0;
      pointerState.vy = 0;
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (svgRef.current) {
        svgRef.current.setAttribute('viewBox', `0 0 ${w} ${h}`);
      }
      resizeClothSimulation(bottomSim, w, h);
      resizeClothSimulation(topSim, w, h);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let fallbackTimer = 0;
    let dropTriggered = false;
    let lastTimeMs = performance.now();
    let cachedConstructionTextWidth = 232;
    let cachedPctTextWidth = 110;
    let cachedStageTextWidth = 154;
    let lastRenderedPct = -1;
    let lastRenderedStageTag = '';
    let lastMeasuredStageTag = '';
    let lastMeasuredWidth = -1;
    let fontsDirty = true;

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        fontsDirty = true;
      });
    }

    const finishPeel = () => {
      if (containerRef.current) {
        containerRef.current.setAttribute('data-cloth-state', 'settled');
      }
      if (!peelCompleteCalledRef.current) {
        peelCompleteCalledRef.current = true;
        latestPropsRef.current.onPeelComplete?.();
      }
      setShouldUnmount(true);
    };

    const renderFrame = (nowMs: number) => {
      const dtSec = Math.min(0.15, Math.max(0.001, (nowMs - lastTimeMs) * 0.001));
      lastTimeMs = nowMs;
      const timeSec = nowMs * 0.001;

      const {
        progress: propProg,
        phase: propPhase,
        beatState: propBeat,
        beatStateRef: liveBeatRef,
        progressRef: liveProgressRef,
        phaseRef: livePhaseRef,
        stageTagRef: liveStageTagRef,
        isReady: readyNow,
        errorMessage: errMsg,
      } = latestPropsRef.current;
      const rawProg = liveProgressRef ? liveProgressRef.current : propProg;
      const curPhase = livePhaseRef ? livePhaseRef.current : propPhase;
      const curStageTag =
        liveStageTagRef?.current ?? PHASE_SHORT_NAMES[curPhase] ?? 'LOADING';
      const curBeat = liveBeatRef ? liveBeatRef.current : propBeat;

      if (readyNow && !errMsg && !dropTriggered) {
        dropTriggered = true;
        if (prefersReducedMotion) {
          fallbackTimer = window.setTimeout(finishPeel, 80);
        } else {
          triggerClothDrop(topSim);
          triggerClothDrop(bottomSim);
          fallbackTimer = window.setTimeout(finishPeel, 2100);
        }
      }

      if (pointerState.active && nowMs - lastPointerTime > 120) {
        pointerState.vx *= 0.82;
        pointerState.vy *= 0.82;
      }

      stepClothSimulation(bottomSim, dtSec, timeSec, curBeat, pointerState);
      stepClothSimulation(topSim, dtSec, timeSec, curBeat, pointerState);

      const curW = bottomSim.viewportWidth;
      const curH = bottomSim.viewportHeight;
      const pct = Math.max(0, Math.min(100, Math.round(rawProg)));
      const beatPulse = curBeat.pulse;
      const beatFraction = curBeat.beatFraction;

      // 1. Mutate Bottom Dark Obsidian-Teal Telemetry Ribbon
      bottomShadowRef.current?.setAttribute(
        'd',
        buildClothBandPolygonPath(bottomSim, 26.5, 0, 11),
      );
      bottomBodyRef.current?.setAttribute(
        'd',
        buildClothBandPolygonPath(bottomSim, 25),
      );
      if (bottomSheenRef.current) {
        bottomSheenRef.current.setAttribute(
          'd',
          buildClothBandPolygonPath(bottomSim, 20),
        );
        const midZ = Math.abs(bottomSim.nodes[11]?.z ?? 0);
        bottomSheenRef.current.setAttribute(
          'opacity',
          (0.08 + beatPulse * 0.14 + Math.min(0.14, midZ * 0.008)).toFixed(3),
        );
      }
      bottomPinTopRef.current?.setAttribute(
        'd',
        buildClothOffsetLinePath(bottomSim, -20.5),
      );
      bottomPinBotRef.current?.setAttribute(
        'd',
        buildClothOffsetLinePath(bottomSim, 20.5),
      );
      bottomSpineRef.current?.setAttribute('d', buildClothSpinePath(bottomSim));

      // Update textContent ONLY when pct or stage tag actually changes
      if (pct !== lastRenderedPct || curStageTag !== lastRenderedStageTag) {
        lastRenderedPct = pct;
        lastRenderedStageTag = curStageTag;
        if (pctTextPathRef.current) {
          pctTextPathRef.current.textContent = `${pct}% LOADING`;
        }
        if (stageTextPathRef.current) {
          stageTextPathRef.current.textContent = `${curStageTag}... ${pct}%`;
        }
      }

      // Measure SVG text lengths ONLY when stage label, viewport width, or font-ready state changes (zero per-% forced reflows)
      if (
        fontsDirty ||
        curStageTag !== lastMeasuredStageTag ||
        curW !== lastMeasuredWidth
      ) {
        fontsDirty = false;
        lastMeasuredStageTag = curStageTag;
        lastMeasuredWidth = curW;
        try {
          const cLen = constructionTextElRef.current?.getComputedTextLength();
          if (cLen && cLen > 40) cachedConstructionTextWidth = cLen;
          const pLen = pctTextElRef.current?.getComputedTextLength();
          if (pLen && pLen > 20) cachedPctTextWidth = Math.max(114, pLen);
          const sLen = stageTextElRef.current?.getComputedTextLength();
          if (sLen && sLen > 20) cachedStageTextWidth = Math.max(138, sLen);
        } catch {
          // Ignore SVG layout measurement errors in headless environments
        }
      }

      const spanPx = curW * bottomSim.spanRatio;
      const { dotsStartU, dotsEndU } = computeDotsSpanU(
        spanPx,
        cachedConstructionTextWidth,
      );

      for (let i = 0; i < EQUALIZER_DOT_COUNT; i++) {
        const dotEl = dotRefs.current[i];
        if (!dotEl) continue;
        const tDot = i / (EQUALIZER_DOT_COUNT - 1);
        const uDot = dotsStartU + tDot * (dotsEndU - dotsStartU);
        const pt = sampleClothPointAt(bottomSim, uDot);

        const chasePhase = beatFraction * EQUALIZER_DOT_COUNT;
        const rawDist = Math.abs(chasePhase - i);
        const wrappedDist = Math.min(rawDist, EQUALIZER_DOT_COUNT - rawDist);
        const wave = Math.exp(-wrappedDist * 0.95);
        const centerFade = 1 - tDot * 0.65;

        dotEl.setAttribute('cx', pt.x.toFixed(2));
        dotEl.setAttribute('cy', pt.y.toFixed(2));
        dotEl.setAttribute('r', (2.0 + wave * 1.9).toFixed(2));
        dotEl.setAttribute(
          'opacity',
          ((0.28 + wave * 0.72) * centerFade).toFixed(3),
        );
      }

      // Right Arm: Flexible Curved Capsule Progress Bar safely between `{pct}% LOADING` and `{STAGE}... {pct}%`
      const { capsuleStartU, capsuleEndU } = computeCapsuleSpanU(
        spanPx,
        cachedPctTextWidth,
        cachedStageTextWidth,
      );
      capsuleTrackRef.current?.setAttribute(
        'd',
        buildCurvedCapsulePath(bottomSim, capsuleStartU, capsuleEndU, 6.2, 11),
      );
      const fillRatio = rawProg <= 0 ? 0.04 : Math.max(0.06, Math.min(1, rawProg / 100));
      const fillEndU = capsuleStartU + (capsuleEndU - capsuleStartU) * fillRatio;
      capsuleFillRef.current?.setAttribute(
        'd',
        buildCurvedCapsulePath(
          bottomSim,
          capsuleStartU,
          fillEndU,
          3.9 + beatPulse * 0.7,
          11,
        ),
      );

      // 2. Mutate Top Vibrant Turquoise Hazard Ribbon (+9.5deg)
      topShadowRef.current?.setAttribute(
        'd',
        buildClothBandPolygonPath(topSim, 27.5, 0, 12),
      );
      topBodyRef.current?.setAttribute(
        'd',
        buildClothBandPolygonPath(topSim, 26),
      );
      if (topSheenRef.current) {
        topSheenRef.current.setAttribute(
          'd',
          buildClothBandPolygonPath(topSim, 20),
        );
        const topZ = Math.abs(topSim.nodes[11]?.z ?? 0);
        topSheenRef.current.setAttribute(
          'opacity',
          (0.10 + beatPulse * 0.14 + Math.min(0.15, topZ * 0.008)).toFixed(3),
        );
      }
      topChevronTopRef.current?.setAttribute(
        'd',
        buildClothEdgeStripPath(topSim, -26, -20.5),
      );
      topChevronBotRef.current?.setAttribute(
        'd',
        buildClothEdgeStripPath(topSim, 20.5, 26),
      );
      topHairTopOuterRef.current?.setAttribute(
        'd',
        buildClothOffsetLinePath(topSim, -26),
      );
      topHairTopInnerRef.current?.setAttribute(
        'd',
        buildClothOffsetLinePath(topSim, -20.5),
      );
      topHairBotInnerRef.current?.setAttribute(
        'd',
        buildClothOffsetLinePath(topSim, 20.5),
      );
      topHairBotOuterRef.current?.setAttribute(
        'd',
        buildClothOffsetLinePath(topSim, 26),
      );
      topSpineRef.current?.setAttribute('d', buildClothSpinePath(topSim));

      // Update cloth state telemetry attribute
      const clothState: ClothSimState =
        hasClothFallenOffScreen(topSim, curH) &&
        hasClothFallenOffScreen(bottomSim, curH)
          ? 'settled'
          : dropTriggered
            ? 'falling'
            : 'swaying';

      if (containerRef.current) {
        containerRef.current.setAttribute('data-cloth-state', clothState);
        containerRef.current.setAttribute('data-beat', String(curBeat.beatIndex));
      }

      if (dropTriggered && clothState === 'settled') {
        window.clearTimeout(fallbackTimer);
        finishPeel();
        return;
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(fallbackTimer);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
    };
  }, [isMobileViewport, shouldUnmount]);

  if (isMobileViewport || (shouldUnmount && !errorMessage)) {
    return null;
  }

  const clampedPercent = Math.max(
    0,
    Math.min(100, Math.round(progressRef ? progressRef.current : progress)),
  );
  const initialStageLabel =
    stageTagRef?.current ?? PHASE_SHORT_NAMES[phase] ?? 'LOADING';

  return (
    <div
      ref={containerRef}
      data-testid="workspace-loading-screen"
      data-cloth-state={isReady && !errorMessage ? 'falling' : 'swaying'}
      data-ready={isReady ? 'true' : 'false'}
      data-phase={phase}
      data-beat={beatState?.beatIndex ?? 0}
      role="status"
      aria-live="polite"
      className={`hidden md:block fixed inset-0 z-50 bg-transparent select-none overflow-hidden ${
        isReady && !errorMessage ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Screen-reader accessible progressbar telemetry */}
      <div
        role="progressbar"
        aria-label="Loading 3D studio workspace"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clampedPercent}
        className="sr-only"
      >
        {PHASE_SHORT_NAMES[phase]} {clampedPercent}%
      </div>

      {/* Real-time SVG Crossed Construction Tape Canvas */}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${initialSvgGeometry.vpW} ${initialSvgGeometry.vpH}`}
        preserveAspectRatio="none"
        className="w-full h-full block overflow-visible"
        aria-hidden="true"
      >
        <defs>
          {/* Obsidian-Teal Telemetry Ribbon Gradient */}
          <linearGradient id={darkGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#062228" />
            <stop offset="50%" stopColor="#092E36" />
            <stop offset="100%" stopColor="#04151A" />
          </linearGradient>

          {/* Vibrant Turquoise Hazard Tape Gradient */}
          <linearGradient id={turqGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#12B1B3" />
            <stop offset="52%" stopColor="#0B878B" />
            <stop offset="100%" stopColor="#076A70" />
          </linearGradient>

          {/* Rotated -55deg Chevron Pattern for Top & Bottom Tape Borders */}
          <pattern
            id={chevronPatId}
            width="14"
            height="14"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-55)"
          >
            <rect width="14" height="14" fill="#18BAC0" />
            <rect width="7" height="14" fill="#04252A" />
          </pattern>

          {/* Glowing Cyan/Turquoise Progress Capsule Fill */}
          <linearGradient
            id={capsuleFillGradId}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#0B6E74" />
            <stop offset="55%" stopColor="#1BCAD0" />
            <stop offset="100%" stopColor="#89FFF7" />
          </linearGradient>

          {/* Compact Glow Filter ONLY for the small capsule fill path */}
          <filter
            id={capsuleGlowId}
            x="-20%"
            y="-80%"
            width="140%"
            height="260%"
          >
            <feGaussianBlur stdDeviation="2.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Curved Spine Paths for <textPath> — pre-populated on Frame 0 */}
          <path
            id={bottomSpineId}
            ref={bottomSpineRef}
            d={initialSvgGeometry.bottomSpine}
          />
          <path
            id={topSpineId}
            ref={topSpineRef}
            d={initialSvgGeometry.topSpine}
          />
        </defs>

        {/* ================================================================
            BOTTOM RIBBON (-8.5deg): DARK OBSIDIAN-TEAL TELEMETRY STRIP
            ================================================================ */}
        <g>
          <path
            ref={bottomShadowRef}
            d={initialSvgGeometry.bottomShadow}
            fill="rgba(2, 12, 16, 0.34)"
          />
          <path
            ref={bottomBodyRef}
            d={initialSvgGeometry.bottomBody}
            fill={`url(#${darkGradId})`}
          />
          <path
            ref={bottomSheenRef}
            d={initialSvgGeometry.bottomSheen}
            fill="rgba(77, 228, 233, 0.25)"
            opacity="0.12"
          />
          <path
            ref={bottomPinTopRef}
            d={initialSvgGeometry.bottomPinTop}
            fill="none"
            stroke="#22D3D8"
            strokeWidth="1.5"
            opacity="0.92"
          />
          <path
            ref={bottomPinBotRef}
            d={initialSvgGeometry.bottomPinBot}
            fill="none"
            stroke="#22D3D8"
            strokeWidth="1.5"
            opacity="0.92"
          />

          {/* Left Arm: CONSTRUCTION IN PROGRESS */}
          <text
            ref={constructionTextElRef}
            fill="#4DE4E9"
            fontSize="12.5"
            fontWeight="700"
            letterSpacing="0.16em"
            fontFamily='"Manrope", system-ui, sans-serif'
            dominantBaseline="central"
          >
            <textPath href={`#${bottomSpineId}`} startOffset="21.5%">
              CONSTRUCTION IN PROGRESS
            </textPath>
          </text>

          {/* Left Arm: 14 Circular Equalizer Dots riding curved spline */}
          {initialSvgGeometry.dots.map((dot, i) => (
            <circle
              key={i}
              ref={(el) => {
                dotRefs.current[i] = el;
              }}
              cx={dot.cx}
              cy={dot.cy}
              r={dot.r}
              fill="#4DE4E9"
              opacity={dot.opacity}
            />
          ))}

          {/* Right Arm: {pct}% LOADING */}
          <text
            ref={pctTextElRef}
            fill="#F8FAFC"
            fontSize="12.5"
            fontWeight="800"
            letterSpacing="0.10em"
            fontFamily='"Manrope", system-ui, sans-serif'
            style={{ fontVariantNumeric: 'tabular-nums' }}
            dominantBaseline="central"
          >
            <textPath
              ref={pctTextPathRef}
              href={`#${bottomSpineId}`}
              startOffset={`${(PCT_START_U * 100).toFixed(1)}%`}
              data-testid="workspace-loading-percent"
            >
              {clampedPercent}% LOADING
            </textPath>
          </text>

          {/* Right Arm: Flexible Curved Stadium Capsule Progress Bar */}
          <path
            ref={capsuleTrackRef}
            d={initialSvgGeometry.capsuleTrack}
            fill="#021216"
            stroke="#2ED3D6"
            strokeWidth="1.4"
          />
          <path
            ref={capsuleFillRef}
            d={initialSvgGeometry.capsuleFill}
            fill={`url(#${capsuleFillGradId})`}
            filter={`url(#${capsuleGlowId})`}
          />

          {/* Right Arm: Stage Readout (FOUNDATION... 24%, etc.) */}
          <text
            ref={stageTextElRef}
            fill="#4DE4E9"
            fontSize="11"
            fontWeight="600"
            letterSpacing="0.11em"
            fontFamily='"IBM Plex Mono", ui-monospace, monospace'
            style={{ fontVariantNumeric: 'tabular-nums' }}
            dominantBaseline="central"
          >
            <textPath
              ref={stageTextPathRef}
              href={`#${bottomSpineId}`}
              startOffset={`${(STAGE_END_U * 100).toFixed(1)}%`}
              textAnchor="end"
            >
              {initialStageLabel}... {clampedPercent}%
            </textPath>
          </text>
        </g>

        {/* ================================================================
            TOP RIBBON (+9.5deg): VIBRANT TURQUOISE HAZARD TAPE
            ================================================================ */}
        <g>
          <path
            ref={topShadowRef}
            d={initialSvgGeometry.topShadow}
            fill="rgba(2, 16, 20, 0.30)"
          />
          <path
            ref={topBodyRef}
            d={initialSvgGeometry.topBody}
            fill={`url(#${turqGradId})`}
          />
          <path
            ref={topSheenRef}
            d={initialSvgGeometry.topSheen}
            fill="rgba(255, 255, 255, 0.22)"
            opacity="0.14"
          />

          {/* Dark-Chevron Edge Hazard Borders (5.5px top & bottom bands) */}
          <path
            ref={topChevronTopRef}
            d={initialSvgGeometry.topChevronTop}
            fill={`url(#${chevronPatId})`}
          />
          <path
            ref={topChevronBotRef}
            d={initialSvgGeometry.topChevronBot}
            fill={`url(#${chevronPatId})`}
          />

          {/* Crisp #042428 Hairlines Framing Chevron Borders */}
          <path
            ref={topHairTopOuterRef}
            d={initialSvgGeometry.topHairTopOuter}
            fill="none"
            stroke="#042428"
            strokeWidth="1.25"
          />
          <path
            ref={topHairTopInnerRef}
            d={initialSvgGeometry.topHairTopInner}
            fill="none"
            stroke="#042428"
            strokeWidth="1.25"
          />
          <path
            ref={topHairBotInnerRef}
            d={initialSvgGeometry.topHairBotInner}
            fill="none"
            stroke="#042428"
            strokeWidth="1.25"
          />
          <path
            ref={topHairBotOuterRef}
            d={initialSvgGeometry.topHairBotOuter}
            fill="none"
            stroke="#042428"
            strokeWidth="1.25"
          />

          {/* Full-Bleed Repeating White Ticker Text Centered Vertically */}
          <text
            fill="#FFFFFF"
            fontSize="12"
            fontWeight="800"
            letterSpacing="0.18em"
            fontFamily='"Manrope", system-ui, sans-serif'
            dominantBaseline="central"
          >
            <textPath
              href={`#${topSpineId}`}
              startOffset="50%"
              textAnchor="middle"
            >
              {FULL_TICKER_TEXT}
            </textPath>
          </text>
        </g>
      </svg>

      {/* Error / Retry Fallback */}
      {errorMessage && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 pointer-events-auto rounded-xl bg-[#04151A]/95 border border-[#22D3D8]/50 px-5 py-3.5 shadow-2xl flex items-center gap-4 text-[#F8FAFC]">
          <p className="font-mono text-xs text-[#4DE4E9]">{errorMessage}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-md bg-[#12B1B3] hover:bg-[#1BCAD0] px-3.5 py-1.5 font-mono text-xs font-bold uppercase text-[#04151A] cursor-pointer transition-colors"
            >
              Continue
            </button>
          )}
        </div>
      )}
    </div>
  );
};
