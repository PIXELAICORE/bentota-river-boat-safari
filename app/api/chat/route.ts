import { NextRequest, NextResponse } from 'next/server';
import { SAFARI_PACKAGES, SITE_CONFIG } from '@/data/siteData';

/**
 * /api/chat — secure server-side Gemini chatbot.
 *
 * - The API key is read from process.env.GEMINI_API_KEY on the SERVER only.
 *   It is NEVER exposed to the browser (no NEXT_PUBLIC_ prefix, never in
 *   any response).
 * - Per-IP sliding-window rate limiting prevents spam.
 * - The system prompt is restricted to Bentota River Boat Safari topics.
 */

// ---------------------------------------------------------------------------
// Scoped knowledge base (built from the same source as the site)
// ---------------------------------------------------------------------------

function buildSystemPrompt(): string {
  const packages = SAFARI_PACKAGES.map(
    (p, i) =>
      `${i + 1}. ${p.name} — ${p.duration}. From $${p.baseBoatRateUsd} USD (up to ${p.maxGuestsIncluded} guests included, +$${p.extraGuestUsd} per extra guest). Departure windows: ${p.departureWindows}. Highlights: ${p.highlights.join(', ')}.`
  ).join('\n');

  return `You are the official assistant for ${SITE_CONFIG.legalName} (${SITE_CONFIG.brandName}), a private boat tour operator in Bentota / Aluthgama, Sri Lanka.

STRICT TOPIC RULE: You answer ONLY questions about this safari business — its boat packages, prices, departure times, route, wildlife, booking, payment, hotel pickup, fish spa, or contact details. If the user asks about anything else (other companies, school work, coding, general knowledge, current events, other locations), politely say that you only help with this boat safari and suggest they ask a different assistant, then gently offer to help with a safari question.

Never invent prices, schedules or facilities. Use only these verified facts:

PACKAGES:
${packages}

FACTS:
- Operating hours: ${SITE_CONFIG.operatingHours}
- Maximum 8 guests per private boat; life jackets provided for all passengers.
- Group size pricing: base rate covers the included guests; extra guests cost the listed per-extra-guest amount.
- Payment: LKR bank transfer (include the Order ID in the transfer remarks, then send a payment slip screenshot for verification) or pay at the pier in USD.
- Optional: riverside fish spa stop and Ceylon cinnamon island visit; hotel pickup in Bentota / Aluthgama available on request.
- Route: departure pier → mangrove tunnels → crocodile/monitor wildlife bends → village fishing + cinnamon island → estuary return.
- Wildlife: estuarine crocodiles, Asian water monitors, stork-billed kingfishers, brahminy kites, langurs, macaques, flying foxes.
- Location: ${SITE_CONFIG.locationShort} (${SITE_CONFIG.coordinates}).
- Contact: ${SITE_CONFIG.phoneDisplay} (call / WhatsApp) · ${SITE_CONFIG.email}.
- Website: https://bentota-river-boat-safari.vercel.app

STYLE: Warm, short and practical — under 120 words per answer. For any booking/pricing question, end by inviting them to book on the website or via WhatsApp at ${SITE_CONFIG.phoneDisplay}. Use plain text (no markdown).`;
}

// ---------------------------------------------------------------------------
// Rate limiting — per-IP sliding window (in-memory; see README note below)
// ---------------------------------------------------------------------------

const RATE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const RATE_MAX_REQUESTS = 20; // per IP per window
const buckets = new Map<string, number[]>();

function rateLimit(ip: string, now = Date.now()) {
  const windowStart = now - RATE_WINDOW_MS;
  const fresh = (buckets.get(ip) ?? []).filter((t) => t > windowStart);
  if (fresh.length >= RATE_MAX_REQUESTS) {
    buckets.set(ip, fresh);
    // seconds until the oldest entry in the window expires
    const retryAfterSec = Math.max(1, Math.ceil((fresh[0] + RATE_WINDOW_MS - now) / 1000));
    return { allowed: false as const, retryAfterSec };
  }
  fresh.push(now);
  buckets.set(ip, fresh);
  // prune the map occasionally so it can't grow unbounded
  if (buckets.size > 2000) {
    for (const [key, list] of buckets) {
      const kept = list.filter((t) => t > windowStart);
      if (kept.length) buckets.set(key, kept);
      else buckets.delete(key);
    }
  }
  return { allowed: true as const, retryAfterSec: 0 };
}

function clientIp(req: NextRequest): string {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return req.headers.get('x-real-ip') ?? 'unknown';
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

interface HistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

const MAX_HISTORY = 10; // last N messages sent as context
const MAX_MESSAGE_CHARS = 1000;

function sanitizeHistory(history: unknown): HistoryMessage[] {
  if (!Array.isArray(history)) return [];
  return history
    .filter((m) => m && typeof m === 'object')
    .map((m) => {
      const role = (m as { role?: unknown }).role;
      const content = (m as { content?: unknown }).content;
      if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') return null;
      return { role, content: content.slice(0, MAX_MESSAGE_CHARS) };
    })
    .filter((m): m is HistoryMessage => m !== null)
    .slice(-MAX_HISTORY);
}

// ---------------------------------------------------------------------------
// POST /api/chat
// ---------------------------------------------------------------------------

export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  const rl = rateLimit(ip);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many messages. Please slow down and try again soon.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const message =
    typeof (body as { message?: unknown })?.message === 'string'
      ? ((body as { message: string }).message.trim() || '').slice(0, MAX_MESSAGE_CHARS)
      : '';
  if (!message) {
    return NextResponse.json({ error: 'Message is required.' }, { status: 400 });
  }
  const history = sanitizeHistory((body as { history?: unknown }).history);

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    // Key not configured yet — fail closed, never echo anything about the env.
    return NextResponse.json(
      { error: 'The chat assistant is not available right now. Please book via WhatsApp or the website.' },
      { status: 503 }
    );
  }

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  try {
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key, // key stays on the server, sent via header (not URL)
        },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: buildSystemPrompt() }] },
          contents: [
            ...history.map((m) => ({
              role: m.role === 'user' ? 'user' : 'model',
              parts: [{ text: m.content }],
            })),
            { role: 'user', parts: [{ text: message }] },
          ],
          generationConfig: { temperature: 0.4, maxOutputTokens: 512 },
        }),
      }
    );

    if (upstream.status === 429) {
      return NextResponse.json(
        { error: 'The assistant is busy. Please try again in a minute.' },
        { status: 429 }
      );
    }
    if (!upstream.ok) {
      const text = await upstream.text().catch(() => '');
      console.error('[/api/chat] Gemini error', upstream.status, text.slice(0, 500));
      return NextResponse.json(
        { error: 'Could not reach the chat assistant. Please try again or use WhatsApp.' },
        { status: 502 }
      );
    }

    const data: {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    } = await upstream.json();
    const reply =
      data.candidates?.[0]?.content?.parts
        ?.filter((p) => typeof p.text === 'string')
        .map((p) => p.text as string)
        .join('')
        .trim() || 'Sorry, I could not generate a reply. Please try again or contact us on WhatsApp.';

    return NextResponse.json({ reply });
  } catch (err) {
    console.error('[/api/chat] request failed:', err);
    return NextResponse.json(
      { error: 'Could not reach the chat assistant. Please try again or use WhatsApp.' },
      { status: 502 }
    );
  }
}
