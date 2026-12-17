# Bentota River Boat Safari — Booking Bot Backend (Flask)

Facebook Messenger bot that automates your bookings:

```
Guest sends slip image on Messenger
   → Flask webhook downloads it
   → LLM vision / OCR reads package, date, time, guests, name, phone
   → saves to SQLite + auto-replies with confirmation card, reference code,
     and a "Confirm on WhatsApp" button (opens your existing wa.me link)
```

## 1. Run locally

```bash
cd backend
python -m venv venv && venv\Scripts\activate   # Windows
pip install -r requirements.txt
copy .env.example .env    # fill in FB_PAGE_ACCESS_TOKEN
python app.py
```

Test the webhook loopback:
```
curl http://localhost:5000/api/health
```

## 2. Meta setup (one-time, in your Meta developer account)

1. **Meta developer dashboard** → https://developers.facebook.com → create an app
   (type: *Business*) named e.g. "Bentota River Boat Safari Booking".
2. In the app, add the **"Messenger" product** (Configure Messenger → Create a
   System User, copy its access token → this is your `FB_PAGE_ACCESS_TOKEN`).
3. **Webhooks tab** (Messenger → Webhooks):
   - Callback URL: `https://YOUR-BACKEND-URL/webhook`
   - Verify Token: anything, e.g. `bentota-safari-webhook`
     (= `FB_WEBHOOK_VERIFY_TOKEN` in your `.env` — must match exactly)
   - Subscribe to `messaging` events → **Verify** (Meta GETs your `/webhook`
     with `hub.mode=subscribe`; the app responds with the challenge → success)
4. (Optional hardening) Add your app's **App Secret** to `.env` — the webhook
   will then verify `X-Hub-Signature-256`.

### Getting the Page token
- Meta Business Suite → Pages → pick your page → generate a **System User**
  token with *Messenger* + *Pages Messaging* permissions, or use a long-lived
  Page token from Graph API Explorer.

## 3. App Review (required for non-admins to use the bot)

The bot works instantly for **admins/developers of the page**. For the public:

1. In the app dashboard → **App Review** → request permissions:
   - `pages_messaging`
   - `business_management` (if you use a System User)
2. Meta requires: description of use, a demo video / test instructions, and
   (for business features) a **verified business + public website** — your
   Vercel site `bentota-river-boat-safari.vercel.app` satisfies that.
3. After approval, all users can message the page and the bot will receive
   their slips.

> Until review is approved, add yourself (and your captain) as page admins so
> the bot works for you; public users can still use the website + WhatsApp link.

## 4. OCR of slips

| Option | Set this | Notes |
|---|---|---|
| **LLM vision (recommended)** | `OPENAI_API_KEY` (+ optional `OPENAI_BASE_URL`, `LLM_VISION_MODEL`) | Reads screenshots, WhatsApp slips, handwritten notes best. Works on Render without native binaries. |
| Tesseract (free, local) | uncomment `pytesseract` in requirements + install Tesseract binaries | Slower setup on managed hosts; good for clean printed slips. |
| PaddleOCR (free, local) | `paddleocr` | Heavy on memory on small instances. |

If none is available the bot degrades gracefully: it asks the guest to type
their details (the "1 / 2 / 3" package menu still works).

## 5. Deploy (free-tier friendly)

1. Create the repo with the `backend/` folder on GitHub (this repo).
2. **Render** → New Web Service → repo → root directory `backend`.
   - Build: `pip install -r requirements.txt`
   - Start: `gunicorn app:app`
   - Add env vars from `.env.example`.
3. Put the Render URL in Meta's webhook callback URL.
4. Your **site** can optionally POST bookings straight into the backend:
   `POST {WEBHOOK_URL}/api/bookings` (see `POST /api/bookings` in `app.py`)
   — e.g. from a future "save booking" button, while guests still confirm via
   WhatsApp.

`GET /api/bookings` lists recent bookings for your quick manual check.

## Files

- `app.py` — Flask app: webhook, message handling, booking logic, public API
- `messenger.py` — Graph API client (send text/card, download guest images)
- `ocr.py` — image → fields (LLM vision first, tesseract/paddle fallback)
- `parse_slip.py` — regex heuristics over OCR'd text (dates, phones, guests)
- `site_data.py` — package/price/slot data mirrored from `data/siteData.ts`
  (**keep in sync** when you change packages or prices)
- `storage.py` — SQLite persistence (`data/bookings.db`, auto-created)
