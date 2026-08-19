import { Suspense } from "react";
import { AppShell } from "@/app/components/shell";
import { CompleteClient } from "@/app/complete/complete-client";

export default function CompletePage() {
  return (
    <AppShell>
      <Suspense fallback={<p className="text-sm text-[#718084]">Loading…</p>}>
        <CompleteClient />
      </Suspense>
    </AppShell>
  );
}
