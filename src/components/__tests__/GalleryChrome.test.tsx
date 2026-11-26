import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GalleryChrome, type GalleryChromeProps } from '../GalleryChrome';
import { EPILOGUE_ROOM, getRoom } from '../../content/rooms';
import { riderWheelDegrees } from '../../lib/progressRider';
import { cssBlock } from '../../test-utils/cssBlock';

const css = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderChrome(overrides: Partial<GalleryChromeProps> = {}) {
  return render(
    <GalleryChrome
      activeRoom={getRoom('abertura').id}
      scrollProgress={0.42}
      epilogueUnlocked={false}
      paused={false}
      onTogglePause={vi.fn()}
      onNavigate={vi.fn()}
      {...overrides}
    />,
  );
}

function stubReducedMotion(matches: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  );
}

describe('GalleryChrome', () => {
  it('renders brand mark, active room indicator, progressbar value, and motion toggle', () => {
    const onTogglePause = vi.fn();
    const onNavigate = vi.fn();

    render(
      <GalleryChrome
        activeRoom={getRoom('abertura').id}
        scrollProgress={0.42}
        epilogueUnlocked={false}
        paused={false}
        onTogglePause={onTogglePause}
        onNavigate={onNavigate}
      />,
    );

    expect(screen.getByText('AMSTERDAM · VAN GOGH')).toBeInTheDocument();
    expect(screen.getByText(`SALA I / ${EPILOGUE_ROOM.roman}`)).toBeInTheDocument();

    const progressbar = screen.getByRole('progressbar');
    expect(progressbar).toHaveAttribute('aria-valuemin', '0');
    expect(progressbar).toHaveAttribute('aria-valuemax', '100');
    expect(progressbar).toHaveAttribute('aria-valuenow', '42');

    const toggle = screen.getByRole('button', { name: 'Pausar céu' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(toggle);
    expect(onTogglePause).toHaveBeenCalledTimes(1);

    expect(screen.queryByRole('button', { name: /pular|skip/i })).not.toBeInTheDocument();
  });

  it('displays Animar céu with aria-pressed="true" when paused', () => {
    render(
      <GalleryChrome
        activeRoom={getRoom('casa').id}
        scrollProgress={0.65}
        epilogueUnlocked={false}
        paused={true}
        onTogglePause={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );

    expect(screen.getByText(`SALA ${getRoom('casa').roman} / ${EPILOGUE_ROOM.roman}`)).toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: 'Animar céu' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
  });

  it('keeps the Epílogo dot disabled and blocks navigation when epilogue is locked', () => {
    const onNavigate = vi.fn();

    render(
      <GalleryChrome
        activeRoom={getRoom('fachadas').id}
        scrollProgress={0.25}
        epilogueUnlocked={false}
        paused={false}
        onTogglePause={vi.fn()}
        onNavigate={onNavigate}
      />,
    );

    const epilogueDot = screen.getByRole('button', { name: EPILOGUE_ROOM.navLabel });
    expect(epilogueDot).toBeDisabled();
    fireEvent.click(epilogueDot);
    expect(onNavigate).not.toHaveBeenCalled();

    const pontesDot = screen.getByRole('button', { name: 'III · Pontes' });
    expect(pontesDot).toBeEnabled();
    fireEvent.click(pontesDot);
    expect(onNavigate).toHaveBeenCalledWith(getRoom('pontes').id);

    const activeDot = screen.getByRole('button', { name: 'II · Fachadas' });
    expect(activeDot).toHaveAttribute('aria-current', 'step');
  });

  it('enables the Epílogo dot and navigates to it once epilogue is unlocked', () => {
    const onNavigate = vi.fn();

    render(
      <GalleryChrome
        activeRoom={getRoom('fevereiro').id}
        scrollProgress={0.88}
        epilogueUnlocked={true}
        paused={false}
        onTogglePause={vi.fn()}
        onNavigate={onNavigate}
      />,
    );

    const epilogueDot = screen.getByRole('button', { name: EPILOGUE_ROOM.navLabel });
    expect(epilogueDot).toBeEnabled();
    fireEvent.click(epilogueDot);
    expect(onNavigate).toHaveBeenCalledWith(EPILOGUE_ROOM.id);
  });

  it('clamps out-of-range scrollProgress values to [0, 100]', () => {
    const { rerender } = render(
      <GalleryChrome
        activeRoom={getRoom('abertura').id}
        scrollProgress={-0.3}
        epilogueUnlocked={false}
        paused={false}
        onTogglePause={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');

    rerender(
      <GalleryChrome
        activeRoom={EPILOGUE_ROOM.id}
        scrollProgress={1.15}
        epilogueUnlocked={true}
        paused={false}
        onTogglePause={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  });

  it('rides a decorative golden omafiets along the progress line, moved only by transform', () => {
    const { rerender } = renderChrome();
    const lane = screen.getByTestId('progress-rider-lane');
    expect(lane).toHaveAttribute('aria-hidden', 'true');
    expect(lane).toHaveClass('progress-rider-lane');
    expect(lane.querySelectorAll('a, button, input, [tabindex]')).toHaveLength(0);

    const rider = screen.getByTestId('progress-rider');
    expect(rider.style.getPropertyValue('--rider-progress')).toBe('0.42');
    expect(rider.style.left).toBe('');
    expect(rider.style.width).toBe('');
    expect(rider.style.filter).toBe('');
    expect(rider.closest('.golden-line-glow')).toBeNull();

    rerender(
      <GalleryChrome
        activeRoom={getRoom('abertura').id}
        scrollProgress={-0.3}
        epilogueUnlocked={false}
        paused={false}
        onTogglePause={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );
    expect(rider.style.getPropertyValue('--rider-progress')).toBe('0');

    rerender(
      <GalleryChrome
        activeRoom={EPILOGUE_ROOM.id}
        scrollProgress={1.15}
        epilogueUnlocked={true}
        paused={false}
        onTogglePause={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );
    expect(rider.style.getPropertyValue('--rider-progress')).toBe('1');
  });

  it('keeps the rider CSS on the compositor, without filters, and still under reduced motion', () => {
    expect(cssBlock(css, '.progress-rider-lane {')).toContain('pointer-events: none');
    const mover = cssBlock(css, '.progress-rider {');
    expect(mover).toContain(
      'transform: translate3d(calc(var(--rider-progress, 0) * (100% - var(--rider-w))), 0, 0)',
    );
    expect(mover).not.toContain('filter');
    expect(mover).not.toMatch(/transition:[^;]*(left|width)/);
    expect(cssBlock(css, '.progress-rider-wheel {')).not.toContain('filter');
    const reduced = cssBlock(css, '@media (prefers-reduced-motion: reduce)');
    expect(reduced).toMatch(/\.progress-rider-wheel\s*\{\s*transform:\s*none/);
    expect(reduced).toMatch(/\.progress-rider\s*\{\s*transition:\s*none/);
  });

  it('turns the wheels with the distance ridden, and keeps them still under reduced motion', () => {
    stubReducedMotion(false);
    const { unmount } = renderChrome();
    const svg = () => screen.getByTestId('progress-rider').querySelector('svg') as SVGSVGElement;
    expect(svg().style.getPropertyValue('--rider-wheel-turn')).toBe(
      `${riderWheelDegrees(0.42, false)}deg`,
    );
    expect(svg().querySelectorAll('.progress-rider-wheel')).toHaveLength(2);
    expect(svg().querySelector('[filter]')).toBeNull();
    unmount();

    stubReducedMotion(true);
    renderChrome();
    expect(svg().style.getPropertyValue('--rider-wheel-turn')).toBe('0deg');
  });

  it('fits the top bar on one line on phones, keeping the pause button name', () => {
    const { rerender } = renderChrome({ activeRoom: getRoom('fevereiro').id });

    const brand = screen.getByText('AMSTERDAM · VAN GOGH');
    expect(brand).toHaveClass('whitespace-nowrap', 'min-w-0', 'truncate');
    const counter = screen.getByText(`SALA VIII / ${EPILOGUE_ROOM.roman}`);
    expect(counter).toHaveClass('whitespace-nowrap');

    const toggle = screen.getByRole('button', { name: 'Pausar céu' });
    expect(toggle).toHaveClass('whitespace-nowrap');
    expect(toggle).toHaveAttribute('aria-label', 'Pausar céu');
    const text = toggle.querySelector('span.hidden');
    expect(text).toHaveClass('sm:inline');
    expect(text).toHaveTextContent('Pausar céu');
    const icon = toggle.querySelector('svg');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveClass('sm:hidden');

    rerender(
      <GalleryChrome
        activeRoom={getRoom('fevereiro').id}
        scrollProgress={0.42}
        epilogueUnlocked={false}
        paused={true}
        onTogglePause={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: 'Animar céu' })).toHaveAttribute('aria-pressed', 'true');
  });
});
