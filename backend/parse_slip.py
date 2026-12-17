"""Heuristic extraction of booking fields from OCR'd text (slip / screenshot)."""
import re

from site_data import find_package, SAFARI_PACKAGES, TIME_SLOTS

AMOUNT_RE = re.compile(r"\$\s?(\d+(?:\.\d{1,2})?)|(\d+(?:\.\d{1,2})?)\s?USD", re.IGNORECASE)
DATE_ISO_RE = re.compile(r"(\d{4})-(\d{1,2})-(\d{1,2})")
DATE_RE = re.compile(r"(\d{1,2})(/)(\d{1,2})\2(\d{2,4})")
PHONE_RE = re.compile(r"(\+\d{1,3}[\s-]?)?(94[\s-]?)?(\d{2,4}[\s-]?)?(\d{3,4})(?:[\s-]?\d{2,4}){0,2}")
GUESTS_RE = re.compile(
    r"\b(\d{1,2})\s*(?:guests?|pax|people|persons?|traveller|travelers|party)\b|\b(?:group|party)\s+of\s+(\d{1,2})\b",
    re.IGNORECASE,
)
NAME_RE = re.compile(
    r"\b(?:Name|Guest|Customer|Booked\s+for|Reserved\s+by|name|guest|customer)"
    r"\s*[:\s-]\s*([A-Z][\w&'.\s]{1,40})"
)
LABEL_WORDS = re.compile(r"\s+(?:Phone|Date|Time|Package|Amount|Group|Duration|Total)\b")
TIME_RE = re.compile(r"\b(0?[1-9]|1[0-6])\s*:([05]\d)(\s?(AM|PM))?\b", re.IGNORECASE)
TIME_WORDS = {
    "early bird": "06:00 AM Early Bird",
    "morning": "08:30 AM Morning Wildlife",
    "midday": "11:00 AM Midday Mangroves",
    "afternoon": "02:00 PM Afternoon Safari",
    "sunset": "04:00 PM Sunset Cruise",
}


def _clean_phone(raw: str) -> str | None:
    digits = re.sub(r"\D", "", raw)
    if not digits:
        return None
    if digits.startswith("0") and len(digits) == 9:
        digits = "94" + digits[1:]
    if digits.startswith("94") and len(digits) in (9, 10):
        return "+" + digits
    if len(digits) in (10, 11) and digits.startswith("94"):
        return "+" + digits
    if 7 <= len(digits) <= 12:
        return digits
    return None


def _extract_guests(t: str) -> int | None:
    """Prefer 'group/party of N' style matches; a stray 'up to 4 guests' in a
    package description must not win over an explicit 'Group Size: 2'."""
    best = None
    for m in GUESTS_RE.finditer(t):
        val = next((g for g in m.groups() if g), None)
        if not val:
            continue
        n = min(max(int(val), 1), 8)
        ctx = t[max(0, m.start() - 15): m.start()].lower()
        if "group" in ctx or "party" in ctx:
            return n
        if best is None:
            best = n
    return best


def _extract_date(t: str) -> str | None:
    # ISO first (YYYY-MM-DD)
    iso = DATE_ISO_RE.search(t)
    if iso:
        y, m, d = int(iso.group(1)), int(iso.group(2)), int(iso.group(3))
        if 2000 <= y <= 2100 and 1 <= m <= 12 and 1 <= d <= 31:
            return f"{y:04d}-{m:02d}-{d:02d}"
    # Slash dates: only use / for day/month (MM/DD or DD/MM) — this avoids
    # mis-reading ISO strings that also contain dashes elsewhere.
    m = DATE_RE.search(t)
    if not m:
        return None
    a, b, c = int(m.group(1)), int(m.group(3)), int(m.group(4))
    if c < 100:
        c += 2000
    if a > 12:  # day/month/year
        day, month, year = a, b, c
    else:  # month/day/year
        month, day, year = a, b, c
        if not (1 <= month <= 12 and 1 <= day <= 31):
            day, month = b, a
    if not (1 <= month <= 12 and 1 <= day <= 31 and 2000 <= year <= 2100):
        return None
    return f"{year:04d}-{month:02d}-{day:02d}"


def _extract_time(t: str) -> str | None:
    m = TIME_RE.search(t)
    if m:
        hour = int(m.group(1))
        minute = m.group(2)
        ampm = (m.group(4) or "").upper()
        if not ampm:
            ampm = "PM" if hour >= 12 else "AM"
        h12 = hour if 1 <= hour <= 12 else hour - 12
        label = f"{h12:02d}:{minute} {ampm}"
        # Snap to the closest known departure slot if close
        for slot in TIME_SLOTS:
            slot_h = slot[:2]
            slot_m = slot[3:5]
            if abs((int(slot_h)) - h12) <= 1 and slot_m == minute:
                return slot
            if slot == f"{h12:02d}:{minute} {ampm}":
                return slot
        return label

    low = t.lower()
    for word, slot in TIME_WORDS.items():
        if word in low:
            return slot
    return None


def extract_booking(text: str) -> dict:
    """Return a booking dict with None for anything not found in the text."""
    t = (text or "").strip()

    pkg = find_package(t)
    amount_usd = None
    amt_m = AMOUNT_RE.search(t)
    if amt_m:
        amount_usd = float(amt_m.group(1) or amt_m.group(2) or 0)
        if amount_usd:
            for p in SAFARI_PACKAGES:
                if abs(amount_usd - p["baseBoatRateUsd"]) <= 1:
                    pkg = p
                    break

    guests = _extract_guests(t)

    name_m = NAME_RE.search(t)
    name = None
    if name_m:
        name = name_m.group(1).strip()
        # Cut off any following label word ("Kavitha Perera Phone" -> "Kavitha Perera")
        cut = LABEL_WORDS.search(name)
        if cut:
            name = name[: cut.start()].strip()
        name = re.sub(r"\s+", " ", name) or None

    phone = None
    # Prefer candidates that explicitly start with '+', then others.
    for cand in re.findall(r"(\+[\d\s-]{7,14})", t):
        p = _clean_phone(cand)
        if p:
            phone = p
            break
    if not phone:
        for cand in re.findall(r"(?<![\d/])\b(\d{7,12})\b", t):
            p = _clean_phone(cand)
            if p:
                phone = p
                break

    return {
        "package": pkg["id"] if pkg else None,
        "package_name": pkg["name"] if pkg else None,
        "date": _extract_date(t),
        "time_slot": _extract_time(t),
        "guests": guests,
        "name": name,
        "phone": phone,
        "amount_usd": amount_usd,
        "raw_text": t[:2000],
        "source": "ocr",
    }
