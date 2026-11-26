import { useState, type JSX } from 'react';
import { getRoom, ROOM_IMAGES } from '../../content/rooms';
import { CircularMedallion } from '../CircularMedallion';
import { CanalGablesOverlay, type GableType } from '../svg/CanalGablesOverlay';
import { RoomSection } from './RoomSection';

interface GableEntry {
  readonly type: GableType;
  readonly label: string;
  readonly period: string;
  readonly note: string;
}

const GABLE_CATALOG: readonly GableEntry[] = [
  {
    type: 'trap',
    label: 'Trapgevel · Degrau',
    period: 'Século XVI–XVII',
    note: 'Degraus em tijolo que ocultavam o telhado inclinado e ostentavam ritmo artesanal ao longo do canal — a primeira silhueta clássica de Amsterdam.',
  },
  {
    type: 'klok',
    label: 'Klokgevel · Sino',
    period: 'Século XVII–XVIII',
    note: 'Contorno sinuoso em forma de sino esculpido em arenito claro, suavizando a transição entre a alvenaria estreita e o céu holandês.',
  },
  {
    type: 'hals',
    label: 'Halsgevel · Pescoço',
    period: 'Século XVII',
    note: 'Pescoço vertical central ladeado por volutas esculpidas (klauwstukken), nascido do imposto cobrado por largura de fachada sobre o canal.',
  },
  {
    type: 'tuit',
    label: 'Tuitgevel · Bico',
    period: 'Séculos XVII–XIX',
    note: 'Empena triangular esguia culminando no bico exato do sótão de carga — enxuta, estrutural e pensada para içar móveis pelo canal.',
  },
];

const ROOM_II = getRoom('fachadas');

/**
 * Sala II (`#fachadas`): dialogue between Berckheyde's classical Herengracht
 * painting and a real Amsterdam canal photograph with interactive gable & `op vlucht` SVG study.
 */
export function SalaIICanalFacades(): JSX.Element {
  const [activeGable, setActiveGable] = useState<GableType>('trap');
  const [showOpVlucht, setShowOpVlucht] = useState(false);

  const activeEntry =
    GABLE_CATALOG.find((item) => item.type === activeGable) ?? GABLE_CATALOG[0];

  return (
    <RoomSection room={ROOM_II} tag="GRACHTENGORDEL">
      <div className="flex flex-col items-center justify-center gap-14 xl:flex-row xl:gap-16 2xl:gap-24">
        <CircularMedallion
          src={ROOM_IMAGES.amsterdamCanalsNight}
          alt="Casas históricas inclinadas refletidas em um canal iluminado de Amsterdam à noite"
          size="lg"
          tone="photo"
          motion="drift"
          dimImage
          label="Grachtengordel · Fotografia real de Amsterdam"
          overlay={
            <CanalGablesOverlay
              activeGable={activeGable}
              showOpVlucht={showOpVlucht}
            />
          }
        />

        <CircularMedallion
          src={ROOM_IMAGES.herengrachtPainting}
          alt="Pintura clássica holandesa de Gerrit Berckheyde retratando as fachadas do Herengracht"
          size="md"
          tone="painting"
          motion="drift"
          className="xl:mt-28"
          label="Gerrit Berckheyde · A Curva do Herengracht (c. 1672)"
        />
      </div>

      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
        <div
          role="group"
          aria-label="Estudo de empenas clássicas de Amsterdam"
          className="flex flex-wrap items-center justify-center gap-2.5"
        >
          {GABLE_CATALOG.map((option) => (
            <button
              key={option.type}
              type="button"
              aria-pressed={activeGable === option.type}
              onClick={() => setActiveGable(option.type)}
              className="btn-pill btn-pill-ghost"
            >
              {option.label}
            </button>
          ))}

          <button
            type="button"
            aria-pressed={showOpVlucht}
            onClick={() => setShowOpVlucht((prev) => !prev)}
            className="btn-pill btn-pill-ghost"
          >
            Inclinação op vlucht
          </button>
        </div>

        <div
          data-testid="gable-architectural-note"
          aria-live="polite"
          className="hero-radial-veil max-w-2xl px-6 py-4"
        >
          <p className="eyebrow-label text-[var(--color-gold)]">
            {`${activeEntry.label} · ${activeEntry.period}`}
          </p>
          <p className="font-serif-italic mt-2 text-lg leading-relaxed text-[var(--color-cream)]">
            {activeEntry.note}
          </p>
          {showOpVlucht ? (
            <p className="font-sans mt-2.5 text-sm leading-relaxed text-[var(--color-cream-muted)]">
              Op vlucht (~2° a 4°): a parede frontal inclina suavemente sobre o canal para que baús e móveis içados pelo gancho da cumeeira (hijsbalk) não atinjam as janelas abaixo.
            </p>
          ) : null}
        </div>
      </div>
    </RoomSection>
  );
}
