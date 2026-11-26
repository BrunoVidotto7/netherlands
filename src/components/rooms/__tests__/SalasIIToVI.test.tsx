import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ROOMS, ROOM_IMAGES } from '../../../content/rooms';
import { CelebrationCanvas } from '../../CelebrationCanvas';
import { SalaIICanalFacades } from '../SalaIICanalFacades';
import { SalaIIIBridges } from '../SalaIIIBridges';
import { SalaIVHome } from '../SalaIVHome';
import { SalaVCafeNights } from '../SalaVCafeNights';
import { SalaVIAlmondBlossom } from '../SalaVIAlmondBlossom';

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

/** Featured line studies: soft golden glow and strokes bold enough to read at the larger medallion size. */
function assertFeaturedLineStudy(overlay: HTMLElement, minBoldStroke: number): void {
  expect(overlay.getAttribute('class')).toContain('golden-line-glow');
  const widths = Array.from(overlay.querySelectorAll('[stroke-width]')).map((el) =>
    Number(el.getAttribute('stroke-width')),
  );
  expect(Math.max(...widths)).toBeGreaterThanOrEqual(minBoldStroke);
  expect(Math.min(...widths)).toBeGreaterThanOrEqual(1.4);
}

function assertFeaturedLgMedallion(container: HTMLElement): void {
  const lg = container.querySelector('[data-medallion-size="lg"]');
  expect(lg?.className).toContain('xl:w-[clamp(30rem,43vw,38rem)]');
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
    expect(screen.getByRole('heading', { name: ROOMS[1].title })).toBeInTheDocument();
    expect(screen.getByText(ROOMS[1].coordinates)).toBeInTheDocument();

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
    assertFeaturedLgMedallion(container);
    assertFeaturedLineStudy(overlay, 3.4);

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

    const opVluchtGuide = screen.getByTestId('op-vlucht-guide');
    const dashedGuides = opVluchtGuide.querySelectorAll('.js-draw-path[stroke-dasharray]');
    expect(dashedGuides).toHaveLength(2);
    expect(dashedGuides[0]).toHaveAttribute('stroke-dasharray', '6 6');
  });

  it('Sala III (#pontes) renders Langlois + Magere Brug medallions and toggles counterweight lever', () => {
    const { container } = render(<SalaIIIBridges />);

    const section = container.querySelector('section#pontes');
    expect(section).toBeInTheDocument();
    expect(section?.className).toContain('bg-transparent');
    expect(screen.getByRole('heading', { name: ROOMS[2].title })).toBeInTheDocument();

    assertCircularMedallions(container, 2);
    const images = Array.from(container.querySelectorAll('img')).map((img) => img.getAttribute('src'));
    expect(images).toContain(ROOM_IMAGES.langloisBridge);
    expect(images).toContain(ROOM_IMAGES.amsterdamMagereBrug);

    const overlay = screen.getByTestId('drawbridge-overlay');
    expect(overlay).toHaveAttribute('data-lifted', 'false');
    expect(overlay.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);
    assertFeaturedLgMedallion(container);
    assertFeaturedLineStudy(overlay, 3.6);
    expect(overlay.querySelector('[stroke-dasharray="6 4.5"]')).toHaveClass('js-draw-path');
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
    expect(screen.getByRole('heading', { name: ROOMS[3].title })).toBeInTheDocument();

    assertCircularMedallions(container, 3);
    const images = Array.from(container.querySelectorAll('img')).map((img) => img.getAttribute('src'));
    expect(images).toContain(ROOM_IMAGES.bedroomArles);
    expect(images).toContain(ROOM_IMAGES.amsterdamJordaanBrick);
    expect(images).toContain(ROOM_IMAGES.amsterdamHetSchip);

    const overlay = screen.getByTestId('bedroom-perspective-overlay');
    expect(overlay).toHaveAttribute('data-perspective', 'false');
    expect(overlay.querySelectorAll('.js-draw-path').length).toBeGreaterThan(0);
    assertFeaturedLineStudy(overlay, 2.7);

    // The centre Bedroom painting is the lg hero: first when stacked, centred in the xl row.
    assertFeaturedLgMedallion(container);
    const hero = container.querySelector('[data-medallion-size="lg"]')?.closest('figure');
    expect(hero?.className).toContain('order-first');
    expect(hero?.className).toContain('xl:order-none');
    expect(container.querySelectorAll('[data-medallion-size="sm"]')).toHaveLength(2);

    const rayWidths = (): string[] =>
      Array.from(overlay.querySelectorAll('line:not([stroke-dasharray])')).map(
        (line) => line.getAttribute('stroke-width') ?? '',
      );
    expect(new Set(rayWidths())).toEqual(new Set(['1.4']));

    const button = screen.getByRole('button', { name: /ver a perspectiva de vincent/i });
    expect(button).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(overlay).toHaveAttribute('data-perspective', 'true');
    expect(new Set(rayWidths())).toEqual(new Set(['2.3']));
    expect(overlay.querySelector('line[stroke-dasharray]')).toHaveAttribute('stroke-dasharray', '7 7');
  });

  it('Sala V (#noites) renders Café Terrace + Keizersgracht medallions, toggles lantern aura, and cycles 3 vignettes', () => {
    const { container } = render(<SalaVCafeNights />);

    const section = container.querySelector('section#noites');
    expect(section).toBeInTheDocument();
    expect(section?.className).toContain('bg-transparent');
    expect(screen.getByRole('heading', { name: ROOMS[4].title })).toBeInTheDocument();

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

  it('Sala VI (#fevereiro) renders Almond Blossom + winter canal medallions, ambient petals, and February letter jump', () => {
    const onJumpToEpilogue = vi.fn();
    const { container } = render(
      <SalaVIAlmondBlossom paused={false} onJumpToEpilogue={onJumpToEpilogue} />,
    );

    const section = container.querySelector('section#fevereiro');
    expect(section).toBeInTheDocument();
    expect(section?.className).toContain('bg-transparent');
    expect(screen.getByRole('heading', { name: ROOMS[5].title })).toBeInTheDocument();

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
    expect(bridgeNote).toHaveTextContent(/fevereiro/i);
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

  it('Sala VI forwards paused prop to CelebrationCanvas', () => {
    const { rerender } = render(
      <SalaVIAlmondBlossom paused={false} onJumpToEpilogue={vi.fn()} />,
    );
    expect(screen.getByTestId('celebration-canvas')).toHaveAttribute('data-paused', 'false');

    rerender(<SalaVIAlmondBlossom paused={true} onJumpToEpilogue={vi.fn()} />);
    expect(screen.getByTestId('celebration-canvas')).toHaveAttribute('data-paused', 'true');
  });
});
