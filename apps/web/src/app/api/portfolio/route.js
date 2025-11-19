import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get profile id
    const profileRes =
      await sql`SELECT id FROM profiles WHERE user_id = ${session.user.id}`;
    if (profileRes.length === 0)
      return Response.json({ error: "Profile not found" }, { status: 404 });
    const profileId = profileRes[0].id;

    const body = await request.json();
    const { title, description, media_url, media_type, category } = body;

    const rows = await sql`
      INSERT INTO portfolio_items (profile_id, title, description, media_url, media_type, category)
      VALUES (${profileId}, ${title}, ${description}, ${media_url}, ${media_type || "image"}, ${category})
      RETURNING *
    `;

    return Response.json({ item: rows[0] });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
