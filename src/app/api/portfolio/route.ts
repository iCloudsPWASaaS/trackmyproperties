import { NextResponse } from "next/server";
import { initDb, query } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  await initDb();
  const res = await query("SELECT data, updated_at FROM portfolios WHERE user_id=$1", [user.id]);
  const row = res.rows[0];
  return NextResponse.json({ data: row?.data || { properties: [], repairs: [], documents: [] }, updatedAt: row?.updated_at || null });
}

export async function PUT(req: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  await initDb();
  const body = await req.json();
  const data = body.data ?? body;
  await query(
    `INSERT INTO portfolios (user_id, data, updated_at) VALUES ($1,$2,NOW())
     ON CONFLICT (user_id) DO UPDATE SET data=EXCLUDED.data, updated_at=NOW()`,
    [user.id, JSON.stringify(data)]
  );
  return NextResponse.json({ ok: true });
}
