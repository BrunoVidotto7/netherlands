export type RoomId = number;

export type RoomImageKey =
  | 'starryNight'
  | 'herengrachtPainting'
  | 'amsterdamCanalsNight'
  | 'langloisBridge'
  | 'amsterdamMagereBrug'
  | 'bedroomArles'
  | 'amsterdamJordaanBrick'
  | 'amsterdamHetSchip'
  | 'stillLifeApples'
  | 'foodStroopwafel'
  | 'foodPoffertjes'
  | 'foodAppeltaart'
  | 'foodTompouce'
  | 'foodFriet'
  | 'cafeTerrace'
  | 'amsterdamKeizersgrachtNight'
  | 'nightCafe'
  | 'amsterdamRedLightNight'
  | 'almondBlossom'
  | 'amsterdamWinterCanal'
  | 'nightPista'
  | 'nightArrastao'
  | 'nightBanco'
  | 'nightEscada'
  | 'nightCabine';

export const ROOM_IMAGES: Record<RoomImageKey, string> = {
  starryNight: '/images/starry-night.webp',
  herengrachtPainting: '/images/herengracht-painting.webp',
  amsterdamCanalsNight: '/images/amsterdam-canals-night.webp',
  langloisBridge: '/images/langlois-bridge.webp',
  amsterdamMagereBrug: '/images/amsterdam-magere-brug.webp',
  bedroomArles: '/images/bedroom-arles.webp',
  amsterdamJordaanBrick: '/images/amsterdam-jordaan-brick.webp',
  amsterdamHetSchip: '/images/amsterdam-het-schip.webp',
  stillLifeApples: '/images/still-life-apples.webp',
  foodStroopwafel: '/images/food-stroopwafel.webp',
  foodPoffertjes: '/images/food-poffertjes.webp',
  foodAppeltaart: '/images/food-appeltaart.webp',
  foodTompouce: '/images/food-tompouce.webp',
  foodFriet: '/images/food-friet.webp',
  cafeTerrace: '/images/cafe-terrace.webp',
  amsterdamKeizersgrachtNight: '/images/amsterdam-keizersgracht-night.webp',
  nightCafe: '/images/night-cafe.webp',
  amsterdamRedLightNight: '/images/amsterdam-red-light-night.webp',
  almondBlossom: '/images/almond-blossom.webp',
  amsterdamWinterCanal: '/images/amsterdam-winter-canal.webp',
  nightPista: '/images/madrugada-01-pista.webp',
  nightArrastao: '/images/madrugada-02-arrastao.webp',
  nightBanco: '/images/madrugada-03-banco.webp',
  nightEscada: '/images/madrugada-04-escada.webp',
  nightCabine: '/images/madrugada-05-cabine.webp',
};

export const ALL_PRELOAD_IMAGES: readonly string[] = Object.values(ROOM_IMAGES);

interface RoomDefinition {
  readonly slug: string;
  readonly navName: string;
  readonly title: string;
  readonly subtitle: string;
  readonly coordinates: string;
  readonly prose: string;
}

const ROOM_DEFINITIONS = [
  {
    slug: 'abertura',
    navName: 'Abertura',
    title: 'Sob o Céu em Espiral',
    subtitle: 'A Noite Estrelada (1889) · Onde o azul profundo abre a travessia',
    coordinates: '43°46′N · 04°50′E → 52°22′N · 04°53′E',
    prose:
      'Antes de qualquer planta baixa, existe um céu inteiro girando em azul-da-prússia e ocre. Nas margens da tela, as cartas de Vincent a Theo lembram que olhar para as estrelas é sempre ensaiar uma partida.',
  },
  {
    slug: 'fachadas',
    navName: 'Fachadas',
    title: 'As Fachadas dos Canais',
    subtitle: 'Grachtengordel · Empenas inclinadas sobre o espelho d’água',
    coordinates: '52°22′06″N · 04°53′11″E · HERENGRACHT',
    prose:
      'Nascidas do imposto por largura de lote e projetadas em leve inclinação frontal — op vlucht — para içar móveis pelo gancho da cumeeira, as casas dos canais guardam beleza prática em cada milímetro de tijolo.',
  },
  {
    slug: 'pontes',
    navName: 'Pontes',
    title: 'Pontes sobre a Água',
    subtitle: 'A Ponte Langlois (1888) × Magere Brug, Amsterdam',
    coordinates: '52°21′49″N · 04°54′08″E · RIO AMSTEL',
    prose:
      'Mesmo sob o sol do sul da França, Van Gogh pintou a ponte levadiça de Langlois com saudade exata da engenharia holandesa: o contrapeso em balanço, as correntes brancas e a travessia serena sobre o Amstel.',
  },
  {
    slug: 'casa',
    navName: 'A Casa',
    title: 'A Casa que a Gente Escolhe',
    subtitle: 'O Quarto em Arles (1888) × Tijolos do Jordaan & Het Schip',
    coordinates: '52°22′30″N · 04°52′55″E · JORDAAN & AMSTERDAMSE SCHOOL',
    prose:
      'A tela definitiva d’O Quarto em Arles repousa hoje em Amsterdam: paredes em trapézio suave que parecem abraçar quem entra, em diálogo direto com as janelas altas e a alvenaria calorosa dos bairros da cidade.',
  },
  {
    slug: 'comidas',
    navName: 'Comidas',
    title: 'Comidas de Amsterdam',
    subtitle: 'Maçãs (1887), Van Gogh × as vitrines e barraquinhas da cidade',
    coordinates: '52°21′21″N · 04°53′37″E · ALBERT CUYPMARKT',
    prose:
      'Depois de escolher a casa, a gente aprende o caminho da barraquinha: caramelo quente, maçã com canela, batata frita com parmesão e o frio esperando lá fora. O cotidiano também pode ser uma natureza-morta bonita — com dois garfos.',
  },
  {
    slug: 'noites',
    navName: 'Noites',
    title: 'Nossas Noites na Cidade',
    subtitle: 'Terraço do Café à Noite (1888) × Canais acesos no inverno',
    coordinates: '52°22′02″N · 04°53′16″E · KEIZERSGRACHT',
    prose:
      'Vincent descobriu que a noite tem mais cor do que o dia — azul-noite contra lanternas âmbar na água. Em Amsterdam, o cotidiano de fevereiro ganha esse mesmo brilho nas esquinas acesas depois do trabalho.',
  },
  {
    slug: 'madrugada',
    navName: 'Madrugada',
    title: 'Depois da Meia-Noite',
    subtitle: 'O Café Noturno (1888) × Amsterdam-Noord quando a cidade não dorme',
    coordinates: '52°24′03″N · 04°53′30″E · AMSTERDAM-NOORD',
    prose:
      'Vincent pintou um café que nunca fechava, em vermelho e verde, para dizer o que as palavras não diziam. Do outro lado do IJ, os galpões do antigo estaleiro acordam quando o resto da cidade dorme: um grave que se sente no peito, luzes baixas e a balsa de volta ao amanhecer.',
  },
  {
    slug: 'fevereiro',
    navName: 'Fevereiro',
    title: 'Fevereiro: O Recomeço',
    subtitle: 'Amendoeira em Flor (Fevereiro de 1890) · Museu Van Gogh, Amsterdam',
    coordinates: '52°21′30″N · 04°52′52″E · MUSEUMPLEIN',
    prose:
      'Pintada em fevereiro de 1890 para celebrar uma vida nova chegando — e guardada para sempre em Amsterdam —, a Amendoeira em Flor anuncia o instante em que a arte deixa a moldura e encontra a nossa data.',
  },
  {
    slug: 'epilogo',
    navName: 'Epílogo',
    title: 'Zamel,',
    subtitle: 'Amsterdam · Início de Fevereiro',
    coordinates: '52°22′23″N · 04°53′42″E · NOSSA CASA',
    prose:
      'Toda travessia precisa de duas mãos para virar lar. Do Brasil a Amsterdam, o próximo capítulo começa no início de fevereiro.',
  },
] as const satisfies readonly RoomDefinition[];

export type RoomSlug = (typeof ROOM_DEFINITIONS)[number]['slug'];

export interface RoomMeta extends Omit<RoomDefinition, 'slug' | 'navName'> {
  readonly id: RoomId;
  readonly roman: string;
  readonly slug: RoomSlug;
  readonly navLabel: string;
}

const ROMAN_DIGITS = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
  [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
] as const;

export function toRoman(value: number): string {
  let remaining = value;
  let roman = '';
  for (const [amount, digit] of ROMAN_DIGITS) {
    while (remaining >= amount) {
      roman += digit;
      remaining -= amount;
    }
  }
  return roman;
}

export const ROOMS: readonly RoomMeta[] = ROOM_DEFINITIONS.map(({ navName, ...room }, index) => {
  const id = index + 1;
  const roman = toRoman(id);
  return { ...room, id, roman, navLabel: `${roman} · ${navName}` };
});

export function getRoom(slug: RoomSlug): RoomMeta {
  const room = ROOMS.find((candidate) => candidate.slug === slug);
  if (!room) throw new Error(`Unknown room slug: ${slug}`);
  return room;
}

export const EPILOGUE_ROOM: RoomMeta = ROOMS[ROOMS.length - 1];
