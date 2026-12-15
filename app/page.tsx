import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import {
  GUEST_REVIEWS,
  SAFARI_PACKAGES,
  SITE_CONFIG,
} from '@/data/siteData';
import { BookingForm } from '@/components/BookingForm';
import { HeroSlider } from '@/components/HeroSlider';
import { SafariImage } from '@/components/SafariImage';

const SAFARI_PILLARS = [
  {
    index: '01',
    title: 'Rich Biodiversity',
    body: 'Spot basking water monitors, crocodiles, vibrant kingfishers, sea eagles, and playful troops of river monkeys.',
  },
  {
    index: '02',
    title: 'Mangrove Forests',
    body: 'Glide quietly through enchanting tunnels of overhanging Rhizophora roots shielded in cool tropical shade.',
  },
  {
    index: '03',
    title: 'Authentic Village Life',
    body: 'Witness traditional cast-net fishing activities and step ashore on a working Ceylon cinnamon islet.',
  },
  {
    index: '04',
    title: 'Relaxing Experience',
    body: 'Calm glassy waters, shaded motorboat seating for up to 8 guests, and an optional natural fish spa stop.',
  },
];

export default function HomePage() {
  return (
    <div>
      <HeroSlider />

      {/* Section 1: Proposition & Why Choose Bentota River Safari */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <p className="text-xs sm:text-sm font-semibold text-[#0F5C4D] tracking-wide">
                Bentota Boat Safari · Southwest Coast, Sri Lanka
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#111D19] headline-balance leading-tight">
                A Living Sanctuary of Mangroves, Wildlife &amp; Quiet Waterways
              </h2>
              <p className="text-base text-[#42544D] leading-relaxed">
                Discover the hidden treasures of Sri Lanka&apos;s southwest coast along the calm
                waters of the Bentota River. Every expedition is guided by an experienced local
                skipper who knows where wildlife rests and when the tidal creeks are stillest.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#DCE4E0]">
              {SAFARI_PILLARS.map((pillar) => (
                <div key={pillar.index} className="space-y-1.5">
                  <h3 className="text-base font-semibold text-[#111D19]">
                    <span className="font-mono text-xs text-[#0F5C4D] mr-2 tabular-nums">
                      {pillar.index}.
                    </span>
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#4B5D56] leading-relaxed">{pillar.body}</p>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link
                href="/our-safari"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F5C4D] hover:text-[#0B463A] transition-colors whitespace-nowrap"
              >
                <span>See the full 5-stop river route</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 rounded-2xl overflow-hidden border border-[#DCE4E0] aspect-[16/10] bg-[#132620]">
              <SafariImage
                src="/images/Bentota_river.jpg"
                alt="Aerial view of the winding Bentota River and mangrove islets beside the Sri Lankan coast"
                fallbackTitle="Bentota River Estuary"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl overflow-hidden border border-[#DCE4E0] aspect-[4/3] bg-[#132620]">
              <SafariImage
                src="/images/caption-6.jpg"
                alt="Stork-billed Kingfisher perched above a basking water monitor along the Bentota River"
                fallbackTitle="River Wildlife"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl overflow-hidden border border-[#DCE4E0] aspect-[4/3] bg-[#132620]">
              <SafariImage
                src="/images/bentota-river-safari-6.jpg"
                alt="Hand-peeling golden Ceylon cinnamon quills on a traditional Bentota river island"
                fallbackTitle="Cinnamon Island Craft"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Safari Packages */}
      <section className="bg-[#EFF3F1] border-y border-[#DCE4E0] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs sm:text-sm font-semibold text-[#0F5C4D] tracking-wide">
                Private Boat Charters · Up to 8 Guests
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#111D19] headline-balance">
                Choose Your Bentota River Safari
              </h2>
            </div>
            <p className="text-sm text-[#4B5D56] max-w-md">
              All rates are per private boat (never shared with strangers) and include shaded
              seating, life jackets, and a dedicated river guide.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {SAFARI_PACKAGES.map((pkg) => (
              <article
                key={pkg.id}
                className="bg-white border border-[#DCE4E0] rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/10] overflow-hidden bg-[#132620]">
                    <SafariImage
                      src={pkg.image}
                      alt={pkg.imageAlt}
                      fallbackTitle={pkg.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#566861] tabular-nums">
                      <span className="font-mono font-medium text-[#0F5C4D]">{pkg.index}</span>
                      <span aria-hidden="true">·</span>
                      <span>{pkg.duration}</span>
                      <span aria-hidden="true">·</span>
                      <span>Departures {pkg.departureWindows}</span>
                    </div>

                    <h3 className="font-display text-xl font-semibold text-[#111D19]">
                      {pkg.name}
                    </h3>
                    <p className="text-sm text-[#4B5D56] leading-relaxed">{pkg.summary}</p>

                    <ul className="space-y-2 pt-2 border-t border-[#EFF3F1]">
                      {pkg.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-[#2C3A34]"
                        >
                          <Check
                            className="w-4 h-4 text-[#0F5C4D] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-6 py-5 bg-[#FAFBFB] border-t border-[#DCE4E0] flex items-center justify-between gap-4">
                  <div>
                    <span className="block text-xs text-[#566861]">
                      Private boat (up to {pkg.maxGuestsIncluded} guests)
                    </span>
                    <span className="font-display text-2xl font-semibold text-[#111D19] tabular-nums">
                      ${pkg.baseBoatRateUsd}{' '}
                      <span className="font-sans text-xs font-normal text-[#566861]">USD</span>
                    </span>
                  </div>
                  <Link
                    href={`/contact?package=${pkg.id}#booking`}
                    className="px-4 py-2.5 text-sm font-semibold text-white bg-[#0F5C4D] rounded-lg hover:bg-[#0B463A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D]"
                  >
                    Select Safari
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Guest Stories (Claim-to-Proof Adjacency) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs sm:text-sm font-semibold text-[#0F5C4D] tracking-wide">
              Guest Experiences on the Bentota Ganga
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#111D19] headline-balance">
              Words From Recent Travelers
            </h2>
          </div>
          <Link
            href="/gallery"
            className="text-sm font-semibold text-[#0F5C4D] hover:text-[#0B463A] transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <span>Browse safari photography</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {GUEST_REVIEWS.map((review) => (
            <figure
              key={review.id}
              className="bg-white border border-[#DCE4E0] rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6"
            >
              <blockquote className="text-sm sm:text-base text-[#2C3A34] leading-relaxed">
                &ldquo;{review.quote}&rdquo;
              </blockquote>
              <figcaption className="pt-4 border-t border-[#EFF3F1] space-y-0.5">
                <p className="text-sm font-semibold text-[#111D19]">{review.guestName}</p>
                <p className="text-xs text-[#566861]">
                  {review.origin} · {review.tourTaken}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Section 4: Direct Reservation Strip */}
      <section className="bg-[#132620] text-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-xs sm:text-sm font-medium text-[#E4B15C]">
              Direct Jetty Reservations · No Prepayment Required
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white headline-balance">
              Reserve Your Boat Along the Bentota River
            </h2>
            <p className="text-base text-[#C6D5CF] leading-relaxed">
              Departures run continuously between 06:00 AM and 04:00 PM from our Bentota /
              Aluthgama riverside pier. Confirm your preferred time online or message us directly
              on WhatsApp.
            </p>

            <dl className="space-y-4 pt-4 border-t border-[#223B32] text-sm">
              <div>
                <dt className="text-xs text-[#9AB0A7]">Direct Phone &amp; WhatsApp</dt>
                <dd className="font-semibold text-white mt-0.5 tabular-nums">
                  {SITE_CONFIG.phoneDisplay}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#9AB0A7]">Departure Location</dt>
                <dd className="text-[#E2ECE8] mt-0.5">{SITE_CONFIG.locationShort}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#9AB0A7]">Maximum Group Size</dt>
                <dd className="text-[#E2ECE8] mt-0.5">8 guests per shaded motorboat</dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7 text-[#111D19]">
            <Suspense fallback={null}><BookingForm /></Suspense>
          </div>
        </div>
      </section>
    </div>
  );
}
