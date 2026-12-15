'use client';

import { useState } from 'react';

interface SafariImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  priority?: boolean;
}

export function SafariImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  priority = false,
}: SafariImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#16362C] via-[#0F5C4D] to-[#1D4A3E] text-[#E6F0EC] p-6 text-center ${className}`}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="mb-3 opacity-85"
        >
          <path
            d="M18 6C13.5 11.5 12 16.2 18 22.5C24 16.2 22.5 11.5 18 6Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M6 26C10 24.5 14 24.5 18 26C22 27.5 26 27.5 30 26"
            stroke="#E4B15C"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        <span className="font-display text-base font-medium tracking-tight">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
