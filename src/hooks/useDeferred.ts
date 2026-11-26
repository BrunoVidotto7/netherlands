import { useState } from 'react';

export interface Deferred {
  readonly promise: Promise<void>;
  readonly resolve: () => void;
}

/**
 * Creates a promise whose `resolve` can be called from outside, idempotently.
 */
export function createDeferred(): Deferred {
  let resolvePromise: () => void = () => {};
  const promise = new Promise<void>((resolve) => {
    resolvePromise = resolve;
  });
  return { promise, resolve: () => resolvePromise() };
}

/**
 * Holds one stable deferred promise for the component's lifetime, so a producer
 * (e.g. `StarryBackdrop.onFlowReady`) can settle what a consumer (the Preloader) awaits.
 */
export function useDeferred(): Deferred {
  const [deferred] = useState(createDeferred);
  return deferred;
}
