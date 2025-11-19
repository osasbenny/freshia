import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rows = await sql`
      SELECT * FROM profiles WHERE user_id = ${session.user.id}
    `;

    if (rows.length === 0) {
      return Response.json({ profile: null });
    }

    return Response.json({ profile: rows[0] });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { role, full_name, bio, location, avatar_url } = body;

    if (!role || !full_name) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const rows = await sql`
      INSERT INTO profiles (user_id, role, full_name, bio, location, avatar_url)
      VALUES (${session.user.id}, ${role}, ${full_name}, ${bio}, ${location}, ${avatar_url})
      RETURNING *
    `;

    return Response.json({ profile: rows[0] });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { full_name, bio, location, avatar_url, price, duration } = body; // price/duration? No, those are services.

    // Update profile
    const rows = await sql`
      UPDATE profiles
      SET 
        full_name = COALESCE(${full_name}, full_name),
        bio = COALESCE(${bio}, bio),
        location = COALESCE(${location}, location),
        avatar_url = COALESCE(${avatar_url}, avatar_url),
        updated_at = NOW()
      WHERE user_id = ${session.user.id}
      RETURNING *
    `;

    return Response.json({ profile: rows[0] });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
