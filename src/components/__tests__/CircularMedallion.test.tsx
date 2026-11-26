import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CircularMedallion, MEDALLION_SIZE_CLASSES } from '../CircularMedallion';

afterEach(() => {
  cleanup();
});

function renderFrame(size: 'sm' | 'md' | 'lg'): HTMLElement {
  const { container } = render(
    <CircularMedallion src="/images/test.webp" alt="Medalhão de teste" size={size} />,
  );
  const frame = container.querySelector<HTMLElement>(`[data-medallion-size="${size}"]`);
  expect(frame).not.toBeNull();
  return frame as HTMLElement;
}

describe('CircularMedallion featured sizing', () => {
  it('renders the lg medallion at the featured size: ~86vw on phones, up to 38rem on large desktops', () => {
    const frame = renderFrame('lg');
    expect(frame.className).toContain('w-[min(86vw,34rem)]');
    expect(frame.className).toContain('xl:w-[clamp(30rem,43vw,38rem)]');
    expect(frame.className).not.toContain('26.5rem');
  });

  it('scales md and sm to their featured caps (30rem / 21rem) from xl upward', () => {
    expect(renderFrame('md').className).toContain('xl:w-[clamp(24rem,34vw,30rem)]');
    expect(renderFrame('sm').className).toContain('xl:w-[clamp(14rem,19vw,21rem)]');
    expect(MEDALLION_SIZE_CLASSES.md).toContain('w-[min(78vw,28rem)]');
    expect(MEDALLION_SIZE_CLASSES.sm).toContain('w-[min(66vw,20rem)]');
  });

  it('circles every medallion with a stronger inner golden ring and a dashed outer orbit', () => {
    renderFrame('lg');
    const inner = screen.getByTestId('medallion-orbit-inner');
    const outer = screen.getByTestId('medallion-orbit-outer');
    expect(inner.className).toContain('medallion-orbit-ring');
    expect(inner.className).toContain('-inset-3');
    expect(inner.style.borderRadius).toBe('50%');
    expect(outer.className).toContain('medallion-orbit-ring-outer');
    expect(outer.style.borderRadius).toBe('50%');
  });

  it('forwards layout-only classes to the figure without touching the circular frame', () => {
    const { container } = render(
      <CircularMedallion src="/images/test.webp" alt="Medalhão" size="md" className="xl:mt-28" />,
    );
    const figure = container.querySelector('figure');
    expect(figure?.className).toContain('xl:mt-28');
    expect(container.querySelector<HTMLElement>('.medallion-orb')?.style.borderRadius).toBe('50%');
  });
});
