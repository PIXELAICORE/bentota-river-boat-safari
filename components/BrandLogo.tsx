'use client';

import { useState } from 'react';

interface BrandLogoProps {
  variant?: 'wordmark' | 'emblem' | 'stacked';
  tone?: 'dark' | 'light';
}

const LOGO_SRC = '/images/logo3.png';

export function BrandLogo({ variant = 'wordmark', tone = 'dark' }: BrandLogoProps) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <span
        className={`font-display text-lg sm:text-xl font-semibold tracking-tight whitespace-nowrap shrink-0 ${
          tone === 'light' ? 'text-white' : 'text-[#111D19]'
        }`}
      >
        Bentota River Boat Safari
      </span>
    );
  }

  if (variant === 'wordmark') {
    return (
      <span className="inline-flex items-center shrink-0">
        <img
          src={LOGO_SRC}
          alt="Bentota River Boat Safari"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-11 w-auto object-contain select-none"
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 ${
        tone === 'light' ? 'bg-white rounded-xl px-5 py-3.5' : ''
      }`}
    >
      <img
        src={LOGO_SRC}
        alt="Bentota River Boat Safari"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="h-24 w-auto object-contain select-none"
      />
    </span>
  );
}
