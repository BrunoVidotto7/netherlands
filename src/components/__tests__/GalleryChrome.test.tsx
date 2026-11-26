import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GalleryChrome } from '../GalleryChrome';
import { EPILOGUE_ROOM, getRoom } from '../../content/rooms';

afterEach(() => {
  cleanup();
});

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

  it('keeps VII · Epílogo dot disabled and blocks navigation when epilogue is locked', () => {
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

  it('enables VII · Epílogo dot and navigates to room 7 once epilogue is unlocked', () => {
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
});
