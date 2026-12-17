'use client';

import { useMemo, useState } from 'react';
import { Check, Copy, Send, X } from 'lucide-react';
import { SITE_CONFIG } from '@/data/siteData';
import { buildConfirmation, buildInvoice, whatsappHref, type InvoiceInput } from '@/lib/invoice';

interface InvoiceCardProps {
  input: InvoiceInput;
  /** 'pending' (before payment) or 'confirmed' (after slip verified). */
  status?: 'pending' | 'confirmed';
}

export function InvoiceCard({ input, status = 'pending' }: InvoiceCardProps) {
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<'invoice' | 'confirmed'>('invoice');

  const rate = input.lkrRate ?? SITE_CONFIG.lkrRatePerUsd;
  const extraGuests = Math.max(0, input.guests - input.maxGuestsIncluded);
  const totalUsd = input.baseUsd + extraGuests * input.extraGuestUsd;
  const lkr = (usd: number, d = 0) =>
    `LKR ${(usd * rate).toLocaleString('en-US', {
      minimumFractionDigits: d,
      maximumFractionDigits: d,
    })}`;

  const invoiceText = useMemo(() => buildInvoice(input), [input]);
  const confirmedText = useMemo(() => buildConfirmation(input), [input]);
  const showConfirmed = status === 'confirmed' || tab === 'confirmed';

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard may be unavailable on some browsers */
    }
  };

  return (
    <div className="bg-white border border-[#DCE4E0] rounded-2xl overflow-hidden text-sm">
      {/* header */}
      <div className="bg-[#132620] text-[#E4B15C] px-5 py-4">
        <p className="text-xs font-mono tracking-wide">
          ⚡ {SITE_CONFIG.legalName.toUpperCase()} · 📄 OFFICIAL BOOKING INVOICE
        </p>
        <div className="mt-2 flex items-center justify-between">
          <span className="font-mono text-white text-sm">#{input.orderId}</span>
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              showConfirmed ? 'bg-[#0F5C4D] text-white' : 'bg-[#E4B15C] text-[#111D19]'
            }`}
          >
            {showConfirmed ? 'Payment Verified ✅' : 'Pending Payment ⏳'}
          </span>
        </div>
      </div>

      {/* tabs */}
      <div className="flex border-b border-[#DCE4E0]">
        {(
          [
            ['invoice', 'Invoice & Payment'],
            ['confirmed', 'Confirmation'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2.5 text-xs font-semibold transition-colors ${
              tab === key
                ? 'text-[#0F5C4D] border-b-2 border-[#0F5C4D] bg-[#F4F8F6]'
                : 'text-[#566861] hover:text-[#111D19]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="p-5 space-y-4 text-[#111D19]">
        {showConfirmed ? (
          /* ── CONFIRMATION VIEW ─────────────────────────────── */
          <div className="space-y-3">
            <div className="flex items-start gap-2">
              <Check className="w-5 h-5 text-[#0F5C4D] mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold">We've verified your payment — you're confirmed!</p>
                <p className="text-[#4B5D56] text-xs mt-0.5">
                  Order {input.orderId} is now confirmed. Arrive 15 minutes before departure.
                </p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div><dt className="text-[#61736C]">Product</dt><dd className="font-medium mt-0.5">🛶 {input.packageName}</dd></div>
              <div><dt className="text-[#61736C]">Amount Paid</dt><dd className="font-mono font-medium mt-0.5">{lkr(totalUsd, 2)}</dd></div>
              <div><dt className="text-[#61736C]">Date & Departure</dt><dd className="font-medium mt-0.5">{input.date} · {input.timeSlot}</dd></div>
              <div><dt className="text-[#61736C]">Group</dt><dd className="font-medium mt-0.5">{input.guests} guests</dd></div>
            </dl>
            <pre className="whitespace-pre-wrap text-xs text-[#4B5D56] bg-[#F4F8F6] border border-[#DCE4E0] rounded-lg p-3">
              {confirmedText}
            </pre>
          </div>
        ) : (
          /* ── INVOICE / PAYMENT VIEW ────────────────────────── */
          <div className="space-y-4">
            {/* booking summary */}
            <div>
              <p className="text-xs font-semibold text-[#61736C] mb-1.5">📦 BOOKING SUMMARY</p>
              <div className="border border-[#DCE4E0] rounded-lg p-3 space-y-1.5">
                <p className="font-medium">🛶 {input.packageName}</p>
                <p className="text-xs text-[#4B5D56]">
                  {input.duration} · {input.date} · {input.timeSlot} · {input.guests} guest{input.guests > 1 ? 's' : ''}
                </p>
                <div className="text-xs tabular-nums space-y-0.5 pt-1 border-t border-[#EFF3F1]">
                  <div className="flex justify-between"><span>Base boat rate</span><span>{lkr(input.baseUsd)}</span></div>
                  {extraGuests > 0 && (
                    <div className="flex justify-between text-[#4B5D56]">
                      <span>Extra guests ({extraGuests})</span>
                      <span>{lkr(extraGuests * input.extraGuestUsd)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold pt-1 border-t border-[#EFF3F1]">
                    <span>Final payable</span>
                    <span>{lkr(totalUsd, 2)} <span className="text-[#61736C] font-normal">(≈ USD {totalUsd.toFixed(2)})</span></span>
                  </div>
                </div>
              </div>
            </div>

            {/* bank details */}
            <div>
              <p className="text-xs font-semibold text-[#61736C] mb-1.5">🏦 BANK TRANSFER ({SITE_CONFIG.bank.currency})</p>
              <div className="border border-[#E4B15C] bg-[#FBF6E9] rounded-lg p-3 text-xs space-y-1">
                <Row k="Bank" v={SITE_CONFIG.bank.name} />
                <Row k="Branch" v={SITE_CONFIG.bank.branch} />
                <Row k="Account No." v={SITE_CONFIG.bank.accountNo} mono />
                <Row k="Account Name" v={SITE_CONFIG.bank.accountName} />
              </div>
            </div>

            {/* instructions */}
            <div className="text-xs text-[#4B5D56] space-y-1.5">
              <p className="font-semibold text-[#111D19]">📌 Payment Instructions</p>
              <p>• Enter <b>ONLY your Order ID ({input.orderId})</b> in the transfer description / remarks.</p>
              <p>• Do not send fake, edited or manipulated slips — every deposit is verified against our bank statement.</p>
              <p>• After paying, reply on WhatsApp with a clear photo or PDF of your slip.</p>
              <p className="text-[#61736C]">• ගෙවීමෙන් පසු, පැහැදිලි පේපර් රිසිට්පත් එක WhatsApp හරහා යවන්න. (Order ID ඇතුළත් කරන්න.)</p>
            </div>

            {/* raw invoice text (copyable) */}
            <pre className="whitespace-pre-wrap text-[11px] leading-relaxed text-[#4B5D56] bg-[#F4F8F6] border border-[#DCE4E0] rounded-lg p-3 max-h-48 overflow-y-auto">
              {invoiceText}
            </pre>
          </div>
        )}
      </div>

      {/* actions */}
      <div className="px-5 py-4 border-t border-[#DCE4E0] bg-[#FAFBFB] flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => copy(showConfirmed ? confirmedText : invoiceText)}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#C6D3CD] rounded-lg hover:bg-white transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#0F5C4D]" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
        <button
          type="button"
          onClick={() => copy(invoiceText)}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#C6D3CD] rounded-lg hover:bg-white transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
          Save as text
        </button>
        <a
          href={whatsappHref(showConfirmed ? confirmedText : `Hello, I've just paid for order ${input.orderId}. Here is my payment slip — please confirm my booking.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0F5C4D] rounded-lg hover:bg-[#0B463A] transition-colors"
        >
          <Send className="w-3.5 h-3.5" aria-hidden="true" />
          {showConfirmed ? 'Confirm on WhatsApp' : 'Pay & Confirm on WhatsApp'}
        </a>
      </div>
    </div>
  );
}

function Row({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-[#4B5D56]">{k}</span>
      <span className={`font-medium ${mono ? 'font-mono tabular-nums' : ''}`}>{v}</span>
    </div>
  );
}
