import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Sliders,
  Users,
  Bike,
  Wallet,
  ShieldCheck,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { money } from "@/lib/hatid-rules";
import { useAccount } from "./account-provider";

type BookingRow = {
  id: string;
  service_type: string;
  vehicle_type: string;
  pickup_address: string;
  dropoff_address: string;
  fare: number;
  payment_method: string;
  status: string;
  created_at: string;
};

type UserProfileRow = {
  id: string;
  full_name: string;
  wallet_code: string;
  mobile_number: string;
  kyc_status: string;
};

export function ControllerPanel() {
  const { user, account, activeRole, setActiveRole, refresh } = useAccount();
  const queryClient = useQueryClient();
  const [section, setSection] = useState<"roles" | "bookings" | "users">("roles");
  const [busyId, setBusyId] = useState<string | null>(null);

  const rolesList = account?.roles?.length ? account.roles : ["customer"];
  const isSuperAdmin = rolesList.includes("super_admin");

  const bookingsQuery = useQuery({
    queryKey: ["controller", "bookings", user?.id],
    enabled: !!user && section === "bookings",
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select(
          "id,service_type,vehicle_type,pickup_address,dropoff_address,fare,payment_method,status,created_at",
        )
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return (data ?? []) as BookingRow[];
    },
  });

  const usersQuery = useQuery({
    queryKey: ["controller", "users", isSuperAdmin],
    enabled: !!user && section === "users" && isSuperAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id,full_name,wallet_code,mobile_number,kyc_status")
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return (data ?? []) as UserProfileRow[];
    },
  });

  async function updateBookingStatus(bookingId: string, nextStatus: string) {
    setBusyId(bookingId);
    try {
      const { error } = await supabase.rpc("transition_booking", {
        p_booking: bookingId,
        p_status: nextStatus,
      });
      if (error) throw new Error(error.message);
      await queryClient.invalidateQueries({ queryKey: ["controller", "bookings"] });
      await refresh();
      toast.success(`Booking updated to ${nextStatus}.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update booking.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="admin-card" aria-label="Universal Controller">
      <div className="admin-card-head">
        <h2>
          <Sliders size={17} />
          Universal Controller
        </h2>
        <span className="status-pill healthy">
          Active: {activeRole === "super_admin" ? "Management" : activeRole}
        </span>
      </div>
      <p className="text-xs text-muted-foreground">
        Kontrolin ang active role, tingnan ang deliveries/bookings, at buksan ang wallet/admin
        tools.
      </p>

      <div className="segmented mt-4" role="tablist" aria-label="Controller sections">
        <Button
          type="button"
          variant="ghost"
          className={section === "roles" ? "selected" : ""}
          onClick={() => setSection("roles")}
        >
          <ShieldCheck size={14} className="mr-1" />
          Roles
        </Button>
        <Button
          type="button"
          variant="ghost"
          className={section === "bookings" ? "selected" : ""}
          onClick={() => setSection("bookings")}
        >
          <Bike size={14} className="mr-1" />
          Bookings
        </Button>
        <Button
          type="button"
          variant="ghost"
          className={section === "users" ? "selected" : ""}
          onClick={() => setSection("users")}
        >
          <Users size={14} className="mr-1" />
          Users & Wallet
        </Button>
      </div>

      {section === "roles" && (
        <div className="form-stack mt-4">
          <div className="admin-stats">
            <div>
              <small>Wallet Code</small>
              <strong>{account?.profile?.wallet_code ?? "—"}</strong>
            </div>
            <div>
              <small>Pitaka Balance</small>
              <strong>{money(Number(account?.wallet?.balance ?? 0))}</strong>
            </div>
            <div>
              <small>KYC Status</small>
              <strong>{account?.profile?.kyc_status ?? "unverified"}</strong>
            </div>
          </div>

          <div>
            <span className="form-label">Switch Active Role View</span>
            <div className="flex flex-wrap gap-2">
              {rolesList.map((role) => (
                <Button
                  key={role}
                  type="button"
                  size="sm"
                  variant={activeRole === role ? "default" : "outline"}
                  onClick={() => {
                    setActiveRole(role);
                    toast.success(`Switched role to ${role}`);
                  }}
                >
                  {role === "super_admin" ? "Super Admin" : role}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <Button asChild size="sm" variant="outline">
              <Link to="/profile">
                <Wallet size={14} className="mr-1" />
                Open Pitaka
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link to="/deliveries">
                <Bike size={14} className="mr-1" />
                Deliveries
              </Link>
            </Button>
            {isSuperAdmin && (
              <Button asChild size="sm">
                <Link to="/admin">
                  Treasury & Budget
                  <ArrowRight size={14} className="ml-1" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      )}

      {section === "bookings" && (
        <div className="form-stack mt-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Latest 20 bookings</span>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => void bookingsQuery.refetch()}
            >
              <RefreshCw size={14} className="mr-1" />
              Refresh
            </Button>
          </div>
          {!user ? (
            <p className="text-xs text-muted-foreground">
              Mag-sign in muna para makita at ma-control ang mga booking.
            </p>
          ) : bookingsQuery.isPending ? (
            <p className="text-xs text-muted-foreground">Loading bookings…</p>
          ) : bookingsQuery.isError ? (
            <p className="text-xs text-destructive">{bookingsQuery.error.message}</p>
          ) : bookingsQuery.data.length === 0 ? (
            <p className="text-xs text-muted-foreground">Walang bookings na nakita.</p>
          ) : (
            <ul className="audit-list">
              {bookingsQuery.data.map((b) => (
                <li key={b.id}>
                  <div className="audit-main">
                    <span>
                      <strong>
                        {b.service_type} · {b.vehicle_type}
                      </strong>
                      <small>
                        {b.pickup_address} → {b.dropoff_address} · Status: <b>{b.status}</b>
                      </small>
                    </span>
                    <strong className="text-primary">{money(Number(b.fare))}</strong>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {b.status === "Accepted" && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={busyId === b.id}
                        onClick={() => void updateBookingStatus(b.id, "Picked Up")}
                      >
                        Mark Picked Up
                      </Button>
                    )}
                    {b.status === "Picked Up" && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={busyId === b.id}
                        onClick={() => void updateBookingStatus(b.id, "In Transit")}
                      >
                        Mark In Transit
                      </Button>
                    )}
                    {b.status === "In Transit" && (
                      <Button
                        type="button"
                        size="sm"
                        disabled={busyId === b.id}
                        onClick={() => void updateBookingStatus(b.id, "Completed")}
                      >
                        Complete Booking
                      </Button>
                    )}
                    {(b.status === "Searching" || b.status === "Accepted") && (
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={busyId === b.id}
                        onClick={() => void updateBookingStatus(b.id, "Cancelled")}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {section === "users" && (
        <div className="form-stack mt-4">
          {!user ? (
            <p className="text-xs text-muted-foreground">Mag-sign in muna.</p>
          ) : !isSuperAdmin ? (
            <div className="notice">
              Ang directory ng lahat ng users ay para sa <strong>super_admin</strong>. Bilang
              regular user, ang sarili mong wallet code ay <strong>{account?.profile?.wallet_code}</strong>.
            </div>
          ) : usersQuery.isPending ? (
            <p className="text-xs text-muted-foreground">Loading users…</p>
          ) : usersQuery.isError ? (
            <p className="text-xs text-destructive">{usersQuery.error.message}</p>
          ) : (
            <ul className="audit-list">
              {usersQuery.data.map((u) => (
                <li key={u.id}>
                  <div className="audit-main">
                    <span>
                      <strong>{u.full_name || "Unnamed user"}</strong>
                      <small>
                        {u.wallet_code} · {u.mobile_number || "No mobile"} · KYC: {u.kyc_status}
                      </small>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
