import React, { useMemo, useState } from "react";
import {
  Car,
  Bike,
  Store,
  ShoppingBag,
  PackageCheck,
  Plus,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import { money } from "@/lib/hatid-rules";
import { useAccount } from "./account-provider";

export type ServiceScreenKey =
  | "passenger"
  | "rider"
  | "seller"
  | "market"
  | "pasabay";

type MarketItem = {
  id: string;
  name: string;
  price: number;
  seller: string;
};

const SAMPLE_MARKET_ITEMS: MarketItem[] = [
  { id: "m1", name: "Fresh Farm Eggs (30 pcs)", price: 240, seller: "Bagong Silang Hub" },
  { id: "m2", name: "Kangkong Bundle + Gulay Pack", price: 110, seller: "North Caloocan Mart" },
  { id: "m3", name: "Moto Tool & Fuse Kit", price: 390, seller: "E-TAP Auto Parts" },
];

export const EbyahetapRoleScreens: React.FC = () => {
  const { account, isAdmin, isSuperAdmin } = useAccount();

  const roles = useMemo(() => {
    const raw = Array.isArray(account?.roles) ? account.roles : [];
    const normalized = raw.map((r) => String(r).toLowerCase());
    if (isSuperAdmin || isAdmin) normalized.push("admin");
    return normalized;
  }, [account?.roles, isAdmin, isSuperAdmin]);

  const defaultScreen: ServiceScreenKey = useMemo(() => {
    if (roles.includes("rider")) return "rider";
    if (roles.includes("seller")) return "seller";
    return "passenger";
  }, [roles]);

  const [activeScreen, setActiveScreen] = useState<ServiceScreenKey>(defaultScreen);

  // Passenger booking state
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");

  // Rider state
  const [riderOnline, setRiderOnline] = useState(false);

  // Seller state
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [sellerItems, setSellerItems] = useState<string[]>([]);

  // Market cart state
  const [cart, setCart] = useState<Record<string, number>>({});

  // Pasabay state
  const [routeFrom, setRouteFrom] = useState("");
  const [routeTo, setRouteTo] = useState("");
  const [parcelNote, setParcelNote] = useState("");

  const balance = Number(account?.wallet?.balance ?? 0) || 0;

  const cartTotal = useMemo(() => {
    return SAMPLE_MARKET_ITEMS.reduce((sum, item) => {
      const qty = cart[item.id] ?? 0;
      return sum + item.price * qty;
    }, 0);
  }, [cart]);

  function handlePassengerBook(e: React.FormEvent) {
    e.preventDefault();
    if (!pickup.trim() || !dropoff.trim()) {
      toast.error("Ilagay ang pickup at drop-off location.");
      return;
    }
    toast.success(`Na-queue ang biyahe: ${pickup.trim()} → ${dropoff.trim()}`);
    setPickup("");
    setDropoff("");
  }

  function handleAddSellerProduct(e: React.FormEvent) {
    e.preventDefault();
    const priceNum = Number(productPrice);
    if (!productName.trim() || !Number.isFinite(priceNum) || priceNum <= 0) {
      toast.error("Ilagay ang pangalan at tamang presyo ng produkto.");
      return;
    }
    setSellerItems((prev) => [
      `${productName.trim()} — ${money(priceNum)}`,
      ...prev,
    ]);
    setProductName("");
    setProductPrice("");
    toast.success("Nadagdag sa draft seller catalog.");
  }

  function handleAddToCart(id: string) {
    setCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    toast.success("Nadagdag sa E-TAP Market cart.");
  }

  function handlePasabaySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!routeFrom.trim() || !routeTo.trim()) {
      toast.error("Ilagay ang rutang pagpapasabayan.");
      return;
    }
    toast.success(
      `Nai-post ang Pasabay request (${routeFrom.trim()} → ${routeTo.trim()}).`,
    );
    setRouteFrom("");
    setRouteTo("");
    setParcelNote("");
  }

  const tabs: Array<{ key: ServiceScreenKey; label: string; icon: React.ReactNode }> = [
    { key: "passenger", label: "Passenger", icon: <Car size={14} /> },
    { key: "rider", label: "Rider", icon: <Bike size={14} /> },
    { key: "seller", label: "Seller", icon: <Store size={14} /> },
    { key: "market", label: "Market", icon: <ShoppingBag size={14} /> },
    { key: "pasabay", label: "Pasabay", icon: <PackageCheck size={14} /> },
  ];

  return (
    <div className="space-y-4 rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] p-4 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-black text-[#D4AF37]">
            Ebyahetap (E-TAP) Service & Role Screens
          </h3>
          <p className="text-[11px] text-slate-300">
            Wallet Balance: <strong className="text-[#D4AF37]">{money(balance)}</strong> •
            Roles: {roles.length > 0 ? roles.join(", ") : "customer"}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#D4AF37]/30 bg-[#060B1A] p-1 text-xs font-bold">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveScreen(t.key)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${
              activeScreen === t.key
                ? "bg-[#D4AF37] text-[#060B1A]"
                : "text-slate-300"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {activeScreen === "passenger" && (
        <form onSubmit={handlePassengerBook} className="space-y-3 rounded-xl border border-white/10 bg-[#060B1A] p-4">
          <div className="text-xs font-black text-[#D4AF37]">Passenger Booking Screen</div>
          <input
            type="text"
            value={pickup}
            onChange={(e) => setPickup(e.target.value)}
            placeholder="Pickup location (hal. Bagong Silang Phase 9)"
            className="w-full rounded-xl border border-white/15 bg-[#0B132B] px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            value={dropoff}
            onChange={(e) => setDropoff(e.target.value)}
            placeholder="Drop-off destination"
            className="w-full rounded-xl border border-white/15 bg-[#0B132B] px-3 py-2 text-xs text-white"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#D4AF37] py-2.5 text-xs font-black text-[#060B1A]"
          >
            Book E-Byahe / Taxi / Parcel
          </button>
        </form>
      )}

      {activeScreen === "rider" && (
        <div className="space-y-3 rounded-xl border border-white/10 bg-[#060B1A] p-4 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-black text-[#D4AF37]">Rider Dispatch Screen</div>
              <div className="text-slate-400">
                Status: {riderOnline ? "Online & Ready for Biyahe" : "Offline / Standby"}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRiderOnline((v) => !v)}
              className={`rounded-xl px-3.5 py-2 font-black ${
                riderOnline
                  ? "bg-emerald-500 text-[#060B1A]"
                  : "border border-[#D4AF37] text-[#D4AF37]"
              }`}
            >
              {riderOnline ? "Go Offline" : "Go Online"}
            </button>
          </div>
          <div className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-[11px] text-amber-200">
            <ShieldAlert size={15} className="mt-0.5 shrink-0" />
            <span>
              Siguraduhing kumpleto ang KYC, activation bond, at payslip review bago tumanggap ng high-value bookings.
            </span>
          </div>
        </div>
      )}

      {activeScreen === "seller" && (
        <div className="space-y-3 rounded-xl border border-white/10 bg-[#060B1A] p-4 text-xs">
          <div className="font-black text-[#D4AF37]">Seller Storefront Screen</div>
          <form onSubmit={handleAddSellerProduct} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="Pangalan ng produkto"
              className="rounded-xl border border-white/15 bg-[#0B132B] px-3 py-2 text-white sm:col-span-2"
            />
            <input
              type="number"
              min="1"
              step="0.01"
              value={productPrice}
              onChange={(e) => setProductPrice(e.target.value)}
              placeholder="Presyo (₱)"
              className="rounded-xl border border-white/15 bg-[#0B132B] px-3 py-2 text-white"
            />
            <button
              type="submit"
              className="flex items-center justify-center gap-1 rounded-xl bg-[#D4AF37] py-2 font-black text-[#060B1A] sm:col-span-3"
            >
              <Plus size={14} /> Add Product Listing
            </button>
          </form>
          {sellerItems.length > 0 && (
            <ul className="space-y-1.5 pt-1">
              {sellerItems.map((item, idx) => (
                <li
                  key={`${item}-${idx}`}
                  className="rounded-lg border border-white/10 bg-[#0B132B] px-3 py-2 text-slate-200"
                >
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {activeScreen === "market" && (
        <div className="space-y-3 rounded-xl border border-white/10 bg-[#060B1A] p-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-black text-[#D4AF37]">E-TAP Market Screen</span>
            <span className="font-bold text-slate-200">Cart Total: {money(cartTotal)}</span>
          </div>
          <div className="space-y-2">
            {SAMPLE_MARKET_ITEMS.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0B132B] p-3"
              >
                <div>
                  <div className="font-bold text-white">{item.name}</div>
                  <div className="text-[11px] text-slate-400">
                    {item.seller} • {money(item.price)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleAddToCart(item.id)}
                  className="rounded-lg bg-[#D4AF37] px-3 py-1.5 font-black text-[#060B1A]"
                >
                  Add ({cart[item.id] ?? 0})
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeScreen === "pasabay" && (
        <form onSubmit={handlePasabaySubmit} className="space-y-3 rounded-xl border border-white/10 bg-[#060B1A] p-4 text-xs">
          <div className="font-black text-[#D4AF37]">Pasabay Padala Screen</div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={routeFrom}
              onChange={(e) => setRouteFrom(e.target.value)}
              placeholder="Origin (hal. North Caloocan)"
              className="rounded-xl border border-white/15 bg-[#0B132B] px-3 py-2 text-white"
            />
            <input
              type="text"
              value={routeTo}
              onChange={(e) => setRouteTo(e.target.value)}
              placeholder="Destination (hal. Eastwood / QC)"
              className="rounded-xl border border-white/15 bg-[#0B132B] px-3 py-2 text-white"
            />
          </div>
          <input
            type="text"
            value={parcelNote}
            onChange={(e) => setParcelNote(e.target.value)}
            placeholder="Uri ng item / bigat / instructions"
            className="w-full rounded-xl border border-white/15 bg-[#0B132B] px-3 py-2 text-white"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#D4AF37] py-2.5 font-black text-[#060B1A]"
          >
            Post Pasabay Request
          </button>
        </form>
      )}
    </div>
  );
};
