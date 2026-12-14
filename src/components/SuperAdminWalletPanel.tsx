import React, { useMemo, useState } from "react";

export interface ManagedUserRecord {
  userId: string;
  walletId: string;
  fullName: string;
  balance: number;
  kycStatus: "Verified" | "Pending" | "Frozen";
  mobile: string;
  address: string;
  role: string;
}

interface SuperAdminWalletPanelProps {
  initialLiquidity?: number;
  users?: ManagedUserRecord[];
}

const DEFAULT_USERS: ManagedUserRecord[] = [
  {
    userId: "USR-1001",
    walletId: "ET-USER-001",
    fullName: "Juan Dela Cruz",
    balance: 1850.5,
    kycStatus: "Verified",
    mobile: "0917-123-4567",
    address: "Bagong Silang, North Caloocan",
    role: "Customer / Rider",
  },
  {
    userId: "USR-1002",
    walletId: "ET-SELLER-002",
    fullName: "Maria Santos",
    balance: 4290.0,
    kycStatus: "Verified",
    mobile: "0918-987-6543",
    address: "Brgy. Gaya-gaya, San Jose del Monte",
    role: "Seller",
  },
];

const formatPeso = (amount: number) =>
  `₱${amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const SuperAdminWalletPanel: React.FC<SuperAdminWalletPanelProps> = ({
  initialLiquidity = 250000,
  users = DEFAULT_USERS,
}) => {
  const [liquidity, setLiquidity] = useState<number>(initialLiquidity);
  const [userList, setUserList] = useState<ManagedUserRecord[]>(users);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedUserId, setSelectedUserId] = useState<string>(
    users[0]?.userId ?? ""
  );

  const [recipientWalletId, setRecipientWalletId] = useState<string>(
    users[0]?.walletId ?? ""
  );
  const [transferAmount, setTransferAmount] = useState<number>(100);
  const [transferNote, setTransferNote] = useState<string>(
    "Manual liquidity / payout adjustment"
  );

  const [adsConfig, setAdsConfig] = useState<string>(
    "50% Viewer Reward / 50% Platform & Admin Wallet"
  );
  const [reelsConfig, setReelsConfig] = useState<string>(
    "Active Short Reels Reward Pool"
  );
  const [announcementText, setAnnouncementText] = useState<string>(
    "E-byahe Tap — Your Everyday Biyahe Companion is live!"
  );
  const [taskRewardsConfig, setTaskRewardsConfig] = useState<string>(
    "Daily Login & Completed Biyahe / Delivery Rewards"
  );

  const [statusLog, setStatusLog] = useState<string>(
    "Super Admin Wallet ready."
  );
  const [copiedValue, setCopiedValue] = useState<string>("");

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return userList;
    return userList.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.userId.toLowerCase().includes(q) ||
        u.walletId.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [userList, searchQuery]);

  const selectedUser = useMemo(
    () => userList.find((u) => u.userId === selectedUserId) ?? null,
    [userList, selectedUserId]
  );

  const handleCopy = async (label: string, value: string) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      }
      setCopiedValue(`${label}: ${value}`);
      setStatusLog(`Copied ${label} (${value}).`);
    } catch {
      setStatusLog(`Credential ready: ${label} = ${value}`);
    }
  };

  const handleManualTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (transferAmount <= 0) return;

    const targetIndex = userList.findIndex(
      (u) =>
        u.walletId.toLowerCase() === recipientWalletId.trim().toLowerCase() ||
        u.userId.toLowerCase() === recipientWalletId.trim().toLowerCase()
    );

    if (targetIndex === -1) {
      setStatusLog(
        `No matching user found for "${recipientWalletId}". Check Wallet ID or User ID.`
      );
      return;
    }

    const updated = [...userList];
    updated[targetIndex] = {
      ...updated[targetIndex],
      balance: updated[targetIndex].balance + transferAmount,
    };
    setUserList(updated);
    setLiquidity((prev) => Math.max(0, prev - transferAmount));
    setStatusLog(
      `Transferred ${formatPeso(transferAmount)} to ${updated[targetIndex].fullName} (${
        updated[targetIndex].walletId
      }) — ${transferNote}.`
    );
  };

  return (
    <div className="space-y-5 rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] p-5 text-white">
      {/* HEADER & LIQUIDITY */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF37]/25 pb-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#D4AF37]">
            E-byahe Tap — Super Admin Wallet
          </h2>
          <p className="text-xs text-slate-300">
            Liquidity, Manual Transfers, Editable Configs & User KYC Directory
          </p>
        </div>

        <div className="rounded-xl border border-[#D4AF37] bg-[#121D38] px-4 py-2 text-right">
          <p className="text-[10px] uppercase tracking-wider text-slate-300">
            Available Liquidity
          </p>
          <p className="text-base font-extrabold text-[#D4AF37]">
            {formatPeso(liquidity)}
          </p>
        </div>
      </div>

      {/* MANUAL TRANSFER + EDITABLE CONFIGS */}
      <div className="grid gap-4 lg:grid-cols-2">
        <form
          onSubmit={handleManualTransfer}
          className="space-y-3 rounded-xl border border-[#D4AF37]/30 bg-[#121D38] p-4 text-xs"
        >
          <h3 className="text-sm font-extrabold text-[#D4AF37]">
            Manual Wallet Transfer
          </h3>

          <div>
            <label className="block text-[11px] text-slate-300">
              Recipient Wallet ID / User ID
            </label>
            <input
              value={recipientWalletId}
              onChange={(e) => setRecipientWalletId(e.target.value)}
              className="mt-1 w-full rounded border border-slate-700 bg-[#0B132B] px-2.5 py-1.5 text-xs text-white"
              placeholder="e.g. ET-USER-001"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-300">
              Amount (₱)
            </label>
            <input
              type="number"
              min={1}
              value={transferAmount}
              onChange={(e) => setTransferAmount(Math.max(0, Number(e.target.value)))}
              className="mt-1 w-full rounded border border-slate-700 bg-[#0B132B] px-2.5 py-1.5 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-300">Note</label>
            <input
              value={transferNote}
              onChange={(e) => setTransferNote(e.target.value)}
              className="mt-1 w-full rounded border border-slate-700 bg-[#0B132B] px-2.5 py-1.5 text-xs text-white"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#D4AF37] py-2 text-xs font-extrabold text-[#0B132B]"
          >
            Execute Manual Transfer
          </button>
        </form>

        <div className="space-y-2.5 rounded-xl border border-[#D4AF37]/30 bg-[#121D38] p-4 text-xs">
          <h3 className="text-sm font-extrabold text-[#D4AF37]">
            Editable Ads, Reels, Announcements & Task Rewards
          </h3>

          <div>
            <label className="block text-[11px] text-slate-300">Ads Rule</label>
            <input
              value={adsConfig}
              onChange={(e) => setAdsConfig(e.target.value)}
              className="mt-1 w-full rounded border border-slate-700 bg-[#0B132B] px-2.5 py-1 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-300">Reels Pool</label>
            <input
              value={reelsConfig}
              onChange={(e) => setReelsConfig(e.target.value)}
              className="mt-1 w-full rounded border border-slate-700 bg-[#0B132B] px-2.5 py-1 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-300">
              Announcement
            </label>
            <input
              value={announcementText}
              onChange={(e) => setAnnouncementText(e.target.value)}
              className="mt-1 w-full rounded border border-slate-700 bg-[#0B132B] px-2.5 py-1 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-300">
              Task Rewards
            </label>
            <input
              value={taskRewardsConfig}
              onChange={(e) => setTaskRewardsConfig(e.target.value)}
              className="mt-1 w-full rounded border border-slate-700 bg-[#0B132B] px-2.5 py-1 text-xs text-white"
            />
          </div>
        </div>
      </div>

      {/* ALL USERS COUNTER, SEARCH & CLICKABLE KYC */}
      <div className="space-y-3 rounded-xl border border-[#D4AF37]/30 bg-[#121D38] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-[#D4AF37]">
            All Users ({userList.length})
          </h3>

          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, User ID, Wallet ID..."
            className="w-full rounded-lg border border-slate-700 bg-[#0B132B] px-3 py-1.5 text-xs text-white sm:w-64"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-700 text-slate-300">
                <th className="p-2">Name (Click for KYC)</th>
                <th className="p-2">User ID</th>
                <th className="p-2">Wallet ID</th>
                <th className="p-2 text-right">Balance</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr
                  key={u.userId}
                  className="border-b border-slate-800 hover:bg-[#172546]"
                >
                  <td className="p-2">
                    <button
                      type="button"
                      onClick={() => setSelectedUserId(u.userId)}
                      className="font-bold text-[#D4AF37] underline"
                    >
                      {u.fullName}
                    </button>
                  </td>
                  <td className="p-2 font-mono text-[11px]">{u.userId}</td>
                  <td className="p-2 font-mono text-[11px]">{u.walletId}</td>
                  <td className="p-2 text-right font-bold">
                    {formatPeso(u.balance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {selectedUser && (
          <div className="space-y-2 rounded-xl border border-[#D4AF37]/40 bg-[#0B132B] p-3.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-extrabold text-[#D4AF37]">
                KYC Details — {selectedUser.fullName}
              </p>
              <span className="rounded bg-[#121D38] px-2.5 py-0.5 text-[11px] font-bold text-[#D4AF37]">
                {selectedUser.kycStatus} • {selectedUser.role}
              </span>
            </div>
            <p className="text-slate-300">
              Mobile: <strong>{selectedUser.mobile}</strong> | Address:{" "}
              <strong>{selectedUser.address}</strong>
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleCopy("User ID", selectedUser.userId)}
                className="rounded bg-[#1E2E56] px-2.5 py-1 text-[11px] font-bold text-white"
              >
                Copy User ID
              </button>
              <button
                type="button"
                onClick={() => handleCopy("Wallet ID", selectedUser.walletId)}
                className="rounded bg-[#D4AF37] px-2.5 py-1 text-[11px] font-extrabold text-[#0B132B]"
              >
                Copy Wallet ID
              </button>
            </div>
            {copiedValue && (
              <p className="text-[11px] text-emerald-400">
                Last copied: {copiedValue}
              </p>
            )}
          </div>
        )}
      </div>

      <p className="rounded-lg border border-[#D4AF37]/25 bg-[#121D38] px-3 py-2 text-xs text-slate-200">
        {statusLog}
      </p>
    </div>
  );
};
  
