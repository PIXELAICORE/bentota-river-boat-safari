import { THEME } from '@/lib/theme';

// ── Legacy types (kept for backward compat with existing components) ────────
export type RoutePath = '/' | '/our-safari' | '/gallery' | '/contact';

export interface HeroSlide {
  id: string;
  image: string;
  alt: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaTarget: RoutePath;
}

export interface RouteStop {
  step: string;
  title: string;
  timing: string;
  description: string;
  wildlifeNote: string;
  image: string;
  imageAlt: string;
}

export interface WildlifeSpecies {
  commonName: string;
  scientificName: string;
  habitat: string;
  bestTime: string;
  notes: string;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  category: 'Mangroves' | 'Wildlife' | 'Culture' | 'River & Sunset';
  location: string;
  timeOfDay: string;
  caption: string;
  image: string;
  alt: string;
  featured?: boolean;
}

export interface GuestReview {
  id: string;
  guestName: string;
  origin: string;
  tourTaken: string;
  quote: string;
}

// ── New SafariPackage (tiered group pricing) ─────────────────────────────────
export interface SafariPackage {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  duration: string;
  image: string;
  imageAlt: string;
  /** Per-guest price tiers: [1 guest, 2, 3, 4] */
  tiers: [number, number, number, number];
  /** Price per additional guest beyond 4 */
  extraGuestUsd: number;
  /** Maximum guests on one private boat */
  maxGuests: number;
  highlights: string[];
  departureWindows: string;
  // ── Legacy aliases (so existing components still compile) ─────────────
  /** Alias for tiers[0] — price for a single guest */
  baseBoatRateUsd: number;
  /** Alias for maxGuests */
  maxGuestsIncluded: number;
  /** Alias for slug */
  index: string;
  /** Alias for description */
  summary: string;
}

export const SAFARI_PACKAGES: SafariPackage[] = [
  {
    id: 'scenic-mangrove-cruise',
    slug: 'express',
    name: 'Scenic Mangrove Cruise',
    tagline: '1 Hour — Express',
    description:
      'A quick, thrilling taste of the Bentota River. Glide through the first mangrove channel, spot kingfishers and water monitors, and cruise back along the palm-lined estuary — perfect for early arrivals or short visits.',
    duration: '1 Hour',
    image: '/images/package-1-express.jpg',
    imageAlt: 'Speedboat gliding through the entrance of the Bentota mangrove forest',
    tiers: [30, 36, 42, 44],
    extraGuestUsd: 8,
    maxGuests: 8,
    baseBoatRateUsd: 30,
    maxGuestsIncluded: 4,
    index: '01',
    summary:
      'A quick, thrilling taste of the Bentota River — perfect for early arrivals or short visits.',
    highlights: [
      'Compact mangrove tunnel entry',
      'Estuary kingfisher & monitor spotting',
      'Available 6:00 AM – 5:00 PM',
    ],
    departureWindows: '6:00 / 7:00 / 8:00 / 9:00 / 10:00 / 11:00 / 12:00 / 13:00 / 14:00 / 15:00 / 16:00 / 17:00',
  },
  {
    id: 'mangrove-wildlife-safari',
    slug: 'classic',
    name: 'Mangrove & Wildlife Safari',
    tagline: '2 Hours — Recommended',
    description:
      'Our most popular charter. Journey deep into the mangrove tunnels, drift past crocodile bends and langur canopies, then explore the village fishing shore and cinnamon islet.',
    duration: '2 Hours',
    image: '/images/package-2-classic.jpg',
    imageAlt: 'Traditional safari boat entering a dense shaded mangrove tunnel',
    tiers: [40, 48, 54, 60],
    extraGuestUsd: 10,
    maxGuests: 8,
    baseBoatRateUsd: 40,
    maxGuestsIncluded: 4,
    index: '02',
    summary:
      'Our most popular charter — mangrove tunnels, wildlife bends, village fishing and cinnamon island.',
    highlights: [
      'Full mangrove tunnel circuit',
      'Crocodile & water monitor wildlife bends',
      'Village fishing + cinnamon island visit',
      'Optional fish spa stop',
    ],
    departureWindows: '6:00 / 8:00 / 10:00 / 13:00 / 15:00',
  },
  {
    id: 'sunset-river-island',
    slug: 'sunset',
    name: 'Sunset & River Island Expedition',
    tagline: '3 Hours — Extended',
    description:
      'The full Bentota experience — upper mangroves, wildlife bends, traditional fishing, cinnamon island, and a golden-hour estuary return. Ideal for photographers and nature lovers.',
    duration: '3 Hours',
    image: '/images/package-3-sunset.jpg',
    imageAlt: 'Golden sunset reflecting across the wide Bentota River estuary',
    tiers: [65, 75, 85, 95],
    extraGuestUsd: 12,
    maxGuests: 8,
    baseBoatRateUsd: 65,
    maxGuestsIncluded: 4,
    index: '03',
    summary:
      'The full Bentota experience — upper mangroves, wildlife, cinnamon island, and golden-hour sunset.',
    highlights: [
      'Upper & lower river circuit',
      'Live cinnamon peeling demonstration',
      'Golden-hour estuary & sunset cruise',
      'Chilled king coconut or Ceylon tea onboard',
    ],
    departureWindows: '6:00 / 9:00 / 13:30',
  },
];

/** Return price for a given package and number of paying guests (age 5+). */
export function groupTotalUsd(pkg: SafariPackage, payingGuests: number): number {
  if (payingGuests <= 0) return 0;
  if (payingGuests <= 4) return pkg.tiers[payingGuests - 1];
  return pkg.tiers[3] + (payingGuests - 4) * pkg.extraGuestUsd;
}

/** Per-person breakdown for display */
export function perPersonUsd(pkg: SafariPackage, payingGuests: number): number {
  const total = groupTotalUsd(pkg, payingGuests);
  return payingGuests > 0 ? Math.round(total / payingGuests) : 0;
}

// ── Legacy exports (used by existing components) ─────────────────────────────

export const SITE_CONFIG = {
  brandName: 'Bentota River Safari',
  legalName: 'Bentota River Boat Safari',
  tagline: 'Explore the Beauty of Bentota River · Aluthgama & Bentota, Sri Lanka',
  locationShort: 'Bentota River Pier, Aluthgama / Bentota, Sri Lanka',
  coordinates: '6.4258° N, 79.9986° E',
  phoneDisplay: '+94 77 962 5556',
  phoneHref: 'tel:+94779625556',
  whatsappNumber: '94779625556',
  email: 'info@bentotariverboatsafari.com',
  operatingHours: 'Daily, 06:00 AM – 04:00 PM (Sunset Charters till 06:15 PM)',
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'morning-glide',
    image: '/images/hero-banner.jpg',
    alt: 'Bentota River Safari boat gliding through calm mangrove waterways',
    kicker: 'Bentota River · Aluthgama, Sri Lanka',
    title: 'Explore the Beauty of Bentota River',
    subtitle:
      'Glide through calm tropical waterways, dense mangrove forests, and serene village riverbanks on a private boat safari for up to 8 guests.',
    ctaLabel: 'Book Private Safari',
    ctaTarget: '/contact',
  },
  {
    id: 'mangrove-cathedral',
    image: '/images/hero-banner.jpg',
    alt: 'View from the bow of a river boat entering mangrove forest',
    kicker: 'Mangrove Forests & Wildlife · 06:00 AM – 04:00 PM',
    title: 'Cruise Through Enchanting Mangrove Tunnels',
    subtitle:
      'Step aboard a comfortable motorboat and wind beneath shaded aerial roots where kingfishers, water monitors, crocodiles, and monkeys thrive.',
    ctaLabel: 'Explore Our Boat Safari',
    ctaTarget: '/our-safari',
  },
  {
    id: 'estuary-sunset',
    image: '/images/hero-banner.jpg',
    alt: 'Golden hour sunset reflecting across the wide Bentota River estuary',
    kicker: 'Southwest Coast Waterway · Private & Small Group',
    title: 'Nature, Village Life & Sunset Views',
    subtitle:
      'Witness traditional river fishing, visit local cinnamon islets, and finish with a calm estuary sunset cruise.',
    ctaLabel: 'View Safari Gallery',
    ctaTarget: '/gallery',
  },
];

export const KEY_METRICS = [
  { value: '1–3 Hours', label: 'Flexible Safari Duration', detail: 'Private motorboat charters tailored to you' },
  { value: '06:00–17:00', label: 'Daily Departure Window', detail: 'Morning wildlife to golden sunset cruises' },
  { value: 'Max 8 Guests', label: 'Intimate Boat Capacity', detail: 'Shaded seating & life jackets for everyone' },
  { value: '65+ Species', label: 'Riverine Wildlife', detail: 'Water monitors, crocodiles, birds & langurs' },
];

export const ROUTE_STOPS: RouteStop[] = [
  { step: '01', title: 'Bentota / Aluthgama Departure Pier', timing: '00:00 · Welcome Aboard', description: 'Receive a warm welcome at our riverside jetty. Board a clean, shaded motorboat equipped with marine life jackets.', wildlifeNote: 'White-bellied sea eagles often circle above the palm-lined main channel.', image: '/images/hero-banner.jpg', imageAlt: 'Safari boat at the Bentota riverside jetty' },
  { step: '02', title: 'Enchanting Mangrove Forest Tunnels', timing: '00:25 · Narrow Shaded Channels', description: 'Glide quietly under natural archways of dense mangrove branches and aerial roots.', wildlifeNote: 'Stork-billed Kingfishers and mangrove crabs clinging to mossy roots.', image: '/images/package-2-classic.jpg', imageAlt: 'Boat bow entering a shaded mangrove forest tunnel' },
  { step: '03', title: 'Biodiversity & Crocodile Bends', timing: '01:05 · Wildlife Observation', description: 'The skipper slows along quiet sun-dappled mudbanks where water monitors and macaques gather.', wildlifeNote: 'Juvenile estuarine crocodiles bask along remote upper reed beds.', image: '/images/gallery-1.jpg', imageAlt: 'Water monitor on a mangrove branch' },
  { step: '04', title: 'Village Life, Cinnamon Island & Fish Spa', timing: '01:45 · Cultural Stop', description: 'Watch traditional cast-net fishermen, step ashore for Ceylon cinnamon peeling, and enjoy an optional riverside fish spa.', wildlifeNote: 'Purple-faced langurs feed in riverside breadfruit and jackfruit trees.', image: '/images/package-3-sunset.jpg', imageAlt: 'Hand-peeling Ceylon cinnamon on a river islet' },
  { step: '05', title: 'Open Lagoon & Estuary Return', timing: '02:35 · Scenic Return', description: 'Cruise back across the broad Bentota River lagoon where lush islets frame the southwest coastline.', wildlifeNote: 'Little egrets and pond herons skim the shallows on the return leg.', image: '/images/hero-banner.jpg', imageAlt: 'Bentota River winding past mangrove islands' },
];

export const WILDLIFE_GUIDE: WildlifeSpecies[] = [
  { commonName: 'Estuarine & Mugger Crocodiles', scientificName: 'Crocodylus porosus', habitat: 'Quiet sun-warmed riverbanks & reed beds', bestTime: '06:30 – 10:30', notes: 'Frequently seen resting motionless on rocky outcrops.' },
  { commonName: 'Asian Water Monitor', scientificName: 'Varanus salvator', habitat: 'Mangrove mudbanks & overhanging branches', bestTime: '08:00 – 12:30', notes: 'Large native river lizards spotted basking or gliding across channels.' },
  { commonName: 'Stork-billed Kingfisher', scientificName: 'Pelargopsis capensis', habitat: 'Shaded mangrove overhangs', bestTime: '06:00 – 09:30', notes: 'Bright crimson beak and turquoise wings perched above tidal eddies.' },
  { commonName: 'Brahminy Kite', scientificName: 'Haliastur indus', habitat: 'Estuary canopy & palms', bestTime: 'All day', notes: 'Chestnut plumage and crisp white head gliding over open water.' },
  { commonName: 'Purple-faced Langur & Macaques', scientificName: 'Semnopithecus vetulus', habitat: 'Tall riverbank canopy trees', bestTime: '06:30 – 09:30 & 15:30', notes: 'Playful troops leaping among fruiting trees along the village banks.' },
  { commonName: 'Indian Flying Fox', scientificName: 'Pteropus medius', habitat: 'Mangrove island roosts', bestTime: '16:00 – 18:00', notes: 'Colonies hanging in tall river figs before soaring across the evening sky.' },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  { id: 'photo-1', title: 'Gliding Along the Bentota River', category: 'River & Sunset', location: 'Lower Bentota River', timeOfDay: '07:15 AM', caption: 'Calm glassy water framed by coconut palms on a peaceful morning departure.', image: '/images/gallery-1.jpg', alt: 'Shaded boat cruising peacefully along the palm-lined Bentota River', featured: true },
  { id: 'photo-2', title: 'Through the Mangrove Forest', category: 'Mangroves', location: 'Bentota Mangrove Creek', timeOfDay: '08:05 AM', caption: 'Cruising directly beneath arching mangrove roots and golden canopy light.', image: '/images/gallery-2.jpg', alt: 'Boat bow entering a shaded mangrove forest tunnel with golden sunbeams' },
  { id: 'photo-3', title: 'Kingfisher & Basking Water Monitor', category: 'Wildlife', location: 'Upper Wildlife Bend', timeOfDay: '08:40 AM', caption: 'Rich biodiversity along every turn — colorful kingfishers and giant river monitors.', image: '/images/gallery-3.jpg', alt: 'Stork-billed Kingfisher perched over calm water beside a basking water monitor' },
  { id: 'photo-4', title: 'Cinnamon Island & Village Craft', category: 'Culture', location: 'Bentota River Islet', timeOfDay: '09:30 AM', caption: 'Authentic village life and traditional Ceylon cinnamon along the river.', image: '/images/gallery-4.jpg', alt: 'Artisan hands peeling golden Ceylon cinnamon quills on a woven mat' },
  { id: 'photo-5', title: 'Mangrove Islets & Southwest Coast', category: 'Mangroves', location: 'Aluthgama Lagoon', timeOfDay: '07:50 AM', caption: 'Aerial landscape of winding green Bentota River islets beside the golden Sri Lankan coastline.', image: '/images/gallery-5.jpg', alt: 'Aerial view of winding green Bentota River islets beside the golden coast' },
  { id: 'photo-6', title: 'Golden Estuary Twilight', category: 'River & Sunset', location: 'Bentota River Mouth', timeOfDay: '05:55 PM', caption: 'Serene evening reflections across the open lagoon as the river winds down.', image: '/images/gallery-6.jpg', alt: 'Serene sunset reflection over the calm Bentota River estuary with palm silhouettes', featured: true },
];

export const GUEST_REVIEWS: GuestReview[] = [
  { id: 'rev-1', guestName: 'Hannah & Thomas Lindqvist', origin: 'Stockholm, Sweden', tourTaken: '3-Hour Grand River & Village Safari', quote: 'We booked the morning boat and had the mangrove tunnels completely to ourselves. Our skipper slowed right down so we could photograph crocodiles, water monitors, and kingfishers up close.' },
  { id: 'rev-2', guestName: 'Dr. Kavitha Perera', origin: 'Colombo, Sri Lanka', tourTaken: 'Classic Mangrove & Wildlife Cruise', quote: 'Spotlessly clean motorboats, friendly local captain, and a wonderfully calm journey. The kids loved the fish spa stop and seeing monkeys in the riverside trees.' },
  { id: 'rev-3', guestName: 'Martin Gallagher', origin: 'Melbourne, Australia', tourTaken: '4:00 PM Estuary Sunset Charter', quote: 'Watching the sunset reflect across the Bentota River after drifting through the mangroves was unforgettable. Easy WhatsApp booking and zero hassle.' },
];

export const TIME_SLOTS = [
  '06:00 AM Early Bird',
  '08:30 AM Morning Wildlife',
  '11:00 AM Midday Mangroves',
  '02:00 PM Afternoon Safari',
  '04:00 PM Sunset Cruise',
];

export interface BookingData {
  packageId: string;
  date: string;
  timeSlot?: string;
  adults: number;
  children: number;
  infants: number;
  fullName: string;
  phone: string;
  email?: string;
  hotelPickup?: string;
}
