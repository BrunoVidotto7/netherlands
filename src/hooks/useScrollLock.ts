import { useEffect } from 'react';

/**
 * While `locked`, hides page overflow on `<html>` and `<body>` so the visitor cannot
 * scroll behind a full-screen curtain. The previous inline values are restored on
 * unlock and on unmount.
 */
export function useScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked || typeof document === 'undefined') {
      return undefined;
    }

    const targets = [document.documentElement, document.body];
    const previous = targets.map((element) => element.style.overflow);
    for (const element of targets) {
      element.style.overflow = 'hidden';
    }

    return () => {
      targets.forEach((element, index) => {
        element.style.overflow = previous[index];
      });
    };
  }, [locked]);
}
