import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export interface SingleWalletData {
  balance: number;           // Withdrawable: Cash-In + Transfer + Arcade Wins
  eventCredit: number;       // Non-withdrawable: Event, Commission Deduction, Product/Passenger Discount
  riderBond: number;         // Cash Bond / Activation Wallet ng Rider
  riderRole: string | null;  // Ex: 'MOTOR_TAXI' | 'DELIVERY_RIDER' | 'TRICYCLE' | 'CAR_4W'
  bookingActivated: boolean; // True kung active na ang booking para sa role na ito
}

export function useSingleWallet(userId?: string) {
  const [wallet, setWallet] = useState<SingleWalletData>({
    balance: 0,
    eventCredit: 0,
    riderBond: 0,
    riderRole: null,
    bookingActivated: false,
  });
  const [loading, setLoading] = useState<boolean>(false);

  const refreshWallet = useCallback(async () => {
    if (!userId) {
      setWallet({
        balance: 0,
        eventCredit: 0,
        riderBond: 0,
        riderRole: null,
        bookingActivated: false,
      });
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("wallets")
        .select("balance, event_credit, rider_bond, rider_role, booking_activated")
        .eq("user_id", userId)
        .maybeSingle();

      if (!error && data) {
        setWallet({
          balance: Number(data.balance ?? 0),
          eventCredit: Number(data.event_credit ?? 0),
          riderBond: Number(data.rider_bond ?? 0),
          riderRole: data.rider_role ?? null,
          bookingActivated: Boolean(data.booking_activated),
        });
      }
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void refreshWallet();
  }, [refreshWallet]);

  return { ...wallet, loading, refreshWallet };
}
