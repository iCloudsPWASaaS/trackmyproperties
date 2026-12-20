import { NextResponse } from "next/server";
import { initDb, query } from "@/lib/db";
import { getUserFromRequest } from "@/lib/api-auth";
import { uid } from "@/lib/portfolio";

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
  return NextResponse.json({ properties: data.properties || [] });
}

export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const data = await getData(user.id);
  const prop = { ...body, id: body.id || uid() };
  data.properties = [...(data.properties||[]), prop];
  await saveData(user.id, data);
  return NextResponse.json({ property: prop }, { status: 201 });
}
