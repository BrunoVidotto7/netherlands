export interface PreloadOptions {
  imageUrls: readonly string[];
  fontsReady?: Promise<unknown>;
  extraTask?: Promise<unknown>;
  timeoutMs?: number;
  loadImage?: (url: string) => Promise<void>;
  onProgress?: (percent: number) => void;
}

export interface PreloadResult {
  loaded: number;
  failed: number;
  timedOut: boolean;
}

const DEFAULT_TIMEOUT_MS = 5000;

/**
 * Loads and decodes a single image URL using the browser Image API.
 */
function defaultLoadImage(url: string): Promise<void> {
  if (typeof Image === 'undefined') {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const cleanup = () => {
      img.onload = null;
      img.onerror = null;
    };

    img.onload = () => {
      cleanup();
      if (typeof img.decode === 'function') {
        img.decode().then(resolve, resolve);
      } else {
        resolve();
      }
    };

    img.onerror = () => {
      cleanup();
      reject(new Error(`Failed to load image: ${url}`));
    };

    img.src = url;
  });
}

function getDefaultFontsReady(): Promise<unknown> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    return document.fonts.ready;
  }
  return Promise.resolve();
}

/**
 * Concurrently preloads images, web fonts, and an optional initialization task,
 * tolerating individual rejections and guaranteeing settlement within `timeoutMs`.
 */
export async function preloadAssets(options: PreloadOptions): Promise<PreloadResult> {
  const {
    imageUrls,
    fontsReady = getDefaultFontsReady(),
    extraTask,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    loadImage = defaultLoadImage,
    onProgress,
  } = options;

  let loaded = 0;
  let failed = 0;
  let completedSteps = 0;
  let lastProgress = -1;
  let settled = false;

  const totalSteps = imageUrls.length + 1 + (extraTask ? 1 : 0);

  const emitProgress = (percent: number) => {
    if (settled) {
      return;
    }
    const clamped = Math.max(0, Math.min(100, Math.round(percent)));
    if (clamped > lastProgress) {
      lastProgress = clamped;
      onProgress?.(clamped);
    }
  };

  const markStepComplete = () => {
    completedSteps += 1;
    emitProgress((completedSteps / totalSteps) * 100);
  };

  const settleNonBlocking = (task: Promise<unknown>): Promise<void> =>
    Promise.resolve(task).then(markStepComplete, markStepComplete);

  const imageTasks = imageUrls.map((url) =>
    Promise.resolve()
      .then(() => loadImage(url))
      .then(
        () => {
          loaded += 1;
          markStepComplete();
        },
        () => {
          failed += 1;
          markStepComplete();
        },
      ),
  );

  const tasks: Promise<void>[] = [...imageTasks, settleNonBlocking(fontsReady)];
  if (extraTask) {
    tasks.push(settleNonBlocking(extraTask));
  }

  const allDone = Promise.all(tasks).then(() => false as const);

  let timerId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<true>((resolve) => {
    timerId = setTimeout(() => {
      resolve(true);
    }, Math.max(0, timeoutMs));
  });

  try {
    const timedOut = await Promise.race([allDone, timeoutPromise]);
    emitProgress(100);
    settled = true;
    return { loaded, failed, timedOut };
  } finally {
    settled = true;
    if (timerId !== undefined) {
      clearTimeout(timerId);
    }
  }
}
