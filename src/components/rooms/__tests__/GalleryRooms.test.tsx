import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getRoom, ROOM_IMAGES } from '../../../content/rooms';
import { CelebrationCanvas } from '../../CelebrationCanvas';
import { MEDALLION_SIZE_CLASSES } from '../../CircularMedallion';
import { SalaIICanalFacades } from '../SalaIICanalFacades';
import { SalaIIIBridges } from '../SalaIIIBridges';
import { SalaIVHome } from '../SalaIVHome';
import { SalaCafeNights } from '../SalaCafeNights';
import { SalaAlmondBlossom } from '../SalaAlmondBlossom';

const OriginalGetContext = HTMLCanvasElement.prototype.getContext;
const OriginalRaf = window.requestAnimationFrame;
const OriginalCancelRaf = window.cancelAnimationFrame;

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
    quadraticCurveTo: vi.fn(),
    closePath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    createRadialGradient: vi.fn(() => ({
      addColorStop: vi.fn(),
    })),
    fillStyle: '',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
  };
}

function mockMatchMedia(reducedMotion = false): void {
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

function assertCircularMedallions(container: HTMLElement, expectedCount: number): void {
  const orbs = container.querySelectorAll('.medallion-orb');
  expect(orbs).toHaveLength(expectedCount);
  orbs.forEach((orb) => {
    expect((orb as HTMLElement).style.borderRadius).toBe('50%');
  });
}

/** Line studies glow, and every dashed guide stays dashed (so the scroll draw-in skips it). */
function assertGlowingLineStudy(overlay: Element): void {
  expect(overlay).toHaveClass('golden-line-glow');
  const dashed = overlay.querySelectorAll('.js-draw-path[stroke-dasharray]');
  dashed.forEach((path) => {
    const dashes = (path.getAttribute('stroke-dasharray') ?? '').trim().split(/[\s,]+/).map(Number);
    expect(dashes.length).toBeGreaterThanOrEqual(2);
    dashes.forEach((dash) => expect(dash).toBeGreaterThan(0));
  });
}

/** The painting that carries the line study is the featured lg medallion. */
function assertFeaturedHero(container: HTMLElement, overlay: Element): void {
  const frame = overlay.closest('[data-medallion-size]');
  expect(frame).toHaveAttribute('data-medallion-size', 'lg');
  expect(frame?.className).toContain(MEDALLION_SIZE_CLASSES.lg);
  container.querySelectorAll('[data-medallion-size]').forEach((el) => {
    const size = el.getAttribute('data-medallion-size') as keyof typeof MEDALLION_SIZE_CLASSES;
    expect(el.className).toContain(MEDALLION_SIZE_CLASSES[size]);
  });
}

function strokeWidths(elements: Iterable<Element>): number[] {
  return Array.from(elements, (el) => Number(el.getAttribute('stroke-width')));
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
  window.requestAnimationFrame = OriginalRaf;
  window.cancelAnimationFrame = OriginalCancelRaf;
  vi.restoreAllMocks();
});

describe('Salas II–VI exhibition rooms & organic architecture studies', () => {
  it('Sala II (#fachadas) renders canal photo + Berckheyde medallions and updates gable + op vlucht study', () => {
    const { container } = render(<SalaIICanalFacades />);

    const section = container.querySelector('section#fachadas');
    expect(section).toBeInTheDocument();
    expect(section?.className).toContain('bg-transparent');
    expect(screen.getByRole('heading', { name: getRoom('fachadas').title })).toBeInTheDocument();
    expect(screen.getByText(getRoom('fachadas').coordinates)).toBeInTheDocument();

    assertCircularMedallions(container, 2);
    const images = Array.from(container.querySelectorAll('img')).map((img) => img.getAttribute('src'));
    expect(images).toContain(ROOM_IMAGES.amsterdamCanalsNight);
    expect(images).toContain(ROOM_IMAGES.herengrachtPainting);

    const canalPhoto = container.querySelector(
      `img[src="${ROOM_IMAGES.amsterdamCanalsNight}"]`,
    );
    expect(canalPhoto?.className).toContain('medallion-photo-grade');

    const overlay = screen.getByTestId('canal-gables-overlay');
    expect(overlay).toHaveAttribute('data-gable', 'trap');
    expect(overlay).toHaveAttribute('data-op-vlucht', 'false');
    expect(overlay.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);
    assertFeaturedHero(container, overlay);
    assertGlowingLineStudy(overlay);

    const gableCases = [
      { label: 'Trapgevel · Degrau', gable: 'trap', noteMatch: /degraus em tijolo/i },
      { label: 'Klokgevel · Sino', gable: 'klok', noteMatch: /sino/i },
      { label: 'Halsgevel · Pescoço', gable: 'hals', noteMatch: /klauwstukken/i },
      { label: 'Tuitgevel · Bico', gable: 'tuit', noteMatch: /bico/i },
    ] as const;

    for (const testCase of gableCases) {
      const button = screen.getByRole('button', { name: testCase.label });
      fireEvent.click(button);
      expect(button).toHaveAttribute('aria-pressed', 'true');
      expect(overlay).toHaveAttribute('data-gable', testCase.gable);
      expect(screen.getByTestId('gable-architectural-note')).toHaveTextContent(testCase.noteMatch);
    }

    const opVluchtButton = screen.getByRole('button', { name: /inclinação op vlucht/i });
    expect(opVluchtButton).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(opVluchtButton);
    expect(opVluchtButton).toHaveAttribute('aria-pressed', 'true');
    expect(overlay).toHaveAttribute('data-op-vlucht', 'true');
    expect(screen.getByTestId('gable-architectural-note')).toHaveTextContent(/hijsbalk/i);

    // The plumb and lean reference lines of the op vlucht study remain dashed guides.
    const opVluchtGuide = screen.getByTestId('op-vlucht-guide');
    expect(opVluchtGuide.querySelectorAll('.js-draw-path[stroke-dasharray]').length).toBeGreaterThan(0);
    assertGlowingLineStudy(overlay);
  });

  it('Sala III (#pontes) renders Langlois + Magere Brug medallions and toggles counterweight lever', () => {
    const { container } = render(<SalaIIIBridges />);

    const section = container.querySelector('section#pontes');
    expect(section).toBeInTheDocument();
    expect(section?.className).toContain('bg-transparent');
    expect(screen.getByRole('heading', { name: getRoom('pontes').title })).toBeInTheDocument();

    assertCircularMedallions(container, 2);
    const images = Array.from(container.querySelectorAll('img')).map((img) => img.getAttribute('src'));
    expect(images).toContain(ROOM_IMAGES.langloisBridge);
    expect(images).toContain(ROOM_IMAGES.amsterdamMagereBrug);

    const overlay = screen.getByTestId('drawbridge-overlay');
    expect(overlay).toHaveAttribute('data-lifted', 'false');
    expect(overlay.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);
    assertFeaturedHero(container, overlay);
    assertGlowingLineStudy(overlay);
    expect(screen.queryByTestId('bridge-lever-explanation')).not.toBeInTheDocument();

    const trigger = screen.getByRole('button', { name: /acionar o contrapeso/i });
    expect(trigger).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-pressed', 'true');
    expect(overlay).toHaveAttribute('data-lifted', 'true');
    expect(screen.getByTestId('bridge-lever-explanation')).toHaveTextContent(/balans/i);

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-pressed', 'false');
    expect(overlay).toHaveAttribute('data-lifted', 'false');
  });

  it('Sala IV (#casa) renders Bedroom + Jordaan + Het Schip medallions and toggles perspective lines', () => {
    const { container } = render(<SalaIVHome />);

    const section = container.querySelector('section#casa');
    expect(section).toBeInTheDocument();
    expect(section?.className).toContain('bg-transparent');
    expect(screen.getByRole('heading', { name: getRoom('casa').title })).toBeInTheDocument();

    assertCircularMedallions(container, 3);
    const images = Array.from(container.querySelectorAll('img')).map((img) => img.getAttribute('src'));
    expect(images).toContain(ROOM_IMAGES.bedroomArles);
    expect(images).toContain(ROOM_IMAGES.amsterdamJordaanBrick);
    expect(images).toContain(ROOM_IMAGES.amsterdamHetSchip);

    const overlay = screen.getByTestId('bedroom-perspective-overlay');
    expect(overlay).toHaveAttribute('data-perspective', 'false');
    expect(overlay.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);
    assertGlowingLineStudy(overlay);
    assertFeaturedHero(container, overlay);

    // Reading/focus order: Bedroom hero, then its perspective toggle, then the two sm photographs.
    const frames = Array.from(container.querySelectorAll('[data-medallion-size]'));
    expect(frames.map((el) => el.getAttribute('data-medallion-size'))).toEqual(['lg', 'sm', 'sm']);
    expect(frames[0].querySelector('img')).toHaveAttribute('src', ROOM_IMAGES.bedroomArles);

    const button = screen.getByRole('button', { name: /ver a perspectiva de vincent/i });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    const follows = Node.DOCUMENT_POSITION_FOLLOWING;
    expect(frames[0].compareDocumentPosition(button) & follows).toBeTruthy();
    expect(button.compareDocumentPosition(frames[1]) & follows).toBeTruthy();

    const rays = (): number[] => strokeWidths(overlay.querySelectorAll('line:not([stroke-dasharray])'));
    const restingRays = rays();

    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(overlay).toHaveAttribute('data-perspective', 'true');
    // Revealed vanishing rays read bolder than the resting hint, and the horizon stays dashed.
    rays().forEach((width, index) => expect(width).toBeGreaterThan(restingRays[index]));
    assertGlowingLineStudy(overlay);
    expect(overlay.querySelectorAll('.js-draw-path[stroke-dasharray]').length).toBeGreaterThan(0);
  });

  it('Sala V (#noites) renders Café Terrace + Keizersgracht medallions, toggles lantern aura, and cycles 3 vignettes', () => {
    const { container } = render(<SalaCafeNights />);

    const section = container.querySelector('section#noites');
    expect(section).toBeInTheDocument();
    expect(section?.className).toContain('bg-transparent');
    expect(screen.getByRole('heading', { name: getRoom('noites').title })).toBeInTheDocument();

    assertCircularMedallions(container, 2);
    const images = Array.from(container.querySelectorAll('img')).map((img) => img.getAttribute('src'));
    expect(images).toContain(ROOM_IMAGES.cafeTerrace);
    expect(images).toContain(ROOM_IMAGES.amsterdamKeizersgrachtNight);

    const aura = screen.getByTestId('cafe-lantern-aura');
    expect(aura).toHaveAttribute('data-lit', 'false');

    const lanternBtn = screen.getByRole('button', { name: /acender a luz do café/i });
    expect(lanternBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(lanternBtn);
    expect(lanternBtn).toHaveAttribute('aria-pressed', 'true');
    expect(aura).toHaveAttribute('data-lit', 'true');

    const vignetteText = screen.getByTestId('cafe-vignette-text');
    const firstCopy = vignetteText.textContent;
    expect(firstCopy).toMatch(/17h|café/i);

    const nextBtn = screen.getByRole('button', { name: /próxima vinheta/i });
    fireEvent.click(nextBtn);
    const secondCopy = vignetteText.textContent;
    expect(secondCopy).not.toBe(firstCopy);
    expect(secondCopy).toMatch(/bicicleta/i);

    fireEvent.click(nextBtn);
    const thirdCopy = vignetteText.textContent;
    expect(thirdCopy).not.toBe(secondCopy);
    expect(thirdCopy).toMatch(/passagem de volta|voo/i);

    fireEvent.click(nextBtn);
    expect(vignetteText.textContent).toBe(firstCopy);
  });

  it('Sala VIII (#fevereiro) renders Almond Blossom + winter canal medallions, ambient petals, and February letter jump', () => {
    const onJumpToEpilogue = vi.fn();
    const { container } = render(
      <SalaAlmondBlossom paused={false} onJumpToEpilogue={onJumpToEpilogue} />,
    );

    const section = container.querySelector('section#fevereiro');
    expect(section).toBeInTheDocument();
    expect(section?.className).toContain('bg-transparent');
    expect(screen.getByRole('heading', { name: getRoom('fevereiro').title })).toBeInTheDocument();

    assertCircularMedallions(container, 2);
    const images = Array.from(container.querySelectorAll('img')).map((img) => img.getAttribute('src'));
    expect(images).toContain(ROOM_IMAGES.almondBlossom);
    expect(images).toContain(ROOM_IMAGES.amsterdamWinterCanal);

    const canvas = screen.getByTestId('celebration-canvas');
    expect(canvas).toHaveAttribute('data-mode', 'ambient-petals');

    expect(screen.queryByTestId('february-bridge-note')).not.toBeInTheDocument();

    const openLetterBtn = screen.getByRole('button', { name: /abrir a carta de fevereiro/i });
    fireEvent.click(openLetterBtn);
    expect(openLetterBtn).toHaveAttribute('aria-pressed', 'true');

    const bridgeNote = screen.getByTestId('february-bridge-note');
    expect(bridgeNote).toBeInTheDocument();
    expect(bridgeNote).toHaveTextContent('E é exatamente no final de fevereiro que a nossa começa na Holanda.');
    expect(bridgeNote.querySelector('.font-letter')).toBeInTheDocument();

    const jumpBtn = screen.getByRole('button', { name: /epílogo|sala vii/i });
    fireEvent.click(jumpBtn);
    expect(onJumpToEpilogue).toHaveBeenCalledTimes(1);
  });

  it('CelebrationCanvas supports ambient-petals and celebration modes, cancels rAF on pause/unmount, and respects reduced motion', () => {
    let nextId = 1;
    const requestRafSpy = vi.fn((_cb: FrameRequestCallback) => {
      const id = nextId;
      nextId += 1;
      return id;
    });
    const cancelRafSpy = vi.fn((_id: number) => undefined);
    window.requestAnimationFrame = requestRafSpy;
    window.cancelAnimationFrame = cancelRafSpy;

    const { rerender, unmount } = render(<CelebrationCanvas mode="celebration" paused={false} />);
    const canvas = screen.getByTestId('celebration-canvas');
    expect(canvas).toHaveAttribute('data-mode', 'celebration');
    expect(canvas).toHaveAttribute('data-paused', 'false');
    expect(requestRafSpy).toHaveBeenCalledTimes(1);

    const firstTick = requestRafSpy.mock.calls[0]?.[0];
    expect(firstTick).toBeTypeOf('function');
    firstTick?.(16);
    expect(requestRafSpy).toHaveBeenCalledTimes(2);

    rerender(<CelebrationCanvas mode="celebration" paused={true} />);
    expect(canvas).toHaveAttribute('data-paused', 'true');
    expect(cancelRafSpy).toHaveBeenCalled();

    const callsBeforeResume = requestRafSpy.mock.calls.length;
    rerender(<CelebrationCanvas mode="ambient-petals" paused={false} />);
    expect(canvas).toHaveAttribute('data-mode', 'ambient-petals');
    expect(requestRafSpy.mock.calls.length).toBeGreaterThan(callsBeforeResume);

    const cancelsBeforeUnmount = cancelRafSpy.mock.calls.length;
    unmount();
    expect(cancelRafSpy.mock.calls.length).toBeGreaterThan(cancelsBeforeUnmount);

    // Reduced motion keeps rAF stopped
    mockMatchMedia(true);
    const reducedCallsBefore = requestRafSpy.mock.calls.length;
    const reducedRender = render(<CelebrationCanvas mode="celebration" paused={false} />);
    expect(screen.getByTestId('celebration-canvas')).toHaveAttribute('data-paused', 'true');
    expect(requestRafSpy.mock.calls.length).toBe(reducedCallsBefore);
    reducedRender.unmount();

    // Null 2d context degrades safely
    HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    expect(() => render(<CelebrationCanvas mode="ambient-petals" />)).not.toThrow();
  });

  it('Sala VIII forwards paused prop to CelebrationCanvas', () => {
    const { rerender } = render(
      <SalaAlmondBlossom paused={false} onJumpToEpilogue={vi.fn()} />,
    );
    expect(screen.getByTestId('celebration-canvas')).toHaveAttribute('data-paused', 'false');

    rerender(<SalaAlmondBlossom paused={true} onJumpToEpilogue={vi.fn()} />);
    expect(screen.getByTestId('celebration-canvas')).toHaveAttribute('data-paused', 'true');
  });
});
