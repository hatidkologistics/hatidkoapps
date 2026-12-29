import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

interface BookingRow {
  id: string;
  service_type: string;
  pickup_area?: string | null;
  dropoff_area?: string | null;
  fare_amount?: number | null;
  status: string;
}

interface RoleBookingsPanelProps {
  riderRole: string | null;
  bookingActivated: boolean;
}

export const RoleBookingsPanel: React.FC<RoleBookingsPanelProps> = ({
  riderRole,
  bookingActivated,
}) => {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    if (!riderRole) {
      setBookings([]);
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("bookings")
        .select("id, service_type, pickup_area, dropoff_area, fare_amount, status")
        .eq("status", "pending")
        .eq("service_type", riderRole)
        .order("id", { ascending: false });

      if (!error && data) {
        setBookings(data as BookingRow[]);
      }
    } finally {
      setLoading(false);
    }
  }, [riderRole]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const acceptBooking = async (bookingId: string) => {
    if (!bookingActivated) {
      setMsg("Hindi pa activated ang booking role mo. Hintayin ang Cash Bond activation.");
      return;
    }
    setMsg(null);
    const { error } = await supabase
      .from("bookings")
      .update({ status: "accepted" })
      .eq("id", bookingId)
      .eq("status", "pending");

    if (error) {
      setMsg(`Hindi na-accept: ${error.message}`);
      return;
    }
    setMsg("Na-accept na ang booking.");
    await loadBookings();
  };

  return (
    <section className="space-y-3 rounded-2xl border border-white/10 bg-[#0B132B] p-4 text-xs">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-black uppercase text-[#D4AF37]">Role-Filtered Bookings</div>
          <div className="text-[11px] text-slate-400">
            Role: <b>{riderRole || "None"}</b> • Status:{" "}
            <b>{bookingActivated ? "Active" : "For Activation"}</b>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void loadBookings()}
          className="rounded-lg border border-white/15 px-2.5 py-1 font-bold text-slate-200"
        >
          {loading ? "..." : "Refresh"}
        </button>
      </div>

      {msg && (
        <div className="rounded-xl border border-[#D4AF37]/40 bg-[#060B1A] px-3 py-2 text-amber-200">
          {msg}
        </div>
      )}

      {!riderRole ? (
        <div className="rounded-xl bg-[#060B1A] p-3 text-slate-400">
          Walang naka-assign na rider role sa wallet mo.
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-xl bg-[#060B1A] p-3 text-slate-400">
          Walang pending booking para sa role na {riderRole}.
        </div>
      ) : (
        <div className="space-y-2">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="space-y-1.5 rounded-xl border border-white/10 bg-[#060B1A] p-3"
            >
              <div className="flex justify-between font-bold">
                <span className="text-[#D4AF37]">{b.service_type}</span>
                <span>₱{Number(b.fare_amount || 0).toFixed(2)}</span>
              </div>
              <div className="text-slate-300">
                {b.pickup_area || "Pickup"} → {b.dropoff_area || "Dropoff"}
              </div>
              <button
                type="button"
                disabled={!bookingActivated}
                onClick={() => void acceptBooking(b.id)}
                className="mt-1 w-full rounded-lg bg-[#D4AF37] py-1.5 font-black uppercase text-[#060B1A] disabled:opacity-40"
              >
                {bookingActivated ? "Accept Booking" : "For Activation"}
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default RoleBookingsPanel;
