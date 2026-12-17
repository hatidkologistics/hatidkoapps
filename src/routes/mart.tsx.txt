import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  Store,
  ShoppingBag,
  Play,
  ArrowRight,
  Bot,
  Sparkles,
  CheckCircle2,
  Truck,
  Copy,
  Check,
  ShieldCheck,
} from "lucide-react";
import { AppShell, PageHeading } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { pageMeta } from "@/lib/page-meta";
import { supabase } from "@/integrations/supabase/client";
import { bracketOf, martBrackets, money } from "@/lib/hatid-rules";
import {
  AGENT_CATALOG_STORAGE_KEY,
  AGENT_CAMPAIGN_STORAGE_KEY,
  type AgentCatalogProduct,
  type PublishedCampaign,
} from "@/components/AgentStudioPanel";

export const Route = createFileRoute("/mart")({
  head: () =>
    pageMeta(
      "E-byahe Mart — Shop & AI Assisted Delivery",
      "Discover food, groceries, gadgets and everyday essentials from verified KYC sellers and partner agent catalogs.",
    ),
  component: Mart,
});

interface MartDisplayItem {
  id: string;
  title: string;
  description: string;
  seller_name: string;
  category: string;
  price: number;
  compare_price?: number;
  has_image?: boolean;
  image_data_url?: string;
  source: "kyc_seller" | "sarimall_agent";
}

// Default starter items shown when Agent Studio catalog is still empty
const DEFAULT_PARTNER_ITEMS: MartDisplayItem[] = [
  {
    id: "sm-agent-001",
    title: "3-in-1 Coffee Twin Pack Bundle (10s)",
    description: "Everyday pantry essential · Verified agent stock with fast local dispatch.",
    seller_name: "E-byahe Official Partner Store",
    category: "Groceries",
    compare_price: 165,
    price: 142,
    source: "sarimall_agent",
  },
  {
    id: "sm-agent-002",
    title: "Premium Laundry Detergent Powder 1kg",
    description: "Household cleaning staple · Direct agent fulfillment & rider delivery.",
    seller_name: "E-byahe Official Partner Store",
    category: "Groceries",
    compare_price: 135,
    price: 115,
    source: "sarimall_agent",
  },
  {
    id: "sm-agent-003",
    title: "Family Cooking Oil Pouch 1L",
    description: "Kitchen daily essential · Assisted agent ordering and doorstep drop-off.",
    seller_name: "E-byahe Official Partner Store",
    category: "Groceries",
    compare_price: 120,
    price: 99,
    source: "sarimall_agent",
  },
  {
    id: "sm-agent-004",
    title: "Fast-Charging Braided USB-C Cable",
    description: "Durable everyday mobile accessory · Checked before rider dispatch.",
    seller_name: "E-byahe Official Partner Store",
    category: "Gadgets",
    compare_price: 199,
    price: 149,
    source: "sarimall_agent",
  },
];

function Mart() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [reward, setReward] = useState(false);

  // Saved items & campaigns from AgentStudioPanel
  const [studioCatalog, setStudioCatalog] = useState<AgentCatalogProduct[]>([]);
  const [studioCampaigns, setStudioCampaigns] = useState<PublishedCampaign[]>([]);

  // AI Buying & Delivery Assistant state
  const [selectedItem, setSelectedItem] = useState<MartDisplayItem | null>(null);
  const [qty, setQty] = useState(1);
  const [buyerName, setBuyerName] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"Pitaka Wallet" | "Maya / GCash QR" | "COD">(
    "Maya / GCash QR",
  );
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const savedCat = localStorage.getItem(AGENT_CATALOG_STORAGE_KEY);
      if (savedCat) {
        const parsed = JSON.parse(savedCat);
        if (Array.isArray(parsed)) setStudioCatalog(parsed);
      }
      const savedCamp = localStorage.getItem(AGENT_CAMPAIGN_STORAGE_KEY);
      if (savedCamp) {
        const parsed = JSON.parse(savedCamp);
        if (Array.isArray(parsed)) setStudioCampaigns(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const products = useQuery({
    queryKey: ["mart-products"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("list_mart_products");
      if (error) throw error;
      return data;
    },
  });

  const kycSellerItems: MartDisplayItem[] = (products.data ?? []).map((item) => ({
    id: String(item.id),
    title: item.title,
    description: item.description ?? "",
    seller_name: item.seller_name,
    category: item.category,
    price: Number(item.price),
    has_image: Boolean(item.has_image),
    source: "kyc_seller",
  }));

  const studioItems: MartDisplayItem[] = studioCatalog.map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description,
    seller_name: item.seller_name,
    category: item.category,
    price: Number(item.price),
    compare_price: Number(item.compare_price),
    image_data_url: item.image_data_url,
    source: "sarimall_agent",
  }));

  const partnerItems = studioItems.length > 0 ? studioItems : DEFAULT_PARTNER_ITEMS;
  const combinedCatalog: MartDisplayItem[] = [...partnerItems, ...kycSellerItems];

  const term = search.trim().toLowerCase();
  const matches = combinedCatalog.filter(
    (item) =>
      !term ||
      item.title.toLowerCase().includes(term) ||
      item.description.toLowerCase().includes(term) ||
      item.seller_name.toLowerCase().includes(term),
  );

  const brackets = martBrackets.filter((item) => category === "All" || category === item);

  const openAiAssistant = (item: MartDisplayItem) => {
    setSelectedItem(item);
    setQty(1);
    setOrderSubmitted(false);
    setCopied(false);
  };

  const deliveryFee = 45;
  const subtotal = selectedItem ? selectedItem.price * qty : 0;
  const grandTotal = subtotal + deliveryFee;

  const orderSummaryText = selectedItem
    ? [
        `E-BYAHE TAP MART ORDER TICKET`,
        `Item: ${selectedItem.title} (x${qty})`,
        `Unit Price: ${money(selectedItem.price)}`,
        `Subtotal: ${money(subtotal)} | Est. Delivery: ${money(deliveryFee)}`,
        `Total Payable: ${money(grandTotal)}`,
        `Fulfillment Track: ${
          selectedItem.source === "sarimall_agent"
            ? "Agent Portal Punch + E-byahe Tap Rider/Courier"
            : "KYC Verified Seller Pickup + E-byahe Tap Rider"
        }`,
        `Customer: ${buyerName.trim() || "Walk-in / App Buyer"}`,
        `Drop-off Address: ${deliveryAddress.trim() || "To be confirmed"}`,
        `Payment Mode: ${paymentMethod}`,
      ].join("\n")
    : "";

  const handleCopyTicket = async () => {
    if (!orderSummaryText) return;
    try {
      await navigator.clipboard.writeText(orderSummaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AppShell>
      <PageHeading
        title="E-byahe Mart"
        subtitle="KYC-verified local sellers & partner essentials. AI-assisted checkout."
      />

      <div className="mart-promo border border-[#D4AF37]/40 bg-[#131E3A] text-white">
        <div>
          <span className="eyebrow text-[#D4AF37]">
            <Store size={13} />
            SUPPORT LOCAL · KYC VERIFIED & PARTNER DEALS
          </span>
          <h2 className="text-white">Your neighborhood market, powered by AI checkout.</h2>
          <p className="text-slate-300">
            Buy from KYC-verified sellers (with Ads on Reels rewards) or order curated partner deals
            managed in your Agent Studio.
          </p>
        </div>
        <ShoppingBag size={45} className="shrink-0 text-[#D4AF37]" />
      </div>

      {/* Active Announcement / Campaign Banner from Agent Studio */}
      {studioCampaigns.length > 0 && (
        <div className="mb-4 rounded-xl border border-[#D4AF37]/40 bg-[#131E3A] p-3.5 text-white">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-extrabold tracking-wider text-[#D4AF37] uppercase">
                LIVE {studioCampaigns[0].type}
              </span>
              <p className="text-sm font-bold text-white">{studioCampaigns[0].title}</p>
              <p className="text-xs text-slate-300">{studioCampaigns[0].userActionRule}</p>
            </div>
            <Button
              size="sm"
              className="bg-[#D4AF37] font-bold text-[#0B132B] hover:bg-[#e3c14d]"
              onClick={() => setReward(true)}
            >
              {studioCampaigns[0].ctaLabel}
            </Button>
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <label className="route-field border border-[#D4AF37]/30 bg-[#131E3A] text-white">
          <Search size={18} className="text-[#D4AF37]" />
          <input
            aria-label="Search products"
            placeholder="Search food, groceries, gadgets, and partner deals"
            className="bg-transparent text-white placeholder:text-slate-400"
            value={search}
            maxLength={100}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <Button
          variant="outline"
          className="border-[#D4AF37]/60 bg-[#131E3A] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#0B132B]"
          asChild
        >
          <Link to="/seller">
            <Store /> <span className="hidden sm:inline">My store (KYC)</span>
          </Link>
        </Button>
      </div>

      <div className="category-bar">
        {["All", ...martBrackets].map((item) => (
          <Button
            key={item}
            variant={category === item ? "default" : "outline"}
            className={
              category === item
                ? "bg-[#D4AF37] font-bold text-[#0B132B] hover:bg-[#e3c14d]"
                : "border-[#D4AF37]/40 bg-[#131E3A] text-slate-200 hover:border-[#D4AF37] hover:text-[#D4AF37]"
            }
            onClick={() => setCategory(item)}
          >
            {item}
          </Button>
        ))}
      </div>

      {products.isError && (
        <p role="alert" className="notice border border-[#D4AF37]/40 bg-[#131E3A] text-amber-200">
          Live KYC seller products could not be loaded right now. Partner catalog items remain
          available below.
        </p>
      )}

      {brackets.map((bracket) => {
        const items = matches.filter((item) => bracketOf(item.category) === bracket);
        return (
          <section key={bracket} aria-label={bracket} className="mb-8">
            <h2 className="mb-3 text-base font-extrabold text-[#D4AF37]">
              [{bracket}]{" "}
              <span className="text-xs font-semibold text-slate-400">{items.length}</span>
            </h2>

            {items.length === 0 ? (
              <p className="text-xs text-slate-400">
                {products.isPending
                  ? "Loading products…"
                  : term
                    ? `No matches for “${search.trim()}” here.`
                    : "No products here yet."}
              </p>
            ) : (
              <div className="product-grid">
                {items.map((item) => {
                  const hasDiscount =
                    typeof item.compare_price === "number" && item.compare_price > item.price;
                  const discountPct = hasDiscount
                    ? Math.round(((item.compare_price! - item.price) / item.compare_price!) * 100)
                    : 0;

                  return (
                    <article
                      key={item.id}
                      className="product-card flex flex-col justify-between border border-[#D4AF37]/30 bg-[#131E3A] text-white shadow-md"
                    >
                      <div>
                        <div className="product-image relative overflow-hidden bg-[#0B132B]">
                          {item.image_data_url ? (
                            <img
                              src={item.image_data_url}
                              alt={item.title}
                              loading="lazy"
                              className="absolute inset-0 size-full object-cover"
                            />
                          ) : item.has_image ? (
                            <img
                              src={`/api/product-image/${item.id}`}
                              alt={item.title}
                              loading="lazy"
                              className="absolute inset-0 size-full object-cover"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center gap-1 text-[#D4AF37]/80">
                              <ShoppingBag size={38} />
                              <span className="text-[10px] font-bold tracking-wider uppercase">
                                E-BYAHE TAP
                              </span>
                            </div>
                          )}

                          {hasDiscount && (
                            <span className="absolute top-2 left-2 rounded-full bg-[#D4AF37] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0B132B]">
                              SAVE {discountPct}%
                            </span>
                          )}

                          <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/40 bg-[#0B132B]/90 px-2 py-0.5 text-[10px] font-semibold text-[#D4AF37]">
                            <ShieldCheck size={11} />
                            {item.source === "sarimall_agent" ? "Partner Deal" : "KYC Seller"}
                          </span>
                        </div>

                        <div className="product-body">
                          <h3 className="text-white">{item.title}</h3>
                          <p className="text-xs text-[#D4AF37]/90">{item.seller_name}</p>
                          {item.description && (
                            <p className="line-clamp-3 text-xs text-slate-300">{item.description}</p>
                          )}

                          <div className="mt-2 flex items-baseline gap-2">
                            <strong className="text-lg font-extrabold text-[#D4AF37]">
                              {money(item.price)}
                            </strong>
                            {hasDiscount && (
                              <span className="text-xs text-slate-400 line-through">
                                {money(item.compare_price!)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="px-4 pb-4">
                        <Button
                          className="w-full bg-[#D4AF37] font-bold text-[#0B132B] hover:bg-[#e3c14d]"
                          onClick={() => openAiAssistant(item)}
                        >
                          <Bot size={16} />
                          Order via AI Assistant
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}

      {combinedCatalog.length === 0 && (
        <div className="page-empty border border-[#D4AF37]/30 bg-[#131E3A] text-white">
          <ShoppingBag size={45} className="text-[#D4AF37]" />
          <h2>Fresh finds are on the way</h2>
          <p className="text-slate-300">
            Local sellers can pass KYC verification, list products, and submit Ads on Reels.
          </p>
          <Button asChild className="bg-[#D4AF37] font-bold text-[#0B132B]">
            <Link to="/recruitment">
              Become a KYC seller <ArrowRight />
            </Link>
          </Button>
        </div>
      )}

      {/* Preserved Ads on Reels / Watch-to-Earn Promo */}
      <div className="mart-promo border border-[#D4AF37]/40 bg-[#131E3A] text-white">
        <div>
          <span className="eyebrow text-[#D4AF37]">
            <Sparkles size={13} />
            ADS ON REELS · VIEWER & PLATFORM REWARD
          </span>
          <h2 className="text-white">Watch & earn ₱0.25</h2>
          <p className="text-slate-300">
            Sellers promote via Ads on Reels. Rewards are credited after a verified sponsored video.
          </p>
        </div>
        <Button
          className="bg-[#D4AF37] font-bold text-[#0B132B] hover:bg-[#e3c14d]"
          onClick={() => setReward(true)}
        >
          <Play />
          Watch
        </Button>
      </div>

      {/* Watch-to-Earn Dialog */}
      <Dialog open={reward} onOpenChange={setReward}>
        <DialogContent className="modal-content border border-[#D4AF37]/40 bg-[#0B132B] text-white">
          <DialogTitle className="text-[#D4AF37]">Watch-to-Earn (Ads on Reels)</DialogTitle>
          <DialogDescription className="text-slate-300">
            Earn ₱0.25 per verified sponsored seller video (50% Viewer / 50% Platform & Admin).
          </DialogDescription>
          <div className="notice border border-[#D4AF37]/30 bg-[#131E3A] text-slate-200">
            No sponsored videos are queued right now. Your Pitaka wallet will be credited after a
            completed, verified seller reel.
          </div>
          <Button asChild className="bg-[#D4AF37] font-bold text-[#0B132B] hover:bg-[#e3c14d]">
            <Link to="/auth">Sign in for reward updates</Link>
          </Button>
        </DialogContent>
      </Dialog>

      {/* AI Buying & Delivery Assistant Dialog */}
      <Dialog
        open={selectedItem !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedItem(null);
        }}
      >
        <DialogContent className="modal-content max-h-[90vh] overflow-y-auto border border-[#D4AF37]/50 bg-[#0B132B] text-white">
          <DialogTitle className="flex items-center gap-2 text-[#D4AF37]">
            <Bot size={20} />
            E-byahe Tap AI Buying Assistant
          </DialogTitle>
          <DialogDescription className="text-slate-300">
            Step-by-step guided checkout & fulfillment so your item arrives safely.
          </DialogDescription>

          {selectedItem && (
            <div className="space-y-4 text-sm">
              {/* Item & Price Summary */}
              <div className="rounded-xl border border-[#D4AF37]/30 bg-[#131E3A] p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-white">{selectedItem.title}</p>
                    <p className="text-xs text-[#D4AF37]">{selectedItem.seller_name}</p>
                  </div>
                  <span className="rounded-full border border-[#D4AF37]/40 bg-[#0B132B] px-2.5 py-0.5 text-[11px] font-semibold text-[#D4AF37]">
                    {selectedItem.source === "sarimall_agent"
                      ? "Agent Assisted"
                      : "KYC Seller Direct"}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-300">Qty:</span>
                    <button
                      type="button"
                      className="size-7 rounded border border-[#D4AF37]/40 bg-[#0B132B] font-bold text-[#D4AF37]"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-bold">{qty}</span>
                    <button
                      type="button"
                      className="size-7 rounded border border-[#D4AF37]/40 bg-[#0B132B] font-bold text-[#D4AF37]"
                      onClick={() => setQty((q) => q + 1)}
                    >
                      +
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">
                      Item: {money(subtotal)} + Delivery: {money(deliveryFee)}
                    </p>
                    <p className="text-base font-extrabold text-[#D4AF37]">
                      Total: {money(grandTotal)}
                    </p>
                  </div>
                </div>
              </div>

              {/* AI Guided Fulfillment Explanation */}
              <div className="rounded-xl border border-[#D4AF37]/25 bg-[#131E3A]/70 p-3 text-xs text-slate-200">
                <p className="mb-1.5 flex items-center gap-1.5 font-bold text-[#D4AF37]">
                  <Truck size={14} />
                  Paano ipoproseso at ipapadala ang order mo:
                </p>
                {selectedItem.source === "sarimall_agent" ? (
                  <ol className="list-decimal space-y-1 pl-4 text-slate-300">
                    <li>
                      I-confirm ang dami, pangalan, delivery address, at paraan ng bayad sa ibaba.
                    </li>
                    <li>
                      Papasok ang order ticket sa <strong>E-byahe Tap Partner Agent Queue</strong>{" "}
                      at ipapasok agad ng accredited agent sa partner supply portal.
                    </li>
                    <li>
                      Ide-deliver sa pinto mo via <strong>E-byahe Tap Rider</strong> o partner
                      courier na may live status updates.
                    </li>
                  </ol>
                ) : (
                  <ol className="list-decimal space-y-1 pl-4 text-slate-300">
                    <li>
                      I-confirm ang iyong order details at delivery address sa AI assistant.
                    </li>
                    <li>
                      Ihahanda ng <strong>KYC-Verified Local Seller</strong> ang iyong item.
                    </li>
                    <li>
                      Pi-pick up ng <strong>E-byahe Tap Rider</strong> at ihahatid direkta sa iyo.
                    </li>
                  </ol>
                )}
              </div>

              {/* Buyer Details Form */}
              <div className="space-y-2.5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#D4AF37]">
                    Pangalan ng Tatanggap
                  </label>
                  <input
                    type="text"
                    placeholder="Hal. Juan Dela Cruz"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full rounded-lg border border-[#D4AF37]/40 bg-[#131E3A] px-3 py-2 text-sm text-white placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#D4AF37]">
                    Kumpletong Delivery Address & Landmark
                  </label>
                  <input
                    type="text"
                    placeholder="House/Block/Lot, Barangay, City, Landmark"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full rounded-lg border border-[#D4AF37]/40 bg-[#131E3A] px-3 py-2 text-sm text-white placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#D4AF37]">
                    Paraan ng Pagbabayad
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["Maya / GCash QR", "Pitaka Wallet", "COD"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setPaymentMethod(mode)}
                        className={`rounded-lg border px-2 py-2 text-xs font-bold transition ${
                          paymentMethod === mode
                            ? "border-[#D4AF37] bg-[#D4AF37] text-[#0B132B]"
                            : "border-[#D4AF37]/30 bg-[#131E3A] text-slate-200"
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {!orderSubmitted ? (
                <Button
                  className="w-full bg-[#D4AF37] font-extrabold text-[#0B132B] hover:bg-[#e3c14d]"
                  onClick={() => setOrderSubmitted(true)}
                  disabled={!deliveryAddress.trim()}
                >
                  <CheckCircle2 size={16} />
                  Generate AI Order Ticket ({money(grandTotal)})
                </Button>
              ) : (
                <div className="space-y-3 rounded-xl border border-emerald-400/40 bg-emerald-950/40 p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                    <CheckCircle2 size={15} />
                    Handa na ang AI Order Ticket mo!
                  </p>
                  <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg bg-[#0B132B] p-2.5 text-[11px] text-slate-200">
                    {orderSummaryText}
                  </pre>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1 border-[#D4AF37] bg-[#131E3A] text-[#D4AF37]"
                      onClick={handleCopyTicket}
                    >
                      {copied ? <Check size={15} /> : <Copy size={15} />}
                      {copied ? "Copied Order Ticket!" : "Copy Order Ticket"}
                    </Button>
                    <Button
                      asChild
                      className="flex-1 bg-[#D4AF37] font-bold text-[#0B132B] hover:bg-[#e3c14d]"
                    >
                      <Link to="/">Book Rider / Send to Dispatch</Link>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
