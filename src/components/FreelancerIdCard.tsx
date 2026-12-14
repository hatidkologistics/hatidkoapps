import React from "react";

export interface FreelancerIdData {
  fullName: string;
  birthday: string;
  address: string;
  emergencyContact: string;
  userId: string;
  walletId: string;
  photoUrl?: string;
  logoUrl?: string;
  goldenEagleBgUrl?: string;
  sssNo?: string;
  pagibigNo?: string;
  tinNo?: string;
  philhealthNo?: string;
}

export const FreelancerIdCard: React.FC<{ data: FreelancerIdData }> = ({
  data,
}) => {
  const optionalIds = [
    { label: "SSS #", value: data.sssNo?.trim() },
    { label: "Pag-IBIG #", value: data.pagibigNo?.trim() },
    { label: "TIN #", value: data.tinNo?.trim() },
    { label: "PhilHealth #", value: data.philhealthNo?.trim() },
  ].filter((item) => Boolean(item.value));

  return (
    <div className="space-y-6 text-[#0B132B]">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <div>
          <h3 className="text-base font-bold text-[#D4AF37]">
            E-byahe Tap Freelancer ID (Front & Back)
          </h3>
          <p className="text-xs text-slate-400">
            Your Everyday Biyahe Companion • POSITION : Freelancer
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-lg bg-[#D4AF37] px-4 py-2 text-sm font-bold text-[#0B132B]"
        >
          Print ID (Front & Back)
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* FRONT ID */}
        <div className="rounded-2xl border-2 border-[#D4AF37] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2.5">
              {data.logoUrl ? (
                <img
                  src={data.logoUrl}
                  alt="E-byahe Tap Logo"
                  className="h-9 w-9 rounded-full object-contain"
                />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0B132B] text-xs font-extrabold text-[#D4AF37]">
                  ET
                </div>
              )}
              <div>
                <p className="text-xs font-extrabold tracking-wide text-[#0B132B]">
                  E-BYAHE TAP
                </p>
                <p className="text-[11px] font-bold text-[#D4AF37]">
                  POSITION : Freelancer
                </p>
              </div>
            </div>
            <span className="rounded bg-[#0B132B] px-2.5 py-1 text-[10px] font-bold text-[#D4AF37]">
              {data.walletId}
            </span>
          </div>

          <div className="mt-4 flex gap-4">
            <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-300 bg-slate-100">
              {data.photoUrl ? (
                <img
                  src={data.photoUrl}
                  alt={data.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[10px] text-slate-400">
                  PHOTO
                </div>
              )}
            </div>

            <div className="space-y-1 text-xs">
              <p>
                <strong>Name:</strong> {data.fullName}
              </p>
              <p>
                <strong>Birthday:</strong> {data.birthday}
              </p>
              <p>
                <strong>Address:</strong> {data.address}
              </p>
              <p>
                <strong>Emergency Contact:</strong> {data.emergencyContact}
              </p>
              <p>
                <strong>User ID:</strong> {data.userId}
              </p>
            </div>
          </div>

          {optionalIds.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-[11px]">
              {optionalIds.map((item) => (
                <p key={item.label}>
                  <strong>{item.label}:</strong> {item.value}
                </p>
              ))}
            </div>
          )}

          <div className="mt-6 pt-3 text-center">
            <div className="mx-auto w-56 border-b border-[#0B132B] pt-4 text-xs font-bold">
              {data.fullName}
            </div>
            <p className="mt-1 text-[10px] text-slate-500">
              Signature Over Printed Name
            </p>
          </div>
        </div>

        {/* BACK ID */}
        <div
          className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#D4AF37] bg-[#0B132B] p-5 text-white shadow-sm"
          style={
            data.goldenEagleBgUrl
              ? {
                  backgroundImage: `linear-gradient(rgba(11, 19, 43, 0.72), rgba(11, 19, 43, 0.82)), url(${data.goldenEagleBgUrl})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }
              : undefined
          }
        >
          <div className="flex items-center justify-between border-b border-[#D4AF37]/40 pb-2">
            <div className="flex items-center gap-2">
              {data.logoUrl ? (
                <img
                  src={data.logoUrl}
                  alt="E-byahe Tap Logo"
                  className="h-8 w-8 rounded-full bg-white/95 p-0.5 object-contain"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D4AF37] text-xs font-extrabold text-[#0B132B]">
                  ET
                </div>
              )}
              <div>
                <p className="text-xs font-extrabold tracking-wider text-[#D4AF37]">
                  E-BYAHE TAP
                </p>
                <p className="text-[10px] text-slate-200">
                  Your Everyday Biyahe Companion
                </p>
              </div>
            </div>
            <span className="text-[10px] font-semibold text-[#D4AF37]">
              GOLDEN EAGLE EDITION
            </span>
          </div>

          <div className="my-auto py-4 text-center">
            <p className="text-sm font-extrabold tracking-widest text-[#D4AF37]">
              E-BYAHE TAP
            </p>
            <p className="mt-1 text-[11px] text-slate-100">
              Official Freelancer Identification Card. If found, please return to
              E-byahe Tap support or contact the emergency number listed on the
              front of this card.
            </p>
          </div>

          <div className="border-t border-[#D4AF37]/40 pt-2 text-center text-[10px] text-[#D4AF37]">
            POSITION : Freelancer • Verified Digital & Printable ID
          </div>
        </div>
      </div>
    </div>
  );
};
              
