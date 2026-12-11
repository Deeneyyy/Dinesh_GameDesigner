import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  TOTAL_CAMERA_STATES,
  clampCameraStateIndex,
} from '../config/cameraStates';

export type ScrollCameraController = {
  activeSection: number;
  continuousProgressRef: React.MutableRefObject<number>;
  jumpToSection: (targetIndex: number) => void;
  stepSection: (delta: number) => void;
  onSnapResetRef: React.MutableRefObject<(() => boolean | void) | null>;
  onWheelZoomRef: React.MutableRefObject<
    ((deltaY: number, event: WheelEvent) => boolean) | null
  >;
  isScrollSnapActive: boolean;
  setActiveSectionSilently: (targetIndex: number) => void;
};

export type WheelAccumulatorState = {
  accumulated: number;
  lastEventAt: number;
};

export type WheelInputDevice = 'trackpad' | 'mouse';

export type WheelEventSample = {
  deltaY: number;
  deltaX: number;
  deltaMode: number;
  /** Optional Chromium/WebKit wheelDeltaY (multiples of 120 for discrete notched mouse wheels). */
  wheelDeltaY?: number;
  viewportHeight?: number;
};

export type WheelSnapGateState = {
  /** Active or most recently classified pointing device. */
  device: WheelInputDevice;
  /** Accumulated signed pixels before crossing the snap threshold. */
  accumulated: number;
  /** Timestamp (ms) of the last wheel event received (including swallowed momentum ticks). */
  lastEventAt: number;
  /** Timestamp (ms) when the last section snap fired. */
  lastStepAt: number;
  /** Locked gesture direction (+1 or -1) while draining momentum/spin, or 0 when unlocked. */
  lockedDirection: -1 | 0 | 1;
  /** Lowest |deltaPx| observed after the initial peak during the locked gesture. */
  minAbsDeltaWhileLocked: number;
  /** True once consecutive events during a locked gesture begin decelerating. */
  hasDecelerated: boolean;
  /** Previous event's |deltaPx| to distinguish deceleration from a fresh re-acceleration swipe. */
  lastAbsDelta: number;
  /** Accumulated opposite-direction pixels while locked so deliberate reverse swipes unlock cleanly. */
  reverseAccumulated: number;
};

export const TRACKPAD_SNAP_THRESHOLD_PX = 24;
export const MOUSE_SNAP_THRESHOLD_PX = 10;
export const TRACKPAD_MIN_COOLDOWN_MS = 700;
export const MOUSE_MIN_COOLDOWN_MS = 480;
export const WHEEL_GESTURE_IDLE_RELEASE_MS = 165;
export const WHEEL_REVERSE_COOLDOWN_MS = 420;
const WHEEL_ACCUMULATOR_RESET_WINDOW_MS = 420;

export function createWheelSnapGateState(): WheelSnapGateState {
  return {
    device: 'mouse',
    accumulated: 0,
    lastEventAt: 0,
    lastStepAt: -Infinity,
    lockedDirection: 0,
    minAbsDeltaWhileLocked: Infinity,
    hasDecelerated: false,
    lastAbsDelta: 0,
    reverseAccumulated: 0,
  };
}

/**
 * Classifies whether a wheel event stream originates from a laptop trackpad /
 * smooth inertial touchpad or a discrete notched mouse wheel.
 */
export function detectWheelInputDevice(
  sample: WheelEventSample,
  prevEventGapMs = Infinity,
  prevDevice: WheelInputDevice = 'mouse',
): WheelInputDevice {
  // Firefox / Linux DOM_DELTA_LINE (1) and DOM_DELTA_PAGE (2) are discrete mouse wheels.
  if (sample.deltaMode !== 0) {
    return 'mouse';
  }

  const absY = Math.abs(sample.deltaY);
  const absX = Math.abs(sample.deltaX);
  const primaryAbs = Math.max(absY, absX);

  // Stay classified as trackpad throughout an active continuous gesture stream so
  // high-velocity peak fling frames (e.g. deltaY = 100 or 120) never misclassify as mouse clicks.
  if (
    prevEventGapMs > 0 &&
    prevEventGapMs < WHEEL_GESTURE_IDLE_RELEASE_MS &&
    prevDevice === 'trackpad'
  ) {
    return 'trackpad';
  }

  // Chromium/WebKit wheelDeltaY is an exact non-zero multiple of 120 on discrete mouse wheels.
  if (
    typeof sample.wheelDeltaY === 'number' &&
    Number.isFinite(sample.wheelDeltaY) &&
    sample.wheelDeltaY !== 0
  ) {
    const absWheelDelta = Math.abs(sample.wheelDeltaY);
    if (absWheelDelta < 120 || absWheelDelta % 120 !== 0) {
      return 'trackpad';
    }
  }

  // Non-integer pixel deltas or simultaneous X+Y drift are classic trackpad signatures.
  if (!Number.isInteger(sample.deltaY) || !Number.isInteger(sample.deltaX)) {
    return 'trackpad';
  }
  if (absX > 0 && absY > 0) {
    return 'trackpad';
  }

  // Fine pixel steps (<48px in pixel mode) originate from touchpads / smooth scroll gestures.
  if (primaryAbs > 0 && primaryAbs < 48) {
    return 'trackpad';
  }

  // High-frequency (<32ms) continuous frames with moderate delta also indicate trackpad gestures.
  if (prevEventGapMs > 0 && prevEventGapMs < 32 && primaryAbs < 100) {
    return 'trackpad';
  }

  return 'mouse';
}

/**
 * Normalizes mouse-wheel / trackpad deltas across pixel, line (Firefox/Linux),
 * and page modes so fine-grained wheel ticks are never silently dropped.
 */
export function normalizeWheelDelta(
  deltaY: number,
  deltaX: number,
  deltaMode: number,
  viewportHeight = 900,
): number {
  const primary = Math.abs(deltaY) >= Math.abs(deltaX) ? deltaY : deltaX;
  if (deltaMode === 1) {
    // DOM_DELTA_LINE (typically 3 lines per mouse notch)
    return primary * 28;
  }
  if (deltaMode === 2) {
    // DOM_DELTA_PAGE
    return primary * Math.max(320, viewportHeight * 0.85);
  }
  return primary;
}

/**
 * Accumulates small trackpad / high-res wheel ticks over a short window and emits
 * a single discrete step (`+1` or `-1`) once cumulative scroll intent crosses `thresholdPx`.
 */
export function accumulateWheelDelta(
  state: WheelAccumulatorState,
  deltaPx: number,
  nowMs: number,
  thresholdPx = 10,
  resetWindowMs = 420,
): -1 | 0 | 1 {
  if (
    nowMs - state.lastEventAt > resetWindowMs ||
    (state.accumulated !== 0 &&
      Math.sign(deltaPx) !== Math.sign(state.accumulated))
  ) {
    state.accumulated = 0;
  }
  state.lastEventAt = nowMs;
  state.accumulated += deltaPx;

  if (Math.abs(state.accumulated) >= thresholdPx) {
    const dir: -1 | 1 = state.accumulated > 0 ? 1 : -1;
    state.accumulated = 0;
    return dir;
  }
  return 0;
}

/**
 * Processes a wheel event through a device-aware single-snap gesture gate.
 * Ensures that one trackpad swipe (including its full OS inertial momentum tail)
 * or one rapid mouse wheel spin advances at most ONE section (`+1` or `-1`).
 */
export function processWheelSnapGesture(
  state: WheelSnapGateState,
  sample: WheelEventSample,
  nowMs: number,
): -1 | 0 | 1 {
  const deltaPx = normalizeWheelDelta(
    sample.deltaY,
    sample.deltaX,
    sample.deltaMode,
    sample.viewportHeight ?? 900,
  );
  const absDelta = Math.abs(deltaPx);
  if (absDelta < 0.5) {
    return 0;
  }

  const gapMs =
    state.lastEventAt > 0 ? Math.max(0, nowMs - state.lastEventAt) : Infinity;
  const device = detectWheelInputDevice(sample, gapMs, state.device);
  state.device = device;

  const sign: -1 | 1 = deltaPx > 0 ? 1 : -1;
  const minCooldownMs =
    device === 'trackpad' ? TRACKPAD_MIN_COOLDOWN_MS : MOUSE_MIN_COOLDOWN_MS;
  const thresholdPx =
    device === 'trackpad' ? TRACKPAD_SNAP_THRESHOLD_PX : MOUSE_SNAP_THRESHOLD_PX;

  if (state.lockedDirection !== 0) {
    const sinceStepMs = nowMs - state.lastStepAt;

    // 1. Clean release: gesture stream ended (idle silence >= 165ms) AND settle cooldown elapsed.
    if (gapMs >= WHEEL_GESTURE_IDLE_RELEASE_MS && sinceStepMs >= minCooldownMs) {
      state.lockedDirection = 0;
      state.accumulated = 0;
      state.reverseAccumulated = 0;
      state.minAbsDeltaWhileLocked = Infinity;
      state.hasDecelerated = false;
    } else if (
      sign !== state.lockedDirection &&
      sinceStepMs >= WHEEL_REVERSE_COOLDOWN_MS
    ) {
      // 2. Intentional opposite-direction swipe unlocks cleanly after reverse cooldown
      //    (works both when reversing immediately mid-stream and after a short pause).
      if (gapMs > WHEEL_ACCUMULATOR_RESET_WINDOW_MS) {
        state.reverseAccumulated = 0;
      }
      state.reverseAccumulated += absDelta;
      state.lastEventAt = nowMs;
      state.lastAbsDelta = absDelta;
      if (state.reverseAccumulated >= thresholdPx) {
        state.lockedDirection = sign;
        state.lastStepAt = nowMs;
        state.accumulated = 0;
        state.reverseAccumulated = 0;
        state.minAbsDeltaWhileLocked = absDelta;
        state.hasDecelerated = false;
        return sign;
      }
      return 0;
    } else if (gapMs >= WHEEL_GESTURE_IDLE_RELEASE_MS) {
      // 3. Idle gap occurred, but same-direction settle cooldown has not finished yet: swallow extra notch.
      state.lastEventAt = nowMs;
      state.lastAbsDelta = absDelta;
      state.accumulated = 0;
      state.reverseAccumulated = 0;
      return 0;
    } else {
      // 4. Still inside a continuous wheel / momentum stream (gap < 165ms).
      if (sign !== state.lockedDirection) {
        state.lastEventAt = nowMs;
        state.lastAbsDelta = absDelta;
        return 0;
      }

      // Same-direction stream: track deceleration curve and swallow all inertial momentum ticks.
      state.reverseAccumulated = 0;
      if (absDelta < state.lastAbsDelta) {
        state.hasDecelerated = true;
      }
      if (sinceStepMs >= 180) {
        state.minAbsDeltaWhileLocked = Math.min(
          state.minAbsDeltaWhileLocked,
          absDelta,
        );
      }

      // Allow a deliberate fresh swipe that starts during a tiny near-zero tail
      // ONLY after full cooldown + confirmed decay + sharp velocity jump.
      const isDeliberateSecondSwipe =
        sinceStepMs >= Math.max(minCooldownMs, 780) &&
        state.hasDecelerated &&
        state.minAbsDeltaWhileLocked <= 5 &&
        absDelta >= Math.max(26, state.minAbsDeltaWhileLocked * 4.5) &&
        absDelta > state.lastAbsDelta * 2.2;

      state.lastEventAt = nowMs;
      state.lastAbsDelta = absDelta;
      state.accumulated = 0;

      if (isDeliberateSecondSwipe) {
        state.lastStepAt = nowMs;
        state.minAbsDeltaWhileLocked = absDelta;
        state.hasDecelerated = false;
        return sign;
      }

      return 0;
    }
  }

  // Unlocked: accumulate scroll intent until threshold is reached, then snap ONCE and lock.
  if (
    gapMs > WHEEL_ACCUMULATOR_RESET_WINDOW_MS ||
    (state.accumulated !== 0 &&
      Math.sign(deltaPx) !== Math.sign(state.accumulated))
  ) {
    state.accumulated = 0;
  }

  state.lastEventAt = nowMs;
  state.lastAbsDelta = absDelta;
  state.accumulated += deltaPx;

  if (Math.abs(state.accumulated) >= thresholdPx) {
    const dir: -1 | 1 = state.accumulated > 0 ? 1 : -1;
    state.accumulated = 0;
    state.lockedDirection = dir;
    state.lastStepAt = nowMs;
    state.minAbsDeltaWhileLocked = absDelta;
    state.hasDecelerated = false;
    state.reverseAccumulated = 0;
    return dir;
  }

  return 0;
}

/**
 * Checks whether a scrollable inner container genuinely has remaining scroll room
 * in the requested direction. Uses DPI/zoom-safe edge tolerances so minor subpixel
 * overflow never traps or swallows section-snapping wheel gestures.
 */
export function isVisibleScrollContainer(
  el: Pick<HTMLElement, 'dataset' | 'clientHeight' | 'clientWidth'> | null,
  style?: {
    display?: string;
    visibility?: string;
    opacity?: string;
    pointerEvents?: string;
  },
): boolean {
  if (!el) return false;
  if (el.dataset?.testid === 'editorial-2d-scroll-container') {
    return false;
  }
  if (el.clientHeight <= 0 || el.clientWidth <= 0) {
    return false;
  }
  if (style) {
    if (style.display === 'none' || style.visibility === 'hidden') {
      return false;
    }
    if (style.opacity !== undefined && Number(style.opacity) === 0) {
      return false;
    }
    if (style.pointerEvents === 'none') {
      return false;
    }
  }
  return true;
}

export function shouldYieldWheelToScrollPanel(
  scrollPanel: Pick<
    HTMLElement,
    'scrollHeight' | 'clientHeight' | 'scrollTop'
  > | null,
  normalizedDelta: number,
  computedOverflowY?: string,
): boolean {
  if (!scrollPanel || Math.abs(normalizedDelta) < 0.5) return false;
  if (
    computedOverflowY &&
    computedOverflowY !== 'auto' &&
    computedOverflowY !== 'scroll'
  ) {
    return false;
  }
  const scrollableRange = scrollPanel.scrollHeight - scrollPanel.clientHeight;
  if (scrollableRange <= 24) return false;

  if (normalizedDelta < 0) {
    // Scrolling up: yield only while clearly below the top edge
    return scrollPanel.scrollTop > 8;
  }
  // Scrolling down: yield only while clearly above the bottom edge
  return scrollPanel.scrollTop + scrollPanel.clientHeight < scrollPanel.scrollHeight - 12;
}

/**
 * Manages scroll-driven camera progression across the camera states
 * using a single authoritative GSAP tween on `continuousProgressRef`.
 * When `enabled` is false (in 2D Editorial mode), wheel/touch/key listeners
 * yield to the 2D editorial scroll controller.
 */
export function useScrollCamera(enabled = true): ScrollCameraController {
  const [activeSection, setActiveSection] = useState<number>(0);
  const [isScrollSnapActive, setIsScrollSnapActive] = useState<boolean>(false);
  const activeSectionRef = useRef<number>(0);
  const continuousProgressRef = useRef<number>(0);
  const isAnimatingRef = useRef<boolean>(false);
  const animationStartTimestampRef = useRef<number>(0);
  const lastStepTimestampRef = useRef<number>(0);
  const wheelGateRef = useRef<WheelSnapGateState>(createWheelSnapGateState());
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const snapPulseTimerRef = useRef<number | null>(null);
  const onSnapResetRef = useRef<(() => boolean | void) | null>(null);
  const onWheelZoomRef = useRef<
    ((deltaY: number, event: WheelEvent) => boolean) | null
  >(null);

  const pulseScrollSnapVisibility = useCallback(() => {
    setIsScrollSnapActive(true);
    if (snapPulseTimerRef.current !== null) {
      window.clearTimeout(snapPulseTimerRef.current);
    }
    snapPulseTimerRef.current = window.setTimeout(() => {
      setIsScrollSnapActive(false);
    }, 1100);
  }, []);

  const animateToSection = useCallback(
    (rawIndex: number) => {
      const targetIndex = clampCameraStateIndex(rawIndex);

      onSnapResetRef.current?.();
      pulseScrollSnapVisibility();

      const prevIndex = activeSectionRef.current;
      activeSectionRef.current = targetIndex;
      setActiveSection(targetIndex);

      if (tweenRef.current) {
        tweenRef.current.kill();
        tweenRef.current = null;
      }

      const isEnteringMonitor = targetIndex === 1;
      const isLeavingMonitor = prevIndex === 1 && targetIndex !== 1;
      isAnimatingRef.current = true;
      animationStartTimestampRef.current = performance.now();
      tweenRef.current = gsap.to(continuousProgressRef, {
        current: targetIndex,
        duration: isEnteringMonitor ? 1.15 : isLeavingMonitor ? 0.88 : 0.78,
        ease: isEnteringMonitor ? 'power2.inOut' : 'power3.out',
        overwrite: true,
        onInterrupt: () => {
          isAnimatingRef.current = false;
        },
        onComplete: () => {
          continuousProgressRef.current = targetIndex;
          isAnimatingRef.current = false;
        },
      });
    },
    [pulseScrollSnapVisibility],
  );

  const stepSection = useCallback(
    (delta: number): boolean => {
      const next = clampCameraStateIndex(activeSectionRef.current + delta);
      if (next !== activeSectionRef.current) {
        animateToSection(next);
        return true;
      }
      // Even at a boundary section (e.g. scrolling up at Overview), dismiss active prop/drawer/free-look focus cleanly
      if (onSnapResetRef.current?.() === true) {
        pulseScrollSnapVisibility();
        return true;
      }
      return false;
    },
    [animateToSection, pulseScrollSnapVisibility],
  );

  useEffect(() => {
    // Always clear stale animation flags and wheel gesture locks when toggling between 3D and 2D modes
    isAnimatingRef.current = false;
    wheelGateRef.current = createWheelSnapGateState();

    if (!enabled) {
      return;
    }

    const handleWheel = (e: WheelEvent) => {
      // Ignore trackpad pinch-to-zoom synthetic wheel events
      if (e.ctrlKey) {
        return;
      }

      const rawTarget = e.target;
      const targetEl =
        rawTarget instanceof Element
          ? rawTarget
          : rawTarget instanceof Node
            ? rawTarget.parentElement
            : null;
      // Ignore wheel events inside modal dialogs
      if (targetEl?.closest('[role="dialog"]')) {
        return;
      }

      const viewportHeight =
        typeof window !== 'undefined' ? window.innerHeight : 900;
      const normalizedDelta = normalizeWheelDelta(
        e.deltaY,
        e.deltaX,
        e.deltaMode,
        viewportHeight,
      );

      const horizontalStrip = targetEl?.closest(
        '[data-horizontal-scroll="true"]',
      ) as HTMLElement | null;
      if (
        horizontalStrip &&
        Math.abs(e.deltaX) >= Math.abs(e.deltaY) &&
        horizontalStrip.scrollWidth > horizontalStrip.clientWidth
      ) {
        return;
      }
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaY) < 4) {
        return;
      }

      // Allow natural scrolling inside visible scrollable editorial sheets only when they have genuine remaining travel
      const scrollPanel = targetEl?.closest(
        '.editorial-scroll',
      ) as HTMLElement | null;
      if (scrollPanel) {
        const computed =
          typeof window !== 'undefined'
            ? window.getComputedStyle(scrollPanel)
            : undefined;
        if (
          isVisibleScrollContainer(scrollPanel, computed) &&
          shouldYieldWheelToScrollPanel(
            scrollPanel,
            normalizedDelta,
            computed?.overflowY,
          )
        ) {
          return;
        }
      }

      if (e.cancelable) {
        e.preventDefault();
      }

      // If a prop or drawer is being inspected (or Unity Alt/RMB modifier held), use wheel to zoom camera closer/farther
      if (onWheelZoomRef.current && onWheelZoomRef.current(e.deltaY, e)) {
        return;
      }

      if (Math.abs(normalizedDelta) < 0.5) return;

      const now = performance.now();
      const wheelDeltaY = (e as WheelEvent & { wheelDeltaY?: number })
        .wheelDeltaY;

      const direction = processWheelSnapGesture(
        wheelGateRef.current,
        {
          deltaY: e.deltaY,
          deltaX: e.deltaX,
          deltaMode: e.deltaMode,
          wheelDeltaY,
          viewportHeight,
        },
        now,
      );
      if (direction === 0) return;

      const didMove = stepSection(direction);
      if (didMove) {
        lastStepTimestampRef.current = now;
      } else {
        // At top/bottom boundary: keep same-direction inertia locked, but allow immediate reverse swipe
        wheelGateRef.current.lastStepAt = now - WHEEL_REVERSE_COOLDOWN_MS;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowRight' ||
        e.key === 'PageDown'
      ) {
        e.preventDefault();
        stepSection(1);
      } else if (
        e.key === 'ArrowUp' ||
        e.key === 'ArrowLeft' ||
        e.key === 'PageUp'
      ) {
        e.preventDefault();
        stepSection(-1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        animateToSection(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        animateToSection(TOTAL_CAMERA_STATES - 1);
      } else if (
        e.key >= '0' &&
        e.key <= String(TOTAL_CAMERA_STATES - 1)
      ) {
        animateToSection(Number(e.key));
      }
    };

    let touchStartY = 0;
    let touchStartX = 0;
    let touchStartTime = 0;
    let ignoreSwipe = false;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        touchStartY = e.touches[0].clientY;
        touchStartX = e.touches[0].clientX;
        touchStartTime = performance.now();
        const targetEl = e.target as HTMLElement | null;
        ignoreSwipe = Boolean(targetEl?.closest('[data-touch-scroll="true"]'));
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (ignoreSwipe) return;
      if (e.changedTouches.length === 1) {
        const dy = touchStartY - e.changedTouches[0].clientY;
        const dx = touchStartX - e.changedTouches[0].clientX;
        const elapsed = performance.now() - touchStartTime;
        if (elapsed > 550) return;

        const now = performance.now();
        if (
          isAnimatingRef.current &&
          now - animationStartTimestampRef.current >= 360
        ) {
          isAnimatingRef.current = false;
        }
        if (isAnimatingRef.current || now - lastStepTimestampRef.current < 340) {
          return;
        }

        if (Math.abs(dy) > 38 && Math.abs(dy) >= Math.abs(dx) * 0.9) {
          if (stepSection(dy > 0 ? 1 : -1)) {
            lastStepTimestampRef.current = now;
          }
          return;
        }

        if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          if (stepSection(dx > 0 ? 1 : -1)) {
            lastStepTimestampRef.current = now;
          }
        }
      }
    };

    // Capture phase ensures no inner overlay silently swallows wheel intent before section snapping runs
    window.addEventListener('wheel', handleWheel, {
      passive: false,
      capture: true,
    });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      if (tweenRef.current) {
        tweenRef.current.kill();
        tweenRef.current = null;
      }
      isAnimatingRef.current = false;
      if (snapPulseTimerRef.current !== null) {
        window.clearTimeout(snapPulseTimerRef.current);
      }
      window.removeEventListener('wheel', handleWheel, true);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [animateToSection, enabled, stepSection]);

  const setActiveSectionSilently = useCallback((rawIndex: number) => {
    const safeIndex = Number.isNaN(rawIndex)
      ? 0
      : Math.max(0, Math.round(rawIndex));
    activeSectionRef.current = safeIndex;
    continuousProgressRef.current = clampCameraStateIndex(safeIndex);
    setActiveSection(safeIndex);
  }, []);

  return {
    activeSection,
    continuousProgressRef,
    jumpToSection: animateToSection,
    stepSection,
    onSnapResetRef,
    onWheelZoomRef,
    isScrollSnapActive,
    setActiveSectionSilently,
  };
}
