import { useEffect, useRef, useState } from "react";
import {
  Bot,
  ImagePlus,
  Sparkles,
  Upload,
  Send,
  CheckCircle2,
  Trash2,
  Download,
  Megaphone,
  PackagePlus,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export interface AgentCatalogProduct {
  id: string;
  title: string;
  description: string;
  seller_name: string;
  category: string;
  compare_price: number;
  price: number;
  image_data_url?: string;
  source: "sarimall_agent";
}

export interface PublishedCampaign {
  id: string;
  type: "Reels" | "Ads" | "Announcement";
  title: string;
  userActionRule: string;
  ctaLabel: string;
  rewardSplit: string;
  publishedAt: string;
}

export const AGENT_CATALOG_STORAGE_KEY = "ebyahetap_agent_catalog_v1";
export const AGENT_CAMPAIGN_STORAGE_KEY = "ebyahetap_published_campaigns_v1";

interface ChatMsg {
  role: "ai" | "admin";
  text: string;
}

export function AgentStudioPanel() {
  const [activeTool, setActiveTool] = useState<"catalog" | "photo" | "campaign">("catalog");

  // 1. Bulk Catalog State
  const [catalog, setCatalog] = useState<AgentCatalogProduct[]>([]);
  const [bulkInput, setBulkInput] = useState(
    "3-in-1 Coffee Twin Pack (10s) | Groceries | 165 | 142\nPremium Detergent Powder 1kg | Groceries | 135 | 115\nFamily Cooking Oil 1L | Groceries | 120 | 99",
  );
  const [singleTitle, setSingleTitle] = useState("");
  const [singleCategory, setSingleCategory] = useState("Groceries");
  const [singleComparePrice, setSingleComparePrice] = useState("");
  const [singleRealPrice, setSingleRealPrice] = useState("");
  const [singleDesc, setSingleDesc] = useState("");
  const [attachedEditedPhoto, setAttachedEditedPhoto] = useState<string>("");

  // 2. AI Product Photo Studio State
  const [rawImageSrc, setRawImageSrc] = useState<string>("");
  const [photoPreset, setPhotoPreset] = useState<"navy_gold" | "clean_studio" | "promo_badge">(
    "navy_gold",
  );
  const [badgeText, setBadgeText] = useState("SULIT DEAL");
  const [priceLabel, setPriceLabel] = useState("₱142 ONLY");
  const [aiEnhanceNote, setAiEnhanceNote] = useState(
    "Handa na ang AI Studio: mag-upload ng raw product photo para awtomatikong linisin ang lighting, lagyan ng E-byahe Tap Navy & Gold border, at promo sticker.",
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // 3. Interactive AI Campaign / Reels / Announcement Strategist State
  const [campaignType, setCampaignType] = useState<"Reels" | "Ads" | "Announcement">("Reels");
  const [campaignTitle, setCampaignTitle] = useState("");
  const [campaignDraft, setCampaignDraft] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [chatLog, setChatLog] = useState<ChatMsg[]>([
    {
      role: "ai",
      text: "Kumusta Admin! Bago natin i-push ang Reels, Ads, o Announcement sa mga user, sabihin mo sa akin: (1) Ano ang ipo-promote mo, at (2) Ano ang gusto mong gawin ng user pagkakita nito (hal. manood nang 15s para sa ₱0.25 reward, mag-checkout sa Mart, o mag-claim ng voucher)?",
    },
  ]);
  const [proposedActionRule, setProposedActionRule] = useState(
    "Panoorin ang buong 15-segundong video → Automatic credit ng ₱0.25 sa Pitaka (50% Viewer / 50% Platform & Admin) → Lumabas ang 'Order Now sa E-byahe Mart' button.",
  );
  const [proposedCta, setProposedCta] = useState("Watch & Order Now");
  const [publishedCampaigns, setPublishedCampaigns] = useState<PublishedCampaign[]>([]);

  // Load saved catalog & campaigns
  useEffect(() => {
    try {
      const savedCat = localStorage.getItem(AGENT_CATALOG_STORAGE_KEY);
      if (savedCat) setCatalog(JSON.parse(savedCat));
      const savedCamp = localStorage.getItem(AGENT_CAMPAIGN_STORAGE_KEY);
      if (savedCamp) setPublishedCampaigns(JSON.parse(savedCamp));
    } catch {
      // ignore storage errors
    }
  }, []);

  const saveCatalog = (next: AgentCatalogProduct[]) => {
    setCatalog(next);
    try {
      localStorage.setItem(AGENT_CATALOG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota warning
    }
  };

  // Parse bulk lines: Name | Category | SRP | RealPrice
  const handleBulkImport = () => {
    const lines = bulkInput
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const parsed: AgentCatalogProduct[] = lines.map((line, idx) => {
      const parts = line.split("|").map((p) => p.trim());
      const title = parts[0] || `Partner Item #${idx + 1}`;
      const category = parts[1] || "Groceries";
      const realPrice = Number(parts[3] ?? parts[2] ?? 100) || 100;
      const comparePrice =
        Number(parts[2]) > realPrice ? Number(parts[2]) : Math.round(realPrice * 1.15);

      return {
        id: `sm-${Date.now()}-${idx}`,
        title,
        description: "Verified partner stock · AI-assisted order & fast E-byahe Tap delivery.",
        seller_name: "E-byahe Official Partner Store",
        category,
        compare_price: comparePrice,
        price: realPrice,
        source: "sarimall_agent",
      };
    });

    saveCatalog([...parsed, ...catalog]);
    setBulkInput("");
  };

  const handleAddSingleProduct = () => {
    const title = singleTitle.trim();
    const realPrice = Number(singleRealPrice);
    if (!title || !realPrice || realPrice <= 0) return;

    const srp = Number(singleComparePrice);
    const compare_price = srp > realPrice ? srp : Math.round(realPrice * 1.15);

    const newItem: AgentCatalogProduct = {
      id: `sm-${Date.now()}`,
      title,
      description:
        singleDesc.trim() ||
        "Verified partner essential · Assisted checkout & doorstep rider delivery.",
      seller_name: "E-byahe Official Partner Store",
      category: singleCategory,
      compare_price,
      price: realPrice,
      image_data_url: attachedEditedPhoto || undefined,
      source: "sarimall_agent",
    };

    saveCatalog([newItem, ...catalog]);
    setSingleTitle("");
    setSingleComparePrice("");
    setSingleRealPrice("");
    setSingleDesc("");
    setAttachedEditedPhoto("");
  };

  // Render AI Product Photo Canvas
  useEffect(() => {
    if (!rawImageSrc || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      const size = 640;
      canvas.width = size;
      canvas.height = size;

      // Background
      ctx.fillStyle = photoPreset === "clean_studio" ? "#F8FAFC" : "#0B132B";
      ctx.fillRect(0, 0, size, size);

      // AI Brightness & Contrast enhancement
      ctx.save();
      ctx.filter =
        photoPreset === "clean_studio"
          ? "contrast(1.08) brightness(1.06) saturate(1.1)"
          : "contrast(1.1) brightness(1.04) saturate(1.14)";

      const pad = 44;
      const box = size - pad * 2;
      const scale = Math.min(box / img.width, box / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const offsetX = (size - drawW) / 2;
      const offsetY = (size - drawH) / 2;

      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
      ctx.restore();

      // E-byahe Tap Metallic Gold Frame
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 10;
      ctx.strokeRect(14, 14, size - 28, size - 28);

      // Top Left Brand Pill
      ctx.fillStyle = "#0B132B";
      ctx.fillRect(28, 28, 195, 34);
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 28, 195, 34);
      ctx.fillStyle = "#D4AF37";
      ctx.font = "bold 15px sans-serif";
      ctx.fillText("E-BYAHE TAP MART", 40, 50);

      // Top Right Promo Badge
      if (badgeText.trim()) {
        ctx.fillStyle = "#D4AF37";
        ctx.fillRect(size - 210, 28, 182, 36);
        ctx.fillStyle = "#0B132B";
        ctx.font = "800 15px sans-serif";
        ctx.fillText(badgeText.trim().slice(0, 18).toUpperCase(), size - 196, 51);
      }

      // Bottom Price Banner
      if (priceLabel.trim()) {
        ctx.fillStyle = "rgba(11, 19, 43, 0.92)";
        ctx.fillRect(28, size - 82, size - 56, 54);
        ctx.strokeStyle = "#D4AF37";
        ctx.lineWidth = 2;
        ctx.strokeRect(28, size - 82, size - 56, 54);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "600 14px sans-serif";
        ctx.fillText("VERIFIED PARTNER DEAL", 44, size - 50);

        ctx.fillStyle = "#D4AF37";
        ctx.font = "800 22px sans-serif";
        ctx.fillText(priceLabel.trim().slice(0, 20), size - 220, size - 48);
      }
    };
    img.src = rawImageSrc;
  }, [rawImageSrc, photoPreset, badgeText, priceLabel]);

  const handlePhotoUpload = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setRawImageSrc(reader.result);
        setAiEnhanceNote(
          "AI Auto-Studio Applied: Na-enhance ang linaw ng produkto, tinanggal ang kalat sa gilid, at nilagyan ng E-byahe Tap Gold frame + price tag.",
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUseEditedPhotoInCatalog = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL("image/jpeg", 0.85);
    setAttachedEditedPhoto(dataUrl);
    setActiveTool("catalog");
  };

  const handleDownloadEditedPhoto = () => {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = `ebyahetap-product-${Date.now()}.jpg`;
    link.href = canvasRef.current.toDataURL("image/jpeg", 0.9);
    link.click();
  };

  // Interactive AI Campaign Strategist Reply
  const handleSendCampaignChat = () => {
    const msg = chatInput.trim();
    if (!msg) return;

    const lower = msg.toLowerCase();
    let newRule = proposedActionRule;
    let newCta = proposedCta;
    let aiReply = "";

    if (
      lower.includes("bili") ||
      lower.includes("order") ||
      lower.includes("mart") ||
      lower.includes("discount")
    ) {
      newRule =
        "1) Panoorin ng user ang Reels/Ad (15s) → 2) Makakakuha ng ₱0.25 Pitaka reward + Direct Product Card pop-up → 3) Isang tap sa 'Order via AI Assistant' sa E-byahe Mart.";
      newCta = "Watch & Buy Now";
      aiReply = `Nakuha ko! Para sa "${campaignTitle || campaignType}", ang gagawin ng mga user pagka-push natin ay: manonood sila nang 15 seconds para ma-credit ang ₱0.25 reward (50% Viewer / 50% Admin), tapos lalabas agad ang "${newCta}" button diretso sa AI checkout mo. Puwede mo nang i-approve o baguhin pa kung may dagdag kang instruction.`;
    } else if (
      lower.includes("rider") ||
      lower.includes("recruit") ||
      lower.includes("seller") ||
      lower.includes("kyc")
    ) {
      newRule =
        "1) Basahin/Panoorin ang Announcement → 2) I-tap ang 'Apply & Submit KYC' → 3) Diretso sa Verification Queue ng Super Admin.";
      newCta = "Apply & Verify KYC";
      aiReply = `Ayos! Gagamitin natin ito pang-recruit at onboarding. Pagka-push nito sa feed, makikita ng users ang "${newCta}" button diretso sa KYC registration form para dumaan muna sa approval mo bago makapag-tinda o makapag-biyahe.`;
    } else {
      newRule = `1) Ipakita ang ${campaignType} sa Top Feed ng lahat ng active users → 2) User Action: "${msg}" → 3) I-track ang clicks, views, at reward pool (50/50 split).`;
      newCta = campaignType === "Announcement" ? "Got It / Open App" : "Claim Reward & View";
      aiReply = `Malinaw ang instruction mo: "${msg}". Inayos ko na ang User Flow Rule at Call-to-Action button ("${newCta}") sa preview sa ibaba. Tingnan mo kung tama na ang gagawin ng users bago natin pindutin ang Push button.`;
    }

    setProposedActionRule(newRule);
    setProposedCta(newCta);
    setChatLog((prev) => [...prev, { role: "admin", text: msg }, { role: "ai", text: aiReply }]);
    setChatInput("");
  };

  const handlePublishCampaign = () => {
    const title = campaignTitle.trim() || `${campaignType} Promo — ${new Date().toLocaleDateString()}`;
    const item: PublishedCampaign = {
      id: `camp-${Date.now()}`,
      type: campaignType,
      title,
      userActionRule: proposedActionRule,
      ctaLabel: proposedCta,
      rewardSplit: "50% Viewer / 50% Platform & Admin",
      publishedAt: new Date().toLocaleString(),
    };

    const next = [item, ...publishedCampaigns];
    setPublishedCampaigns(next);
    try {
      localStorage.setItem(AGENT_CAMPAIGN_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setCampaignTitle("");
    setCampaignDraft("");
    setChatLog((prev) => [
      ...prev,
      {
        role: "ai",
        text: `Na-push na ang "${item.title}"! Aktibo na ang user flow rule: ${item.userActionRule}`,
      },
    ]);
  };

  return (
    <section className="mt-6 rounded-2xl border border-[#D4AF37]/40 bg-[#131E3A] p-4 text-white shadow-xl sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF37]/25 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#D4AF37] uppercase">
            <Sparkles size={14} />
            E-byahe Tap Super Admin & Partner Studio
          </span>
          <h2 className="text-lg font-extrabold text-white">
            Catalog Manager, AI Photo Editor & AI Reels/Ads Strategist
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={activeTool === "catalog" ? "default" : "outline"}
            className={
              activeTool === "catalog"
                ? "bg-[#D4AF37] font-bold text-[#0B132B]"
                : "border-[#D4AF37]/40 bg-[#0B132B] text-slate-200"
            }
            onClick={() => setActiveTool("catalog")}
          >
            <PackagePlus size={16} />
            Bulk Catalog ({catalog.length})
          </Button>
          <Button
            type="button"
            variant={activeTool === "photo" ? "default" : "outline"}
            className={
              activeTool === "photo"
                ? "bg-[#D4AF37] font-bold text-[#0B132B]"
                : "border-[#D4AF37]/40 bg-[#0B132B] text-slate-200"
            }
            onClick={() => setActiveTool("photo")}
          >
            <Wand2 size={16} />
            AI Photo Studio
          </Button>
          <Button
            type="button"
            variant={activeTool === "campaign" ? "default" : "outline"}
            className={
              activeTool === "campaign"
                ? "bg-[#D4AF37] font-bold text-[#0B132B]"
                : "border-[#D4AF37]/40 bg-[#0B132B] text-slate-200"
            }
            onClick={() => setActiveTool("campaign")}
          >
            <Megaphone size={16} />
            AI Reels / Ads Strategist
          </Button>
        </div>
      </div>

      {/* TOOL 1: BULK CATALOG IMPORTER & PRODUCT ADDER */}
      {activeTool === "catalog" && (
        <div className="space-y-5">
          <div className="rounded-xl border border-[#D4AF37]/30 bg-[#0B132B] p-4">
            <h3 className="mb-1 text-sm font-bold text-[#D4AF37]">
              1. Bulk Import ng Partner / SariMall Offers (Isang Bagsakan)
            </h3>
            <p className="mb-3 text-xs text-slate-300">
              I-paste ang listahan ng mga paninda (isang produkto bawat linya) gamit ang format:{" "}
              <code className="text-[#D4AF37]">Product Name | Category | SRP | Totoong Price</code>.
              Ang lalabas sa customer ay ang <strong>Totoong Price</strong> (at SRP comparison),
              naka-pure E-byahe Tap design.
            </p>
            <textarea
              rows={4}
              value={bulkInput}
              onChange={(e) => setBulkInput(e.target.value)}
              placeholder="Pangalan ng Produkto | Groceries | 150 | 129"
              className="w-full rounded-lg border border-[#D4AF37]/40 bg-[#131E3A] p-3 text-xs text-white placeholder:text-slate-400"
            />
            <div className="mt-2.5 flex justify-end">
              <Button
                type="button"
                className="bg-[#D4AF37] font-bold text-[#0B132B] hover:bg-[#e3c14d]"
                onClick={handleBulkImport}
              >
                <Upload size={15} />
                Import All to E-byahe Mart
              </Button>
            </div>
          </div>

          {/* Single Product with AI-Edited Photo */}
          <div className="rounded-xl border border-[#D4AF37]/30 bg-[#0B132B] p-4">
            <h3 className="mb-2 text-sm font-bold text-[#D4AF37]">
              2. Magdagdag ng Produkto (May AI-Edited Picture)
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Pangalan ng Produkto"
                value={singleTitle}
                onChange={(e) => setSingleTitle(e.target.value)}
                className="rounded-lg border border-[#D4AF37]/40 bg-[#131E3A] px-3 py-2 text-xs text-white"
              />
              <select
                value={singleCategory}
                onChange={(e) => setSingleCategory(e.target.value)}
                className="rounded-lg border border-[#D4AF37]/40 bg-[#131E3A] px-3 py-2 text-xs text-white"
              >
                <option value="Groceries">Groceries</option>
                <option value="Food">Food</option>
                <option value="Gadgets">Gadgets</option>
                <option value="Essentials">Essentials</option>
              </select>
              <input
                type="number"
                placeholder="Compare SRP (hal. 165)"
                value={singleComparePrice}
                onChange={(e) => setSingleComparePrice(e.target.value)}
                className="rounded-lg border border-[#D4AF37]/40 bg-[#131E3A] px-3 py-2 text-xs text-white"
              />
              <input
                type="number"
                placeholder="Totoong Presyo sa Customer (hal. 142)"
                value={singleRealPrice}
                onChange={(e) => setSingleRealPrice(e.target.value)}
                className="rounded-lg border border-[#D4AF37]/40 bg-[#131E3A] px-3 py-2 text-xs text-white"
              />
            </div>
            <input
              type="text"
              placeholder="Maikling description ng item"
              value={singleDesc}
              onChange={(e) => setSingleDesc(e.target.value)}
              className="mt-3 w-full rounded-lg border border-[#D4AF37]/40 bg-[#131E3A] px-3 py-2 text-xs text-white"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="border-[#D4AF37]/50 bg-[#131E3A] text-xs text-[#D4AF37]"
                  onClick={() => setActiveTool("photo")}
                >
                  <ImagePlus size={14} />
                  {attachedEditedPhoto ? "Palitan ang AI Picture" : "Gumawa ng Picture sa AI Studio"}
                </Button>
                {attachedEditedPhoto && (
                  <span className="text-xs font-semibold text-emerald-300">
                    ✓ Naka-attach na ang AI photo
                  </span>
                )}
              </div>
              <Button
                type="button"
                className="bg-[#D4AF37] font-bold text-[#0B132B] hover:bg-[#e3c14d]"
                onClick={handleAddSingleProduct}
              >
                <CheckCircle2 size={15} />
                Save Product to Mart
              </Button>
            </div>
          </div>

          {/* Saved Catalog Preview */}
          {catalog.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#D4AF37]">
                Naka-publish na Partner Items sa E-byahe Mart ({catalog.length}):
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {catalog.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#D4AF37]/25 bg-[#0B132B] p-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      {item.image_data_url && (
                        <img
                          src={item.image_data_url}
                          alt={item.title}
                          className="size-10 shrink-0 rounded object-cover"
                        />
                      )}
                      <div className="truncate">
                        <p className="truncate font-bold text-white">{item.title}</p>
                        <p className="text-slate-400">
                          {item.category} ·{" "}
                          <span className="line-through">₱{item.compare_price}</span>{" "}
                          <strong className="text-[#D4AF37]">₱{item.price}</strong>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Remove item"
                      onClick={() => saveCatalog(catalog.filter((c) => c.id !== item.id))}
                      className="text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TOOL 2: AI PRODUCT PHOTO STUDIO */}
      {activeTool === "photo" && (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-[#D4AF37]/30 bg-[#0B132B] p-4">
            <h3 className="text-sm font-bold text-[#D4AF37]">
              AI Product Photo Enhancer & Branding Studio
            </h3>
            <p className="text-xs text-slate-300">{aiEnhanceNote}</p>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#D4AF37]/60 bg-[#131E3A] p-4 text-center hover:border-[#D4AF37]">
              <ImagePlus size={26} className="mb-1 text-[#D4AF37]" />
              <span className="text-xs font-bold text-white">
                Pumili ng Product Photo mula sa Gallery
              </span>
              <span className="text-[11px] text-slate-400">JPG, PNG, o WEBP</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
              />
            </label>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#D4AF37]">
                AI Studio Style
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "navy_gold", label: "Navy & Gold" },
                  { id: "clean_studio", label: "Bright Studio" },
                  { id: "promo_badge", label: "Promo Focus" },
                ].map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setPhotoPreset(preset.id as typeof photoPreset)}
                    className={`rounded-lg border px-2 py-2 text-xs font-bold ${
                      photoPreset === preset.id
                        ? "border-[#D4AF37] bg-[#D4AF37] text-[#0B132B]"
                        : "border-[#D4AF37]/30 bg-[#131E3A] text-slate-200"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs text-slate-300">Top Sticker</label>
                <input
                  type="text"
                  value={badgeText}
                  onChange={(e) => setBadgeText(e.target.value)}
                  className="w-full rounded-lg border border-[#D4AF37]/40 bg-[#131E3A] px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">Price Tag Overlay</label>
                <input
                  type="text"
                  value={priceLabel}
                  onChange={(e) => setPriceLabel(e.target.value)}
                  className="w-full rounded-lg border border-[#D4AF37]/40 bg-[#131E3A] px-2.5 py-1.5 text-xs text-white"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#0B132B] p-4">
            {rawImageSrc ? (
              <>
                <canvas
                  ref={canvasRef}
                  className="max-h-72 w-auto rounded-xl border border-[#D4AF37]/50 shadow-lg"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    className="bg-[#D4AF37] text-xs font-bold text-[#0B132B]"
                    onClick={handleUseEditedPhotoInCatalog}
                  >
                    <CheckCircle2 size={14} />
                    Ilagay sa Product Form
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="border-[#D4AF37]/50 bg-[#131E3A] text-xs text-[#D4AF37]"
                    onClick={handleDownloadEditedPhoto}
                  >
                    <Download size={14} />
                    Download Photo
                  </Button>
                </div>
              </>
            ) : (
              <p className="text-center text-xs text-slate-400">
                Mag-upload ng larawan sa kaliwa para makita rito ang AI-edited E-byahe Tap product
                card preview.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TOOL 3: INTERACTIVE AI REELS / ADS / ANNOUNCEMENT STRATEGIST */}
      {activeTool === "campaign" && (
        <div className="grid gap-5 md:grid-cols-2">
          {/* Chat with AI before pushing */}
          <div className="flex flex-col justify-between rounded-xl border border-[#D4AF37]/30 bg-[#0B132B] p-4">
            <div>
              <h3 className="mb-1 flex items-center gap-1.5 text-sm font-bold text-[#D4AF37]">
                <Bot size={16} />
                Kausapin ang AI Bago I-push sa mga User
              </h3>
              <p className="mb-3 text-xs text-slate-300">
                Itakda kung anong gagawin ng viewers/users kapag lumabas ang Reels, Ads, o
                Announcement mo.
              </p>

              <div className="mb-3 max-h-56 space-y-2 overflow-y-auto rounded-lg border border-white/10 bg-[#131E3A] p-3 text-xs">
                {chatLog.map((m, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg p-2.5 ${
                      m.role === "ai"
                        ? "border border-[#D4AF37]/30 bg-[#0B132B] text-slate-200"
                        : "ml-6 bg-[#D4AF37] font-semibold text-[#0B132B]"
                    }`}
                  >
                    <span className="mb-0.5 block text-[10px] font-extrabold uppercase opacity-75">
                      {m.role === "ai" ? "E-byahe AI Strategist" : "Ikaw (Admin)"}
                    </span>
                    {m.text}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSendCampaignChat();
                }}
                placeholder="Sabihin sa AI kung anong gagawin ng users..."
                className="flex-1 rounded-lg border border-[#D4AF37]/40 bg-[#131E3A] px-3 py-2 text-xs text-white"
              />
              <Button
                type="button"
                className="bg-[#D4AF37] font-bold text-[#0B132B]"
                onClick={handleSendCampaignChat}
              >
                <Send size={14} />
              </Button>
            </div>
          </div>

          {/* Campaign Setup & Pre-Push Verification */}
          <div className="space-y-3 rounded-xl border border-[#D4AF37]/30 bg-[#0B132B] p-4 text-xs">
            <h3 className="text-sm font-bold text-[#D4AF37]">
              Pre-Push Action Blueprint (User Behavior & Rewards)
            </h3>

            <div className="flex gap-2">
              {(["Reels", "Ads", "Announcement"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setCampaignType(t)}
                  className={`flex-1 rounded-lg border py-1.5 font-bold ${
                    campaignType === t
                      ? "border-[#D4AF37] bg-[#D4AF37] text-[#0B132B]"
                      : "border-[#D4AF37]/30 bg-[#131E3A] text-slate-200"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder={`Pamagat ng ${campaignType} (hal. Weekend Grocery Flash Deal)`}
              value={campaignTitle}
              onChange={(e) => setCampaignTitle(e.target.value)}
              className="w-full rounded-lg border border-[#D4AF37]/40 bg-[#131E3A] px-3 py-2 text-white"
            />

            <textarea
              rows={2}
              placeholder="Link o caption ng video / announcement..."
              value={campaignDraft}
              onChange={(e) => setCampaignDraft(e.target.value)}
              className="w-full rounded-lg border border-[#D4AF37]/40 bg-[#131E3A] p-2.5 text-white"
            />

            <div className="rounded-lg border border-[#D4AF37]/30 bg-[#131E3A] p-3">
              <p className="font-bold text-[#D4AF37]">Gagawin ng Users Pagka-Push:</p>
              <p className="mt-1 text-slate-200">{proposedActionRule}</p>
              <p className="mt-2 text-[11px] text-emerald-300">
                CTA Button: <strong>[{proposedCta}]</strong> · Reward Rule:{" "}
                <strong>50% Viewer / 50% Platform & Admin</strong>
              </p>
            </div>

            <Button
              type="button"
              className="w-full bg-[#D4AF37] font-extrabold text-[#0B132B] hover:bg-[#e3c14d]"
              onClick={handlePublishCampaign}
            >
              <Megaphone size={15} />
              Approve & Push {campaignType} to Users
            </Button>

            {publishedCampaigns.length > 0 && (
              <div className="pt-2">
                <p className="mb-1 font-bold text-slate-300">
                  Active Pushed Campaigns ({publishedCampaigns.length}):
                </p>
                <div className="max-h-24 space-y-1 overflow-y-auto">
                  {publishedCampaigns.map((c) => (
                    <div
                      key={c.id}
                      className="rounded border border-white/10 bg-[#131E3A] px-2.5 py-1.5 text-[11px]"
                    >
                      <strong className="text-[#D4AF37]">[{c.type}]</strong> {c.title} —{" "}
                      <span className="text-slate-300">{c.ctaLabel}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
