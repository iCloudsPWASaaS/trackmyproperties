import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { initDb, query } from "@/lib/db";
import crypto from "crypto";

function makeKey() {
  const raw = "tmp_live_" + crypto.randomBytes(24).toString("hex");
  const hash = crypto.createHash("sha256").update(raw).digest("hex");
  return { raw, hash, prefix: raw.slice(0, 12), last4: raw.slice(-4) };
}
export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  await initDb();
  const keys = await query("SELECT id,name,key_prefix,last4,created_at,last_used_at FROM api_keys WHERE user_id=$1 ORDER BY created_at DESC", [user.id]);
  return NextResponse.json({ keys: keys.rows });
}
export async function POST(req: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  await initDb();
  const body = await req.json().catch(()=>({}));
  const name = String(body.name || "API key").slice(0,60);
  const k = makeKey();
  const res = await query("INSERT INTO api_keys (user_id,name,key_prefix,key_hash,last4) VALUES ($1,$2,$3,$4,$5) RETURNING id,name,key_prefix,last4,created_at", [user.id,name,k.prefix,k.hash,k.last4]);
  return NextResponse.json({ key: { ...res.rows[0], raw: k.raw } });
}
export async function DELETE(req: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  await initDb();
  const body = await req.json();
  await query("DELETE FROM api_keys WHERE id=$1 AND user_id=$2", [Number(body.id), user.id]);
  return NextResponse.json({ ok: true });
}
