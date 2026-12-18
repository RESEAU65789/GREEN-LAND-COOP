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
  | 'manioc'
  | 'elevage-poulets'
  | 'plantain-palmeraie';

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
    kickerParts: ['Activité phare', 'Culture du manioc', 'Champ de manioc'],
    title: 'GREEN HAND',
    accentWord: 'COOP CA',
    subtitle: '« La culture du manioc, activité agricole centrale de notre exploitation. »',
    description:
      'Parcelle de manioc verdoyant en plein développement, pilier principal de notre production agricole sur le terrain.',
    image: '/assets/hd/champ_manioc_hd.jpg',
    alt: 'Plantation dense de manioc verdoyant en plein développement chez GREEN HAND COOP CA',
    orientation: 'landscape',
    objectPosition: 'object-center',
    ctaLabel: 'Découvrir nos filières',
    ctaTarget: 'apropos',
    showCenterLogo: true,
  },
  {
    id: 'jeunes-plants-manioc',
    kickerParts: ['Culture du manioc', 'Jeunes plants', 'Suivi de parcelle'],
    title: 'Jeunes plants',
    accentWord: 'de manioc',
    subtitle: '« Un suivi rigoureux de nos boutures dès leur croissance en parcelle. »',
    description:
      'Observation et entretien régulier de nos jeunes pieds de manioc implantés sur nos parcelles cultivées.',
    image: '/assets/hd/manioc_plantain_hd.jpg',
    alt: 'Jeune plant de manioc à feuilles vertes et tiges rouges en croissance sur la parcelle GREEN HAND COOP CA',
    orientation: 'landscape',
    objectPosition: 'object-[62%_65%]',
    ctaLabel: 'Explorer la galerie',
    ctaTarget: 'galerie',
  },
  {
    id: 'plantation-plantain-parcelle',
    kickerParts: ['Culture du plantain', 'Plantation', 'Terroir'],
    title: 'Plantation de',
    accentWord: 'bananiers plantains',
    subtitle: '« Des parcelles dédiées à la culture du plantain sur nos terres. »',
    description:
      'Production et entretien de nos bananiers plantains pour une récolte régulière et de qualité.',
    image: '/assets/hd/plantain_plantation_hd.jpg',
    alt: 'Plantation de bananiers plantains verdoyants sur le site agricole GREEN HAND COOP CA',
    orientation: 'landscape',
    objectPosition: 'object-[58%_25%]',
    ctaLabel: 'Découvrir nos cultures',
    ctaTarget: 'apropos',
  },
  {
    id: 'equipe-poulailler-terrain',
    kickerParts: ['Élevage de poulets', 'Équipe terrain', 'Poulailler'],
    title: 'Notre équipe au cœur',
    accentWord: 'du poulailler',
    subtitle: '« Un contrôle quotidien de nos volailles directement en bâtiment. »',
    description:
      'Nos équipes veillent chaque jour à la croissance, à l’alimentation et au bien-être de nos poulets dans le bâtiment avicole.',
    image: '/assets/hd/equipe_poulailler_hd.jpg',
    alt: 'Membres de l’équipe GREEN HAND tenant des poulets blancs à l’intérieur du bâtiment d’élevage avicole',
    orientation: 'landscape',
    objectPosition: 'object-[center_20%]',
    ctaLabel: 'Voir la galerie terrain',
    ctaTarget: 'galerie',
  },
  {
    id: 'elevage-poulets-batiment',
    kickerParts: ['Aviculture', 'Élevage de poulets', 'Bâtiment avicole'],
    title: 'Élevage et production',
    accentWord: 'de poulets',
    subtitle: '« Une production avicole suivie dans un bâtiment ventilé et équipé. »',
    description:
      'Bandes de poulets élevés avec soin autour de mangeoires et d’abreuvoirs adaptés à chaque phase de croissance.',
    image: '/assets/hd/elevage_poulets_batiment_hd.jpg',
    alt: 'Poulet blanc au premier plan devant le troupeau et les mangeoires dans le bâtiment avicole GREEN HAND COOP CA',
    orientation: 'landscape',
    objectPosition: 'object-[55%_72%]',
    ctaLabel: 'Nous contacter',
    ctaTarget: 'contact',
  },
  {
    id: 'equipe-exploitation-agricole',
    kickerParts: ['Présence terrain', 'Exploitation', 'Coopérative'],
    title: 'Nos équipes',
    accentWord: 'sur le terrain',
    subtitle: '« Des parcelles cultivées jusqu’aux bâtiments d’élevage, un suivi direct. »',
    description:
      'Présence constante sur le site pour coordonner nos parcelles agricoles et nos infrastructures avicoles.',
    image: '/assets/hd/equipe_parcelle_hd.jpg',
    alt: 'Membre de l’équipe GREEN HAND sur le terrain devant le bâtiment d’élevage',
    orientation: 'landscape',
    objectPosition: 'object-[65%_top]',
    ctaLabel: 'Découvrir nos épices',
    ctaTarget: 'epices',
  },
  {
    id: 'palmeraie-plantation',
    kickerParts: ['Palmeraie', 'Cultures pérennes', 'Plantation'],
    title: 'Notre plantation',
    accentWord: 'de palmiers',
    subtitle: '« Une palmeraie ensoleillée entretenue sur nos terres agricoles. »',
    description:
      'Culture et entretien de nos palmiers sur site, au cœur de nos productions végétales.',
    image: '/assets/hd/palmeraie_plantation_hd.jpg',
    alt: 'Palmeraie verdoyante baignée de soleil sur les terres agricoles de GREEN HAND COOP CA',
    orientation: 'landscape',
    objectPosition: 'object-[center_45%]',
    ctaLabel: 'Prendre contact',
    ctaTarget: 'contact',
  },
];

export const CONTACT_INFO = {
  email: 'contact@greenhandcoopca.com',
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
    category: 'manioc',
    categoryLabel: 'Culture du manioc',
    mediaType: 'image',
    src: '/assets/hd/champ_manioc_hd.jpg',
    alt: 'Champ de manioc verdoyant en pleine croissance avec feuillage dense',
    title: 'Parcelle principale de manioc',
    description:
      'Plantation dense de manioc en plein essor, culture centrale de GREEN HAND COOP CA.',
    objectPosition: 'object-center',
  },
  {
    id: 'gallery-manioc-jeunes-plants',
    category: 'manioc',
    categoryLabel: 'Culture du manioc',
    mediaType: 'image',
    src: '/assets/hd/manioc_plantain_hd.jpg',
    alt: 'Jeune plant de manioc en croissance sur la parcelle en pente',
    title: 'Jeunes plants de manioc',
    description:
      'Suivi des jeunes pieds de manioc dès la levée sur nos parcelles cultivées.',
    objectPosition: 'object-[62%_65%]',
  },
  {
    id: 'gallery-equipe-parcelle',
    category: 'manioc',
    categoryLabel: 'Exploitation · Terrain',
    mediaType: 'image',
    src: '/assets/hd/equipe_parcelle_hd.jpg',
    alt: 'Membre de l’équipe GREEN HAND sur une parcelle agricole devant le bâtiment d’élevage',
    title: 'Équipe sur nos exploitations',
    description:
      'Présence directe sur le site entre les parcelles cultivées et les bâtiments avicoles.',
    objectPosition: 'object-[65%_top]',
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
      'Contrôle quotidien et manipulation attentive de nos poulets dans le bâtiment d’élevage.',
    objectPosition: 'object-[center_20%]',
  },
  {
    id: 'gallery-poulets-photo',
    category: 'elevage-poulets',
    categoryLabel: 'Élevage de poulets',
    mediaType: 'image',
    src: '/assets/hd/elevage_poulets_batiment_hd.jpg',
    alt: 'Poulet blanc au premier plan devant l’ensemble de la bande et des équipements du poulailler',
    title: 'Élevage de poulets en bâtiment',
    description:
      'Bande de poulets élevés en bâtiment ventilé avec mangeoires et suivi sanitaire régulier.',
    objectPosition: 'object-[55%_72%]',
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
      'Séquence réelle à l’intérieur du poulailler montrant les poulets autour des mangeoires.',
    objectPosition: 'object-center',
  },
  {
    id: 'gallery-plantain-plantation',
    category: 'plantain-palmeraie',
    categoryLabel: 'Culture du plantain',
    mediaType: 'image',
    src: '/assets/hd/plantain_plantation_hd.jpg',
    alt: 'Plantation de bananiers plantains verdoyants sur nos parcelles agricoles',
    title: 'Plantation de bananiers plantains',
    description:
      'Parcelles exclusivement consacrées à la croissance de nos bananiers plantains.',
    objectPosition: 'object-[58%_25%]',
  },
  {
    id: 'gallery-palmeraie-photo',
    category: 'plantain-palmeraie',
    categoryLabel: 'Palmeraie',
    mediaType: 'image',
    src: '/assets/hd/palmeraie_plantation_hd.jpg',
    alt: 'Palmeraie ensoleillée sur les terres agricoles de GREEN HAND COOP CA',
    title: 'Plantation de palmiers',
    description:
      'Palmeraie entretenue sur nos terres pour diversifier nos productions agricoles.',
    objectPosition: 'object-[center_45%]',
  },
  {
    id: 'gallery-palmeraie-video',
    category: 'plantain-palmeraie',
    categoryLabel: 'Palmeraie · Vidéo',
    mediaType: 'video',
    src: '/assets/aistudio/20261210_105701_38dda69e.mp4',
    poster: '/assets/hd/palmeraie_plantation_hd.jpg',
    alt: 'Vidéo d’une plantation ensoleillée de palmiers sur nos terres agricoles',
    title: 'Palmeraie sur nos terres en vidéo',
    description:
      'Aperçu en vidéo de notre plantation de palmiers baignée de lumière.',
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
