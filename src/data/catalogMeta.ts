import type { ProductCategory } from '../types/store';

export interface HeroHotspot {
  id: string;
  productId: string;
  xPercent: number;
  yPercent: number;
  label: string;
}

export interface HeroLookbookSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaLabel: string;
  ctaCategory?: ProductCategory | 'All';
  ctaHref: 'catalog' | 'deals';
  accentGradient: string;
  haloGradient: string;
  hotspots: HeroHotspot[];
}

export interface DepartmentCardMeta {
  category: ProductCategory;
  headline: string;
  tagline: string;
  gradientBg: string;
  borderTint: string;
  accentText: string;
  chipBg: string;
  imageUrl: string;
}

export interface ProductReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  title: string;
  body: string;
  verifiedFinish: string;
}

export const HERO_LOOKBOOK_SLIDES: HeroLookbookSlide[] = [
  {
    id: 'slide-winter-atelier',
    eyebrow: 'Winter Flagship Drop · Up to 20% Off',
    title: 'Sculpted objects for luminous daily living.',
    subtitle:
      'Architectural desk instruments, beryllium acoustic hardware, and kiln stoneware curated from four independent design studios.',
    imageUrl: '/src/assets/images/hero_flagship_atelier_1796229090053.jpg',
    ctaLabel: 'Shop the Collection',
    ctaCategory: 'All',
    ctaHref: 'catalog',
    accentGradient: 'from-[#09090B] via-[#3730A3] to-[#BE123C]',
    haloGradient:
      'radial-gradient(circle at 14% 18%, #EEF2FF 0%, #FDF2F8 42%, #FFFBEB 78%, #FFFFFF 100%)',
    hotspots: [
      {
        id: 'hs-headphones',
        productId: 'prod-monolith-headphones',
        xPercent: 30,
        yPercent: 62,
        label: 'Auralis M1 Headphones',
      },
      {
        id: 'hs-lamp',
        productId: 'prod-cantilever-lamp',
        xPercent: 51,
        yPercent: 40,
        label: 'Solis Cantilever Lamp',
      },
      {
        id: 'hs-carafe',
        productId: 'prod-kuro-carafe',
        xPercent: 74,
        yPercent: 64,
        label: 'Kuro Stoneware Carafe',
      },
    ],
  },
  {
    id: 'slide-acoustics',
    eyebrow: 'Auralis Acoustics · Copenhagen',
    title: 'Reference clarity forged in anodized alloy.',
    subtitle:
      'Experience neutral 40mm beryllium headphones, hot-swap tactile keyboards, and solid brass desktop power docks.',
    imageUrl: '/src/assets/images/hero_acoustic_campaign_1796318043627.jpg',
    ctaLabel: 'Explore Audio & Tech',
    ctaCategory: 'Audio & Tech',
    ctaHref: 'catalog',
    accentGradient: 'from-[#09090B] via-[#1D4ED8] to-[#7C3AED]',
    haloGradient:
      'radial-gradient(circle at 12% 20%, #EFF6FF 0%, #E0E7FF 45%, #F5F3FF 80%, #FFFFFF 100%)',
    hotspots: [
      {
        id: 'hs-acoustic-m1',
        productId: 'prod-monolith-headphones',
        xPercent: 52,
        yPercent: 48,
        label: 'Auralis M1 Reference',
      },
    ],
  },
  {
    id: 'slide-ceramics',
    eyebrow: 'Kuro & Tajimi Lab · Gifu, Japan',
    title: 'Volcanic clay meets 0.1g extraction mastery.',
    subtitle:
      'Pair hand-thrown stoneware ceramics with our anodized precision weighing scale and save 10% automatically in your bag.',
    imageUrl: '/src/assets/images/hero_ceramics_campaign_1796318042907.jpg',
    ctaLabel: 'Shop Extraction Sets',
    ctaHref: 'deals',
    accentGradient: 'from-[#09090B] via-[#BE123C] to-[#D97706]',
    haloGradient:
      'radial-gradient(circle at 14% 20%, #FFF1F2 0%, #FEF3C7 48%, #ECFDF5 82%, #FFFFFF 100%)',
    hotspots: [
      {
        id: 'hs-ceramics-carafe',
        productId: 'prod-kuro-carafe',
        xPercent: 50,
        yPercent: 50,
        label: 'Kuro Stoneware Carafe',
      },
      {
        id: 'hs-ceramics-scale',
        productId: 'prod-precision-scale',
        xPercent: 48,
        yPercent: 72,
        label: 'Modulus 0.1g Scale',
      },
    ],
  },
];

export const DEPARTMENT_CARDS: DepartmentCardMeta[] = [
  {
    category: 'Audio & Tech',
    headline: 'Audio & Tech',
    tagline: 'Beryllium headphones, tactile keyboards & GaN docks',
    gradientBg: 'linear-gradient(145deg, #EFF6FF 0%, #DBEAFE 52%, #E0E7FF 100%)',
    borderTint: '#C7D2FE',
    accentText: '#1E3A8A',
    chipBg: '#1D4ED8',
    imageUrl: '/src/assets/images/product_monolith_audio_1796229089738.jpg',
  },
  {
    category: 'Workspace',
    headline: 'Workspace',
    tagline: 'CRI 97 cantilever lighting, merino mats & milled brass',
    gradientBg: 'linear-gradient(145deg, #FFFBEB 0%, #FEF3C7 55%, #FDE68A 100%)',
    borderTint: '#FCD34D',
    accentText: '#92400E',
    chipBg: '#D97706',
    imageUrl: '/src/assets/images/product_desk_lamp_1796229091231.jpg',
  },
  {
    category: 'Homeware',
    headline: 'Homeware',
    tagline: 'Kiln-fired Kyoto ceramics & 0.1g pouring instruments',
    gradientBg: 'linear-gradient(145deg, #ECFDF5 0%, #D1FAE5 55%, #A7F3D0 100%)',
    borderTint: '#6EE7B7',
    accentText: '#065F46',
    chipBg: '#059669',
    imageUrl: '/src/assets/images/product_ceramic_carafe_1796229090352.jpg',
  },
  {
    category: 'Carry & Travel',
    headline: 'Carry & Travel',
    tagline: 'Waxed canvas weekenders, packs & Swiss chronographs',
    gradientBg: 'linear-gradient(145deg, #FFF1F2 0%, #FFE4E6 55%, #FECDD3 100%)',
    borderTint: '#FDA4AF',
    accentText: '#9F1239',
    chipBg: '#E11D48',
    imageUrl: '/src/assets/images/product_weekender_duffel_1796318043924.jpg',
  },
];

export const PRODUCT_PAIRINGS: Record<string, string[]> = {
  'prod-monolith-headphones': ['prod-monolith-dock', 'prod-nomad-keyboard', 'prod-slate-desk-tray'],
  'prod-kuro-carafe': ['prod-precision-scale', 'prod-merino-desk-mat', 'prod-brass-pen-duo'],
  'prod-transit-pack': ['prod-aether-chrono', 'prod-brass-pen-duo', 'prod-weekender-duffel'],
  'prod-cantilever-lamp': ['prod-merino-desk-mat', 'prod-slate-desk-tray', 'prod-nomad-keyboard'],
  'prod-aether-chrono': ['prod-slate-desk-tray', 'prod-weekender-duffel', 'prod-transit-pack'],
  'prod-precision-scale': ['prod-kuro-carafe', 'prod-brass-pen-duo', 'prod-slate-desk-tray'],
  'prod-monolith-dock': ['prod-slate-desk-tray', 'prod-nomad-keyboard', 'prod-cantilever-lamp'],
  'prod-slate-desk-tray': ['prod-brass-pen-duo', 'prod-monolith-dock', 'prod-merino-desk-mat'],
  'prod-nomad-keyboard': ['prod-merino-desk-mat', 'prod-monolith-dock', 'prod-cantilever-lamp'],
  'prod-merino-desk-mat': ['prod-brass-pen-duo', 'prod-cantilever-lamp', 'prod-nomad-keyboard'],
  'prod-weekender-duffel': ['prod-transit-pack', 'prod-aether-chrono', 'prod-monolith-headphones'],
  'prod-brass-pen-duo': ['prod-slate-desk-tray', 'prod-merino-desk-mat', 'prod-cantilever-lamp'],
};

export const PRODUCT_RATINGS: Record<
  string,
  { score: number; count: number; badgeNote?: string }
> = {
  'prod-monolith-headphones': { score: 4.9, count: 142, badgeNote: 'Editor Choice' },
  'prod-kuro-carafe': { score: 4.9, count: 88, badgeNote: 'Small Batch' },
  'prod-transit-pack': { score: 4.8, count: 116 },
  'prod-cantilever-lamp': { score: 4.9, count: 94, badgeNote: 'Studio Favorite' },
  'prod-aether-chrono': { score: 5.0, count: 51, badgeNote: 'Numbered Edition' },
  'prod-precision-scale': { score: 4.8, count: 79 },
  'prod-monolith-dock': { score: 4.7, count: 63 },
  'prod-slate-desk-tray': { score: 4.9, count: 108 },
  'prod-nomad-keyboard': { score: 4.9, count: 67, badgeNote: 'Just Landed' },
  'prod-merino-desk-mat': { score: 4.8, count: 54 },
  'prod-weekender-duffel': { score: 4.9, count: 41, badgeNote: 'Just Landed' },
  'prod-brass-pen-duo': { score: 4.9, count: 83 },
};

export const PRODUCT_REVIEWS: Record<string, ProductReview[]> = {
  default: [
    {
      id: 'rev-1',
      author: 'Rohan Deshmukh',
      location: 'Mumbai',
      rating: 5,
      date: 'Nov 24, 2026',
      title: 'Tactile tolerances feel far above its price bracket',
      body: 'Zero plastic rattle, thoughtful packaging, and effortless dispatch. Immediately elevates the entire desk setup.',
      verifiedFinish: 'Primary Studio Finish',
    },
    {
      id: 'rev-2',
      author: 'Claire Beaumont',
      location: 'Zurich',
      rating: 5,
      date: 'Nov 18, 2026',
      title: 'Ordered one, came back two days later for the matching piece',
      body: 'The brushed finish catches morning daylight cleanly without looking loud. Code EZEE15 made adding a second item a no-brainer.',
      verifiedFinish: 'Studio Standard',
    },
    {
      id: 'rev-3',
      author: 'Devika Nair',
      location: 'Bengaluru',
      rating: 5,
      date: 'Nov 09, 2026',
      title: 'Fast express shipping and solid build quality',
      body: 'Arrived well before schedule with protective linen wrap. You can immediately feel the material weight in hand.',
      verifiedFinish: 'Limited Finish',
    },
  ],
};

export function getProductReviews(productId: string): ProductReview[] {
  return PRODUCT_REVIEWS[productId] ?? PRODUCT_REVIEWS.default;
}
