'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { SITE_CONFIG } from '@/data/siteData';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="bg-[#11221C] text-[#D7E2DD] border-t border-[#1E352D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#223B32]">
          <div className="md:col-span-5 space-y-5">
            <Link
              href="/"
              className="inline-block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E4B15C] rounded-sm"
            >
              <BrandLogo variant="stacked" tone="light" />
            </Link>
            <p className="text-sm text-[#A5B8B0] leading-relaxed max-w-md">
              {SITE_CONFIG.tagline}. Licensed river naturalists guiding calm private motorboat
              safaris through Bentota&apos;s mangrove tunnels and wildlife habitats.
            </p>
            <p className="text-xs text-[#889E95] font-mono tabular-nums">
              {SITE_CONFIG.coordinates} · {SITE_CONFIG.operatingHours}
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Quick Links</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/" className="text-[#A5B8B0] hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/our-safari" className="text-[#A5B8B0] hover:text-white transition-colors">Our Boat Safari</Link></li>
              <li><Link href="/gallery" className="text-[#A5B8B0] hover:text-white transition-colors">Gallery</Link></li>
              <li><Link href="/contact#booking" className="text-[#A5B8B0] hover:text-white transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-sm font-semibold text-white">Contact Us</h3>
            <div className="space-y-2 text-sm text-[#A5B8B0]">
              <p>{SITE_CONFIG.locationShort}</p>
              <p>
                <a href={SITE_CONFIG.phoneHref} className="text-white hover:text-[#E4B15C] transition-colors tabular-nums">
                  {SITE_CONFIG.phoneDisplay}
                </a>
              </p>
              <p>
                <a href={`mailto:${SITE_CONFIG.email}`} className="hover:text-white transition-colors">
                  {SITE_CONFIG.email}
                </a>
              </p>
              <p className="pt-1">
                <a
                  href={`https://wa.me/${SITE_CONFIG.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E4B15C] hover:underline font-medium"
                >
                  Book via WhatsApp
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#889E95]">
          <p>© {new Date().getFullYear()} {SITE_CONFIG.legalName}. All rights reserved.</p>
          <p>Max 8 guests per boat · Life jackets provided for all passengers</p>
        </div>
      </div>
    </footer>
  );
}
