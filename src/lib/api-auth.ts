import { getSession } from "@/lib/auth";
import { initDb, query } from "@/lib/db";
import crypto from "crypto";

export type ApiUser = { id: number; email: string; firstName: string; lastName: string };

export async function getUserFromRequest(req: Request): Promise<ApiUser | null> {
  // Bearer API key
  const auth = req.headers.get("authorization") || "";
  if (auth.toLowerCase().startsWith("bearer ")) {
    const token = auth.slice(7).trim();
    if (token) {
      await initDb();
      const hash = crypto.createHash("sha256").update(token).digest("hex");
      const res = await query("SELECT u.id,u.email,u.first_name,u.last_name,k.id as key_id FROM api_keys k JOIN users u ON u.id=k.user_id WHERE k.key_hash=$1", [hash]);
      const row = (res.rows as any[])[0];
      if (row) {
        await query("UPDATE api_keys SET last_used_at=NOW() WHERE id=$1", [row.key_id]).catch(()=>{});
        return { id: row.id, email: row.email, firstName: row.first_name, lastName: row.last_name };
      }
    }
  }
  // session cookie
  const s = await getSession();
  if (s) return { id: s.id, email: s.email, firstName: s.firstName, lastName: s.lastName };
  return null;
}
