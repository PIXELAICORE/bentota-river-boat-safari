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

export interface SafariPackage {
  id: string;
  index: string;
  name: string;
  duration: string;
  departureWindows: string;
  baseBoatRateUsd: number;
  maxGuestsIncluded: number;
  extraGuestUsd: number;
  summary: string;
  highlights: string[];
  image: string;
  imageAlt: string;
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

export const SITE_CONFIG = {
  brandName: 'Bentota River Safari',
  legalName: 'Bentota River Boat Safari',
  tagline: 'Explore the Beauty of Bentota River · Aluthgama & Bentota, Sri Lanka',
  locationShort: 'Bentota River Pier, Aluthgama / Bentota, Sri Lanka',
  coordinates: '6.4258° N, 79.9986° E',
  phoneDisplay: '+94 77 962 5556',
  phoneHref: 'tel:+94779625556',
  whatsappNumber: '94779625556',
  email: 'info@bentotariverboatsafari.lk',
  operatingHours: 'Daily, 06:00 AM – 04:00 PM (Sunset Charters till 06:15 PM)',
  /**
   * ── ORDER / INVOICE SETTINGS ──────────────────────────────────────────
   * Update these to your real details before going live:
   *  - lkrRatePerUsd : current USD → LKR rate used for invoice totals
   *  - bank          : your receiving account for payment slips
   */
  lkrRatePerUsd: 300,
  bank: {
    name: 'Commercial Bank',
    branch: 'Bentota',
    accountNo: '0000000000',
    accountName: 'YOUR ACCOUNT NAME',
    currency: 'LKR',
  },
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'morning-glide',
    image: '/images/bentota-river-safari-2.jpg',
    alt: 'Shaded safari boat gliding smoothly across the calm green Bentota River lined with coconut palms',
    kicker: 'Bentota River · Aluthgama, Sri Lanka',
    title: 'Explore the Beauty of Bentota River',
    subtitle:
      'Glide through calm tropical waterways, dense mangrove forests, and serene village riverbanks on a private 2–3 hour guided boat safari for up to 8 guests.',
    ctaLabel: 'Book Private Safari',
    ctaTarget: '/contact',
  },
  {
    id: 'mangrove-cathedral',
    image: '/images/through-mangrove-forest-1.jpg',
    alt: 'View from the bow of a river boat entering an overarching emerald mangrove tunnel with golden sunlight filtering through roots',
    kicker: 'Mangrove Forests & Wildlife · 06:00 AM – 04:00 PM',
    title: 'Cruise Through Enchanting Mangrove Tunnels',
    subtitle:
      'Step aboard a comfortable motorboat and wind beneath shaded aerial roots where kingfishers, water monitors, crocodiles, and monkeys thrive in their natural habitat.',
    ctaLabel: 'Explore Our Boat Safari',
    ctaTarget: '/our-safari',
  },
  {
    id: 'estuary-sunset',
    image: '/images/bentota-river-safari.jpg',
    alt: 'Golden hour sunset reflecting across the wide Bentota River estuary framed by palm silhouettes and a distant skiff',
    kicker: 'Southwest Coast Waterway · Private & Small Group',
    title: 'Nature, Village Life & Optional Fish Spa',
    subtitle:
      'Witness traditional river fishing, visit local cinnamon islets, and finish with an optional riverside fish spa or calm estuary sunset cruise.',
    ctaLabel: 'View Safari Gallery',
    ctaTarget: '/gallery',
  },
];

export const KEY_METRICS = [
  {
    value: '2–3 Hours',
    label: 'Guided Safari Duration',
    detail: 'Unhurried private motorboat charters',
  },
  {
    value: '06:00–16:00',
    label: 'Daily Departure Window',
    detail: 'Morning wildlife to golden afternoon cruises',
  },
  {
    value: 'Max 8 Guests',
    label: 'Intimate Boat Capacity',
    detail: 'Shaded seating & life jackets for every guest',
  },
  {
    value: '65+ Species',
    label: 'Riverine Wildlife',
    detail: 'Water monitors, crocodiles, birds & langurs',
  },
];

export const SAFARI_PACKAGES: SafariPackage[] = [
  {
    id: 'mangrove-discovery',
    index: '01',
    name: 'Classic Bentota Mangrove & Wildlife Cruise',
    duration: '2 Hours',
    departureWindows: '06:30 / 09:30 / 14:30',
    baseBoatRateUsd: 45,
    maxGuestsIncluded: 4,
    extraGuestUsd: 10,
    summary:
      'A peaceful 2-hour journey through dense mangrove tunnels, calm lagoons, and sunlit riverbanks ideal for spotting water monitors, kingfishers, and monkeys.',
    highlights: [
      'Private comfortable motorboat (up to 8 guests)',
      'Deep passage through shaded mangrove forests',
      'Water monitor, crocodile & birdwatching bends',
      'Optional riverside fish spa stop',
    ],
    image: '/images/through-mangrove-forest-1.jpg',
    imageAlt: 'Shaded safari boat entering a dense green mangrove forest tunnel on the Bentota River',
  },
  {
    id: 'grand-cinnamon-expedition',
    index: '02',
    name: 'Grand Bentota River & Village Life Safari',
    duration: '3 Hours',
    departureWindows: '06:00 / 09:00 / 13:30',
    baseBoatRateUsd: 65,
    maxGuestsIncluded: 4,
    extraGuestUsd: 12,
    summary:
      'Our complete 3-hour Bentota River experience combining upper mangrove wildlife channels, traditional fishing activities, and a Ceylon cinnamon island visit.',
    highlights: [
      'Full upper & lower Bentota River circuit',
      'Traditional riverbank fishing & village sights',
      'Live Ceylon cinnamon peeling island visit',
      'Optional natural river fish spa experience',
    ],
    image: '/images/bentota-river-safari-6.jpg',
    imageAlt: 'Traditional Sri Lankan artisan hand-peeling fresh Ceylon cinnamon bark on a woven mat',
  },
  {
    id: 'golden-hour-estuary',
    index: '03',
    name: 'Late Afternoon & Estuary Sunset Cruise',
    duration: '2 Hours',
    departureWindows: '16:00 Daily',
    baseBoatRateUsd: 55,
    maxGuestsIncluded: 4,
    extraGuestUsd: 10,
    summary:
      'Timed for golden light and photographers, drifting past mangrove islets as river birds return to roost and the estuary mirrors tropical dusk.',
    highlights: [
      'Calm afternoon cruise from 4:00 PM',
      'Golden-hour lighting across Bentota Lagoon',
      'Flying fox dusk emergence & bird roosts',
      'Chilled king coconut or Ceylon tea onboard',
    ],
    image: '/images/bentota-river-safari.jpg',
    imageAlt: 'Amber and teal twilight sunset over the tranquil Bentota River estuary',
  },
];

export const ROUTE_STOPS: RouteStop[] = [
  {
    step: '01',
    title: 'Bentota / Aluthgama Departure Pier',
    timing: '00:00 · Welcome Aboard',
    description:
      'Receive a warm welcome at our Bentota riverside jetty as you board a clean, shaded motorboat equipped with marine life jackets for adults and children.',
    wildlifeNote: 'White-bellied sea eagles often circle high above the palm-lined main channel.',
    image: '/images/bentota-river-safari-2.jpg',
    imageAlt: 'Safari boat cruising past lush palm-lined banks on the Bentota River',
  },
  {
    step: '02',
    title: 'Enchanting Mangrove Forest Tunnels',
    timing: '00:25 · Narrow Shaded Channels',
    description:
      'Leave the open water and glide quietly under natural archways of dense mangrove branches and aerial roots—one of the most photographed habitats in Bentota.',
    wildlifeNote: 'Spot vivid Stork-billed Kingfishers and mangrove crabs clinging to mossy roots.',
    image: '/images/through-mangrove-forest-1.jpg',
    imageAlt: 'Interlocking mangrove tree branches forming a quiet shaded river tunnel',
  },
  {
    step: '03',
    title: 'Biodiversity & Crocodile Bends',
    timing: '01:05 · Wildlife Observation Drift',
    description:
      'Your skipper slows the engine along quiet sun-dappled mudbanks and fallen trunks where Asian water monitors, crocodiles, and playful macaques gather.',
    wildlifeNote: 'Juvenile estuarine crocodiles bask calmly along remote upper reed beds.',
    image: '/images/caption-6.jpg',
    imageAlt: 'Stork-billed Kingfisher perched on a mangrove branch near a basking water monitor',
  },
  {
    step: '04',
    title: 'Village Life, Cinnamon Island & Fish Spa',
    timing: '01:45 · Cultural & Relaxation Stop',
    description:
      'Watch traditional cast-net fishermen at work, step ashore to see Ceylon cinnamon peeled by hand, and enjoy an optional natural riverside fish spa.',
    wildlifeNote: 'Purple-faced langurs frequently feed in the riverside breadfruit and jackfruit trees.',
    image: '/images/bentota-river-safari-6.jpg',
    imageAlt: 'Hand-peeling golden Ceylon cinnamon quills on a Bentota river island',
  },
  {
    step: '05',
    title: 'Open Lagoon & Estuary Return',
    timing: '02:35 · Scenic Return Loop',
    description:
      'Cruise smoothly back across the broad Bentota River lagoon where lush islets frame the southwest coastline before returning comfortably to the pier.',
    wildlifeNote: 'Flocks of little egrets and pond herons skim the shallows on the return leg.',
    image: '/images/Bentota_river.jpg',
    imageAlt: 'Sweeping bend of the Bentota River winding past mangrove islands toward the coast',
  },
];

export const WILDLIFE_GUIDE: WildlifeSpecies[] = [
  {
    commonName: 'Estuarine & Mugger Crocodiles',
    scientificName: 'Crocodylus porosus',
    habitat: 'Quiet sun-warmed riverbanks & reed beds',
    bestTime: '06:30 – 10:30',
    notes: 'Frequently seen resting motionless on rocky outcrops and fallen riverside logs.',
  },
  {
    commonName: 'Asian Water Monitor',
    scientificName: 'Varanus salvator',
    habitat: 'Mangrove mudbanks & overhanging branches',
    bestTime: '08:00 – 12:30',
    notes: 'Large native river lizards spotted basking or gliding silently across channels.',
  },
  {
    commonName: 'Stork-billed Kingfisher',
    scientificName: 'Pelargopsis capensis',
    habitat: 'Shaded mangrove overhangs',
    bestTime: '06:00 – 09:30',
    notes: 'Bright crimson beak and turquoise wings perched directly above tidal eddies.',
  },
  {
    commonName: 'Brahminy Kite',
    scientificName: 'Haliastur indus',
    habitat: 'Estuary canopy & palms',
    bestTime: 'All day',
    notes: 'Chestnut plumage and crisp white head gliding gracefully over open water.',
  },
  {
    commonName: 'Purple-faced Langur & Macaques',
    scientificName: 'Semnopithecus vetulus',
    habitat: 'Tall riverbank canopy trees',
    bestTime: '06:30 – 09:30 & 15:30',
    notes: 'Playful troops of monkeys leaping among fruiting trees along the village banks.',
  },
  {
    commonName: 'Indian Flying Fox',
    scientificName: 'Pteropus medius',
    habitat: 'Mangrove island roosts',
    bestTime: '16:00 – 18:00',
    notes: 'Colonies hanging in tall river figs before soaring across the evening sky.',
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'photo-1',
    title: 'Gliding Along the Bentota River',
    category: 'River & Sunset',
    location: 'Lower Bentota River',
    timeOfDay: '07:15 AM',
    caption: 'Calm glassy water framed by coconut palms on a peaceful morning departure.',
    image: '/images/bentota-river-safari-2.jpg',
    alt: 'Shaded boat cruising peacefully along the palm-lined Bentota River in morning sunlight',
    featured: true,
  },
  {
    id: 'photo-2',
    title: 'Through the Mangrove Forest',
    category: 'Mangroves',
    location: 'Bentota Mangrove Creek',
    timeOfDay: '08:05 AM',
    caption: 'Cruising directly beneath arching mangrove roots and golden canopy light.',
    image: '/images/through-mangrove-forest-1.jpg',
    alt: 'Boat bow entering a shaded emerald mangrove forest tunnel with golden sunbeams',
  },
  {
    id: 'photo-3',
    title: 'Kingfisher & Basking Water Monitor',
    category: 'Wildlife',
    location: 'Upper Wildlife Bend',
    timeOfDay: '08:40 AM',
    caption: 'Rich biodiversity along every turn—colorful kingfishers and giant river monitors.',
    image: '/images/caption-6.jpg',
    alt: 'Blue and amber Stork-billed Kingfisher perched over calm water beside a basking water monitor lizard',
  },
  {
    id: 'photo-4',
    title: 'Cinnamon Island & Village Craft',
    category: 'Culture',
    location: 'Bentota River Islet',
    timeOfDay: '09:30 AM',
    caption: 'Authentic village life and traditional hand-rolled Ceylon cinnamon along the river.',
    image: '/images/bentota-river-safari-6.jpg',
    alt: 'Artisan hands peeling golden Ceylon cinnamon quills on a traditional woven mat',
  },
  {
    id: 'photo-5',
    title: 'Mangrove Islets & Southwest Coast',
    category: 'Mangroves',
    location: 'Aluthgama Lagoon',
    timeOfDay: '07:50 AM',
    caption: 'Sweeping aerial view of the winding Bentota River meeting Sri Lanka’s golden coast.',
    image: '/images/Bentota_river.jpg',
    alt: 'Aerial landscape of winding green Bentota River islets beside the golden Sri Lankan coastline',
  },
  {
    id: 'photo-6',
    title: 'Golden Estuary Twilight',
    category: 'River & Sunset',
    location: 'Bentota River Mouth',
    timeOfDay: '05:55 PM',
    caption: 'Serene evening reflections across the open lagoon as the river winds down.',
    image: '/images/bentota-river-safari.jpg',
    alt: 'Serene sunset reflection over the calm Bentota River estuary with palm silhouettes',
    featured: true,
  },
];

export const GUEST_REVIEWS: GuestReview[] = [
  {
    id: 'rev-1',
    guestName: 'Hannah & Thomas Lindqvist',
    origin: 'Stockholm, Sweden',
    tourTaken: '3-Hour Grand River & Village Safari',
    quote:
      'We booked the morning boat and had the mangrove tunnels completely to ourselves. Our skipper slowed right down so we could photograph crocodiles, water monitors, and kingfishers up close.',
  },
  {
    id: 'rev-2',
    guestName: 'Dr. Kavitha Perera',
    origin: 'Colombo, Sri Lanka',
    tourTaken: 'Classic Mangrove & Wildlife Cruise',
    quote:
      'Spotlessly clean motorboats, friendly local captain, and a wonderfully calm journey. The kids loved the fish spa stop and seeing monkeys in the riverside trees.',
  },
  {
    id: 'rev-3',
    guestName: 'Martin Gallagher',
    origin: 'Melbourne, Australia',
    tourTaken: '4:00 PM Estuary Sunset Charter',
    quote:
      'Watching the sunset reflect across the Bentota River after drifting through the mangroves was unforgettable. Easy WhatsApp booking and zero hassle.',
  },
];
