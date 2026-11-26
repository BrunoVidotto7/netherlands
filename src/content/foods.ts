import type { RoomImageKey } from './rooms';

export type FoodType = 'stroopwafel' | 'poffertjes' | 'appeltaart' | 'tompouce' | 'friet';

export interface FoodEntry {
  readonly type: FoodType;
  readonly label: string;
  readonly image: RoomImageKey;
  readonly alt: string;
  readonly caption: string;
}

export const FOOD_CATALOG: readonly FoodEntry[] = [
  {
    type: 'stroopwafel', label: 'Stroopwafel', image: 'foodStroopwafel',
    alt: 'Três stroopwafels banhados em chocolate, cobertos de amêndoas, confeitos coloridos e raspas de chocolate branco, sobre uma tábua de madeira',
    caption: 'Banhado em chocolate e coberto do que a gente quiser: o difícil é escolher só um.',
  },
  {
    type: 'poffertjes', label: 'Poffertjes', image: 'foodPoffertjes',
    alt: 'Poffertjes dourados e fofinhos cobertos de açúcar de confeiteiro, com morangos frescos ao lado, em um prato azul',
    caption: 'Nuvenzinhas douradas com açúcar de confeiteiro e morango, para dividir em dois garfos.',
  },
  {
    type: 'appeltaart', label: 'Appeltaart', image: 'foodAppeltaart',
    alt: 'Fatia alta de torta holandesa de maçã, com pedaços de maçã à mostra e uma nuvem de chantilly ao lado',
    caption: 'Maçã, canela e massa dourada. A gente pede chantilly e resolve o domingo.',
  },
  {
    type: 'tompouce', label: 'Tompouce', image: 'foodTompouce',
    alt: 'Tompouce de camadas de massa e creme, com cobertura laranja e faixas de chantilly',
    caption: 'Rosa no dia a dia, laranja no Dia do Rei: ninguém consegue comer sem se sujar.',
  },
  {
    type: 'friet', label: 'Batata frita', image: 'foodFriet',
    alt: 'Três bandejinhas de batata frita da Fabel Friet; na da frente, parmesão ralado e maionese de trufa, nas outras molhos com cebola picada',
    caption: 'Parmesão ralado na hora e maionese de trufa por cima: a fila na calçada vale cada minuto.',
  },
];
