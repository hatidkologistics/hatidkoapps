import React, { useMemo, useState } from "react";

export type CashInChannel = "QR_PH" | "GCASH_QR" | "MAYA_QR";

interface CashInQrPanelProps {
  userId: string;
  onClose?: () => void;
  onSubmitRequest: (payload: {
    channel: CashInChannel;
    amount: number;
    referenceNo: string;
    qrPayload: string;
  }) => Promise<void> | void;
}

const CHANNEL_META: Record<
  CashInChannel,
  { label: string; subtitle: string; prefix: string }
> = {
  QR_PH: {
    label: "QR Ph",
    subtitle: "Universal QR",
    prefix: "QRPH",
  },
  GCASH_QR: {
    label: "GCash QR",
    subtitle: "Direct GCash",
    prefix: "GCASH",
  },
  MAYA_QR: {
    label: "Maya QR",
    subtitle: "Direct Maya",
    prefix: "MAYA",
  },
};

export const CashInQrPanel: React.FC<CashInQrPanelProps> = ({
  userId,
  onClose,
  onSubmitRequest,
}) => {
  const [channel, setChannel] = useState<CashInChannel>("QR_PH");
  const [amountInput, setAmountInput] = useState<string>("");
  const [referenceNo, setReferenceNo] = useState<string>("");
  const [qrGenerated, setQrGenerated] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const numericAmount = useMemo(() => {
    const val = Number(amountInput);
    return Number.isFinite(val) && val > 0 ? val : 0;
  }, [amountInput]);

  const qrPayload = useMemo(() => {
    if (!qrGenerated || numericAmount < 1) return "";
    const meta = CHANNEL_META[channel];
    return `EBYAHETAP|E-TAP|${meta.prefix}|AMT:${numericAmount.toFixed(2)}|UID:${userId}`;
  }, [qrGenerated, numericAmount, channel, userId]);

  const qrImageUrl = useMemo(() => {
    if (!qrPayload) return "";
    return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
      qrPayload
    )}`;
  }, [qrPayload]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qrGenerated || numericAmount < 1 || !referenceNo.trim()) return;
    setSubmitting(true);
    try {
      await onSubmitRequest({
        channel,
        amount: numericAmount,
        referenceNo: referenceNo.trim(),
        qrPayload,
      });
      setAmountInput("");
      setReferenceNo("");
      setQrGenerated(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="mt-3 space-y-4 rounded-2xl border border-[#D4AF37]/50 bg-[#0B132B] p-4 text-white"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-black uppercase tracking-wider text-[#D4AF37]">
          Cash-In QR Generator
        </span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/15 px-2.5 py-1 text-[11px] font-bold text-slate-300"
          >
            Isara
          </button>
        )}
      </div>

      <div>
        <p className="text-[11px] font-bold uppercase text-slate-300">
          1. Piliin kung saan mag-ca-cash in
        </p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {(["QR_PH", "GCASH_QR", "MAYA_QR"] as CashInChannel[]).map((key) => {
            const active = channel === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setChannel(key);
                  setQrGenerated(false);
                }}
                className={`rounded-xl border px-2 py-2 text-left ${
                  active
                    ? "border-[#D4AF37] bg-[#D4AF37] text-[#060B1A]"
                    : "border-white/15 bg-[#060B1A] text-slate-200"
                }`}
              >
                <div className="text-xs font-black">{CHANNEL_META[key].label}</div>
                <div className="text-[10px] opacity-80">{CHANNEL_META[key].subtitle}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-bold uppercase text-slate-300">
          2. Ilagay ang Amount (₱)
        </label>
        <input
          type="number"
          min={1}
          step="0.01"
          inputMode="decimal"
          placeholder="Maglagay ng halaga (hal. 150, 300, 1200)"
          value={amountInput}
          onChange={(e) => {
            setAmountInput(e.target.value);
            setQrGenerated(false);
          }}
          className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#060B1A] px-3 py-2.5 text-sm font-bold text-white outline-none focus:border-[#D4AF37]"
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[100, 250, 500, 1000, 2500].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setAmountInput(String(preset));
                setQrGenerated(false);
              }}
              className="rounded-lg border border-[#D4AF37]/35 bg-[#060B1A] px-2.5 py-1 text-xs font-bold text-[#D4AF37]"
            >
              ₱{preset}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        disabled={numericAmount < 1}
        onClick={() => setQrGenerated(true)}
        className="w-full rounded-xl border border-[#D4AF37] bg-[#142246] py-2.5 text-xs font-black uppercase tracking-wide text-[#D4AF37] disabled:opacity-40"
      >
        Generate {CHANNEL_META[channel].label} QR
      </button>

      {qrGenerated && numericAmount >= 1 && (
        <div className="space-y-3 rounded-2xl border border-[#D4AF37]/50 bg-[#060B1A] p-4 text-center">
          <div className="text-xs font-bold text-amber-200">
            {CHANNEL_META[channel].label} QR para sa ₱{numericAmount.toFixed(2)}
          </div>
          <img
            src={qrImageUrl}
            alt={`${CHANNEL_META[channel].label} QR Code`}
            className="mx-auto h-52 w-52 rounded-xl border-4 border-white bg-white p-1"
          />
          <p className="break-all text-[10px] text-slate-400">{qrPayload}</p>

          <div className="text-left">
            <label className="block text-xs font-bold text-slate-300">
              Reference / Receipt No.
            </label>
            <input
              type="text"
              required
              placeholder="Hal. QRPH-123456 o GCASH-998877"
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#0B132B] px-3 py-2 text-sm text-white outline-none focus:border-[#D4AF37]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !referenceNo.trim()}
            className="w-full rounded-xl bg-[#D4AF37] py-2.5 text-xs font-black uppercase text-[#060B1A] disabled:opacity-50"
          >
            {submitting
              ? "Sine-send..."
              : `Submit Cash-In Request (₱${numericAmount.toFixed(2)})`}
          </button>
        </div>
      )}
    </form>
  );
};

export default CashInQrPanel;
