import React, { useState } from "react";
import { AgentStudioPanel } from "./AgentStudioPanel";
import { SuperAdminWalletPanel } from "./SuperAdminWalletPanel";
import { WalletSoundAdminPanel } from "./WalletSoundAdminPanel";
import { ControllerPanel } from "./controller-panel";

type AdminTool = "wallet" | "controller" | "sound" | "studio";

export const SuperAdminDock: React.FC = () => {
  const [open, setOpen] = useState(true);
  const [tool, setTool] = useState<AdminTool>("wallet");

  return (
    <section className="mb-4 rounded-2xl border border-[#D4AF37]/60 bg-[#0D1733] p-3.5 text-white shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-[#D4AF37] px-2 py-0.5 text-[10px] font-black uppercase text-[#060B1A]">
            Super Admin Dock
          </span>
          <span className="text-xs font-bold text-amber-200">
            Active Controls: Wallet • Controller • Sound • Studio
          </span>
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="rounded-lg border border-[#D4AF37]/40 bg-[#060B1A] px-2.5 py-1 text-[11px] font-bold text-[#D4AF37]"
        >
          {open ? "Minimize" : "Open Dock"}
        </button>
      </div>

      {open && (
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["wallet", "Super Admin Wallet"],
                ["controller", "Controller Panel"],
                ["sound", "Wallet Sound Admin"],
                ["studio", "Agent Studio"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTool(id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  tool === id
                    ? "bg-[#D4AF37] text-[#060B1A]"
                    : "border border-[#D4AF37]/30 bg-[#060B1A] text-slate-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-[#D4AF37]/25 bg-[#060B1A]/90 p-3">
            {tool === "wallet" && <SuperAdminWalletPanel />}
            {tool === "controller" && <ControllerPanel />}
            {tool === "sound" && <WalletSoundAdminPanel />}
            {tool === "studio" && <AgentStudioPanel />}
          </div>
        </div>
      )}
    </section>
  );
};

export default SuperAdminDock;
