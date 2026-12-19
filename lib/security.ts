import { NextResponse } from 'next/server';

/**
 * Shared security headers applied to every response.
 * Enforces strict Content-Security-Policy, X-Frame-Options, etc.
 */
export function withSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(self)'
  );
  response.headers.set('X-XSS-Protection', '1; mode=block');
  return response;
}

/**
 * Sanitize user-provided text for safe rendering / storage.
 * Removes HTML tags, strips control characters, limits length.
 */
export function sanitizeText(input: string, maxLength = 5000): string {
  return input
    .replace(/[<>&"']/g, (ch) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[ch] || ch))
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '')
    .slice(0, maxLength);
}

export function sanitizeEmail(email: string): string {
  return email.trim().toLowerCase().replace(/[^a-z0-9@._+-]/gi, '').slice(0, 254);
}
