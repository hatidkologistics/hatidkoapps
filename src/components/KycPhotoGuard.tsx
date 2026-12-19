import React, { useState } from "react";
import {
  inspectPhotoIntegrity,
  type PhotoIntegrityResult,
} from "../lib/photo-integrity";
import { sellerActivationRules } from "../lib/hatid-rules";

interface KycPhotoGuardProps {
  roleLabel: "Rider" | "Seller";
  onResult?: (result: PhotoIntegrityResult) => void;
}

const STATUS_BADGE: Record<
  PhotoIntegrityResult["status"],
  { label: string; className: string }
> = {
  verified: {
    label: "Verified",
    className: "border-emerald-400/50 bg-emerald-950/60 text-emerald-200",
  },
  pending_review: {
    label: "Pending Server Review",
    className: "border-[#D4AF37]/50 bg-[#182444] text-[#D4AF37]",
  },
  flagged_for_tamper_check: {
    label: "Flagged — Tamper Check",
    className: "border-amber-400/60 bg-amber-950/70 text-amber-200",
  },
  rejected: {
    label: "Rejected",
    className: "border-rose-400/60 bg-rose-950/70 text-rose-200",
  },
};

export const KycPhotoGuard: React.FC<KycPhotoGuardProps> = ({
  roleLabel,
  onResult,
}) => {
  const [knownHashes, setKnownHashes] = useState<string[]>([]);
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<PhotoIntegrityResult | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setChecking(true);
    try {
      const inspected = await inspectPhotoIntegrity(file, { knownHashes });
      setResult(inspected);
      setKnownHashes((prev) =>
        prev.includes(inspected.sha256Hex) ? prev : [...prev, inspected.sha256Hex],
      );
      onResult?.(inspected);
    } finally {
      setChecking(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] p-4 text-white">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-xs font-black uppercase text-[#D4AF37]">
            {roleLabel} KYC & Anti-Tamper Photo Check
          </div>
          <p className="text-[11px] text-slate-300">
            {roleLabel === "Seller"
              ? sellerActivationRules.note
              : "Mag-upload ng malinaw na ID / unit photo. Naka-flag agad ang duplicate o edited files."}
          </p>
        </div>
      </div>

      <label className="flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-[#D4AF37]/60 bg-[#060B1A] px-4 py-3 text-xs font-extrabold text-[#D4AF37] hover:bg-[#111D3B]">
        {checking ? "Sinusuri ang photo integrity..." : "Pumili ng KYC Photo (JPG/PNG/WEBP)"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
      </label>

      {result && (
        <div className="space-y-2 rounded-xl border border-white/10 bg-[#060B1A] p-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-bold text-white">{result.fileName}</span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-black ${
                STATUS_BADGE[result.status].className
              }`}
            >
              {STATUS_BADGE[result.status].label}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-300">
            <div>
              Res: <span className="font-bold text-white">{result.width}x{result.height}</span>
            </div>
            <div>
              Risk: <span className="font-bold text-[#D4AF37]">{result.riskScore}/100</span>
            </div>
            <div>
              Dup: <span className="font-bold text-white">{result.isDuplicate ? "Yes" : "No"}</span>
            </div>
          </div>

          {result.flags.length > 0 ? (
            <ul className="list-disc space-y-1 pl-4 text-[11px] text-amber-200">
              {result.flags.map((flag, i) => (
                <li key={i}>{flag}</li>
              ))}
            </ul>
          ) : (
            <p className="text-[11px] text-emerald-300">
              Walang nakitang client-side warning. Naka-queue para sa server-side verification.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default KycPhotoGuard;
