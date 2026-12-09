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

export const PRODUCT_PAIRINGS: Record<string, string[]> = {
  'prod-mens-overshirt': ['prod-merino-tee', 'prod-court-sneaker', 'prod-aether-chrono'],
  'prod-merino-tee': ['prod-mens-overshirt', 'prod-court-sneaker', 'prod-weekender-duffel'],
  'prod-womens-kurta': ['prod-cedar-parfum', 'prod-kuro-carafe', 'prod-gift-atelier-box'],
  'prod-womens-linen-shirt': ['prod-womens-kurta', 'prod-transit-pack', 'prod-court-sneaker'],
  'prod-court-sneaker': ['prod-mens-overshirt', 'prod-transit-pack', 'prod-weekender-duffel'],
  'prod-weekender-duffel': ['prod-transit-pack', 'prod-court-sneaker', 'prod-aether-chrono'],
  'prod-transit-pack': ['prod-monolith-headphones', 'prod-brass-pen-duo', 'prod-court-sneaker'],
  'prod-monolith-headphones': ['prod-monolith-dock', 'prod-nomad-keyboard', 'prod-slate-desk-tray'],
  'prod-nomad-keyboard': ['prod-merino-desk-mat', 'prod-monolith-dock', 'prod-cantilever-lamp'],
  'prod-monolith-dock': ['prod-slate-desk-tray', 'prod-nomad-keyboard', 'prod-cantilever-lamp'],
  'prod-aether-chrono': ['prod-slate-desk-tray', 'prod-mens-overshirt', 'prod-weekender-duffel'],
  'prod-cantilever-lamp': ['prod-merino-desk-mat', 'prod-slate-desk-tray', 'prod-nomad-keyboard'],
  'prod-slate-desk-tray': ['prod-brass-pen-duo', 'prod-monolith-dock', 'prod-merino-desk-mat'],
  'prod-merino-desk-mat': ['prod-brass-pen-duo', 'prod-cantilever-lamp', 'prod-nomad-keyboard'],
  'prod-brass-pen-duo': ['prod-slate-desk-tray', 'prod-merino-desk-mat', 'prod-gift-atelier-box'],
  'prod-kuro-carafe': ['prod-precision-scale', 'prod-cedar-parfum', 'prod-gift-atelier-box'],
  'prod-precision-scale': ['prod-kuro-carafe', 'prod-slate-desk-tray', 'prod-brass-pen-duo'],
  'prod-cedar-parfum': ['prod-botanical-elixir', 'prod-womens-kurta', 'prod-gift-atelier-box'],
  'prod-botanical-elixir': ['prod-cedar-parfum', 'prod-weekender-duffel', 'prod-gift-atelier-box'],
  'prod-gift-atelier-box': ['prod-brass-pen-duo', 'prod-cedar-parfum', 'prod-kuro-carafe'],
};

export const PRODUCT_REVIEWS: Record<string, ProductReview[]> = {
  default: [
    {
      id: 'rev-1',
      author: 'Rohan Deshmukh',
      location: 'Mumbai',
      rating: 5,
      date: 'Nov 24, 2026',
      title: 'Refined finish and effortless express delivery',
      body: 'Arrived in Bandra within 48 hours with protective linen wrapping. The tactile finish and construction feel built for years of daily use.',
      verifiedFinish: 'Primary Studio Edition',
    },
    {
      id: 'rev-2',
      author: 'Ananya Krishnan',
      location: 'Bengaluru',
      rating: 5,
      date: 'Nov 19, 2026',
      title: 'Came back for a second set after seeing the quality',
      body: 'Zero loose threads or cheap hardware. Applied EZEE15 at checkout and the Spend & Save reward tier unlocked complimentary express shipping automatically.',
      verifiedFinish: 'Studio Standard',
    },
    {
      id: 'rev-3',
      author: 'Kabir Malhotra',
      location: 'New Delhi',
      rating: 4,
      date: 'Nov 11, 2026',
      title: 'Thoughtful proportions and packaging',
      body: 'Looks even richer in daylight than on screen. Customer concierge answered my sizing question in under an hour.',
      verifiedFinish: 'Limited Run',
    },
  ],
};

export function getProductReviews(productId: string): ProductReview[] {
  return PRODUCT_REVIEWS[productId] ?? PRODUCT_REVIEWS.default;
}

export const OCCASION_META = [
  {
    key: 'workday' as const,
    label: 'Workday Reset',
    subtitle: 'Tailored overshirts, tactile keyboards & glare-free lighting',
    paletteBg: '#EEF2FA',
    paletteAccent: '#0B1936',
  },
  {
    key: 'festive' as const,
    label: 'Festive Hosting',
    subtitle: 'Handloom silhouettes, stoneware pour-overs & amber parfum',
    paletteBg: '#FFF1E0',
    paletteAccent: '#C2410C',
  },
  {
    key: 'weekend' as const,
    label: 'Weekend Escape',
    subtitle: 'Waxed canvas duffel bags, court sneakers & chronographs',
    paletteBg: '#FEF9C3',
    paletteAccent: '#9A3412',
  },
  {
    key: 'evening' as const,
    label: 'Evening Edit',
    subtitle: 'Small-batch fragrances, silk-linen sets & statement timepieces',
    paletteBg: '#FFE8EC',
    paletteAccent: '#E11D48',
  },
  {
    key: 'gifting' as const,
    label: 'Thoughtful Gifting',
    subtitle: 'Presentation keepsake boxes & ready-to-gift studio icons',
    paletteBg: '#FFF4ED',
    paletteAccent: '#EA580C',
  },
];
