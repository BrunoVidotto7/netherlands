import { useState, type JSX } from 'react';
import { ROOMS, ROOM_IMAGES } from '../../content/rooms';
import { CircularMedallion } from '../CircularMedallion';
import { BedroomPerspectiveOverlay } from '../svg/BedroomPerspectiveOverlay';
import { RoomSection } from './RoomSection';

const ROOM_IV = ROOMS[3];

/**
 * Sala IV (`#casa`): unites Van Gogh's `Bedroom in Arles` with real photography
 * of Jordaan brick homes and Michel de Klerk's `Het Schip` (Amsterdamse School).
 */
export function SalaIVHome(): JSX.Element {
  const [showPerspective, setShowPerspective] = useState(false);

  return (
    <RoomSection room={ROOM_IV} tag="MORADA & TIJOLO">
      <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-14 xl:flex-nowrap xl:gap-8">
        <CircularMedallion
          src={ROOM_IMAGES.amsterdamJordaanBrick}
          alt="Fachadas de tijolos quentes e janelas altas no bairro do Jordaan em Amsterdam"
          size="sm"
          tone="photo"
          motion="breeze"
          className="xl:mb-56"
          label="Jordaan · Janelas altas e tijolo acolhedor"
        />

        <CircularMedallion
          src={ROOM_IMAGES.bedroomArles}
          alt="O Quarto em Arles de Vincent van Gogh pertencente ao Museu Van Gogh de Amsterdam"
          size="lg"
          tone="painting"
          motion="drift"
          className="z-10 order-first basis-full xl:order-none xl:basis-auto"
          dimImage={showPerspective}
          label="O Quarto em Arles (1888) · Museu Van Gogh, Amsterdam"
          overlay={<BedroomPerspectiveOverlay showPerspective={showPerspective} />}
        />

        <CircularMedallion
          src={ROOM_IMAGES.amsterdamHetSchip}
          alt="Arquitetura expressionista em tijolos do conjunto habitacional Het Schip em Amsterdam"
          size="sm"
          tone="photo"
          motion="drift"
          className="xl:mt-56"
          label="Het Schip · Escola de Amsterdam"
        />
      </div>

      <div className="mx-auto flex max-w-2xl flex-col items-center gap-5 text-center">
        <button
          type="button"
          aria-pressed={showPerspective}
          onClick={() => setShowPerspective((prev) => !prev)}
          className="btn-pill btn-pill-ghost"
        >
          Ver a Perspectiva de Vincent
        </button>

        <div
          data-testid="perspective-architectural-note"
          aria-live="polite"
          className="hero-radial-veil px-6 py-4"
        >
          {showPerspective ? (
            <>
              <p className="eyebrow-label text-[var(--color-gold)]">
                DUPLO PONTO DE FUGA · PAREDES EM TRAPÉZIO
              </p>
              <p className="font-serif-italic mt-2 text-lg leading-relaxed text-[var(--color-cream)]">
                A planta real da Casa Amarela tinha ângulos obtusos e agudos: Vincent converteu essa assimetria em dois eixos de fuga inclinados que parecem dobrar o quarto como um abraço — o mesmo calor humano dos tijolos do Jordaan e de Het Schip.
              </p>
            </>
          ) : (
            <p className="font-sans text-sm leading-relaxed text-[var(--color-cream-muted)]">
              Observe como a alvenaria expressiva de Amsterdam e as proporções íntimas de Van Gogh transformam espaço construído em abrigo afetivo.
            </p>
          )}
        </div>
      </div>
    </RoomSection>
  );
}
