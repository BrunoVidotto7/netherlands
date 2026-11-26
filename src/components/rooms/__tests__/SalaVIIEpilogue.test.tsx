import { cleanup, createEvent, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PERSONAL_CONFIG } from '../../../content/personal';
import { ROOMS } from '../../../content/rooms';
import { SalaVIIEpilogue } from '../SalaVIIEpilogue';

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
  const utils = render(<SalaVIIEpilogue onReplay={onReplay} />);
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

function touchPointerDown(target: HTMLElement): void {
  const event = createEvent.pointerDown(target, { pointerType: 'touch' });
  Object.defineProperty(event, 'pointerType', { value: 'touch' });
  fireEvent(target, event);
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

describe('SalaVIIEpilogue — Act 1 & Act 2', () => {
  it('renders the transparent #epilogo room with the reveal, journey orbit, rounded arena and both pills', () => {
    const { section, arena, sim, nao, footnote } = renderEpilogue();

    expect(section).toBeInTheDocument();
    expect(section.id).toBe(ROOMS[6].slug);
    expect(section).toHaveAttribute('data-state', 'invite');
    expect(section.className).toContain('bg-transparent');

    expect(screen.getByText(PERSONAL_CONFIG.revealEyebrow)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Zamel,' })).toBeInTheDocument();
    for (const paragraph of PERSONAL_CONFIG.revealParagraphs) {
      expect(screen.getByText(paragraph)).toBeInTheDocument();
    }

    const orbit = screen.getByTestId('journey-orbital-svg');
    expect(orbit).toHaveTextContent('BRASIL');
    expect(orbit).toHaveTextContent('INÍCIO DE FEVEREIRO');
    expect(orbit).toHaveTextContent('AMSTERDAM · NOSSA CASA');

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

    fireEvent.pointerDown(nao);
    fireEvent.click(nao, { detail: 1 });
    expect(arena).toHaveAttribute('data-dodge-count', '1');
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

describe('SalaVIIEpilogue — Act 3 commemorative plate', () => {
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
    expect(screen.getByText('AMSTERDAM · NOSSA CASA')).toBeInTheDocument();
    expect(screen.getByText('Início de Fevereiro')).toBeInTheDocument();
    expect(screen.getByText('Bruno Vidotto & Isabela (Zamel)')).toBeInTheDocument();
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
    render(<SalaVIIEpilogue onReplay={vi.fn()} paused />);
    fireEvent.click(screen.getByRole('button', { name: 'Sim' }));
    expect(screen.getByTestId('celebration-canvas')).toHaveAttribute('data-paused', 'true');
  });
});
