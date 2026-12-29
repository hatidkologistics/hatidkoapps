import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import { useSingleWallet } from "../hooks/useSingleWallet";
import { GoldTopWalletCard } from "./GoldTopWalletCard";
import { CashInQrPanel, type CashInChannel } from "./CashInQrPanel";

interface SingleWalletTabProps {
  userId: string;
  onWithdrawClick?: () => void;
}

export const SingleWalletTab: React.FC<SingleWalletTabProps> = ({
  userId,
  onWithdrawClick,
}) => {
  const {
    balance,
    eventCredit,
    riderBond,
    riderRole,
    bookingActivated,
    loading,
    refreshWallet,
  } = useSingleWallet(userId);

  const [showCashInQr, setShowCashInQr] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmitCashIn = async ({
    channel,
    amount,
    referenceNo,
  }: {
    channel: CashInChannel;
    amount: number;
    referenceNo: string;
    qrPayload: string;
  }) => {
    setNotice(null);
    const { error } = await supabase.from("wallet_requests").insert({
      user_id: userId,
      request_type: "cash_in",
      channel: channel.toLowerCase(),
      amount,
      reference_no: referenceNo,
      status: "pending",
    });

    if (error) {
      setNotice(`Nabigo ang pagsumite: ${error.message}`);
      return;
    }

    setShowCashInQr(false);
    setNotice(
      `Naisumite ang Cash-In request na ₱${amount.toFixed(2)} (${channel}) para sa admin approval.`
    );
    await refreshWallet();
  };

  return (
    <div className="space-y-3">
      <GoldTopWalletCard
        balance={balance}
        eventCredit={eventCredit}
        riderBond={riderBond}
        riderRole={riderRole}
        bookingActivated={bookingActivated}
        loading={loading}
        onCashIn={() => setShowCashInQr((prev) => !prev)}
        onWithdraw={onWithdrawClick}
      />

      {notice && (
        <div className="rounded-xl border border-[#D4AF37]/40 bg-[#0B132B] px-3 py-2 text-xs font-semibold text-amber-200">
          {notice}
        </div>
      )}

      {showCashInQr && (
        <CashInQrPanel
          userId={userId}
          onClose={() => setShowCashInQr(false)}
          onSubmitRequest={handleSubmitCashIn}
        />
      )}
    </div>
  );
};

export default SingleWalletTab;
