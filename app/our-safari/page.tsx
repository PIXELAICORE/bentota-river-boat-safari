import Link from 'next/link';
import { Check } from 'lucide-react';
import {
  ROUTE_STOPS,
  SAFARI_PACKAGES,
  WILDLIFE_GUIDE,
} from '@/data/siteData';
import { SafariImage } from '@/components/SafariImage';

export default function OurSafariPage() {
  return (
    <div>
      {/* Editorial Header */}
      <section className="bg-[#132620] text-white py-16 sm:py-20 border-b border-[#223B32]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs sm:text-sm font-medium text-[#E4B15C]">
              Our Boat Safari · 2–3 Hours · Bentota, Sri Lanka
            </p>
            <h1
              className="font-display font-semibold text-white headline-balance leading-[1.08]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
            >
              Inside the Bentota River Expedition
            </h1>
            <p className="text-base sm:text-lg text-[#D7E2DD] leading-relaxed max-w-2xl">
              From shaded mangrove tunnels and crocodile reed beds to traditional village fishing
              and optional fish spa stops, explore every bend of Sri Lanka&apos;s most scenic
              southwest waterway.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-[#2A493E] aspect-[16/10] bg-[#0B1914]">
              <SafariImage
                src="/images/through-mangrove-forest-1.jpg"
                alt="Bow view entering a lush mangrove tunnel on the Bentota River"
                priority
                fallbackTitle="Bentota Mangrove Route"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5-Stop River Route */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs sm:text-sm font-semibold text-[#0F5C4D]">
            Step-by-Step Waterway Itinerary
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#111D19] headline-balance">
            Five Moments Along the River
          </h2>
        </div>

        <div className="space-y-8">
          {ROUTE_STOPS.map((stop, index) => {
            const isReversed = index % 2 === 1;
            return (
              <article
                key={stop.step}
                className="bg-white border border-[#DCE4E0] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
              >
                <div
                  className={`lg:col-span-5 aspect-[16/10] lg:aspect-auto bg-[#132620] ${
                    isReversed ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <SafariImage
                    src={stop.image}
                    alt={stop.imageAlt}
                    fallbackTitle={stop.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div
                  className={`lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4 ${
                    isReversed ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#566861] tabular-nums">
                    <span className="font-mono font-semibold text-[#0F5C4D]">
                      Stop {stop.step}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{stop.timing}</span>
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#111D19]">
                    {stop.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#42544D] leading-relaxed">
                    {stop.description}
                  </p>
                  <p className="pt-3 border-t border-[#EFF3F1] text-xs sm:text-sm text-[#0F5C4D] font-medium">
                    Field note: {stop.wildlifeNote}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Wildlife Field Guide Table */}
      <section className="bg-[#EFF3F1] border-y border-[#DCE4E0] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs sm:text-sm font-semibold text-[#0F5C4D]">
              Bentota Ganga Field Guide
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#111D19] headline-balance">
              Wildlife Regularly Observed on Safari
            </h2>
          </div>

          <div className="bg-white border border-[#DCE4E0] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#DCE4E0] bg-[#FAFBFB] text-xs font-semibold text-[#42544D]">
                    <th className="py-4 px-6">Species</th>
                    <th className="py-4 px-6">Preferred Habitat</th>
                    <th className="py-4 px-6">Peak Sighting Window</th>
                    <th className="py-4 px-6">Naturalist Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF3F1] text-sm">
                  {WILDLIFE_GUIDE.map((item) => (
                    <tr key={item.commonName} className="hover:bg-[#FAFBFB] transition-colors">
                      <td className="py-4 px-6 align-top">
                        <span className="block font-semibold text-[#111D19]">
                          {item.commonName}
                        </span>
                        <span className="block text-xs italic text-[#61736C] mt-0.5">
                          {item.scientificName}
                        </span>
                      </td>
                      <td className="py-4 px-6 align-top text-[#42544D]">{item.habitat}</td>
                      <td className="py-4 px-6 align-top font-mono text-xs text-[#0F5C4D] tabular-nums whitespace-nowrap">
                        {item.bestTime}
                      </td>
                      <td className="py-4 px-6 align-top text-[#4B5D56] max-w-md">
                        {item.notes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Packages Comparison & CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs sm:text-sm font-semibold text-[#0F5C4D]">
              Private Boat Rates · Max 8 People
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#111D19]">
              Select Your Departure Option
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {SAFARI_PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white border border-[#DCE4E0] rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#566861] tabular-nums">
                  <span className="font-mono font-medium text-[#0F5C4D]">{pkg.index}</span>
                  <span>{pkg.duration}</span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[#111D19]">{pkg.name}</h3>
                <p className="text-sm text-[#4B5D56] leading-relaxed">{pkg.summary}</p>
                <ul className="space-y-2 pt-3 border-t border-[#EFF3F1]">
                  {pkg.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-sm text-[#2C3A34]">
                      <Check
                        className="w-4 h-4 text-[#0F5C4D] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-4 border-t border-[#DCE4E0] flex items-center justify-between gap-4">
                <div>
                  <span className="block text-xs text-[#566861]">
                    Up to {pkg.maxGuestsIncluded} guests
                  </span>
                  <span className="font-display text-2xl font-semibold text-[#111D19] tabular-nums">
                    ${pkg.baseBoatRateUsd} USD
                  </span>
                </div>
                <Link
                  href={`/contact?package=${pkg.id}#booking`}
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-[#0F5C4D] rounded-lg hover:bg-[#0B463A] transition-colors whitespace-nowrap shrink-0"
                >
                  Book This Trip
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
