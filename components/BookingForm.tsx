'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, ExternalLink, Minus, Plus } from 'lucide-react';
import { SAFARI_PACKAGES, SITE_CONFIG } from '@/data/siteData';

interface BookingFormProps {
  initialPackageId?: string;
}

interface FormState {
  packageId: string;
  date: string;
  timeSlot: string;
  guests: number;
  fullName: string;
  email: string;
  phone: string;
  notes: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  date?: string;
}

const TIME_SLOTS = [
  '06:00 AM Early Bird',
  '08:30 AM Morning Wildlife',
  '11:00 AM Midday Mangroves',
  '02:00 PM Afternoon Safari',
  '04:00 PM Sunset Cruise',
];

function getTomorrowIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

function getTodayIsoDate(): string {
  return new Date().toISOString().split('T')[0];
}

export function BookingForm({ initialPackageId }: BookingFormProps) {
  const searchParams = useSearchParams();
  const queryPackageId = searchParams.get('package') || initialPackageId;
  const [form, setForm] = useState<FormState>({
    packageId: queryPackageId && SAFARI_PACKAGES.some((p) => p.id === queryPackageId) ? queryPackageId : SAFARI_PACKAGES[1].id,
    date: getTomorrowIsoDate(),
    timeSlot: TIME_SLOTS[1],
    guests: 2,
    fullName: '',
    email: '',
    phone: '',
    notes: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (queryPackageId && SAFARI_PACKAGES.some((p) => p.id === queryPackageId)) {
      setForm((prev) => ({ ...prev, packageId: queryPackageId }));
      setSubmittedRef(null);
    }
  }, [queryPackageId]);

  const selectedPackage = useMemo(
    () => SAFARI_PACKAGES.find((p) => p.id === form.packageId) || SAFARI_PACKAGES[0],
    [form.packageId]
  );

  const estimatedTotalUsd = useMemo(() => {
    const extraGuests = Math.max(0, form.guests - selectedPackage.maxGuestsIncluded);
    return selectedPackage.baseBoatRateUsd + extraGuests * selectedPackage.extraGuestUsd;
  }, [form.guests, selectedPackage]);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!/^[+\d\s()-]{7,20}$/.test(form.phone.trim())) {
      nextErrors.phone = 'Please enter a valid phone or WhatsApp number.';
    }
    if (!form.date || form.date < getTodayIsoDate()) {
      nextErrors.date = 'Please select today or a future departure date.';
    }
    return nextErrors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const code = `BRS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRef(code);
  };

  const whatsappConfirmUrl = useMemo(() => {
    const text = [
      `Hello Bentota River Boat Safari, I would like to book ${submittedRef || ''}:`,
      `Package: ${selectedPackage.name} (${selectedPackage.duration})`,
      `Date: ${form.date}`,
      `Time: ${form.timeSlot}`,
      `Group Size: ${form.guests} (Max 8 per boat)`,
      `Estimated Charter Total: $${estimatedTotalUsd} USD`,
      `Name: ${form.fullName}`,
      `Phone: ${form.phone}`,
      form.notes ? `Notes: ${form.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
  }, [submittedRef, selectedPackage, form, estimatedTotalUsd]);

  if (submittedRef) {
    return (
      <div className="bg-white border border-[#DCE4E0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#0F5C4D] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#0F5C4D]">
              Reservation Request Prepared · Reference{' '}
              <span className="font-mono tabular-nums">{submittedRef}</span>
            </p>
            <h3 className="font-display text-2xl font-semibold text-[#111D19]">
              Your Boat Safari Request Is Ready
            </h3>
            <p className="text-sm text-[#4B5D56] leading-relaxed">
              Thank you, {form.fullName}. Send this booking summary straight to our Bentota
              captain on WhatsApp ({SITE_CONFIG.phoneDisplay}) for instant boat confirmation.
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-y border-[#DCE4E0] text-sm">
          <div>
            <dt className="text-xs text-[#61736C]">Selected Safari</dt>
            <dd className="font-medium text-[#111D19] mt-0.5">{selectedPackage.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#61736C]">Date &amp; Departure</dt>
            <dd className="font-medium text-[#111D19] mt-0.5 tabular-nums">
              {form.date} · {form.timeSlot}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#61736C]">Group Size</dt>
            <dd className="font-medium text-[#111D19] mt-0.5 tabular-nums">
              {form.guests} {form.guests === 1 ? 'Guest' : 'Guests'} (Private Boat)
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#61736C]">Pay at Pier Estimate</dt>
            <dd className="font-semibold text-[#0F5C4D] mt-0.5 tabular-nums">
              ${estimatedTotalUsd} USD
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center gap-4">
          <a
            href={whatsappConfirmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0F5C4D] rounded-lg hover:bg-[#0B463A] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Book via WhatsApp</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => setSubmittedRef(null)}
            className="px-4 py-3 text-sm font-medium text-[#374841] hover:text-[#111D19] transition-colors cursor-pointer"
          >
            Edit Details
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-[#DCE4E0] rounded-2xl p-6 sm:p-8 space-y-6"
    >
      <div className="space-y-1.5 pb-4 border-b border-[#DCE4E0]">
        <h3 className="font-display text-2xl font-semibold text-[#111D19]">
          Book Your Bentota Boat Safari
        </h3>
        <p className="text-sm text-[#4B5D56]">
          Safari hours: 6:00 AM – 4:00 PM · Maximum group size: 8 people per boat.
        </p>
      </div>

      {/* Expedition Package */}
      <div className="space-y-2">
        <label htmlFor="safari-package" className="block text-sm font-medium text-[#1D2D27]">
          Safari Package
        </label>
        <select
          id="safari-package"
          value={form.packageId}
          onChange={(e) => setForm((prev) => ({ ...prev, packageId: e.target.value }))}
          className="w-full rounded-lg border border-[#C6D3CD] bg-white px-3.5 py-2.5 text-sm text-[#111D19] focus:border-[#0F5C4D] focus:outline-2 focus:outline-[#0F5C4D]/25"
        >
          {SAFARI_PACKAGES.map((pkg) => (
            <option key={pkg.id} value={pkg.id}>
              {pkg.name} ({pkg.duration} · ${pkg.baseBoatRateUsd} for up to {pkg.maxGuestsIncluded} guests)
            </option>
          ))}
        </select>
      </div>

      {/* Date & Departure Window */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="safari-date" className="block text-sm font-medium text-[#1D2D27]">
            Preferred Date
          </label>
          <input
            id="safari-date"
            type="date"
            min={getTodayIsoDate()}
            value={form.date}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, date: e.target.value }));
              if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
            }}
            aria-invalid={Boolean(errors.date)}
            suppressHydrationWarning
            className="w-full rounded-lg border border-[#C6D3CD] bg-white px-3.5 py-2.5 text-sm text-[#111D19] tabular-nums focus:border-[#0F5C4D] focus:outline-2 focus:outline-[#0F5C4D]/25"
          />
          {errors.date && (
            <p className="flex items-center gap-1.5 text-xs text-[#A62828]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.date}</span>
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="safari-time" className="block text-sm font-medium text-[#1D2D27]">
            Departure Time
          </label>
          <select
            id="safari-time"
            value={form.timeSlot}
            onChange={(e) => setForm((prev) => ({ ...prev, timeSlot: e.target.value }))}
            className="w-full rounded-lg border border-[#C6D3CD] bg-white px-3.5 py-2.5 text-sm text-[#111D19] focus:border-[#0F5C4D] focus:outline-2 focus:outline-[#0F5C4D]/25"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Party Size & Live Estimate (Max 8 people) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#EFF3F1]">
        <div>
          <p className="text-sm font-medium text-[#111D19]">Group Size (Max 8)</p>
          <p className="text-xs text-[#566861] tabular-nums">
            Base boat covers up to {selectedPackage.maxGuestsIncluded} guests · +$
            {selectedPackage.extraGuestUsd} per extra guest
          </p>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-5">
          <div className="inline-flex items-center gap-2 bg-white border border-[#C6D3CD] rounded-lg p-1">
            <button
              type="button"
              aria-label="Decrease guest count"
              onClick={() =>
                setForm((prev) => ({ ...prev, guests: Math.max(1, prev.guests - 1) }))
              }
              className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#111D19] hover:bg-[#EFF3F1] transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center text-sm font-semibold tabular-nums text-[#111D19]">
              {form.guests}
            </span>
            <button
              type="button"
              aria-label="Increase guest count"
              onClick={() =>
                setForm((prev) => ({ ...prev, guests: Math.min(8, prev.guests + 1) }))
              }
              className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#111D19] hover:bg-[#EFF3F1] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="text-right">
            <span className="block text-xs text-[#566861]">Charter Total</span>
            <span className="font-display text-xl font-semibold text-[#0F5C4D] tabular-nums">
              ${estimatedTotalUsd} USD
            </span>
          </div>
        </div>
      </div>

      {/* Contact Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="guest-name" className="block text-sm font-medium text-[#1D2D27]">
            Full Name
          </label>
          <input
            id="guest-name"
            type="text"
            placeholder="e.g. Amaya Fernando"
            value={form.fullName}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, fullName: e.target.value }));
              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
            }}
            aria-invalid={Boolean(errors.fullName)}
            className="w-full rounded-lg border border-[#C6D3CD] bg-white px-3.5 py-2.5 text-sm text-[#111D19] placeholder:text-[#8A9A93] focus:border-[#0F5C4D] focus:outline-2 focus:outline-[#0F5C4D]/25"
          />
          {errors.fullName && (
            <p className="flex items-center gap-1.5 text-xs text-[#A62828]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="guest-email" className="block text-sm font-medium text-[#1D2D27]">
            Email Address
          </label>
          <input
            id="guest-email"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, email: e.target.value }));
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            aria-invalid={Boolean(errors.email)}
            className="w-full rounded-lg border border-[#C6D3CD] bg-white px-3.5 py-2.5 text-sm text-[#111D19] placeholder:text-[#8A9A93] focus:border-[#0F5C4D] focus:outline-2 focus:outline-[#0F5C4D]/25"
          />
          {errors.email && (
            <p className="flex items-center gap-1.5 text-xs text-[#A62828]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="guest-phone" className="block text-sm font-medium text-[#1D2D27]">
            Phone / WhatsApp
          </label>
          <input
            id="guest-phone"
            type="tel"
            placeholder="+94 77 962 5556"
            value={form.phone}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, phone: e.target.value }));
              if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
            }}
            aria-invalid={Boolean(errors.phone)}
            className="w-full rounded-lg border border-[#C6D3CD] bg-white px-3.5 py-2.5 text-sm text-[#111D19] placeholder:text-[#8A9A93] focus:border-[#0F5C4D] focus:outline-2 focus:outline-[#0F5C4D]/25"
          />
          {errors.phone && (
            <p className="flex items-center gap-1.5 text-xs text-[#A62828]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.phone}</span>
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="guest-notes" className="block text-sm font-medium text-[#1D2D27]">
          Hotel Pickup or Optional Fish Spa Request
        </label>
        <textarea
          id="guest-notes"
          rows={2}
          placeholder="Staying in Bentota / Aluthgama, would like to include fish spa stop..."
          value={form.notes}
          onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
          className="w-full rounded-lg border border-[#C6D3CD] bg-white px-3.5 py-2.5 text-sm text-[#111D19] placeholder:text-[#8A9A93] focus:border-[#0F5C4D] focus:outline-2 focus:outline-[#0F5C4D]/25"
        />
      </div>

      <button
        type="submit"
        className="w-full py-3.5 px-6 text-sm sm:text-base font-semibold text-white bg-[#0F5C4D] rounded-lg hover:bg-[#0B463A] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D]"
      >
        Book Now
      </button>
    </form>
  );
}
