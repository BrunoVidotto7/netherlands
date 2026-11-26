import { act, cleanup, createEvent, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PERSONAL_CONFIG } from '../../../content/personal';
import { EPILOGUE_ROOM } from '../../../content/rooms';
import { SalaEpilogue } from '../SalaEpilogue';

const OriginalGetContext = HTMLCanvasElement.prototype.getContext;
const FOOTNOTES = PERSONAL_CONFIG.dodgeFootnotes;

function createMock2DContext() {
  return {
    clearRect: vi.fn(),
    setTransform: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    bezierCurveTo: vi.fn(),
    closePath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    fillStyle: '',
    globalAlpha: 1,
  };
}

function mockMatchMedia(reducedMotion: boolean): void {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn((query: string) => ({
      matches: reducedMotion && query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

function domRect(left: number, top: number, width: number, height: number): DOMRect {
  return {
    x: left,
    y: top,
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  } as DOMRect;
}

function renderEpilogue(onReplay = vi.fn()) {
  const utils = render(<SalaEpilogue onReplay={onReplay} />);
  const arena = screen.getByTestId('invite-arena');
  const sim = screen.getByRole('button', { name: 'Sim' });
  const nao = screen.getByRole('button', { name: 'Não' });
  const footnote = screen.getByTestId('dodge-footnote');
  const section = utils.container.querySelector('section#epilogo') as HTMLElement;
  return { ...utils, arena, sim, nao, footnote, section, onReplay };
}

/** Mocks a narrow 375px-viewport arena (320×220) with "Sim" and "Não" side by side. */
function mockNarrowArenaGeometry(arena: HTMLElement, sim: HTMLElement, nao: HTMLElement): void {
  vi.spyOn(arena, 'getBoundingClientRect').mockReturnValue(domRect(0, 0, 320, 220));
  vi.spyOn(sim, 'getBoundingClientRect').mockReturnValue(domRect(40, 87, 110, 46));
  vi.spyOn(nao, 'getBoundingClientRect').mockReturnValue(domRect(174, 87, 110, 46));
}

function firePointer(
  kind: 'pointerDown' | 'pointerUp',
  target: HTMLElement,
  pointerType: 'touch' | 'pen' | 'mouse',
): void {
  const event = createEvent[kind](target, { pointerType });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  fireEvent(target, event);
}

function touchPointerDown(target: HTMLElement): void {
  firePointer('pointerDown', target, 'touch');
}

/** Drives the dodge gate's clock (it reads `performance.now()`). */
function mockClock(startMs = 10_000) {
  let current = startMs;
  vi.spyOn(performance, 'now').mockImplementation(() => current);
  return {
    advance(ms: number) {
      current += ms;
    },
  };
}

beforeEach(() => {
  mockMatchMedia(false);
  HTMLCanvasElement.prototype.getContext = vi.fn(() =>
    createMock2DContext(),
  ) as unknown as typeof HTMLCanvasElement.prototype.getContext;
});

afterEach(() => {
  cleanup();
  HTMLCanvasElement.prototype.getContext = OriginalGetContext;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('SalaEpilogue — Act 1 & Act 2', () => {
  it('renders the transparent #epilogo room with the reveal, journey orbit, rounded arena and both pills', () => {
    const { section, arena, sim, nao, footnote } = renderEpilogue();

    expect(section).toBeInTheDocument();
    expect(section.id).toBe(EPILOGUE_ROOM.slug);
    expect(section).toHaveAttribute('data-state', 'invite');
    expect(section.className).toContain('bg-transparent');

    expect(screen.getByText(PERSONAL_CONFIG.revealEyebrow)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Zamel,' })).toBeInTheDocument();
    for (const paragraph of PERSONAL_CONFIG.revealParagraphs) {
      expect(screen.getByText(paragraph)).toBeInTheDocument();
    }

    const orbit = screen.getByTestId('journey-orbital-svg');
    expect(orbit).toHaveTextContent('BRASIL');
    expect(orbit).toHaveTextContent('FINAL DE FEVEREIRO');
    expect(orbit).toHaveTextContent('HOLANDA · NOSSA CASA');
    const labels = Array.from(section.querySelectorAll('[aria-label]'), (node) => node.getAttribute('aria-label')).join(' ');
    expect(`${section.textContent} ${labels}`).not.toMatch(/amsterdam|in[ií]cio de fevereiro/i);
    // The glow is scoped to the static orbit layer; the endlessly travelling star stays unfiltered.
    const glowLayer = screen.getByTestId('journey-glow-layer');
    const star = screen.getByTestId('journey-star');
    expect(glowLayer).toHaveClass('golden-line-glow');
    expect(orbit).not.toHaveClass('golden-line-glow');
    expect(glowLayer.contains(star)).toBe(false);
    expect(star.closest('.golden-line-glow')).toBeNull();
    expect(glowLayer.querySelector('.js-draw-path:not([stroke-dasharray])')).toBeInTheDocument();
    expect(glowLayer.querySelector('.js-draw-path[stroke-dasharray]')).toBeInTheDocument();

    expect(screen.getByText(PERSONAL_CONFIG.inviteQuestion)).toBeInTheDocument();
    expect(arena.className).toContain('rounded-[48px]');
    expect(arena.className).toContain('sm:rounded-full');
    expect(arena).toHaveAttribute('data-dodge-count', '0');
    expect(sim.className).toContain('btn-pill');
    expect(nao.className).toContain('rounded-full');
    expect(footnote).toBeInTheDocument();
    expect(screen.queryByTestId('nova-morada-plate')).not.toBeInTheDocument();
    expect(screen.queryByTestId('celebration-canvas')).not.toBeInTheDocument();
  });

  it('dodges on desktop mouseenter and on pointer proximity (≤24px) inside the arena', () => {
    const { arena, sim, nao, footnote } = renderEpilogue();
    mockNarrowArenaGeometry(arena, sim, nao);

    // Far away pointer does nothing
    fireEvent.mouseMove(arena, { clientX: 20, clientY: 20 });
    expect(arena).toHaveAttribute('data-dodge-count', '0');

    // Pointer within 24px of "Não" triggers a proximity dodge
    fireEvent.mouseMove(arena, { clientX: 160, clientY: 110 });
    expect(arena).toHaveAttribute('data-dodge-count', '1');
    expect(footnote).toHaveTextContent(FOOTNOTES[0]);
    expect(nao.style.left).toMatch(/px$/);
    expect(nao.style.top).toMatch(/px$/);

    fireEvent.mouseEnter(nao);
    expect(arena).toHaveAttribute('data-dodge-count', '2');
    expect(footnote).toHaveTextContent(FOOTNOTES[1]);
  });

  it('keeps "Não" inside the padded narrow arena and clear of "Sim" on every dodge', () => {
    const { arena, sim, nao } = renderEpilogue();
    mockNarrowArenaGeometry(arena, sim, nao);

    for (let i = 0; i < 30; i += 1) {
      fireEvent.click(nao, { detail: 0 });
      const x = Number.parseFloat(nao.style.left);
      const y = Number.parseFloat(nao.style.top);
      expect(x).toBeGreaterThanOrEqual(12);
      expect(y).toBeGreaterThanOrEqual(12);
      expect(x + 110).toBeLessThanOrEqual(320 - 12);
      expect(y + 46).toBeLessThanOrEqual(220 - 12);
      const clearOfSim = x >= 150 + 12 || x + 110 <= 40 - 12 || y >= 133 + 12 || y + 46 <= 87 - 12;
      expect(clearOfSim).toBe(true);
    }
  });

  it('counts a single touch tap (pointerdown + touchstart + click) as exactly ONE dodge', () => {
    const { arena, nao, footnote, section } = renderEpilogue();

    touchPointerDown(nao);
    fireEvent.touchStart(nao);
    fireEvent.mouseEnter(nao); // emulated compatibility mouse event after touch
    fireEvent.click(nao, { detail: 1 });

    expect(arena).toHaveAttribute('data-dodge-count', '1');
    expect(footnote).toHaveTextContent(FOOTNOTES[0]);
    expect(section).toHaveAttribute('data-state', 'invite');

    // A second, separate tap dodges once more
    touchPointerDown(nao);
    fireEvent.touchStart(nao);
    fireEvent.click(nao, { detail: 1 });
    expect(arena).toHaveAttribute('data-dodge-count', '2');
    expect(footnote).toHaveTextContent(FOOTNOTES[1]);
  });

  it('counts a mouse press (pointerdown + click) as one dodge', () => {
    const { arena, nao } = renderEpilogue();

    firePointer('pointerDown', nao, 'mouse');
    fireEvent.click(nao, { detail: 1 });
    expect(arena).toHaveAttribute('data-dodge-count', '1');
  });

  it('counts a pointer-less tap (touchstart + click only) as one dodge', () => {
    const { arena, nao } = renderEpilogue();

    fireEvent.touchStart(nao);
    fireEvent.click(nao, { detail: 1 });
    expect(arena).toHaveAttribute('data-dodge-count', '1');
  });

  it('counts a reversed tap (touchstart then pointerdown) as one dodge', () => {
    const { arena, nao } = renderEpilogue();

    fireEvent.touchStart(nao);
    touchPointerDown(nao);
    fireEvent.click(nao, { detail: 1 });
    expect(arena).toHaveAttribute('data-dodge-count', '1');
  });

  it('pairs a stylus (pen) pointerdown with its touchstart as one dodge', () => {
    const { arena, nao } = renderEpilogue();

    firePointer('pointerDown', nao, 'pen');
    fireEvent.touchStart(nao);
    fireEvent.click(nao, { detail: 1 });
    expect(arena).toHaveAttribute('data-dodge-count', '1');
  });

  it('suppresses mouse proximity and mouseenter replayed right after a touch', () => {
    const { arena, sim, nao } = renderEpilogue();
    mockNarrowArenaGeometry(arena, sim, nao);

    touchPointerDown(nao);
    fireEvent.touchStart(nao);
    fireEvent.mouseMove(arena, { clientX: 160, clientY: 110 });
    fireEvent.mouseEnter(nao);
    fireEvent.click(nao, { detail: 1 });

    expect(arena).toHaveAttribute('data-dodge-count', '1');
  });

  it('lets a second tap count once the 160ms pairing window expires', () => {
    const clock = mockClock();
    const { arena, nao } = renderEpilogue();

    touchPointerDown(nao);
    clock.advance(100);
    fireEvent.touchStart(nao); // twin of the pointerdown
    expect(arena).toHaveAttribute('data-dodge-count', '1');

    touchPointerDown(nao);
    clock.advance(200);
    fireEvent.touchStart(nao); // too late to be a twin: a separate press
    expect(arena).toHaveAttribute('data-dodge-count', '3');
  });

  it('re-allows mouse dodges only after the 800ms post-touch window, refreshed by touchend / pointerup', () => {
    const clock = mockClock();
    const { arena, nao } = renderEpilogue();

    touchPointerDown(nao);
    fireEvent.touchStart(nao);
    expect(arena).toHaveAttribute('data-dodge-count', '1');

    // Long press: the finger lifts 1s later, refreshing the suppression window.
    clock.advance(1000);
    fireEvent.touchEnd(nao);
    clock.advance(500);
    fireEvent.mouseEnter(nao);
    expect(arena).toHaveAttribute('data-dodge-count', '1');

    // pointerup from a stylus also refreshes it.
    firePointer('pointerUp', nao, 'pen');
    clock.advance(700);
    fireEvent.mouseEnter(nao);
    expect(arena).toHaveAttribute('data-dodge-count', '1');

    // A mouse pointerup does not refresh it.
    firePointer('pointerUp', nao, 'mouse');
    clock.advance(200);
    fireEvent.mouseEnter(nao);
    expect(arena).toHaveAttribute('data-dodge-count', '2');
  });

  it('glides "Não" with a non-overshooting ease (and no transition under reduced motion)', () => {
    const { nao } = renderEpilogue();
    expect(nao.style.transition).toContain('cubic-bezier(0.22, 1, 0.36, 1)');
    expect(nao.style.transition).not.toMatch(/cubic-bezier\([^)]*1\.[1-9]/);

    cleanup();
    mockMatchMedia(true);
    render(<SalaEpilogue onReplay={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Não' }).style.transition).toBe('none');
  });

  it('reads the arena corner radius so "Não" clears the rounded desktop ends', () => {
    const { arena, sim, nao } = renderEpilogue();
    vi.spyOn(arena, 'getBoundingClientRect').mockReturnValue(domRect(0, 0, 640, 240));
    vi.spyOn(sim, 'getBoundingClientRect').mockReturnValue(domRect(200, 97, 110, 46));
    vi.spyOn(nao, 'getBoundingClientRect').mockReturnValue(domRect(334, 97, 110, 46));
    const realGetComputedStyle = window.getComputedStyle.bind(window);
    vi.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) =>
      el === arena
        ? ({ borderTopLeftRadius: '999px' } as CSSStyleDeclaration)
        : realGetComputedStyle(el, pseudo),
    );
    vi.spyOn(Math, 'random').mockReturnValue(0); // always samples the top-left padded corner

    fireEvent.click(nao, { detail: 0 });

    // 12px padding would put it at x=12; the 120px rounded end pushes it in to x=51.
    expect(nao.style.left).toBe('51px');
    expect(nao.style.top).toBe('12px');
  });

  it('resets "Não" to its default spot when the arena resizes (window resize fallback)', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    const { arena, sim, nao, unmount } = renderEpilogue();
    const arenaRectSpy = vi.spyOn(arena, 'getBoundingClientRect').mockReturnValue(domRect(0, 0, 640, 240));
    vi.spyOn(sim, 'getBoundingClientRect').mockReturnValue(domRect(200, 97, 110, 46));
    vi.spyOn(nao, 'getBoundingClientRect').mockReturnValue(domRect(334, 97, 110, 46));

    fireEvent.click(nao, { detail: 0 });
    expect(nao.style.left).toMatch(/px$/);

    // Same size: position is kept.
    fireEvent(window, new Event('resize'));
    expect(nao.style.left).toMatch(/px$/);

    // Rotated / crossed the sm breakpoint: arena shrinks to the narrow mobile shape.
    arenaRectSpy.mockReturnValue(domRect(0, 0, 320, 220));
    fireEvent(window, new Event('resize'));
    expect(nao.style.left).toBe('calc(50% + 14px)');
    expect(nao.style.top).toBe('calc(50% - 23px)');
    expect(arena).toHaveAttribute('data-dodge-count', '1');

    unmount();
    expect(removeSpy).toHaveBeenCalledWith('resize', expect.any(Function));
  });

  it('observes the arena with ResizeObserver when available and disconnects on unmount', () => {
    let notify: (() => void) | null = null;
    const observe = vi.fn();
    const disconnect = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          notify = callback;
        }
        observe = observe;
        unobserve = vi.fn();
        disconnect = disconnect;
      },
    );

    const { arena, sim, nao, unmount } = renderEpilogue();
    expect(observe).toHaveBeenCalledWith(arena);
    const arenaRectSpy = vi.spyOn(arena, 'getBoundingClientRect').mockReturnValue(domRect(0, 0, 640, 240));
    vi.spyOn(sim, 'getBoundingClientRect').mockReturnValue(domRect(200, 97, 110, 46));
    vi.spyOn(nao, 'getBoundingClientRect').mockReturnValue(domRect(334, 97, 110, 46));

    fireEvent.click(nao, { detail: 0 });
    expect(nao.style.left).toMatch(/px$/);

    arenaRectSpy.mockReturnValue(domRect(0, 0, 320, 220));
    act(() => notify?.());
    expect(nao.style.left).toBe('calc(50% + 14px)');

    unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it('dodges on keyboard activation (click with detail 0) and never enters a rejected state', () => {
    const { arena, nao, footnote, section } = renderEpilogue();

    nao.focus();
    fireEvent.keyDown(nao, { key: 'Enter' });
    fireEvent.click(nao, { detail: 0 });
    expect(arena).toHaveAttribute('data-dodge-count', '1');
    expect(footnote).toHaveTextContent(FOOTNOTES[0]);

    fireEvent.click(nao, { detail: 0 });
    expect(arena).toHaveAttribute('data-dodge-count', '2');
    expect(footnote).toHaveTextContent(FOOTNOTES[1]);

    expect(section).toHaveAttribute('data-state', 'invite');
    expect(section.getAttribute('data-state')).not.toMatch(/reject|declin|recus/i);
    expect(screen.queryByTestId('nova-morada-plate')).not.toBeInTheDocument();
  });

  it('cycles the footnote through every PERSONAL_CONFIG.dodgeFootnotes entry and grows "Sim"', () => {
    const { nao, sim, footnote } = renderEpilogue();
    const initialTransform = sim.style.transform;

    for (let i = 0; i < FOOTNOTES.length + 2; i += 1) {
      fireEvent.click(nao, { detail: 0 });
      expect(footnote).toHaveTextContent(FOOTNOTES[i % FOOTNOTES.length]);
    }

    expect(sim.style.transform).toContain('scale(');
    expect(sim.style.transform).not.toBe(initialTransform);
  });
});

describe('SalaEpilogue — Act 3 commemorative plate', () => {
  it('approves on "Sim", mounts the celebration canvas and shows the rounded plate with every field', () => {
    mockMatchMedia(true);
    const onReplay = vi.fn();
    const { section, sim } = renderEpilogue(onReplay);

    fireEvent.click(sim);

    expect(section).toHaveAttribute('data-state', 'approved');
    const canvas = screen.getByTestId('celebration-canvas');
    expect(canvas).toHaveAttribute('data-mode', 'celebration');

    const plate = screen.getByTestId('nova-morada-plate');
    expect(plate.className).toContain('rounded-[36px]');
    expect(plate.className).toContain('bg-[#081020]/85');

    expect(screen.getByText('MUDANÇA APROVADA')).toBeInTheDocument();
    expect(screen.getByText('HOLANDA · NOSSA CASA')).toBeInTheDocument();
    expect(screen.getByText('Final de Fevereiro')).toBeInTheDocument();
    expect(screen.getByText('Bruno & Zamel')).toBeInTheDocument();
    expect(screen.getByText('Países Baixos')).toBeInTheDocument();
    expect(screen.getByText(PERSONAL_CONFIG.destination)).toBeInTheDocument();
    expect(screen.getByText(PERSONAL_CONFIG.startPointLabel)).toBeInTheDocument();
    expect(screen.getByText(PERSONAL_CONFIG.approvalStatus)).toBeInTheDocument();

    const quote = screen.getByText(PERSONAL_CONFIG.closingQuote);
    expect(quote).toHaveClass('font-signature');
    const signature = screen.getByText(`— ${PERSONAL_CONFIG.senderName}`);
    expect(signature).toHaveClass('font-signature');
    expect(plate.querySelectorAll('.font-signature')).toHaveLength(2);

    expect(screen.queryByTestId('invite-arena')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Rever a Exposição' }));
    expect(onReplay).toHaveBeenCalledTimes(1);
  });

  it('forwards paused to the celebration canvas and cancels its animation frame on unmount', () => {
    let nextId = 1;
    const rafSpy = vi.fn<(cb: FrameRequestCallback) => number>(() => nextId++);
    const cancelSpy = vi.fn();
    vi.stubGlobal('requestAnimationFrame', rafSpy);
    vi.stubGlobal('cancelAnimationFrame', cancelSpy);

    const { sim, unmount } = renderEpilogue();
    fireEvent.click(sim);
    expect(screen.getByTestId('celebration-canvas')).toHaveAttribute('data-paused', 'false');
    expect(rafSpy).toHaveBeenCalled();

    unmount();
    expect(cancelSpy).toHaveBeenCalled();

    cleanup();
    render(<SalaEpilogue onReplay={vi.fn()} paused />);
    fireEvent.click(screen.getByRole('button', { name: 'Sim' }));
    expect(screen.getByTestId('celebration-canvas')).toHaveAttribute('data-paused', 'true');
  });
});
