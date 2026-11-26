import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getRoom, ROOM_IMAGES } from '../../../content/rooms';
import { FOOD_CATALOG } from '../../../content/foods';
import { SalaComidas } from '../SalaComidas';
import { StrictMode } from 'react';

beforeEach(() => vi.spyOn(console, 'info').mockImplementation(() => {}));
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('SalaComidas', () => {
  it('logs only changed selections, including under StrictMode', () => {
    render(<StrictMode><SalaComidas /></StrictMode>);
    expect(console.info).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Stroopwafel' }));
    expect(console.info).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Poffertjes' }));
    expect(console.info).toHaveBeenCalledTimes(1);
  });

  it('pairs a featured food photograph with the apple still life in transparent circles', () => {
    const { container } = render(<SalaComidas />);
    const room = getRoom('comidas');
    expect(room.title).toBe('Comidas de Amsterdam');
    expect(container.querySelector('#comidas')).toHaveClass('bg-transparent');
    expect(screen.getByRole('heading', { name: room.title })).toBeInTheDocument();
    expect(screen.getByText(room.coordinates)).toBeInTheDocument();
    expect(screen.getByText(`SALA ${room.roman} · STROOPWAFEL & COMPANHIA`)).toBeInTheDocument();
    const orbs = container.querySelectorAll<HTMLElement>('.medallion-orb');
    expect(orbs).toHaveLength(2);
    orbs.forEach((orb) => expect(orb.style.borderRadius).toBe('50%'));
    expect(screen.getByTestId('food-study-overlay').closest('[data-medallion-size]')).toHaveAttribute('data-medallion-size', 'lg');
    expect(container.querySelector(`img[src="${ROOM_IMAGES.stillLifeApples}"]`)?.closest('[data-medallion-size]')).toHaveAttribute('data-medallion-size', 'md');
  });

  it('offers fries instead of oliebollen and no crookie', () => {
    render(<SalaComidas />);
    const group = screen.getByRole('group', { name: 'Escolha uma comida de Amsterdam' });
    expect(within(group).getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Stroopwafel', 'Poffertjes', 'Appeltaart', 'Tompouce', 'Batata frita',
    ]);
  });

  it('cycles all five foods, selecting only one pill and updating image, distinct study and live caption', () => {
    render(<SalaComidas />);
    const group = screen.getByRole('group', { name: 'Escolha uma comida de Amsterdam' });
    expect(within(group).getByRole('button', { name: FOOD_CATALOG[0].label })).toHaveAttribute('aria-pressed', 'true');
    const studies = new Set<string>();
    for (const entry of FOOD_CATALOG) {
      fireEvent.click(within(group).getByRole('button', { name: entry.label }));
      expect(group.querySelectorAll('[aria-pressed="true"]')).toHaveLength(1);
      expect(within(group).getByRole('button', { name: entry.label })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('img', { name: entry.alt })).toHaveAttribute('src', ROOM_IMAGES[entry.image]);
      const overlay = screen.getByTestId('food-study-overlay');
      expect(overlay).toHaveAttribute('data-food', entry.type);
      studies.add(Array.from(overlay.querySelectorAll('path'), (path) => path.getAttribute('d')).join('|'));
      expect(screen.getByTestId('food-caption')).toHaveAttribute('aria-live', 'polite');
      expect(screen.getByTestId('food-caption')).toHaveTextContent(entry.caption);
    }
    expect(studies.size).toBe(FOOD_CATALOG.length);
    expect(console.info).toHaveBeenLastCalledWith(expect.objectContaining({ event: 'food_selection', outcome: 'success', food: 'friet' }));
  });

  it('keeps glow static and remounts swapped geometry instead of retaining GSAP dash lengths', () => {
    render(<SalaComidas />);
    const overlay = screen.getByTestId('food-study-overlay');
    expect(screen.getByTestId('food-study-glow')).toHaveClass('golden-line-glow');
    expect(overlay.querySelector('[class*="motion-"], [class*="animate-"], [style*="animation"]')).toBeNull();
    const before = Array.from(overlay.querySelectorAll('path'));
    fireEvent.click(screen.getByRole('button', { name: 'Poffertjes' }));
    expect(before[0].isConnected).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Stroopwafel' }));
    expect(overlay.querySelector('path')).not.toBe(before[0]);
    for (const path of overlay.querySelectorAll('path')) {
      expect(path).toHaveClass('js-draw-path');
    }
  });

  it('clips only the stroopwafel grid, keeping its amber accent visible', () => {
    render(<SalaComidas />);
    const overlay = screen.getByTestId('food-study-overlay');
    const gridPaths = overlay.querySelectorAll('path:not([stroke="var(--color-amber)"])');
    expect(gridPaths.length).toBeGreaterThan(0);
    for (const path of gridPaths) {
      expect(path.closest('[clip-path]')).not.toBeNull();
    }
    const accent = overlay.querySelector('path[stroke="var(--color-amber)"]');
    expect(accent?.closest('[clip-path]')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Poffertjes' }));
    for (const path of overlay.querySelectorAll('path')) {
      expect(path.closest('[clip-path]')).toBeNull();
    }
  });

  it('reports a failed medallion asset once with its cause and room', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<SalaComidas />);
    fireEvent.error(screen.getByRole('img', { name: FOOD_CATALOG[0].alt }));
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(expect.objectContaining({
      event: 'room_image', outcome: 'failure', room: 'comidas', cause: 'image_load',
      asset: ROOM_IMAGES.foodStroopwafel,
    }));
  });
});
