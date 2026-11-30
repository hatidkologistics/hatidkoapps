import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Plus, Trash2, ArrowRight, ShieldCheck } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { vehicles, quoteDelivery, money, type Vehicle } from "@/lib/hatid-rules";
import { useAccount } from "./account-provider";
import { useServerFn } from "@tanstack/react-start";
import { bookDelivery } from "@/lib/hatid.functions";
import { toast } from "sonner";

const stopSchema = z.object({
  name: z.string().trim().min(2, "Recipient name is required").max(100),
  address: z.string().trim().min(5, "Please enter a complete drop-off address").max(300),
  contact: z.string().trim().max(20),
  notes: z.string().trim().max(500),
});
const bookingSchema = z.object({
  pickup: z.string().trim().min(5, "Please enter a complete pickup address").max(300),
  stops: z.array(stopSchema).min(1).max(10),
});
const blankStop = () => ({ name: "", address: "", contact: "", notes: "" });
export function BookingDialog({
  open,
  onOpenChange,
  service,
  initialPickup = "",
  initialDropoff = "",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: string;
  initialPickup?: string;
  initialDropoff?: string;
}) {
  const [pickup, setPickup] = useState(initialPickup);
  const [stops, setStops] = useState([{ ...blankStop(), address: initialDropoff }]);
  const [vehicle, setVehicle] = useState<Vehicle>("Motorcycle");
  const [mode, setMode] = useState(
    service.includes("Multi") || service.includes("multi") ? "multi" : "single",
  );
  const [payment, setPayment] = useState("Wallet");
  const [error, setError] = useState("");
  const [review, setReview] = useState(false);
  const { user, settings, refresh } = useAccount();
  const [busy, setBusy] = useState(false);
  const [request] = useState(() => crypto.randomUUID());
  const book = useServerFn(bookDelivery);
  const quote = quoteDelivery(vehicle, stops.length, settings?.holiday_mode_enabled);
  const passengerBlocked = service === "Passenger Ride" && !settings?.passenger_ride_enabled;
  async function confirm() {
    setBusy(true);
    setError("");
    try {
      await book({
        data: {
          vehicle,
          pickup,
          stops,
          payment: payment === "COD" ? "COD" : "Wallet",
          request,
          service,
        },
      });
      await refresh();
      toast.success("Delivery booked. Searching for a rider.");
      onOpenChange(false);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Booking failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  function updateStop(index: number, key: "name" | "address" | "contact" | "notes", value: string) {
    setStops((previous) =>
      previous.map((stop, i) => (i === index ? { ...stop, [key]: value } : stop)),
    );
  }
  function submit() {
    const result = bookingSchema.safeParse({ pickup, stops });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Please check your booking");
      return;
    }
    setError("");
    setReview(true);
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="modal-content">
        <DialogTitle>{review ? "Review your delivery" : service}</DialogTitle>
        <DialogDescription>
          {review
            ? "Confirm your details before requesting a rider."
            : "One pickup. Wherever you need it delivered."}
        </DialogDescription>
        {passengerBlocked ? (
          <div className="notice">
            <strong>Passenger rides are currently disabled</strong>
            <p>
              Passenger ride bookings are turned off in platform settings pending regulatory
              authorization.
            </p>
          </div>
        ) : review ? (
          <div className="form-stack">
            <div className="notice">
              <strong>{pickup}</strong>
              {stops.map((stop, i) => (
                <p key={i}>
                  {i + 1}. {stop.name} · {stop.address}
                </p>
              ))}
            </div>
            <div className="quote-line">
              <span>
                {vehicle} · {payment}
              </span>
              <strong>{money(quote.total)}</strong>
            </div>
            <p className="text-sm text-muted-foreground">
              Your fare will be confirmed securely before creating a booking.
            </p>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            {user ? (
              <Button disabled={busy} onClick={() => void confirm()}>
                {busy ? "Booking…" : "Confirm delivery"}
                <ArrowRight />
              </Button>
            ) : (
              <Button asChild>
                <Link to="/auth">
                  Sign in to book <ArrowRight />
                </Link>
              </Button>
            )}
            <Button variant="ghost" disabled={busy} onClick={() => setReview(false)}>
              Edit details
            </Button>
          </div>
        ) : (
          <div className="form-stack">
            <div className="segmented">
              <Button
                variant="ghost"
                className={mode === "single" ? "selected" : ""}
                onClick={() => {
                  setMode("single");
                  setStops((previous) => previous.slice(0, 1));
                }}
              >
                Single drop
              </Button>
              <Button
                variant="ghost"
                className={mode === "multi" ? "selected" : ""}
                onClick={() => setMode("multi")}
              >
                Multi-stop
              </Button>
            </div>
            <label>
              <span className="form-label">Pickup address</span>
              <input
                className="form-control"
                placeholder="Building, street, barangay, city"
                maxLength={300}
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
              />
            </label>
            {stops.map((stop, index) => (
              <div className="stop-fieldset" key={index}>
                <div className="flex items-center justify-between">
                  <strong className="text-sm">Drop-off {index + 1}</strong>
                  {stops.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove stop ${index + 1}`}
                      onClick={() => setStops((previous) => previous.filter((_, i) => i !== index))}
                    >
                      <Trash2 />
                    </Button>
                  )}
                </div>
                <input
                  aria-label={`Recipient ${index + 1}`}
                  className="form-control"
                  placeholder="Recipient name"
                  maxLength={100}
                  value={stop.name}
                  onChange={(e) => updateStop(index, "name", e.target.value)}
                />
                <input
                  aria-label={`Drop-off address ${index + 1}`}
                  className="form-control"
                  placeholder="Complete drop-off address"
                  maxLength={300}
                  value={stop.address}
                  onChange={(e) => updateStop(index, "address", e.target.value)}
                />
                <input
                  aria-label={`Recipient mobile ${index + 1}`}
                  className="form-control"
                  placeholder="Recipient mobile number (optional)"
                  maxLength={20}
                  value={stop.contact}
                  onChange={(e) => updateStop(index, "contact", e.target.value)}
                />
                <input
                  aria-label={`Item notes ${index + 1}`}
                  className="form-control"
                  placeholder="Item details / delivery notes"
                  maxLength={500}
                  value={stop.notes}
                  onChange={(e) => updateStop(index, "notes", e.target.value)}
                />
              </div>
            ))}
            {mode === "multi" && (
              <Button
                variant="outline"
                disabled={stops.length >= 10}
                onClick={() => setStops((previous) => [...previous, blankStop()])}
              >
                <Plus />
                Add drop-off
              </Button>
            )}
            <label>
              <span className="form-label">Vehicle</span>
              <select
                className="form-control"
                value={vehicle}
                onChange={(e) => {
                  const selected = vehicles.find((item) => item === e.target.value);
                  if (selected) setVehicle(selected);
                }}
              >
                {vehicles.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <div>
              <span className="form-label">Payment method</span>
              <div className="segmented">
                {["Wallet", "COD"].map((item) => (
                  <Button
                    key={item}
                    variant="ghost"
                    className={payment === item ? "selected" : ""}
                    onClick={() => setPayment(item)}
                  >
                    {item}
                  </Button>
                ))}
              </div>
              {payment === "COD" && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Verified identity is required for COD bookings.
                </p>
              )}
            </div>
            <div className="quote-line">
              <span>
                Starting fare · {stops.length} drop-off{stops.length > 1 ? "s" : ""}
              </span>
              <span>{money(quote.base)}</span>
            </div>
            <div className="quote-line quote-total">
              <span>Estimated total</span>
              <span className="text-primary">{money(quote.total)}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Starting estimate only. Exact distance pricing is confirmed before payment.
            </p>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button size="lg" onClick={submit}>
              Review delivery <ArrowRight />
            </Button>
            <span className="flex justify-center items-center gap-1 text-[10px] text-muted-foreground">
              <ShieldCheck size={12} />
              Your details stay private and protected
            </span>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
