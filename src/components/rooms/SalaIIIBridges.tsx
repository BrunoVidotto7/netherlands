import { useState, type JSX } from 'react';
import { getRoom, ROOM_IMAGES } from '../../content/rooms';
import { CircularMedallion } from '../CircularMedallion';
import { DrawbridgeOverlay } from '../svg/DrawbridgeOverlay';
import { RoomSection } from './RoomSection';

const ROOM_III = getRoom('pontes');

/**
 * Sala III (`#pontes`): pairs Van Gogh's `Langlois Bridge` with Amsterdam's
 * illuminated `Magere Brug` and an interactive Dutch `ophaalbrug` counterweight diagram.
 */
export function SalaIIIBridges(): JSX.Element {
  const [lifted, setLifted] = useState(false);

  return (
    <RoomSection room={ROOM_III} tag="OPHAALBRUG">
      <div className="flex flex-col items-center justify-center gap-14 xl:flex-row xl:gap-16 2xl:gap-24">
        <CircularMedallion
          src={ROOM_IMAGES.langloisBridge}
          alt="A Ponte Langlois em Arles pintada por Vincent van Gogh em 1888"
          size="lg"
          tone="painting"
          motion="drift"
          dimImage={lifted}
          label="Vincent van Gogh · A Ponte Langlois em Arles (1888)"
          overlay={<DrawbridgeOverlay lifted={lifted} />}
        />

        <CircularMedallion
          src={ROOM_IMAGES.amsterdamMagereBrug}
          alt="Fotografia noturna da ponte levadiça Magere Brug iluminada sobre o rio Amstel em Amsterdam"
          size="md"
          tone="photo"
          motion="lantern"
          className="xl:mt-28"
          label="Magere Brug · Rio Amstel, Amsterdam"
        />
      </div>

      <div className="mx-auto flex max-w-2xl flex-col items-center gap-5 text-center">
        <button
          type="button"
          aria-pressed={lifted}
          onClick={() => setLifted((prev) => !prev)}
          className="btn-pill btn-pill-ghost"
        >
          Acionar o Contrapeso
        </button>

        {lifted ? (
          <div
            data-testid="bridge-lever-explanation"
            aria-live="polite"
            className="hero-radial-veil px-6 py-4"
          >
            <p className="eyebrow-label text-[var(--color-gold)]">
              MECÂNICA DA OPHAALBRUG · PARALELOGRAMO EM EQUILÍBRIO
            </p>
            <p className="font-serif-italic mt-2 text-lg leading-relaxed text-[var(--color-cream)]">
              Quando a viga superior de contrapeso (balans) desce sobre o pórtico (hameipoort), as correntes de tração erguem o tabuleiro (val) sem esforço brusco — abrindo passagem livre sobre o canal.
            </p>
          </div>
        ) : (
          <p className="font-sans text-sm text-[var(--color-cream-muted)]">
            Acione a alavanca em balanço para erguer o tabuleiro sobre as águas do Amstel.
          </p>
        )}
      </div>
    </RoomSection>
  );
}
