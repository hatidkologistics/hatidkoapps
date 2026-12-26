import AdminRouteGuard from "../components/AdminRouteGuard";
import SuperAdminController from "../components/SuperAdminController";
import { useAccount } from "../components/account-provider";

export default function AdminRoutePage() {
  const { user } = useAccount();

  return (
    <AdminRouteGuard>
      <SuperAdminController
        adminEmail={user?.email ?? "hatidkologistics@gmail.com"}
      />
    </AdminRouteGuard>
  );
}
