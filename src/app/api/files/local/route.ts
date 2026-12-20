import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const key = String(searchParams.get("key") || "");
  if (!key || key.includes("..")) return NextResponse.json({ error: "Bad key" }, { status: 400 });
  const filePath = path.join(process.cwd(), process.env.STORAGE_DIR || "./storage", key);
  try {
    const data = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const types: Record<string,string> = { ".png":"image/png", ".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".webp":"image/webp", ".pdf":"application/pdf", ".txt":"text/plain" };
    return new NextResponse(data, { headers: { "Content-Type": types[ext] || "application/octet-stream" } });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
