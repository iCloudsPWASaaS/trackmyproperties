import { NextResponse } from "next/server";
import { demoPortfolio } from "@/lib/demo";
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const n = Number(searchParams.get("n") || "10");
  return NextResponse.json({ data: demoPortfolio(n) });
}
