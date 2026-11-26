import type { JSX } from 'react';
import { getRoom } from '../../content/rooms';
import { VanGoghMargins } from '../VanGoghMargins';
import { roomHeadingId } from './RoomSection';

export interface SalaIStarryNightProps {
  showFlowLines: boolean;
  onToggleFlowLines: () => void;
  onEnterExhibition: () => void;
  paused?: boolean;
}

const ROOM_I = getRoom('abertura');

/**
 * Sala I opening hero (`#abertura`), floating cleanly over the living Starry Night
 * backdrop with a borderless radial veil behind the title and 4 handwritten margin letters.
 */
export function SalaIStarryNight({
  showFlowLines,
  onToggleFlowLines,
  onEnterExhibition,
  paused = false,
}: SalaIStarryNightProps): JSX.Element {
  return (
    <section
      id={ROOM_I.slug}
      aria-labelledby={roomHeadingId(ROOM_I)}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden px-5 pt-20 pb-8 text-[var(--color-cream)] sm:px-8 sm:pt-24 sm:pb-10 lg:px-12"
    >
      <VanGoghMargins paused={paused} />

      <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-between gap-8">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-hairline)] pb-4">
          <span className="eyebrow-label text-[var(--color-cream-muted)]">
            {`SALA ${ROOM_I.roman} · ABERTURA`}
          </span>
          <span className="eyebrow-label text-[var(--color-cream-muted)]">
            {ROOM_I.coordinates}
          </span>
        </header>

        <div className="my-auto flex flex-col items-center py-6 text-center">
          <div className="hero-radial-veil pointer-events-auto flex max-w-4xl flex-col items-center px-6 py-8 sm:px-10 sm:py-10">
            <span className="eyebrow-label mb-4 text-[var(--color-gold)]">
              SAINT-RÉMY, 1889 · AMSTERDAM
            </span>

            <h1
              id={roomHeadingId(ROOM_I)}
              className="font-display text-[clamp(2.5rem,7.2vw,6rem)] leading-[0.98] tracking-[-0.01em] uppercase text-[var(--color-cream)]"
            >
              {ROOM_I.title}
            </h1>

            <p className="font-serif-italic mt-4 max-w-xl text-[clamp(1.15rem,2.3vw,1.75rem)] leading-[1.3] text-[var(--color-cream-muted)]">
              {ROOM_I.subtitle}
            </p>

            <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={onEnterExhibition}
                className="btn-pill btn-pill-gold"
              >
                <span>Entrar na Exposição</span>
                <span aria-hidden="true">↓</span>
              </button>

              <button
                type="button"
                aria-pressed={showFlowLines}
                onClick={onToggleFlowLines}
                className="btn-pill btn-pill-ghost"
              >
                Ver Linhas de Fluxo
              </button>
            </div>
          </div>
        </div>

        <footer className="flex flex-col gap-3 border-t border-[var(--color-hairline)] pt-4 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-lg font-sans text-sm leading-[1.6] text-[var(--color-cream-muted)]">
            {ROOM_I.prose}
          </p>
          <span className="eyebrow-label shrink-0 text-[var(--color-gold)]">
            {`SALA ${ROOM_I.roman} · GALERIA FLUIDA`}
          </span>
        </footer>
      </div>
    </section>
  );
}
