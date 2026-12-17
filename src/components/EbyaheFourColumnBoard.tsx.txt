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
  Crown,
  Globe,
  Crosshair,
  Radio,
} from "lucide-react";
import { playAppSound } from "../lib/sound-manager";

/**
 * E-BYAHE TAP — 4-Page Core System (Exact Flow)
 * 1. Splash / Loading Screen on entry (Crown Golden Eagle + Globe, Navy #0B132B & Gold #D4AF37)
 * 2. Bottom 4-Tab Bar (always visible once loaded):
 *    - Market Place (Home Page): 2-Column layout (Market Place / Pasabay + Pahatid), Super Fast vs Scheduled Delivery, Bike/E-Bike recommendation, click photo = description
 *    - Passenger (HATIDMOKO): MC Rider, Taxi Driver, Private Car Driver, Rent to Jeep Driver; Solo & Multiple passenger; Now or Schedule outing; Rider info & live status when accepted; 1% cancellation deduction
 *    - Seller (3 Columns): (1) Minamarket & Editable Price, (2) Pre-Orders & Buy Orders with Note/Schedule + Photo Proof (no cover & with cover) + optional Video Proof + rider booking, (3) Ads & Reels for platform/customer/rider earnings
 *    - Wallet (Pitaka + Rider Booking Feed): Wallet balance, Cash In/Withdraw/Transfer, 1% cancellation ledger, and Rider Booking screen with one-tap E-TAP (Booking Ride / Booking Parcel o Pasabay)
 */

type PageTab = "market" | "passenger" | "seller" | "wallet";
type MarketMode = "marketplace" | "pasabay";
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
  category: "cash_in" | "order" | "reward" | "penalty" | "transfer" | "rider_job";
  amount: number;
}

export interface RiderBookingJob {
  id: string;
  jobKind: "Booking Ride" | "Booking Parcel o Pasabay";
  sourceLabel: string;
  pickup: string;
  dropoff: string;
  distanceKm: number;
  payout: number;
  riderRec: string;
  status: "available" | "claimed";
}

const STORAGE_KEYS = {
  products: "ebyahetap_4p_products_v2",
  orders: "ebyahetap_4p_orders_v2",
  reels: "ebyahetap_4p_reels_v2",
  wallet: "ebyahetap_4p_wallet_v2",
  txs: "ebyahetap_4p_txs_v2",
  jobs: "ebyahetap_4p_jobs_v2",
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
      "Bagong stock at sulit sa pang-araw-araw. Puwedeng SUPER FAST DELIVERY (on-time) o i-schedule kung kailan matatanggap.",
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
      "Malakas bumula at mabango. Malapit lang kaya puwede sa Bike / E-Bike rider o kahit anong rider.",
    distanceKm: 2.0,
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
    description:
      "Malinis na mantika para sa pang-araw-araw na luto. Puwedeng isabay sa Pasabay order.",
    distanceKm: 2.4,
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
      "Matibay na rice cooker na may steamer tray. Mas akma sa MC Rider o Car/MPV kapag malayuan.",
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
    deliverySchedule: "Ngayon (SUPER FAST DELIVERY)",
    note: "Pakisuyo ng dagdag na tape para safe sa biyahe.",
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
    deliverySchedule: "Dec 20, 2026 • 2:00 PM",
    note: "Pre-order para sa regalo, paki-check bago i-pack.",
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
    label: "Cash In — Pitaka Wallet",
    category: "cash_in",
    amount: 2000,
  },
  {
    id: "TX-2",
    date: "Dec 17, 2026 • 11:30 AM",
    label: "Ads & Reels Reward (+₱0.25)",
    category: "reward",
    amount: 0.25,
  },
];

const INITIAL_JOBS: RiderBookingJob[] = [
  {
    id: "JOB-501",
    jobKind: "Booking Parcel o Pasabay",
    sourceLabel: "Market Place • 3-in-1 Coffee Twin Pack",
    pickup: "Aling Nena's Store, Bagong Silang",
    dropoff: "Phase 9, North Caloocan",
    distanceKm: 1.4,
    payout: 45,
    riderRec: "Bike / E-Bike OK (All riders allowed)",
    status: "available",
  },
  {
    id: "JOB-502",
    jobKind: "Booking Ride",
    sourceLabel: "Passenger • HATIDMOKO (Solo MC)",
    pickup: "Bagong Silang, Caloocan",
    dropoff: "SM North EDSA, QC",
    distanceKm: 8.2,
    payout: 145,
    riderRec: "MC Rider",
    status: "available",
  },
  {
    id: "JOB-503",
    jobKind: "Booking Parcel o Pasabay",
    sourceLabel: "Pahatid Padala • Dokumento & Box",
    pickup: "Barangay 176, Caloocan",
    dropoff: "Trinoma, Quezon City",
    distanceKm: 7.5,
    payout: 130,
    riderRec: "MC Rider / Car",
    status: "available",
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
    label: "MC Rider",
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

const php = (n: number) =>
  `₱${n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export interface EbyaheFourColumnBoardProps {
  creditBalance?: number;
  skipSplash?: boolean;
}

export const EbyaheFourColumnBoard: React.FC<EbyaheFourColumnBoardProps> = ({
  creditBalance = 5240,
  skipSplash = false,
}) => {
  // Splash / Loading screen on app entry
  const [showSplash, setShowSplash] = useState(!skipSplash);
  const [splashProgress, setSplashProgress] = useState(18);

  // Market Place is the default Home Page (1st tab)
  const [activePage, setActivePage] = useState<PageTab>("market");

  // Persistent state
  const [products, setProducts] = useState<MarketProduct[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<SellerOrder[]>(INITIAL_ORDERS);
  const [reels, setReels] = useState<ReelAdItem[]>(INITIAL_REELS);
  const [walletBalance, setWalletBalance] = useState<number>(creditBalance);
  const [txs, setTxs] = useState<WalletTx[]>(INITIAL_TXS);
  const [riderJobs, setRiderJobs] = useState<RiderBookingJob[]>(INITIAL_JOBS);

  useEffect(() => {
    if (skipSplash) return;
    const t1 = window.setTimeout(() => setSplashProgress(55), 220);
    const t2 = window.setTimeout(() => setSplashProgress(88), 480);
    const t3 = window.setTimeout(() => {
      setSplashProgress(100);
      setShowSplash(false);
    }, 750);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [skipSplash]);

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
      const j = localStorage.getItem(STORAGE_KEYS.jobs);
      if (j) setRiderJobs(JSON.parse(j));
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

  const persistJobs = (next: RiderBookingJob[]) => {
    setRiderJobs(next);
    localStorage.setItem(STORAGE_KEYS.jobs, JSON.stringify(next));
  };

  // --- 1ST PAGE (HOME): MARKET PLACE / PASABAY + PAHATID ---
  const [marketMode, setMarketMode] = useState<MarketMode>("marketplace");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<MarketProduct | null>(null);
  const [deliverySpeed, setDeliverySpeed] = useState<DeliverySpeed>("super_fast");
  const [scheduledDate, setScheduledDate] = useState("2026-12-20T14:00");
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
    const riderRec: SellerOrder["recommendedRider"] =
      p.bikeFriendly && p.distanceKm <= 3 ? "Bike / E-Bike" : p.price > 700 ? "Car / MPV" : "MC Rider";

    const newOrder: SellerOrder = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: "App Customer",
      itemTitle: p.title,
      qty: 1,
      totalPrice: p.price + fee,
      orderType: deliverySpeed === "super_fast" ? "buy_now" : "pre_order",
      deliverySchedule:
        deliverySpeed === "super_fast"
          ? "Ngayon (SUPER FAST DELIVERY)"
          : `Scheduled: ${scheduledDate.replace("T", " ")}`,
      note:
        marketMode === "pasabay" && pasabayNote.trim()
          ? `PASABAY NOTE: ${pasabayNote.trim()}`
          : "Market Place Order",
      status: "pending",
      recommendedRider: riderRec,
    };

    const newJob: RiderBookingJob = {
      id: `JOB-${Math.floor(1000 + Math.random() * 9000)}`,
      jobKind: "Booking Parcel o Pasabay",
      sourceLabel: `${marketMode === "pasabay" ? "Pasabay" : "Market"} • ${p.title}`,
      pickup: p.sellerName,
      dropoff: "Customer Location",
      distanceKm: p.distanceKm,
      payout: fee,
      riderRec:
        p.bikeFriendly && p.distanceKm <= 3
          ? "Bike / E-Bike OK (All riders allowed)"
          : `${riderRec} (All riders allowed)`,
      status: "available",
    };

    persistOrders([newOrder, ...orders]);
    persistJobs([newJob, ...riderJobs]);
    playAppSound("market_order");
    setMarketMessage(
      `Order ${newOrder.id} naidagdag! Rider Rec: ${riderRec} • Delivery Fee: ${php(fee)}. Pumasok na rin sa Rider Booking screen.`,
    );
    setSelectedProduct(null);
  };

  const pahatidFee =
    45 + pahatidDistanceKm * 12 + (pahatidWeightKg > 5 ? (pahatidWeightKg - 5) * 10 : 0);
  const pahatidRiderRec =
    pahatidDistanceKm <= 3 && pahatidWeightKg <= 5
      ? "Bike / E-Bike Rider (Malapit & magaan)"
      : pahatidWeightKg <= 20
        ? "MC Rider"
        : "Car / MPV / Jeep";

  const handleBookPahatid = () => {
    const newJob: RiderBookingJob = {
      id: `JOB-${Math.floor(1000 + Math.random() * 9000)}`,
      jobKind: "Booking Parcel o Pasabay",
      sourceLabel: `Pahatid • ${pahatidItem || "Padala Item"} (${pahatidWeightKg}kg)`,
      pickup: pahatidPickup,
      dropoff: pahatidDropoff || "Drop-off Point",
      distanceKm: pahatidDistanceKm,
      payout: pahatidFee,
      riderRec: `${pahatidRiderRec} (All riders allowed)`,
      status: "available",
    };
    persistJobs([newJob, ...riderJobs]);
    playAppSound("market_order");
    setMarketMessage(
      `Pahatid booked! ${pahatidRiderRec} • ${php(pahatidFee)} • Naka-post na sa Rider Booking screen.`,
    );
  };

  // --- 2ND PAGE: PASSENGER SCREEN (HATIDMOKO) ---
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
    liveLocation: string;
  } | null>(null);
  const [rideNotice, setRideNotice] = useState("");

  const activeVehicle = VEHICLE_OPTIONS.find((v) => v.id === vehicle)!;
  const estimatedRideFare = activeVehicle.baseFare + distanceKm * activeVehicle.perKm;

  const handleBookPassenger = () => {
    const bookingId = `HTD-${Math.floor(1000 + Math.random() * 9000)}`;
    const newJob: RiderBookingJob = {
      id: bookingId,
      jobKind: "Booking Ride",
      sourceLabel: `HATIDMOKO (${activeVehicle.label} • ${passengerCount} pax)`,
      pickup,
      dropoff,
      distanceKm,
      payout: estimatedRideFare,
      riderRec: activeVehicle.label,
      status: "available",
    };
    persistJobs([newJob, ...riderJobs]);
    playAppSound("booking_accepted");
    setAcceptedRide({
      bookingId,
      riderName: vehicle === "jeep" ? "Kuya Ramon (Jeepney Driver)" : "Kuya Mark (Verified Driver)",
      plate: vehicle === "mc" ? "EBT-482" : vehicle === "jeep" ? "NJB-901" : "NEV-734",
      vehicleLabel: `${activeVehicle.label} • ${passengerCount} ${passengerCount > 1 ? "Passengers (Multiple)" : "Passenger (Solo)"}`,
      eta: rideMode === "now" ? "5 mins away" : `Scheduled Outing: ${rideScheduleTime.replace("T", " ")}`,
      fare: estimatedRideFare,
      liveLocation: `Papunta sa ${pickup} (Live GPS Tracking Active)`,
    });
    setRideNotice("");
  };

  const handleCancelPassengerRide = () => {
    if (!acceptedRide) return;
    const penalty = Number((acceptedRide.fare * 0.01).toFixed(2));
    persistWallet(Math.max(0, Number((walletBalance - penalty).toFixed(2))), {
      id: `TX-${Date.now()}`,
      date: new Date().toLocaleString(),
      label: `1% Cancellation Fee (${acceptedRide.bookingId} — Customer)`,
      category: "penalty",
      amount: -penalty,
    });
    playAppSound("notification");
    setRideNotice(
      `Na-cancel ang booking ${acceptedRide.bookingId}. Naibawas ang 1% cancellation deduction (${php(penalty)}) sa Pitaka Wallet.`,
    );
    setAcceptedRide(null);
  };

  // --- 3RD PAGE: SELLER SCREEN (3 COLUMNS) ---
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
    playAppSound("notification");
    setSellerNotice("Na-update na ang presyo ng produkto sa Market Place.");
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

  const handleConfirmOrderForRider = (order: SellerOrder) => {
    persistOrders(
      orders.map((o) => (o.id === order.id ? { ...o, status: "confirmed_for_rider" } : o)),
    );
    const job: RiderBookingJob = {
      id: `JOB-${Math.floor(1000 + Math.random() * 9000)}`,
      jobKind: "Booking Parcel o Pasabay",
      sourceLabel: `Confirmed Seller Order ${order.id} • ${order.itemTitle}`,
      pickup: "Seller Store",
      dropoff: `${order.customerName} (${order.deliverySchedule})`,
      distanceKm: 2.5,
      payout: 49,
      riderRec: `${order.recommendedRider} (All riders allowed)`,
      status: "available",
    };
    persistJobs([job, ...riderJobs]);
    playAppSound("market_order");
    setSellerNotice(`Order ${order.id} confirmed! Naging booking na ito ng rider.`);
  };

  const handleSellerCancelOrder = (order: SellerOrder) => {
    const penalty = Number((order.totalPrice * 0.01).toFixed(2));
    persistOrders(orders.map((o) => (o.id === order.id ? { ...o, status: "cancelled" } : o)));
    persistWallet(Math.max(0, Number((walletBalance - penalty).toFixed(2))), {
      id: `TX-${Date.now()}`,
      date: new Date().toLocaleString(),
      label: `1% Cancellation Fee (${order.id} — Seller)`,
      category: "penalty",
      amount: -penalty,
    });
    playAppSound("notification");
    setSellerNotice(
      `Order ${order.id} cancelled. Naibawas ang 1% seller cancellation deduction (${php(penalty)}).`,
    );
  };

  const handleAddReel = () => {
    if (!newReelTitle.trim()) return;
    const item: ReelAdItem = {
      id: `rl-${Date.now()}`,
      title: newReelTitle.trim(),
      sellerName: "My Store",
      views: 0,
      rewardPerView: 0.25,
      status: "active",
    };
    persistReels([item, ...reels]);
    setNewReelTitle("");
    playAppSound("notification");
    setSellerNotice(
      "Na-upload na ang Ad/Reel! Kikita ang platform, customer, at rider kapag pinanood.",
    );
  };

  const handleWatchReel = (reel: ReelAdItem) => {
    persistReels(reels.map((r) => (r.id === reel.id ? { ...r, views: r.views + 1 } : r)));
    persistWallet(Number((walletBalance + reel.rewardPerView).toFixed(2)), {
      id: `TX-${Date.now()}`,
      date: new Date().toLocaleString(),
      label: `Ads & Reels View Reward: ${reel.title}`,
      category: "reward",
      amount: reel.rewardPerView,
    });
    playAppSound("game_win");
  };

  // --- 4TH PAGE: WALLET SCREEN + RIDER BOOKING SCREEN (E-TAP) ---
  const [cashInAmount, setCashInAmount] = useState("500");
  const [walletBanner, setWalletBanner] = useState("");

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
      playAppSound("notification");
    } else if (amt <= walletBalance) {
      persistWallet(Number((walletBalance - amt).toFixed(2)), {
        id: `TX-${Date.now()}`,
        date: new Date().toLocaleString(),
        label: type === "withdraw" ? "Withdraw" : "Transfer",
        category: "transfer",
        amount: -amt,
      });
      playAppSound("notification");
    }
  };

  const handleRiderETap = (job: RiderBookingJob) => {
    if (job.status === "claimed") return;
    persistJobs(riderJobs.map((j) => (j.id === job.id ? { ...j, status: "claimed" } : j)));
    persistWallet(Number((walletBalance + job.payout).toFixed(2)), {
      id: `TX-${Date.now()}`,
      date: new Date().toLocaleString(),
      label: `Rider E-TAP (${job.jobKind}): ${job.id}`,
      category: "rider_job",
      amount: job.payout,
    });
    playAppSound("booking_accepted");
    setWalletBanner(
      `E-TAP SUCCESS! Nakuha mo na ang ${job.jobKind} (${job.id}) • +${php(job.payout)} payout.`,
    );
  };

  if (showSplash) {
    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center rounded-2xl border-2 border-[#D4AF37]/60 bg-[#0B132B] px-6 py-12 text-center text-white shadow-2xl">
        <div className="relative mb-4 flex size-24 items-center justify-center rounded-full border-2 border-[#D4AF37] bg-[#131E3A] text-[#D4AF37] shadow-[0_0_35px_rgba(212,175,55,0.45)]">
          <Crown size={20} className="absolute -top-3 text-[#D4AF37]" />
          <Globe size={42} className="text-[#D4AF37]" />
        </div>
        <h1 className="text-2xl font-black tracking-wider text-[#D4AF37]">E-BYAHE TAP</h1>
        <p className="mt-1 text-xs font-semibold text-slate-200">
          Your Everyday Biyahe Companion • 100% Filipino Owned
        </p>

        <div className="mt-6 h-3 w-full max-w-xs overflow-hidden rounded-full border border-[#D4AF37]/50 bg-[#131E3A]">
          <div
            className="h-full bg-gradient-to-r from-[#b38b22] via-[#D4AF37] to-[#fde68a] transition-all duration-300"
            style={{ width: `${splashProgress}%` }}
          />
        </div>
        <p className="mt-2 text-xs font-extrabold text-[#D4AF37]">{splashProgress}% Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] pb-20 text-white">
      {/* Main Content Area (Order: 1. Market Place Home, 2. Passenger, 3. Seller, 4. Wallet + Rider Booking) */}
      <div className="p-3 sm:p-5">
        {/* =========================================================
            1ST PAGE (HOME): MARKET PLACE / PASABAY + PAHATID (2 COLS)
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
                    className={`rounded-lg px-3 py-1.5 text-xs font-extrabold ${
                      marketMode === "marketplace"
                        ? "bg-[#D4AF37] text-[#0B132B]"
                        : "border border-[#D4AF37]/30 bg-[#0B132B] text-white"
                    }`}
                  >
                    Market Place
                  </button>
                  <button
                    type="button"
                    onClick={() => setMarketMode("pasabay")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-extrabold ${
                      marketMode === "pasabay"
                        ? "bg-[#D4AF37] text-[#0B132B]"
                        : "border border-[#D4AF37]/30 bg-[#0B132B] text-white"
                    }`}
                  >
                    Pasabay
                  </button>
                </div>
                <span className="text-[11px] font-bold text-[#D4AF37]">
                  All Riders Allowed (Bike / E-Bike / MC / Car)
                </span>
              </div>

              {marketMode === "pasabay" && (
                <div className="mb-3 rounded-xl border border-[#D4AF37]/30 bg-[#0B132B] p-2.5 text-xs">
                  <p className="mb-1 font-bold text-[#D4AF37]">Pasabay Note (Pabili / Dagdag):</p>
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
                        : "border border-[#D4AF37]/25 bg-[#0B132B] text-slate-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {marketMessage && (
                <div className="mb-3 rounded-lg border border-emerald-400/40 bg-emerald-950/50 p-2.5 text-xs text-emerald-200">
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
                        <img
                          src={p.imageUrl}
                          alt={p.title}
                          className="size-full rounded-lg object-cover"
                        />
                      ) : (
                        <ShoppingBag size={28} />
                      )}
                      <span className="absolute top-1.5 left-1.5 rounded bg-[#D4AF37] px-1.5 py-0.5 text-[9px] font-extrabold text-[#0B132B]">
                        {p.category}
                      </span>
                      <span className="absolute right-1.5 bottom-1.5 rounded bg-[#0B132B]/95 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                        {p.bikeFriendly && p.distanceKm <= 3 ? "Bike / E-Bike OK" : "All Riders"}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-xs font-bold text-white">{p.title}</p>
                    <p className="text-[10px] text-slate-300">{p.sellerName}</p>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="text-sm font-extrabold text-[#D4AF37]">{php(p.price)}</span>
                      {p.comparePrice && p.comparePrice > p.price && (
                        <span className="text-[10px] text-slate-400 line-through">
                          {php(p.comparePrice)}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[10px] text-[#D4AF37]">
                      I-click ang photo para sa description
                    </p>
                  </article>
                ))}
              </div>
            </section>

            {/* Column 2: Pahatid (Lalamove-style Padala) */}
            <section className="rounded-2xl border border-[#D4AF37]/40 bg-[#131E3A] p-4">
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold tracking-wider text-[#D4AF37] uppercase">
                <Package size={12} /> Pahatid (Lalamove-style Padala)
              </span>
              <h2 className="mt-0.5 text-base font-extrabold text-white">
                Ipadala ang lahat kahit wala sa Market Place
              </h2>

              <div className="mt-3 space-y-3 text-xs">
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
                    placeholder="Hal. Dokumento, pagkain, kahon, o gamit"
                    value={pahatidItem}
                    onChange={(e) => setPahatidItem(e.target.value)}
                    className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#0B132B] px-3 py-2 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-slate-200">Timbang (kg)</label>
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
                    <label className="mb-1 block text-slate-200">Layo / Distance (km)</label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={pahatidDistanceKm}
                      onChange={(e) =>
                        setPahatidDistanceKm(Math.max(1, Number(e.target.value) || 1))
                      }
                      className="w-full rounded-lg border border-[#D4AF37]/30 bg-[#0B132B] px-3 py-2 text-white"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[#D4AF37]/30 bg-[#0B132B] p-3">
                  <p className="font-bold text-[#D4AF37]">Rider Recommendation & Fare</p>
                  <p className="mt-1 text-white">
                    Inirerekomenda: <strong className="text-emerald-300">{pahatidRiderRec}</strong>
                  </p>
                  <p className="mt-0.5 text-slate-300">
                    Puwede sa multiple booking ang malapit na rider; iba-iba ang presyo depende sa
                    layo. Lahat ng riders allowed.
                  </p>
                  <p className="mt-2 text-lg font-extrabold text-[#D4AF37]">{php(pahatidFee)}</p>
                </div>

                <button
                  type="button"
                  onClick={handleBookPahatid}
                  className="w-full rounded-xl bg-[#D4AF37] py-2.5 text-xs font-extrabold text-[#0B132B] hover:bg-[#e3c14d]"
                >
                  TAP TO BOOK PAHATID ({php(pahatidFee)})
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Product Detail Modal (Click photo -> description + Super Fast vs Scheduled Delivery) */}
        {selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
            <div className="w-full max-w-md rounded-2xl border border-[#D4AF37]/60 bg-[#0B132B] p-4 text-white shadow-2xl">
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#D4AF37] uppercase">
                    {selectedProduct.category} • {selectedProduct.distanceKm} km away
                  </span>
                  <h3 className="text-base font-extrabold">{selectedProduct.title}</h3>
                  <p className="text-xs text-slate-300">{selectedProduct.sellerName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="rounded-full p-1 text-slate-300 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              <p className="mb-3 rounded-xl border border-[#D4AF37]/25 bg-[#131E3A] p-3 text-xs text-slate-100">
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
                        : "border-[#D4AF37]/30 bg-[#131E3A] text-white"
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
                        : "border-[#D4AF37]/30 bg-[#131E3A] text-white"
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
                      ? "Bike / E-Bike Rider (Malapit lang)"
                      : "MC Rider / Car (All riders allowed)"}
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
            2ND PAGE: PASSENGER SCREEN (HATIDMOKO)
           ========================================================= */}
        {activePage === "passenger" && (
          <section className="rounded-2xl border border-[#D4AF37]/40 bg-[#131E3A] p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/20 pb-3">
              <div>
                <span className="text-[10px] font-extrabold tracking-wider text-[#D4AF37] uppercase">
                  HATIDMOKO • Passenger Screen
                </span>
                <h2 className="text-lg font-extrabold text-white">
                  Papasundo na agad o Schedule for Outing
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-[#0B132B] px-3 py-1 text-[11px] text-amber-300">
                <AlertTriangle size={12} />
                1% Cancellation Deduction (Customer & Seller only)
              </span>
            </div>

            {rideNotice && (
              <div className="mb-3 rounded-xl border border-amber-400/40 bg-amber-950/40 p-3 text-xs text-amber-200">
                {rideNotice}
              </div>
            )}

            {acceptedRide ? (
              /* Once accepted: show ONLY rider info and live location/status */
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
                  <p className="mt-2 flex items-center gap-1.5 text-slate-200">
                    <MapPin size={14} className="text-emerald-400" />
                    {acceptedRide.liveLocation}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCancelPassengerRide}
                  className="w-full rounded-xl border border-rose-400/50 bg-rose-950/50 py-2 text-xs font-bold text-rose-200"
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
                          : "border-[#D4AF37]/30 bg-[#0B132B] text-white"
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
                          : "border-[#D4AF37]/30 bg-[#0B132B] text-white"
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
                      <label className="mb-1 flex items-center gap-1 text-slate-200">
                        <Users size={12} /> Passengers (Solo / Multiple)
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
                      <label className="mb-1 block text-slate-200">Layo (km)</label>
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
                            <p className={active ? "text-[#0B132B]/80" : "text-slate-300"}>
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
                    onClick={handleBookPassenger}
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
            3RD PAGE: SELLER SCREEN (3 COLUMNS)
           ========================================================= */}
        {activePage === "seller" && (
          <div className="space-y-3">
            {sellerNotice && (
              <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/50 p-2.5 text-xs text-emerald-200">
                {sellerNotice}
              </div>
            )}
            <div className="grid gap-4 lg:grid-cols-3">
              {/* Column 1: Minamarket & Editable Price */}
              <section className="rounded-2xl border border-[#D4AF37]/40 bg-[#131E3A] p-4">
                <h3 className="mb-1 text-sm font-extrabold text-[#D4AF37]">
                  1. Mga Minamarket (Editable Price)
                </h3>
                <p className="mb-3 text-[11px] text-slate-200">
                  Puwedeng baguhin ang presyo at agad itong nag-a-update sa Market Place.
                </p>
                <div className="space-y-2.5">
                  {products.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-[#D4AF37]/25 bg-[#0B132B] p-2.5 text-xs"
                    >
                      <p className="font-bold text-white">{p.title}</p>
                      <p className="text-[10px] text-slate-300">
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

              {/* Column 2: Pre-Orders & Buy Orders + Photo/Video Proof */}
              <section className="rounded-2xl border border-[#D4AF37]/40 bg-[#131E3A] p-4">
                <h3 className="mb-1 text-sm font-extrabold text-[#D4AF37]">
                  2. Pre-Orders & Buy Orders
                </h3>
                <p className="mb-3 text-[11px] text-slate-200">
                  May note, schedule, photo proof (walang cover at may cover), optional video proof,
                  at nagiging booking ng rider kapag na-confirm.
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
                            {o.id} • {o.orderType === "pre_order" ? "PRE-ORDER" : "BUY ITEM"}
                          </span>
                          <p className="font-bold text-white">
                            {o.itemTitle} (x{o.qty})
                          </p>
                          <p className="text-[10px] text-slate-300">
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
                        <p className="rounded bg-[#131E3A] p-2 text-[10px] text-slate-200">
                          Note: {o.note}
                        </p>
                      )}

                      <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                        <label className="flex cursor-pointer items-center justify-center gap-1 rounded border border-dashed border-[#D4AF37]/50 bg-[#131E3A] p-1.5 text-[#D4AF37]">
                          <Camera size={12} />
                          {o.proofNoCover ? "✓ Walang Cover" : "Photo: Walang Cover"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleProofUpload(o.id, "proofNoCover", e.target.files?.[0])
                            }
                          />
                        </label>
                        <label className="flex cursor-pointer items-center justify-center gap-1 rounded border border-dashed border-[#D4AF37]/50 bg-[#131E3A] p-1.5 text-[#D4AF37]">
                          <Camera size={12} />
                          {o.proofWithCover ? "✓ May Cover" : "Photo: May Cover"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleProofUpload(o.id, "proofWithCover", e.target.files?.[0])
                            }
                          />
                        </label>
                      </div>

                      <label className="flex cursor-pointer items-center justify-center gap-1 rounded border border-white/15 bg-[#131E3A] p-1.5 text-[10px] text-slate-200">
                        <Video size={12} />
                        {o.proofVideoName
                          ? `✓ Video: ${o.proofVideoName}`
                          : "Add Video Proof (Optional)"}
                        <input
                          type="file"
                          accept="video/*"
                          className="hidden"
                          onChange={(e) =>
                            handleProofUpload(o.id, "proofVideoName", e.target.files?.[0])
                          }
                        />
                      </label>

                      {o.status === "pending" && (
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleConfirmOrderForRider(o)}
                            className="flex-1 rounded-lg bg-[#D4AF37] py-1.5 text-[11px] font-extrabold text-[#0B132B]"
                          >
                            Confirm ({o.recommendedRider})
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSellerCancelOrder(o)}
                            className="rounded-lg border border-rose-400/40 px-2.5 py-1.5 text-[10px] font-bold text-rose-200"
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
                <p className="mb-3 text-[11px] text-slate-200">
                  Mag-upload ng Ads at Reels para maging income ng platform, customer, at rider
                  kapag pinanood.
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
                      <p className="text-[10px] text-slate-300">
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
            4TH PAGE: WALLET SCREEN + RIDER BOOKING SCREEN (E-TAP)
           ========================================================= */}
        {activePage === "wallet" && (
          <div className="space-y-4">
            {walletBanner && (
              <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/50 p-3 text-xs text-emerald-200">
                {walletBanner}
              </div>
            )}

            <section className="rounded-2xl border border-[#D4AF37]/40 bg-[#131E3A] p-4 sm:p-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#D4AF37] bg-gradient-to-br from-[#D4AF37] via-[#e6c762] to-[#b38b22] p-5 text-[#0B132B] shadow-lg">
                    <span className="text-[10px] font-extrabold tracking-widest uppercase opacity-80">
                      E-BYAHE TAP • POCKET WALLET
                    </span>
                    <p className="mt-2 text-3xl font-black">{php(walletBalance)}</p>
                    <p className="mt-1 text-xs font-semibold opacity-80">
                      Available Balance • 1% cancellation deduction applies to Customer & Seller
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

                <div className="rounded-xl border border-[#D4AF37]/25 bg-[#0B132B] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-[#D4AF37]">Recent Transactions</h3>
                    <ShieldCheck size={16} className="text-emerald-400" />
                  </div>
                  <div className="max-h-64 space-y-2 overflow-y-auto pr-1 text-xs">
                    {txs.map((tx) => (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#131E3A] p-2.5"
                      >
                        <div>
                          <p className="font-bold text-white">{tx.label}</p>
                          <p className="text-[10px] text-slate-300">{tx.date}</p>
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

            {/* Rider Booking Screen inside Wallet (One-tap E-TAP) */}
            <section className="rounded-2xl border border-[#D4AF37]/40 bg-[#131E3A] p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold tracking-wider text-[#D4AF37] uppercase">
                    <Radio size={12} /> Rider Booking Feed • Market & Passenger
                  </span>
                  <h3 className="text-base font-extrabold text-white">
                    E-TAP Lang: Booking Ride / Booking Parcel o Pasabay
                  </h3>
                </div>
                <span className="text-[11px] text-emerald-300">
                  All riders allowed • Multiple booking supported
                </span>
              </div>

              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {riderJobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex flex-col justify-between rounded-xl border border-[#D4AF37]/30 bg-[#0B132B] p-3.5 text-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded bg-[#D4AF37]/20 px-2 py-0.5 text-[10px] font-extrabold text-[#D4AF37]">
                          {job.jobKind}
                        </span>
                        <span className="text-sm font-black text-emerald-400">
                          {php(job.payout)}
                        </span>
                      </div>
                      <p className="mt-2 font-bold text-white">{job.sourceLabel}</p>
                      <p className="mt-1 text-[11px] text-slate-300">
                        <Crosshair size={11} className="mr-1 inline text-[#D4AF37]" />
                        Mula: {job.pickup}
                      </p>
                      <p className="text-[11px] text-slate-300">
                        <MapPin size={11} className="mr-1 inline text-emerald-400" />
                        Papunta: {job.dropoff} ({job.distanceKm} km)
                      </p>
                      <p className="mt-1 text-[10px] text-[#D4AF37]">{job.riderRec}</p>
                    </div>

                    <button
                      type="button"
                      disabled={job.status === "claimed"}
                      onClick={() => handleRiderETap(job)}
                      className={`mt-3 w-full rounded-xl py-2 text-xs font-black transition ${
                        job.status === "claimed"
                          ? "bg-emerald-900/50 text-emerald-200"
                          : "bg-[#D4AF37] text-[#0B132B] hover:bg-[#e3c14d]"
                      }`}
                    >
                      {job.status === "claimed" ? "NA-CLAIM NA (E-TAP)" : "E-TAP"}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Fixed Bottom 4-Page Navigation Bar (Exact Order requested) */}
      <nav
        aria-label="Primary 4-Page Navigation"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#D4AF37]/50 bg-[#0B132B]/95 px-2 py-1.5 backdrop-blur"
      >
        <div className="mx-auto grid max-w-4xl grid-cols-4 gap-1.5">
          {[
            { id: "market" as PageTab, label: "Market Place", icon: ShoppingBag },
            { id: "passenger" as PageTab, label: "Passenger", icon: Navigation },
            { id: "seller" as PageTab, label: "Seller", icon: Store },
            { id: "wallet" as PageTab, label: "Wallet", icon: Wallet },
          ].map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePage(item.id)}
                className={`flex flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-extrabold transition ${
                  active
                    ? "bg-[#D4AF37] text-[#0B132B] shadow-md"
                    : "text-slate-200 hover:bg-[#131E3A] hover:text-[#D4AF37]"
                }`}
              >
                <Icon size={17} />
                <span className="mt-0.5 truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
