import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { VAN_GOGH_LETTERS } from '../../content/vanGoghLetters';
import { VanGoghMargins } from '../VanGoghMargins';

function mockMatchMedia({
  reducedMotion = false,
  desktop = true,
}: {
  reducedMotion?: boolean;
  desktop?: boolean;
} = {}): void {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn((query: string) => ({
      matches: query.includes('prefers-reduced-motion')
        ? reducedMotion
        : query.includes('1024px')
          ? desktop
          : false,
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

describe('VanGoghMargins', () => {
  beforeEach(() => {
    mockMatchMedia();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders only the 4 authentic Van Gogh letter excerpts left-to-right without scaleX(-1)', () => {
    const { container } = render(<VanGoghMargins />);

    const notes = screen.getAllByRole('note');
    expect(notes).toHaveLength(VAN_GOGH_LETTERS.length);
    expect(notes).toHaveLength(4);

    // No extra margin drawings (no svg or img elements inside margins)
    expect(container.querySelectorAll('svg')).toHaveLength(0);
    expect(container.querySelectorAll('img')).toHaveLength(0);

    // Every note uses .font-letter left-to-right without scaleX(-1)
    const letterBlocks = container.querySelectorAll('.font-letter');
    expect(letterBlocks).toHaveLength(4);
    for (const block of letterBlocks) {
      expect((block as HTMLElement).style.transform).not.toContain('scaleX(-1)');
    }
    expect(container.innerHTML).not.toContain('scaleX(-1)');
  });

  it('renders all 4 letters completely immediately when prefers-reduced-motion is reduce', () => {
    mockMatchMedia({ reducedMotion: true });

    const { container } = render(<VanGoghMargins />);
    const root = container.querySelector('[data-vangogh-margins]');
    expect(root).toHaveAttribute('data-started', 'true');
    expect(root).toHaveAttribute('data-settled', 'true');

    const lines = container.querySelectorAll('[data-line]');
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) {
      const clip = (line as HTMLElement).style.clipPath;
      expect(clip === '' || clip === 'none').toBe(true);
    }
  });

  it('waits while an ancestor has [inert] and starts once [inert] is removed', async () => {
    const wrapper = document.createElement('div');
    wrapper.setAttribute('inert', '');
    document.body.appendChild(wrapper);

    const { container } = render(<VanGoghMargins />, { container: wrapper });
    const root = container.querySelector('[data-vangogh-margins]');
    expect(root).toHaveAttribute('data-started', 'false');

    await act(async () => {
      wrapper.removeAttribute('inert');
    });

    await waitFor(() => {
      expect(root).toHaveAttribute('data-started', 'true');
    });

    wrapper.remove();
  });

  it('crossfades to ptTranslation on hover and click/tap', () => {
    render(<VanGoghMargins />);
    const firstLetter = VAN_GOGH_LETTERS[0];
    const notes = screen.getAllByRole('note');
    const firstNote = notes[0];

    expect(firstNote).toHaveAttribute('data-show-translation', 'false');
    expect(screen.getByText(firstLetter.ptTranslation)).toBeInTheDocument();

    fireEvent.mouseEnter(firstNote);
    expect(firstNote).toHaveAttribute('data-show-translation', 'true');

    fireEvent.mouseLeave(firstNote);
    expect(firstNote).toHaveAttribute('data-show-translation', 'false');

    fireEvent.click(firstNote);
    expect(firstNote).toHaveAttribute('data-show-translation', 'true');

    fireEvent.click(firstNote);
    expect(firstNote).toHaveAttribute('data-show-translation', 'false');
  });

  it('feathers the shared veil to transparency beyond its box instead of clipping it', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');
    const start = css.indexOf('.hero-radial-veil::before {');
    expect(start).toBeGreaterThanOrEqual(0);
    const veil = css.slice(start, css.indexOf('}', start));
    expect(veil).toMatch(/radial-gradient\(\s*closest-side/);
    expect(veil).toMatch(/inset:\s*-/);
    expect(veil).toMatch(/\/ 0\) 100%/);
  });

  it('places the translation on the shared feathered veil instead of a box-clipped inline gradient', () => {
    const { container } = render(<VanGoghMargins />);
    const translations = container.querySelectorAll<HTMLElement>('[data-translation]');

    expect(translations).toHaveLength(4);
    for (const translation of translations) {
      expect(translation).toHaveClass('hero-radial-veil');
      expect(translation.style.background).toBe('');
    }
  });

  it('pauses active handwriting reveal when paused prop is true and completes fill-and-stop within 14s', () => {
    let nextId = 1;
    const callbacks = new Map<number, FrameRequestCallback>();
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      const id = nextId++;
      callbacks.set(id, cb);
      return id;
    });
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
      callbacks.delete(id);
    });

    const flushFrame = (now: number) => {
      const pending = [...callbacks.values()];
      callbacks.clear();
      for (const cb of pending) cb(now);
    };

    const { container, rerender } = render(<VanGoghMargins paused={false} />);
    act(() => {
      flushFrame(0);
      flushFrame(2000);
    });

    rerender(<VanGoghMargins paused={true} />);
    expect(cancelSpy).toHaveBeenCalled();

    rerender(<VanGoghMargins paused={false} />);
    act(() => {
      flushFrame(5000);
      flushFrame(19000);
    });

    const lines = container.querySelectorAll('[data-line]');
    for (const line of lines) {
      expect((line as HTMLElement).style.clipPath).toBe('none');
    }
    // Fill-and-stop: no further animation frames queued after completion
    expect(callbacks.size).toBe(0);
  });

  it('positions top and bottom band notes on mobile viewports and supports keyboard toggle', () => {
    mockMatchMedia({ desktop: false });

    const { container } = render(<VanGoghMargins />);
    const root = container.querySelector('[data-vangogh-margins]');
    expect(root).toHaveAttribute('data-vangogh-margins', 'mobile');

    const notes = screen.getAllByRole('note');
    expect(notes).toHaveLength(4);

    fireEvent.keyDown(notes[0], { key: 'Enter' });
    expect(notes[0]).toHaveAttribute('data-show-translation', 'true');
    fireEvent.keyDown(notes[0], { key: ' ' });
    expect(notes[0]).toHaveAttribute('data-show-translation', 'false');
  });
});
