import { kv } from "@vercel/kv";

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, guests, dietary, attending } = body;

    if (!name || !attending) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }

    const entry = {
      id: Date.now().toString(),
      name,
      guests: guests || "1",
      dietary: dietary || "",
      attending,
      timestamp: new Date().toISOString(),
    };

    // Push to a Redis list
    await kv.lpush("rsvps", JSON.stringify(entry));

    return Response.json({ success: true });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const password = searchParams.get("password");

  if (password !== "AlejaTamir2026") {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const raw = await kv.lrange("rsvps", 0, -1);
    const rsvps = raw.map((r) => (typeof r === "string" ? JSON.parse(r) : r));
    return Response.json({ rsvps });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}
