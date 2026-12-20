import { Suspense } from "react";
import AppClient from "./AppClient";

export const dynamic = "force-dynamic";

export default function AppPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-[#556a61]">Loading…</div>}>
      <AppClient />
    </Suspense>
  );
}
