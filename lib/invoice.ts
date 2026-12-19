import { SITE_CONFIG } from '@/data/siteData';

export interface InvoiceInput {
  orderId: string;
  packageName: string;
  duration: string;
  baseUsd: number;
  date: string;
  timeSlot: string;
  guests: number;
  extraGuestUsd: number;
  maxGuestsIncluded: number;
  fullName: string;
  phone: string;
  email?: string;
  notes?: string;
  /** "pending" = invoice sent before payment; "confirmed" = payment verified. */
  status?: 'pending' | 'confirmed';
}

/** Generate a random 6-char order id, e.g. "BRS-4F7K2A". */
export function makeOrderId(): string {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `BRS-${suffix}`;
}

function fmtUsd(amount: number, decimals = 2): string {
  return `$${amount.toFixed(decimals)} USD`;
}

/**
 * Official booking invoice (the message sent to the customer after
 * they book, BEFORE payment).
 */
export function buildInvoice(inv: InvoiceInput): string {
  const extraGuests = Math.max(0, inv.guests - inv.maxGuestsIncluded);
  const totalUsd = inv.baseUsd + extraGuests * inv.extraGuestUsd;
  const now = new Date();
  const dateTime = now.toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return [
    `⚡ *${SITE_CONFIG.legalName.toUpperCase()}*`,
    `📄 *OFFICIAL BOOKING INVOICE*`,
    `────────────────────`,
    `📋 *ORDER INFORMATION*`,
    `• *Order ID:* *#${inv.orderId}*`,
    `• *Currency:* USD`,
    `• *Date & Time:* ${dateTime}`,
    `• *Payment Status:* Pending Payment ⏳`,
    ``,
    `👤 *CUSTOMER DETAILS*`,
    `• *Name:* ${inv.fullName}`,
    `• *WhatsApp:* ${inv.phone}`,
    inv.email ? `• *Email:* ${inv.email}` : null,
    `• *Note:* ${inv.notes?.trim() || 'None'}`,
    ``,
    `📦 *BOOKING SUMMARY*`,
    `1. *🛶 ${inv.packageName}*`,
    `   ${inv.duration} | Up to ${inv.maxGuestsIncluded} guests included | +USD ${inv.extraGuestUsd} per extra guest`,
    `   Date: ${inv.date} | Departure: ${inv.timeSlot} | Group: ${inv.guests}`,
    `   Qty: 1 × ${fmtUsd(inv.baseUsd)} = *${fmtUsd(inv.baseUsd)}*`,
    extraGuests ? `   Extra guests: ${extraGuests} × ${fmtUsd(inv.extraGuestUsd)} = ${fmtUsd(extraGuests * inv.extraGuestUsd)}` : null,
    ``,
    `💳 *PAYMENT SUMMARY*`,
    `• *Base Boat Rate:* ${fmtUsd(inv.baseUsd)}`,
    extraGuests ? `• *Extra Guests (${extraGuests}):* ${fmtUsd(extraGuests * inv.extraGuestUsd)}` : null,
    `• *Subtotal:* ${fmtUsd(totalUsd)}`,
    `💰 *Final Payable:* *${fmtUsd(totalUsd)}*`,
    ``,
    `✅ *TERMS & CONDITIONS*`,
    `• *Status:* Accepted`,
    `• *Version:* v1.0-2026`,
    ``,
    `📌 *Booking & Payment Instructions*`,
    `• Enter *ONLY your Order ID (${inv.orderId})* when sending payment on WhatsApp.`,
    `• Do NOT send fake, edited, or manipulated payment slips.`,
    `• Nothing is booked until we confirm boat availability (usually within 15 minutes).`,
    `• After paying, please reply here with a clear photo or PDF of your payment slip.`,
    ``,
    `🙏 Thank you for choosing ${SITE_CONFIG.legalName}!`,
  ]
    .filter((l) => l !== null)
    .join('\n');
}

/**
 * The "payment verified" confirmation message.
 * Sent to the customer once the slip is verified.
 */
export function buildConfirmation(inv: InvoiceInput): string {
  const extraGuests = Math.max(0, inv.guests - inv.maxGuestsIncluded);
  const totalUsd = inv.baseUsd + extraGuests * inv.extraGuestUsd;

  return [
    `Hello ${inv.fullName},`,
    ``,
    `We've successfully verified your payment, and your booking is now confirmed.`,
    ``,
    `Order ID: ${inv.orderId}`,
    `Product: 🛶 ${inv.packageName}`,
    `Date: ${inv.date} · Departure: ${inv.timeSlot}`,
    `Group Size: ${inv.guests} guests`,
    `Amount Paid: ${fmtUsd(totalUsd)}`,
    ``,
    `Please arrive at our pier 15 minutes before your departure with life-jacket-friendly clothing.`,
    `See you on the river! 🛶`,
    ``,
    `Thank you for choosing ${SITE_CONFIG.legalName}.`,
  ].join('\n');
}

/** Deep link that opens WhatsApp with a pre-filled message to your business number. */
export function whatsappHref(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
