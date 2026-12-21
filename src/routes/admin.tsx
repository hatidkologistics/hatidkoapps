import AdminRouteGuard from "../components/AdminRouteGuard";
import CashInApprovalDock from "../components/CashInApprovalDock";

export default function AdminRoutePage() {
  return (
    <AdminRouteGuard>
      <div className="space-y-4 p-4">
        <CashInApprovalDock />
      </div>
    </AdminRouteGuard>
  );
}
