import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useScrollLock } from '../useScrollLock';

describe('useScrollLock', () => {
  afterEach(() => {
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  });

  it('hides overflow while locked and restores the previous inline values on unlock', () => {
    document.body.style.overflow = 'clip';
    const { rerender } = renderHook(({ locked }) => useScrollLock(locked), {
      initialProps: { locked: true },
    });

    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.body.style.overflow).toBe('hidden');

    rerender({ locked: false });

    expect(document.documentElement.style.overflow).toBe('');
    expect(document.body.style.overflow).toBe('clip');
  });

  it('restores overflow on unmount and leaves it untouched when never locked', () => {
    const { unmount } = renderHook(() => useScrollLock(true));
    unmount();
    expect(document.documentElement.style.overflow).toBe('');

    document.body.style.overflow = 'auto';
    renderHook(() => useScrollLock(false));
    expect(document.body.style.overflow).toBe('auto');
  });
});
