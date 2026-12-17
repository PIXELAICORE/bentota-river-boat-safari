"""Minimal Facebook Messenger (Graph API) client for the booking bot."""
import os
import requests

VERSION = os.getenv("FB_GRAPH_VERSION", "v23.0")


def _page_token() -> str:
    token = os.environ.get("FB_PAGE_ACCESS_TOKEN", "")
    if not token:
        raise RuntimeError("FB_PAGE_ACCESS_TOKEN is not set")
    return token


def _post(payload: dict) -> dict:
    resp = requests.post(
        f"https://graph.facebook.com/{VERSION}/me/messaging",
        json=payload,
        headers={"Authorization": f"Bearer {_page_token()}"},
        timeout=30,
    )
    resp.raise_for_status()
    return resp.json()


def send_text(psid: str, text: str) -> dict:
    return _post({
        "recipient": {"id": psid},
        "messaging_type": "RESPONSE",
        "message": {"text": text, "fallback_text": text},
    })


def send_generic_card(
    psid: str,
    title: str,
    subtitle: str,
    image_url: str,
    button_title: str,
    button_url: str,
) -> dict:
    """Send a card with the package image, a confirmation title and a web button."""
    return _post({
        "recipient": {"id": psid},
        "messaging_type": "RESPONSE",
        "attachment": {
            "type": "template",
            "payload": {
                "template_type": "generic",
                "elements": [{
                    "title": title,
                    "subtitle": subtitle,
                    "image_url": image_url,
                    "buttons": [{
                        "type": "web_url",
                        "url": button_url,
                        "title": button_title,
                    }],
                }],
            },
        },
    })


def download_image(attach_id: str) -> bytes:
    """Download an image attachment (invoice / slip) sent by the guest."""
    resp = requests.get(
        f"https://graph.facebook.com/{VERSION}/{attach_id}",
        params={"access_token": _page_token(), "type": "url"},
        timeout=30,
    )
    resp.raise_for_status()
    data = resp.json()
    url = data.get("url") or data.get("permanent_url")
    if not url:
        raise RuntimeError("Could not resolve image URL from attachment")
    img = requests.get(url, timeout=60)
    img.raise_for_status()
    return img.content
