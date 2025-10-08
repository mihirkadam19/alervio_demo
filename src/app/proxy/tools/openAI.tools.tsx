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



/**
 * Tool: restaurantMenuScannerTool
 * Description:
 * Given a restaurant name (and optional city), this tool searches Google Places
 * and fetches menu or related details using the Places Details API.
 */
const restaurantMenuSchema = z.object({
  restaurant: z.string().describe("Restaurant name, optionally with location, e.g., 'Nopa San Francisco'"),
});

export const restaurantMenuScannerTool = tool(
  async (input: unknown) => {
    const { restaurant } = input as { restaurant: string };
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;

    if (!apiKey) {
      return "Google Maps API key not configured.";
    }

    try {
      // 1️⃣ Search for the restaurant by name/location text
      const searchParams = new URLSearchParams({
        query: restaurant,
        type: "restaurant",
        key: apiKey,
      });

      const searchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?${searchParams.toString()}`;
      const searchRes = await fetch(searchUrl);
      if (!searchRes.ok) {
        return `Google Places Text Search error: HTTP ${searchRes.status}`;
      }

      const searchData = await searchRes.json();
      if (searchData.status && searchData.status !== "OK") {
        return `Google Places search failed: ${searchData.status}${
          searchData.error_message ? ` - ${searchData.error_message}` : ""
        }`;
      }

      const firstResult = searchData.results?.[0];
      if (!firstResult) {
        return `No restaurant found matching "${restaurant}".`;
      }

      const placeId = firstResult.place_id;

      // 2️⃣ Use the Place Details API to fetch menu, photos, and links
      const detailsParams = new URLSearchParams({
        place_id: placeId,
        fields: "name,formatted_address,menu,photos,url,website,rating,user_ratings_total",
        key: apiKey,
      });
      const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?${detailsParams.toString()}`;

      const detailsRes = await fetch(detailsUrl);
      if (!detailsRes.ok) {
        return `Google Places Details error: HTTP ${detailsRes.status}`;
      }

      const detailsData = await detailsRes.json();
      if (detailsData.status && detailsData.status !== "OK") {
        return `Google Places Details failed: ${detailsData.status}${
          detailsData.error_message ? ` - ${detailsData.error_message}` : ""
        }`;
      }

      const result = detailsData.result;
      const photos = result.photos?.slice(0, 3) ?? [];
      const photoUrls = photos.map(
        (p: any) =>
          `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference=${p.photo_reference}&key=${apiKey}`
      );

      // 3️⃣ Build a human-friendly summary
      const lines: string[] = [];
      lines.push(`🍽️ Menu information for "${result.name}"`);
      lines.push("");

      if (result.rating) {
        lines.push(`- Rating: ${result.rating}★ (${result.user_ratings_total} reviews)`);
      }

      lines.push(`- Address: ${result.formatted_address ?? "N/A"}`);
      lines.push("");

      if (result.menu) {
        lines.push(`- Menu: ${result.menu}`);
      } else if (result.website) {
        lines.push(`- Website: ${result.website}`);
      } else if (result.url) {
        lines.push(`- Google Maps URL: ${result.url}`);
      } else {
        lines.push("- No explicit menu found for this restaurant.");
      }

      if (photoUrls.length > 0) {
        lines.push("");
        lines.push("Sample photos:");
        photoUrls.forEach((url: string, i: number) => lines.push(`  ${i + 1}. ${url}`));
      }

      return lines.join("\n");
    } catch (err: any) {
      return `Failed to fetch restaurant menu: ${err?.message || "Unknown error"}`;
    }
  },
  {
    name: "restaurantMenuScanner",
    description:
      "Given a restaurant name (and optional location), fetches menu or related info using Google Places.",
    schema: restaurantMenuSchema,
  }
);


const googlePlacesApiJsonSchema = z.object({
  location: z.string().describe("City or 'lat,lng' to search around"),
  radius: z.number().int().positive().max(50000).optional().describe("Radius in meters; required for lat,lng"),
  keyword: z.string().optional().describe("Optional keyword filter, e.g., 'gluten-free'"),
});

export const googlePlacesApiJsonTool = tool(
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
    name: "googlePlacesApiJson",
    description: "List restaurants for a given city or coordinates (JSON structured output).",
    schema: googlePlacesApiJsonSchema,
  }
);