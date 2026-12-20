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

export async function GET(req: Request, ctx: { params: Promise<{id:string}> }) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const data = await getData(user.id);
  const prop = (data.properties||[]).find((p:any)=>p.id===id);
  if (!prop) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ property: prop });
}
export async function PUT(req: Request, ctx: { params: Promise<{id:string}> }) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const body = await req.json();
  const data = await getData(user.id);
  let found = false;
  data.properties = (data.properties||[]).map((p:any)=>{ if(p.id===id){ found=true; return { ...p, ...body, id }; } return p; });
  if (!found) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await saveData(user.id, data);
  return NextResponse.json({ ok: true });
}
export async function DELETE(req: Request, ctx: { params: Promise<{id:string}> }) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const data = await getData(user.id);
  data.properties = (data.properties||[]).filter((p:any)=>p.id!==id);
  data.repairs = (data.repairs||[]).filter((r:any)=>r.propertyId!==id);
  await saveData(user.id, data);
  return NextResponse.json({ ok: true });
}
