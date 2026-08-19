import { AppShell } from "@/app/components/shell";
import { HomeClient } from "@/app/home-client";
import { getRegistrySnapshot } from "@/lib/seed-store";

export default function Home() {
  return (
    <AppShell>
      <HomeClient data={getRegistrySnapshot()} />
    </AppShell>
  );
}
