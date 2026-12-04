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

export interface CharityPhoto {
  id: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
  objectPosition?: string;
}

export interface AboutPillar {
  number: string;
  title: string;
  description: string;
}

export type HeroSectionTarget = 'apropos' | 'epices' | 'solidarite' | 'contact';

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
  isCharityFeatured?: boolean;
  showCenterLogo?: boolean;
  framedCard?: boolean;
}

export const BRAND_NAME = 'GREEN HAND COOP CA';
export const BRAND_SHORT_NAME = 'Green Hand COOP CA';
export const BRAND_LOGO = '/assets/aistudio/Logo__cologique_Green_Hand_Coop_CA_453e3508.png';
export const HERO_COMPOSITE_IMAGE = '/assets/hd/hero_plantation_hand_hd.jpg';

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'vision-cooperative',
    kickerParts: ['Agroalimentaire', 'Transformation', 'Coopérative'],
    title: 'GREEN HAND',
    accentWord: 'COOP CA',
    subtitle: '« Valoriser nos ressources naturelles, transformer l’avenir. »',
    description:
      'Coopérative agroalimentaire dédiée à la valorisation et à la transformation de nos ressources agricoles (manioc, épices, etc.) et à de futures gammes.',
    image: HERO_COMPOSITE_IMAGE,
    alt: 'Paysage de plantation verdoyante au lever du soleil avec une main versant une terre fertile pour GREEN HAND COOP CA',
    orientation: 'landscape',
    objectPosition: 'object-center',
    ctaLabel: 'Découvrir nos épices',
    ctaTarget: 'epices',
    showCenterLogo: true,
  },
  {
    id: 'oeuvre-caritative-classe',
    kickerParts: ['Œuvre caritative', 'Éducation', 'Solidarité active'],
    title: 'Solidarité auprès',
    accentWord: 'des écoles',
    subtitle: '« Partager nos réussites avec la jeunesse sur le terrain. »',
    description:
      'Des dons et des moments de partage directement en salle de classe pour soutenir les écoliers et encourager leur parcours scolaire.',
    image: '/assets/aistudio/Enfants_africains_avec_sacs_cadeaux_en_classe_f1aa27ab.png',
    alt: 'Représentante Green Hand COOP CA souriante avec des élèves tenant leurs sacs cadeaux en salle de classe',
    orientation: 'landscape',
    objectPosition: 'object-[78%_22%]',
    ctaLabel: 'Voir nos œuvres solidaires',
    ctaTarget: 'solidarite',
    isCharityFeatured: true,
  },
  {
    id: 'recoltes-mais-producteurs',
    kickerParts: ['Récoltes locales', 'Savoir-faire', 'Terroir'],
    title: 'La richesse de',
    accentWord: 'nos récoltes',
    subtitle: '« Aux côtés des producteurs pour des cultures de qualité. »',
    description:
      'Culture et récolte de matières premières saines issues de nos terroirs, sélectionnées avec exigence pour nourrir durablement.',
    image: '/assets/hd/mais_recolte_hd.jpg',
    alt: 'Producteur souriant portant un chapeau de paille et un panier rempli d’épis de maïs dorés au cœur de la parcelle',
    orientation: 'landscape',
    objectPosition: 'object-[70%_20%]',
    ctaLabel: 'Découvrir notre mission',
    ctaTarget: 'apropos',
  },
  {
    id: 'solidarite-cour-ecole',
    kickerParts: ['Action humanitaire', 'Dons solidaires', 'Communautés'],
    title: 'La joie partagée',
    accentWord: 'sur le terrain',
    subtitle: '« Un engagement concret auprès des communautés éducatives. »',
    description:
      'Distribution de présents et mobilisation collective dans les établissements scolaires afin d’accompagner les enfants au quotidien.',
    image: '/assets/aistudio/photo_2_HD_ec719eb4.jpg',
    alt: 'Élèves réunis dans la cour d’école levant leurs sacs de présents lors d’une journée solidaire Green Hand COOP CA',
    orientation: 'landscape',
    objectPosition: 'object-[center_24%]',
    ctaLabel: 'Explorer notre engagement',
    ctaTarget: 'solidarite',
    isCharityFeatured: true,
  },
  {
    id: 'elevage-aviculture',
    kickerParts: ['Élevage durable', 'Diversification', 'Filières rurales'],
    title: 'Élevage & activités',
    accentWord: 'diversifiées',
    subtitle: '« Développer des filières complémentaires au service de l’alimentation. »',
    description:
      'Suivi attentif de l’aviculture et des activités de production rurale dans le respect du bien-être et de la qualité.',
    image: '/assets/hd/elevage_volailles_hd.jpg',
    alt: 'Poules rousses élevées en plein air dans le cadre des activités agricoles et d’élevage diversifiées',
    orientation: 'landscape',
    objectPosition: 'object-center',
    ctaLabel: 'Découvrir la coopérative',
    ctaTarget: 'apropos',
    framedCard: true,
  },
  {
    id: 'travail-terrain-arachides',
    kickerParts: ['Travail de terrain', 'Cultures vivrières', 'Engagement'],
    title: 'L’énergie de',
    accentWord: 'nos exploitations',
    subtitle: '« Du champ jusqu’à la valorisation et la transformation. »',
    description:
      'Récolte quotidienne des arachides et cultures maraîchères pour alimenter des chaînes de valeur locales solides et responsables.',
    image: '/assets/hd/travail_terrain_arachides_hd.jpg',
    alt: 'Jeune travailleur agricole poussant une brouette chargée d’arachides et de feuilles fraîches sur une parcelle verdoyante',
    orientation: 'portrait',
    objectPosition: 'object-[center_12%]',
    ctaLabel: 'Voir nos gammes',
    ctaTarget: 'epices',
    framedCard: true,
  },
  {
    id: 'equipe-terrain-ecoles',
    kickerParts: ['Actions sociales', 'Proximité', 'Œuvre caritative'],
    title: 'Nos équipes au cœur',
    accentWord: 'des écoles',
    subtitle: '« Être présents là où la solidarité prend tout son sens. »',
    description:
      'Nos représentantes se mobilisent régulièrement lors de visites scolaires et de rencontres humaines pour porter nos valeurs.',
    image: '/assets/aistudio/photo_1_HD_ed7f0010.jpg',
    alt: 'Membres de l’équipe Green Hand COOP CA portant des casquettes blanches lors d’une visite solidaire en milieu scolaire',
    orientation: 'portrait',
    objectPosition: 'object-[center_10%]',
    ctaLabel: 'Voir nos actions solidaires',
    ctaTarget: 'solidarite',
    isCharityFeatured: true,
    framedCard: true,
  },
  {
    id: 'jeunes-pousses-avenir',
    kickerParts: ['Terre fertile', 'Croissance', 'Perspectives'],
    title: 'Cultiver l’avenir',
    accentWord: 'dès la racine',
    subtitle: '« Préparer dès aujourd’hui nos prochaines filières de transformation. »',
    description:
      'Chaque jeune pousse incarne notre vision d’une agriculture attentive à la terre, ouverte aux épices, au manioc et à bien d’autres projets.',
    image: '/assets/hd/jeunes_pousses_hd.jpg',
    alt: 'Jeune pousse verte baignée de lumière dorée du matin s’épanouissant dans une terre fertile en sillons cultivés',
    orientation: 'portrait',
    objectPosition: 'object-[center_55%]',
    ctaLabel: 'Nous contacter',
    ctaTarget: 'contact',
    framedCard: true,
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
    title: 'Valorisation agricole',
    description: 'Accompagnement des cultures et valorisation des récoltes locales.',
  },
  {
    number: '02',
    title: 'Transformation & avenir',
    description:
      'Manioc, épices culinaires, etc., avec bien d’autres gammes en perspective.',
  },
  {
    number: '03',
    title: 'Exigence qualité',
    description: 'Sélection rigoureuse des ingrédients, hygiène et régularité gustative.',
  },
  {
    number: '04',
    title: 'Engagement solidaire',
    description: 'Actions caritatives concrètes sur le terrain auprès des écoles.',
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

export const CHARITY_PHOTOS: CharityPhoto[] = [
  {
    id: 'charity-team',
    title: 'Équipe Green Hand sur le terrain',
    caption: 'Présence de nos représentantes auprès des écoles.',
    image: '/assets/aistudio/photo_1_HD_ed7f0010.jpg',
    alt: 'Membres de l’équipe Green Hand COOP CA portant des casquettes blanches lors d’une visite scolaire',
    objectPosition: 'object-[center_12%]',
  },
  {
    id: 'charity-classroom',
    title: 'Partage en salle de classe',
    caption: 'Remise de présents auprès des élèves en classe.',
    image: '/assets/aistudio/Enfants_africains_avec_sacs_cadeaux_en_classe_f1aa27ab.png',
    alt: 'Représentante Green Hand COOP CA souriante avec des élèves tenant leurs sacs cadeaux en classe',
    objectPosition: 'object-[center_20%]',
  },
  {
    id: 'charity-courtyard',
    title: 'Solidarité dans la cour d’école',
    caption: 'Distribution collective pour accompagner les écoliers.',
    image: '/assets/aistudio/photo_2_HD_ec719eb4.jpg',
    alt: 'Élèves réunis dans la cour d’école levant leurs sacs de présents offerts lors de l’action solidaire',
    objectPosition: 'object-[center_28%]',
  },
];
