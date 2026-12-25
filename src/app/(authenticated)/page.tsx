import { AuthenticatedPage } from "@/app/(authenticated)/_components/authenticated-page";
import { dashboard } from "@/lib/dashboard";
import Dashboard from "@/screens/Dashboard";

export default function DashboardPage() {
  return (
    <AuthenticatedPage loadData={({ actor }) => dashboard(actor)}>
      <Dashboard />
    </AuthenticatedPage>
  );
}
