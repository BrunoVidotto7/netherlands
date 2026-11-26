import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NIGHT_PHOTOS } from '../../../content/nightPhotos';
import { getRoom, ROOM_IMAGES } from '../../../content/rooms';
import { PULSE_PERIOD_MS, PULSE_RING_DELAYS_MS, PULSE_STROKE_OPACITY } from '../../../lib/technoPulse';
import { cssBlock } from '../../../test-utils/cssBlock';
import { SalaMadrugada } from '../SalaMadrugada';

const motion = vi.hoisted(() => ({ reduced: false }));
vi.mock('../../../lib/reducedMotion', () => ({ prefersReducedMotion: () => motion.reduced }));

const GRAPHIC = /\b(sexo|sexual|sexy|nud[aeo]s?|nudez|pelad[ao]s?|orgia|fetiche|darkroom|corpos?|transa\w*|kink\w*)\b/i;
const REAL_CLUBS = /\b(berghain|de school|shelter|garage noord|radion|lofi|marktkantine|paradiso|melkweg|thuishaven|het sieraad|warehouse elementenstraat|club nyx|church|bret)\b/i;

const css = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');

beforeEach(() => {
  motion.reduced = false;
  vi.spyOn(console, 'info').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const rings = (): HTMLElement[] => screen.getAllByTestId('techno-pulse-ring');

describe('SalaMadrugada', () => {
  it('pairs the Night Café painting with the Red Light canal photo carrying the pulse', () => {
    const { container } = render(<SalaMadrugada />);
    const room = getRoom('madrugada');
    expect(room.title).toBe('Depois da Meia-Noite');
    expect(container.querySelector('#madrugada')).toHaveClass('bg-transparent');
    expect(screen.getByRole('heading', { name: room.title })).toBeInTheDocument();
    expect(screen.getByText(`SALA ${room.roman} · LE CAFÉ DE NUIT`)).toBeInTheDocument();
    expect(container.querySelector(`img[src="${ROOM_IMAGES.nightCafe}"]`)?.closest('[data-medallion-size]'))
      .toHaveAttribute('data-medallion-size', 'lg');
    const redLight = container.querySelector(`img[src="${ROOM_IMAGES.amsterdamRedLightNight}"]`)?.closest('[data-medallion-size]');
    expect(redLight).toHaveAttribute('data-medallion-size', 'md');
    expect(redLight?.querySelector('[data-testid="techno-pulse-overlay"]')).not.toBeNull();
  });

  it('winks at the free city with the approved house rule', () => {
    render(<SalaMadrugada />);
    const wink = screen.getByTestId('madrugada-wink');
    expect(wink).toHaveTextContent(/liberdade, consentimento e zero julgamento/i);
    expect(wink.textContent?.trim()).toMatch(/são regra da casa\.$/);
    expect(wink).not.toHaveTextContent(/descobre juntos/i);
    expect(document.body).not.toHaveTextContent(/ADE em outubro/i);
  });

  it('never renders graphic terms or real club names', () => {
    const { container } = render(<SalaMadrugada />);
    const room = getRoom('madrugada');
    const alts = [...Array.from(container.querySelectorAll('img'), (img) => img.alt), ...NIGHT_PHOTOS.map((p) => p.alt)];
    const corpus = [container.textContent, ...alts, room.title, room.subtitle, room.prose].join(' ');
    expect(corpus).not.toMatch(GRAPHIC);
    expect(corpus).not.toMatch(REAL_CLUBS);
  });

  it('breathes three rings on the 124 BPM grid without any glow ancestor', () => {
    render(<SalaMadrugada paused={false} />);
    expect(screen.getByTestId('techno-pulse-overlay')).toHaveAttribute('data-animated', 'true');
    expect(rings()).toHaveLength(3);
    rings().forEach((ring, i) => {
      expect(ring).toHaveClass('techno-pulse-ring');
      expect(ring.style.animationDuration).toBe(`${Math.round(PULSE_PERIOD_MS)}ms`);
      expect(ring.style.animationDelay).toBe(`${Math.round(PULSE_RING_DELAYS_MS[i])}ms`);
      expect(ring.closest('.golden-line-glow')).toBeNull();
    });
    expect(screen.getByTestId('techno-glow-layer')).toHaveClass('golden-line-glow');
    expect(screen.getByTestId('techno-glow-layer').querySelector('[data-testid="techno-pulse-ring"]')).toBeNull();
  });

  it.each([
    ['paused', true, false],
    ['reduced motion', false, true],
  ])('holds the rings still when %s', (_label, paused, reduced) => {
    motion.reduced = reduced;
    render(<SalaMadrugada paused={paused} />);
    expect(screen.getByTestId('techno-pulse-overlay')).toHaveAttribute('data-animated', 'false');
    expect(rings()).toHaveLength(3);
    rings().forEach((ring) => expect(ring).not.toHaveClass('techno-pulse-ring'));
  });

  it('animates only opacity and transform, and stops under reduced motion', () => {
    const keyframes = cssBlock(css, '@keyframes techno-pulse');
    expect(keyframes).toContain('opacity');
    expect(keyframes).toContain('transform');
    expect(keyframes).not.toContain('filter');
    expect(keyframes).not.toContain('steps(');
    expect(cssBlock(css, '.techno-pulse-ring {')).not.toContain('filter');
    const reduced = cssBlock(css, '@media (prefers-reduced-motion: reduce)');
    expect(reduced).toMatch(/\.techno-pulse-ring\s*\{\s*animation:\s*none/);
  });

  it('dims both medallions and strengthens the lines when the lights go off, keeping the tempo', () => {
    const { container } = render(<SalaMadrugada />);
    const overlay = screen.getByTestId('techno-pulse-overlay');
    const toggle = screen.getByRole('button', { name: 'Apagar as luzes' });
    const timing = rings().map((ring) => [ring.style.animationDuration, ring.style.animationDelay]);
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(overlay).toHaveAttribute('data-intensified', 'false');
    expect(rings()[0].style.getPropertyValue('--pulse-mix')).toBe(`${Math.round(PULSE_STROKE_OPACITY.calm * 100)}%`);

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(overlay).toHaveAttribute('data-intensified', 'true');
    expect(rings()[0].style.getPropertyValue('--pulse-mix')).toBe(`${Math.round(PULSE_STROKE_OPACITY.intensified * 100)}%`);
    expect(rings().map((ring) => [ring.style.animationDuration, ring.style.animationDelay])).toEqual(timing);
    const images = container.querySelectorAll('[data-medallion-size] img');
    expect(images).toHaveLength(2);
    images.forEach((img) => expect(img).toHaveClass('opacity-60'));
    expect(console.info).toHaveBeenCalledWith({ event: 'madrugada_lights', outcome: 'success', lightsOff: true });
  });

  it('reports a failed medallion asset with its cause and room', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { container } = render(<SalaMadrugada />);
    const img = container.querySelector(`img[src="${ROOM_IMAGES.amsterdamRedLightNight}"]`) as HTMLImageElement;
    fireEvent.error(img);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith({
      event: 'room_image', outcome: 'failure', room: 'madrugada', cause: 'image_load',
      asset: ROOM_IMAGES.amsterdamRedLightNight,
    });
  });

  describe('night photo collection', () => {
    const shown = (): HTMLImageElement => screen.getByTestId('night-photo-frame').querySelector('img') as HTMLImageElement;

    it('starts on the crowded dance floor and shows the position', () => {
      render(<SalaMadrugada />);
      expect(NIGHT_PHOTOS).toHaveLength(5);
      expect(shown()).toHaveAttribute('src', ROOM_IMAGES[NIGHT_PHOTOS[0].image]);
      expect(shown()).toHaveAttribute('alt', NIGHT_PHOTOS[0].alt);
      expect(screen.getByTestId('night-photo-frame')).toHaveAccessibleName(`${NIGHT_PHOTOS[0].alt} · próxima foto`);
      expect(screen.getByTestId('night-photo-counter')).toHaveTextContent('1 / 5');
    });

    it('lays a faint golden ⚤ over the photo, static and without glow', () => {
      render(<SalaMadrugada />);
      const mark = screen.getByTestId('night-photo-mark');
      expect(screen.getByTestId('night-photo-frame')).toContainElement(mark);
      expect(mark).toHaveAttribute('aria-hidden', 'true');
      expect(mark).toHaveClass('night-photo-mark');
      expect(mark.querySelectorAll('circle')).toHaveLength(2);
      expect(mark.closest('.golden-line-glow')).toBeNull();
      const rule = cssBlock(css, '.night-photo-mark {');
      expect(rule).toMatch(/opacity:\s*0\.[0-4]/);
      expect(rule).toContain('pointer-events: none');
      expect(rule).not.toContain('filter');
      expect(rule).not.toContain('animation');
    });

    it('advances on a click on the photo or the arrow and wraps back to the first', () => {
      render(<SalaMadrugada />);
      for (let i = 1; i < NIGHT_PHOTOS.length; i += 1) {
        fireEvent.click(screen.getByTestId('night-photo-frame'));
        expect(shown()).toHaveAttribute('src', ROOM_IMAGES[NIGHT_PHOTOS[i].image]);
        expect(screen.getByTestId('night-photo-frame')).toHaveAccessibleName(`${NIGHT_PHOTOS[i].alt} · próxima foto`);
        expect(screen.getByTestId('night-photo-counter')).toHaveTextContent(`${i + 1} / 5`);
      }
      fireEvent.click(screen.getByRole('button', { name: 'Próxima foto' }));
      expect(shown()).toHaveAttribute('src', ROOM_IMAGES[NIGHT_PHOTOS[0].image]);
      expect(console.info).toHaveBeenLastCalledWith({ event: 'night_photo', outcome: 'success', photo: 1 });
    });

    it('goes back with the previous arrow, wrapping to the last', () => {
      render(<SalaMadrugada />);
      fireEvent.click(screen.getByRole('button', { name: 'Foto anterior' }));
      expect(shown()).toHaveAttribute('src', ROOM_IMAGES[NIGHT_PHOTOS[4].image]);
      expect(screen.getByTestId('night-photo-counter')).toHaveTextContent('5 / 5');
      expect(console.info).toHaveBeenCalledTimes(1);
      expect(console.info).toHaveBeenCalledWith({ event: 'night_photo', outcome: 'success', photo: 5 });
    });

    it('reports a failed collection photo with its room', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      render(<SalaMadrugada />);
      fireEvent.error(shown());
      expect(warn).toHaveBeenCalledWith({
        event: 'room_image', outcome: 'failure', room: 'madrugada', cause: 'image_load',
        asset: ROOM_IMAGES[NIGHT_PHOTOS[0].image],
      });
    });
  });
});
