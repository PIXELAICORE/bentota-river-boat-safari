import { THEME } from '@/lib/theme';

/** Image paths — all assets live under /public/images/.
 *  If a specific file doesn't exist yet, components should fall back
 *  gracefully (placeholder SVG, solid color, or parent container).
 */
export const IMAGES = {
  logo: '/images/logo.png',
  heroBanner: '/images/hero-banner.jpg',
  boatTop: '/images/safari-boat-top.png',
  packages: {
    express: '/images/package-1-express.jpg',
    classic: '/images/package-2-classic.jpg',
    sunset: '/images/package-3-sunset.jpg',
  },
  gallery: Array.from({ length: 6 }, (_, i) => `/images/gallery-${i + 1}.jpg`),
} as const;

/** Fast image with fallback for broken src. */
export function imgOnError(e: React.SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  img.onerror = null;
  img.src =
    'data:image/svg+xml,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" fill="${THEME.colors.lightBg}"><rect width="800" height="500"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="${THEME.colors.subtle}" font-family="sans-serif" font-size="18">Image</text></svg>`
    );
}
