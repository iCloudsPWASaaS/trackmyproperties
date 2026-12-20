import { getSession } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function withSession() {
  const user = await getSession();
  if (!user) return { error: NextResponse.json({ error: "Not signed in" }, { status: 401 }) as any, user: null as any };
  return { user, error: null as any };
}
