import {
  type CSSProperties,
  type JSX,
  type MutableRefObject,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { VAN_GOGH_LETTERS, type VanGoghLetterExcerpt } from '../content/vanGoghLetters';
import {
  type CharJitter,
  type LineStyle,
  breakLines,
  charJitter,
  createRng,
  estimateMaxChars,
  linePauseMs,
  lineStyles,
  writingDurations,
} from '../lib/handwriting';
import { prefersReducedMotion } from '../lib/reducedMotion';

export interface VanGoghMarginsProps {
  paused?: boolean;
}

const DESKTOP_QUERY = '(min-width: 1024px)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const HANDWRITING_FONT_PROBE = '26px "Mrs Saint Delafield"';
const HANDWRITING_FONT_STACK = "var(--font-letter), 'Mrs Saint Delafield', cursive";

const FONT_WAIT_MS = 3000;
const START_STAGGER_MS = 1600;
const MAX_NOTE_WRITE_MS = 11200;
const WIDTH_STEP_PX = 32;
const RESIZE_DEBOUNCE_MS = 150;
const MIN_FONT_SCALE = 0.82;
const MAX_FONT_SCALE = 1.2;

const HIDDEN_CLIP = 'inset(-30% 100% -30% 0)';
const LINE_HEIGHT = 1.12;
const MIN_LINE_FRACTION = 0.62;
const MIN_TRANSLATION_EM = 0.62;
const MAX_TRANSLATION_EM = 0.94;

interface MarginSlot {
  left: number;
  top: number;
  width: number;
  rotationDeg: number;
  maxLines: number;
  alignRight?: boolean;
}

const DESKTOP_SLOTS: Readonly<Record<VanGoghLetterExcerpt['desktopSlot'], MarginSlot>> = {
  'top-left': { left: 3, top: 13, width: 22, rotationDeg: -2.1, maxLines: 5 },
  'top-right': { left: 74, top: 13, width: 22, rotationDeg: 2, maxLines: 5, alignRight: true },
  'bottom-left': { left: 3, top: 69, width: 22, rotationDeg: 1.7, maxLines: 5 },
  'bottom-right': {
    left: 74,
    top: 69,
    width: 22,
    rotationDeg: -1.8,
    maxLines: 5,
    alignRight: true,
  },
};

const MOBILE_SLOTS: Readonly<Record<VanGoghLetterExcerpt['mobileSlot'], readonly MarginSlot[]>> = {
  top: [
    { left: 4, top: 12, width: 43, rotationDeg: -1.4, maxLines: 4 },
    { left: 53, top: 13.5, width: 43, rotationDeg: 1.4, maxLines: 4, alignRight: true },
  ],
  bottom: [
    { left: 4, top: 75, width: 43, rotationDeg: 1.2, maxLines: 4 },
    { left: 53, top: 76.5, width: 43, rotationDeg: -1.3, maxLines: 4, alignRight: true },
  ],
};

interface WrittenLine {
  text: string;
  style: LineStyle;
  chars: CharJitter[];
  start: number;
  duration: number;
}

interface LetterScript {
  lines: WrittenLine[];
  translationEm: number;
  total: number;
}

interface LineBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

const NIB_STYLE: CSSProperties = {
  position: 'absolute',
  left: 0,
  top: 0,
  width: 5,
  height: 5,
  margin: '-2.5px 0 0 -2.5px',
  borderRadius: '50%',
  background: 'var(--color-gold)',
  boxShadow: '0 0 8px rgba(240, 194, 89, 0.85)',
  opacity: 0,
  transition: 'opacity 240ms ease',
  pointerEvents: 'none',
};

function quantiseWidth(width: number): number | null {
  if (width <= 0) return null;
  return Math.max(WIDTH_STEP_PX, Math.round(width / WIDTH_STEP_PX) * WIDTH_STEP_PX);
}

function isDesktopViewport(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  return window.matchMedia(DESKTOP_QUERY).matches;
}

function onMediaChange(media: string, listener: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const query = window.matchMedia(media);
  if (typeof query?.addEventListener === 'function') {
    query.addEventListener('change', listener);
    return () => query.removeEventListener('change', listener);
  }
  if (typeof query?.addListener === 'function') {
    query.addListener(listener);
    return () => query.removeListener(listener);
  }
  return () => {};
}

function waitForHandwritingFont(onReady: () => void): () => void {
  const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
  if (!fonts || typeof fonts.load !== 'function') {
    onReady();
    return () => {};
  }

  let cancelled = false;
  const finish = (): void => {
    if (!cancelled) onReady();
  };

  const timeoutId = window.setTimeout(finish, FONT_WAIT_MS);
  void fonts
    .load(HANDWRITING_FONT_PROBE)
    .catch(() => undefined)
    .then(() => {
      window.clearTimeout(timeoutId);
      finish();
    });

  return () => {
    cancelled = true;
    window.clearTimeout(timeoutId);
  };
}

function letterSeed(id: string, index: number): number {
  let hash = 0x51a7;
  for (const char of id) {
    hash = (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0;
  }
  return (hash + index * 7919) >>> 0;
}

function letterDelays(): number[] {
  return VAN_GOGH_LETTERS.map((letter, index) => {
    const rng = createRng(letterSeed(letter.id, index) ^ 0xc0ffee);
    return Math.round(rng() * START_STAGGER_MS);
  });
}

function isFocusVisible(element: Element): boolean {
  try {
    return element.matches(':focus-visible');
  } catch {
    return true;
  }
}

function prepareLetterScript(
  letter: VanGoghLetterExcerpt,
  maxLines: number,
  widthPx: number,
  fontPx: number,
  seed: number,
): LetterScript {
  const rng = createRng(seed);
  const maxChars = estimateMaxChars(widthPx, fontPx);
  const range: [number, number] = [Math.max(1, Math.round(maxChars * MIN_LINE_FRACTION)), maxChars];
  const broken = breakLines(letter.originalText, range, maxLines, rng);
  const shownChars = broken.reduce((sum, line) => sum + line.length + 1, 0);

  if (shownChars - 1 < letter.originalText.trim().length && broken.length > 0) {
    broken[broken.length - 1] = `${broken[broken.length - 1]}…`;
  }

  const translationEm = Math.min(
    MAX_TRANSLATION_EM,
    Math.max(
      MIN_TRANSLATION_EM,
      Math.sqrt(shownChars / Math.max(1, letter.ptTranslation.length)) * 1.05,
    ),
  );

  const styles = lineStyles(broken.length, rng);
  const durations = writingDurations(broken, 7, MAX_NOTE_WRITE_MS);
  let cursor = 0;

  const lines = broken.map((line, index): WrittenLine => {
    const written: WrittenLine = {
      text: line,
      style: styles[index],
      chars: [...line].map(() => charJitter(rng)),
      start: cursor,
      duration: durations[index],
    };
    cursor += durations[index] + (index < broken.length - 1 ? linePauseMs(rng) : 0);
    return written;
  });

  return { lines, translationEm, total: cursor };
}

function measureLineBoxes(
  lineCount: number,
  lineRefs: MutableRefObject<(HTMLDivElement | null)[]>,
): LineBox[] {
  return Array.from({ length: lineCount }, (_, index) => {
    const line = lineRefs.current[index];
    if (!line) return { left: 0, top: 0, width: 0, height: 0 };
    return {
      left: line.offsetLeft,
      top: line.offsetTop,
      width: line.offsetWidth,
      height: line.offsetHeight,
    };
  });
}

function revealAllLines(
  lineCount: number,
  lineRefs: MutableRefObject<(HTMLDivElement | null)[]>,
  nib: HTMLSpanElement | null,
): void {
  for (let i = 0; i < lineCount; i += 1) {
    const line = lineRefs.current[i];
    if (line) line.style.clipPath = 'none';
  }
  if (nib) nib.style.opacity = '0';
}

function updateNibElement(
  nib: HTMLSpanElement | null,
  nibAt: [number, number] | null,
  done: boolean,
): void {
  if (!nib) return;
  if (nibAt) {
    nib.style.transform = `translate(${nibAt[0].toFixed(1)}px, ${nibAt[1].toFixed(1)}px)`;
  }
  nib.style.opacity = done ? '0' : '1';
}

function applyRevealFrame(
  localElapsed: number,
  script: LetterScript,
  boxes: LineBox[],
  progress: number[],
  lineRefs: MutableRefObject<(HTMLDivElement | null)[]>,
  nib: HTMLSpanElement | null,
): boolean {
  let nibAt: [number, number] | null = null;

  for (let index = 0; index < script.lines.length; index += 1) {
    const written = script.lines[index];
    const q = Math.min(1, Math.max(0, (localElapsed - written.start) / written.duration));
    if (q > 0 && q < 1) {
      const box = boxes[index];
      nibAt = [box.left + box.width * q, box.top + box.height * 0.72];
    }
    if (q === progress[index]) continue;

    progress[index] = q;
    const line = lineRefs.current[index];
    if (line) {
      line.style.clipPath =
        q >= 1 ? 'none' : `inset(-30% ${((1 - q) * 100).toFixed(2)}% -30% 0)`;
    }
  }

  const done = localElapsed >= script.total;
  updateNibElement(nib, nibAt, done);
  return done;
}

interface RevealLoopOptions {
  active: boolean;
  instant: boolean;
  paused: boolean;
  delayMs: number;
  script: LetterScript;
  lineRefs: MutableRefObject<(HTMLDivElement | null)[]>;
  nibRef: MutableRefObject<HTMLSpanElement | null>;
}

function useRevealLoop({
  active,
  instant,
  paused,
  delayMs,
  script,
  lineRefs,
  nibRef,
}: RevealLoopOptions): void {
  const elapsedRef = useRef(0);
  const doneRef = useRef(false);
  const progressRef = useRef<number[]>([]);

  useEffect(() => {
    elapsedRef.current = 0;
    doneRef.current = false;
    progressRef.current = script.lines.map(() => -1);
  }, [script]);

  useEffect(() => {
    const nib = nibRef.current;
    if (instant) {
      revealAllLines(script.lines.length, lineRefs, nib);
      doneRef.current = true;
      return undefined;
    }
    if (!active || paused || doneRef.current) {
      if (nib) nib.style.opacity = '0';
      return undefined;
    }

    let rafId = 0;
    let lastNow: number | null = null;
    let boxes: LineBox[] | null = null;

    const frame = (now: number): void => {
      if (lastNow === null) {
        lastNow = now;
        boxes = measureLineBoxes(script.lines.length, lineRefs);
      } else {
        elapsedRef.current += Math.max(0, now - lastNow);
        lastNow = now;
      }

      const localElapsed = elapsedRef.current - delayMs;
      if (localElapsed >= 0 && boxes) {
        const done = applyRevealFrame(
          localElapsed,
          script,
          boxes,
          progressRef.current,
          lineRefs,
          nib,
        );
        if (done) {
          doneRef.current = true;
          return;
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (nib) nib.style.opacity = '0';
    };
  }, [active, instant, paused, delayMs, script, lineRefs, nibRef]);
}

function useMarginEnvironment() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [isDesktop, setIsDesktop] = useState(isDesktopViewport);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);
  const [heroWidth, setHeroWidth] = useState<number | null>(null);
  const [delays, setDelays] = useState<number[] | null>(null);
  const [settled, setSettled] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    const handleViewport = (): void => {
      if (startedRef.current) setSettled(true);
      setIsDesktop(isDesktopViewport());
    };
    const handleMotion = (): void => {
      const reduce = prefersReducedMotion();
      if (reduce) setSettled(true);
      setReducedMotion(reduce);
    };

    const unsubViewport = onMediaChange(DESKTOP_QUERY, handleViewport);
    const unsubMotion = onMediaChange(REDUCED_MOTION_QUERY, handleMotion);
    return () => {
      unsubViewport();
      unsubMotion();
    };
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    let current = quantiseWidth(root.clientWidth);
    setHeroWidth(current);
    if (typeof ResizeObserver !== 'function') return undefined;

    let timeoutId = 0;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        const next = quantiseWidth(root.clientWidth);
        if (next === current) return;
        current = next;
        if (startedRef.current) setSettled(true);
        setHeroWidth(next);
      }, RESIZE_DEBOUNCE_MS);
    });

    observer.observe(root);
    return () => {
      window.clearTimeout(timeoutId);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const root = rootRef.current;
    if (!root) return undefined;

    let observer: MutationObserver | null = null;
    let cancelFontWait: (() => void) | null = null;

    const start = (): void => {
      observer?.disconnect();
      observer = null;
      cancelFontWait = waitForHandwritingFont(() => {
        startedRef.current = true;
        setDelays(letterDelays());
      });
    };

    if (!root.closest('[inert]')) {
      start();
    } else if (typeof MutationObserver === 'function') {
      observer = new MutationObserver(() => {
        if (!root.closest('[inert]')) start();
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['inert'],
        subtree: true,
      });
    }

    return () => {
      observer?.disconnect();
      cancelFontWait?.();
    };
  }, [reducedMotion]);

  return {
    rootRef,
    isDesktop,
    heroWidth,
    active: delays !== null,
    delays,
    instant: reducedMotion || settled,
  };
}

interface HandwrittenLetterNoteProps {
  letter: VanGoghLetterExcerpt;
  slot: MarginSlot;
  fontPx: number;
  widthPx: number;
  seed: number;
  active: boolean;
  instant: boolean;
  paused: boolean;
  delayMs: number;
}

function HandwrittenLetterNote({
  letter,
  slot,
  fontPx,
  widthPx,
  seed,
  active,
  instant,
  paused,
  delayMs,
}: HandwrittenLetterNoteProps): JSX.Element {
  const script = useMemo(
    () => prepareLetterScript(letter, slot.maxLines, widthPx, fontPx, seed),
    [letter, slot.maxLines, widthPx, fontPx, seed],
  );
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [keyboardShown, setKeyboardShown] = useState(false);
  const lastPointerType = useRef('mouse');
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nibRef = useRef<HTMLSpanElement | null>(null);

  useRevealLoop({ active, instant, paused, delayMs, script, lineRefs, nibRef });

  const showTranslation = hovered || pinned || keyboardShown;

  return (
    <div
      role="note"
      lang="pt-BR"
      aria-label={`${letter.ptTranslation} — ${letter.citation}`}
      data-letter-id={letter.id}
      data-show-translation={showTranslation ? 'true' : 'false'}
      tabIndex={0}
      className="pointer-events-auto absolute z-20 cursor-help outline-none select-none focus-visible:ring-1 focus-visible:ring-[var(--color-gold)] focus-visible:ring-offset-4 focus-visible:ring-offset-transparent"
      style={{
        left: `${slot.left}%`,
        top: `${slot.top}%`,
        width: `${slot.width}%`,
        fontSize: `${fontPx}px`,
        transform: `rotate(${slot.rotationDeg}deg)`,
        transformOrigin: '50% 0',
      }}
      onPointerDown={(event) => {
        lastPointerType.current = event.pointerType || 'mouse';
      }}
      onMouseEnter={() => {
        if (lastPointerType.current !== 'touch') setHovered(true);
      }}
      onMouseLeave={() => setHovered(false)}
      onFocus={(event) => {
        if (isFocusVisible(event.currentTarget)) setKeyboardShown(true);
      }}
      onBlur={() => setKeyboardShown(false)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          setKeyboardShown((value) => !value);
        }
      }}
      onClick={() => {
        setPinned((value) => !value);
        lastPointerType.current = 'mouse';
      }}
    >
      <div
        aria-hidden="true"
        lang="fr"
        className="font-letter relative"
        style={{
          fontFamily: HANDWRITING_FONT_STACK,
          color: 'rgba(245, 236, 218, 0.86)',
          textShadow: '0 2px 12px rgba(8, 16, 32, 0.85)',
          opacity: showTranslation ? 0 : 1,
          transition: 'opacity 500ms ease',
        }}
      >
        {script.lines.map((written, index) => (
          <div
            key={index}
            ref={(node) => {
              lineRefs.current[index] = node;
            }}
            data-line=""
            style={{
              width: 'fit-content',
              whiteSpace: 'pre',
              lineHeight: LINE_HEIGHT,
              transformOrigin: '0 60%',
              marginLeft: `${written.style.indentPct.toFixed(1)}%`,
              transform: `rotate(${written.style.rotationDeg.toFixed(2)}deg)`,
              opacity: Number(written.style.opacity.toFixed(2)),
              fontSize: `${written.style.sizeFactor.toFixed(2)}em`,
              clipPath: instant ? undefined : HIDDEN_CLIP,
            }}
          >
            {[...written.text].map((char, charIndex) => {
              const jitter = written.chars[charIndex];
              return (
                <span
                  key={charIndex}
                  style={{
                    display: 'inline-block',
                    transform: `translateY(${jitter.dy.toFixed(2)}px) rotate(${jitter.rotationDeg.toFixed(1)}deg)`,
                  }}
                >
                  {char === ' ' ? '\u00a0' : char}
                </span>
              );
            })}
          </div>
        ))}
        <span ref={nibRef} style={NIB_STYLE} data-nib="" />
      </div>

      <div
        aria-hidden="true"
        data-translation=""
        className="font-serif-italic pointer-events-none absolute top-0 left-0 w-full px-2 py-1.5"
        style={{
          textAlign: slot.alignRight ? 'right' : 'left',
          fontSize: `${script.translationEm.toFixed(2)}em`,
          lineHeight: 1.25,
          color: 'var(--color-cream)',
          background:
            'radial-gradient(ellipse at center, rgba(8, 16, 32, 0.86) 0%, rgba(8, 16, 32, 0.54) 68%, transparent 100%)',
          opacity: showTranslation ? 1 : 0,
          transition: 'opacity 500ms ease',
        }}
      >
        <p className="m-0">{letter.ptTranslation}</p>
        <p className="font-sans mt-1.5 text-[10px] tracking-[0.14em] uppercase not-italic text-[var(--color-gold)]">
          {letter.citation}
        </p>
      </div>
    </div>
  );
}

function getMobileSlotIndex(letter: VanGoghLetterExcerpt): number {
  const matching = VAN_GOGH_LETTERS.filter((item) => item.mobileSlot === letter.mobileSlot);
  return Math.max(0, matching.findIndex((item) => item.id === letter.id));
}

/**
 * Renders only the 4 authentic Van Gogh letter excerpts in left-to-right cursive
 * (`Mrs Saint Delafield`) around the Sala I margins, waiting for `[inert]`
 * removal before beginning the ~14s fill-and-stop reveal.
 */
export function VanGoghMargins({ paused = false }: VanGoghMarginsProps): JSX.Element {
  const { rootRef, isDesktop, heroWidth, active, delays, instant } = useMarginEnvironment();
  const frameWidth = isDesktop ? 1440 : 390;
  const baseFontPx = isDesktop ? 27 : 20;
  const width = heroWidth ?? frameWidth;
  const fontScale = Math.min(MAX_FONT_SCALE, Math.max(MIN_FONT_SCALE, width / frameWidth));
  const fontPx = Math.round(baseFontPx * fontScale * 10) / 10;

  return (
    <div
      ref={rootRef}
      className="pointer-events-none absolute inset-0"
      data-vangogh-margins={isDesktop ? 'desktop' : 'mobile'}
      data-started={active || instant ? 'true' : 'false'}
      data-settled={instant ? 'true' : 'false'}
    >
      {VAN_GOGH_LETTERS.map((letter, index) => {
        const slot = isDesktop
          ? DESKTOP_SLOTS[letter.desktopSlot]
          : MOBILE_SLOTS[letter.mobileSlot][getMobileSlotIndex(letter) % 2];

        return (
          <HandwrittenLetterNote
            key={letter.id}
            letter={letter}
            slot={slot}
            fontPx={fontPx}
            widthPx={(slot.width / 100) * width}
            seed={letterSeed(letter.id, index)}
            active={active}
            instant={instant}
            paused={paused}
            delayMs={delays?.[index] ?? 0}
          />
        );
      })}
    </div>
  );
}
