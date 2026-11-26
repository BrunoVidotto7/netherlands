import { useState, type JSX } from 'react';
import { NIGHT_PHOTOS } from '../../content/nightPhotos';
import { getRoom, ROOM_IMAGES } from '../../content/rooms';
import { prefersReducedMotion } from '../../lib/reducedMotion';
import { reportRoomImageFailure } from '../../lib/roomImageLog';
import { CircularMedallion } from '../CircularMedallion';
import { TechnoPulseOverlay } from '../svg/TechnoPulseOverlay';
import { VenusMarsMark } from '../svg/VenusMarsMark';
import { RoomSection } from './RoomSection';

const ROOM = getRoom('madrugada');

export interface SalaMadrugadaProps {
  paused?: boolean;
}

export function SalaMadrugada({ paused = false }: SalaMadrugadaProps): JSX.Element {
  const [lightsOff, setLightsOff] = useState(false);
  const animated = !paused && !prefersReducedMotion();

  const toggleLights = (): void => {
    const next = !lightsOff;
    setLightsOff(next);
    console.info({ event: 'madrugada_lights', outcome: 'success', lightsOff: next });
  };

  return (
    <RoomSection room={ROOM} tag="LE CAFÉ DE NUIT">
      <div className="flex flex-col items-center justify-center gap-14 xl:flex-row xl:gap-16"
        onErrorCapture={reportRoomImageFailure(ROOM.slug)}>
        <CircularMedallion src={ROOM_IMAGES.nightCafe}
          alt="O Café Noturno de Van Gogh: salão de paredes vermelhas e teto verde, mesa de bilhar e lampiões amarelos"
          size="lg" tone="painting" motion="lantern" dimImage={lightsOff}
          label="Vincent van Gogh · O Café Noturno (1888)" />
        <CircularMedallion src={ROOM_IMAGES.amsterdamRedLightNight}
          alt="Canal do Red Light District numa noite de chuva, com letreiros vermelhos e azuis refletidos na água"
          size="md" tone="photo" motion="none" dimImage={lightsOff} className="xl:mt-28"
          label="De Wallen · O canal sob as luzes vermelhas"
          overlay={<TechnoPulseOverlay animated={animated} intensified={lightsOff} />} />
      </div>
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
        <button type="button" aria-pressed={lightsOff} onClick={toggleLights}
          className={lightsOff ? 'btn-pill btn-pill-gold' : 'btn-pill btn-pill-ghost'}>
          Apagar as luzes
        </button>
        <div className="hero-radial-veil flex flex-col items-center gap-4 px-6 py-5">
          <p lang="fr" className="font-letter text-3xl leading-relaxed text-[var(--color-cream)]">
            « Le café est un endroit où l’on peut se ruiner, devenir fou, commettre des crimes. »
          </p>
          <p className="eyebrow-label text-[var(--color-cream-muted)]">
            Vincent a Theo, setembro de 1888 · o café é um lugar onde a gente pode se arruinar, enlouquecer, cometer crimes
          </p>
          <p data-testid="madrugada-wink" className="font-serif-italic text-lg leading-relaxed">
            Em Amsterdam, a noite não tem hora para acabar. Liberdade, consentimento e zero julgamento
            são regra da casa.
          </p>
        </div>
        <NightPhotoCollection />
      </div>
    </RoomSection>
  );
}

function NightPhotoCollection(): JSX.Element {
  const [index, setIndex] = useState(0);
  const photo = NIGHT_PHOTOS[index];

  const show = (step: 1 | -1): void => {
    const next = (index + step + NIGHT_PHOTOS.length) % NIGHT_PHOTOS.length;
    setIndex(next);
    console.info({ event: 'night_photo', outcome: 'success', photo: next + 1 });
  };

  return (
    <figure className="flex w-full flex-col items-center gap-4" onErrorCapture={reportRoomImageFailure(ROOM.slug)}>
      <button type="button" data-testid="night-photo-frame" onClick={() => show(1)}
        aria-label={`${photo.alt} · próxima foto`}
        className="night-photo-frame" style={{ backgroundImage: `url(${ROOM_IMAGES[photo.image]})` }}>
        <img key={photo.image} src={ROOM_IMAGES[photo.image]} alt={photo.alt} className="night-photo-image" />
        <VenusMarsMark />
      </button>
      <figcaption className="flex items-center gap-5">
        <button type="button" aria-label="Foto anterior" onClick={() => show(-1)}
          className="btn-pill btn-pill-ghost h-9 w-9 p-0 text-lg">‹</button>
        <span data-testid="night-photo-counter" aria-live="polite" className="eyebrow-label text-[var(--color-cream-muted)]">
          {index + 1} / {NIGHT_PHOTOS.length}
        </span>
        <button type="button" aria-label="Próxima foto" onClick={() => show(1)}
          className="btn-pill btn-pill-ghost h-9 w-9 p-0 text-lg">›</button>
      </figcaption>
    </figure>
  );
}
