import React, { useEffect, useState } from "react";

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
  onSave?: (updated: FreelancerIdData) => void;
}

export const FreelancerIdCard: React.FC<FreelancerIdCardProps> = ({
  data,
  onPhotoChange,
  onSave,
}) => {
  const storageKey = `ebyahetap_id_card_${data.userId || "default"}`;
  const [form, setForm] = useState<FreelancerIdData>(data);
  const [editing, setEditing] = useState(false);
  const [savedNote, setSavedNote] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<FreelancerIdData>;
        setForm({ ...data, ...parsed });
        return;
      }
    } catch {
      // ignore storage errors
    }
    setForm(data);
  }, [data, storageKey]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const next = { ...form, photoUrl: reader.result };
        setForm(next);
        onPhotoChange?.(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(form));
    } catch {
      // ignore storage quota errors
    }
    onSave?.(form);
    setEditing(false);
    setSavedNote("Na-save ang ID details at 1x1/2x2 photo.");
  };

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border-2 border-[#D4AF37] bg-gradient-to-br from-[#0B132B] via-[#101C3D] to-[#060B1A] p-4 text-white shadow-xl print:border-black print:bg-white print:text-black">
        <div className="flex items-center justify-between border-b border-[#D4AF37]/40 pb-2">
          <div className="flex items-center gap-2">
            {form.logoUrl && (
              <img
                src={form.logoUrl}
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
            <div className="font-bold text-[#D4AF37]">{form.userId}</div>
            <div className="text-slate-300 print:text-slate-700">{form.walletId}</div>
          </div>
        </div>

        <div className="mt-3 flex gap-3">
          <div className="shrink-0 text-center">
            <div className="flex h-24 w-20 items-center justify-center overflow-hidden rounded-lg border-2 border-[#D4AF37] bg-[#060B1A]">
              {form.photoUrl ? (
                <img
                  src={form.photoUrl}
                  alt="1x1 or 2x2 ID Photo"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-[10px] font-bold text-slate-400">
                  1x1 / 2x2
                </span>
              )}
            </div>
            <label className="mt-1.5 inline-block cursor-pointer rounded bg-[#D4AF37] px-2 py-0.5 text-[10px] font-black text-[#060B1A] print:hidden">
              Attach 1x1/2x2
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="min-w-0 flex-1 space-y-1 text-xs">
            <div>
              <span className="text-[10px] text-slate-400">Pangalan:</span>
              {editing ? (
                <input
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="mt-0.5 w-full rounded border border-[#D4AF37]/50 bg-[#060B1A] px-2 py-1 text-xs font-bold text-white"
                />
              ) : (
                <div className="truncate font-black uppercase text-white print:text-black">
                  {form.fullName}
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-1 text-[11px]">
              <div>
                <span className="text-[9px] text-slate-400">Birthday:</span>
                {editing ? (
                  <input
                    value={form.birthday}
                    onChange={(e) => setForm({ ...form, birthday: e.target.value })}
                    className="mt-0.5 w-full rounded border border-[#D4AF37]/40 bg-[#060B1A] px-1.5 py-0.5 text-[11px] text-white"
                  />
                ) : (
                  <div className="font-semibold">{form.birthday}</div>
                )}
              </div>
              <div>
                <span className="text-[9px] text-slate-400">Emergency:</span>
                {editing ? (
                  <input
                    value={form.emergencyContact}
                    onChange={(e) =>
                      setForm({ ...form, emergencyContact: e.target.value })
                    }
                    className="mt-0.5 w-full rounded border border-[#D4AF37]/40 bg-[#060B1A] px-1.5 py-0.5 text-[11px] text-white"
                  />
                ) : (
                  <div className="truncate font-semibold">{form.emergencyContact}</div>
                )}
              </div>
            </div>
            <div className="text-[11px]">
              <span className="text-[9px] text-slate-400">Address:</span>
              {editing ? (
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="mt-0.5 w-full rounded border border-[#D4AF37]/40 bg-[#060B1A] px-1.5 py-0.5 text-[11px] text-white"
                />
              ) : (
                <div className="font-semibold leading-tight">{form.address}</div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-[#D4AF37]/30 bg-[#060B1A]/70 p-2 text-[10px] print:bg-slate-100">
          {(
            [
              ["sssNo", "SSS #"],
              ["pagibigNo", "Pag-IBIG #"],
              ["tinNo", "TIN #"],
              ["philhealthNo", "PhilHealth #"],
            ] as const
          ).map(([field, label]) => (
            <div key={field}>
              <span className="text-slate-400">{label}:</span>
              {editing ? (
                <input
                  value={form[field] || ""}
                  onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                  placeholder={`Ilagay ang ${label}`}
                  className="mt-0.5 w-full rounded border border-[#D4AF37]/40 bg-[#0B132B] px-1.5 py-1 text-[11px] text-white"
                />
              ) : (
                <strong className="ml-1 text-white print:text-black">
                  {form[field] || "—"}
                </strong>
              )}
            </div>
          ))}
        </div>
      </div>

      {savedNote && (
        <p className="text-xs font-semibold text-emerald-300">{savedNote}</p>
      )}

      <div className="flex gap-2 print:hidden">
        {editing ? (
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 rounded-xl bg-emerald-400 py-2.5 text-xs font-black text-[#060B1A]"
          >
            Save ID Details
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setSavedNote("");
              setEditing(true);
            }}
            className="flex-1 rounded-xl border border-[#D4AF37] bg-[#0B132B] py-2.5 text-xs font-black text-[#D4AF37]"
          >
            Edit ID & Gov #s
          </button>
        )}
        <button
          type="button"
          onClick={() => window.print()}
          className="flex-1 rounded-xl bg-[#D4AF37] py-2.5 text-xs font-black text-[#060B1A]"
        >
          Print / Save ID as PDF
        </button>
      </div>
    </div>
  );
};

export default FreelancerIdCard;
