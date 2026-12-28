import { useMemo, useState } from "react";
import { Button } from "./ui/button";
import { supabase } from "@/integrations/supabase/client";

interface WalletActionProps {
  type?: "deposit" | "withdraw" | string;
  onSuccess?: () => void;
  onClose?: () => void;
}

type CashInMethod = "gcash_qr" | "qr_ph_atome_skyro";
type PayoutChannel = "gcash" | "maya";

const QR_PH_PRESETS = [50, 100, 200, 300, 500, 700, 900, 1000] as const;

function calcQrPhDeduction(amount: number): number {
  if (amount <= 500) return 10;
  if (amount <= 900) return 20;
  return 30;
}

export function WalletAction({
  type = "deposit",
  onSuccess,
  onClose,
}: WalletActionProps) {
  const [cashInMethod, setCashInMethod] = useState<CashInMethod>("gcash_qr");
  const [cashInAmount, setCashInAmount] = useState<string>("500");
  const [qrSourceWallet, setQrSourceWallet] = useState<string>("ATOME CREDIT");
  const [cashInRef, setCashInRef] = useState<string>("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [qrZoomed, setQrZoomed] = useState<boolean>(false);

  const [payoutChannel, setPayoutChannel] = useState<PayoutChannel>("gcash");
  const [accountName, setAccountName] = useState<string>("");
  const [accountNumber, setAccountNumber] = useState<string>("");
  const [withdrawAmount, setWithdrawAmount] = useState<string>("");

  const [submittedInfo, setSubmittedInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<boolean>(false);

  const parsedCashInAmount = Number(cashInAmount);
  const validCashInAmount =
    Number.isFinite(parsedCashInAmount) && parsedCashInAmount >= 1
      ? parsedCashInAmount
      : 0;

  const cashInSummary = useMemo(() => {
    if (cashInMethod === "gcash_qr") {
      return {
        deduction: 0,
        netCredit: validCashInAmount,
        qrSrc: "/qr-gcash.jpg",
        qrLabel: "GCASH QR CODE (₱0 Deduction)",
      };
    }
    const capped = Math.min(validCashInAmount, 1000);
    const deduction = capped > 0 ? calcQrPhDeduction(capped) : 0;
    return {
      deduction,
      netCredit: Math.max(capped - deduction, 0),
      qrSrc: "/qr-ph-wallets.jpg",
      qrLabel: `QR PH (${qrSourceWallet})`,
    };
  }, [cashInMethod, validCashInAmount, qrSourceWallet]);

  async function uploadProof(userId: string, file: File, prefix: string): Promise<string> {
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const filePath = `${userId}/${prefix}-${Date.now()}.${ext || "jpg"}`;

    const { error: uploadError } = await supabase.storage
      .from("wallet-proofs")
      .upload(filePath, file, { upsert: false });

    if (uploadError) {
      throw new Error(`Upload failed: ${uploadError.message}`);
    }
    return filePath;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setSubmittedInfo(null);
    setBusy(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Kailangang naka-login para makapagsumite ng wallet request.");
      }

      if (type === "deposit") {
        if (validCashInAmount < 1) {
          throw new Error("Ilagay ang tamang Cash-In amount (minimum ₱1).");
        }
        if (cashInMethod === "qr_ph_atome_skyro" && validCashInAmount > 1000) {
          throw new Error("Hanggang ₱1,000 lang ang QR PH Cash-In tier.");
        }
        if (!cashInRef.trim()) {
          throw new Error("Required ang Reference No. ng naisend mong bayad.");
        }
        if (!proofFile) {
          throw new Error("I-attach ang screenshot/resibo ng naisend mong bayad.");
        }

        const proofPath = await uploadProof(user.id, proofFile, "cashin");
        const channelDb = cashInMethod === "gcash_qr" ? "gcash" : "maya_qr";

        const { error: insertError } = await supabase
          .from("wallet_requests")
          .insert({
            user_id: user.id,
            request_type: "cash_in",
            amount: validCashInAmount,
            fee_amount: cashInSummary.deduction,
            net_amount: cashInSummary.netCredit,
            channel: channelDb,
            reference_no: cashInRef.trim(),
            proof_url: proofPath,
            admin_note:
              cashInMethod === "gcash_qr"
                ? "GCash QR Code (0 deduction)"
                : `QR PH via ${qrSourceWallet} (deduction ₱${cashInSummary.deduction})`,
            status: "pending",
          });

        if (insertError) {
          throw new Error(insertError.message);
        }

        setSubmittedInfo(
          `Naipadala na sa Super Admin ang Cash-In request (₱${validCashInAmount.toFixed(
            2,
          )} send, -₱${cashInSummary.deduction.toFixed(
            2,
          )} deduction, ₱${cashInSummary.netCredit.toFixed(
            2,
          )} net credit). Hintayin ang verification bago ma-release sa Ebyahetap wallet.`
        );
        setCashInRef("");
        setProofFile(null);
        onSuccess?.();
        return;
      }

      const amt = Number(withdrawAmount);
      const cleanName = accountName.trim();
      const cleanNumber = accountNumber.trim().replace(/\s+/g, "");

      if (!cleanName) {
        throw new Error("Pakilagay ang buong pangalan sa GCash / Maya.");
      }
      if (!/^09\d{9}$/.test(cleanNumber)) {
        throw new Error("Pakilagay ang valid na 11-digit GCash / Maya number (09XXXXXXXXX).");
      }
      if (!Number.isFinite(amt) || amt <= 0) {
        throw new Error("Pakilagay ang tamang amount na ika-withdraw.");
      }

      const { error: insertError } = await supabase
        .from("wallet_requests")
        .insert({
          user_id: user.id,
          request_type: "cash_out",
          amount: amt,
          fee_amount: 0,
          net_amount: amt,
          channel: payoutChannel,
          gcash_name: cleanName,
          gcash_number: cleanNumber,
          status: "pending",
        });

      if (insertError) {
        throw new Error(insertError.message);
      }

      setSubmittedInfo(
        `Naipadala na sa Super Admin ang Withdraw request (₱${amt.toFixed(
          2,
        )} via ${payoutChannel.toUpperCase()} — ${cleanName}, ${cleanNumber}). Ma-deduct sa wallet kapag na-verify at may attached payout receipt.`
      );
      setAccountName("");
      setAccountNumber("");
      setWithdrawAmount("");
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Hindi naisumite ang request.");
    } finally {
      setBusy(false);
    }
  };

  if (type === "deposit") {
    return (
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="my-2 flex flex-col gap-3 rounded-xl border bg-white p-4 text-left text-gray-900"
      >
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setCashInMethod("gcash_qr");
              setError(null);
            }}
            className={`rounded-lg border px-3 py-2 text-xs font-bold ${
              cashInMethod === "gcash_qr"
                ? "border-blue-700 bg-blue-700 text-white"
                : "border-gray-300 bg-gray-50 text-gray-800"
            }`}
          >
            GCash QR (₱0 Fee)
          </button>
          <button
            type="button"
            onClick={() => {
              setCashInMethod("qr_ph_atome_skyro");
              setError(null);
            }}
            className={`rounded-lg border px-3 py-2 text-xs font-bold ${
              cashInMethod === "qr_ph_atome_skyro"
                ? "border-amber-600 bg-amber-500 text-black"
                : "border-gray-300 bg-gray-50 text-gray-800"
            }`}
          >
            QR PH / Atome / Skyro
          </button>
        </div>

        {cashInMethod === "qr_ph_atome_skyro" && (
          <div className="space-y-2 rounded-lg border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-950">
            <div className="font-bold">QR PH Deduction Tiers (Max ₱1,000):</div>
            <div>• ₱1 – ₱500: <strong>₱10 deduction</strong></div>
            <div>• ₱501 – ₱900: <strong>₱20 deduction</strong></div>
            <div>• ₱901 – ₱1,000: <strong>₱30 deduction</strong></div>
            <label className="mt-1 block">
              <span className="font-semibold">Source Wallet / Credit:</span>
              <select
                className="mt-1 w-full rounded border bg-white px-2 py-1.5 text-xs text-gray-900"
                value={qrSourceWallet}
                onChange={(e) => setQrSourceWallet(e.target.value)}
              >
                <option value="ATOME CREDIT">Atome Credit</option>
                <option value="SKYRO CREDIT">Skyro Credit</option>
                <option value="OTHER E-WALLET / BANK">Iba pang Wallet / Bank (QR PH)</option>
              </select>
            </label>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-gray-800">
            Cash-In Amount (₱)
          </label>
          <input
            type="number"
            min={1}
            max={cashInMethod === "qr_ph_atome_skyro" ? 1000 : undefined}
            step="0.01"
            value={cashInAmount}
            onChange={(e) => setCashInAmount(e.target.value)}
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
            required
          />
          {cashInMethod === "qr_ph_atome_skyro" && (
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {QR_PH_PRESETS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setCashInAmount(String(amt))}
                  className="rounded border bg-gray-100 py-1 text-[11px] font-semibold hover:bg-gray-200"
                >
                  ₱{amt}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-lg bg-slate-100 p-3 text-xs text-slate-900">
          <div>Naisend na Amount: <strong>₱{validCashInAmount.toFixed(2)}</strong></div>
          <div>Deduction Fee: <strong>-₱{cashInSummary.deduction.toFixed(2)}</strong></div>
          <div>Net Credit sa Wallet: <strong>₱{cashInSummary.netCredit.toFixed(2)}</strong></div>
        </div>

        <div className="flex flex-col items-center gap-2 rounded-xl border bg-gray-50 p-3 text-center">
          <div className="text-xs font-bold text-gray-900">{cashInSummary.qrLabel}</div>
          <button
            type="button"
            onClick={() => setQrZoomed(true)}
            className="overflow-hidden rounded-lg border bg-white p-2"
          >
            <img
              src={cashInSummary.qrSrc}
              alt={cashInSummary.qrLabel}
              className="h-52 w-52 object-contain"
            />
            <span className="mt-1 block text-[11px] font-medium text-blue-600 underline">
              I-tap para i-zoom ang QR image
            </span>
          </button>
        </div>

        <label className="block text-xs font-semibold">
          Reference No. (Required)
          <input
            type="text"
            value={cashInRef}
            onChange={(e) => setCashInRef(e.target.value)}
            placeholder="Hal. GCash / Atome / Skyro Ref #"
            className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
            required
          />
        </label>

        <label className="block text-xs font-semibold">
          Attach Reference / Receipt Photo (Required)
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setProofFile(e.target.files?.[0] ?? null)}
            className="mt-1 block w-full text-xs"
            required
          />
        </label>

        {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
        {submittedInfo && (
          <p className="rounded-lg bg-emerald-50 p-2.5 text-xs font-medium text-emerald-900">
            {submittedInfo}
          </p>
        )}

        <div className="flex gap-2">
          <Button type="submit" className="flex-1" disabled={busy}>
            {busy ? "Nagsusumite..." : "Isumite Cash-In sa Super Admin"}
          </Button>
          {onClose && (
            <Button type="button" variant="outline" onClick={onClose}>
              Close
            </Button>
          )}
        </div>

        {qrZoomed && (
          <div
            onClick={() => setQrZoomed(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col items-center gap-3 rounded-2xl bg-white p-4"
            >
              <div className="text-sm font-bold text-gray-900">{cashInSummary.qrLabel}</div>
              <img
                src={cashInSummary.qrSrc}
                alt="Zoomed QR"
                className="h-80 w-80 max-w-full object-contain"
              />
              <Button type="button" onClick={() => setQrZoomed(false)}>
                Isara
              </Button>
            </div>
          </div>
        )}
      </form>
    );
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="my-2 flex flex-col gap-3 rounded-xl border bg-white p-4 text-left text-gray-900"
    >
      <div className="rounded-lg border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-950">
        Marereceive ng <strong>Super Admin</strong> ang request mo kasama ang channel, pangalan, number, at amount. Kapag na-verify at naipadala na, may naka-attach na transaction receipt.
      </div>

      <label className="block text-xs font-semibold">
        Payout Channel
        <select
          value={payoutChannel}
          onChange={(e) => setPayoutChannel(e.target.value as PayoutChannel)}
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
        >
          <option value="gcash">GCash</option>
          <option value="maya">Maya</option>
        </select>
      </label>

      <label className="block text-xs font-semibold">
        Account Name (GCash / Maya)
        <input
          type="text"
          value={accountName}
          onChange={(e) => setAccountName(e.target.value)}
          placeholder="Buong pangalan sa account"
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
          required
        />
      </label>

      <label className="block text-xs font-semibold">
        GCash # / Maya #
        <input
          type="tel"
          value={accountNumber}
          onChange={(e) => setAccountNumber(e.target.value)}
          placeholder="09XXXXXXXXX"
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
          required
        />
      </label>

      <label className="block text-xs font-semibold">
        Amount na Iwi-withdraw (₱)
        <input
          type="number"
          min={1}
          step="0.01"
          value={withdrawAmount}
          onChange={(e) => setWithdrawAmount(e.target.value)}
          placeholder="Hal. 500"
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
          required
        />
      </label>

      {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
      {submittedInfo && (
        <p className="rounded-lg bg-emerald-50 p-2.5 text-xs font-medium text-emerald-900">
          {submittedInfo}
        </p>
      )}

      <Button type="submit" disabled={busy}>
        {busy ? "Nagsusumite..." : "Isumite Withdraw Request"}
      </Button>
    </form>
  );
}
