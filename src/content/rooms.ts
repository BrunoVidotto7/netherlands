export type RoomId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type RoomImageKey =
  | 'starryNight'
  | 'herengrachtPainting'
  | 'amsterdamCanalsNight'
  | 'langloisBridge'
  | 'amsterdamMagereBrug'
  | 'bedroomArles'
  | 'amsterdamJordaanBrick'
  | 'amsterdamHetSchip'
  | 'cafeTerrace'
  | 'amsterdamKeizersgrachtNight'
  | 'almondBlossom'
  | 'amsterdamWinterCanal';

export const ROOM_IMAGES: Record<RoomImageKey, string> = {
  starryNight: '/images/starry-night.webp',
  herengrachtPainting: '/images/herengracht-painting.webp',
  amsterdamCanalsNight: '/images/amsterdam-canals-night.webp',
  langloisBridge: '/images/langlois-bridge.webp',
  amsterdamMagereBrug: '/images/amsterdam-magere-brug.webp',
  bedroomArles: '/images/bedroom-arles.webp',
  amsterdamJordaanBrick: '/images/amsterdam-jordaan-brick.webp',
  amsterdamHetSchip: '/images/amsterdam-het-schip.webp',
  cafeTerrace: '/images/cafe-terrace.webp',
  amsterdamKeizersgrachtNight: '/images/amsterdam-keizersgracht-night.webp',
  almondBlossom: '/images/almond-blossom.webp',
  amsterdamWinterCanal: '/images/amsterdam-winter-canal.webp',
};

export const ALL_PRELOAD_IMAGES: readonly string[] = Object.values(ROOM_IMAGES);

export interface RoomMeta {
  readonly id: RoomId;
  readonly roman: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'VII';
  readonly slug: string;
  readonly navLabel: string;
  readonly title: string;
  readonly subtitle: string;
  readonly coordinates: string;
  readonly prose: string;
}

export const ROOMS: readonly RoomMeta[] = [
  {
    id: 1,
    roman: 'I',
    slug: 'abertura',
    navLabel: 'I · Abertura',
    title: 'Sob o Céu em Espiral',
    subtitle: 'A Noite Estrelada (1889) · Onde o azul profundo abre a travessia',
    coordinates: '43°46′N · 04°50′E → 52°22′N · 04°53′E',
    prose:
      'Antes de qualquer planta baixa, existe um céu inteiro girando em azul-da-prússia e ocre. Nas margens da tela, as cartas de Vincent a Theo lembram que olhar para as estrelas é sempre ensaiar uma partida.',
  },
  {
    id: 2,
    roman: 'II',
    slug: 'fachadas',
    navLabel: 'II · Fachadas',
    title: 'As Fachadas dos Canais',
    subtitle: 'Grachtengordel · Empenas inclinadas sobre o espelho d’água',
    coordinates: '52°22′06″N · 04°53′11″E · HERENGRACHT',
    prose:
      'Nascidas do imposto por largura de lote e projetadas em leve inclinação frontal — op vlucht — para içar móveis pelo gancho da cumeeira, as casas dos canais guardam beleza prática em cada milímetro de tijolo.',
  },
  {
    id: 3,
    roman: 'III',
    slug: 'pontes',
    navLabel: 'III · Pontes',
    title: 'Pontes sobre a Água',
    subtitle: 'A Ponte Langlois (1888) × Magere Brug, Amsterdam',
    coordinates: '52°21′49″N · 04°54′08″E · RIO AMSTEL',
    prose:
      'Mesmo sob o sol do sul da França, Van Gogh pintou a ponte levadiça de Langlois com saudade exata da engenharia holandesa: o contrapeso em balanço, as correntes brancas e a travessia serena sobre o Amstel.',
  },
  {
    id: 4,
    roman: 'IV',
    slug: 'casa',
    navLabel: 'IV · A Casa',
    title: 'A Casa que a Gente Escolhe',
    subtitle: 'O Quarto em Arles (1888) × Tijolos do Jordaan & Het Schip',
    coordinates: '52°22′30″N · 04°52′55″E · JORDAAN & AMSTERDAMSE SCHOOL',
    prose:
      'A tela definitiva d’O Quarto em Arles repousa hoje em Amsterdam: paredes em trapézio suave que parecem abraçar quem entra, em diálogo direto com as janelas altas e a alvenaria calorosa dos bairros da cidade.',
  },
  {
    id: 5,
    roman: 'V',
    slug: 'noites',
    navLabel: 'V · Noites',
    title: 'Nossas Noites na Cidade',
    subtitle: 'Terraço do Café à Noite (1888) × Canais acesos no inverno',
    coordinates: '52°22′02″N · 04°53′16″E · KEIZERSGRACHT',
    prose:
      'Vincent descobriu que a noite tem mais cor do que o dia — azul-noite contra lanternas âmbar na água. Em Amsterdam, o cotidiano de fevereiro ganha esse mesmo brilho nas esquinas acesas depois do trabalho.',
  },
  {
    id: 6,
    roman: 'VI',
    slug: 'fevereiro',
    navLabel: 'VI · Fevereiro',
    title: 'Fevereiro: O Recomeço',
    subtitle: 'Amendoeira em Flor (Fevereiro de 1890) · Museu Van Gogh, Amsterdam',
    coordinates: '52°21′30″N · 04°52′52″E · MUSEUMPLEIN',
    prose:
      'Pintada em fevereiro de 1890 para celebrar uma vida nova chegando — e guardada para sempre em Amsterdam —, a Amendoeira em Flor anuncia o instante em que a arte deixa a moldura e encontra a nossa data.',
  },
  {
    id: 7,
    roman: 'VII',
    slug: 'epilogo',
    navLabel: 'VII · Epílogo',
    title: 'Zamel,',
    subtitle: 'Amsterdam · Início de Fevereiro',
    coordinates: '52°22′23″N · 04°53′42″E · NOSSA CASA',
    prose:
      'Toda travessia precisa de duas mãos para virar lar. Do Brasil a Amsterdam, o próximo capítulo começa no início de fevereiro.',
  },
];
