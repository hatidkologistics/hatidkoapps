import React, { useMemo, useState } from "react";

export type UserRole = "customer" | "seller" | "rider";

export interface MarketplaceItem {
  id: string;
  title: string;
  price: number;
  rating: number;
  reviewsCount: number;
  comments: string[];
  sellerName: string;
  sellerAddress: string;
  sellerContact: string;
  category: string;
}

export interface RiderJobItem {
  id: string;
  title: string;
  packageInfo: string;
  pickup: string;
  dropoff: string;
  fare: number;
  riderAccepted?: boolean;
}

interface EbyaheFourColumnBoardProps {
  activeRole?: UserRole;
  creditBalance?: number;
  items?: MarketplaceItem[];
  riderJobs?: RiderJobItem[];
  onReportEntity?: (payload: {
    targetType: "seller" | "customer" | "rider";
    targetId: string;
    reason: string;
    freezeDays: 7;
  }) => void;
}

const DEFAULT_ITEMS: MarketplaceItem[] = [
  {
    id: "ITEM-101",
    title: "Fresh Farm Bundle & Daily Essentials",
    price: 350,
    rating: 4.9,
    reviewsCount: 28,
    comments: ["Mabilis dumating at maayos ang pack.", "Sulit sa presyo."],
    sellerName: "E-byahe Verified Merchant",
    sellerAddress: "Phase 9, Bagong Silang, North Caloocan",
    sellerContact: "0917-000-1122",
    category: "Groceries & Essentials",
  },
  {
    id: "ITEM-102",
    title: "Express Parcel & Hardware Kit",
    price: 680,
    rating: 4.8,
    reviewsCount: 15,
    comments: ["Kumpleto ang laman at malinaw ang usapan."],
    sellerName: "Gold Eagle Supply",
    sellerAddress: "Brgy. Gaya-gaya, San Jose del Monte",
    sellerContact: "0918-000-3344",
    category: "Hardware & Parcel",
  },
];

const DEFAULT_JOBS: RiderJobItem[] = [
  {
    id: "JOB-201",
    title: "Food & Parcel Drop-off",
    packageInfo: "1 medium sealed box • Fragile handle with care",
    pickup: "Bagong Silang Phase 9",
    dropoff: "SM Fairview / Commonwealth",
    fare: 120,
    riderAccepted: false,
  },
  {
    id: "JOB-202",
    title: "Document & Retail Delivery",
    packageInfo: "Envelopes + 2 small pouches",
    pickup: "Brgy. Gaya-gaya",
    dropoff: "Novaliches Proper",
    fare: 145,
    riderAccepted: true,
  },
];

const formatPeso = (amount: number) =>
  `₱${amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const EbyaheFourColumnBoard: React.FC<EbyaheFourColumnBoardProps> = ({
  activeRole = "customer",
  creditBalance = 0,
  items = DEFAULT_ITEMS,
  riderJobs = DEFAULT_JOBS,
  onReportEntity,
}) => {
  const [selectedItemId, setSelectedItemId] = useState<string>(
    items[0]?.id ?? ""
  );
  const [cartIds, setCartIds] = useState<string[]>([]);
  const [pickupLoc, setPickupLoc] = useState("Bagong Silang, North Caloocan");
  const [dropoffLoc, setDropoffLoc] = useState("Quezon City");
  const [rideFare] = useState<number>(110);
  const [riderAcceptedBooking, setRiderAcceptedBooking] = useState(false);

  const [sellerStoreName, setSellerStoreName] = useState(
    "E-byahe Tap Partner Shop"
  );
  const [sellerCategories, setSellerCategories] = useState(
    "Food, Groceries, Parcel, Hardware"
  );
  const [adBudget, setAdBudget] = useState<number>(200);

  const [acceptedJobIds, setAcceptedJobIds] = useState<string[]>([]);
  const [moderationLog, setModerationLog] = useState<string>(
    "Moderation ready: 7-day freeze escalation & 1% vs 0% cancellation active."
  );

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedItemId) ?? items[0],
    [items, selectedItemId]
  );

  const viewerPool = Math.max(0, adBudget) * 0.5;
  const platformAdminShare = Math.max(0, adBudget) * 0.5;

  const handleCancelBooking = () => {
    const feeRate = riderAcceptedBooking ? 0.01 : 0;
    const feeAmount = rideFare * feeRate;
    setModerationLog(
      riderAcceptedBooking
        ? `Cancelled with accepted/ongoing rider: ${formatPeso(feeAmount)} (1%) fee applied.`
        : `Cancelled before rider acceptance: ${formatPeso(0)} (0%) fee applied.`
    );
  };

  const handleReport = (
    targetType: "seller" | "customer" | "rider",
    targetId: string,
    reason: string
  ) => {
    onReportEntity?.({
      targetType,
      targetId,
      reason,
      freezeDays: 7,
    });
    setModerationLog(
      `Reported ${targetType.toUpperCase()} (${targetId}): ${reason}. Account frozen for 7-day resolution before Super Admin investigation & penalty.`
    );
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[#D4AF37]/40 bg-[#0B132B] p-4 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/25 pb-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#D4AF37]">
            E-byahe Tap — 4-Column Workspace
          </h2>
          <p className="text-xs text-slate-300">
            Your Everyday Biyahe Companion • Active Role:{" "}
            <strong className="uppercase text-[#D4AF37]">{activeRole}</strong> •
            Credit Wallet:{" "}
            <strong className="text-[#D4AF37]">
              {formatPeso(creditBalance)}
            </strong>
          </p>
        </div>
        <div className="text-xs text-slate-300">
          Cart Items: <strong className="text-[#D4AF37]">{cartIds.length}</strong>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {/* COL 1: MARKETPLACE */}
        <section className="space-y-3 rounded-xl border border-[#D4AF37]/30 bg-[#121D38] p-3.5">
          <h3 className="text-sm font-extrabold text-[#D4AF37]">
            1. Marketplace (All Users)
          </h3>

          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedItemId(item.id)}
                className={`cursor-pointer rounded-lg border p-2.5 text-xs ${
                  selectedItem?.id === item.id
                    ? "border-[#D4AF37] bg-[#18264A]"
                    : "border-slate-700 bg-[#0B132B]"
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="truncate">{item.title}</span>
                  <span className="text-[#D4AF37]">{formatPeso(item.price)}</span>
                </div>
                <p className="mt-1 text-[11px] text-slate-300">
                  ★ {item.rating.toFixed(1)} ({item.reviewsCount} reviews) •{" "}
                  {item.comments.length} comments
                </p>
              </div>
            ))}
          </div>

          {selectedItem && (
            <div className="space-y-2 rounded-lg border border-slate-700 bg-[#0B132B] p-2.5 text-xs">
              <p className="font-bold text-[#D4AF37]">{selectedItem.title}</p>
              <p className="text-[11px] text-slate-300">
                Seller Address: <strong>{selectedItem.sellerAddress}</strong>
              </p>
              <p className="text-[11px] text-slate-300">
                Seller Contact: <strong>{selectedItem.sellerContact}</strong>
              </p>
              <div className="space-y-1 pt-1">
                {selectedItem.comments.map((c, i) => (
                  <p key={i} className="text-[11px] text-slate-400">
                    • {c}
                  </p>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setCartIds((prev) => [...prev, selectedItem.id])}
                  className="rounded bg-[#1E2E56] px-2.5 py-1 text-[11px] font-bold text-white"
                >
                  Add to Cart
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setModerationLog(
                      `Buy Now initiated for ${selectedItem.title} (${formatPeso(
                        selectedItem.price
                      )}) via Credit Wallet + optional rider booking.`
                    )
                  }
                  className="rounded bg-[#D4AF37] px-2.5 py-1 text-[11px] font-extrabold text-[#0B132B]"
                >
                  Buy Now
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleReport(
                      "seller",
                      selectedItem.sellerName,
                      "Fake seller/scam or wrong item/description/price"
                    )
                  }
                  className="rounded border border-rose-500/60 px-2 py-1 text-[11px] font-bold text-rose-300"
                >
                  Report
                </button>
              </div>
            </div>
          )}

          <div className="rounded-lg border border-[#D4AF37]/30 bg-[#0B132B] p-2.5 text-[11px] text-[#D4AF37]">
            Ads & Reels Viewer Reward Slot (Active)
          </div>
        </section>

        {/* COL 2: PASSENGER RIDE */}
        <section className="space-y-3 rounded-xl border border-[#D4AF37]/30 bg-[#121D38] p-3.5">
          <h3 className="text-sm font-extrabold text-[#D4AF37]">
            2. Passenger Ride (Customers)
          </h3>

          <div className="space-y-2 text-xs">
            <label className="block text-[11px] text-slate-300">Pickup</label>
            <input
              value={pickupLoc}
              onChange={(e) => setPickupLoc(e.target.value)}
              className="w-full rounded border border-slate-700 bg-[#0B132B] px-2.5 py-1.5 text-xs text-white"
            />
            <label className="block text-[11px] text-slate-300">Drop-off</label>
            <input
              value={dropoffLoc}
              onChange={(e) => setDropoffLoc(e.target.value)}
              className="w-full rounded border border-slate-700 bg-[#0B132B] px-2.5 py-1.5 text-xs text-white"
            />
            <p className="text-xs text-slate-300">
              Estimated Fare: <strong className="text-[#D4AF37]">{formatPeso(rideFare)}</strong>
            </p>
            <label className="flex items-center gap-2 text-[11px] text-slate-300">
              <input
                type="checkbox"
                checked={riderAcceptedBooking}
                onChange={(e) => setRiderAcceptedBooking(e.target.checked)}
              />
              Rider accepted & ongoing (tests 1% vs 0% cancel fee)
            </label>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                type="button"
                onClick={() =>
                  setModerationLog(
                    `Passenger ride booked from ${pickupLoc} to ${dropoffLoc}.`
                  )
                }
                className="rounded bg-[#D4AF37] px-3 py-1.5 text-xs font-extrabold text-[#0B132B]"
              >
                Book Ride
              </button>
              <button
                type="button"
                onClick={handleCancelBooking}
                className="rounded border border-slate-600 px-2.5 py-1.5 text-xs font-bold text-slate-200"
              >
                Cancel Booking
              </button>
              <button
                type="button"
                onClick={() =>
                  handleReport(
                    "customer",
                    "CUSTOMER-BOOKING",
                    "Fake booking or fake report"
                  )
                }
                className="rounded border border-rose-500/60 px-2 py-1.5 text-[11px] font-bold text-rose-300"
              >
                Report Fake
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-[#D4AF37]/30 bg-[#0B132B] p-2.5 text-[11px] text-[#D4AF37]">
            Ads & Reels Viewer Reward Slot (Below Ride)
          </div>
        </section>

        {/* COL 3: SELLER SPACE */}
        <section className="space-y-3 rounded-xl border border-[#D4AF37]/30 bg-[#121D38] p-3.5">
          <h3 className="text-sm font-extrabold text-[#D4AF37]">
            3. Seller Space (Sellers)
          </h3>

          <div className="space-y-2 text-xs">
            <label className="block text-[11px] text-slate-300">Store Name</label>
            <input
              value={sellerStoreName}
              onChange={(e) => setSellerStoreName(e.target.value)}
              className="w-full rounded border border-slate-700 bg-[#0B132B] px-2.5 py-1.5 text-xs text-white"
            />
            <label className="block text-[11px] text-slate-300">Categories</label>
            <input
              value={sellerCategories}
              onChange={(e) => setSellerCategories(e.target.value)}
              className="w-full rounded border border-slate-700 bg-[#0B132B] px-2.5 py-1.5 text-xs text-white"
            />
          </div>

          <div className="space-y-1.5 rounded-lg border border-[#D4AF37]/30 bg-[#0B132B] p-2.5 text-xs">
            <p className="font-bold text-[#D4AF37]">
              Ads & Reels Split (50% / 50%)
            </p>
            <label className="block text-[11px] text-slate-300">
              Campaign Budget (₱)
            </label>
            <input
              type="number"
              min={0}
              value={adBudget}
              onChange={(e) => setAdBudget(Math.max(0, Number(e.target.value)))}
              className="w-full rounded border border-slate-700 bg-[#121D38] px-2 py-1 text-xs text-white"
            />
            <div className="flex justify-between text-[11px]">
              <span>Viewer Reward Pool (50%):</span>
              <strong className="text-emerald-400">{formatPeso(viewerPool)}</strong>
            </div>
            <div className="flex justify-between text-[11px]">
              <span>Platform / Admin Wallet (50%):</span>
              <strong className="text-[#D4AF37]">
                {formatPeso(platformAdminShare)}
              </strong>
            </div>
          </div>
        </section>

        {/* COL 4: RIDER BOOKINGS */}
        <section className="space-y-3 rounded-xl border border-[#D4AF37]/30 bg-[#121D38] p-3.5">
          <h3 className="text-sm font-extrabold text-[#D4AF37]">
            4. Rider Bookings (Riders)
          </h3>

          <div className="space-y-2">
            {riderJobs.map((job) => {
              const isAccepted = acceptedJobIds.includes(job.id);
              return (
                <div
                  key={job.id}
                  className="space-y-1.5 rounded-lg border border-slate-700 bg-[#0B132B] p-2.5 text-xs"
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>{job.title}</span>
                    <span className="text-[#D4AF37]">{formatPeso(job.fare)}</span>
                  </div>
                  <p className="text-[11px] text-slate-300">{job.packageInfo}</p>
                  <p className="text-[11px] text-slate-400">
                    Pickup: {job.pickup} → Drop-off: {job.dropoff}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setAcceptedJobIds((prev) =>
                          prev.includes(job.id) ? prev : [...prev, job.id]
                        )
                      }
                      className="rounded bg-[#D4AF37] px-2.5 py-1 text-[11px] font-extrabold text-[#0B132B]"
                    >
                      {isAccepted ? "Accepted" : "Accept Booking"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleReport(
                          "rider",
                          job.id,
                          "Not received, damaged item, or not picked up"
                        )
                      }
                      className="rounded border border-rose-500/60 px-2 py-1 text-[11px] font-bold text-rose-300"
                    >
                      Issue / Freeze
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <p className="rounded-lg border border-[#D4AF37]/25 bg-[#121D38] px-3 py-2 text-xs text-slate-200">
        {moderationLog}
      </p>
    </div>
  );
};
    
