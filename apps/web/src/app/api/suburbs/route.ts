import { searchSuburbs } from "@table-for-one/core";
import { publicDb } from "@/lib/db";

// GET /api/suburbs?q=new  → suburbs starting with "new", busiest first, with bounds
export async function GET(request: Request) {
  const q = (new URL(request.url).searchParams.get("q") ?? "").slice(0, 60);
  try {
    const suburbs = await searchSuburbs(publicDb(), q);
    return Response.json(
      { suburbs },
      {
        headers: {
          "Cache-Control":
            "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      },
    );
  } catch (err) {
    console.error(err);
    return Response.json(
      { error: "Could not search suburbs" },
      { status: 502 },
    );
  }
}
