"""Tools available to the chatbot agent."""

import json
import logging
import os
import re
from typing import Any, Optional

import httpx
from langchain_core.tools import tool

log = logging.getLogger(__name__)

PLACES_URL = "https://places.googleapis.com/v1"
FIELD_MASK = ",".join(
    f"places.{f}"
    for f in (
        "id", "displayName", "formattedAddress", "rating", "userRatingCount",
        "currentOpeningHours.openNow", "location", "photos",
    )
)
PLACEHOLDER_IMAGE = "https://via.placeholder.com/600x240?text=No+image+available"
LAT_LNG_RE = re.compile(r"^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$")


def _to_restaurant(r: dict[str, Any], api_key: str) -> dict[str, Any]:
    """Map a Places API (New) result to the shape the frontend RestaurantCard expects."""
    open_now = (r.get("currentOpeningHours") or {}).get("openNow")
    loc = r.get("location") or {}
    photos = r.get("photos") or []
    return {
        "name": (r.get("displayName") or {}).get("text") or "Unnamed Restaurant",
        "address": r.get("formattedAddress") or "",
        "rating": r.get("rating") or 0,
        "reviews": r.get("userRatingCount") or 0,
        "openNow": "Unknown" if open_now is None else ("Open now" if open_now else "Closed now"),
        "location": f"{loc.get('latitude', '')}, {loc.get('longitude', '')}",
        "imageSrc": (
            f"{PLACES_URL}/{photos[0]['name']}/media?maxWidthPx=600&key={api_key}"
            if photos
            else PLACEHOLDER_IMAGE
        ),
        "placeId": r.get("id"),
    }


@tool(response_format="content_and_artifact")
async def search_restaurants(
    location: str,
    radius: Optional[int] = None,
    keyword: Optional[str] = None,
) -> tuple[str, Optional[dict[str, Any]]]:
    """Find restaurants in a city/area or around coordinates.

    Args:
        location: A city or area name (e.g. "San Francisco") or "lat,lng" coordinates.
        radius: Search radius in meters (max 50000). Only used with lat,lng. Defaults to 2000.
        keyword: Optional filter such as "gluten-free", "vegan" or "sushi".
    """
    api_key = os.getenv("GOOGLE_MAPS_API_KEY")
    if not api_key:
        log.warning("search_restaurants: GOOGLE_MAPS_API_KEY is not configured")
        return "Error: Google Maps API key is not configured.", None

    what = f"{keyword} restaurants" if keyword else "restaurants"
    body: dict[str, Any] = {"includedType": "restaurant", "maxResultCount": 10}
    if LAT_LNG_RE.match(location.strip()):
        lat, lng = (float(x) for x in re.sub(r"\s+", "", location).split(","))
        body["textQuery"] = what
        body["locationBias"] = {
            "circle": {
                "center": {"latitude": lat, "longitude": lng},
                "radius": float(min(radius or 2000, 50000)),
            }
        }
    else:
        body["textQuery"] = f"{what} in {location}"

    headers = {"X-Goog-Api-Key": api_key, "X-Goog-FieldMask": FIELD_MASK}
    try:
        async with httpx.AsyncClient(timeout=15) as client:
            res = await client.post(f"{PLACES_URL}/places:searchText", json=body, headers=headers)
        data = res.json()
    except (httpx.HTTPError, ValueError) as e:
        log.warning("search_restaurants: request to Google Places failed (%s)", type(e).__name__)
        return f"Error: failed to reach Google Places ({type(e).__name__}).", None

    if res.status_code != 200:
        err = data.get("error") or {}
        status = err.get("status") or res.status_code
        log.warning("search_restaurants: Google Places returned %s", status)
        return f"Error: Google Places returned {status}: {err.get('message', '')}".strip(), None

    places = data.get("places") or []
    if not places:
        log.info("search_restaurants: no results (keyword=%r)", keyword)
        return "No restaurants found for that search.", None

    restaurants = [_to_restaurant(r, api_key) for r in places[:10]]
    log.info("search_restaurants: %d restaurant(s) (keyword=%r)", len(restaurants), keyword)

    # The model sees a compact summary (no image URLs, which embed the API key);
    # the full list is returned as an artifact for the HTTP response.
    summary = [
        {k: r[k] for k in ("name", "address", "rating", "reviews", "openNow")}
        for r in restaurants
    ]
    content = json.dumps({"count": len(restaurants), "restaurants": summary})
    return content, {"count": len(restaurants), "restaurants": restaurants}


TOOLS = [search_restaurants]
