"""
Mirrored booking data for the Flask backend.
KEEP IN SYNC with the frontend data/siteData.ts (SAFARI_PACKAGES, TIME_SLOTS).
"""
import os
import re

SITE_URL = os.getenv("SITE_URL", "https://bentota-river-boat-safari.vercel.app")

WHATSAPP_NUMBER = "94779625556"
PHONE_DISPLAY = "+94 77 962 5556"

# Must match data/siteData.ts SAFARI_PACKAGES
SAFARI_PACKAGES = [
    {
        "id": "mangrove-discovery",
        "name": "Classic Bentota Mangrove & Wildlife Cruise",
        "duration": "2 Hours",
        "departureWindows": "06:30 / 09:30 / 14:30",
        "baseBoatRateUsd": 45,
        "maxGuestsIncluded": 4,
        "extraGuestUsd": 10,
        "image": "/images/through-mangrove-forest-1.jpg",
    },
    {
        "id": "grand-cinnamon-expedition",
        "name": "Grand Bentota River & Village Life Safari",
        "duration": "3 Hours",
        "departureWindows": "06:00 / 09:00 / 13:30",
        "baseBoatRateUsd": 65,
        "maxGuestsIncluded": 4,
        "extraGuestUsd": 12,
        "image": "/images/bentota-river-safari-6.jpg",
    },
    {
        "id": "golden-hour-estuary",
        "name": "Late Afternoon & Estuary Sunset Cruise",
        "duration": "2 Hours",
        "departureWindows": "16:00 Daily",
        "baseBoatRateUsd": 55,
        "maxGuestsIncluded": 4,
        "extraGuestUsd": 10,
        "image": "/images/bentota-river-safari.jpg",
    },
]

TIME_SLOTS = [
    "06:00 AM Early Bird",
    "08:30 AM Morning Wildlife",
    "11:00 AM Midday Mangroves",
    "02:00 PM Afternoon Safari",
    "04:00 PM Sunset Cruise",
]

# Keywords that map free text / OCR output to a package id
PACKAGE_KEYWORDS = {
    "mangrove-discovery": ["mangrove", "wildlife", "classic"],
    "grand-cinnamon-expedition": ["cinnamon", "village", "grand", "expedition", "complete"],
    "golden-hour-estuary": ["sunset", "estuary", "golden", "afternoon cruise"],
}


def find_package(query: str | None) -> dict | None:
    """Find the closest package by id, number, or keyword match on free text."""
    if not query:
        return None
    q = query.lower().strip()
    for pkg in SAFARI_PACKAGES:
        if pkg["id"] == q:
            return pkg

    # "safari 2", "package 2", "option 2", "trip 2" -> index into the list
    num = re.search(r"\b(?:safari|package|option|trip|plan|charter)\s*(\d{1})\b", q)
    if num:
        idx = int(num.group(1))
        if 1 <= idx <= len(SAFARI_PACKAGES):
            return SAFARI_PACKAGES[idx - 1]
    # A leading bare digit (menu reply "1"/"2"/"3")
    if re.fullmatch(r"\d{1}", q):
        idx = int(q)
        if 1 <= idx <= len(SAFARI_PACKAGES):
            return SAFARI_PACKAGES[idx - 1]

    for pkg in SAFARI_PACKAGES:
        for kw in PACKAGE_KEYWORDS[pkg["id"]]:
            if kw in q:
                return pkg
    return None


def estimate_total_usd(pkg: dict, guests: int) -> int:
    extra = max(0, (guests or 0) - pkg["maxGuestsIncluded"])
    return pkg["baseBoatRateUsd"] + extra * pkg["extraGuestUsd"]
