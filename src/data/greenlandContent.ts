export type ProductCategoryId = 'all' | 'transformation' | 'epices' | 'avenir';
export type GalleryCategoryId = 'all' | 'terroirs' | 'transformation' | 'produits';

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
  image: string;
  imageAlt: string;
  secondaryImage?: string;
  secondaryImageAlt?: string;
  theme: 'forest' | 'cream' | 'obsidian' | 'meadow';
  featured?: boolean;
}

export interface ProcessStep {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  checkpoints: string[];
  image: string;
  imageAlt: string;
}

export interface GalleryItem {
  id: string;
  category: Exclude<GalleryCategoryId, 'all'>;
  categoryLabel: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
  layoutSpan: 'wide' | 'tall' | 'square' | 'feature';
  objectPosition?: string;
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
export const HERO_FIELD_TEAM_IMAGE = '/src/assets/images/hero_africa_agro_1796230372519.jpg';
export const HERO_COMPOSITE_IMAGE = '/src/assets/images/hero_greenhand_prestige_1796385127437.jpg';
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
    category: 'Amont agricole & terroirs',
    title: 'Production et valorisation agricole',
    description:
      'Accompagnement des cultures vivrières et structuration de la collecte afin de sécuriser des matières premières fraîches, saines et régulières.',
    highlights: [
      'Suivi attentif des parcelles et des périodes de récolte',
      'Réduction des pertes après récolte par la valorisation directe',
      'Ancrage coopératif au plus près des producteurs',
    ],
    image: HERO_FIELD_TEAM_IMAGE,
    imageAlt: 'Équipe agricole inspectant les plantations de manioc devant l’unité coopérative',
    theme: 'forest',
    featured: true,
  },
  {
    number: '02',
    category: 'Filière industrielle dédiée',
    title: 'Transformation industrielle du manioc',
    description:
      'Procédés structurés convertissant les racines de manioc en dérivés alimentaires propres, stables et prêts pour les usages domestiques et professionnels.',
    highlights: [
      'Tri, lavage, séchage et mouture rigoureusement encadrés',
      'Finesse et régularité des lots transformés',
      'Conditionnement pensé pour la conservation',
    ],
    image: '/src/assets/images/product_manioc_africa_1796230372517.jpg',
    imageAlt: 'Tubercules de manioc frais accompagnés de farine et dérivés transformés',
    theme: 'cream',
  },
  {
    number: '03',
    category: 'Innovation & diversification',
    title: 'Développement de produits alimentaires et d’ingrédients',
    description:
      'Conception évolutive de préparations culinaires, d’aides alimentaires et de nouvelles filières industrielles adaptées aux besoins quotidiens.',
    highlights: [
      'Ateliers de formulation et d’assemblage alimentaire',
      'Exigence d’hygiène et de traçabilité des ingrédients',
      'Ouverture progressive vers de nouvelles gammes',
    ],
    image: ABOUT_IMAGE,
    imageAlt: 'Spécialistes en atelier de tri et de préparation agroalimentaire',
    theme: 'obsidian',
  },
  {
    number: '04',
    category: 'Assaisonnements dédiés',
    title: 'Épices et préparations pour poulets et poissons',
    description:
      'Création de mélanges aromatiques équilibrés formulés spécifiquement pour sublimer les volailles, les poissons grillés ou en sauce et les recettes du quotidien.',
    highlights: [
      'Épices et marinades sèches dédiées aux poulets',
      'Préparations herbacées fines adaptées aux poissons',
      'Autres mélanges d’épices et aides culinaires complémentaires',
    ],
    image: '/src/assets/images/product_poulet_africa_1796230372367.jpg',
    imageAlt: 'Assortiment d’épices et aromates pour volailles avec mortier en bois',
    secondaryImage: '/src/assets/images/product_poisson_africa_1796230373498.jpg',
    secondaryImageAlt: 'Mélange d’épices vertes et herbes aromatiques pour poissons',
    theme: 'meadow',
    featured: true,
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    id: 'production',
    number: '01',
    title: 'Production agricole',
    subtitle: 'Cultures & terroirs',
    description:
      'Tout commence au champ avec la culture et l’accompagnement de matières premières agricoles adaptées aux terroirs locaux, dans le respect des cycles naturels de maturation.',
    checkpoints: [
      'Plantations suivies en lien direct avec les cultivateurs',
      'Récoltes planifiées à maturité optimale',
    ],
    image: HERO_IMAGE,
    imageAlt: 'Vue aérienne des parcelles agricoles verdoyantes au lever du jour',
  },
  {
    id: 'collecte',
    number: '02',
    title: 'Collecte et sélection des matières premières',
    subtitle: 'Tri à la source',
    description:
      'Les récoltes sont regroupées, inspectées visuellement et triées selon des critères stricts de fraîcheur et d’intégrité avant leur entrée en atelier.',
    checkpoints: [
      'Écartement des racines ou aromates non conformes',
      'Acheminement rapide pour préserver la qualité naturelle',
    ],
    image: HERO_FIELD_TEAM_IMAGE,
    imageAlt: 'Équipe de terrain sélectionnant les plants et récoltes dans la plantation',
  },
  {
    id: 'transformation',
    number: '03',
    title: 'Transformation',
    subtitle: 'Procédés structurés',
    description:
      'En atelier, les matières agricoles passent par des étapes maîtrisées de nettoyage, préparation, séchage, mouture ou assemblage aromatique.',
    checkpoints: [
      'Transformation du manioc en farines et dérivés homogènes',
      'Dosage précis des épices pour poulets, poissons et préparations',
    ],
    image: ABOUT_IMAGE,
    imageAlt: 'Équipe en tenue hygiénique sur la ligne de tri et transformation',
  },
  {
    id: 'qualite',
    number: '04',
    title: 'Contrôle qualité',
    subtitle: 'Hygiène & régularité',
    description:
      'Chaque lot fait l’objet d’une vérification attentive portant sur la propreté, la granulométrie, le profil aromatique et le bon état du conditionnement.',
    checkpoints: [
      'Respect des exigences d’hygiène alimentaire sur toute la ligne',
      'Constance gustative et stabilité des préparations d’un lot à l’autre',
    ],
    image: '/src/assets/images/product_manioc_africa_1796230372517.jpg',
    imageAlt: 'Contrôle visuel de la farine de manioc et des dérivés prêts à être conditionnés',
  },
  {
    id: 'commercialisation',
    number: '05',
    title: 'Valorisation et commercialisation',
    subtitle: 'Offre alimentaire & marchés',
    description:
      'Les gammes finies sont mises à disposition des foyers, des acteurs de la restauration et des partenaires distributeurs, tout en préparant de nouvelles filières.',
    checkpoints: [
      'Gammes dédiées au manioc, aux épices volailles, poissons et préparations',
      'Déploiement progressif vers de nouveaux marchés et partenariats',
    ],
    image: '/src/assets/images/product_autres_africa_1796230372565.jpg',
    imageAlt: 'Bocaux et préparations d’épices prêts pour la valorisation commerciale',
  },
];

export const GALLERY_FILTERS: { id: GalleryCategoryId; label: string }[] = [
  { id: 'all', label: 'Toute la galerie' },
  { id: 'terroirs', label: 'Cultures & Terroirs' },
  { id: 'transformation', label: 'Atelier & Équipes' },
  { id: 'produits', label: 'Matières & Gammes' },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-vallee',
    category: 'terroirs',
    categoryLabel: 'Cultures & Terroirs',
    title: 'Plantations agricoles et pavillon coopératif',
    caption: 'Parcelles cultivées en courbes de niveau au cœur de nos terroirs.',
    image: HERO_IMAGE,
    alt: 'Grandes plantations agricoles verdoyantes au soleil levant',
    layoutSpan: 'wide',
    objectPosition: 'center center',
  },
  {
    id: 'gal-atelier',
    category: 'transformation',
    categoryLabel: 'Atelier & Équipes',
    title: 'Unité de tri et de transformation agroalimentaire',
    caption: 'Préparation soignée des racines de manioc et des ingrédients aromatiques.',
    image: ABOUT_IMAGE,
    alt: 'Opératrices en blouse blanche dans l’atelier de transformation',
    layoutSpan: 'tall',
    objectPosition: 'center center',
  },
  {
    id: 'gal-equipe-champ',
    category: 'terroirs',
    categoryLabel: 'Cultures & Terroirs',
    title: 'Suivi agronomique des parcelles de manioc',
    caption: 'Inspection directe des cultures avant collecte et acheminement.',
    image: HERO_FIELD_TEAM_IMAGE,
    alt: 'Producteurs et techniciens agricoles dans les champs de manioc',
    layoutSpan: 'feature',
    objectPosition: 'center center',
  },
  {
    id: 'gal-manioc',
    category: 'produits',
    categoryLabel: 'Matières & Gammes',
    title: 'Manioc frais, farine fine et semoule dorée',
    caption: 'Matière première agricole valorisée en produits dérivés polyvalents.',
    image: '/src/assets/images/product_manioc_africa_1796230372517.jpg',
    alt: 'Racines de manioc et bols de farine et dérivés transformés',
    layoutSpan: 'square',
  },
  {
    id: 'gal-poulet',
    category: 'produits',
    categoryLabel: 'Matières & Gammes',
    title: 'Épices et aromates pour volailles',
    caption: 'Curcuma, poivres, herbes et éclats d’ail sélectionnés pour poulets.',
    image: '/src/assets/images/product_poulet_africa_1796230372367.jpg',
    alt: 'Épices colorées et mortier en bois pour l’assaisonnement du poulet',
    layoutSpan: 'square',
  },
  {
    id: 'gal-poisson',
    category: 'produits',
    categoryLabel: 'Matières & Gammes',
    title: 'Assemblages aromatiques pour poissons',
    caption: 'Graines parfumées et notes herbacées adaptées aux poissons grillés ou en sauce.',
    image: '/src/assets/images/product_poisson_africa_1796230373498.jpg',
    alt: 'Bols en céramique verte garnis d’épices et herbes pour poissons',
    layoutSpan: 'square',
  },
  {
    id: 'gal-producteur',
    category: 'transformation',
    categoryLabel: 'Atelier & Équipes',
    title: 'Engagement des producteurs partenaires',
    caption: 'Des visages engagés pour la qualité dès la récolte.',
    image: FARMER_MALE_IMAGE,
    alt: 'Cultivateur partenaire de GREEN HAND COOP CA dans les plantations',
    layoutSpan: 'tall',
    objectPosition: 'center top',
  },
  {
    id: 'gal-productrice',
    category: 'terroirs',
    categoryLabel: 'Cultures & Terroirs',
    title: 'Contrôle des cultures sur le terrain',
    caption: 'Savoir-faire agricole attentif à la vigueur des jeunes plants.',
    image: FARMER_FEMALE_IMAGE,
    alt: 'Cultivatrice souriante inspectant les feuilles en plantation',
    layoutSpan: 'tall',
    objectPosition: 'center top',
  },
  {
    id: 'gal-autres',
    category: 'produits',
    categoryLabel: 'Matières & Gammes',
    title: 'Autres préparations et mélanges culinaires',
    caption: 'Bocaux d’épices naturelles et compositions culinaires variées.',
    image: '/src/assets/images/product_autres_africa_1796230372565.jpg',
    alt: 'Assortiment de bocaux d’épices et préparations alimentaires',
    layoutSpan: 'wide',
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
