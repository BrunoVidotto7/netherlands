import { useState, type JSX } from 'react';
import { getRoom, ROOM_IMAGES } from '../../content/rooms';
import { CelebrationCanvas } from '../CelebrationCanvas';
import { CircularMedallion } from '../CircularMedallion';
import { RoomSection } from './RoomSection';

export interface SalaAlmondBlossomProps {
  paused?: boolean;
  onJumpToEpilogue: () => void;
}

const ROOM = getRoom('fevereiro');

/**
 * Fevereiro (`#fevereiro`): pairs Van Gogh's `Almond Blossom` (February 1890) with
 * an Amsterdam winter canal photograph over gently drifting ambient petals and
 * reveals the cursive bridge note into the Epílogo.
 */
export function SalaAlmondBlossom({
  paused = false,
  onJumpToEpilogue,
}: SalaAlmondBlossomProps): JSX.Element {
  const [letterOpen, setLetterOpen] = useState(false);

  return (
    <RoomSection
      room={ROOM}
      tag="FEVEREIRO · AMSTERDAM"
      backgroundLayer={<CelebrationCanvas mode="ambient-petals" paused={paused} />}
    >
      <div className="flex flex-col items-center justify-center gap-14 xl:flex-row xl:gap-16 2xl:gap-24">
        <CircularMedallion
          src={ROOM_IMAGES.almondBlossom}
          alt="Amendoeira em Flor pintada por Vincent van Gogh em fevereiro de 1890, acervo do Museu Van Gogh em Amsterdam"
          size="lg"
          tone="painting"
          motion="breeze"
          label="Amendoeira em Flor (Fevereiro de 1890) · Museu Van Gogh"
        />

        <CircularMedallion
          src={ROOM_IMAGES.amsterdamWinterCanal}
          alt="Canal e árvores de Amsterdam no fim do inverno anunciando a chegada de fevereiro"
          size="md"
          tone="photo"
          motion="breeze"
          className="xl:mt-28"
          label="Amsterdam em fevereiro · Canais & Museumplein"
        />
      </div>

      <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
        <button
          type="button"
          aria-pressed={letterOpen}
          onClick={() => setLetterOpen((prev) => !prev)}
          className={letterOpen ? 'btn-pill btn-pill-gold' : 'btn-pill btn-pill-ghost'}
        >
          Abrir a Carta de Fevereiro
        </button>

        {letterOpen ? (
          <div
            data-testid="february-bridge-note"
            aria-live="polite"
            className="hero-radial-veil flex flex-col items-center gap-4 px-8 py-6"
          >
            <p
              lang="fr"
              className="font-letter text-[clamp(2rem,4vw,2.75rem)] leading-tight text-[var(--color-gold)]"
            >
              Février 1890 — Pour une vie nouvelle
            </p>
            <p className="font-serif-italic max-w-xl text-[clamp(1.15rem,2.1vw,1.5rem)] leading-[1.48] text-[var(--color-cream)]">
              Ele pintou esse quadro em fevereiro para celebrar uma vida nova chegando. E é exatamente no final de fevereiro que a nossa começa na Holanda.
            </p>
            <button
              type="button"
              onClick={onJumpToEpilogue}
              className="btn-pill btn-pill-gold mt-2"
            >
              <span>Seguir para o Epílogo</span>
              <span aria-hidden="true">↓</span>
            </button>
          </div>
        ) : (
          <p className="font-sans text-sm text-[var(--color-cream-muted)]">
            Entre as pétalas de fevereiro, existe uma nota esperando por você na última sala.
          </p>
        )}
      </div>
    </RoomSection>
  );
}
