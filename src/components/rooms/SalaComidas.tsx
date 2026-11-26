import { useState, type JSX } from 'react';
import { getRoom, ROOM_IMAGES } from '../../content/rooms';
import { FOOD_CATALOG, type FoodType } from '../../content/foods';
import { CircularMedallion } from '../CircularMedallion';
import { FoodStudyOverlay } from '../svg/FoodStudyOverlay';
import { RoomSection } from './RoomSection';

const ROOM = getRoom('comidas');

export function SalaComidas(): JSX.Element {
  const [activeFood, setActiveFood] = useState<FoodType>(FOOD_CATALOG[0].type);
  const entry = FOOD_CATALOG.find((food) => food.type === activeFood) ?? FOOD_CATALOG[0];

  return (
    <RoomSection room={ROOM} tag="STROOPWAFEL & COMPANHIA">
      <div className="flex flex-col items-center justify-center gap-14 xl:flex-row xl:gap-16"
        onErrorCapture={(event) => {
          if (event.target instanceof HTMLImageElement) {
            console.warn({ event: 'room_image', outcome: 'failure', room: ROOM.slug,
              cause: 'image_load', asset: event.target.getAttribute('src') });
          }
        }}>
        <CircularMedallion src={ROOM_IMAGES[entry.image]} alt={entry.alt} size="lg" tone="photo"
          motion="drift" label="Comidas de Amsterdam · Fotografia real"
          overlay={<FoodStudyOverlay activeFood={activeFood} />} />
        <CircularMedallion src={ROOM_IMAGES.stillLifeApples}
          alt="Maçãs vermelhas e amarelas sobre um fundo verde, pintadas por Vincent van Gogh"
          size="md" tone="painting" motion="drift" className="xl:mt-28"
          label="Vincent van Gogh · Maçãs (1887)" />
      </div>
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
        <div role="group" aria-label="Escolha uma comida de Amsterdam" className="flex flex-wrap justify-center gap-2.5">
          {FOOD_CATALOG.map((food) => (
            <button key={food.type} type="button" aria-pressed={activeFood === food.type}
              onClick={() => {
                if (food.type === activeFood) return;
                setActiveFood(food.type);
                console.info({ event: 'food_selection', outcome: 'success', food: food.type });
              }} className="btn-pill btn-pill-ghost">
              {food.label}
            </button>
          ))}
        </div>
        <p data-testid="food-caption" aria-live="polite"
          className="hero-radial-veil font-serif-italic max-w-2xl px-6 py-4 text-lg leading-relaxed">
          {entry.caption}
        </p>
      </div>
    </RoomSection>
  );
}
