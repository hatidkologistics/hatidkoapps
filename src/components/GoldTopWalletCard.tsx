import React from "react";

interface GoldTopWalletCardProps {
  balance: number;
  eventCredit: number;
  riderBond?: number;
  riderRole?: string | null;
  bookingActivated?: boolean;
  loading?: boolean;
  onCashIn?: () => void;
  onWithdraw?: () => void;
}

const peso = (val: number) =>
  `₱${Number(val || 0).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const ROLE_LABELS: Record<string, string> = {
  MOTOR_TAXI: "Motor Taxi (Angkas/Haball)",
  DELIVERY_RIDER: "Delivery Rider (Padala/Food)",
  TRICYCLE: "Tricycle / E-Trike",
  CAR_4W: "4-Wheel / Car",
};

export const GoldTopWalletCard: React.FC<GoldTopWalletCardProps> = ({
  balance,
  eventCredit,
  riderBond = 0,
  riderRole = null,
  bookingActivated = false,
  loading = false,
  onCashIn,
  onWithdraw,
}) => {
  return (
    <section className="rounded-2xl border border-[#F5D77F]/60 bg-gradient-to-br from-[#C89B2B] via-[#E5BE52] to-[#9E7316] p-4 text-[#090E1A] shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider">
        <span>Ebyahetap (E-TAP) • Single Wallet</span>
        <span>{loading ? "Syncing..." : "Active"}</span>
      </div>

      {/* 1. Withdrawable Credit */}
      <div className="mt-2">
        <div className="text-[11px] font-bold uppercase opacity-80">
          Withdrawable Credit
        </div>
        <div className="text-3xl font-black tracking-tight">{peso(balance)}</div>
        <div className="text-[11px] font-semibold opacity-85">
          Galing sa Cash-In, Wallet Transfer & Arcade Wins
        </div>
      </div>

      {/* 2. Event Credit (Non-withdrawable) */}
      <div className="mt-3 flex items-center justify-between rounded-xl bg-[#0B132B]/90 px-3 py-2.5 text-white">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#F5D77F]">
            Event Credit
          </div>
          <div className="text-base font-black">{peso(eventCredit)}</div>
          <div className="text-[10px] text-slate-300">
            Para sa Commission Deduction & Customer/Passenger Discount
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-amber-300/40 bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-amber-200">
          Non-withdrawable
        </span>
      </div>

      {/* 3. Rider Role & Cash Bond (Lalabas lang kung may rider_role) */}
      {riderRole && (
        <div className="mt-2 rounded-xl border border-[#0B132B]/25 bg-white/80 px-3 py-2 text-[#0B132B]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wide">
              Rider Role: {ROLE_LABELS[riderRole] ?? riderRole}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase ${
                bookingActivated
                  ? "bg-emerald-600 text-white"
                  : "bg-amber-600 text-white"
              }`}
            >
              {bookingActivated ? "Booking Active" : "For Activation"}
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between text-xs font-bold">
            <span>Cash Bond / Activation Wallet</span>
            <span>{peso(riderBond)}</span>
          </div>
          <div className="mt-0.5 text-[10px] font-medium opacity-80">
            *Ang matatanggap lang na booking ay para sa nakatalagang role mo.
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {(onCashIn || onWithdraw) && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {onCashIn && (
            <button
              type="button"
              onClick={onCashIn}
              className="rounded-xl bg-[#0B132B] py-2 text-xs font-black uppercase text-[#F5D77F]"
            >
              Cash In + QR
            </button>
          )}
          {onWithdraw && (
            <button
              type="button"
              onClick={onWithdraw}
              className="rounded-xl border border-[#0B132B]/40 bg-white/85 py-2 text-xs font-black uppercase text-[#0B132B]"
            >
              Withdraw
            </button>
          )}
        </div>
      )}
    </section>
  );
};

export default GoldTopWalletCard;
