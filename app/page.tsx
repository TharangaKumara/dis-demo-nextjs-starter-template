import Dashboard from "@/app/dashboard";
import { getSeedDashboard } from "@/lib/seed-dashboard";

export default function Home() {
  return <Dashboard data={getSeedDashboard()} />;
}
