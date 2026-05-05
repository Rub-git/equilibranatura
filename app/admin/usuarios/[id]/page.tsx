import { AdminLayout } from "@/components/admin/layout";
import { UserDetailPage } from "@/components/admin/user-detail";

export default function AdminUserDetailPage({ params }: { params: { id: string } }) {
  return (
    <AdminLayout>
      <UserDetailPage userId={params.id} />
    </AdminLayout>
  );
}
