export interface VanGoghLetterExcerpt {
  readonly id: string;
  readonly citation: string;
  readonly originalText: string;
  readonly ptTranslation: string;
  readonly desktopSlot: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  readonly mobileSlot: 'top' | 'bottom';
}

export const VAN_GOGH_LETTERS: readonly VanGoghLetterExcerpt[] = [
  {
    id: 'stars-dreaming',
    citation: 'Vincent a Theo · Arles, julho de 1888 (Carta 638)',
    originalText:
      'La vue des étoiles me fait toujours rêver tout simplement comme me font rêver les points noirs qui sur la carte représentent villes et villages.',
    ptTranslation:
      'A visão das estrelas sempre me faz sonhar, tão simplesmente quanto me fazem sonhar os pontos no mapa que representam cidades e vilas.',
    desktopSlot: 'top-left',
    mobileSlot: 'top',
  },
  {
    id: 'bedroom-shelter',
    citation: 'Vincent a Theo · Arles, outubro de 1888 (Carta 705)',
    originalText:
      "Cette fois-ci c'est tout simplement ma chambre à coucher ; la couleur doit donner un style plus grand aux choses et reposer l'imagination.",
    ptTranslation:
      'Desta vez é simplesmente o meu quarto; a cor deve dar um estilo maior às coisas e oferecer repouso à imaginação.',
    desktopSlot: 'top-right',
    mobileSlot: 'top',
  },
  {
    id: 'night-colors',
    citation: 'Vincent a Theo · Arles, setembro de 1888 (Carta 678)',
    originalText:
      'La nuit est encore plus richement colorée que le jour, faite des bleus, des violets et des verts les plus intenses, sans aucun noir.',
    ptTranslation:
      'A noite é ainda mais ricamente colorida que o dia, feita dos azuis, violetas e verdes mais intensos, sem nenhum preto.',
    desktopSlot: 'bottom-left',
    mobileSlot: 'bottom',
  },
  {
    id: 'almond-blossom',
    citation: 'Vincent a Theo · Saint-Rémy, fevereiro de 1890 (Carta 855)',
    originalText:
      "Je me suis tout de suite mis à faire un tableau pour votre chambre : de grandes branches de fleurs d'amandier blanches sur un ciel bleu.",
    ptTranslation:
      'Pus-me imediatamente a pintar um quadro para o quarto de vocês: grandes ramos de flores brancas de amendoeira sobre um céu azul.',
    desktopSlot: 'bottom-right',
    mobileSlot: 'bottom',
  },
];
