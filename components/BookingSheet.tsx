'use client';

import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, ExternalLink, Minus, Plus, Send, X } from 'lucide-react';
import { SAFARI_PACKAGES, type BookingData, type SafariPackage } from '@/data/siteData';
import { groupTotalUsd, perPersonUsd } from '@/data/siteData';
import { THEME } from '@/lib/theme';
import { imgOnError } from '@/lib/images';

const PACKAGES = SAFARI_PACKAGES;

const TIME_CHIPS_1H = ['Help us choose', '6 AM', '7 AM', '8 AM', '9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM'];
const TIME_CHIPS_2H_3H = ['Help us choose', '6:00 AM', '8:00 AM', '10:00 AM', '13:00', '15:00'];

const STORAGE_KEY = 'brs_active_booking';

function makeBookingId(): string {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const suffix = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `BRS-${suffix}`;
}

function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

function tomorrowISO(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

type Step = 'form' | 'review' | 'confirmed';

export function BookingSheet({ embedded = false }: { embedded?: boolean }) {
  const search = useSearchParams();
  const defaultPkg = search.get('package') || '';

  const [step, setStep] = useState<Step>('form');
  const [pkgId, setPkgId] = useState<string>(defaultPkg || PACKAGES[1].id);
  const [dateMode, setDateMode] = useState<'today' | 'tomorrow' | 'pick'>('tomorrow');
  const [date, setDate] = useState(tomorrowISO());
  const [timeSlot, setTimeSlot] = useState('Help us choose');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [hotelPickup, setHotelPickup] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [bookingId, setBookingId] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const pkg = useMemo(() => PACKAGES.find(p => p.id === pkgId) || PACKAGES[1], [pkgId]);
  const payingGuests = adults + children;

  const availableTimes = useMemo(() => {
    if (pkg.duration === '1 Hour') return TIME_CHIPS_1H;
    return TIME_CHIPS_2H_3H;
  }, [pkg.duration]);

  const total = useMemo(() => groupTotalUsd(pkg, payingGuests), [pkg, payingGuests]);
  const perPerson = useMemo(() => perPersonUsd(pkg, payingGuests), [pkg, payingGuests]);

  // Sync date picker with mode
  useEffect(() => {
    if (dateMode === 'today') setDate(todayISO());
    else if (dateMode === 'tomorrow') setDate(tomorrowISO());
  }, [dateMode]);

  // Disable past times when "Today" is selected
  const isToday = dateMode === 'today';
  const now = new Date();
  const currentHour = now.getHours();

  const validate = (): string[] => {
    const errs: string[] = [];
    if (!date) errs.push('Please select a departure date.');
    if (payingGuests < 1) errs.push('At least one adult or child is required.');
    if (!fullName.trim()) errs.push('Please enter your full name.');
    if (!phone.trim()) errs.push('Please enter your phone / WhatsApp number.');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.push('Please enter a valid email or leave it blank.');
    return errs;
  };

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (errs.length > 0) return;

    setBusy(true);
    const bid = makeBookingId();
    setBookingId(bid);

    const booking: BookingData = {
      packageId: pkg.id,
      date,
      timeSlot,
      adults,
      children,
      infants,
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      hotelPickup: hotelPickup.trim() || undefined,
    };

    // Persist to localStorage for the "Resume Active Booking" banner
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...booking, bookingId, createdAt: Date.now() }));
    } catch { /* quota exceeded — non-critical */ }

    // Save to backend
    try {
      await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...booking, bookingId }),
      });
    } catch { /* non-blocking — local fallback handles it */ }

    setStep('review');
    setBusy(false);
  }, [pkg, date, timeSlot, adults, children, infants, fullName, phone, email, hotelPickup]);

  const whatsappText = useMemo(() => {
    const lines = [
      'BENTOTA RIVER BOAT SAFARI',
      'OFFICIAL BOOKING REQUEST & INVOICE',
      '────────────────────',
      'BOOKING INFORMATION',
      `• Booking ID: ${bookingId}`,
      '• Currency: USD',
      `• Date & Time: ${new Date().toLocaleString('en-US', { month: 'short', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}`,
      '• Booking Status: Awaiting Time Slot Confirmation',
      `• Track / Upload Slip: https://bentotariverboatsafari.com/booking/${bookingId}`,
      '',
      'CUSTOMER DETAILS',
      `• Name: ${fullName}`,
      `• WhatsApp: ${phone}`,
      `• Email: ${email || 'None'}`,
      `• Pickup / Note: ${hotelPickup || 'None'}`,
      `• Meeting Point Map: ${process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL || 'https://maps.app.goo.gl/your_pier_pin'}`,
      '',
      'SAFARI SUMMARY',
      `1. ${pkg.name} — ${pkg.tagline}`,
      `   Departure: ${date} at ${timeSlot} | Private Charter`,
      `   Guests: ${adults} Adults, ${children} Children, ${infants} Infants = $${total} USD`,
      '',
      'PAYMENT SUMMARY',
      `• Private Boat Group Total: $${total} USD`,
      '• Discounts: None',
      `• Final Payable: $${total} USD`,
      '',
      'TERMS & CONDITIONS',
      '• Status: Accepted (v1.0-2026)',
      '',
      'BOOKING & PAYMENT INSTRUCTIONS',
      'Nothing is booked and no payment is due until we confirm boat availability (usually within 15 mins). Once confirmed, pay via USD link / transfer and upload your receipt at the tracking link above.',
      'Thank you for choosing Bentota River Boat Safari!',
    ];
    return lines.join('\n');
  }, [bookingId, fullName, phone, email, hotelPickup, pkg, date, timeSlot, adults, children, infants, total]);

  const copyInvoice = async () => {
    try {
      await navigator.clipboard.writeText(whatsappText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  };

  const whatsappHref = `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '94779625556'}?text=${encodeURIComponent(whatsappText)}`;
  const trackHref = `/booking/${bookingId}`;

  // -- RENDER --

  if (step === 'review' && bookingId) {
    return (
      <div className={`${embedded ? '' : 'bg-white border border-[#DCE4E0] rounded-2xl p-5 sm:p-7'} space-y-5`}>
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5" style={{ color: THEME.colors.emerald }} aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold" style={{ color: THEME.colors.emerald }}>
              Booking registered · #{bookingId}
            </p>
            <p className="text-xs text-[#4B5D56]">We'll confirm the time slot within 15 minutes via WhatsApp.</p>
          </div>
        </div>

        {/* Invoice preview */}
        <div className="rounded-xl border border-[#DCE4E0] bg-[#FAF9F6] p-4 text-xs whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto font-mono">
          {whatsappText}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2">
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-90 transition-opacity"
            style={{ backgroundColor: THEME.colors.emerald }}>
            <Send className="w-4 h-4" aria-hidden="true" />
            Open WhatsApp Invoice
          </a>
          <button type="button" onClick={copyInvoice}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border border-[#DCE4E0] rounded-lg hover:bg-white transition-colors cursor-pointer">
            {copied ? <CheckCircle2 className="w-3.5 h-3.5" style={{ color: THEME.colors.emerald }} /> : <Download className="w-3.5 h-3.5" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy Invoice'}
          </button>
          <a href={trackHref} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border border-[#DCE4E0] rounded-lg hover:bg-white transition-colors">
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            Track Booking
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={`${embedded ? '' : 'bg-white border border-[#DCE4E0] rounded-2xl p-5 sm:p-7'} space-y-5`}>
      {/* Errors */}
      {errors.length > 0 && (
        <div className="rounded-lg p-3 text-sm space-y-1" style={{ background: THEME.colors.success, color: THEME.colors.emerald }}>
          {errors.map(e => (
            <p key={e} className="flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />{e}</p>
          ))}
        </div>
      )}

      {/* Package */}
      <div className="space-y-2">
        <label className="block text-sm font-medium" style={{ color: THEME.colors.slate }}>Choose Your Safari</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {PACKAGES.map(p => (
            <button key={p.id} type="button" onClick={() => setPkgId(p.id)}
              className={`text-left p-3 rounded-xl border-2 transition-all cursor-pointer ${pkgId === p.id ? 'border-current shadow-md' : 'border-transparent bg-white hover:border-[#DCE4E0]'}`}
              style={pkgId === p.id ? { borderColor: THEME.colors.emerald } : {}}>
              <img src={p.image} alt="" onError={imgOnError}
                className="w-full h-28 object-cover rounded-lg mb-2 bg-[#EFF3F1]" />
              <p className="text-sm font-semibold" style={{ color: THEME.colors.slate }}>{p.name}</p>
              <p className="text-[11px]" style={{ color: THEME.colors.muted }}>{p.tagline}</p>
              <p className="text-sm font-bold mt-1" style={{ color: THEME.colors.gold }}>From ${p.tiers[0]} USD</p>
            </button>
          ))}
        </div>
      </div>

      {/* Date + Time */}
      <div className="space-y-3">
        <label className="block text-sm font-medium" style={{ color: THEME.colors.slate }}>Preferred Date</label>
        <div className="flex flex-wrap gap-2">
          {(['today', 'tomorrow', 'pick'] as const).map(mode => (
            <button key={mode} type="button" onClick={() => setDateMode(mode)}
              className={`px-4 py-2 text-xs font-semibold rounded-full border transition-colors cursor-pointer ${dateMode === mode ? 'text-white' : 'bg-white border-[#DCE4E0] text-[#4B5D56] hover:border-current'}`}
              style={dateMode === mode ? { backgroundColor: THEME.colors.emerald, borderColor: THEME.colors.emerald } : {}}>
              {mode === 'today' ? 'Today' : mode === 'tomorrow' ? 'Tomorrow' : 'Pick a Date'}
            </button>
          ))}
          {dateMode === 'pick' && (
            <input type="date" value={date} min={todayISO()} onChange={e => setDate(e.target.value)}
              className="rounded-lg border border-[#DCE4E0] px-3 py-2 text-sm" style={{ color: THEME.colors.slate }} />
          )}
        </div>

        <label className="block text-sm font-medium" style={{ color: THEME.colors.muted }}>Departure Time</label>
        <div className="flex flex-wrap gap-1.5">
          {availableTimes.map(t => {
            const isPastToday = isToday && t !== 'Help us choose' && /^(\d{1,2})\s*(AM|PM)/i.test(t)
              ? (() => {
                  const hm = t.match(/(\d{1,2})\s*(AM|PM)/i);
                  if (!hm) return false;
                  let h = parseInt(hm[1]);
                  if (hm[2].toUpperCase() === 'PM' && h !== 12) h += 12;
                  if (hm[2].toUpperCase() === 'AM' && h === 12) h = 0;
                  return h <= currentHour;
                })()
              : false;
            const active = timeSlot === t;
            return (
              <button key={t} type="button" disabled={isPastToday}
                onClick={() => !isPastToday && setTimeSlot(t)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${isPastToday ? 'opacity-30 cursor-not-allowed line-through' : active ? 'text-white' : 'bg-white text-[#4B5D56] hover:border-current'}`}
                style={active ? { backgroundColor: THEME.colors.teal, borderColor: THEME.colors.teal } : { borderColor: THEME.colors.border }}>
                {t}
              </button>
            );
          })}
        </div>
      </div>

      {/* Guest Counter */}
      <div className="rounded-xl border p-4 space-y-3" style={{ borderColor: THEME.colors.border, background: THEME.colors.ivory }}>
        <p className="text-sm font-semibold" style={{ color: THEME.colors.slate }}>Group Size (Max {pkg.maxGuests})</p>
        <p className="text-xs" style={{ color: THEME.colors.muted }}>
          Base boat covers up to 4 guests · +${pkg.extraGuestUsd} per extra guest
          <br /><span style={{ color: THEME.colors.subtle }}>Everyone aged 5 and over counts toward the private group price.</span>
        </p>
        <GuestCounter label="Adults (Age 12+)" value={adults} onChange={setAdults} min={0} max={pkg.maxGuests} theme={THEME} />
        <GuestCounter label="Children (Age 5–11)" value={children} onChange={setChildren} min={0} max={pkg.maxGuests - adults} theme={THEME} />
        <GuestCounter label={`Infants (Age 0–4 · Free)`} value={infants} onChange={setInfants} min={0} max={pkg.maxGuests - adults - children} theme={THEME} highlight={false} />
        <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: THEME.colors.border }}>
          <div>
            <p className="text-xs" style={{ color: THEME.colors.muted }}>Charter Total</p>
            {payingGuests > 1 && <p className="text-[11px]" style={{ color: THEME.colors.subtle }}>US${total} · US${perPerson} each</p>}
          </div>
          <p className="text-xl font-bold" style={{ color: THEME.colors.emerald }}>${total} <span className="text-sm font-medium" style={{ color: THEME.colors.muted }}>USD</span></p>
        </div>
      </div>

      {/* Contact */}
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1" style={{ color: THEME.colors.slate }}>Full Name *</label>
          <input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="e.g. Amaya Fernando"
            className="w-full rounded-lg border border-[#DCE4E0] px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-offset-0"
            style={{ outlineColor: THEME.colors.emerald }} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: THEME.colors.slate }}>Phone / WhatsApp *</label>
            <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+94 77 962 5556"
              className="w-full rounded-lg border border-[#DCE4E0] px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-offset-0"
              style={{ outlineColor: THEME.colors.emerald }} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: THEME.colors.slate }}>Email (optional)</label>
            <input value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
              className="w-full rounded-lg border border-[#DCE4E0] px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-offset-0"
              style={{ outlineColor: THEME.colors.emerald }} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" style={{ color: THEME.colors.slate }}>Hotel Pickup (optional)</label>
          <input value={hotelPickup} onChange={e => setHotelPickup(e.target.value)} placeholder="Staying in Bentota / Aluthgama…"
            className="w-full rounded-lg border border-[#DCE4E0] px-3.5 py-2.5 text-sm focus:outline-2 focus:outline-offset-0"
            style={{ outlineColor: THEME.colors.emerald }} />
        </div>
      </div>

      <button type="submit" disabled={busy}
        className="w-full py-3.5 text-sm sm:text-base font-semibold text-white rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
        style={{ backgroundColor: THEME.colors.emerald }}>
        {busy ? 'Registering…' : `Book Private Boat — $${total} USD`}
      </button>
      <p className="text-[11px] text-center" style={{ color: THEME.colors.subtle }}>
        Nothing is booked until we confirm availability (usually within 15 minutes).
      </p>
    </form>
  );
}

function GuestCounter({ label, value, onChange, min, max, theme, highlight = true }: {
  label: string; value: number; onChange: (v: number) => void; min: number; max: number;
  theme: typeof THEME; highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm" style={{ color: highlight ? theme.colors.slate : theme.colors.muted }}>{label}</span>
      <div className="inline-flex items-center gap-1 rounded-lg border bg-white" style={{ borderColor: theme.colors.border }}>
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min}
          className="w-8 h-8 inline-flex items-center justify-center rounded-l-md hover:bg-[#EFF3F1] disabled:opacity-30 transition-colors cursor-pointer" style={{ color: theme.colors.slate }}>
          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
        <span className="w-7 text-center text-sm font-semibold tabular-nums" style={{ color: theme.colors.slate }}>{value}</span>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max}
          className="w-8 h-8 inline-flex items-center justify-center rounded-r-md hover:bg-[#EFF3F1] disabled:opacity-30 transition-colors cursor-pointer" style={{ color: theme.colors.slate }}>
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
