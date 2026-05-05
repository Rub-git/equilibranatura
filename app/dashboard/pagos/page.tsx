import { DashboardLayout } from "@/components/dashboard/layout";
import { PaymentsHistoryPage } from "@/components/dashboard/payments-history";

export default function DashboardPaymentsPage() {
  return (
    <DashboardLayout>
      <PaymentsHistoryPage />
    </DashboardLayout>
  );
}
