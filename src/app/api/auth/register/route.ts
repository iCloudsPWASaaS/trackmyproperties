import { NextResponse } from "next/server";
import { initDb, query } from "@/lib/db";
import { hashPassword, createSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    await initDb();
    const body = await req.json();
    const firstName = String(body.firstName || "").trim();
    const lastName = String(body.lastName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const propertyCount = String(body.propertyCount || "");
    const marketing = !!body.marketing;
    if (!firstName || !lastName || !email || password.length < 8) {
      return NextResponse.json({ error: "Please fill all required fields (password min 8 chars)." }, { status: 400 });
    }
    const existing = await query("SELECT id FROM users WHERE email=$1", [email]);
    if (existing.rowCount) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    const hash = await hashPassword(password);
    const ins = await query(
      "INSERT INTO users (first_name,last_name,email,password_hash,property_count,marketing_opt_in) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, first_name, last_name, email",
      [firstName, lastName, email, hash, propertyCount, marketing]
    );
    const u = ins.rows[0];
    await query("INSERT INTO portfolios (user_id, data) VALUES ($1, $2) ON CONFLICT (user_id) DO NOTHING", [u.id, JSON.stringify({ properties: [], repairs: [], documents: [] })]);
    await createSession({ id: u.id, email: u.email, firstName: u.first_name, lastName: u.last_name });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Server error" }, { status: 500 });
  }
}
