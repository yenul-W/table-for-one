import { findVenues, parseVenueQuery } from "@table-for-one/core";
import { publicDb } from "@/lib/db";

// GET /api/venues?bbox=minLng,minLat,maxLng,maxLat&tags=a,b&sort=score|distance&near=lng,lat
export async function GET(request: Request) {
  const parsed = parseVenueQuery(new URL(request.url).searchParams);
  if (!parsed.ok)
    return Response.json({ error: parsed.error }, { status: 400 });

  try {
    const venues = await findVenues(publicDb(), parsed.query);
    return Response.json(
      { venues },
      // Coordinates are rounded client-side, so the CDN can share identical views.
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
        },
      },
    );
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Could not load venues" }, { status: 502 });
  }
}
