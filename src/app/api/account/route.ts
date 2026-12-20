import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { initDb, query } from "@/lib/db";

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  await initDb();
  const profile = await query("SELECT id,first_name,last_name,email,property_count,plan,plan_status,billing_email,created_at FROM users WHERE id=$1", [user.id]);
  const keys = await query("SELECT id,name,key_prefix,last4,created_at,last_used_at FROM api_keys WHERE user_id=$1 ORDER BY created_at DESC", [user.id]);
  return NextResponse.json({ profile: profile.rows[0], keys: keys.rows });
}

export async function PUT(req: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  await initDb();
  const body = await req.json();
  const firstName = String(body.firstName||"").trim();
  const lastName = String(body.lastName||"").trim();
  const billingEmail = String(body.billingEmail||"").trim().toLowerCase();
  if (!firstName || !lastName) return NextResponse.json({ error: "Name required" }, { status: 400 });
  await query("UPDATE users SET first_name=$1,last_name=$2,billing_email=$3 WHERE id=$4", [firstName,lastName,billingEmail||null,user.id]);
  return NextResponse.json({ ok: true });
}
