import * as THREE from 'three';

export type AssetPreloadProgressCallback = (
  fraction: number,
  settledCount: number,
  totalCount: number,
) => void;

export type AwaitStartupAssetsOptions = {
  timeoutMs?: number;
  includeFonts?: boolean;
  onProgress?: AssetPreloadProgressCallback;
};

export type AssetPreloadSummary = {
  totalTasks: number;
  settledTasks: number;
  timedOut: boolean;
  elapsedMs: number;
  wasCacheFast: boolean;
};

/**
 * Loads an image with `crossOrigin = 'anonymous'` and waits for `img.decode()`
 * so canvas/GPU upload never stalls mid-animation on uncached first visits.
 * Always resolves (`null` on error/headlessness) so startup cannot hang.
 */
export function loadDecodedImage(url: string): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    const img = new Image();
    let done = false;
    const finish = (result: HTMLImageElement | null) => {
      if (done) return;
      done = true;
      resolve(result);
    };

    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        void img
          .decode()
          .catch(() => undefined)
          .then(() => finish(img));
      } else {
        finish(img);
      }
    };
    img.onerror = () => finish(null);
    img.src = url;

    if (img.complete && img.naturalWidth > 0) {
      if (typeof img.decode === 'function') {
        void img
          .decode()
          .catch(() => undefined)
          .then(() => finish(img));
      } else {
        finish(img);
      }
    }
  });
}

/**
 * Collects any `userData.readyPromise` attached to textures inside `scene` materials
 * (e.g. LeftWall portrait SVG, academic brand plaque SVGs).
 */
export function collectSceneTextureAssetPromises(
  scene: THREE.Scene,
): Promise<unknown>[] {
  const seen = new Set<Promise<unknown>>();
  const textureProps = [
    'map',
    'emissiveMap',
    'bumpMap',
    'roughnessMap',
    'metalnessMap',
    'alphaMap',
  ] as const;

  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.material) return;
    const mats = Array.isArray(mesh.material)
      ? mesh.material
      : [mesh.material];
    for (const mat of mats) {
      const matAny = mat as unknown as Record<string, unknown>;
      for (const prop of textureProps) {
        const tex = matAny[prop] as THREE.Texture | undefined;
        const ready = tex?.userData?.readyPromise as Promise<unknown> | undefined;
        if (ready && typeof ready.then === 'function') {
          seen.add(ready);
        }
      }
    }
  });

  return Array.from(seen);
}

/**
 * Waits for every tracked startup asset (images, SVGs, fonts, procedural atlases)
 * up to `timeoutMs` before starting GPU warmup and the 120 BPM room assembly.
 * Cached reloads settle in milliseconds with zero artificial stall.
 */
export async function awaitStartupAssets(
  tasks: readonly Promise<unknown>[],
  options: AwaitStartupAssetsOptions = {},
): Promise<AssetPreloadSummary> {
  const timeoutMs = Math.max(250, options.timeoutMs ?? 5500);
  const startMs =
    typeof performance !== 'undefined' ? performance.now() : Date.now();

  const allTasks: Promise<unknown>[] = [...tasks];
  if (
    options.includeFonts !== false &&
    typeof document !== 'undefined' &&
    document.fonts?.ready
  ) {
    allTasks.push(document.fonts.ready.catch(() => undefined));
  }

  const totalTasks = allTasks.length;
  if (totalTasks === 0) {
    options.onProgress?.(1, 0, 0);
    return {
      totalTasks: 0,
      settledTasks: 0,
      timedOut: false,
      elapsedMs: 0,
      wasCacheFast: true,
    };
  }

  let settledTasks = 0;
  let timedOut = false;

  options.onProgress?.(0, 0, totalTasks);

  const tracked = allTasks.map((p) =>
    Promise.resolve(p)
      .catch(() => undefined)
      .finally(() => {
        if (timedOut) return;
        settledTasks += 1;
        options.onProgress?.(
          Math.min(1, settledTasks / totalTasks),
          settledTasks,
          totalTasks,
        );
      }),
  );

  let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<'timeout'>((resolve) => {
    timeoutHandle = setTimeout(() => {
      timedOut = true;
      resolve('timeout');
    }, timeoutMs);
  });

  const outcome = await Promise.race([
    Promise.all(tracked).then(() => 'settled' as const),
    timeoutPromise,
  ]);
  if (timeoutHandle !== undefined) {
    clearTimeout(timeoutHandle);
  }

  const endMs =
    typeof performance !== 'undefined' ? performance.now() : Date.now();
  const elapsedMs = Math.max(0, endMs - startMs);

  if (outcome === 'timeout') {
    options.onProgress?.(1, settledTasks, totalTasks);
  }

  return {
    totalTasks,
    settledTasks,
    timedOut: outcome === 'timeout',
    elapsedMs,
    wasCacheFast: elapsedMs < 140,
  };
}
