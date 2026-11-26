import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type JSX,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { PERSONAL_CONFIG } from '../../content/personal';
import { EPILOGUE_ROOM } from '../../content/rooms';
import { prefersReducedMotion } from '../../lib/reducedMotion';
import { computeRunawayPosition, type Rect } from '../../lib/runawayPosition';
import { CelebrationCanvas } from '../CelebrationCanvas';
import { JourneyOrbitalSvg } from '../svg/JourneyOrbitalSvg';
import { roomHeadingId } from './RoomSection';

export interface SalaEpilogueProps {
  onReplay: () => void;
  paused?: boolean;
}

interface Point {
  x: number;
  y: number;
}

type BoxLike = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom' | 'width' | 'height'>;

interface ArenaRefs {
  arena: RefObject<HTMLDivElement | null>;
  sim: RefObject<HTMLButtonElement | null>;
  nao: RefObject<HTMLButtonElement | null>;
}

const ROOM = EPILOGUE_ROOM;
const HEADING_ID = roomHeadingId(ROOM);

const DEFAULT_ARENA = { width: 320, height: 240 } as const;
/** Minimum pill size for both "Sim" and "Não" (also applied inline as min-width/height). */
const DEFAULT_PILL = { width: 106, height: 46 } as const;
const PILL_HALF_HEIGHT = DEFAULT_PILL.height / 2;
/** Resting layout: "Sim" centred this far left of the arena centre… */
const SIM_CENTER_OFFSET_X = 66;
/** …and "Não"'s left edge this far right of it. */
const NAO_LEFT_OFFSET_X = 14;
const ARENA_PADDING = 12;
const SIM_AVOID_MARGIN = 12;
const MIN_JUMP_PX = 48;
const PROXIMITY_PX = 24;
/** A touch `pointerdown` and its `touchstart` twin land within a few ms of each other. */
const TOUCH_PAIR_WINDOW_MS = 160;
/** Browsers replay compatibility mouse events (mouseenter/mousemove) right after a tap. */
const TOUCH_MOUSE_SUPPRESS_MS = 800;
const SIM_GROWTH_PER_DODGE = 0.04;
const SIM_MAX_SCALE = 1.24;
/** Non-overshooting, so the glide never passes the padding into the rounded edge or "Sim". */
const GLIDE_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */

function measurePositiveRect(el: HTMLElement | null): DOMRect | null {
  const rect = el?.getBoundingClientRect();
  return rect && rect.width > 0 && rect.height > 0 ? rect : null;
}

function relativeTo(child: DOMRect | null, parent: DOMRect | null, fallback: Rect): Rect {
  if (!child || !parent) {
    return fallback;
  }
  return { x: child.left - parent.left, y: child.top - parent.top, width: child.width, height: child.height };
}

function readCornerRadius(el: HTMLElement | null): number {
  if (!el || typeof window.getComputedStyle !== 'function') {
    return 0;
  }
  const radius = Number.parseFloat(window.getComputedStyle(el).borderTopLeftRadius);
  return Number.isFinite(radius) ? radius : 0;
}

function computeNextNaoPosition(refs: ArenaRefs, currentNaoPos: Point | null): Point {
  const arenaRect = measurePositiveRect(refs.arena.current);
  const arena = arenaRect ?? DEFAULT_ARENA;
  const naoSize = measurePositiveRect(refs.nao.current) ?? DEFAULT_PILL;

  const avoidRect = relativeTo(measurePositiveRect(refs.sim.current), arenaRect, {
    x: arena.width / 2 - SIM_CENTER_OFFSET_X - DEFAULT_PILL.width / 2,
    y: arena.height / 2 - PILL_HALF_HEIGHT,
    ...DEFAULT_PILL,
  });
  const measuredNao = relativeTo(measurePositiveRect(refs.nao.current), arenaRect, {
    x: arena.width / 2 + NAO_LEFT_OFFSET_X,
    y: arena.height / 2 - naoSize.height / 2,
    width: naoSize.width,
    height: naoSize.height,
  });

  return computeRunawayPosition({
    arenaWidth: arena.width,
    arenaHeight: arena.height,
    buttonWidth: naoSize.width,
    buttonHeight: naoSize.height,
    avoidRect,
    currentPos: currentNaoPos ?? { x: measuredNao.x, y: measuredNao.y },
    padding: ARENA_PADDING,
    cornerRadius: readCornerRadius(refs.arena.current),
    avoidMargin: SIM_AVOID_MARGIN,
    minMove: MIN_JUMP_PX,
  });
}

/** Where "Não" logically sits now (its state position), even before layout catches up. */
function getLogicalNaoBox(refs: ArenaRefs, naoPos: Point | null): BoxLike | null {
  const arenaEl = refs.arena.current;
  const naoEl = refs.nao.current;
  if (!arenaEl || !naoEl) {
    return null;
  }
  const naoRect = naoEl.getBoundingClientRect();
  if (naoPos === null) {
    return naoRect;
  }
  const arenaRect = arenaEl.getBoundingClientRect();
  const left = arenaRect.left + naoPos.x;
  const top = arenaRect.top + naoPos.y;
  return { left, top, right: left + naoRect.width, bottom: top + naoRect.height, width: naoRect.width, height: naoRect.height };
}

function isPointerNear(clientX: number, clientY: number, box: BoxLike | null): boolean {
  if (!box || box.width <= 0 || box.height <= 0) {
    return false;
  }
  const dx = Math.max(box.left - clientX, 0, clientX - box.right);
  const dy = Math.max(box.top - clientY, 0, clientY - box.bottom);
  return Math.hypot(dx, dy) <= PROXIMITY_PX;
}

function getDodgeFootnote(dodgeCount: number): string {
  if (dodgeCount <= 0) {
    return 'Escolha com o coração, sob o céu de Vincent.';
  }
  const footnotes = PERSONAL_CONFIG.dodgeFootnotes;
  return footnotes[(dodgeCount - 1) % footnotes.length];
}

function nowMs(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

/* ------------------------------------------------------------------ */
/* Hooks                                                               */
/* ------------------------------------------------------------------ */

interface ArenaSize {
  width: number;
  height: number;
}

function readArenaSize(el: HTMLElement | null): ArenaSize | null {
  const rect = measurePositiveRect(el);
  return rect ? { width: rect.width, height: rect.height } : null;
}

function sameSize(a: ArenaSize | null, b: ArenaSize | null): boolean {
  return a?.width === b?.width && a?.height === b?.height;
}

/** Subscribes to arena size changes via ResizeObserver, or `window` resize where RO is missing. */
function observeArenaResize(el: HTMLElement, onResize: () => void): () => void {
  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(onResize);
    observer.observe(el);
    return () => observer.disconnect();
  }
  window.addEventListener('resize', onResize);
  return () => window.removeEventListener('resize', onResize);
}

function useRunawayNao() {
  const refs: ArenaRefs = {
    arena: useRef<HTMLDivElement | null>(null),
    sim: useRef<HTMLButtonElement | null>(null),
    nao: useRef<HTMLButtonElement | null>(null),
  };
  const posRef = useRef<Point | null>(null);
  /** Arena size the current absolute position was computed for. */
  const sizeRef = useRef<ArenaSize | null>(null);
  const [naoPos, setNaoPos] = useState<Point | null>(null);
  const [dodgeCount, setDodgeCount] = useState(0);
  const arenaRef = refs.arena;

  useEffect(() => {
    const arenaEl = arenaRef.current;
    if (!arenaEl) {
      return undefined;
    }
    // An absolute position computed for another size could sit outside the clipped
    // arena (rotation, crossing `sm`), so fall back to the CSS resting spot instead.
    const handleResize = (): void => {
      if (posRef.current === null || sameSize(sizeRef.current, readArenaSize(arenaEl))) {
        return;
      }
      posRef.current = null;
      sizeRef.current = null;
      setNaoPos(null);
    };
    return observeArenaResize(arenaEl, handleResize);
  }, [arenaRef]);

  const dodge = (): void => {
    // posRef (not state) so back-to-back events in one frame chain from the latest jump.
    const next = computeNextNaoPosition(refs, posRef.current);
    posRef.current = next;
    sizeRef.current = readArenaSize(refs.arena.current);
    setNaoPos(next);
    setDodgeCount((count) => count + 1);
  };

  return { refs, naoPos, dodgeCount, dodge };
}

type PressSource = 'pointer' | 'touch';

interface PressGateState {
  awaitingClick: boolean;
  pairSource: PressSource | null;
  pairAt: number;
  lastTouchAt: number;
}

/**
 * Collapses the many events one physical interaction produces (touch `pointerdown`
 * + `touchstart` + emulated mouse events + `click`) into exactly one dodge, while a
 * keyboard activation (`click` with `detail === 0`) always dodges.
 */
function useDodgeGate(onDodge: () => void) {
  const stateRef = useRef<PressGateState>({
    awaitingClick: false,
    pairSource: null,
    pairAt: 0,
    lastTouchAt: Number.NEGATIVE_INFINITY,
  });

  const press = (pairSource: PressSource | null): void => {
    const state = stateRef.current;
    const at = nowMs();
    const isTwin =
      pairSource !== null &&
      state.pairSource !== null &&
      state.pairSource !== pairSource &&
      at - state.pairAt <= TOUCH_PAIR_WINDOW_MS;

    state.awaitingClick = true;
    state.pairSource = isTwin ? null : pairSource;
    state.pairAt = at;
    if (!isTwin) {
      onDodge();
    }
  };

  const markTouch = (): void => {
    stateRef.current.lastTouchAt = nowMs();
  };

  const mouseAllowed = (): boolean => nowMs() - stateRef.current.lastTouchAt > TOUCH_MOUSE_SUPPRESS_MS;

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>): void => {
    // Touch and stylus (anything but a mouse) may come paired with a `touchstart`.
    const isTouchLike = event.pointerType !== 'mouse';
    if (isTouchLike) {
      markTouch();
    }
    press(isTouchLike ? 'pointer' : null);
  };

  const onTouchStart = (): void => {
    markTouch();
    press('touch');
  };

  /** Lifting the finger/stylus restarts the window, so a long press can't leak mouse events. */
  const onPointerUp = (event: ReactPointerEvent<HTMLButtonElement>): void => {
    if (event.pointerType !== 'mouse') {
      markTouch();
    }
  };

  const onPointerCancel = (): void => {
    stateRef.current.awaitingClick = false;
  };

  const onClick = (event: ReactMouseEvent<HTMLButtonElement>): void => {
    event.preventDefault();
    const isFollowUpClick = event.detail > 0 && stateRef.current.awaitingClick;
    stateRef.current.awaitingClick = false;
    if (!isFollowUpClick) {
      onDodge();
    }
  };

  const onMouseEnter = (): void => {
    if (mouseAllowed()) {
      onDodge();
    }
  };

  return {
    onPointerDown,
    onPointerUp,
    onTouchStart,
    onTouchEnd: markTouch,
    onPointerCancel,
    onClick,
    onMouseEnter,
    mouseAllowed,
  };
}

function useFocusOnApproval(accepted: boolean) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  useEffect(() => {
    if (accepted) {
      headingRef.current?.focus({ preventScroll: false });
    }
  }, [accepted]);
  return headingRef;
}

/* ------------------------------------------------------------------ */
/* Act 1 — the personal reveal                                         */
/* ------------------------------------------------------------------ */

function RevealIntro({ animated }: { animated: boolean }): JSX.Element {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-8 text-center">
      <p className="eyebrow-label text-[var(--color-gold)]">{PERSONAL_CONFIG.revealEyebrow}</p>

      <h2
        id={HEADING_ID}
        className="font-display js-reveal-heading text-[clamp(3rem,8vw,5.75rem)] leading-[0.98] tracking-[-0.01em] text-[var(--color-cream)]"
      >
        {ROOM.title}
      </h2>

      <div className="hero-radial-veil flex max-w-2xl flex-col gap-5 px-2 py-4 font-serif-italic text-[clamp(1.2rem,2.15vw,1.6rem)] leading-[1.58] text-[var(--color-cream)] sm:px-6">
        {PERSONAL_CONFIG.revealParagraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <div className="w-full max-w-3xl px-1 sm:px-4">
        <JourneyOrbitalSvg animated={animated} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Act 2 — the Sim / Não arena                                         */
/* ------------------------------------------------------------------ */

const PILL_MIN_SIZE: CSSProperties = {
  minWidth: `${DEFAULT_PILL.width}px`,
  minHeight: `${DEFAULT_PILL.height}px`,
};

function buildNaoStyle(naoPos: Point | null, reducedMotion: boolean): CSSProperties {
  const transition = reducedMotion
    ? 'none'
    : `left 340ms ${GLIDE_EASE}, top 340ms ${GLIDE_EASE}, border-color 240ms ease, color 240ms ease`;
  const position = naoPos
    ? { left: `${naoPos.x}px`, top: `${naoPos.y}px` }
    : { left: `calc(50% + ${NAO_LEFT_OFFSET_X}px)`, top: `calc(50% - ${PILL_HALF_HEIGHT}px)` };
  return { ...position, ...PILL_MIN_SIZE, transition };
}

function buildSimStyle(dodgeCount: number): CSSProperties {
  const scale = Math.min(SIM_MAX_SCALE, 1 + dodgeCount * SIM_GROWTH_PER_DODGE);
  return {
    ...PILL_MIN_SIZE,
    left: `calc(50% - ${SIM_CENTER_OFFSET_X}px)`,
    top: '50%',
    transform: `translate(-50%, -50%) scale(${scale})`,
  };
}

interface InviteArenaProps {
  onAccept: () => void;
}

function InviteArena({ onAccept }: InviteArenaProps): JSX.Element {
  const { refs, naoPos, dodgeCount, dodge } = useRunawayNao();
  const gate = useDodgeGate(dodge);
  const reducedMotion = prefersReducedMotion();

  const handleArenaMouseMove = (event: ReactMouseEvent<HTMLDivElement>): void => {
    if (gate.mouseAllowed() && isPointerNear(event.clientX, event.clientY, getLogicalNaoBox(refs, naoPos))) {
      dodge();
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 text-center">
      <p className="font-serif-italic text-[clamp(1.6rem,3.4vw,2.45rem)] leading-[1.2] text-[var(--color-cream)]">
        {PERSONAL_CONFIG.inviteQuestion}
      </p>

      <div
        ref={refs.arena}
        data-testid="invite-arena"
        data-dodge-count={dodgeCount}
        role="group"
        aria-label="Resposta ao convite para morar em Amsterdam"
        onMouseMove={handleArenaMouseMove}
        className="relative h-[240px] w-full max-w-[640px] overflow-hidden rounded-[48px] border border-[var(--color-hairline)] bg-[#081020]/55 shadow-[0_0_0_6px_rgba(240,194,89,0.05),0_0_48px_rgba(240,194,89,0.08)] backdrop-blur-[6px] sm:rounded-full"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-[38px] border border-[var(--color-hairline)] opacity-50 sm:rounded-full"
        />

        <button
          ref={refs.sim}
          type="button"
          onClick={onAccept}
          style={buildSimStyle(dodgeCount)}
          className="btn-pill btn-pill-gold absolute z-10"
        >
          Sim
        </button>

        <button
          ref={refs.nao}
          type="button"
          onMouseEnter={gate.onMouseEnter}
          onPointerDown={gate.onPointerDown}
          onPointerUp={gate.onPointerUp}
          onPointerCancel={gate.onPointerCancel}
          onTouchStart={gate.onTouchStart}
          onTouchEnd={gate.onTouchEnd}
          onClick={gate.onClick}
          style={buildNaoStyle(naoPos, reducedMotion)}
          className="btn-pill absolute z-10 touch-none select-none rounded-full border border-[rgba(245,236,218,0.72)] bg-transparent text-[var(--color-cream)] hover:border-[var(--color-gold)] hover:text-[var(--color-gold)]"
        >
          Não
        </button>
      </div>

      <p
        data-testid="dodge-footnote"
        aria-live="polite"
        className="min-h-[1.75rem] max-w-xl font-serif-italic text-[clamp(1rem,1.8vw,1.2rem)] text-[var(--color-gold)]"
      >
        {getDodgeFootnote(dodgeCount)}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Act 3 — the commemorative Nova Morada plate                         */
/* ------------------------------------------------------------------ */

interface PlateField {
  readonly label: string;
  readonly value: string;
}

function buildPlateFields(): readonly PlateField[] {
  const { senderName, recipientName, recipientNickname } = PERSONAL_CONFIG;
  return [
    { label: 'Destino', value: PERSONAL_CONFIG.destination },
    { label: 'Chegada', value: PERSONAL_CONFIG.startDate },
    { label: 'Moradores', value: `${senderName} & ${recipientName} (${recipientNickname})` },
    { label: 'Ponto de Partida', value: PERSONAL_CONFIG.startPointLabel },
    { label: 'Status', value: PERSONAL_CONFIG.approvalStatus },
  ];
}

function ApprovalSeal(): JSX.Element {
  return (
    <span className="relative inline-flex h-28 w-28 -rotate-[8deg] items-center justify-center rounded-full border-2 border-[var(--color-gold)] px-3 text-center shadow-[0_0_0_4px_rgba(8,16,32,0.85),0_0_0_5px_rgba(240,194,89,0.45),0_0_32px_rgba(240,194,89,0.25)]">
      <span className="eyebrow-label leading-[1.35] text-[var(--color-gold)]">
        {PERSONAL_CONFIG.approvalStampLabel}
      </span>
    </span>
  );
}

function PlateFieldList(): JSX.Element {
  return (
    <dl className="flex w-full flex-col items-center gap-4">
      {buildPlateFields().map((field) => (
        <div key={field.label} className="flex w-full max-w-md flex-col items-center gap-1.5">
          <dt className="eyebrow-label text-[var(--color-gold)]">{field.label}</dt>
          <dd className="font-sans text-[15px] leading-snug text-[var(--color-cream)]">{field.value}</dd>
          <span
            aria-hidden="true"
            className="mt-2 h-px w-2/3 bg-gradient-to-r from-transparent via-[var(--color-hairline)] to-transparent"
          />
        </div>
      ))}
    </dl>
  );
}

interface NovaMoradaPlateProps {
  onReplay: () => void;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

function NovaMoradaPlate({ onReplay, headingRef }: NovaMoradaPlateProps): JSX.Element {
  return (
    <article
      data-testid="nova-morada-plate"
      aria-label="Placa comemorativa de nova morada"
      className="relative z-10 mx-auto w-full max-w-2xl rounded-[36px] border border-[var(--color-gold)]/70 bg-[#081020]/85 p-2 backdrop-blur-md sm:p-2.5"
    >
      <div className="flex flex-col items-center gap-7 rounded-[28px] border border-[var(--color-hairline)] px-5 py-10 text-center sm:px-12 sm:py-12">
        <ApprovalSeal />

        <div className="flex flex-col items-center gap-2">
          <span className="eyebrow-label text-[var(--color-cream-muted)]">Convite aceito · Nova morada</span>
          <h2
            id={HEADING_ID}
            ref={headingRef}
            tabIndex={-1}
            className="font-display text-[clamp(1.9rem,4.6vw,3.2rem)] leading-[1.04] tracking-[-0.01em] text-[var(--color-cream)] outline-none"
          >
            {PERSONAL_CONFIG.projectTitle}
          </h2>
        </div>

        <PlateFieldList />

        <blockquote className="flex max-w-xl flex-col gap-3">
          <p className="font-signature text-[clamp(1.1rem,2.1vw,1.4rem)] leading-[1.65] text-[var(--color-cream)]">
            {PERSONAL_CONFIG.closingQuote}
          </p>
          <footer className="font-signature text-lg text-[var(--color-gold)]">
            {`— ${PERSONAL_CONFIG.senderName}`}
          </footer>
        </blockquote>

        <button type="button" onClick={onReplay} className="btn-pill btn-pill-ghost">
          Rever a Exposição
        </button>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Epilogue                                                            */
/* ------------------------------------------------------------------ */

/**
 * Epilogue (`#epilogo`): Bruno's personal reveal for Zamel, the bounded runaway
 * "Não" inside a rounded arena (safe for mouse, touch and keyboard — it never
 * rejects), and the commemorative "Nova Morada" plate over celebratory petals and
 * golden star sparks once she says "Sim".
 */
export function SalaEpilogue({ onReplay, paused = false }: SalaEpilogueProps): JSX.Element {
  const [accepted, setAccepted] = useState(false);
  const headingRef = useFocusOnApproval(accepted);
  const orbitAnimated = !paused && !prefersReducedMotion();

  return (
    <section
      id={ROOM.slug}
      aria-labelledby={HEADING_ID}
      data-state={accepted ? 'approved' : 'invite'}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip bg-transparent px-5 py-24 text-[var(--color-cream)] sm:px-8 sm:py-28 lg:px-12"
    >
      {accepted ? <CelebrationCanvas mode="celebration" paused={paused} /> : null}

      <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-between gap-12">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-hairline)] pb-4">
          <span className="eyebrow-label text-[var(--color-gold)]">{`SALA ${ROOM.roman} · EPÍLOGO`}</span>
          <span className="eyebrow-label text-[var(--color-cream-muted)]">{ROOM.coordinates}</span>
        </header>

        <div className="my-auto flex flex-col gap-14 py-4">
          {accepted ? (
            <NovaMoradaPlate onReplay={onReplay} headingRef={headingRef} />
          ) : (
            <>
              <RevealIntro animated={orbitAnimated} />
              <InviteArena onAccept={() => setAccepted(true)} />
            </>
          )}
        </div>

        <div
          aria-hidden="true"
          className="h-px w-full bg-gradient-to-r from-transparent via-[var(--color-hairline)] to-transparent"
        />
      </div>
    </section>
  );
}
