import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Bike,
  Car,
  ChevronRight,
  Clock,
  CreditCard,
  Flame,
  MapPin,
  Package,
  Plus,
  ShoppingBag,
  Sparkles,
  Store,
  Truck,
  Utensils,
  Wallet,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { useAccount } from "@/components/account-provider";
import { BookingDialog, type BookingDraft } from "@/components/booking-dialog";
import { RouteMap } from "@/components/route-map";
import { WalletPanel } from "@/components/wallet-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import {
  estimateFare,
  money,
  PAYMENT_METHODS,
  SERVICE_OPTIONS,
  VEHICLE_OPTIONS,
  type PaymentMethod,
  type ServiceType,
  type VehicleType,
} from "@/lib/hatid-rules";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/")({
  head: () =>
    pageMeta(
      "Hatid Ko — Ride, Delivery & Marketplace",
      "Book rides, parcel delivery, food, pabili and mart essentials across Metro Manila with transparent fares and Hatid Pitaka.",
    ),
  component: Home,
});

const SERVICE_ICONS: Record<ServiceType, typeof Package> = {
  "Parcel Delivery": Package,
  "Food Delivery": Utensils,
  Pabili: ShoppingBag,
  "Hatid Mart": Store,
  "Ride Hailing": Car,
};

const VEHICLE_ICONS: Record<VehicleType, typeof Bike> = {
  Motorcycle: Bike,
  "2W": Bike,
  "3W": Truck,
  "4W": Car,
};

type MartProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  stock: number;
  badge: string | null;
};

type PromoItem = {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  badge: string;
};

const FALLBACK_PRODUCTS: MartProduct[] = [
  {
    id: "prod-1",
    name: "Fresh Pandesal & Bakery Pack",
    category: "Bakery & Snacks",
    price: 75,
    unit: "12 pcs",
    stock: 25,
    badge: "Fresh Daily",
  },
  {
    id: "prod-2",
    name: "Bottled Mineral Water Case",
    category: "Beverages",
    price: 165,
    unit: "24 x 500mL",
    stock: 40,
    badge: "Best Seller",
  },
  {
    id: "prod-3",
    name: "Daily Grocery Essentials Bundle",
    category: "Pantry",
    price: 340,
    unit: "1 set",
    stock: 15,
    badge: "Save ₱45",
  },
  {
    id: "prod-4",
    name: "Express Care & Hygiene Kit",
    category: "Essentials",
    price: 195,
    unit: "1 kit",
    stock: 20,
    badge: "Popular",
  },
];

const PROMOS: PromoItem[] = [
  {
    id: "promo-1",
    code: "HATID10",
    title: "₱10 off your first parcel delivery",
    subtitle: "Applies to motorcycle & 2W bookings within Metro Manila.",
    badge: "New User",
  },
  {
    id: "promo-2",
    code: "PITAKA5",
    title: "Fast Pitaka checkout with zero card fees",
    subtitle: "Top up your Hatid Pitaka and pay smoothly on every trip.",
    badge: "Pitaka Perk",
  },
  {
    id: "promo-3",
    code: "MARTFAST",
    title: "Same-hour Mart & Pabili dispatch",
    subtitle: "Curated everyday items delivered straight to your doorstep.",
    badge: "Express",
  },
];

function Home() {
  const navigate = useNavigate();
  const { user, account, refresh } = useAccount();

  const [service, setService] = useState<ServiceType>("Parcel Delivery");
  const [vehicle, setVehicle] = useState<VehicleType>("Motorcycle");
  const [pickup, setPickup] = useState("SM North EDSA, Quezon City");
  const [dropoff, setDropoff] = useState("BGC High Street, Taguig");
  const [payment, setPayment] = useState<PaymentMethod>("Hatid Pitaka");
  const [notes, setNotes] = useState("");
  const [products, setProducts] = useState<MartProduct[]>(FALLBACK_PRODUCTS);
  const [submitting, setSubmitting] = useState(false);
  const [draft, setDraft] = useState<BookingDraft | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data, error } = await supabase
          .from("products")
          .select("id,name,category,price,unit,stock,badge")
          .eq("is_active", true)
          .limit(4);
        if (!active || error || !data?.length) return;
        setProducts(data as MartProduct[]);
      } catch {
        // Keep fallback products when offline or unseeded
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const fareBreakdown = useMemo(
    () => estimateFare(service, vehicle, pickup, dropoff),
    [service, vehicle, pickup, dropoff],
  );

  async function handleConfirmDelivery() {
    if (!pickup.trim() || !dropoff.trim()) {
      toast.error("Pakilagay ang pickup at drop-off location.");
      return;
    }

    if (!user) {
      toast.info("Mag-sign in muna para mag-confirm ng booking.");
      void navigate({ to: "/auth" });
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase.rpc("create_booking", {
        p_service_type: service,
        p_vehicle_type: vehicle,
        p_pickup_address: pickup.trim(),
        p_dropoff_address: dropoff.trim(),
        p_payment_method: payment,
        p_notes: notes.trim() || null,
      });

      if (error) {
        throw new Error(error.message);
      }

      await refresh();

      const bookingRecord =
        Array.isArray(data) && data.length > 0
          ? (data[0] as { id?: string; reference_code?: string; fare?: number })
          : (data as { id?: string; reference_code?: string; fare?: number } | null);

      setDraft({
        id: bookingRecord?.id ?? crypto.randomUUID(),
        referenceCode:
          bookingRecord?.reference_code ??
          `HK-${Math.floor(100000 + Math.random() * 900000)}`,
        serviceType: service,
        vehicleType: vehicle,
        pickupAddress: pickup.trim(),
        dropoffAddress: dropoff.trim(),
        paymentMethod: payment,
        fare: Number(bookingRecord?.fare ?? fareBreakdown.total),
        notes: notes.trim(),
      });

      toast.success("Booking created! Hinahanap na ang available rider.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Hindi na-create ang booking.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      <div className="home-grid">
        <div className="home-main">
          <section className="express-banner">
            <div className="banner-copy">
              <span className="eyebrow">
                <Zap size={12} />
                YOUR EVERYDAY DELIVERY PARTNER
              </span>
              <h2>
                Hatid with care.
                <br />
                Delivered anywhere.
              </h2>
              <p>
                From parcels to everyday essentials,
                <br className="banner-desktop" /> may kasama ka sa bawat hatid.
              </p>
              <Button
                variant="gold"
                size="sm"
                onClick={() => setService("Parcel Delivery")}
              >
                Book a delivery <ArrowRight size={14} />
              </Button>
            </div>
          </section>

          <section className="booking-card" aria-label="Book a ride or delivery">
            <div className="booking-head">
              <div>
                <span className="eyebrow">
                  <Sparkles size={12} />
                  INSTANT DISPATCH
                </span>
                <h2>Book ride or delivery</h2>
              </div>
              <span className="status-pill healthy">
                <Clock size={12} />
                Est. {fareBreakdown.etaMinutes} mins
              </span>
            </div>

            <div className="service-grid" role="group" aria-label="Service type">
              {SERVICE_OPTIONS.map((item) => {
                const Icon = SERVICE_ICONS[item];
                const active = service === item;
                return (
                  <button
                    key={item}
                    type="button"
                    className={`service-tile ${active ? "selected" : ""}`}
                    onClick={() => setService(item)}
                  >
                    <span className="service-icon">
                      <Icon size={18} />
                    </span>
                    <span>{item}</span>
                  </button>
                );
              })}
            </div>

            <div className="form-stack mt-4">
              <div>
                <label className="form-label" htmlFor="pickup-input">
                  Pickup location
                </label>
                <div className="input-with-icon">
                  <MapPin size={16} />
                  <Input
                    id="pickup-input"
                    value={pickup}
                    onChange={(e) => setPickup(e.target.value)}
                    placeholder="Enter pickup address"
                  />
                </div>
              </div>

              <div>
                <label className="form-label" htmlFor="dropoff-input">
                  Drop-off location
                </label>
                <div className="input-with-icon">
                  <MapPin size={16} />
                  <Input
                    id="dropoff-input"
                    value={dropoff}
                    onChange={(e) => setDropoff(e.target.value)}
                    placeholder="Enter destination address"
                  />
                </div>
              </div>

              <div>
                <span className="form-label">Vehicle type</span>
                <div className="vehicle-grid">
                  {VEHICLE_OPTIONS.map((v) => {
                    const VIcon = VEHICLE_ICONS[v];
                    const active = vehicle === v;
                    return (
                      <button
                        key={v}
                        type="button"
                        className={`vehicle-tile ${active ? "selected" : ""}`}
                        onClick={() => setVehicle(v)}
                      >
                        <VIcon size={16} />
                        <span>{v}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="form-label">Payment method</span>
                <div className="payment-grid">
                  {PAYMENT_METHODS.map((pm) => {
                    const active = payment === pm;
                    return (
                      <button
                        key={pm}
                        type="button"
                        className={`payment-tile ${active ? "selected" : ""}`}
                        onClick={() => setPayment(pm)}
                      >
                        {pm === "Hatid Pitaka" ? (
                          <Wallet size={15} />
                        ) : (
                          <CreditCard size={15} />
                        )}
                        <span>{pm}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="form-label" htmlFor="notes-input">
                  Delivery / rider notes (optional)
                </label>
                <Input
                  id="notes-input"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Landmark, guard instructions, or item details"
                />
              </div>

              <div className="fare-summary">
                <div>
                  <span>Estimated distance</span>
                  <strong>{fareBreakdown.distanceKm.toFixed(1)} km</strong>
                </div>
                <div>
                  <span>Base & distance fare</span>
                  <strong>{money(fareBreakdown.total)}</strong>
                </div>
              </div>

              <Button
                type="button"
                variant="gold"
                className="w-full"
                disabled={submitting}
                onClick={() => void handleConfirmDelivery()}
              >
                {submitting ? "Confirming booking…" : `Confirm delivery · ${money(fareBreakdown.total)}`}
              </Button>
            </div>
          </section>

          <section className="home-section" aria-label="Live route preview">
            <div className="section-heading">
              <h2>Route preview</h2>
              <Link to="/deliveries" className="text-xs text-primary flex items-center gap-1">
                Active deliveries <ChevronRight size={14} />
              </Link>
            </div>
            <RouteMap pickup={pickup} dropoff={dropoff} />
          </section>

          <section className="home-section" aria-label="Featured Hatid Mart items">
            <div className="section-heading">
              <h2>Hatid Mart essentials</h2>
              <Link to="/mart" className="text-xs text-primary flex items-center gap-1">
                See all <ChevronRight size={14} />
              </Link>
            </div>
            <div className="mart-grid">
              {products.map((item) => (
                <div key={item.id} className="mart-card">
                  <div className="mart-top">
                    <span className="status-pill">{item.badge ?? item.category}</span>
                    <small>{item.unit}</small>
                  </div>
                  <h3>{item.name}</h3>
                  <div className="mart-foot">
                    <strong>{money(Number(item.price))}</strong>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setService("Hatid Mart");
                        setDropoff((prev) => prev || "Current Location");
                        setNotes((prev) =>
                          prev ? `${prev}, ${item.name}` : `Mart item: ${item.name}`,
                        );
                        toast.success(`Added ${item.name} to booking notes.`);
                      }}
                    >
                      <Plus size={14} />
                      Add
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="home-side">
          <WalletPanel />

          <section className="info-panel">
            <div className="section-heading">
              <h2>
                <Flame size={16} className="inline mr-1 text-gold" />
                Promos & perks
              </h2>
            </div>
            <div className="promo-list">
              {PROMOS.map((p) => (
                <div key={p.id} className="promo-item">
                  <div className="promo-head">
                    <span className="promo-code">{p.code}</span>
                    <small>{p.badge}</small>
                  </div>
                  <h3>{p.title}</h3>
                  <p>{p.subtitle}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="info-panel">
            <h3>Need a hand?</h3>
            <p className="text-xs text-muted-foreground mt-1">
              {account?.profile?.full_name
                ? `Signed in as ${account.profile.full_name}.`
                : "Track your deliveries, check Pitaka transactions, or get support anytime."}
            </p>
            <div className="flex flex-col gap-2 mt-3">
              <Button asChild variant="outline" size="sm">
                <Link to="/help">Help & Support</Link>
              </Button>
              <Button asChild variant="ghost" size="sm">
                <Link to="/recruitment">Become a Hatid Rider or Seller</Link>
              </Button>
            </div>
          </section>
        </aside>
      </div>

      {draft && (
        <BookingDialog
          draft={draft}
          open
          onOpenChange={(open) => {
            if (!open) setDraft(null);
          }}
        />
      )}
    </AppShell>
  );
}
