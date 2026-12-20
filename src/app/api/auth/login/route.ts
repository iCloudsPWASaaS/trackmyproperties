import { NextResponse } from "next/server";
import { initDb, query } from "@/lib/db";
import { verifyPassword, createSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    await initDb();
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const res = await query("SELECT id, first_name, last_name, email, password_hash FROM users WHERE email=$1", [email]);
    const u = res.rows[0];
    if (!u || !(await verifyPassword(password, u.password_hash))) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }
    await createSession({ id: u.id, email: u.email, firstName: u.first_name, lastName: u.last_name });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Server error" }, { status: 500 });
  }
}
