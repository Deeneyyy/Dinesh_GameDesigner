import * as THREE from 'three';
import {
  CAMERA_STATES,
  computeMobileWorkspaceTour,
  interpolateCameraProgress,
} from '../config/cameraStates';

export type FreeNavInputState = {
  forward: boolean; // W
  backward: boolean; // S
  left: boolean; // A
  right: boolean; // D
  up: boolean; // E or Space
  down: boolean; // Q or C
  boost: boolean; // Shift
};

export const EMPTY_FREE_NAV_INPUT: FreeNavInputState = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  up: false,
  down: false,
  boost: false,
};

const WORLD_UP = new THREE.Vector3(0, 1, 0);

// Wide world-space studio camera bounds so the user can freely navigate around the room without clipping walls
export const STUDIO_CAM_BOUNDS = {
  minX: -1.68,
  maxX: 4.48,
  minY: 0.26,
  maxY: 3.85,
  minZ: -1.28,
  maxZ: 4.55,
} as const;

// Generous room-scale limits so WASD and Unity mouse navigation can freely roam the entire studio
export const FREE_LOOK_LIMITS = {
  maxRadiusOverview: 4.5,
  maxRadiusStation: 3.6,
  maxVerticalOffset: 1.85,
  maxYawRad: Math.PI * 4, // Unbounded 360° orbit & flythrough yaw
  maxPitchRad: THREE.MathUtils.degToRad(82), // ±82° pitch (prevents gimbal flip)
  minZoomOffset: -1.45,
  maxZoomOffset: 2.25,
  minOrbitDistance: 0.14,
  maxOrbitDistance: 5.2,
} as const;

export type CustomFocusFrame = {
  id: string;
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
};

export type AssemblyCameraOffset = {
  pos: [number, number, number];
  target: [number, number, number];
  fovDelta: number;
};

/**
 * Prevents the camera from clipping inside the solid L-desk volume or the 3-drawer cabinet
 * while still allowing low-angle close-ups in front of open drawers.
 */
export function clampOutsideDeskAndCabinet(
  pos: [number, number, number],
): [number, number, number] {
  let [x, y, z] = pos;

  // 1. Left desk wing tabletop slab: X in [-1.60, -0.78], Z in [-0.60, 0.90], Y in [0.68, 0.81]
  if (x < -0.78 && z >= -0.60 && z <= 0.90 && y > 0.66 && y < 0.81) {
    y = y >= 0.74 ? 0.81 : 0.66;
  }

  // 2. Back desk wing tabletop slab: X in [-1.60, 1.50], Z in [-1.40, -0.54], Y in [0.68, 0.81]
  if (z < -0.54 && x <= 1.50 && y > 0.66 && y < 0.81) {
    y = y >= 0.74 ? 0.81 : 0.66;
  }

  // 3. Under-desk 3-drawer cabinet solid box: X in [-1.60, -0.82], Y in [0, 0.73], Z in [-0.30, 0.42]
  if (x < -0.82 && y < 0.73 && z >= -0.32 && z <= 0.44) {
    x = -0.82;
  }

  return [x, y, z];
}

/**
 * Clamps a 3D world position to the studio room bounds and outside solid desk/cabinet geometry.
 */
function clampWorldCameraPos(pos: THREE.Vector3): THREE.Vector3 {
  const cx = THREE.MathUtils.clamp(
    pos.x,
    STUDIO_CAM_BOUNDS.minX,
    STUDIO_CAM_BOUNDS.maxX,
  );
  const cy = THREE.MathUtils.clamp(
    pos.y,
    STUDIO_CAM_BOUNDS.minY,
    STUDIO_CAM_BOUNDS.maxY,
  );
  const cz = THREE.MathUtils.clamp(
    pos.z,
    STUDIO_CAM_BOUNDS.minZ,
    STUDIO_CAM_BOUNDS.maxZ,
  );
  const [sx, sy, sz] = clampOutsideDeskAndCabinet([cx, cy, cz]);
  pos.set(sx, sy, sz);
  return pos;
}

/**
 * Pure helper to compute world-space displacement from WASD + Q/E inputs
 * along the true 3D camera view vector (Unity Flythrough style).
 */
export function computeWasdDisplacement(
  cameraPos: [number, number, number],
  cameraTarget: [number, number, number],
  input: FreeNavInputState,
  dtSeconds: number,
  yawOffsetRad = 0,
): [number, number, number] {
  const fwdAxis = (input.forward ? 1 : 0) - (input.backward ? 1 : 0);
  const rightAxis = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const upAxis = (input.up ? 1 : 0) - (input.down ? 1 : 0);

  if (fwdAxis === 0 && rightAxis === 0 && upAxis === 0) {
    return [0, 0, 0];
  }

  const lookVec = new THREE.Vector3(
    cameraTarget[0] - cameraPos[0],
    cameraTarget[1] - cameraPos[1],
    cameraTarget[2] - cameraPos[2],
  );
  if (lookVec.lengthSq() < 0.00001) {
    lookVec.set(0, 0, -1);
  } else {
    lookVec.normalize();
  }

  if (Math.abs(yawOffsetRad) > 0.0001) {
    const yawQuat = new THREE.Quaternion().setFromAxisAngle(
      WORLD_UP,
      yawOffsetRad,
    );
    lookVec.applyQuaternion(yawQuat);
  }

  const rightVec = new THREE.Vector3().crossVectors(lookVec, WORLD_UP);
  if (rightVec.lengthSq() < 0.00001) {
    rightVec.set(1, 0, 0);
  } else {
    rightVec.normalize();
  }

  // True 3D camera up vector for Q/E vertical flythrough
  const camUpVec = new THREE.Vector3()
    .crossVectors(rightVec, lookVec)
    .normalize();

  const moveDir = new THREE.Vector3();
  // Move along full 3D view direction (Unity Scene View Flythrough)
  moveDir.addScaledVector(lookVec, fwdAxis);
  moveDir.addScaledVector(rightVec, rightAxis);
  moveDir.addScaledVector(camUpVec, upAxis);

  if (moveDir.lengthSq() > 1) {
    moveDir.normalize();
  }

  const baseSpeed = input.boost ? 2.6 : 1.45;
  const step = baseSpeed * Math.min(Math.max(dtSeconds, 0.001), 0.08);
  moveDir.multiplyScalar(step);

  return [moveDir.x, moveDir.y, moveDir.z];
}

/**
 * Pure helper to clamp a free-look offset vector within the allowed studio roaming radius.
 */
export function clampFreeLookOffset(
  offset: [number, number, number],
  isOverview: boolean,
): [number, number, number] {
  const maxRadius = isOverview
    ? FREE_LOOK_LIMITS.maxRadiusOverview
    : FREE_LOOK_LIMITS.maxRadiusStation;
  const clampedY = THREE.MathUtils.clamp(
    offset[1],
    -FREE_LOOK_LIMITS.maxVerticalOffset,
    FREE_LOOK_LIMITS.maxVerticalOffset,
  );
  const v = new THREE.Vector3(offset[0], clampedY, offset[2]);
  if (v.length() > maxRadius) {
    v.setLength(maxRadius);
  }
  return [v.x, v.y, v.z];
}

export class CameraController {
  private camera: THREE.PerspectiveCamera;
  private currentPos: THREE.Vector3;
  private currentTarget: THREE.Vector3;
  private currentFov: number;
  private desiredPos: THREE.Vector3;
  private desiredTarget: THREE.Vector3;
  private desiredFov: number;

  // Unity Scene View Navigation State:
  // When `freeSceneActive` is true (or `customFocusFrame` is set), `freePos` (Camera Eye)
  // and `freeTarget` (Orbit/Focus Pivot) are manipulated directly via Unity mouse/WASD controls:
  // - RMB Drag: Free-Look / Flythrough rotate around `freePos`
  // - Alt + LMB Drag (or LMB Drag): Orbit `freePos` around `freeTarget`
  // - MMB Drag (or Shift + LMB Drag): Pan both `freePos` and `freeTarget` in screen plane
  // - Alt + RMB Drag (or Scroll): Dolly zoom `freePos` along `(freeTarget - freePos)`
  private freeSceneActive: boolean;
  private freePos: THREE.Vector3;
  private freeTarget: THREE.Vector3;
  private yaw: number;
  private pitch: number;
  private orbitDistance: number;
  private customFocusFrame: CustomFocusFrame | null;
  private introSweepRemaining: number;
  private introSweepElapsedSec: number;
  private introSweepDurationSec: number;
  private assemblyCameraOffset: AssemblyCameraOffset | null;

  private tempForward: THREE.Vector3;
  private tempRight: THREE.Vector3;
  private tempUp: THREE.Vector3;

  constructor(camera: THREE.PerspectiveCamera) {
    this.camera = camera;
    const initial = interpolateCameraProgress(0, camera.aspect);
    this.currentPos = new THREE.Vector3(...initial.position);
    this.currentTarget = new THREE.Vector3(...initial.target);
    this.currentFov = initial.fov;
    this.desiredPos = this.currentPos.clone();
    this.desiredTarget = this.currentTarget.clone();
    this.desiredFov = initial.fov;

    this.freeSceneActive = false;
    this.freePos = this.currentPos.clone();
    this.freeTarget = this.currentTarget.clone();
    this.yaw = 0;
    this.pitch = 0;
    this.orbitDistance = this.currentPos.distanceTo(this.currentTarget);
    this.customFocusFrame = null;
    this.introSweepRemaining = 0;
    this.introSweepElapsedSec = 0;
    this.introSweepDurationSec = 1.15;
    this.assemblyCameraOffset = null;

    this.tempForward = new THREE.Vector3();
    this.tempRight = new THREE.Vector3();
    this.tempUp = new THREE.Vector3();

    this.syncSphericalFromPose(this.freePos, this.freeTarget);

    this.camera.position.copy(this.currentPos);
    this.camera.fov = this.currentFov;
    this.camera.lookAt(this.currentTarget);
    this.camera.updateProjectionMatrix();
  }

  /**
   * Starts a seamless camera fall-into-place animation when the scene finishes loading:
   * the viewer camera starts elevated and drops downward into place while the 3D room
   * rises smoothly from the bottom of the viewport into its intended Home position.
   */
  public triggerIntroSweep(): void {
    const initial = interpolateCameraProgress(0, this.camera.aspect);
    this.currentPos.set(
      initial.position[0],
      initial.position[1] + 1.45,
      initial.position[2],
    );
    this.currentTarget.set(
      initial.target[0],
      initial.target[1] + 1.95,
      initial.target[2],
    );
    this.currentFov = initial.fov + 1.5;
    this.introSweepElapsedSec = 0;
    this.introSweepRemaining = this.introSweepDurationSec;
    this.camera.position.copy(this.currentPos);
    this.camera.fov = this.currentFov;
    this.camera.lookAt(this.currentTarget);
    this.camera.updateProjectionMatrix();
  }

  public isIntroSweeping(): boolean {
    return this.introSweepRemaining > 0;
  }

  /**
   * Applies or clears a transient camera ease-in offset used by the 120 BPM room assembly timeline.
   */
  public setAssemblyCameraOffset(
    offset: AssemblyCameraOffset | null,
    snapNow = false,
  ): void {
    this.assemblyCameraOffset = offset
      ? {
          pos: [...offset.pos],
          target: [...offset.target],
          fovDelta: offset.fovDelta,
        }
      : null;
    if (snapNow && offset && !this.freeSceneActive) {
      const base = interpolateCameraProgress(0, this.camera.aspect);
      this.currentPos.set(
        base.position[0] + offset.pos[0],
        base.position[1] + offset.pos[1],
        base.position[2] + offset.pos[2],
      );
      this.currentTarget.set(
        base.target[0] + offset.target[0],
        base.target[1] + offset.target[1],
        base.target[2] + offset.target[2],
      );
      this.currentFov = base.fov + offset.fovDelta;
      this.desiredPos.copy(this.currentPos);
      this.desiredTarget.copy(this.currentTarget);
      this.desiredFov = this.currentFov;
      this.freePos.copy(this.currentPos);
      this.freeTarget.copy(this.currentTarget);
      this.syncSphericalFromPose(this.freePos, this.freeTarget);
      this.camera.position.copy(this.currentPos);
      this.camera.fov = this.currentFov;
      this.camera.lookAt(this.currentTarget);
      this.camera.updateProjectionMatrix();
    }
  }

  /**
   * Computes `yaw`, `pitch`, and `orbitDistance` from an eye position and lookAt target.
   */
  private syncSphericalFromPose(
    eye: THREE.Vector3,
    target: THREE.Vector3,
  ): void {
    const dir = new THREE.Vector3().subVectors(target, eye);
    const dist = Math.max(0.14, dir.length());
    dir.normalize();
    this.orbitDistance = dist;
    this.pitch = THREE.MathUtils.clamp(
      Math.asin(THREE.MathUtils.clamp(dir.y, -0.999, 0.999)),
      -FREE_LOOK_LIMITS.maxPitchRad,
      FREE_LOOK_LIMITS.maxPitchRad,
    );
    this.yaw = Math.atan2(dir.x, dir.z);
  }

  /**
   * Computes the unit forward vector from current `yaw` and `pitch`.
   */
  private getForwardFromSpherical(out: THREE.Vector3): THREE.Vector3 {
    const cosPitch = Math.cos(this.pitch);
    out.set(
      cosPitch * Math.sin(this.yaw),
      Math.sin(this.pitch),
      cosPitch * Math.cos(this.yaw),
    );
    return out.normalize();
  }

  /**
   * Ensures the controller is in Unity Free-Scene mode, seeding `freePos` and `freeTarget`
   * from the current damped camera pose if transitioning from scroll-snap mode.
   */
  private ensureFreeSceneActive(): void {
    this.introSweepRemaining = 0;
    if (!this.freeSceneActive) {
      this.freeSceneActive = true;
      this.freePos.copy(this.desiredPos);
      this.freeTarget.copy(this.desiredTarget);
      this.syncSphericalFromPose(this.freePos, this.freeTarget);
    }
  }

  /**
   * Focuses the camera on a specific 3D prop or drawer tray in the workspace (Unity 'F' Frame Selected).
   * Pass `null` to return to the active scroll-snapped station frame.
   */
  public setCustomFocusFrame(frame: CustomFocusFrame | null): void {
    this.introSweepRemaining = 0;
    this.customFocusFrame = frame;
    if (frame) {
      this.freeSceneActive = true;
      this.freePos.set(...frame.position);
      this.freeTarget.set(...frame.target);
      clampWorldCameraPos(this.freePos);
      this.syncSphericalFromPose(this.freePos, this.freeTarget);
    } else {
      this.freeSceneActive = false;
    }
  }

  public getCustomFocusFrame(): CustomFocusFrame | null {
    return this.customFocusFrame;
  }

  public hasCustomFocus(): boolean {
    return this.customFocusFrame !== null;
  }

  /**
   * Resets any WASD / Unity mouse camera navigation and custom prop focus so the camera
   * smoothly snaps back to the active scroll viewpoint.
   */
  public resetFreeLook(): void {
    this.freeSceneActive = false;
    this.customFocusFrame = null;
  }

  /**
   * Returns true if the user has actively orbited, looked around, panned, zoomed, or focused a prop.
   */
  public isFreeLookActive(): boolean {
    return this.freeSceneActive || this.customFocusFrame !== null;
  }

  /**
   * Unity Flythrough Look (Right-Click + Drag):
   * Rotates the camera view in place (`freePos` stays fixed, `freeTarget` rotates around the eye).
   */
  public addLookRotation(deltaYawRad: number, deltaPitchRad: number): void {
    this.ensureFreeSceneActive();
    this.yaw += deltaYawRad;
    this.pitch = THREE.MathUtils.clamp(
      this.pitch + deltaPitchRad,
      -FREE_LOOK_LIMITS.maxPitchRad,
      FREE_LOOK_LIMITS.maxPitchRad,
    );
    this.getForwardFromSpherical(this.tempForward);
    this.freeTarget
      .copy(this.freePos)
      .addScaledVector(this.tempForward, this.orbitDistance);
  }

  /**
   * Unity Orbit (Alt + Left-Click + Drag, or Left-Click + Drag):
   * Orbits the camera eye (`freePos`) on a sphere around the current focus pivot (`freeTarget`).
   */
  public addOrbitRotation(deltaYawRad: number, deltaPitchRad: number): void {
    this.ensureFreeSceneActive();
    this.yaw += deltaYawRad;
    this.pitch = THREE.MathUtils.clamp(
      this.pitch + deltaPitchRad,
      -FREE_LOOK_LIMITS.maxPitchRad,
      FREE_LOOK_LIMITS.maxPitchRad,
    );
    this.getForwardFromSpherical(this.tempForward);
    this.freePos
      .copy(this.freeTarget)
      .addScaledVector(this.tempForward, -this.orbitDistance);
    clampWorldCameraPos(this.freePos);
    // Keep target locked on the pivot
    this.syncSphericalFromPose(this.freePos, this.freeTarget);
  }

  /**
   * Unity Screen-Space Pan / Truck & Pedestal (Middle-Click + Drag, or Shift + Left-Click + Drag):
   * Translates BOTH `freePos` and `freeTarget` parallel to the camera's view plane,
   * scaled proportionally to current `orbitDistance` for natural feel at both macro and micro scales.
   */
  public addPanOffset(
    rightDelta: number,
    upDelta: number,
    forwardDelta = 0,
  ): void {
    this.ensureFreeSceneActive();
    this.getForwardFromSpherical(this.tempForward);
    this.tempRight.crossVectors(this.tempForward, WORLD_UP);
    if (this.tempRight.lengthSq() < 0.0001) {
      this.tempRight.set(1, 0, 0);
    } else {
      this.tempRight.normalize();
    }
    this.tempUp.crossVectors(this.tempRight, this.tempForward).normalize();

    // Scale pan sensitivity gently by distance so close-up inspection pans with high precision
    const distScale = THREE.MathUtils.clamp(
      this.orbitDistance * 0.55,
      0.22,
      1.35,
    );

    const deltaVec = new THREE.Vector3();
    deltaVec.addScaledVector(this.tempRight, rightDelta * distScale);
    deltaVec.addScaledVector(this.tempUp, upDelta * distScale);
    if (forwardDelta !== 0) {
      deltaVec.addScaledVector(this.tempForward, forwardDelta * distScale);
    }

    this.freePos.add(deltaVec);
    clampWorldCameraPos(this.freePos);
    this.freeTarget
      .copy(this.freePos)
      .addScaledVector(this.tempForward, this.orbitDistance);
  }

  /**
   * Unity Dolly Zoom (Alt + Right-Click + Drag, or Scroll Wheel during inspection/Alt/RMB):
   * Moves `freePos` toward or away from `freeTarget` along the view ray with distance-proportional speed.
   */
  public addZoomDelta(deltaMeters: number): void {
    this.ensureFreeSceneActive();
    this.getForwardFromSpherical(this.tempForward);

    // Proportional zoom step so zooming near small props (cars, ESP32, Pencil) is smooth and precise
    const distFactor = THREE.MathUtils.clamp(
      this.orbitDistance * 0.65,
      0.18,
      1.35,
    );
    const nextDist = THREE.MathUtils.clamp(
      this.orbitDistance + deltaMeters * distFactor,
      FREE_LOOK_LIMITS.minOrbitDistance,
      FREE_LOOK_LIMITS.maxOrbitDistance,
    );
    this.orbitDistance = nextDist;
    this.freePos
      .copy(this.freeTarget)
      .addScaledVector(this.tempForward, -this.orbitDistance);
    clampWorldCameraPos(this.freePos);
  }

  /**
   * Nudges the camera by a discrete step (used by on-screen WASD / room explore buttons).
   */
  public applyDiscreteStep(
    input: Partial<FreeNavInputState>,
    durationSec = 0.18,
  ): void {
    this.ensureFreeSceneActive();
    const merged: FreeNavInputState = { ...EMPTY_FREE_NAV_INPUT, ...input };
    const [dx, dy, dz] = computeWasdDisplacement(
      [this.freePos.x, this.freePos.y, this.freePos.z],
      [this.freeTarget.x, this.freeTarget.y, this.freeTarget.z],
      merged,
      0.08,
      0,
    );
    const scale = durationSec / 0.08;
    this.freePos.x += dx * scale;
    this.freePos.y += dy * scale;
    this.freePos.z += dz * scale;
    clampWorldCameraPos(this.freePos);

    this.getForwardFromSpherical(this.tempForward);
    this.freeTarget
      .copy(this.freePos)
      .addScaledVector(this.tempForward, this.orbitDistance);
  }

  /**
   * Updates camera position, lookAt target, and FOV using exponential damping,
   * combining the scroll-snapped station frame with Unity Scene View 3D navigation
   * and a slow horizontal camera pan for wider objects.
   */
  public update(
    continuousProgress: number,
    deltaSeconds: number,
    pointerParallaxX = 0,
    pointerParallaxY = 0,
    freeNavInput: FreeNavInputState = EMPTY_FREE_NAV_INPUT,
    elapsedSec = 0,
  ): boolean {
    const dt = Math.min(deltaSeconds, 0.1);

    const stationFrame = interpolateCameraProgress(
      continuousProgress,
      this.camera.aspect,
    );

    const hasWasdInput =
      freeNavInput.forward ||
      freeNavInput.backward ||
      freeNavInput.left ||
      freeNavInput.right ||
      freeNavInput.up ||
      freeNavInput.down;

    if (hasWasdInput) {
      this.ensureFreeSceneActive();
    }

    if (this.freeSceneActive) {
      if (hasWasdInput) {
        const [moveX, moveY, moveZ] = computeWasdDisplacement(
          [this.freePos.x, this.freePos.y, this.freePos.z],
          [this.freeTarget.x, this.freeTarget.y, this.freeTarget.z],
          freeNavInput,
          dt,
          0,
        );
        this.freePos.x += moveX;
        this.freePos.y += moveY;
        this.freePos.z += moveZ;
        clampWorldCameraPos(this.freePos);
        this.getForwardFromSpherical(this.tempForward);
        this.freeTarget
          .copy(this.freePos)
          .addScaledVector(this.tempForward, this.orbitDistance);
      }

      this.desiredPos.copy(this.freePos);
      this.desiredTarget.copy(this.freeTarget);
      this.desiredFov =
        this.customFocusFrame?.fov !== undefined
          ? this.customFocusFrame.fov
          : stationFrame.fov;
    } else {
      // Standard scroll-snapped station view with subtle mouse parallax (zeroed at Monitor section 1 for strict edge-to-edge lock)
      const monitorEdgeLock = Math.max(
        0,
        1 - Math.abs(continuousProgress - 1) * 3,
      );
      const parallaxScale =
        THREE.MathUtils.lerp(0.036, 0.014, Math.min(1, continuousProgress)) *
        (1 - monitorEdgeLock);
      this.desiredPos.set(
        stationFrame.position[0] + pointerParallaxX * parallaxScale,
        stationFrame.position[1] + pointerParallaxY * parallaxScale * 0.6,
        stationFrame.position[2],
      );
      this.desiredTarget.set(...stationFrame.target);

      // Mobile Portrait 3D Workspace Tour: gently glide around the studio when viewing Home Overview
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const isMobilePortraitOverview =
        this.camera.aspect < 0.85 &&
        continuousProgress < 0.15 &&
        !this.isIntroSweeping() &&
        !prefersReducedMotion &&
        elapsedSec > 0;

      if (isMobilePortraitOverview) {
        const overviewWeight = 1 - Math.min(1, continuousProgress / 0.15);
        const tour = computeMobileWorkspaceTour(elapsedSec);
        const baseDx = this.desiredPos.x - this.desiredTarget.x;
        const baseDy = this.desiredPos.y - this.desiredTarget.y;
        const baseDz = this.desiredPos.z - this.desiredTarget.z;
        const effYaw = tour.yawOffset * overviewWeight;
        const effDistScale = THREE.MathUtils.lerp(
          1,
          tour.distanceScale,
          overviewWeight,
        );
        const cosY = Math.cos(-effYaw);
        const sinY = Math.sin(-effYaw);
        const rotX = (baseDx * cosY - baseDz * sinY) * effDistScale;
        const rotZ = (baseDx * sinY + baseDz * cosY) * effDistScale;
        const rotY =
          (baseDy + tour.elevationOffset * overviewWeight) * effDistScale;

        this.desiredTarget.set(
          stationFrame.target[0] + tour.targetOffset[0] * overviewWeight,
          stationFrame.target[1] + tour.targetOffset[1] * overviewWeight,
          stationFrame.target[2] + tour.targetOffset[2] * overviewWeight,
        );
        this.desiredPos.set(
          this.desiredTarget.x + rotX,
          this.desiredTarget.y + rotY,
          this.desiredTarget.z + rotZ,
        );
      }

      const activeState = CAMERA_STATES[stationFrame.activeIndex];
      const basePanAmp =
        continuousProgress >= 1.5 ? (activeState?.panAmplitude ?? 0) : 0;
      const panAmp =
        this.camera.aspect < 0.95 ? basePanAmp * 0.5 : basePanAmp;
      if (panAmp > 0.001) {
        this.tempForward
          .subVectors(this.desiredTarget, this.desiredPos)
          .normalize();
        this.tempRight.crossVectors(this.tempForward, WORLD_UP);
        if (this.tempRight.lengthSq() > 0.0001) {
          this.tempRight.normalize();
          const slowPanOffset = Math.sin(elapsedSec * 0.52) * panAmp;
          this.desiredPos.addScaledVector(this.tempRight, slowPanOffset);
          this.desiredTarget.addScaledVector(this.tempRight, slowPanOffset);
        }
      }

      clampWorldCameraPos(this.desiredPos);
      this.desiredFov = stationFrame.fov;

      if (this.assemblyCameraOffset && continuousProgress < 0.05) {
        this.desiredPos.x += this.assemblyCameraOffset.pos[0];
        this.desiredPos.y += this.assemblyCameraOffset.pos[1];
        this.desiredPos.z += this.assemblyCameraOffset.pos[2];
        this.desiredTarget.x += this.assemblyCameraOffset.target[0];
        this.desiredTarget.y += this.assemblyCameraOffset.target[1];
        this.desiredTarget.z += this.assemblyCameraOffset.target[2];
        this.desiredFov += this.assemblyCameraOffset.fovDelta;
      }

      // Keep freePos/freeTarget synced so entering Unity navigation starts seamlessly
      this.freePos.copy(this.desiredPos);
      this.freeTarget.copy(this.desiredTarget);
      this.syncSphericalFromPose(this.freePos, this.freeTarget);
    }

    if (continuousProgress > 0.05) {
      this.introSweepRemaining = 0;
    }

    const isIntroSweeping = this.introSweepRemaining > 0;
    if (isIntroSweeping) {
      this.introSweepElapsedSec += dt;
      const rawT = Math.min(
        1,
        Math.max(0, this.introSweepElapsedSec / this.introSweepDurationSec),
      );
      const easeOutCubic = 1 - Math.pow(1 - rawT, 3);
      const initial = interpolateCameraProgress(0, this.camera.aspect);

      this.currentPos.set(
        THREE.MathUtils.lerp(initial.position[0], this.desiredPos.x, easeOutCubic),
        THREE.MathUtils.lerp(
          initial.position[1] + 1.45,
          this.desiredPos.y,
          easeOutCubic,
        ),
        THREE.MathUtils.lerp(initial.position[2], this.desiredPos.z, easeOutCubic),
      );
      this.currentTarget.set(
        THREE.MathUtils.lerp(initial.target[0], this.desiredTarget.x, easeOutCubic),
        THREE.MathUtils.lerp(
          initial.target[1] + 1.95,
          this.desiredTarget.y,
          easeOutCubic,
        ),
        THREE.MathUtils.lerp(initial.target[2], this.desiredTarget.z, easeOutCubic),
      );
      const nextFov = THREE.MathUtils.lerp(
        initial.fov + 1.5,
        this.desiredFov,
        easeOutCubic,
      );

      if (rawT >= 1) {
        this.introSweepRemaining = 0;
      } else {
        this.introSweepRemaining = Math.max(
          0,
          this.introSweepDurationSec - this.introSweepElapsedSec,
        );
      }

      this.camera.position.copy(this.currentPos);
      this.camera.lookAt(this.currentTarget);
      if (Math.abs(nextFov - this.currentFov) > 0.005) {
        this.currentFov = nextFov;
        this.camera.fov = this.currentFov;
        this.camera.updateProjectionMatrix();
      }
      return rawT < 1;
    }

    const isMobileOverviewTourActive =
      !this.freeSceneActive &&
      this.camera.aspect < 0.85 &&
      continuousProgress < 0.05 &&
      elapsedSec > 0;
    const isMonitorDive = !this.freeSceneActive && continuousProgress <= 1.25;
    const lambda = isMobileOverviewTourActive
      ? 5.0
      : isMonitorDive
        ? 28.0
        : 12.5;

    this.currentPos.x = THREE.MathUtils.damp(
      this.currentPos.x,
      this.desiredPos.x,
      lambda,
      dt,
    );
    this.currentPos.y = THREE.MathUtils.damp(
      this.currentPos.y,
      this.desiredPos.y,
      lambda,
      dt,
    );
    this.currentPos.z = THREE.MathUtils.damp(
      this.currentPos.z,
      this.desiredPos.z,
      lambda,
      dt,
    );

    this.currentTarget.x = THREE.MathUtils.damp(
      this.currentTarget.x,
      this.desiredTarget.x,
      lambda,
      dt,
    );
    this.currentTarget.y = THREE.MathUtils.damp(
      this.currentTarget.y,
      this.desiredTarget.y,
      lambda,
      dt,
    );
    this.currentTarget.z = THREE.MathUtils.damp(
      this.currentTarget.z,
      this.desiredTarget.z,
      lambda,
      dt,
    );

    const nextFov = THREE.MathUtils.damp(
      this.currentFov,
      this.desiredFov,
      lambda,
      dt,
    );

    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentTarget);

    if (Math.abs(nextFov - this.currentFov) > 0.005) {
      this.currentFov = nextFov;
      this.camera.fov = this.currentFov;
      this.camera.updateProjectionMatrix();
    }

    const posDelta = this.currentPos.distanceToSquared(this.desiredPos);
    const targetDelta = this.currentTarget.distanceToSquared(
      this.desiredTarget,
    );
    return posDelta > 0.00001 || targetDelta > 0.00001;
  }

  public snapImmediately(continuousProgress: number): void {
    this.introSweepRemaining = 0;
    this.resetFreeLook();
    const targetFrame = interpolateCameraProgress(
      continuousProgress,
      this.camera.aspect,
    );
    this.currentPos.set(...targetFrame.position);
    this.currentTarget.set(...targetFrame.target);
    this.currentFov = targetFrame.fov;
    this.desiredPos.copy(this.currentPos);
    this.desiredTarget.copy(this.currentTarget);
    this.freePos.copy(this.currentPos);
    this.freeTarget.copy(this.currentTarget);
    this.syncSphericalFromPose(this.freePos, this.freeTarget);
    this.camera.position.copy(this.currentPos);
    this.camera.fov = this.currentFov;
    this.camera.lookAt(this.currentTarget);
    this.camera.updateProjectionMatrix();
  }
}


