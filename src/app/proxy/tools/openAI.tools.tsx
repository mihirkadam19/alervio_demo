import {z} from "zod";
import { tool } from "@langchain/core/tools"


// demo weather tool
const weatherSchema = z.object({
    city: z.string().describe("The city to get the weather for"),
})

export const weatherApiTool = tool(
    async (input: unknown) => {
      const { city } = input as { city: string };
      return `The weather in ${city} is sunny, 20°C`;
    },
    {
      name: "weatherApi",
      description: "Check the weather in a specified city.",
      schema: weatherSchema,
    }
  );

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
      return 'Google Maps API key not configured.';
    }

    const isLatLng = /^-?\d+\.\d+\s*,\s*-?\d+\.\d+$/.test(location);

    try {
      let url: string;
      if (isLatLng) {
        // Nearby Search for restaurants around coordinates
        const params = new URLSearchParams({
          location: location.replace(/\s+/g, ''),
          radius: String(radius ?? 2000),
          type: 'restaurant',
          key: apiKey,
        });
        if (keyword) params.set('keyword', keyword);
        url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?${params.toString()}`;
      } else {
        // Text Search for restaurants in a city/area
        const q = keyword ? `${keyword} restaurants in ${location}` : `restaurants in ${location}`;
        const params = new URLSearchParams({
          query: q,
          type: 'restaurant',
          key: apiKey,
        });
        url = `https://maps.googleapis.com/maps/api/place/textsearch/json?${params.toString()}`;
      }

      const res = await fetch(url);
      if (!res.ok) {
        return `Google Places error: HTTP ${res.status}`;
      }
      const data = await res.json();
      if (data.status && data.status !== 'OK') {
        // Could be ZERO_RESULTS, OVER_QUERY_LIMIT, etc.
        return `Google Places status: ${data.status}${data.error_message ? ` - ${data.error_message}` : ''}`;
      }

      const restaurants = (data.results || []).slice(0, 10).map((r: any) => ({
        name: r.name,
        address: r.formatted_address ?? r.vicinity ?? '',
        rating: r.rating ?? null,
        reviews: r.user_ratings_total ?? null,
        placeId: r.place_id,
        openNow: r.opening_hours?.open_now ?? null,
        location: r.geometry?.location ?? null,
      }));

      // Return a friendly, formatted text response with subsections
      const lines: string[] = [];
      lines.push(`Here are up to ${restaurants.length} restaurant suggestions near ${location}:`);
      lines.push('');
      restaurants.forEach((r: any, idx: number) => {
        const ratingStr = r.rating ? `${r.rating}★${r.reviews ? ` (${r.reviews})` : ''}` : 'No rating';
        const openStr = r.openNow === null ? '' : r.openNow ? 'Open now' : 'Closed now';
        lines.push(`${idx + 1}. ${r.name}`);
        if (ratingStr) lines.push(`   - Rating: ${ratingStr}`);
        if (r.address) lines.push(`   - Address: ${r.address}`);
        if (openStr) lines.push(`   - Status: ${openStr}`);
        lines.push('');
      });
      if (restaurants.length === 0) {
        lines.push('No restaurants found. Try a different location, radius, or keyword.');
      }
      return lines.join('\n');
    } catch (err: any) {
      return `Failed to fetch Google Places: ${err?.message || 'Unknown error'}`;
    }
  },
  {
    name: 'googlePlacesApi',
    description: 'List restaurants for a given city or lat,lng using Google Places.',
    schema: googlePlacesApiSchema,
  }
);