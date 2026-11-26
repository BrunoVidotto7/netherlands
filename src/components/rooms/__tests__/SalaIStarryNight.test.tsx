import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getRoom } from '../../../content/rooms';
import { SalaIStarryNight } from '../SalaIStarryNight';

function mockMatchMedia(): void {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn((query: string) => ({
      matches: query.includes('1024px'),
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

describe('SalaIStarryNight', () => {
  beforeEach(() => {
    mockMatchMedia();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders #abertura with SOB O CÉU EM ESPIRAL inside .hero-radial-veil and no rectangular card borders', () => {
    const { container } = render(
      <SalaIStarryNight
        showFlowLines={false}
        onToggleFlowLines={vi.fn()}
        onEnterExhibition={vi.fn()}
      />,
    );

    const section = container.querySelector('section#abertura');
    expect(section).toBeInTheDocument();

    const heading = screen.getByRole('heading', {
      level: 1,
      name: /sob o céu em espiral/i,
    });
    expect(heading).toHaveTextContent(getRoom('abertura').title);
    expect(heading.closest('.hero-radial-veil')).toBeInTheDocument();

    const veil = container.querySelector('.hero-radial-veil');
    expect(veil?.className).not.toMatch(/\bborder\b/);
    expect(veil?.className).not.toMatch(/\bbg-\[/);

    expect(screen.getByText(getRoom('abertura').subtitle)).toBeInTheDocument();
    expect(screen.getByText(getRoom('abertura').coordinates)).toBeInTheDocument();
    expect(screen.getByText(getRoom('abertura').prose)).toBeInTheDocument();
    expect(screen.getAllByRole('note')).toHaveLength(4);
  });

  it('calls onEnterExhibition when Entrar na Exposição is clicked', () => {
    const onEnterExhibition = vi.fn();

    render(
      <SalaIStarryNight
        showFlowLines={false}
        onToggleFlowLines={vi.fn()}
        onEnterExhibition={onEnterExhibition}
      />,
    );

    const enterButton = screen.getByRole('button', { name: /entrar na exposição/i });
    fireEvent.click(enterButton);
    expect(onEnterExhibition).toHaveBeenCalledTimes(1);
  });

  it('toggles Ver Linhas de Fluxo aria-pressed and invokes onToggleFlowLines', () => {
    const onToggleFlowLines = vi.fn();

    const { rerender } = render(
      <SalaIStarryNight
        showFlowLines={false}
        onToggleFlowLines={onToggleFlowLines}
        onEnterExhibition={vi.fn()}
      />,
    );

    const flowPill = screen.getByRole('button', { name: /ver linhas de fluxo/i });
    expect(flowPill).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(flowPill);
    expect(onToggleFlowLines).toHaveBeenCalledTimes(1);

    rerender(
      <SalaIStarryNight
        showFlowLines={true}
        onToggleFlowLines={onToggleFlowLines}
        onEnterExhibition={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: /ver linhas de fluxo/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('forwards paused prop to VanGoghMargins to pause margin handwriting animations', () => {
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');

    const { rerender } = render(
      <SalaIStarryNight
        showFlowLines={false}
        onToggleFlowLines={vi.fn()}
        onEnterExhibition={vi.fn()}
        paused={false}
      />,
    );

    rerender(
      <SalaIStarryNight
        showFlowLines={false}
        onToggleFlowLines={vi.fn()}
        onEnterExhibition={vi.fn()}
        paused={true}
      />,
    );

    expect(cancelSpy).toHaveBeenCalled();
  });
});
