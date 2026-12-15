'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { GALLERY_PHOTOS, GalleryPhoto } from '@/data/siteData';
import { SafariImage } from './SafariImage';

type CategoryFilter = 'All' | GalleryPhoto['category'];

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Mangroves',
  'Wildlife',
  'Culture',
  'River & Sunset',
];

export function GalleryGrid() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredPhotos = useMemo(() => {
    if (selectedCategory === 'All') return GALLERY_PHOTOS;
    return GALLERY_PHOTOS.filter((photo) => photo.category === selectedCategory);
  }, [selectedCategory]);

  const activePhoto =
    lightboxIndex !== null && filteredPhotos[lightboxIndex]
      ? filteredPhotos[lightboxIndex]
      : null;

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredPhotos.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, filteredPhotos.length]);

  const handleCategoryChange = (cat: CategoryFilter) => {
    setSelectedCategory(cat);
    setLightboxIndex(null);
  };

  return (
    <div className="space-y-8">
      {/* Interactive Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#DCE4E0]">
        <div
          role="tablist"
          aria-label="Filter gallery photographs by theme"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFF3F1] rounded-lg"
        >
          {CATEGORIES.map((category) => {
            const count =
              category === 'All'
                ? GALLERY_PHOTOS.length
                : GALLERY_PHOTOS.filter((p) => p.category === category).length;
            const isSelected = selectedCategory === category;

            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleCategoryChange(category)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F5C4D] ${
                  isSelected
                    ? 'bg-white text-[#111D19] shadow-xs'
                    : 'text-[#4B5D56] hover:text-[#111D19]'
                }`}
              >
                {category}{' '}
                <span className="text-[#72857D] tabular-nums ml-1">({count})</span>
              </button>
            );
          })}
        </div>

        <p className="text-xs sm:text-sm text-[#566861] tabular-nums">
          Showing {filteredPhotos.length} field frames · Click any image to expand
        </p>
      </div>

      {/* Bento Photography Grid */}
      {filteredPhotos.length === 0 ? (
        <div className="py-16 text-center border border-[#DCE4E0] rounded-2xl bg-white">
          <p className="text-base font-medium text-[#111D19]">
            No photographs found in this category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredPhotos.map((photo, idx) => {
            const isWide = selectedCategory === 'All' && photo.featured;
            return (
              <article
                key={photo.id}
                className={`group rounded-2xl overflow-hidden bg-white border border-[#DCE4E0] flex flex-col ${
                  isWide ? 'md:col-span-2' : 'md:col-span-1'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Expand photograph: ${photo.title}`}
                  className="relative w-full aspect-[16/10] overflow-hidden bg-[#132620] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D]"
                >
                  <SafariImage
                    src={photo.image}
                    alt={photo.alt}
                    fallbackTitle={photo.title}
                    className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                  <span className="absolute top-3 right-3 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-black/55 text-white opacity-85 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-4 h-4" aria-hidden="true" />
                  </span>
                </button>

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6C65]">
                      <span>{photo.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{photo.location}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{photo.timeOfDay}</span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#111D19]">
                      {photo.title}
                    </h3>
                  </div>
                  <p className="text-sm text-[#4B5D56] leading-relaxed">
                    {photo.caption}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-50 bg-[#08120F]/95 flex flex-col justify-between p-4 sm:p-8"
        >
          <div className="flex items-center justify-between gap-4 text-white">
            <div className="space-y-0.5">
              <p className="text-xs text-[#E4B15C]">
                {activePhoto.category} · {activePhoto.location} ·{' '}
                <span className="tabular-nums">{activePhoto.timeOfDay}</span>
              </p>
              <h3 className="font-display text-lg sm:text-xl font-semibold">
                {activePhoto.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close image viewer"
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E4B15C]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex-1 my-4 flex items-center justify-center min-h-0">
            <button
              type="button"
              onClick={() =>
                setLightboxIndex(
                  (lightboxIndex - 1 + filteredPhotos.length) % filteredPhotos.length
                )
              }
              aria-label="Previous photograph"
              className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors mr-4 shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="max-w-5xl max-h-full w-full h-full flex items-center justify-center">
              <SafariImage
                src={activePhoto.image}
                alt={activePhoto.alt}
                fallbackTitle={activePhoto.title}
                className="max-h-[72vh] w-auto max-w-full object-contain rounded-xl"
              />
            </div>

            <button
              type="button"
              onClick={() =>
                setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)
              }
              aria-label="Next photograph"
              className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors ml-4 shrink-0 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-[#D7E2DD] max-w-5xl w-full mx-auto">
            <p>{activePhoto.caption}</p>
            <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
              <span className="font-mono text-xs tabular-nums text-[#9AB0A7]">
                {lightboxIndex + 1} / {filteredPhotos.length}
              </span>
              <div className="flex sm:hidden items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + filteredPhotos.length) % filteredPhotos.length
                    )
                  }
                  aria-label="Previous photograph"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white/10 text-white"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)
                  }
                  aria-label="Next photograph"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-white/10 text-white"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
