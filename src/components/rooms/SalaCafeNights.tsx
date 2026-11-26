import { useState, type JSX } from 'react';
import { getRoom, ROOM_IMAGES } from '../../content/rooms';
import { CircularMedallion } from '../CircularMedallion';
import { RoomSection } from './RoomSection';

interface NightVignette {
  readonly id: string;
  readonly pillLabel: string;
  readonly timeTag: string;
  readonly text: string;
}

const AMSTERDAM_NIGHT_VIGNETTES: readonly NightVignette[] = [
  {
    id: 'cafe-17h',
    pillLabel: '17h · Café da esquina',
    timeTag: 'FIM DE TARDE · 17H NO INVERNO',
    text: 'O café da esquina aceso às 17h no inverno: vidro embaçado por dentro, clarão âmbar sobre a calçada úmida e tempo de sobra para conversar depois do trabalho.',
  },
  {
    id: 'bicicleta-canal',
    pillLabel: '19h · Bicicleta no canal',
    timeTag: 'VOLTA PARA CASA · KEIZERSGRACHT',
    text: 'A volta de bicicleta pela margem iluminada do canal — lanternas tremeluzindo na água escura, o mesmo caminho repetido até virar memória do corpo.',
  },
  {
    id: 'sem-voo-volta',
    pillLabel: '22h · Sem passagem de volta',
    timeTag: 'NOSSA ROTINA · AMSTERDAM',
    text: 'A serenidade de abrir as cortinas da noite sem ter passagem de volta marcada: parar de visitar a cidade como quem parte e passar a morar nela.',
  },
];

const ROOM = getRoom('noites');

/**
 * Noites (`#noites`): pairs Van Gogh's `Café Terrace at Night` with a nocturnal
 * Keizersgracht photograph, an amber lantern glow toggle, and 3 everyday Amsterdam vignettes.
 */
export function SalaCafeNights(): JSX.Element {
  const [lit, setLit] = useState(false);
  const [vignetteIndex, setVignetteIndex] = useState(0);

  const activeVignette = AMSTERDAM_NIGHT_VIGNETTES[vignetteIndex];

  const handleCycleVignette = (): void => {
    setVignetteIndex((prev) => (prev + 1) % AMSTERDAM_NIGHT_VIGNETTES.length);
  };

  return (
    <RoomSection room={ROOM} tag="TERRASSE DU CAFÉ">
      <div className="flex flex-col items-center justify-center gap-14 xl:flex-row xl:gap-16 2xl:gap-24">
        <div className="relative flex items-center justify-center">
          <div
            aria-hidden="true"
            style={{ borderRadius: '50%' }}
            className={`pointer-events-none absolute -inset-10 rounded-full xl:-inset-16 transition-all duration-700 motion-reduce:transition-none ${
              lit
                ? 'scale-105 bg-[radial-gradient(circle,rgba(223,139,66,0.34)_0%,rgba(240,194,89,0.14)_48%,transparent_74%)] opacity-100'
                : 'scale-95 opacity-0'
            }`}
          />

          <CircularMedallion
            src={ROOM_IMAGES.cafeTerrace}
            alt="Terraço do Café à Noite em Arles pintado por Vincent van Gogh em 1888"
            size="lg"
            tone="painting"
            motion="lantern"
            label="Vincent van Gogh · Terraço do Café à Noite (1888)"
            overlay={
              <div
                data-testid="cafe-lantern-aura"
                data-lit={lit ? 'true' : 'false'}
                style={{
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle at 46% 52%, rgba(240, 194, 89, 0.34) 0%, rgba(223, 139, 66, 0.22) 44%, transparent 76%)',
                  boxShadow: lit
                    ? 'inset 0 0 46px rgba(240, 194, 89, 0.42)'
                    : 'none',
                }}
                className={`h-full w-full rounded-full transition-all duration-700 motion-reduce:transition-none ${
                  lit ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
                }`}
              />
            }
          />
        </div>

        <CircularMedallion
          src={ROOM_IMAGES.amsterdamKeizersgrachtNight}
          alt="Reflexos quentes de lanternas noturnas nas águas do canal Keizersgracht em Amsterdam"
          size="md"
          tone="photo"
          motion="lantern"
          className="xl:mt-28"
          label="Keizersgracht à noite · Luz quente na água"
        />
      </div>

      <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
        <button
          type="button"
          aria-pressed={lit}
          onClick={() => setLit((prev) => !prev)}
          className={lit ? 'btn-pill btn-pill-gold' : 'btn-pill btn-pill-ghost'}
        >
          Acender a Luz do Café
        </button>

        {lit ? (
          <div className="hero-radial-veil flex w-full flex-col items-center gap-4 px-6 py-5">
            <div
              role="group"
              aria-label="Vinhetas do cotidiano noturno em Amsterdam"
              className="flex flex-wrap items-center justify-center gap-2"
            >
              {AMSTERDAM_NIGHT_VIGNETTES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={vignetteIndex === idx}
                  onClick={() => setVignetteIndex(idx)}
                  className="btn-pill btn-pill-ghost px-3.5 py-1.5 text-[0.6875rem]"
                >
                  {item.pillLabel}
                </button>
              ))}
            </div>

            <div
              data-testid="cafe-vignette-text"
              aria-live="polite"
              className="max-w-xl"
            >
              <p className="eyebrow-label text-[var(--color-amber)]">
                {activeVignette.timeTag}
              </p>
              <p className="font-serif-italic mt-2 text-lg leading-relaxed text-[var(--color-cream)]">
                {activeVignette.text}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCycleVignette}
              className="btn-pill btn-pill-ghost"
            >
              <span>Próxima vinheta</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        ) : (
          <p className="font-sans text-sm text-[var(--color-cream-muted)]">
            Acenda a luz âmbar para abrir três cenas do cotidiano noturno em Amsterdam.
          </p>
        )}
      </div>
    </RoomSection>
  );
}
