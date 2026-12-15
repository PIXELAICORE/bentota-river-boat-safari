'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { HERO_SLIDES, KEY_METRICS } from '@/data/siteData';
import { AnimatedBoatScene } from './AnimatedBoatScene';
import { SafariImage } from './SafariImage';

export function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isPaused || prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 10500);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const activeSlide = HERO_SLIDES[activeIndex];

  return (
    <section
      aria-label="Bentota River Boat Safari Highlights"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className="bg-[#0D1E18]"
    >
      <div className="relative w-full min-h-[540px] sm:min-h-[600px] lg:h-[660px] overflow-hidden">
        {HERO_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          const isBoatCruiseSlide = slide.id === 'morning-glide';
          const isBowDriveSlide = slide.id === 'mangrove-cathedral';

          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              {isBoatCruiseSlide ? (
                <AnimatedBoatScene
                  src={slide.image}
                  alt={slide.alt}
                  title={slide.title}
                  paused={isPaused || !isCurrent}
                />
              ) : (
                <div
                  className={`w-full h-full ${
                    isBowDriveSlide ? 'animate-boat-bow-cruise' : 'animate-river-pan-glide'
                  }`}
                >
                  <SafariImage
                    src={slide.image}
                    alt={slide.alt}
                    priority={idx === 0}
                    fallbackTitle={slide.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Subtle Moving Sunbeam & Water Wake Layer for the Bow Boat-Driving Scene */}
              {isBowDriveSlide && (
                <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
                  <div
                    className="animate-canopy-sunbeam absolute -top-12 right-[12%] w-[44%] h-[78%] rotate-12"
                    style={{
                      background:
                        'radial-gradient(ellipse at center, rgba(244, 197, 66, 0.24) 0%, rgba(244, 197, 66, 0.06) 50%, transparent 75%)',
                    }}
                  />
                  <svg
                    viewBox="0 0 800 220"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="animate-bow-wake-ripple absolute bottom-[4%] left-1/2 -translate-x-1/2 w-[90%] max-w-4xl h-44"
                  >
                    <path
                      d="M120 70 C240 120, 320 155, 400 175 C480 155, 560 120, 680 70"
                      stroke="rgba(220, 245, 240, 0.42)"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M190 95 C275 130, 340 155, 400 170 C460 155, 525 130, 610 95"
                      stroke="rgba(220, 245, 240, 0.25)"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <svg
                    viewBox="0 0 800 220"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="animate-bow-wake-ripple-delayed absolute bottom-[1%] left-1/2 -translate-x-1/2 w-[96%] max-w-4xl h-48"
                  >
                    <path
                      d="M90 65 C220 122, 310 162, 400 185 C490 162, 580 122, 710 65"
                      stroke="rgba(220, 245, 240, 0.32)"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              )}

              {/* Measured contrast scrim ensuring >4.5:1 legibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A1713]/90 via-[#0A1713]/45 to-[#0A1713]/25" />
            </div>
          );
        })}

        {/* Foreground Content */}
        <div className="relative z-20 max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-20 flex flex-col justify-end">
          <div className="max-w-2xl space-y-5">
            <p className="text-xs sm:text-sm font-medium text-[#E4B15C] tracking-wide">
              {activeSlide.kicker}
            </p>
            <h1
              className="font-display font-semibold text-white headline-balance tracking-tight leading-[1.08]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)' }}
            >
              {activeSlide.title}
            </h1>
            <p className="text-base sm:text-lg text-[#E2ECE8] leading-relaxed max-w-xl">
              {activeSlide.subtitle}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-6">
              <Link
                href={activeSlide.ctaTarget === '/contact' ? '/contact#booking' : activeSlide.ctaTarget}
                className="inline-flex items-center gap-2.5 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-[#0F5C4D] rounded-lg hover:bg-[#147461] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4B15C]"
              >
                <span>{activeSlide.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              {/* Minimal Slide Controls */}
              <div className="flex items-center gap-2" role="group" aria-label="Slide controls">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous slide"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/25 bg-black/30 text-white hover:bg-black/55 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E4B15C]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5 px-2">
                  {HERO_SLIDES.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Show slide ${idx + 1}: ${slide.title}`}
                      aria-current={idx === activeIndex ? 'true' : undefined}
                      className={`px-2 py-1 text-xs font-mono tabular-nums rounded transition-colors cursor-pointer ${
                        idx === activeIndex
                          ? 'bg-white text-[#111D19] font-semibold'
                          : 'text-[#C6D5CF] hover:text-white'
                      }`}
                    >
                      0{idx + 1}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next slide"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/25 bg-black/30 text-white hover:bg-black/55 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E4B15C]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPaused((prev) => !prev)}
                  aria-label={isPaused ? 'Resume animation' : 'Pause animation'}
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/25 bg-black/30 text-white hover:bg-black/55 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E4B15C]"
                >
                  {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width 4-Column Expedition Key Metrics Strip */}
      <div className="bg-[#132620] border-t border-[#223B32]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {KEY_METRICS.map((item) => (
              <div key={item.label} className="space-y-1">
                <p className="font-display text-xl sm:text-2xl font-semibold text-white tabular-nums">
                  {item.value}
                </p>
                <p className="text-sm font-medium text-[#E2ECE8]">{item.label}</p>
                <p className="text-xs text-[#9AB0A7]">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
