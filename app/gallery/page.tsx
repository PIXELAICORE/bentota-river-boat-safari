import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { RoutePath } from '@/data/siteData';
import { GalleryGrid } from '@/components/GalleryGrid';

export default function GalleryPage() {
  return (
    <div>
      <section className="bg-[#132620] text-white py-14 sm:py-20 border-b border-[#223B32]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs sm:text-sm font-medium text-[#E4B15C]">
            Bentota River Visual Journal · Sri Lanka
          </p>
          <h1
            className="font-display font-semibold text-white headline-balance max-w-3xl leading-[1.08]"
            style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
          >
            Moments Along the Bentota Ganga
          </h1>
          <p className="text-base sm:text-lg text-[#D7E2DD] max-w-2xl leading-relaxed">
            Browse photographs from our morning mangrove passages, wildlife bends, cinnamon
            island landings, and calm golden-hour estuary cruises.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <GalleryGrid />
      </section>

      <section className="bg-[#EFF3F1] border-t border-[#DCE4E0] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-semibold text-[#111D19]">
              Planning a photography or wildlife trip?
            </h2>
            <p className="text-sm text-[#4B5D56]">
              Book an early 06:00 AM private boat for soft mist, calm reflections, and active
              kingfishers.
            </p>
          </div>
          <Link
            href="/contact#booking"
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0F5C4D] rounded-lg hover:bg-[#0B463A] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Reserve Morning Boat</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
