import React, { useEffect, useMemo, useState } from "react";
import {
  ShoppingBag,
  Store,
  Package,
  Bike,
  Car,
  Bus,
  MapPin,
  Clock,
  ShieldCheck,
  Sparkles,
  Wallet,
  Play,
  Camera,
  Video,
  CheckCircle2,
  Edit3,
  Plus,
  Search,
  Navigation,
  Users,
  Calendar,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownLeft,
  Send,
  X,
} from "lucide-react";

/**
 * E-BYAHE TAP — 4-Page Core Board
 * Theme: Deep Navy (#0B132B / #131E3A) & Metallic Gold (#D4AF37)
 *
 * Page 1 (2 Columns): Market Place / Pasabay (TikTok/Shopee-style) + Pahatid (Lalamove-style)
 * Page 2: HATIDMOKO (Passenger booking: MC, Taxi, Private Car, Rent-to-Jeep; Solo/Multiple; Now/Schedule)
 * Page 3 (3 Columns): Seller Screen (Products/Editable Price, Pre-Orders/Photo+Video Proof, Ads & Reels)
 * Page 4: Wallet Screen (Pitaka balance, Cash In/Withdraw/Transfer, 1% cancellation rule ledger)
 */

type PageTab = "market" | "hatidmoko" | "seller" | "wallet";
type MarketMode = "marketplace" | "pasabay" | "pahatid";
type DeliverySpeed = "super_fast" | "scheduled";
type VehicleType = "mc" | "taxi" | "private_car" | "jeep";

export interface MarketProduct {
  id: string;
  title: string;
  category: string;
  price: number;
  comparePrice?: number;
  sellerName: string;
  description: string;
  distanceKm: number;
  bikeFriendly: boolean;
  stock: number;
  imageUrl?: string;
}

export interface SellerOrder {
  id: string;
  customerName: string;
  itemTitle: string;
  qty: number;
  totalPrice: number;
  orderType: "pre_order" | "buy_now";
  deliverySchedule: string;
  note: string;
  status: "pending" | "confirmed_for_rider" | "cancelled";
  proofNoCover?: string;
  proofWithCover?: string;
  proofVideoName?: string;
  recommendedRider: "Bike / E-Bike" | "MC Rider" | "Car / MPV";
}

export interface ReelAdItem {
  id: string;
  title: string;
  sellerName: string;
  views: number;
  rewardPerView: number;
  status: "active" | "pending";
}

export interface WalletTx {
  id: string;
  date: string;
  label: string;
  category: "cash_in" | "order" | "reward" | "penalty" | "transfer";
  amount: number; // positive = credit, negative = debit
}

const STORAGE_KEYS = {
  products: "ebyahetap_4p_products_v1",
  orders: "ebyahetap_4p_orders_v1",
  reels: "ebyahetap_4p_reels_v1",
  wallet: "ebyahetap_4p_wallet_v1",
  txs: "ebyahetap_4p_txs_v1",
};

const INITIAL_PRODUCTS: MarketProduct[] = [
  {
    id: "p-1",
    title: "3-in-1 Coffee Twin Pack (10s)",
    category: "Groceries",
    price: 142,
    comparePrice: 165,
    sellerName: "Aling Nena's General Store",
    description:
      "Bagong stock, tamang-tama sa pang-araw-araw. Puwedeng Super Fast Delivery (malapit lang) o scheduled drop-off.",
    distanceKm: 1.4,
    bikeFriendly: true,
    stock: 28,
  },
  {
    id: "p-2",
    title: "Premium Laundry Detergent 1kg",
    category: "Groceries",
    price: 115,
    comparePrice: 135,
    sellerName: "Dela Cruz Supermarket",
    description:
      "Matinding panglinis at mabango sa labada. Naka-sealed na maayos at handa nang i-pick up ng rider.",
    distanceKm: 2.1,
    bikeFriendly: true,
    stock: 40,
  },
  {
    id: "p-3",
    title: "Family Cooking Oil Pouch 1L",
    category: "Palengke",
    price: 99,
    comparePrice: 120,
    sellerName: "Dela Cruz Supermarket",
    description: "Malinis at sulit na mantika para sa lutong bahay. Puwedeng isabay sa ibang groceries.",
    distanceKm: 2.5,
    bikeFriendly: true,
    stock: 19,
  },
  {
    id: "p-4",
    title: "Electric Rice Cooker 1.8L",
    category: "Gadgets",
    price: 890,
    comparePrice: 1099,
    sellerName: "Bagong Silang Home Tech",
    description:
      "Matibay na rice cooker na may steamer tray. Mas mabuti kung MC o Car rider ang magde-deliver.",
    distanceKm: 4.8,
    bikeFriendly: false,
    stock: 7,
  },
];

const INITIAL_ORDERS: SellerOrder[] = [
  {
    id: "ORD-9101",
    customerName: "Maria Santos",
    itemTitle: "3-in-1 Coffee Twin Pack (10s)",
    qty: 2,
    totalPrice: 284,
    orderType: "buy_now",
    deliverySchedule: "Ngayon (Super Fast Delivery)",
    note: "Pakisuyo ng extra tape para hindi mabasa.",
    status: "pending",
    recommendedRider: "Bike / E-Bike",
  },
  {
    id: "ORD-9102",
    customerName: "Jose Reyes",
    itemTitle: "Electric Rice Cooker 1.8L",
    qty: 1,
    totalPrice: 890,
    orderType: "pre_order",
    deliverySchedule: "Dec 19, 2026 • 2:00 PM",
    note: "Pre-order para sa regalo, paki-test muna bago balutin.",
    status: "pending",
    recommendedRider: "MC Rider",
  },
];

const INITIAL_REELS: ReelAdItem[] = [
  {
    id: "rl-1",
    title: "Weekend Sulit Grocery Bundle — 15s Promo",
    sellerName: "Dela Cruz Supermarket",
    views: 124,
    rewardPerView: 0.25,
    status: "active",
  },
  {
    id: "rl-2",
    title: "Bagong Silang Home Tech — Flash Deal",
    sellerName: "Bagong Silang Home Tech",
    views: 58,
    rewardPerView: 0.25,
    status: "active",
  },
];

const INITIAL_TXS: WalletTx[] = [
  {
    id: "TX-1",
    date: "Dec 17, 2026 • 09:15 AM",
    label: "Cash In — Maya / GCash QR",
    category: "cash_in",
    amount: 2000,
  },
  {
    id: "TX-2",
    date: "Dec 17, 2026 • 11:30 AM",
    label: "Ads on Reels Reward (50% Viewer Share)",
    category: "reward",
    amount: 0.25,
  },
];

const CATEGORIES = ["All", "Groceries", "Palengke", "Food", "Gadgets", "Essentials"];

const VEHICLE_OPTIONS: {
  id: VehicleType;
  label: string;
  seats: string;
  baseFare: number;
  perKm: number;
  icon: "mc" | "taxi" | "car" | "jeep";
  desc: string;
}[] = [
  {
    id: "mc",
    label: "MC Rider (Motorcycle)",
    seats: "1 Passenger (Solo)",
    baseFare: 55,
    perKm: 12,
    icon: "mc",
    desc: "Mabilis, iwas traffic",
  },
  {
    id: "taxi",
    label: "Taxi Driver",
    seats: "1–4 Passengers (Solo / Multiple)",
    baseFare: 85,
    perKm: 16,
    icon: "taxi",
    desc: "Komportable, metered style",
  },
  {
    id: "private_car",
    label: "Private Car Driver",
    seats: "1–6 Passengers (Solo / Multiple)",
    baseFare: 120,
    perKm: 20,
    icon: "car",
    desc: "Aircon, pampamilya",
  },
  {
    id: "jeep",
    label: "Rent to Jeep Driver",
    seats: "10–18 Passengers (Multiple / Outing)",
    baseFare: 1200,
    perKm: 35,
    icon: "jeep",
    desc: "Pang-barkada at outing",
  },
];

const php = (n: number) => `₱${n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export interface EbyaheFourColumnBoardProps {
  creditBalance?: number;
}

export const EbyaheFourColumnBoard: React.FC<EbyaheFourColumnBoardProps> = ({
  creditBalance = 5240,
}) => {
  const [activePage, setActivePage] = useState<PageTab>("market");

  // Persistent state
  const [products, setProducts] = useState<MarketProduct[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<SellerOrder[]>(INITIAL_ORDERS);
  const [reels, setReels] = useState<ReelAdItem[]>(INITIAL_REELS);
  const [walletBalance, setWalletBalance] = useState<number>(creditBalance);
  const [txs, setTxs] = useState<WalletTx[]>(INITIAL_TXS);

  useEffect(() => {
    try {
      const p = localStorage.getItem(STORAGE_KEYS.products);
      if (p) setProducts(JSON.parse(p));
      const o = localStorage.getItem(STORAGE_KEYS.orders);
      if (o) setOrders(JSON.parse(o));
      const r = localStorage.getItem(STORAGE_KEYS.reels);
      if (r) setReels(JSON.parse(r));
      const w = localStorage.getItem(STORAGE_KEYS.wallet);
      if (w) setWalletBalance(Number(w));
      const t = localStorage.getItem(STORAGE_KEYS.txs);
      if (t) setTxs(JSON.parse(t));
    } catch {
      // ignore storage read issues
    }
  }, []);

  const persistWallet = (nextBal: number, tx?: WalletTx) => {
    setWalletBalance(nextBal);
    localStorage.setItem(STORAGE_KEYS.wallet, String(nextBal));
    if (tx) {
      const nextTxs = [tx, ...txs];
      setTxs(nextTxs);
      localStorage.setItem(STORAGE_KEYS.txs, JSON.stringify(nextTxs));
    }
  };

  const persistProducts = (next: MarketProduct[]) => {
    setProducts(next);
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(next));
  };

  const persistOrders = (next: SellerOrder[]) => {
    setOrders(next);
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(next));
  };

  const persistReels = (next: ReelAdItem[]) => {
    setReels(next);
    localStorage.setItem(STORAGE_KEYS.reels, JSON.stringify(next));
  };

  // --- PAGE 1: MARKET PLACE / PASABAY / PAHATID ---
  const [marketMode, setMarketMode] = useState<MarketMode>("marketplace");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<MarketProduct | null>(null);
  const [deliverySpeed, setDeliverySpeed] = useState<DeliverySpeed>("super_fast");
  const [scheduledDate, setScheduledDate] = useState("2026-12-19T14:00");
  const [pasabayNote, setPasabayNote] = useState("");
  const [pahatidPickup, setPahatidPickup] = useState("Bagong Silang, Phase 9");
  const [pahatidDropoff, setPahatidDropoff] = useState("");
  const [pahatidItem, setPahatidItem] = useState("");
  const [pahatidWeightKg, setPahatidWeightKg] = useState(3);
  const [pahatidDistanceKm, setPahatidDistanceKm] = useState(4);
  const [marketMessage, setMarketMessage] = useState("");

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = selectedCategory === "All" || p.category === selectedCategory;
      const matchQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.sellerName.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, selectedCategory, searchTerm]);

  const estimateMarketDelivery = (p: MarketProduct) => {
    const base = p.bikeFriendly && p.distanceKm <= 3 ? 35 : 49;
    return base + Math.round(p.distanceKm * 8);
  };

  const handleOrderProduct = (p: MarketProduct) => {
    const fee = estimateMarketDelivery(p);
    const total = p.price + fee;
    const riderRec: SellerOrder["recommendedRider"] =
      p.bikeFriendly && p.distanceKm <= 3 ? "Bike / E-Bike" : p.price > 700 ? "Car / MPV" : "MC Rider";

    const newOrder: SellerOrder = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: "App Customer",
      itemTitle: p.title,
      qty: 1,
      totalPrice: total,
      orderType: deliverySpeed === "super_fast" ? "buy_now" : "pre_order",
      deliverySchedule:
        deliverySpeed === "super_fast"
          ? "Ngayon (SUPER FAST DELIVERY)"
          : `Scheduled: ${scheduledDate.replace("T", " ")}`,
      note:
        marketMode === "pasabay" && pasabayNote.trim()
          ? `PASABAY NOTE: ${pasabayNote.trim()}`
          : "Standard Market Order",
      status: "pending",
      recommendedRider: riderRec,
    };

    persistOrders([newOrder, ...orders]);
    setMarketMessage(
      `Booking naidagdag (${newOrder.id}) • Rider Recommendation: ${riderRec} • Est. Delivery Fee: ${php(fee)}`,
    );
    setSelectedProduct(null);
  };

  const pahatidFee = 45 + pahatidDistanceKm * 12 + (pahatidWeightKg > 5 ? (pahatidWeightKg - 5) * 10 : 0);
  const pahatidRiderRec =
    pahatidDistanceKm <= 3 && pahatidWeightKg <= 5
      ? "Bike / E-Bike Rider (Puwede!)"
      : pahatidWeightKg <= 20
        ? "MC Rider"
        : "Car / MPV / Jeep";

  // --- PAGE 2: HATIDMOKO (PASSENGER) ---
  const [vehicle, setVehicle] = useState<VehicleType>("mc");
  const [passengerCount, setPassengerCount] = useState(1);
  const [rideMode, setRideMode] = useState<"now" | "schedule">("now");
  const [rideScheduleTime, setRideScheduleTime] = useState("2026-12-20T07:00");
  const [pickup, setPickup] = useState("Bagong Silang, North Caloocan");
  const [dropoff, setDropoff] = useState("SM North EDSA, Quezon City");
  const [distanceKm, setDistanceKm] = useState(8);
  const [acceptedRide, setAcceptedRide] = useState<{
    bookingId: string;
    riderName: string;
    plate: string;
    vehicleLabel: string;
    eta: string;
    fare: number;
    status: string;
  } | null>(null);
  const [rideNotice, setRideNotice] = useState("");

  const activeVehicle = VEHICLE_OPTIONS.find((v) => v.id === vehicle)!;
  const estimatedRideFare = activeVehicle.baseFare + distanceKm * activeVehicle.perKm;

  const handleBookRide = () => {
    setAcceptedRide({
      bookingId: `HTD-${Math.floor(1000 + Math.random() * 9000)}`,
      riderName: vehicle === "jeep" ? "Kuya Ramon (Jeepney Operator)" : "Kuya Mark (Verified Rider)",
      plate: vehicle === "mc" ? "EBT-482" : vehicle === "jeep" ? "NJB-901" : "NEV-734",
      vehicleLabel: `${activeVehicle.label} • ${passengerCount} pax`,
      eta: rideMode === "now" ? "5 mins away" : `Scheduled: ${rideScheduleTime.replace("T", " ")}`,
      fare: estimatedRideFare,
      status: "Papunta na sa pickup location",
    });
    setRideNotice("");
  };

  const handleCancelRide = () => {
    if (!acceptedRide) return;
    const penalty = Number((acceptedRide.fare * 0.01).toFixed(2));
    persistWallet(Math.max(0, Number((walletBalance - penalty).toFixed(2))), {
      id: `TX-${Date.now()}`,
      date: new Date().toLocaleString(),
      label: `1% Cancellation Fee (${acceptedRide.bookingId} — Customer Rule)`,
      category: "penalty",
      amount: -penalty,
    });
    setRideNotice(
      `Na-cancel ang booking ${acceptedRide.bookingId}. Naibawas ang 1% cancellation deduction (${php(penalty)}) sa Pitaka Wallet.`,
    );
    setAcceptedRide(null);
  };

  // --- PAGE 3: SELLER SCREEN (3 COLUMNS) ---
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [draftPrice, setDraftPrice] = useState("");
  const [newReelTitle, setNewReelTitle] = useState("");
  const [sellerNotice, setSellerNotice] = useState("");

  const saveProductPrice = (id: string) => {
    const val = Number(draftPrice);
    if (!val || val <= 0) return;
    persistProducts(products.map((p) => (p.id === id ? { ...p, price: val } : p)));
    setEditingPriceId(null);
    setDraftPrice("");
    setSellerNotice("Na-update na ang presyo sa Market Place.");
  };

  const handleProofUpload = (
    orderId: string,
    field: "proofNoCover" | "proofWithCover" | "proofVideoName",
    file?: File,
  ) => {
    if (!file) return;
    if (field === "proofVideoName") {
      persistOrders(orders.map((o) => (o.id === orderId ? { ...o, proofVideoName: file.name } : o)));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        persistOrders(orders.map((o) => (o.id === orderId ? { ...o, [field]: reader.result } : o)));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmOrderForRider = (orderId: string) => {
    persistOrders(
      orders.map((o) => (o.id === orderId ? { ...o, status: "confirmed_for_rider" } : o)),
    );
    setSellerNotice(`Order ${orderId} confirmed! Ipinasa na ito bilang booking ng rider.`);
  };

  const handleSellerCancelOrder = (order: SellerOrder) => {
    const penalty = Number((order.totalPrice * 0.01).toFixed(2));
    persistOrders(orders.map((o) => (o.id === order.id ? { ...o, status: "cancelled" } : o)));
    persistWallet(Math.max(0, Number((walletBalance - penalty).toFixed(2))), {
      id: `TX-${Date.now()}`,
      date: new Date().toLocaleString(),
      label: `1% Seller Cancellation Fee (${order.id})`,
      category: "penalty",
      amount: -penalty,
    });
    setSellerNotice(
      `Order ${order.id} cancelled. Naibawas ang 1% seller cancellation deduction (${php(penalty)}).`,
    );
  };

  const handleAddReel = () => {
    if (!newReelTitle.trim()) return;
    const item: ReelAdItem = {
      id: `rl-${Date.now()}`,
      title: newReelTitle.trim(),
      sellerName: "My Verified Seller Store",
      views: 0,
      rewardPerView: 0.25,
      status: "active",
    };
    persistReels([item, ...reels]);
    setNewReelTitle("");
    setSellerNotice("Na-upload na ang bagong Ad/Reel! Kikita ang platform, customer, at rider kapag pinanood.");
  };

  const handleWatchReel = (reel: ReelAdItem) => {
    persistReels(reels.map((r) => (r.id === reel.id ? { ...r, views: r.views + 1 } : r)));
    persistWallet(Number((walletBalance + reel.rewardPerView).toFixed(2)), {
      id: `TX-${Date.now()}`,
      date: new Date().toLocaleString(),
      label: `Watch-to-Earn: ${reel.title}`,
      category: "reward",
      amount: reel.rewardPerView,
    });
  };

  // --- PAGE 4: WALLET SCREEN ---
  const [cashInAmount, setCashInAmount] = useState("500");

  const handleQuickWalletAction = (type: "cash_in" | "withdraw" | "transfer") => {
    const amt = Number(cashInAmount);
    if (!amt || amt <= 0) return;
    if (type === "cash_in") {
      persistWallet(Number((walletBalance + amt).toFixed(2)), {
        id: `TX-${Date.now()}`,
        date: new Date().toLocaleString(),
        label: "Cash In — Wallet Top-Up",
        category: "cash_in",
        amount: amt,
      });
    } else if (amt <= walletBalance) {
      persistWallet(Number((walletBalance - amt).toFixed(2)), {
        id: `TX-${Date.now()}`,
        date: new Date().toLocaleString(),
        label: type === "withdraw" ? "Withdraw to E-Wallet / Bank" : "Transfer to Partner / User",
        category: "transfer",
        amount: -amt,
      });
    }
  };

  return (
    <div className="space-y-4 text-white">
      {/* Top 4-Page Selector */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { id: "market" as PageTab, label: "1. Market & Pahatid", sub: "2 Columns", icon: ShoppingBag },
          { id: "hatidmoko" as PageTab, label: "2. HATIDMOKO", sub: "Passenger", icon: Navigation },
          { id: "seller" as PageTab, label: "3. Seller Screen", sub: "3 Columns", icon: Store },
          { id: "wallet" as PageTab, label: "4. Wallet Screen", sub: php(walletBalance), icon: Wallet },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activePage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActivePage(tab.id)}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition ${
                active
                  ? "border-[#D4AF37] bg-[#D4AF37] text-[#0B132B]"
                  : "border-[#D4AF37]/30 bg-[#131E3A] text-slate-200 hover:border-[#D4AF37]"
              }`}
            >
              <Icon size={18} className="shrink-0" />
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold">{tab.label}</p>
                <p className={`text-[10px] ${active ? "text-[#0B132B]/80" : "text-[#D4AF37]"}`}>
                  {tab.sub}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* =========================================================
          1ST PAGE / 2 COLUMNS: MARKET PLACE / PASABAY + PAHATID
         ========================================================= */}
      {activePage === "market" && (
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Column 1: Market Place / Pasabay (TikTok/Shopee style) */}
          <section className="rounded-2xl border border-[#D4AF37]/40 bg-[#131E3A] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setMarketMode("marketplace")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                    marketMode === "marketplace"
                      ? "bg-[#D4AF37] text-[#0B132B]"
                      : "border border-[#D4AF37]/30 bg-[#0B132B] text-slate-200"
                  }`}
                >
                  Market Place
                </button>
                <button
                  type="button"
                  onClick={() => setMarketMode("pasabay")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                    marketMode === "pasabay"
                      ? "bg-[#D4AF37] text-[#0B132B]"
                      : "border border-[#D4AF37]/30 bg-[#0B132B] text-slate-200"
                  }`}
                >
                  Pasabay
                </button>
              </div>
              <span className="text-[11px] font-semibold text-[#D4AF37]">
                All Riders Allowed (Bike / E-Bike / MC / Car)
              </span>
            </div>

            {marketMode === "pasabay" && (
              <div className="mb-3 rounded-xl border border-[#D4AF37]/30 bg-[#0B132B] p-2.5 text-xs">
                <p className="mb-1 font-bold text-[#D4AF37]">Pasabay Note (Pabili / Dagdag Order):</p>
                <input
                  type="text"
                  value={pasabayNote}
                  onChange={(e) => setPasabayNote(e.target.value)}
                  placeholder="Hal. Paki-isabay 1 pack yelo o tinapay..."
                  className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#131E3A] px-2.5 py-1.5 text-xs text-white"
                />
              </div>
            )}

            <div className="mb-2 flex items-center gap-2 rounded-lg border border-[#D4AF37]/30 bg-[#0B132B] px-2.5 py-1.5">
              <Search size={14} className="text-[#D4AF37]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Maghanap ng produkto o tindahan..."
                className="w-full bg-transparent text-xs text-white outline-none"
              />
            </div>

            <div className="mb-3 flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    selectedCategory === cat
                      ? "bg-[#D4AF37] text-[#0B132B]"
                      : "border border-[#D4AF37]/25 bg-[#0B132B] text-slate-300"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {marketMessage && (
              <div className="mb-3 rounded-lg border border-emerald-400/40 bg-emerald-950/40 p-2 text-xs text-emerald-200">
                {marketMessage}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              {filteredProducts.map((p) => (
                <article
                  key={p.id}
                  onClick={() => setSelectedProduct(p)}
                  className="cursor-pointer rounded-xl border border-[#D4AF37]/25 bg-[#0B132B] p-2.5 transition hover:border-[#D4AF37]"
                >
                  <div className="relative mb-2 flex h-24 items-center justify-center rounded-lg bg-[#131E3A] text-[#D4AF37]">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.title} className="size-full rounded-lg object-cover" />
                    ) : (
                      <ShoppingBag size={28} />
                    )}
                    <span className="absolute top-1.5 left-1.5 rounded bg-[#D4AF37] px-1.5 py-0.5 text-[9px] font-extrabold text-[#0B132B]">
                      {p.category}
                    </span>
                    <span className="absolute right-1.5 bottom-1.5 rounded bg-[#0B132B]/90 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-300">
                      {p.bikeFriendly && p.distanceKm <= 3 ? "Bike / E-Bike OK" : "MC / Car"}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs font-bold text-white">{p.title}</p>
                  <p className="text-[10px] text-slate-400">{p.sellerName}</p>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-sm font-extrabold text-[#D4AF37]">{php(p.price)}</span>
                    {p.comparePrice && p.comparePrice > p.price && (
                      <span className="text-[10px] text-slate-500 line-through">
                        {php(p.comparePrice)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[10px] text-slate-300">
                    I-click ang photo para sa description & delivery
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Column 2: Pahatid (Lalamove-style Padala) */}
          <section className="rounded-2xl border border-[#D4AF37]/40 bg-[#131E3A] p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold tracking-wider text-[#D4AF37] uppercase">
                  <Package size={12} /> Pahatid (Padala Mode)
                </span>
                <h2 className="text-base font-extrabold text-white">
                  Ipadala ang lahat kahit wala sa Market Place
                </h2>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-[#D4AF37]">Pickup Location</label>
                <input
                  type="text"
                  value={pahatidPickup}
                  onChange={(e) => setPahatidPickup(e.target.value)}
                  className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#0B132B] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#D4AF37]">Drop-off Location</label>
                <input
                  type="text"
                  placeholder="Ilagay ang exact address at landmark..."
                  value={pahatidDropoff}
                  onChange={(e) => setPahatidDropoff(e.target.value)}
                  className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#0B132B] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#D4AF37]">
                  Ano ang ipapadala?
                </label>
                <input
                  type="text"
                  placeholder="Hal. Dokumento, pagkain, kahon, o spare parts"
                  value={pahatidItem}
                  onChange={(e) => setPahatidItem(e.target.value)}
                  className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#0B132B] px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-slate-300">Timbang (kg)</label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={pahatidWeightKg}
                    onChange={(e) => setPahatidWeightKg(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#0B132B] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-slate-300">Layo / Distance (km)</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={pahatidDistanceKm}
                    onChange={(e) => setPahatidDistanceKm(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#0B132B] px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#D4AF37]/30 bg-[#0B132B] p-3">
                <p className="font-bold text-[#D4AF37]">Rider Recommendation & Fare</p>
                <p className="mt-1 text-slate-200">
                  Inirerekomenda: <strong className="text-emerald-300">{pahatidRiderRec}</strong>
                </p>
                <p className="mt-0.5 text-slate-400">
                  Puwede sa multiple booking ang rider; iba-iba ang presyo depende sa layo.
                </p>
                <p className="mt-2 text-lg font-extrabold text-[#D4AF37]">{php(pahatidFee)}</p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setMarketMessage(
                    `Pahatid booked! "${pahatidItem || "Padala"}" (${pahatidDistanceKm}km) • ${pahatidRiderRec} • ${php(pahatidFee)}`,
                  )
                }
                className="w-full rounded-xl bg-[#D4AF37] py-2.5 text-xs font-extrabold text-[#0B132B] hover:bg-[#e3c14d]"
              >
                TAP TO BOOK PAHATID ({php(pahatidFee)})
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Product Detail Modal (TikTok/Shopee click-photo view) */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#D4AF37]/50 bg-[#0B132B] p-4 text-white shadow-2xl">
            <div className="mb-3 flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold text-[#D4AF37] uppercase">
                  {selectedProduct.category} • {selectedProduct.distanceKm} km away
                </span>
                <h3 className="text-base font-extrabold">{selectedProduct.title}</h3>
                <p className="text-xs text-slate-400">{selectedProduct.sellerName}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="rounded-full p-1 text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mb-3 rounded-xl border border-[#D4AF37]/25 bg-[#131E3A] p-3 text-xs text-slate-200">
              {selectedProduct.description}
            </p>

            <div className="mb-3 space-y-2 text-xs">
              <p className="font-bold text-[#D4AF37]">Piliin ang Delivery Option:</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDeliverySpeed("super_fast")}
                  className={`rounded-lg border p-2 text-left font-bold ${
                    deliverySpeed === "super_fast"
                      ? "border-[#D4AF37] bg-[#D4AF37] text-[#0B132B]"
                      : "border-[#D4AF37]/30 bg-[#131E3A] text-slate-200"
                  }`}
                >
                  ⚡ SUPER FAST DELIVERY
                  <span className="block text-[10px] font-normal">On-time, malapit na rider</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliverySpeed("scheduled")}
                  className={`rounded-lg border p-2 text-left font-bold ${
                    deliverySpeed === "scheduled"
                      ? "border-[#D4AF37] bg-[#D4AF37] text-[#0B132B]"
                      : "border-[#D4AF37]/30 bg-[#131E3A] text-slate-200"
                  }`}
                >
                  📅 Schedule Delivery
                  <span className="block text-[10px] font-normal">Kung kailan matatanggap</span>
                </button>
              </div>
              {deliverySpeed === "scheduled" && (
                <input
                  type="datetime-local"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#131E3A] px-2.5 py-1.5 text-white"
                />
              )}
              <p className="text-[11px] text-emerald-300">
                Rider Recommendation:{" "}
                <strong>
                  {selectedProduct.bikeFriendly && selectedProduct.distanceKm <= 3
                    ? "Puwede sa Bike / E-Bike Rider (Malapit lang)"
                    : "MC Rider o Car / MPV"}
                </strong>
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleOrderProduct(selectedProduct)}
              className="w-full rounded-xl bg-[#D4AF37] py-2.5 text-xs font-extrabold text-[#0B132B]"
            >
              Order Now — {php(selectedProduct.price + estimateMarketDelivery(selectedProduct))}
            </button>
          </div>
        </div>
      )}

      {/* =========================================================
          2ND PAGE: HATIDMOKO (PASSENGER CUSTOMER SCREEN)
         ========================================================= */}
      {activePage === "hatidmoko" && (
        <section className="rounded-2xl border border-[#D4AF37]/40 bg-[#131E3A] p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/20 pb-3">
            <div>
              <span className="text-[10px] font-extrabold tracking-wider text-[#D4AF37] uppercase">
                HATIDMOKO • Passenger Booking
              </span>
              <h2 className="text-lg font-extrabold text-white">
                Papasundo na agad o Schedule for Outing
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-[#0B132B] px-3 py-1 text-[11px] text-amber-300">
              <AlertTriangle size={12} />
              Cancellation Fee: 1% (Customer & Seller rule)
            </span>
          </div>

          {rideNotice && (
            <div className="mb-3 rounded-xl border border-amber-400/40 bg-amber-950/30 p-3 text-xs text-amber-200">
              {rideNotice}
            </div>
          )}

          {acceptedRide ? (
            /* When accepted: only show rider info & live location */
            <div className="space-y-3 rounded-2xl border border-[#D4AF37]/50 bg-[#0B132B] p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                  <CheckCircle2 size={15} /> Booking Accepted ({acceptedRide.bookingId})
                </span>
                <span className="text-xs font-extrabold text-[#D4AF37]">{acceptedRide.eta}</span>
              </div>
              <div className="rounded-xl border border-[#D4AF37]/25 bg-[#131E3A] p-3 text-xs">
                <p className="text-sm font-extrabold text-white">{acceptedRide.riderName}</p>
                <p className="text-[#D4AF37]">
                  {acceptedRide.vehicleLabel} • Plate: {acceptedRide.plate}
                </p>
                <p className="mt-2 flex items-center gap-1.5 text-slate-300">
                  <MapPin size={14} className="text-emerald-400" />
                  Status: {acceptedRide.status}
                </p>
                <p className="mt-1 font-bold text-white">Fare: {php(acceptedRide.fare)}</p>
              </div>
              <button
                type="button"
                onClick={handleCancelRide}
                className="w-full rounded-xl border border-rose-400/50 bg-rose-950/40 py-2 text-xs font-bold text-rose-200 hover:bg-rose-900/50"
              >
                Cancel Booking (1% deduction: {php(acceptedRide.fare * 0.01)})
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRideMode("now")}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 font-bold ${
                      rideMode === "now"
                        ? "border-[#D4AF37] bg-[#D4AF37] text-[#0B132B]"
                        : "border-[#D4AF37]/30 bg-[#0B132B] text-slate-200"
                    }`}
                  >
                    <Clock size={14} /> Papasundo Agad
                  </button>
                  <button
                    type="button"
                    onClick={() => setRideMode("schedule")}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 font-bold ${
                      rideMode === "schedule"
                        ? "border-[#D4AF37] bg-[#D4AF37] text-[#0B132B]"
                        : "border-[#D4AF37]/30 bg-[#0B132B] text-slate-200"
                    }`}
                  >
                    <Calendar size={14} /> Schedule Outing
                  </button>
                </div>

                {rideMode === "schedule" && (
                  <input
                    type="datetime-local"
                    value={rideScheduleTime}
                    onChange={(e) => setRideScheduleTime(e.target.value)}
                    className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#0B132B] px-3 py-2 text-white"
                  />
                )}

                <input
                  type="text"
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                  placeholder="Mula (Pickup Location)"
                  className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#0B132B] px-3 py-2 text-white"
                />
                <input
                  type="text"
                  value={dropoff}
                  onChange={(e) => setDropoff(e.target.value)}
                  placeholder="Papunta (Drop-off Location)"
                  className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#0B132B] px-3 py-2 text-white"
                />

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-slate-300">
                      <Users size={12} /> Bilang ng Pasahero
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={18}
                      value={passengerCount}
                      onChange={(e) => setPassengerCount(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#0B132B] px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-slate-300">Layo (km)</label>
                    <input
                      type="number"
                      min={1}
                      max={150}
                      value={distanceKm}
                      onChange={(e) => setDistanceKm(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#0B132B] px-3 py-2 text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {VEHICLE_OPTIONS.map((v) => {
                  const active = vehicle === v.id;
                  const fare = v.baseFare + distanceKm * v.perKm;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVehicle(v.id)}
                      className={`flex w-full items-center justify-between rounded-xl border p-3 text-left text-xs transition ${
                        active
                          ? "border-[#D4AF37] bg-[#D4AF37] text-[#0B132B]"
                          : "border-[#D4AF37]/25 bg-[#0B132B] text-white hover:border-[#D4AF37]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {v.icon === "mc" && <Bike size={20} />}
                        {(v.icon === "taxi" || v.icon === "car") && <Car size={20} />}
                        {v.icon === "jeep" && <Bus size={20} />}
                        <div>
                          <p className="font-extrabold">{v.label}</p>
                          <p className={active ? "text-[#0B132B]/80" : "text-slate-400"}>
                            {v.seats} • {v.desc}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-extrabold">{php(fare)}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={handleBookRide}
                  className="mt-2 w-full rounded-xl bg-[#D4AF37] py-2.5 text-xs font-extrabold text-[#0B132B] hover:bg-[#e3c14d]"
                >
                  TAP TO BOOK HATIDMOKO ({php(estimatedRideFare)})
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* =========================================================
          3RD PAGE / 3 COLUMNS: SELLER SCREEN
         ========================================================= */}
      {activePage === "seller" && (
        <div className="space-y-3">
          {sellerNotice && (
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/40 p-2.5 text-xs text-emerald-200">
              {sellerNotice}
            </div>
          )}
          <div className="grid gap-4 lg:grid-cols-3">
            {/* Column 1: Minamarket & Editable Price */}
            <section className="rounded-2xl border border-[#D4AF37]/40 bg-[#131E3A] p-4">
              <h3 className="mb-1 text-sm font-extrabold text-[#D4AF37]">
                1. Mga Minamarket (Editable Price)
              </h3>
              <p className="mb-3 text-[11px] text-slate-300">
                Puwede mong baguhin ang presyo anumang oras at agad itong lalabas sa Market Place.
              </p>
              <div className="space-y-2.5">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-[#D4AF37]/25 bg-[#0B132B] p-2.5 text-xs"
                  >
                    <p className="font-bold text-white">{p.title}</p>
                    <p className="text-[10px] text-slate-400">
                      {p.category} • Stock: {p.stock}
                    </p>
                    {editingPriceId === p.id ? (
                      <div className="mt-2 flex gap-1.5">
                        <input
                          type="number"
                          value={draftPrice}
                          onChange={(e) => setDraftPrice(e.target.value)}
                          className="w-24 rounded border border-[#D4AF37] bg-[#131E3A] px-2 py-1 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() => saveProductPrice(p.id)}
                          className="rounded bg-[#D4AF37] px-2.5 py-1 text-[11px] font-bold text-[#0B132B]"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div className="mt-2 flex items-center justify-between">
                        <strong className="text-sm text-[#D4AF37]">{php(p.price)}</strong>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPriceId(p.id);
                            setDraftPrice(String(p.price));
                          }}
                          className="inline-flex items-center gap-1 rounded border border-[#D4AF37]/40 px-2 py-1 text-[10px] font-bold text-[#D4AF37]"
                        >
                          <Edit3 size={11} /> Edit Price
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Column 2: Pre-Orders & Photo/Video Proof */}
            <section className="rounded-2xl border border-[#D4AF37]/40 bg-[#131E3A] p-4">
              <h3 className="mb-1 text-sm font-extrabold text-[#D4AF37]">
                2. Pre-Orders & Order Proof
              </h3>
              <p className="mb-3 text-[11px] text-slate-300">
                I-confirm bago i-deliver kasama ang photo proof (walang cover & may cover) at
                optional video proof. Magiging booking ito ng rider.
              </p>
              <div className="space-y-3">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="space-y-2 rounded-xl border border-[#D4AF37]/25 bg-[#0B132B] p-3 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-[#D4AF37]">
                          {o.id} • {o.orderType === "pre_order" ? "PRE-ORDER" : "BUY NOW"}
                        </span>
                        <p className="font-bold text-white">
                          {o.itemTitle} (x{o.qty})
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {o.customerName} • {o.deliverySchedule}
                        </p>
                      </div>
                      <span className="rounded bg-[#131E3A] px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        {o.status === "confirmed_for_rider"
                          ? "Rider Booked"
                          : o.status === "cancelled"
                            ? "Cancelled"
                            : "Pending"}
                      </span>
                    </div>

                    {o.note && (
                      <p className="rounded bg-[#131E3A] p-2 text-[10px] text-slate-300">
                        Note: {o.note}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                      <label className="flex cursor-pointer items-center justify-center gap-1 rounded border border-dashed border-[#D4AF37]/50 bg-[#131E3A] p-1.5 text-[#D4AF37]">
                        <Camera size={12} />
                        {o.proofNoCover ? "✓ No Cover" : "Photo: Walang Cover"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleProofUpload(o.id, "proofNoCover", e.target.files?.[0])}
                        />
                      </label>
                      <label className="flex cursor-pointer items-center justify-center gap-1 rounded border border-dashed border-[#D4AF37]/50 bg-[#131E3A] p-1.5 text-[#D4AF37]">
                        <Camera size={12} />
                        {o.proofWithCover ? "✓ With Cover" : "Photo: May Cover"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleProofUpload(o.id, "proofWithCover", e.target.files?.[0])}
                        />
                      </label>
                    </div>

                    <label className="flex cursor-pointer items-center justify-center gap-1 rounded border border-white/15 bg-[#131E3A] p-1.5 text-[10px] text-slate-300">
                      <Video size={12} />
                      {o.proofVideoName ? `✓ Video: ${o.proofVideoName}` : "Add Video Proof (Optional)"}
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={(e) => handleProofUpload(o.id, "proofVideoName", e.target.files?.[0])}
                      />
                    </label>

                    {o.status === "pending" && (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleConfirmOrderForRider(o.id)}
                          className="flex-1 rounded-lg bg-[#D4AF37] py-1.5 text-[11px] font-extrabold text-[#0B132B]"
                        >
                          Confirm ({o.recommendedRider})
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSellerCancelOrder(o)}
                          className="rounded-lg border border-rose-400/40 px-2.5 py-1.5 text-[10px] font-bold text-rose-300"
                        >
                          Cancel (-1%)
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Column 3: Ads & Reels */}
            <section className="rounded-2xl border border-[#D4AF37]/40 bg-[#131E3A] p-4">
              <h3 className="mb-1 flex items-center gap-1.5 text-sm font-extrabold text-[#D4AF37]">
                <Sparkles size={15} /> 3. Ads & Reels
              </h3>
              <p className="mb-3 text-[11px] text-slate-300">
                Mag-upload ng Ads/Reels para kumita ang platform, customer, at rider sa bawat
                verified view.
              </p>

              <div className="mb-3 flex gap-1.5">
                <input
                  type="text"
                  value={newReelTitle}
                  onChange={(e) => setNewReelTitle(e.target.value)}
                  placeholder="Pamagat ng bagong Ad / Reel..."
                  className="flex-1 rounded-lg border border-[#D4AF37]/30 bg-[#0B132B] px-2.5 py-1.5 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={handleAddReel}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#D4AF37] px-3 py-1.5 text-xs font-extrabold text-[#0B132B]"
                >
                  <Plus size={14} /> Upload
                </button>
              </div>

              <div className="space-y-2.5">
                {reels.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-[#D4AF37]/25 bg-[#0B132B] p-3 text-xs"
                  >
                    <p className="font-bold text-white">{r.title}</p>
                    <p className="text-[10px] text-slate-400">
                      {r.sellerName} • {r.views} views • {php(r.rewardPerView)} / view
                    </p>
                    <button
                      type="button"
                      onClick={() => handleWatchReel(r)}
                      className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#D4AF37]/20 py-1.5 text-[11px] font-bold text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#0B132B]"
                    >
                      <Play size={12} /> Watch & Earn +{php(r.rewardPerView)}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* =========================================================
          4TH PAGE: WALLET SCREEN
         ========================================================= */}
      {activePage === "wallet" && (
        <section className="rounded-2xl border border-[#D4AF37]/40 bg-[#131E3A] p-4 sm:p-5">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Gold Wallet Card */}
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#D4AF37] bg-gradient-to-br from-[#D4AF37] via-[#e6c762] to-[#b38b22] p-5 text-[#0B132B] shadow-lg">
                <span className="text-[10px] font-extrabold tracking-widest uppercase opacity-80">
                  E-BYAHE TAP • POCKET WALLET
                </span>
                <p className="mt-2 text-3xl font-black">{php(walletBalance)}</p>
                <p className="mt-1 text-xs font-semibold opacity-80">
                  Available Balance • 1% cancellation rule applies to Customer & Seller
                </p>
              </div>

              <div className="space-y-2 rounded-xl border border-[#D4AF37]/25 bg-[#0B132B] p-3 text-xs">
                <label className="block font-bold text-[#D4AF37]">Amount (PHP)</label>
                <input
                  type="number"
                  value={cashInAmount}
                  onChange={(e) => setCashInAmount(e.target.value)}
                  className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#131E3A] px-3 py-2 text-white"
                />
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleQuickWalletAction("cash_in")}
                    className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#D4AF37] py-2 font-extrabold text-[#0B132B]"
                  >
                    <ArrowDownLeft size={14} /> Cash In
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickWalletAction("withdraw")}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-[#131E3A] py-2 font-bold text-[#D4AF37]"
                  >
                    <ArrowUpRight size={14} /> Withdraw
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickWalletAction("transfer")}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-[#131E3A] py-2 font-bold text-[#D4AF37]"
                  >
                    <Send size={14} /> Transfer
                  </button>
                </div>
              </div>
            </div>

            {/* Transaction Ledger */}
            <div className="rounded-xl border border-[#D4AF37]/25 bg-[#0B132B] p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#D4AF37]">Recent Transactions</h3>
                <ShieldCheck size={16} className="text-emerald-400" />
              </div>
              <div className="max-h-72 space-y-2 overflow-y-auto pr-1 text-xs">
                {txs.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#131E3A] p-2.5"
                  >
                    <div>
                      <p className="font-bold text-white">{tx.label}</p>
                      <p className="text-[10px] text-slate-400">{tx.date}</p>
                    </div>
                    <strong
                      className={`shrink-0 font-extrabold ${
                        tx.amount >= 0 ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {tx.amount >= 0 ? "+" : ""}
                      {php(tx.amount)}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
