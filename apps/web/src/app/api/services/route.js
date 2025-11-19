import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profileRes =
      await sql`SELECT id FROM profiles WHERE user_id = ${session.user.id}`;
    if (profileRes.length === 0)
      return Response.json({ error: "Profile not found" }, { status: 404 });
    const profileId = profileRes[0].id;

    const body = await request.json();
    const { name, description, price, duration_minutes } = body;

    const rows = await sql`
      INSERT INTO services (profile_id, name, description, price, duration_minutes)
      VALUES (${profileId}, ${name}, ${description}, ${price}, ${duration_minutes})
      RETURNING *
    `;

    return Response.json({ service: rows[0] });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
