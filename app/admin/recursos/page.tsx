import { AdminLayout } from "@/components/admin/layout";
import { ResourcesManagement } from "@/components/admin/resources-management";

export default function AdminResourcesPage() {
  return (
    <AdminLayout>
      <ResourcesManagement />
    </AdminLayout>
  );
}
