import type { RoomImageKey } from './rooms';

export interface NightPhoto {
  readonly image: RoomImageKey;
  readonly alt: string;
}

export const NIGHT_PHOTOS: readonly NightPhoto[] = [
  { image: 'nightPista', alt: 'Pista lotada sob luzes vermelhas e roxas, mãos erguidas diante do palco' },
  { image: 'nightArrastao', alt: 'Em preto e branco, meia arrastão, luvas de couro e correntes numa festa da madrugada' },
  { image: 'nightBanco', alt: 'Amigos de lingerie preta e kilt xadrez vermelho num banco ao ar livre, rindo e se beijando' },
  { image: 'nightEscada', alt: 'Duas mulheres de mãos dadas subindo uma escada banhada de luz vermelha' },
  { image: 'nightCabine', alt: 'DJ de corset vermelho trançado com os braços erguidos no meio da pista cheia' },
];
