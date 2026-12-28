import React from "react";

export interface FreelancerIdData {
  fullName: string;
  birthday: string;
  address: string;
  emergencyContact: string;
  userId: string;
  walletId: string;
  logoUrl?: string;
  photoUrl?: string;
  sssNo?: string;
  pagibigNo?: string;
  tinNo?: string;
  philhealthNo?: string;
}

interface FreelancerIdCardProps {
  data: FreelancerIdData;
  onPhotoChange?: (dataUrl: string) => void;
}

export const FreelancerIdCard: React.FC<FreelancerIdCardProps> = ({
  data,
  onPhotoChange,
}) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onPhotoChange?.(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border-2 border-[#D4AF37] bg-gradient-to-br from-[#0B132B] via-[#101C3D] to-[#060B1A] p-4 text-white shadow-xl print:border-black print:bg-white print:text-black">
        <div className="flex items-center justify-between border-b border-[#D4AF37]/40 pb-2">
          <div className="flex items-center gap-2">
            {data.logoUrl && (
              <img
                src={data.logoUrl}
                alt="Ebyahetap"
                className="h-8 w-8 rounded-full border border-[#D4AF37] object-cover"
              />
            )}
            <div>
              <div className="text-xs font-black tracking-wide text-[#D4AF37]">
                EBYAHETAP (E-TAP)
              </div>
              <div className="text-[10px] text-slate-300 print:text-slate-700">
                Official Rider / Partner ID
              </div>
            </div>
          </div>
          <div className="text-right text-[10px]">
            <div className="font-bold text-[#D4AF37]">{data.userId}</div>
            <div className="text-slate-300 print:text-slate-700">{data.walletId}</div>
          </div>
        </div>

        <div className="mt-3 flex gap-3">
          <div className="shrink-0 text-center">
            <div className="flex h-24 w-20 items-center justify-center overflow-hidden rounded-lg border-2 border-[#D4AF37] bg-[#060B1A]">
              {data.photoUrl ? (
                <img
                  src={data.photoUrl}
                  alt="ID Photo"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-[10px] font-bold text-slate-400">
                  ID PHOTO
                </span>
              )}
            </div>
            {onPhotoChange && (
              <label className="mt-1.5 inline-block cursor-pointer rounded bg-[#D4AF37] px-2 py-0.5 text-[10px] font-black text-[#060B1A] print:hidden">
                Attach Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1 text-xs">
            <div>
              <span className="text-[10px] text-slate-400">Pangalan:</span>
              <div className="truncate font-black uppercase text-white print:text-black">
                {data.fullName}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1 text-[11px]">
              <div>
                <span className="text-[9px] text-slate-400">Birthday:</span>
                <div className="font-semibold">{data.birthday}</div>
              </div>
              <div>
                <span className="text-[9px] text-slate-400">Emergency:</span>
                <div className="truncate font-semibold">{data.emergencyContact}</div>
              </div>
            </div>
            <div className="text-[11px]">
              <span className="text-[9px] text-slate-400">Address:</span>
              <div className="font-semibold leading-tight">{data.address}</div>
            </div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl border border-[#D4AF37]/30 bg-[#060B1A]/70 p-2 text-[10px] print:bg-slate-100">
          <div>
            <span className="text-slate-400">SSS #:</span>{" "}
            <strong className="text-white print:text-black">
              {data.sssNo || "—"}
            </strong>
          </div>
          <div>
            <span className="text-slate-400">Pag-IBIG #:</span>{" "}
            <strong className="text-white print:text-black">
              {data.pagibigNo || "—"}
            </strong>
          </div>
          <div>
            <span className="text-slate-400">TIN #:</span>{" "}
            <strong className="text-white print:text-black">
              {data.tinNo || "—"}
            </strong>
          </div>
          <div>
            <span className="text-slate-400">PhilHealth #:</span>{" "}
            <strong className="text-white print:text-black">
              {data.philhealthNo || "—"}
            </strong>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => window.print()}
        className="w-full rounded-xl bg-[#D4AF37] py-2.5 text-xs font-black text-[#060B1A] print:hidden"
      >
        Print / Save ID as PDF
      </button>
    </div>
  );
};

export default FreelancerIdCard;
