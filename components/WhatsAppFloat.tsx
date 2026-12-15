import { MessageCircle } from 'lucide-react';
import { SITE_CONFIG } from '@/data/siteData';

export function WhatsAppFloat() {
  const defaultMessage = encodeURIComponent(
    'Hello Bentota River Safari, I would like to inquire about booking a private boat expedition.'
  );
  const href = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${defaultMessage}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Message Bentota River Safari on WhatsApp"
      className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 h-11 px-4 rounded-full bg-[#0F5C4D] text-white shadow-lg border border-white/15 hover:bg-[#0B463A] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4B15C]"
    >
      <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline text-sm font-semibold whitespace-nowrap">
        WhatsApp Desk
      </span>
    </a>
  );
}
