import { NextResponse } from "next/server";
import { initDb, query } from "@/lib/db";
import { getUserFromRequest } from "@/lib/api-auth";

async function getData(userId:number) {
  await initDb();
  const res = await query("SELECT data FROM portfolios WHERE user_id=$1", [userId]);
  return (res.rows[0] as any)?.data || { properties: [], repairs: [], documents: [] };
}
async function saveData(userId:number, data:any) {
  await query(`INSERT INTO portfolios (user_id,data,updated_at) VALUES ($1,$2,NOW()) ON CONFLICT (user_id) DO UPDATE SET data=EXCLUDED.data, updated_at=NOW()`, [userId, JSON.stringify(data)]);
}

export async function GET(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const data = await getData(user.id);
  return NextResponse.json({ data });
}

export async function PUT(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  await initDb();
  await saveData(user.id, body.data ?? body);
  return NextResponse.json({ ok: true });
}
