import { Suspense } from "react";
import { AppShell } from "@/app/components/shell";
import { RegisterWizard } from "@/app/register/wizard";

export default function RegisterPage() {
  return (
    <AppShell>
      <Suspense fallback={<p className="text-sm text-[#718084]">Loading journey…</p>}>
        <RegisterWizard />
      </Suspense>
    </AppShell>
  );
}
