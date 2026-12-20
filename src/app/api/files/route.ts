import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { initDb, query } from "@/lib/db";
import { saveUpload } from "@/lib/storage";

export async function POST(req: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  await initDb();
  const form = await req.formData();
  const file = form.get("file") as File | null;
  const propertyId = String(form.get("propertyId") || "");
  const kind = String(form.get("kind") || "document");
  if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });
  const saved = await saveUpload(file, `user-${user.id}`);
  const res = await query(
    "INSERT INTO files (user_id, property_id, kind, name, storage_key, url, size) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *",
    [user.id, propertyId || null, kind, file.name, saved.key, saved.url, saved.size]
  );
  return NextResponse.json({ file: res.rows[0] });
}

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  await initDb();
  const res = await query("SELECT * FROM files WHERE user_id=$1 ORDER BY created_at DESC LIMIT 200", [user.id]);
  return NextResponse.json({ files: res.rows });
}
