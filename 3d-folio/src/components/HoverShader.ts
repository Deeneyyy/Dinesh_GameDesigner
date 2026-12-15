import * as THREE from 'three';

export type StationInteractionState =
  | 'Idle'
  | 'Hovered'
  | 'Selected'
  | 'Focused'
  | 'Disabled';

export type StationShaderUniforms = {
  uTime: { value: number };
  uHover: { value: number };
  uFocus: { value: number };
  uColor: { value: THREE.Color };
  uOutlineThickness: { value: number };
};

/**
 * Pure helper to compute damped shader hover, active selection (focus),
 * and initial monitor guidance intensities in [0, 1] using the turquoise accent (#45D6C6).
 * Supports distinct states:
 * - Idle: zero outline, calm material
 * - Hovered: subtle turquoise rim/Fresnel highlight + 2.8mm silhouette contour
 * - Selected / Focused: gentle persistent 1.5mm contour + soft rim
 * - Disabled: zero highlight
 */
export function computeShaderHoverWeights(
  isHovered: boolean,
  isFocused: boolean,
  prevHover: number,
  prevFocus: number,
  dt: number,
  isMonitorInitialGuidance = false,
  elapsedSec = 0,
  isDisabled = false,
): {
  hover: number;
  focus: number;
  outlineThickness: number;
  state: StationInteractionState;
} {
  if (isDisabled) {
    return { hover: 0, focus: 0, outlineThickness: 0, state: 'Disabled' };
  }

  const safeDt = Math.min(Math.max(dt, 0.001), 0.1);
  const guidancePulse = isMonitorInitialGuidance
    ? 0.45 + 0.22 * Math.sin(elapsedSec * 2.4)
    : 0.0;

  const targetHover = isHovered ? 1.0 : 0.0;
  const targetFocus = isFocused ? 1.0 : guidancePulse;

  const hover = THREE.MathUtils.damp(prevHover, targetHover, 14, safeDt);
  const focus = THREE.MathUtils.damp(prevFocus, targetFocus, 8, safeDt);

  const outlineThickness = hover * 0.0032 + (1.0 - hover) * focus * 0.0016;

  const state: StationInteractionState = isHovered
    ? 'Hovered'
    : isFocused
      ? 'Focused'
      : isMonitorInitialGuidance
        ? 'Selected'
        : 'Idle';

  return { hover, focus, outlineThickness, state };
}

/**
 * 1. Inverted-Hull Silhouette Outline ShaderMaterial (BackSide extrusion).
 * Renders a crisp, water-tight Peacock Cyan-Teal (#3CE8DB) to Warm Amber/Ice contour around interactive 3D objects.
 * Uses blended normal + radial local position extrusion so sharp BoxGeometry corners (like the Monitor bezel)
 * expand uniformly without splitting or clipping the screen plane.
 */
export function createSilhouetteOutlineMaterial(
  sharedUniforms: StationShaderUniforms,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: sharedUniforms.uTime,
      uHover: sharedUniforms.uHover,
      uFocus: sharedUniforms.uFocus,
      uColor: sharedUniforms.uColor,
      uOutlineThickness: sharedUniforms.uOutlineThickness,
    },
    vertexShader: `
      uniform float uOutlineThickness;
      varying vec3 vLocalPos;
      varying vec3 vWorldNormal;

      void main() {
        vLocalPos = position;
        vec3 n = length(normal) > 0.0001 ? normalize(normal) : vec3(0.0, 1.0, 0.0);
        vec3 radial = length(position) > 0.0001 ? normalize(position) : n;
        vec3 smoothDir = normalize(mix(n, radial, 0.36));
        vWorldNormal = normalize(normalMatrix * smoothDir);
        vec3 extruded = position + smoothDir * uOutlineThickness;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(extruded, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uHover;
      uniform float uFocus;
      uniform float uTime;
      varying vec3 vLocalPos;
      varying vec3 vWorldNormal;

      void main() {
        float activeStrength = max(uHover * 0.92, uFocus * 0.48);
        if (activeStrength <= 0.01) {
          discard;
        }
        float wave = 0.5 + 0.5 * sin(uTime * 3.0 + (vLocalPos.x * 6.0 + vLocalPos.y * 8.0));
        vec3 iceCyan = vec3(0.84, 0.99, 1.0);
        vec3 warmGold = vec3(0.98, 0.82, 0.46);
        vec3 dynamicTint = mix(uColor, mix(iceCyan, warmGold, wave * 0.28), uHover * 0.34);
        float pulse = 0.92 + 0.08 * sin(uTime * 2.6 + (vLocalPos.x + vLocalPos.y) * 9.0);
        gl_FragColor = vec4(dynamicTint * pulse, activeStrength);
      }
    `,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    depthTest: true,
  });
}

/**
 * 2. Minimalist SDF Perimeter Outline & Corner-Bracket Shader Pad.
 * Sits flush beneath each interactive 3D object with subtle turquoise corner brackets.
 */
export function createSpecialElementPadMesh(
  width: number,
  depth: number,
  sharedUniforms: StationShaderUniforms,
): THREE.Mesh {
  const padW = width * 1.04;
  const padD = depth * 1.04;
  const geometry = new THREE.PlaneGeometry(padW, padD);
  geometry.rotateX(-Math.PI / 2);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: sharedUniforms.uTime,
      uHover: sharedUniforms.uHover,
      uFocus: sharedUniforms.uFocus,
      uColor: sharedUniforms.uColor,
      uAspect: { value: padW / Math.max(0.05, padD) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uHover;
      uniform float uFocus;
      uniform vec3 uColor;
      uniform float uAspect;
      varying vec2 vUv;

      float sdRoundedBox(vec2 p, vec2 b, float r) {
        vec2 q = abs(p) - b + r;
        return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
      }

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        p.x *= uAspect;
        vec2 halfSize = vec2(uAspect * 0.90, 0.90);

        float cornerRadius = 0.08;
        float dist = sdRoundedBox(p, halfSize, cornerRadius);

        float strokeWidth = mix(0.012, 0.020, uHover);
        float borderRing = 1.0 - smoothstep(0.0, strokeWidth, abs(dist));

        vec2 absNorm = abs(vUv - 0.5) * 2.0;
        float cornerProximity = step(0.62, max(absNorm.x, absNorm.y)) * step(0.62, min(absNorm.x, absNorm.y) + 0.32);
        float continuousMask = mix(cornerProximity, 1.0, smoothstep(0.05, 0.75, uHover + uFocus * 0.55));

        float innerGlow = smoothstep(-0.16, 0.0, dist) * (1.0 - step(0.0, dist)) * uHover * 0.14;

        float idleBreath = 0.16 + 0.05 * sin(uTime * 1.8);
        float baseAlpha = mix(idleBreath, 0.82, max(uHover, uFocus * 0.62));

        float finalAlpha = (borderRing * continuousMask + innerGlow) * baseAlpha;
        if (finalAlpha <= 0.01) {
          discard;
        }

        vec3 outColor = mix(uColor, vec3(0.88, 0.99, 1.0), uHover * 0.25);
        gl_FragColor = vec4(outColor, clamp(finalAlpha, 0.0, 0.82));
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'SpecialElementShaderPad';
  mesh.position.set(0, 0.0025, 0);
  mesh.renderOrder = 2;
  return mesh;
}

/**
 * 3. Injects a clean GLSL Fresnel Rim highlight (#3CE8DB) into a MeshStandardMaterial via onBeforeCompile.
 */
export function injectFresnelRimShader(
  material: THREE.MeshStandardMaterial,
  sharedUniforms: StationShaderUniforms,
): void {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uHover = sharedUniforms.uHover;
    shader.uniforms.uFocus = sharedUniforms.uFocus;
    shader.uniforms.uRimColor = sharedUniforms.uColor;

    shader.vertexShader =
      `varying vec3 vHoverViewPos;\nvarying vec3 vHoverViewNormal;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vHoverViewNormal = normalize(normalMatrix * objectNormal);
        vHoverViewPos = (modelViewMatrix * vec4(transformed, 1.0)).xyz;`,
      );

    shader.fragmentShader =
      `uniform float uHover;\nuniform float uFocus;\nuniform vec3 uRimColor;\nvarying vec3 vHoverViewPos;\nvarying vec3 vHoverViewNormal;\n` +
      shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
        float rimStrength = max(uHover * 0.76, uFocus * 0.30);
        if (rimStrength > 0.005) {
          vec3 viewDir = normalize(-vHoverViewPos);
          float fresnel = 1.0 - max(0.0, abs(dot(viewDir, normalize(vHoverViewNormal))));
          fresnel = pow(clamp(fresnel, 0.0, 1.0), 2.35);
          vec3 rimTint = mix(uRimColor, vec3(0.86, 0.99, 1.0), fresnel * 0.35);
          gl_FragColor.rgb += rimTint * fresnel * rimStrength;
        }`,
      );
  };
  material.needsUpdate = true;
}
