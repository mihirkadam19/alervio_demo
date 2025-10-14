import {z} from "zod";
import { tool } from "@langchain/core/tools"



// Google Places API tool - list restaurants for a given location
// location: city string (e.g., "San Francisco") OR "lat,lng" (e.g., "37.7749,-122.4194")

const googlePlacesApiSchema = z.object({
  location: z.string().describe("City or 'lat,lng' to search around"),
  radius: z.number().int().positive().max(50000).optional().describe("Radius in meters; required for lat,lng"),
  keyword: z.string().optional().describe("Optional keyword filter, e.g., 'gluten-free'"),
});

export const googlePlacesApiTool = tool(
  async (input: unknown) => {
    const { location, radius, keyword } = input as { location: string; radius?: number; keyword?: string };
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      return { error: "Google Maps API key not configured." };
    }

    const isLatLng = /^-?\d+\.\d+\s*,\s*-?\d+\.\d+$/.test(location);

    try {
      let url: string;
      if (isLatLng) {
        // Nearby Search for restaurants around coordinates
        const params = new URLSearchParams({
          location: location.replace(/\s+/g, ""),
          radius: String(radius ?? 2000),
          type: "restaurant",
          key: apiKey,
        });
        if (keyword) params.set("keyword", keyword);
        url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?${params.toString()}`;
      } else {
        // Text Search for restaurants in a city/area
        const q = keyword ? `${keyword} restaurants in ${location}` : `restaurants in ${location}`;
        const params = new URLSearchParams({
          query: q,
          type: "restaurant",
          key: apiKey,
        });
        url = `https://maps.googleapis.com/maps/api/place/textsearch/json?${params.toString()}`;
      }

      const res = await fetch(url);
      if (!res.ok) {
        return { error: `Google Places error: HTTP ${res.status}` };
      }
      const data = await res.json();
      if (data.status && data.status !== "OK") {
        return { error: `Google Places status: ${data.status}${data.error_message ? ` - ${data.error_message}` : ""}` };
      }

      const restaurants = (data.results || []).slice(0, 10).map((r: any) => ({
        name: r.name ?? "Unnamed Restaurant",
        address: r.formatted_address ?? r.vicinity ?? "",
        rating: r.rating ?? 0,
        reviews: r.user_ratings_total ?? 0,
        openNow:
          r.opening_hours?.open_now === undefined
            ? "Unknown"
            : r.opening_hours.open_now
            ? "Open now"
            : "Closed now",
        location: `${r.geometry?.location?.lat ?? ""}, ${r.geometry?.location?.lng ?? ""}`,
        imageSrc: r.photos
          ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=600&photo_reference=${r.photos[0].photo_reference}&key=${apiKey}`
          : "https://via.placeholder.com/600x240?text=No+image+available",
        placeId: r.place_id,
      }));

      return {
        success: true,
        count: restaurants.length,
        restaurants,
      };
    } catch (err: any) {
      return { error: `Failed to fetch Google Places: ${err?.message || "Unknown error"}` };
    }
  },
  {
    name: "googlePlacesApi",
    description: "List restaurants for a given city or coordinates (JSON structured output).",
    schema: googlePlacesApiSchema,
  }
);