"""
Bentota River Boat Safari — Messenger booking bot backend.

- Receives Facebook Messenger webhook messages (guest's slip image / text)
- Extracts booking details (LLM vision preferred, local OCR fallback)
- Saves the booking to SQLite, auto-replies with a confirmation card +
  WhatsApp confirmation link + reference code
- Exposes public JSON APIs (/api/...) that the Next.js site can call

Run:  python app.py   (expects port from $PORT, e.g. Railway/Render)
"""
import hashlib
import hmac
import json
import logging
import os
import re
import secrets
import time

from flask import Flask, jsonify, request

import messenger
import storage
from ocr import OcrUnavailable, extract_booking_from_image
from site_data import (
    SITE_URL,
    TIME_SLOTS,
    estimate_total_usd,
    find_package,
)

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("brs-bot")

app = Flask(__name__)

WEBHOOK_VERIFY_TOKEN = os.environ.get("FB_WEBHOOK_VERIFY_TOKEN", "bentota-safari-webhook")
APP_SECRET = os.environ.get("FB_APP_SECRET", "")  # optional, enables signature checks

MENU_TEXT = (
    "🛶 Welcome to Bentota River Boat Safari!\n\n"
    "To book, send me a photo of your payment slip or booking confirmation, "
    "and I'll set up your reservation automatically.\n\n"
    "Or reply with the number of a package:\n"
    "1. Classic Mangrove & Wildlife Cruise — 2h, $45\n"
    "2. Grand River & Village Life Safari — 3h, $65\n"
    "3. Estuary Sunset Cruise — 2h, $55\n\n"
    "Departures: 06:00 / 08:30 / 11:00 / 14:00 / 16:00 · Max 8 guests per boat."
)


# ---------------------------------------------------------------- signature
def verify_signature() -> bool:
    """Verify X-Hub-Signature-256 (optional hardening)."""
    if not APP_SECRET:
        return True
    sig = request.headers.get("X-Hub-Signature-256", "")
    if not sig.startswith("sha256="):
        return False
    expected = hmac.new(
        APP_SECRET.encode(), request.get_data(), hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(sig.split("=", 1)[1], expected)


def make_ref() -> str:
    year = time.strftime("%Y")
    rand = "".join(secrets.choice("0123456789") for _ in range(4))
    return f"BRS-{year}-{rand}"


# ------------------------------------------------------------------- webhook
@app.get("/webhook")
def webhook_verify():
    mode = request.args.get("hub.mode")
    token = request.args.get("hub.verify_token")
    challenge = request.args.get("hub.challenge")
    if mode == "subscribe" and token == WEBHOOK_VERIFY_TOKEN:
        log.info("Webhook verified, returning challenge %s", challenge)
        return (challenge, 200, {"Content-Type": "text/plain"})
    return "Invalid verify token", 403


@app.post("/webhook")
def webhook_message():
    if not verify_signature():
        log.warning("Rejected webhook: bad signature")
        return "Forbidden", 403

    data = request.get_json(silent=True) or {}
    entry = (data.get("entry") or [{}])[0]
    msg = (entry.get("messaging") or [{}])[0]
    psid = msg.get("sender", {}).get("psid")
    if not psid:
        return jsonify({"status": "no-psid"}), 200
    log.info("Message from %s: %s", psid, json.dumps(msg.get("message", {}))[:500])

    try:
        handle_message(psid, msg)
    except OcrUnavailable:
        messenger.send_text(
            psid,
            "Sorry, I couldn't read that image clearly 📷\n\n"
            "You can type your booking details instead, like:\n"
            "'Safari 2, 25 December, 02:00 PM, 4 guests, Kavitha Perera, +94 77 962 5556'\n\n"
            "Or book directly on the website: "
            f"{SITE_URL}/contact#booking",
        )
    except Exception:
        log.exception("Error handling message")
        messenger.send_text(
            psid,
            "Sorry, something went wrong while processing your booking. "
            f"Please book directly on the website: {SITE_URL}/contact#booking",
        )
    return jsonify({"status": "ok"}), 200


def handle_message(psid: str, msg: dict) -> None:
    mtype = msg.get("message", {}).get("mimeType") or ""
    attachments = msg.get("message", {}).get("attachments") or []

    if mtype == "image" and attachments:
        image_id = attachments[0].get("payload", {}).get("url")
        if not image_id:
            return
        image_bytes = messenger.download_image(image_id)
        fields = extract_booking_from_image(image_bytes)
        fields["psid"] = psid
        finalize_booking(fields, psid)
        return

    text = (msg.get("message", {}).get("text") or "").strip()
    if not text:
        messenger.send_text(psid, MENU_TEXT)
        return

    # "1", "2", "3", "safari 2", or free text that mentions a package
    low = text.lower()
    pkg = find_package(low)
    is_pkg_selection = re.fullmatch(r"\s*(?:safari|package|option|trip|plan|charter)?\s*(\d{1})\s*", low) or re.search(
        r"\b(?:safari|package|option|trip|plan|charter)\s*\d{1}\b", low
    )
    if pkg and is_pkg_selection:
        messenger.send_text(
            psid,
            f"✅ You selected: {pkg['name']} (${pkg['baseBoatRateUsd']} for up to "
            f"{pkg['maxGuestsIncluded']} guests, +${pkg['extraGuestUsd']} per extra guest).\n\n"
            "Now send me a photo of your payment slip / booking confirmation "
            "with your name, phone, date & departure time on it — and I'll "
            "confirm your reservation automatically.",
        )
        return

    if "slip" in low or "booking" in low or "payment" in low or pkg:
        fields = {
            "package": pkg["id"] if pkg else None,
            "package_name": pkg["name"] if pkg else None,
            "date": None,
            "time_slot": None,
            "guests": None,
            "name": None,
            "phone": None,
            "amount_usd": None,
            "notes": text,
            "psid": psid,
            "source": "text",
        }
        finalize_booking(fields, psid, partial=True)
        return

    messenger.send_text(psid, MENU_TEXT)


def finalize_booking(fields: dict, psid: str, partial: bool = False) -> None:
    pkg = find_package(fields.get("package") or fields.get("package_name"))
    guests = fields.get("guests")
    total = estimate_total_usd(pkg, guests or 0) if pkg else None
    ref = make_ref()

    record = {
        "package_id": pkg["id"] if pkg else None,
        "package_name": pkg["name"] if pkg else fields.get("package_name"),
        "date": fields.get("date"),
        "time_slot": fields.get("time_slot"),
        "guests": guests,
        "name": fields.get("name"),
        "phone": fields.get("phone"),
        "amount_usd": fields.get("amount_usd"),
        "estimated_total_usd": total,
        "notes": fields.get("notes"),
        "source": fields.get("source"),
        "psid": psid,
    }
    storage.save_booking(record, ref)
    log.info("Saved booking %s: %s", ref, {k: v for k, v in record.items() if v})

    if pkg:
        img = SITE_URL + pkg.get("image", "")
        subtitle_bits = []
        if fields.get("date"):
            subtitle_bits.append(fields["date"])
        if fields.get("time_slot"):
            subtitle_bits.append(fields["time_slot"])
        if fields.get("guests"):
            subtitle_bits.append(f"{fields['guests']} guest" + ("s" if fields["guests"] > 1 else ""))
        if fields.get("phone"):
            subtitle_bits.append(fields["phone"])
        subtitle = " · ".join(subtitle_bits) or "See details below"
        messenger.send_generic_card(
            psid,
            title=f"Reservation Request {ref}",
            subtitle=subtitle,
            image_url=img,
            button_title="Confirm on WhatsApp",
            button_url=whatsapp_url(record, ref),
        )

    lines = [
        "✅ Your boat safari request has been recorded!",
        f"🔖 Reference: {ref}",
    ]
    if record.get("package_name"):
        lines.append(f"🛶 {record['package_name']}")
    missing = []
    if not record.get("date"):
        missing.append("date")
    if not record.get("time_slot"):
        missing.append("departure time")
    if not record.get("phone"):
        missing.append("phone")
    if not record.get("name"):
        missing.append("name")
    if missing and not partial:
        lines.append(f"Please confirm these details: {', '.join(missing)}.")
    lines.append("Tap the card above to confirm with our captain on WhatsApp for instant approval.")
    messenger.send_text(psid, "\n".join(lines))


def whatsapp_url(record: dict, ref: str) -> str:
    from urllib.parse import quote

    pkg_name = record.get("package_name") or "safari"
    lines = [
        f"Hello Bentota River Boat Safari, I would like to confirm {ref}:",
        f"Package: {pkg_name}",
        f"Date: {record.get('date') or '—'}",
        f"Time: {record.get('time_slot') or '—'}",
        f"Group Size: {record.get('guests') or '—'}",
        f"Name: {record.get('name') or '—'}",
        f"Phone: {record.get('phone') or '—'}",
        f"Estimated Total: ${record.get('estimated_total_usd') or '—'} USD"
        if record.get("estimated_total_usd")
        else "",
    ]
    text = "\n".join(l for l in lines if l)
    return f"https://wa.me/{os.environ.get('WHATSAPP_NUMBER', '94779625556')}?text={quote(text)}"


# ------------------------------------------------------------- public API
@app.get("/api/health")
def health():
    return jsonify({
        "status": "ok",
        "ocr_backend": "llm" if os.environ.get("OPENAI_API_KEY") else "tesseract-or-paddle",
        "time": int(time.time()),
    })


@app.get("/api/bookings")
def list_bookings():
    """Recent bookings — for your internal dashboard / quick check."""
    return jsonify(storage.recent(100))


@app.post("/api/bookings")
def create_booking():
    """Let the website's form POST a booking directly to the backend
    (optional alternative to the WhatsApp-only flow)."""
    body = request.get_json(silent=True) or {}
    ref = make_ref()
    pkg = find_package(body.get("package_id") or body.get("package"))
    guests = body.get("guests")
    record = {
        "package_id": pkg["id"] if pkg else (body.get("package_id") or None),
        "package_name": pkg["name"] if pkg else None,
        "date": body.get("date"),
        "time_slot": body.get("time_slot"),
        "guests": guests,
        "name": body.get("name"),
        "phone": body.get("phone"),
        "amount_usd": None,
        "estimated_total_usd": estimate_total_usd(pkg, guests or 0) if pkg else None,
        "notes": body.get("notes"),
        "source": "website",
        "psid": body.get("psid"),
    }
    storage.save_booking(record, ref)
    return jsonify({"status": "saved", "ref": ref, "record": record}), 201


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    log.info("Starting backend on port %s", port)
    app.run(host="0.0.0.0", port=port)
