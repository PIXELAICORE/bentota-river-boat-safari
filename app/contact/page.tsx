import { Suspense } from 'react';
import Link from 'next/link';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SITE_CONFIG } from '@/data/siteData';
import { BookingForm } from '@/components/BookingForm';
import { BrandLogo } from '@/components/BrandLogo';

export default function ContactPage() {
  const quickWhatsappHref = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    'Hello Bentota River Boat Safari, I would like to ask about boat availability.'
  )}`;

  return (
    <div>
      <section className="bg-[#132620] text-white py-14 sm:py-20 border-b border-[#223B32]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs sm:text-sm font-medium text-[#E4B15C]">
            Bentota &amp; Aluthgama Jetty Desk · Sri Lanka
          </p>
          <h1
            className="font-display font-semibold text-white headline-balance max-w-3xl leading-[1.08]"
            style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
          >
            Book Your Safari or Contact Our Pier Team
          </h1>
          <p className="text-base sm:text-lg text-[#D7E2DD] max-w-2xl leading-relaxed">
            Reserve a private boat ahead of your visit or message us directly on WhatsApp for
            same-day departures between 06:00 AM and 04:00 PM.
          </p>
        </div>
      </section>

      <section
        id="booking"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
      >
        {/* Left Column: Direct Details & Jetty Info */}
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-white border border-[#DCE4E0] rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="pb-6 border-b border-[#EFF3F1] flex justify-center sm:justify-start">
              <BrandLogo variant="stacked" tone="dark" />
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#0F5C4D] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#61736C]">Phone &amp; WhatsApp</p>
                  <a
                    href={SITE_CONFIG.phoneHref}
                    className="font-semibold text-[#111D19] hover:text-[#0F5C4D] tabular-nums"
                  >
                    {SITE_CONFIG.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#0F5C4D] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#61736C]">Email</p>
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="font-medium text-[#111D19] hover:text-[#0F5C4D]"
                  >
                    {SITE_CONFIG.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#0F5C4D] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#61736C]">Departure Pier</p>
                  <p className="text-[#111D19]">{SITE_CONFIG.locationShort}</p>
                  <p className="text-xs font-mono text-[#61736C] mt-0.5 tabular-nums">
                    {SITE_CONFIG.coordinates}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#0F5C4D] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#61736C]">Safari Operating Hours</p>
                  <p className="text-[#111D19]">{SITE_CONFIG.operatingHours}</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EFF3F1]">
              <a
                href={quickWhatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#0F5C4D] bg-[#E6EFEA] rounded-lg hover:bg-[#D5E6DD] transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Chat Instantly on WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="bg-[#EFF3F1] border border-[#DCE4E0] rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#111D19]">
              Good to Know Before Boarding
            </h2>
            <ul className="space-y-2 text-sm text-[#42544D]">
              <li>· Wear light breathable clothing, sun hat, and sunglasses.</li>
              <li>· Bring a camera or binoculars; dry bags are provided onboard.</li>
              <li>· Life jackets in adult and child sizes are supplied for every trip.</li>
              <li>· Free parking is available beside our Bentota river pier.</li>
            </ul>
          </div>
        </div>

        {/* Right Column: Interactive Booking Form */}
        <div className="lg:col-span-7">
          <Suspense fallback={null}><BookingForm /></Suspense>
        </div>
      </section>
    </div>
  );
}
