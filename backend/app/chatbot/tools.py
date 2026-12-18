"""Tools available to the chatbot agent."""

import json
import os
import re
from typing import Any, Optional

import httpx
from langchain_core.tools import tool

PLACES_BASE = "https://maps.googleapis.com/maps/api/place"
PLACEHOLDER_IMAGE = "https://via.placeholder.com/600x240?text=No+image+available"
LAT_LNG_RE = re.compile(r"^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$")


def _to_restaurant(r: dict[str, Any], api_key: str) -> dict[str, Any]:
    """Map a raw Places result to the shape the frontend RestaurantCard expects."""
    open_now = (r.get("opening_hours") or {}).get("open_now")
    loc = (r.get("geometry") or {}).get("location") or {}
    photos = r.get("photos") or []
    return {
        "name": r.get("name") or "Unnamed Restaurant",
        "address": r.get("formatted_address") or r.get("vicinity") or "",
        "rating": r.get("rating") or 0,
        "reviews": r.get("user_ratings_total") or 0,
        "openNow": "Unknown" if open_now is None else ("Open now" if open_now else "Closed now"),
        "location": f"{loc.get('lat', '')}, {loc.get('lng', '')}",
        "imageSrc": (
            f"{PLACES_BASE}/photo?maxwidth=600&photo_reference={photos[0]['photo_reference']}&key={api_key}"
            if photos
            else PLACEHOLDER_IMAGE
        ),
        "placeId": r.get("place_id"),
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
        return "Error: Google Maps API key is not configured.", None

    if LAT_LNG_RE.match(location.strip()):
        url = f"{PLACES_BASE}/nearbysearch/json"
        params = {
            "location": re.sub(r"\s+", "", location),
            "radius": min(radius or 2000, 50000),
            "type": "restaurant",
            "key": api_key,
        }
        if keyword:
            params["keyword"] = keyword
    else:
        url = f"{PLACES_BASE}/textsearch/json"
        query = f"{keyword} restaurants in {location}" if keyword else f"restaurants in {location}"
        params = {"query": query, "type": "restaurant", "key": api_key}

    try:
        async with httpx.AsyncClient(timeout=15) as client:
            res = await client.get(url, params=params)
        res.raise_for_status()
        data = res.json()
    except httpx.HTTPError as e:
        return f"Error: failed to reach Google Places ({type(e).__name__}).", None

    status = data.get("status")
    if status == "ZERO_RESULTS":
        return "No restaurants found for that search.", None
    if status != "OK":
        return f"Error: Google Places returned {status}: {data.get('error_message', '')}".strip(), None

    restaurants = [_to_restaurant(r, api_key) for r in data.get("results", [])[:10]]

    # The model sees a compact summary (no image URLs, which embed the API key);
    # the full list is returned as an artifact for the HTTP response.
    summary = [
        {k: r[k] for k in ("name", "address", "rating", "reviews", "openNow")}
        for r in restaurants
    ]
    content = json.dumps({"count": len(restaurants), "restaurants": summary})
    return content, {"count": len(restaurants), "restaurants": restaurants}


TOOLS = [search_restaurants]
