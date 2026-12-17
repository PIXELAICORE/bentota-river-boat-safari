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
  /** Override the stored USD→LKR rate (defaults to SITE_CONFIG.lkrRatePerUsd). */
  lkrRate?: number;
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

function fmtLkr(usd: number, rate: number): string {
  return `LKR ${(usd * rate).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

function fmtLkrFloat(usd: number, rate: number): string {
  return `LKR ${(usd * rate).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * AuraTech-style official order invoice (the message sent to the customer after
 * they book, BEFORE payment). Includes bank details + payment instructions.
 */
export function buildInvoice(inv: InvoiceInput): string {
  const rate = inv.lkrRate ?? SITE_CONFIG.lkrRatePerUsd;
  const extraGuests = Math.max(0, inv.guests - inv.maxGuestsIncluded);
  const totalUsd = inv.baseUsd + extraGuests * inv.extraGuestUsd;
  const now = new Date();
  const dateTime = now
    .toLocaleString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
    .replace(',', ',') + ' ' + now.toLocaleString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit' });

  return [
    `⚡ *${SITE_CONFIG.legalName.toUpperCase()}*`,
    `📄 *OFFICIAL BOOKING INVOICE*`,
    `────────────────────`,
    `📋 *ORDER INFORMATION*`,
    `• *Order ID:* *#${inv.orderId}*`,
    `• *Currency:* ${SITE_CONFIG.bank.currency}`,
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
    `   Qty: 1 × ${fmtLkr(inv.baseUsd, rate)} = *${fmtLkr(inv.baseUsd, rate)}*`,
    extraGuests ? `   Extra guests: ${extraGuests} × ${fmtLkr(inv.extraGuestUsd, rate)} = ${fmtLkr(extraGuests * inv.extraGuestUsd, rate)}` : null,
    ``,
    `💳 *PAYMENT SUMMARY*`,
    `• *Base Boat Rate:* ${fmtLkr(inv.baseUsd, rate)}`,
    extraGuests ? `• *Extra Guests (${extraGuests})*: ${fmtLkr(extraGuests * inv.extraGuestUsd, rate)}` : null,
    `• *Subtotal:* ${fmtLkrFloat(totalUsd, rate)}  (≈ USD ${totalUsd.toFixed(2)})`,
    `💰 *Final Payable:* *${fmtLkrFloat(totalUsd, rate)}*`,
    ``,
    `✅ *TERMS & CONDITIONS*`,
    `• *Status:* Accepted`,
    `• *Version:* v1.0-2026`,
    ``,
    `🏦 *BANK TRANSFER DETAILS (${SITE_CONFIG.bank.currency})*`,
    `Bank: ${SITE_CONFIG.bank.name}`,
    `Branch: ${SITE_CONFIG.bank.branch}`,
    `Account Number: ${SITE_CONFIG.bank.accountNo}`,
    `Account Name: ${SITE_CONFIG.bank.accountName}`,
    ``,
    `📌 *Important Payment Instructions (English):*`,
    `• Enter *ONLY your Order ID (${inv.orderId})* in the Bank Transfer Description / Remarks.`,
    `• Do NOT send fake, edited, or manipulated payment slips.`,
    `• Every deposit is verified against our bank statement before your safari is confirmed.`,
    `• After paying, please reply here with a clear photo or PDF of your payment slip or bank transfer screenshot.`,
    ``,
    `🙏 Thank you for choosing ${SITE_CONFIG.legalName}!`,
  ]
    .filter((l) => l !== null)
    .join('\n');
}

/**
 * The "payment verified" confirmation message (AuraTech final-message style).
 * Sent to the customer once the slip is verified.
 */
export function buildConfirmation(inv: InvoiceInput): string {
  const rate = inv.lkrRate ?? SITE_CONFIG.lkrRatePerUsd;
  const extraGuests = Math.max(0, inv.guests - inv.maxGuestsIncluded);
  const totalUsd = inv.baseUsd + extraGuests * inv.extraGuestUsd;
  const first = inv.fullName.split(' ')[0] || inv.fullName;

  return [
    `Hello ${inv.fullName},`,
    ``,
    `We've successfully verified your payment, and your booking is now confirmed.`,
    ``,
    `Order ID: ${inv.orderId}`,
    `Product: 🛶 ${inv.packageName}`,
    `Date: ${inv.date} · Departure: ${inv.timeSlot}`,
    `Group Size: ${inv.guests} guests`,
    `Amount Paid: ${fmtLkrFloat(totalUsd, rate)}`,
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
