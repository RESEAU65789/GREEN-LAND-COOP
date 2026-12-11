export interface SpiceJar {
  id: 'poulet-prestige' | 'poisson-royal' | 'boeuf-soleil';
  name: string;
  subtitle: string;
  weight: string;
  compositionFr: string;
  ingredientsEn: string;
  idealFor: string;
  image: string;
  imageAlt: string;
  inquiryTopic: string;
  accentColorClass: string;
}

export interface AboutPillar {
  number: string;
  title: string;
  description: string;
}

export type HeroSectionTarget = 'apropos' | 'epices' | 'galerie' | 'contact';

export interface HeroSlide {
  id: string;
  kickerParts: string[];
  title: string;
  accentWord?: string;
  subtitle: string;
  description: string;
  image: string;
  alt: string;
  orientation: 'landscape' | 'portrait';
  objectPosition: string;
  ctaLabel: string;
  ctaTarget: HeroSectionTarget;
  showCenterLogo?: boolean;
}

export type GalleryCategoryId =
  | 'all'
  | 'manioc-plantain'
  | 'elevage-poulets'
  | 'palmeraie-cultures';

export interface GalleryMediaItem {
  id: string;
  category: Exclude<GalleryCategoryId, 'all'>;
  categoryLabel: string;
  mediaType: 'image' | 'video';
  src: string;
  poster?: string;
  alt: string;
  title: string;
  description: string;
  objectPosition: string;
}

export const BRAND_NAME = 'GREEN HAND COOP CA';
export const BRAND_SHORT_NAME = 'Green Hand COOP CA';
export const BRAND_LOGO = '/assets/aistudio/Logo__cologique_Green_Hand_Coop_CA_453e3508.png';
export const HERO_COMPOSITE_IMAGE = '/assets/hd/champ_manioc_hd.jpg';

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'manioc-activite-phare',
    kickerParts: ['Activité phare', 'Culture du manioc', 'Production agricole'],
    title: 'GREEN HAND',
    accentWord: 'COOP CA',
    subtitle: '« Le manioc au cœur de notre production agricole et avicole. »',
    description:
      'Entreprise et coopérative dédiée à la production agricole — avec le manioc comme activité principale — ainsi qu’au plantain, au maïs, à la palmeraie et à l’élevage de poulets.',
    image: '/assets/hd/champ_manioc_hd.jpg',
    alt: 'Plantation dense de manioc verdoyant en plein développement chez GREEN HAND COOP CA',
    orientation: 'landscape',
    objectPosition: 'object-center',
    ctaLabel: 'Découvrir nos filières',
    ctaTarget: 'apropos',
    showCenterLogo: true,
  },
  {
    id: 'manioc-plantain-parcelle',
    kickerParts: ['Manioc & Plantain', 'Suivi de parcelle', 'Terroir'],
    title: 'Culture du manioc',
    accentWord: 'et du plantain',
    subtitle: '« Des parcelles vivrières conduites avec attention dès la plantation. »',
    description:
      'Développement de nos cultures de manioc et de bananier plantain sur nos terres pour assurer une production agricole régulière et de qualité.',
    image: '/assets/hd/manioc_plantain_hd.jpg',
    alt: 'Jeunes plants de manioc au premier plan avec un jeune bananier plantain sur une parcelle cultivée GREEN HAND COOP CA',
    orientation: 'landscape',
    objectPosition: 'object-[55%_45%]',
    ctaLabel: 'Explorer la galerie',
    ctaTarget: 'galerie',
  },
  {
    id: 'equipe-poulailler-terrain',
    kickerParts: ['Élevage de poulets', 'Équipe terrain', 'Suivi avicole'],
    title: 'Notre équipe au cœur',
    accentWord: 'de l’élevage avicole',
    subtitle: '« Un accompagnement quotidien de nos bandes de poulets en bâtiment. »',
    description:
      'Présence active de nos équipes dans les bâtiments d’élevage pour suivre la croissance, la santé et l’alimentation de nos poulets.',
    image: '/assets/hd/equipe_poulailler_hd.jpg',
    alt: 'Membres de l’équipe GREEN HAND tenant des poulets blancs à l’intérieur du bâtiment d’élevage avicole',
    orientation: 'landscape',
    objectPosition: 'object-[center_14%]',
    ctaLabel: 'Voir la galerie terrain',
    ctaTarget: 'galerie',
  },
  {
    id: 'elevage-poulets-batiment',
    kickerParts: ['Aviculture', 'Production de poulets', 'Qualité'],
    title: 'Élevage et production',
    accentWord: 'de poulets',
    subtitle: '« Une filière avicole rigoureuse menée en bâtiment ventilé. »',
    description:
      'Élevage et production de poulets en complément de nos cultures de manioc, plantain et maïs, avec un suivi constant des équipements et des bandes.',
    image: '/assets/hd/elevage_poulets_batiment_hd.jpg',
    alt: 'Poulet de chair blanc au premier plan devant le troupeau et les mangeoires dans le bâtiment avicole GREEN HAND COOP CA',
    orientation: 'landscape',
    objectPosition: 'object-[50%_58%]',
    ctaLabel: 'Nous contacter',
    ctaTarget: 'contact',
  },
  {
    id: 'plantation-plantain-parcelle',
    kickerParts: ['Culture du plantain', 'Productions vivrières', 'Terroir'],
    title: 'Plantation de',
    accentWord: 'bananiers plantains',
    subtitle: '« Le plantain cultivé sur nos terres aux côtés du manioc et du maïs. »',
    description:
      'Exploitation de parcelles dédiées au plantain et aux cultures vivrières pour diversifier et renforcer notre production agricole locale.',
    image: '/assets/hd/plantain_plantation_hd.jpg',
    alt: 'Plantation de bananiers plantains verdoyants sur le site agricole GREEN HAND COOP CA',
    orientation: 'landscape',
    objectPosition: 'object-center',
    ctaLabel: 'Découvrir nos cultures',
    ctaTarget: 'apropos',
  },
  {
    id: 'equipe-exploitation-agricole',
    kickerParts: ['Présence terrain', 'Manioc & Aviculture', 'Coopérative'],
    title: 'Engagés sur',
    accentWord: 'nos exploitations',
    subtitle: '« De la parcelle agricole au bâtiment avicole, un même engagement. »',
    description:
      'Suivi direct de nos plantations et de nos infrastructures d’élevage pour garantir une production agricole et avicole fiable.',
    image: '/assets/hd/equipe_parcelle_hd.jpg',
    alt: 'Membre de l’équipe GREEN HAND sur une parcelle agricole devant le bâtiment d’élevage',
    orientation: 'landscape',
    objectPosition: 'object-[65%_top]',
    ctaLabel: 'Découvrir nos épices',
    ctaTarget: 'epices',
  },
  {
    id: 'palmeraie-autres-cultures',
    kickerParts: ['Palmeraie', 'Autres productions', 'Cultures pérennes'],
    title: 'Nos plantations',
    accentWord: 'de palmiers',
    subtitle: '« Des cultures complémentaires ancrées durablement sur nos terres. »',
    description:
      'En plus du manioc, du plantain, du maïs et de nos épices culinaires en bocaux de 80 g, nos terres accueillent des parcelles de palmiers.',
    image: '/assets/hd/palmeraie_plantation_hd.jpg',
    alt: 'Palmeraie verdoyante baignée de soleil sur les terres agricoles de GREEN HAND COOP CA',
    orientation: 'landscape',
    objectPosition: 'object-center',
    ctaLabel: 'Prendre contact',
    ctaTarget: 'contact',
  },
];

export const CONTACT_INFO = {
  email: 'greenhandcoop@gmail.com',
  phones: ['655 86 60 42', '695 99 22 24'],
  phoneLabel: '655 86 60 42 / 695 99 22 24',
};

export const ABOUT_PILLARS: AboutPillar[] = [
  {
    number: '01',
    title: 'Manioc — activité phare',
    description:
      'Culture, suivi et production de manioc au centre de notre exploitation agricole et de nos projets de valorisation.',
  },
  {
    number: '02',
    title: 'Plantain, maïs & plantations',
    description:
      'Production de plantain, de maïs et d’autres cultures agricoles adaptées à nos terroirs (dont nos parcelles de palmiers).',
  },
  {
    number: '03',
    title: 'Élevage et production de poulets',
    description:
      'Conduite de bandes de poulets en bâtiment et suivi avicole régulier pour une production fiable et saine.',
  },
  {
    number: '04',
    title: 'Transformation & épices (80 g)',
    description:
      'Valorisation agroalimentaire de nos ressources à travers nos bocaux d’épices culinaires et futures gammes.',
  },
];

export const GALLERY_MEDIA: GalleryMediaItem[] = [
  {
    id: 'gallery-manioc-champ',
    category: 'manioc-plantain',
    categoryLabel: 'Manioc · Activité phare',
    mediaType: 'image',
    src: '/assets/hd/champ_manioc_hd.jpg',
    alt: 'Champ de manioc verdoyant en pleine croissance avec feuillage dense',
    title: 'Parcelle principale de manioc',
    description:
      'Culture du manioc, activité agricole centrale de GREEN HAND COOP CA, menée sur nos parcelles en plein essor.',
    objectPosition: 'object-center',
  },
  {
    id: 'gallery-manioc-plantain',
    category: 'manioc-plantain',
    categoryLabel: 'Manioc & Plantain',
    mediaType: 'image',
    src: '/assets/hd/manioc_plantain_hd.jpg',
    alt: 'Jeune plant de manioc au premier plan et jeune plantain sur la parcelle en pente',
    title: 'Jeunes plants de manioc et plantain',
    description:
      'Association culturale sur nos parcelles mêlant jeunes pieds de manioc et développement du bananier plantain.',
    objectPosition: 'object-[55%_45%]',
  },
  {
    id: 'gallery-plantain-plantation',
    category: 'manioc-plantain',
    categoryLabel: 'Culture du plantain',
    mediaType: 'image',
    src: '/assets/hd/plantain_plantation_hd.jpg',
    alt: 'Plantation de bananiers plantains verdoyants sur nos parcelles agricoles',
    title: 'Plantation de bananiers plantains',
    description:
      'Parcelles de bananiers plantains cultivées en complément du manioc et du maïs sur nos exploitations.',
    objectPosition: 'object-center',
  },
  {
    id: 'gallery-equipe-poulailler',
    category: 'elevage-poulets',
    categoryLabel: 'Élevage de poulets',
    mediaType: 'image',
    src: '/assets/hd/equipe_poulailler_hd.jpg',
    alt: 'Membres de l’équipe GREEN HAND tenant des poulets blancs dans le bâtiment avicole',
    title: 'Équipe terrain au poulailler',
    description:
      'Suivi direct et quotidien de nos bandes de poulets à l’intérieur du bâtiment d’élevage.',
    objectPosition: 'object-[center_14%]',
  },
  {
    id: 'gallery-poulets-photo',
    category: 'elevage-poulets',
    categoryLabel: 'Élevage de poulets',
    mediaType: 'image',
    src: '/assets/hd/elevage_poulets_batiment_hd.jpg',
    alt: 'Poulet blanc au premier plan devant l’ensemble de la bande et des équipements du poulailler',
    title: 'Production avicole en bâtiment',
    description:
      'Bande de poulets élevés en bâtiment ventilé avec équipements d’alimentation et suivi régulier.',
    objectPosition: 'object-[50%_58%]',
  },
  {
    id: 'gallery-poulets-video',
    category: 'elevage-poulets',
    categoryLabel: 'Élevage de poulets · Vidéo',
    mediaType: 'video',
    src: '/assets/aistudio/20261210_105109_98473e2f.mp4',
    poster: '/assets/hd/elevage_poulets_batiment_hd.jpg',
    alt: 'Vidéo tournée dans le bâtiment avicole montrant les poulets autour des mangeoires',
    title: 'Immersion dans notre poulailler',
    description:
      'Séquence réelle au cœur de notre poulailler : alimentation, abreuvoirs et suivi des poulets.',
    objectPosition: 'object-center',
  },
  {
    id: 'gallery-equipe-parcelle',
    category: 'manioc-plantain',
    categoryLabel: 'Terrain & Exploitations',
    mediaType: 'image',
    src: '/assets/hd/equipe_parcelle_hd.jpg',
    alt: 'Membre de l’équipe GREEN HAND sur une parcelle agricole devant le bâtiment d’élevage',
    title: 'Sur nos parcelles et bâtiments',
    description:
      'Coordination entre cultures agricoles sur parcelle et infrastructures d’élevage avicole.',
    objectPosition: 'object-[65%_top]',
  },
  {
    id: 'gallery-palmeraie-photo',
    category: 'palmeraie-cultures',
    categoryLabel: 'Autres cultures · Palmeraie',
    mediaType: 'image',
    src: '/assets/hd/palmeraie_plantation_hd.jpg',
    alt: 'Palmeraie ensoleillée sur les terres agricoles de GREEN HAND COOP CA',
    title: 'Plantation de palmiers',
    description:
      'Parcelles de palmiers en plein air venant diversifier les activités végétales de l’entreprise.',
    objectPosition: 'object-center',
  },
  {
    id: 'gallery-palmeraie-video',
    category: 'palmeraie-cultures',
    categoryLabel: 'Autres cultures · Vidéo',
    mediaType: 'video',
    src: '/assets/aistudio/20261210_105701_38dda69e.mp4',
    poster: '/assets/hd/palmeraie_plantation_hd.jpg',
    alt: 'Vidéo d’une plantation ensoleillée de palmiers sur nos terres agricoles',
    title: 'Palmeraie sur nos terres en vidéo',
    description:
      'Aperçu en vidéo de nos cultures pérennes de palmiers complétant les productions vivrières.',
    objectPosition: 'object-center',
  },
];

export const SPICE_JARS: SpiceJar[] = [
  {
    id: 'poulet-prestige',
    name: 'Poulet Prestige',
    subtitle: 'Épice pour poulet',
    weight: '80 g',
    compositionFr: 'Ail, oignon, thym, poivre blanc, curcuma, sel.',
    ingredientsEn: 'Garlic, onion, thyme, white pepper, turmeric, salt.',
    idealFor: 'Poulet rôti, grillades, marinades, poulet DG.',
    image: '/assets/aistudio/Sans_titre-1.pnglyltltl_caa82c5b.png',
    imageAlt: 'Bocal en verre Poulet Prestige 80g — épice pour poulet GREEN HAND COOP CA',
    inquiryTopic: 'Poulet Prestige — Épice pour poulet (80g)',
    accentColorClass: 'text-[#B45309]',
  },
  {
    id: 'poisson-royal',
    name: 'Poisson Royal',
    subtitle: 'Épice pour poisson',
    weight: '80 g',
    compositionFr: 'Gingembre, ail, poivre blanc, persil séché, oignon, sel.',
    ingredientsEn: 'Ginger, garlic, onion, white pepper, dried parsley, salt.',
    idealFor: 'Poisson braisé, grillé, marinades et toutes les préparations à base de poisson.',
    image: '/assets/aistudio/Sans_titre-1.pngygug_37b3d578.png',
    imageAlt: 'Bocal en verre Poisson Royal 80g — épice pour poisson GREEN HAND COOP CA',
    inquiryTopic: 'Poisson Royal — Épice pour poisson (80g)',
    accentColorClass: 'text-[#1D6FA5]',
  },
  {
    id: 'boeuf-soleil',
    name: 'Boeuf Soleil',
    subtitle: 'Épice pour bœuf',
    weight: '80 g',
    compositionFr: 'Paprika doux, gingembre, ail, poivre noir, oignon, piment doux.',
    ingredientsEn: 'Sweet paprika, ginger, garlic, black pepper, onion, sweet chili.',
    idealFor: 'Brochettes de bœuf, viandes grillées, mijotés et sauces.',
    image: '/assets/aistudio/Bocal____pices_en_verre_transparent.pngzhzhz_025ea08b.png',
    imageAlt: 'Bocal en verre Boeuf Soleil 80g — épice pour bœuf GREEN HAND COOP CA',
    inquiryTopic: 'Boeuf Soleil — Épice pour bœuf (80g)',
    accentColorClass: 'text-[#991B1B]',
  },
];
