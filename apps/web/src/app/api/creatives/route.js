import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    let query = sql`
      SELECT p.*, 
        (SELECT json_agg(pi.*) FROM portfolio_items pi WHERE pi.profile_id = p.id) as portfolio
      FROM profiles p
      WHERE role = 'creative'
    `;

    if (search) {
      query = sql`
        ${query} AND (full_name ILIKE ${"%" + search + "%"} OR bio ILIKE ${"%" + search + "%"})
      `;
    }

    // Category filtering would likely be on services or tags, but for now we can assume bio text or we add a category column to profiles.
    // Let's stick to search for now.

    const rows = await query;

    return Response.json({ creatives: rows });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
