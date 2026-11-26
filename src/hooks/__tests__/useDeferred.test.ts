import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createDeferred, useDeferred } from '../useDeferred';

describe('createDeferred', () => {
  it('resolves its promise from outside and tolerates repeated resolve calls', async () => {
    const deferred = createDeferred();
    let settled = false;
    void deferred.promise.then(() => {
      settled = true;
    });

    await Promise.resolve();
    expect(settled).toBe(false);

    deferred.resolve();
    deferred.resolve();
    await expect(deferred.promise).resolves.toBeUndefined();
    expect(settled).toBe(true);
  });
});

describe('useDeferred', () => {
  it('keeps the same promise and resolver across re-renders', () => {
    const { result, rerender } = renderHook(() => useDeferred());
    const first = result.current;

    rerender();

    expect(result.current).toBe(first);
    expect(result.current.promise).toBe(first.promise);
  });
});
