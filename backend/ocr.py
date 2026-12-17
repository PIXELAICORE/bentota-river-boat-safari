"""
Image -> booking fields.

Strategy (in order):
1. LLM vision (OpenAI-compatible) if OPENAI_API_KEY is set — most reliable,
   returns structured JSON directly.
2. Local Tesseract (pytesseract) if installed — then heuristic parsing.
3. PaddleOCR if installed — then heuristic parsing.

If none is available, raises OcrUnavailable so the bot can ask the guest to
type their details instead.
"""
import base64
import io
import json
import os

from parse_slip import extract_booking


class OcrUnavailable(RuntimeError):
    pass


def _via_llm(image_bytes: bytes) -> dict | None:
    key = os.environ.get("OPENAI_API_KEY")
    if not key:
        return None
    try:
        import openai
    except ImportError:
        return None

    model = os.getenv("LLM_VISION_MODEL", "gpt-4o-mini")
    base_url = os.getenv("OPENAI_BASE_URL")  # optional override for other providers
    client = openai.OpenAI(api_key=key, base_url=base_url) if base_url else openai.OpenAI(api_key=key)

    b64 = base64.b64encode(image_bytes).decode()
    prompt = (
        "You are the booking assistant for Bentota River Boat Safari (Sri Lanka). "
        "The guest sent an image of a payment slip, booking confirmation, or chat screenshot. "
        "Extract booking details and respond with ONLY a JSON object using exactly these keys: "
        "{ \"package\": one of 'mangrove-discovery' | 'grand-cinnamon-expedition' | 'golden-hour-estuary' | null, "
        "\"date\": 'YYYY-MM-DD' or null, "
        "\"time_slot\": a short departure time like '02:00 PM Afternoon Safari' or null, "
        "\"guests\": integer 1-8 or null, "
        "\"name\": guest full name or null, "
        "\"phone\": phone number or null, "
        "\"amount_usd\": number or null, "
        "\"notes\": one short line of anything else relevant or null }. "
        "Use null for anything you cannot clearly read. Do not invent values."
    )
    resp = client.chat.completions.create(
        model=model,
        messages=[{
            "role": "user",
            "content": [
                {"type": "text", "text": prompt},
                {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64}"}},
            ],
        }],
        temperature=0,
        max_tokens=400,
    )
    raw = (resp.choices[0].message.content or "").strip()
    raw = raw.removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    try:
        fields = json.loads(raw)
    except json.JSONDecodeError:
        return None

    return {
        "package": fields.get("package"),
        "package_name": None,
        "date": fields.get("date"),
        "time_slot": fields.get("time_slot"),
        "guests": fields.get("guests"),
        "name": fields.get("name"),
        "phone": fields.get("phone"),
        "amount_usd": fields.get("amount_usd"),
        "notes": fields.get("notes"),
        "source": "llm",
    }


def _via_tesseract(image_bytes: bytes) -> str | None:
    try:
        import pytesseract
        from PIL import Image
    except ImportError:
        return None
    try:
        return pytesseract.image_to_string(Image.open(io.BytesIO(image_bytes)))
    except Exception:
        return None


def _via_paddle(image_bytes: bytes) -> str | None:
    try:
        import paddleocr
        from PIL import Image
        import numpy as np
    except ImportError:
        return None
    try:
        ocr = paddleocr.PaddleOCR(use_angle_cls=False, lang="en")
        arr = np.array(Image.open(io.BytesIO(image_bytes)).convert("RGB"))
        result, _ = ocr(arr)
        lines = []
        for page in result or []:
            for line in page or []:
                text = line[1][0] if isinstance(line[1], (list, tuple)) else str(line)
                lines.append(text)
        return "\n".join(lines)
    except Exception:
        return None


def extract_booking_from_image(image_bytes: bytes) -> dict:
    """Returns dict with booking fields + 'source'. Raises OcrUnavailable if nothing works."""
    # 1) LLM vision
    llm = _via_llm(image_bytes)
    if llm:
        # Resolve package_name from id
        from site_data import find_package
        pkg = find_package(llm.get("package"))
        llm["package_name"] = pkg["name"] if pkg else None
        if llm.get("package") and not pkg:
            llm["package"] = None
        return llm

    # 2) Local OCR + heuristics
    text = _via_tesseract(image_bytes) or _via_paddle(image_bytes)
    if text:
        result = extract_booking(text)
        result["source"] = "ocr"
        return result

    raise OcrUnavailable()
