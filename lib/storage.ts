/**
 * Booking storage — Supabase primary with in-memory + localStorage fallback.
 *
 * In production (Vercel): reads NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
 *   and writes to the `bookings` table (schema in supabase/schema.sql).
 * If Supabase is not configured: falls back to an in-memory Map (dev) which
 * survives restarts only via localStorage on the client side.
 */

import { BookingData } from '@/data/siteData';

export interface BookingRecord extends BookingData {
  id: string;
  bookingId: string;
  status: 'pending' | 'confirmed' | 'completed';
  timeSlot?: string;
  paymentVerified: boolean;
  slipUrl?: string;
  createdAt: number;
  updatedAt: number;
  ip?: string;
  country?: string;
}

// ── In-memory fallback ──────────────────────────────────────────────────────
const MEM_STORE = new Map<string, BookingRecord>();
const LS_FALLBACK_KEY = 'brs_bookings_fallback';
const LS_ACTIVE_KEY = 'brs_active_booking';

function loadFromLS() {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    if (raw) {
      const entries: BookingRecord[] = JSON.parse(raw);
      entries.forEach(b => MEM_STORE.set(b.bookingId, b));
    }
  } catch { /* ignore */ }
}

function saveToLS() {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(Array.from(MEM_STORE.values())));
  } catch { /* quota */ }
}

loadFromLS();

// ── Supabase primary ────────────────────────────────────────────────────────
let _supabase: { from(table: string): any } | null = null;

function getSupabase() {
  if (_supabase) return _supabase;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  // Dynamic import — only loaded when Supabase is configured
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { createClient } = require('@supabase/supabase-js');
  _supabase = createClient(url, key, { auth: { persistSession: false } });
  return _supabase;
}

// ── Public API ─────────────────────────────────────────────────────────────

export async function saveBooking(record: Omit<BookingRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<BookingRecord> {
  const now = Date.now();
  const full: BookingRecord = {
    ...record,
    id: record.bookingId,
    createdAt: now,
    updatedAt: now,
  };

  const sb = getSupabase();
  if (sb) {
    try {
      const { data, error } = await sb.from('bookings').insert({
        booking_id: full.bookingId,
        package_id: full.packageId,
        date: full.date,
        time_slot: full.timeSlot,
        adults: full.adults,
        children: full.children,
        infants: full.infants,
        full_name: full.fullName,
        phone: full.phone,
        email: full.email,
        hotel_pickup: full.hotelPickup,
        status: full.status,
        payment_verified: full.paymentVerified,
        slip_url: full.slipUrl,
        ip: full.ip,
        country: full.country,
        created_at: now,
        updated_at: now,
      }).select('*').single();
      if (!error && data) return mapRow(data);
    } catch { /* fall through to memory */ }
  }

  // Fallback
  MEM_STORE.set(full.bookingId, full);
  saveToLS();
  return full;
}

export async function getBooking(bookingId: string): Promise<BookingRecord | null> {
  const sb = getSupabase();
  if (sb) {
    try {
      const { data, error } = await sb.from('bookings').select('*').eq('booking_id', bookingId).single();
      if (!error && data) return mapRow(data);
    } catch { /* fall through */ }
  }
  return MEM_STORE.get(bookingId) || null;
}

export async function updateBooking(bookingId: string, patch: Partial<BookingRecord>): Promise<BookingRecord | null> {
  const updates = { ...patch, updated_at: Date.now() };
  const sb = getSupabase();
  if (sb) {
    try {
      const { data, error } = await sb.from('bookings').update({
        time_slot: updates.timeSlot,
        status: updates.status,
        payment_verified: updates.paymentVerified,
        slip_url: updates.slipUrl,
        updated_at: updates.updatedAt,
      }).eq('booking_id', bookingId).select('*').single();
      if (!error && data) {
        const row = mapRow(data);
        MEM_STORE.set(bookingId, row);
        saveToLS();
        return row;
      }
    } catch { /* fall through */ }
  }
  const existing = MEM_STORE.get(bookingId);
  if (existing) {
    const merged = { ...existing, ...patch, updatedAt: updates.updated_at };
    MEM_STORE.set(bookingId, merged);
    saveToLS();
    return merged;
  }
  return null;
}

export async function listBookings(limit = 100): Promise<BookingRecord[]> {
  const sb = getSupabase();
  if (sb) {
    try {
      const { data, error } = await sb.from('bookings').select('*').order('created_at', { ascending: false }).limit(limit);
      if (!error && data) return data.map(mapRow);
    } catch { /* fall through */ }
  }
  return Array.from(MEM_STORE.values()).sort((a, b) => b.createdAt - a.createdAt).slice(0, limit);
}

export function hasActiveBooking(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = localStorage.getItem(LS_ACTIVE_KEY);
    if (!raw) return false;
    const b = JSON.parse(raw);
    if (!b?.bookingId) return false;
    return MEM_STORE.get(b.bookingId)?.status !== 'completed';
  } catch {
    return false;
  }
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function mapRow(row: Record<string, unknown>): BookingRecord {
  return {
    id: String(row.id || row.booking_id),
    bookingId: String(row.booking_id),
    packageId: String(row.package_id),
    date: String(row.date),
    timeSlot: row.time_slot ? String(row.time_slot) : undefined,
    adults: Number(row.adults) || 0,
    children: Number(row.children) || 0,
    infants: Number(row.infants) || 0,
    fullName: String(row.full_name),
    phone: String(row.phone),
    email: row.email ? String(row.email) : undefined,
    hotelPickup: row.hotel_pickup ? String(row.hotel_pickup) : undefined,
    status: (row.status as BookingRecord['status']) || 'pending',
    paymentVerified: Boolean(row.payment_verified),
    slipUrl: row.slip_url ? String(row.slip_url) : undefined,
    createdAt: Number(row.created_at) || Date.now(),
    updatedAt: Number(row.updated_at) || Date.now(),
    ip: row.ip ? String(row.ip) : undefined,
    country: row.country ? String(row.country) : undefined,
  };
}
