export interface FullBlogPost {
  slug: string;
  title: string;
  category: string;
  date: string; // Formato ISO o legible ordenado
  publishedAt: string;
  excerpt: string;
  content: string[];
  author: string;
  authorRole: string;
  readingTime: string;
  imageSrc: string;
  imageAlt: string;
}

export const ALL_POSTS: FullBlogPost[] = [
  {
    slug: 'origen-del-mate-historia-guarani',
    title: 'El origen del mate: de la savia guaraní a nuestra mesa',
    category: 'Ritual y Tradición',
    date: '2026-05-12',
    publishedAt: '12 de Mayo, 2026',
    readingTime: '5 min de lectura',
    author: 'Mateo Morel',
    authorRole: 'Curador',
    excerpt: 'Un recorrido por las raíces de la yerba mate, su valor sagrado para los pueblos originarios y cómo se convirtió en el gran articulador de nuestras reuniones.',
    imageSrc: '/mate.jpg',
    imageAlt: 'Mate artesanal y bombilla sobre una mesa de madera antigua',
    content: [
      'El mate no es solo una infusión, es un legado profundo de los pueblos originarios. La yerba mate era considerada una planta sagrada por los guaraníes, quienes la utilizaban tanto como alimento como en ceremonias espirituales.',
      'A través de los siglos, el acto de compartir el mate se ha convertido en el gran articulador de nuestras reuniones, rompiendo barreras y acercando a las personas en un círculo de confianza y camaradería.',
      'Hoy, cada cebada nos conecta con esa historia milenaria, recordando que en cada sorbo hay siglos de tradición y pertenencia.',
    ],
  },
  {
    slug: 'como-curar-un-mate',
    title: 'Paso a paso: cómo curar tu mate nuevo de calabaza o madera',
    category: 'Cuidados',
    date: '2026-04-28',
    publishedAt: '28 de Abril, 2026',
    readingTime: '4 min de lectura',
    author: 'Clara Morel',
    authorRole: 'Artesana',
    excerpt: 'Consejos esenciales para sellar los poros, evitar hongos y preparar tu recipiente para que absorba el mejor sabor con cada uso.',
    imageSrc: '/mate-campo.jpg',
    imageAlt: 'Mate artesanal de calabaza listo para curar en el taller',
    content: [
      'Curar un mate de calabaza o madera es el primer paso esencial para disfrutar de unos buenos mates. Este proceso sella los poros del material y evita la formación de hongos.',
      'Para comenzar, llena el mate con yerba usada y un poco de agua tibia. Déjalo reposar por 24 horas. Al día siguiente, retira la yerba y raspa suavemente el interior con una cuchara para eliminar los hollejos sueltos.',
      'Repite este proceso por dos o tres días. Una vez curado, tu mate estará listo para absorber los mejores sabores y acompañarte en innumerables rondas.',
    ],
  },
  {
    slug: 'como-elegir-tu-mate',
    title: 'Cómo elegir tu mate ideal: calabaza, madera o acero',
    category: 'Guía de Compra',
    date: '2026-04-15',
    publishedAt: '15 de Abril, 2026',
    readingTime: '6 min de lectura',
    author: 'Clara Morel',
    authorRole: 'Curadora',
    excerpt: 'Calabaza, madera o acero: materiales, tamaño, virola y formato para encontrar la pieza que mejor acompaña tu ritual.',
    imageSrc: '/mate-montana.jpg',
    imageAlt: 'Distintos mates artesanales sobre una mesa rústica',
    content: [
      'La elección de un mate es un arte que define la experiencia de cada ronda. La calabaza es el recipiente tradicional: liviano, poroso y con una curva que se adapta a la mano a medida que se cursa.',
      'Los mates de madera maciza —algarrobo, palo santo o cedro— ofrecen una pared más firme y un aroma particular que se intensifica con el uso. Requieren curarse antes de la primera cebada y secarse siempre boca abajo.',
      'El tamaño y la virola también importan: un mate mediano o chico es ideal para cebadas frecuentes, mientras que una virola de alpaca o acero inoxidable define cuánto dura la temperatura y el carácter de la pieza. La mejor elección es la que se amolda a tu ritmo y al de tu ronda.',
    ],
  },
  {
    slug: 'cuidados-del-mate',
    title: 'Cuidados del mate: cómo conservarlo por años',
    category: 'Cuidados',
    date: '2026-04-02',
    publishedAt: '2 de Abril, 2026',
    readingTime: '5 min de lectura',
    author: 'Mateo Morel',
    authorRole: 'Artesano',
    excerpt: 'Rutinas simples para después de cada mateada: escurrir, secar al aire, hidratar el cuero y evitar los errores que arruinan tu pieza.',
    imageSrc: '/mate-termo.jpg',
    imageAlt: 'Mate y termo artesanales sobre una superficie cálida de madera',
    content: [
      'Un mate bien cuidado puede acompañarte durante muchos años. Después de cada ronda, retira la yerba usada y enjuaga con agua tibia sin los hollejos adheridos: así evitás hongos y sabores rancios.',
      'El secado es el paso clave: dejá la pieza boca abajo en un lugar ventilado y lejos del sol directo. Nunca la guardes húmeda ni sumergida en agua, y evitá el detergente o jabón porque el material absorbe olores.',
      'Si tu mate tiene forro de cuero, sécalo con un paño apenas húmedo y aplicá de vez en cuando una crema neutra o aceite vegetal mínimo. La virola de metal puede pulirse con un paño suave y seco. Con estos gestos simples, la pieza madura y mejora con cada uso.',
    ],
  },
];

export const BLOG_SLUG_ALIASES: Record<string, string> = {
  'como-curar-tu-mate-nuevo': 'como-curar-un-mate',
  'como-elegir-la-yerba-ideal': 'como-elegir-tu-mate',
};

export interface ResolvedBlogPost {
  post: FullBlogPost;
  redirectTo?: string;
}

export function resolveBlogSlug(slug: string): ResolvedBlogPost | null {
  const direct = ALL_POSTS.find((post) => post.slug === slug);
  if (direct) return { post: direct };

  const canonicalSlug = BLOG_SLUG_ALIASES[slug];
  if (!canonicalSlug) return null;

  const aliased = ALL_POSTS.find((post) => post.slug === canonicalSlug);
  if (!aliased) return null;

  return { post: aliased, redirectTo: `/blog/${aliased.slug}` };
}
