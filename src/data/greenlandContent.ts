export type ProductCategoryId = 'all' | 'transformation' | 'epices' | 'avenir';

export interface ProductRange {
  id: string;
  category: Exclude<ProductCategoryId, 'all'>;
  categoryLabel: string;
  title: string;
  subtitle: string;
  description: string;
  details: string[];
  usageContext: string;
  image?: string;
  imageAlt?: string;
  isIllustrative: boolean;
  isFuture?: boolean;
}

export interface ActivityPillar {
  number: string;
  category: string;
  title: string;
  description: string;
  highlights: string[];
  featured?: boolean;
}

export interface QualityCommitment {
  number: string;
  title: string;
  description: string;
}

export interface DevelopmentAxis {
  id: string;
  number: string;
  title: string;
  summary: string;
  focusPoints: string[];
}

export const BRAND_NAME = 'GREEN HAND COOP CA';
export const BRAND_SHORT_NAME = 'Green Hand COOP CA';
export const BRAND_LOGO = '/assets/aistudio/Logo__cologique_Green_Hand_Coop_CA_453e3508.png';

export const HERO_IMAGE = '/src/assets/images/hero_africa_agro_v2_1796297527473.jpg';
export const HERO_COMPOSITE_IMAGE = '/src/assets/images/hero_greenhand_v3_1796298532007.jpg';
export const ABOUT_IMAGE = '/src/assets/images/about_africa_coop_1796230371242.jpg';
export const FARMER_MALE_IMAGE =
  '/assets/aistudio/Google_Flow_-_AI_Creative_Studio_for_Video__Images_8cbc2c6c.jfif';
export const FARMER_FEMALE_IMAGE =
  '/assets/aistudio/Download_premium_image_of_Harvesting_organic_plant_smile__by_Praew_about_african_farmer__african_farming__pineapple_plantation__background__and_plant_13148319_40e0dea9.jfif';

export const CONTACT_INFO = {
  email: 'greenhandcoop@gmail.com',
  phones: ['655 86 60 42', '695 99 22 24'],
  phoneLabel: '655 86 60 42 / 695 99 22 24',
};

export const ACTIVITY_PILLARS: ActivityPillar[] = [
  {
    number: '01',
    category: 'Transformation & Valorisation Agricole',
    title: 'Transformation et valorisation du manioc',
    description:
      'Green Hand COOP CA développe des procédés structurés pour transformer le manioc brut en produits alimentaires stables, hygiéniques et directement exploitables par les ménages comme par les professionnels.',
    highlights: [
      'Sélection rigoureuse des racines issues de nos terroirs',
      'Valorisation complète de la matière première agricole',
      'Conditionnement pensé pour la conservation',
    ],
    featured: true,
  },
  {
    number: '02',
    category: 'Épices & Préparations Alimentaires',
    title: 'Assaisonnements et mélanges culinaires dédiés',
    description:
      'Création et commercialisation de mélanges d’épices équilibrés pour poulets, poissons et préparations alimentaires variées, alliant richesse aromatique et régularité de goût.',
    highlights: [
      'Épices et assaisonnements pour poulets',
      'Préparations et épices pour poissons',
      'Autres mélanges d’épices et préparations alimentaires',
    ],
  },
  {
    number: '03',
    category: 'Autres Produits & Activités',
    title: 'Et bien d’autres produits à découvrir',
    description:
      'Pensée comme une coopérative et entreprise agro-industrielle évolutive, Green Hand COOP CA prépare l’intégration progressive de nouvelles filières de transformation agricole et de gammes alimentaires complémentaires.',
    highlights: [
      'Nouvelles gammes de produits en étude',
      'Nouvelles transformations agricoles',
      'Développement d’activités industrielles connexes',
    ],
  },
];

export const PRODUCT_FILTERS: { id: ProductCategoryId; label: string }[] = [
  { id: 'all', label: 'Toutes les gammes' },
  { id: 'transformation', label: 'Transformation agricole' },
  { id: 'epices', label: 'Épices & Préparations' },
  { id: 'avenir', label: 'Développements futurs' },
];

export const PRODUCT_RANGES: ProductRange[] = [
  {
    id: 'manioc',
    category: 'transformation',
    categoryLabel: 'Transformation agricole',
    title: 'Manioc et produits dérivés',
    subtitle: 'Valorisation agro-industrielle de la filière manioc',
    description:
      'Une gamme dédiée à la transformation du manioc en produits dérivés propres, homogènes et adaptés aux habitudes culinaires locales comme aux attentes des professionnels.',
    details: [
      'Transformation structurée à partir de tubercules agricoles sélectionnés',
      'Démarche axée sur la propreté, la finesse et la régularité des lots',
      'Adaptation progressive aux besoins des foyers et de la restauration',
    ],
    usageContext: 'Filière agricole · Transformation & valorisation',
    image: '/src/assets/images/product_manioc_africa_1796230372517.jpg',
    imageAlt:
      'Tubercules de manioc frais accompagnés de farine et préparations de manioc dans des paniers tressés',
    isIllustrative: true,
  },
  {
    id: 'epices-poulets',
    category: 'epices',
    categoryLabel: 'Épices & Assaisonnements',
    title: 'Épices pour poulets',
    subtitle: 'Mélanges aromatiques équilibrés pour volailles',
    description:
      'Des préparations d’épices et d’assaisonnements spécifiquement formulées pour révéler les saveurs des poulets braisés, rôtis ou mijotés.',
    details: [
      'Association harmonieuse d’épices sèches et d’aromates sélectionnés',
      'Profil aromatique conçu pour une application simple en cuisine',
      'Formulation pensée pour la constance gustative',
    ],
    usageContext: 'Assaisonnement culinaire · Volailles',
    image: '/src/assets/images/product_poulet_africa_1796230372367.jpg',
    imageAlt:
      'Assortiment d’épices africaines et d’herbes aromatiques pour poulets avec mortier en bois',
    isIllustrative: true,
  },
  {
    id: 'epices-poissons',
    category: 'epices',
    categoryLabel: 'Épices & Assaisonnements',
    title: 'Épices pour poissons',
    subtitle: 'Préparations fines adaptées aux poissons grillés et en sauce',
    description:
      'Des assemblages d’épices et d’herbes étudiés pour accompagner la cuisson du poisson tout en préservant la délicatesse de sa chair.',
    details: [
      'Notes herbacées et épicées dosées avec précision',
      'Convient aux poissons braisés, au four ou en sauce',
      'Sélection d’ingrédients aromatiques de qualité alimentaire',
    ],
    usageContext: 'Assaisonnement culinaire · Poissons',
    image: '/src/assets/images/product_poisson_africa_1796230373498.jpg',
    imageAlt:
      'Préparation d’épices vertes, graines aromatiques et herbes fraîches pour poissons dans des bols en céramique',
    isIllustrative: true,
  },
  {
    id: 'autres-preparations',
    category: 'epices',
    categoryLabel: 'Mélanges & Préparations',
    title: 'Autres préparations et produits',
    subtitle: 'Assortiments culinaires et compositions alimentaires',
    description:
      'Une famille ouverte de mélanges d’épices, d’aides culinaires et de préparations alimentaires destinées à enrichir la cuisine du quotidien.',
    details: [
      'Mélanges polyvalents pour les recettes traditionnelles et modernes',
      'Exploration de combinaisons aromatiques complémentaires',
      'Développement progressif selon les attentes du marché',
    ],
    usageContext: 'Épices & Préparations alimentaires',
    image: '/src/assets/images/product_autres_africa_1796230372565.jpg',
    imageAlt:
      'Assortiment de mélanges d’épices naturelles et préparations alimentaires en bocaux et bols en terre cuite',
    isIllustrative: true,
  },
  {
    id: 'et-bien-dautres',
    category: 'avenir',
    categoryLabel: 'Vision & Diversification',
    title: 'Et bien d’autres produits à découvrir',
    subtitle: 'Nouvelles gammes et transformations industrielles en préparation',
    description:
      'Green Hand COOP CA se construit avec une vision large du secteur agroalimentaire. Cette catégorie accueillera nos futures gammes issues de nouvelles transformations agricoles et d’activités industrielles en cours d’élaboration.',
    details: [
      'Nouvelles filières de transformation et valorisation agricole',
      'Élargissement progressif du portefeuille de préparations alimentaires',
      'Ouverture aux collaborations industrielles et commerciales',
    ],
    usageContext: 'Catalogue évolutif · Projets en développement',
    isIllustrative: false,
    isFuture: true,
  },
];

export const QUALITY_COMMITMENTS: QualityCommitment[] = [
  {
    number: '01',
    title: 'Sélection rigoureuse à la source',
    description:
      'La qualité finale d’un produit transformé commence au champ. Green Hand COOP CA privilégie des matières premières agricoles choisies pour leur fraîcheur, leur maturité et leur intégrité.',
  },
  {
    number: '02',
    title: 'Maîtrise de la transformation',
    description:
      'Chaque étape de nettoyage, séchage, mouture ou assemblage est pensée pour préserver les qualités nutritionnelles, la pureté et la richesse aromatique des produits.',
  },
  {
    number: '03',
    title: 'Exigence d’hygiène alimentaire',
    description:
      'Nos orientations industrielles placent la propreté des environnements de travail, le tri soigné et la sécurité alimentaire au cœur de chaque future ligne de production.',
  },
  {
    number: '04',
    title: 'Régularité et respect du consommateur',
    description:
      'Proposer des produits fiables, constants d’un lot à l’autre et conditionnés avec soin afin d’instaurer une confiance durable auprès des foyers et des partenaires.',
  },
];

export const DEVELOPMENT_AXES: DevelopmentAxis[] = [
  {
    id: 'filieres',
    number: '01',
    title: 'Structuration des filières agricoles',
    summary:
      'Consolider un approvisionnement direct, fiable et respectueux de la terre pour sécuriser la qualité dès la récolte.',
    focusPoints: [
      'Valorisation des cultures locales à fort potentiel',
      'Réduction des pertes post-récolte par la transformation',
      'Relations équilibrées avec les producteurs et coopératives',
    ],
  },
  {
    id: 'industrialisation',
    number: '02',
    title: 'Déploiement industriel progressif',
    summary:
      'Mettre en place des outils de transformation modernes et modulables pour accompagner la montée en échelle de nos gammes.',
    focusPoints: [
      'Standardisation des procédés de fabrication',
      'Contrôle rigoureux de la qualité et du conditionnement',
      'Capacité d’accueil de nouvelles lignes de produits',
    ],
  },
  {
    id: 'catalogue',
    number: '03',
    title: 'Élargissement du catalogue alimentaire',
    summary:
      'Compléter les gammes manioc et épices par de nouvelles préparations alimentaires répondant aux usages culinaires contemporains.',
    focusPoints: [
      'Recherche et mise au point de nouvelles recettes d’épices',
      'Diversification des dérivés issus de produits agricoles',
      'Écoute des attentes du marché et des distributeurs',
    ],
  },
  {
    id: 'partenariats',
    number: '04',
    title: 'Partenariats et rayonnement commercial',
    summary:
      'Bâtir un réseau solide de partenaires, de distributeurs et de collaborateurs partageant notre ambition agroalimentaire.',
    focusPoints: [
      'Ouverture aux échanges commerciaux et institutionnels',
      'Déploiement progressif des canaux de distribution',
      'Construction d’une marque de référence reconnue pour son sérieux',
    ],
  },
];
