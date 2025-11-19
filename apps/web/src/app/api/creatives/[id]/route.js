import sql from "@/app/api/utils/sql";

export async function GET(request, { params }) {
  try {
    const { id } = params;

    const rows = await sql`
      SELECT * FROM profiles WHERE id = ${id}
    `;

    if (rows.length === 0) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }

    const profile = rows[0];

    const portfolio =
      await sql`SELECT * FROM portfolio_items WHERE profile_id = ${id}`;
    const services = await sql`SELECT * FROM services WHERE profile_id = ${id}`;
    const reviews = await sql`
      SELECT r.*, p.full_name as reviewer_name, p.avatar_url as reviewer_avatar 
      FROM reviews r 
      JOIN profiles p ON r.reviewer_id = p.id 
      WHERE r.reviewee_id = ${id}
    `;

    return Response.json({
      profile: {
        ...profile,
        portfolio,
        services,
        reviews,
      },
    });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
