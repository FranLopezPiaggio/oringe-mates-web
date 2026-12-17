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
    imageAlt: 'Traditional mate gourd and bombilla resting on an old wooden worktable',
    content: [
      'El mate no es solo una infusión, es un legado profundo de los pueblos originarios. La yerba mate era considerada una planta sagrada por los guaraníes, quienes la utilizaban tanto como alimento como en ceremonias espirituales.',
      'A través de los siglos, el acto de compartir el mate se ha convertido en el gran articulador de nuestras reuniones, rompiendo barreras y acercando a las personas en un círculo de confianza y camaradería.',
      'Hoy, cada cebada nos conecta con esa historia milenaria, recordando que en cada sorbo hay siglos de tradición y pertenencia.',
    ],
  },
  {
    slug: 'como-curar-tu-mate-nuevo',
    title: 'Paso a paso: cómo curar tu mate nuevo de calabaza o madera',
    category: 'Cuidados',
    date: '2026-04-28',
    publishedAt: '28 de Abril, 2026',
    readingTime: '4 min de lectura',
    author: 'Clara Morel',
    authorRole: 'Artesana',
    excerpt: 'Consejos esenciales para sellar los poros, evitar hongos y preparar tu recipiente para que absorba el mejor sabor con cada uso.',
    imageSrc: '/mate-campo.jpg',
    imageAlt: 'Preparing and curing a traditional gourd mate with yerba and warm water',
    content: [
      'Curar un mate de calabaza o madera es el primer paso esencial para disfrutar de unos buenos mates. Este proceso sella los poros del material y evita la formación de hongos.',
      'Para comenzar, llena el mate con yerba usada y un poco de agua tibia. Déjalo reposar por 24 horas. Al día siguiente, retira la yerba y raspa suavemente el interior con una cuchara para eliminar los hollejos sueltos.',
      'Repite este proceso por dos o tres días. Una vez curado, tu mate estará listo para absorber los mejores sabores y acompañarte en innumerables rondas.',
    ],
  },
  {
    slug: 'como-elegir-la-yerba-ideal',
    title: 'Cómo elegir la yerba ideal según su estacionamiento y molienda',
    category: 'Cultura Matera',
    date: '2026-04-15',
    publishedAt: '15 de Abril, 2026',
    readingTime: '6 min de lectura',
    author: 'Clara Morel',
    authorRole: 'Curadora',
    excerpt: 'Notas sobre el tiempo de guarda, la presencia de palo y polvo, y cómo influyen en la intensidad y el equilibrio de cada mateada.',
    imageSrc: '/mate-montana.jpg',
    imageAlt: 'Yerba mate leaves and preparation elements on a rustic table',
    content: [
      'La elección de la yerba mate es un arte que define la experiencia de cada ronda. El estacionamiento natural, que puede durar hasta 24 meses, suaviza el sabor y reduce la acidez de la hoja.',
      'La molienda también es fundamental: una yerba con palo ofrece mates más suaves, mientras que una despalada (sin palo) resulta más intensa y duradera. El polvo, lejos de ser un residuo, aporta espumosidad y cuerpo a la infusión.',
      'Probar diferentes marcas y blends te permitirá encontrar el equilibrio perfecto que se adapte a tu paladar y al momento del día en que decidas matear.',
    ],
  },
];