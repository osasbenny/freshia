import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profileRes =
      await sql`SELECT id, role FROM profiles WHERE user_id = ${session.user.id}`;
    if (profileRes.length === 0)
      return Response.json({ error: "Profile not found" }, { status: 404 });
    const myProfile = profileRes[0];

    // If I am a creative, show bookings where I am the creative.
    // If I am a client, show bookings where I am the client.
    // Actually show both? A user might have one profile but logically is one role.

    let query;
    if (myProfile.role === "creative") {
      query = sql`
        SELECT b.*, 
               p.full_name as other_party_name, 
               p.avatar_url as other_party_avatar,
               s.name as service_name
        FROM bookings b
        JOIN profiles p ON b.client_id = p.id
        LEFT JOIN services s ON b.service_id = s.id
        WHERE b.creative_id = ${myProfile.id}
        ORDER BY b.start_time DESC
      `;
    } else {
      query = sql`
        SELECT b.*, 
               p.full_name as other_party_name, 
               p.avatar_url as other_party_avatar,
               s.name as service_name
        FROM bookings b
        JOIN profiles p ON b.creative_id = p.id
        LEFT JOIN services s ON b.service_id = s.id
        WHERE b.client_id = ${myProfile.id}
        ORDER BY b.start_time DESC
      `;
    }

    const rows = await query;
    return Response.json({ bookings: rows });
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

    const profileRes =
      await sql`SELECT id FROM profiles WHERE user_id = ${session.user.id}`;
    if (profileRes.length === 0)
      return Response.json({ error: "Profile not found" }, { status: 404 });
    const myProfileId = profileRes[0].id;

    const body = await request.json();
    const {
      creative_id,
      service_id,
      start_time,
      end_time,
      total_price,
      deposit_amount,
    } = body;

    const rows = await sql`
      INSERT INTO bookings (client_id, creative_id, service_id, start_time, end_time, total_price, deposit_amount)
      VALUES (${myProfileId}, ${creative_id}, ${service_id}, ${start_time}, ${end_time}, ${total_price}, ${deposit_amount})
      RETURNING *
    `;

    return Response.json({ booking: rows[0] });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
