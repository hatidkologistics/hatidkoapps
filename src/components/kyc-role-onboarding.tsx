import { useState } from "react";
import { Camera, FileUp, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "./account-provider";

type RoleChoice = "customer" | "rider" | "seller";

export function KycRoleOnboarding() {
  const { user, refresh } = useAccount();
  const [role, setRole] = useState<RoleChoice>("customer");
  const [fullName, setFullName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [address, setAddress] = useState("");
  const [extraInfo, setExtraInfo] = useState("");
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [reqFile, setReqFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    return (
      <div className="notice text-xs">
        Mag-sign in muna upang makapag-fill up, makapag-selfie verification, at makapagpasa ng
        requirements para sa Customer, Rider, o Seller.
      </div>
    );
  }

  async function uploadToKyc(file: File, tag: string): Promise<string> {
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${user!.id}/${role}-${tag}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("kyc-uploads")
      .upload(path, file, { upsert: true });

    if (error) {
      throw new Error(error.message);
    }
    return path;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    if (!fullName.trim() || !contactNumber.trim() || !address.trim()) {
      toast.error("Kumpletuhin ang Pangalan, Contact Number, at Address.");
      return;
    }

    if (!selfieFile) {
      toast.error("Kailangan ng Selfie photo para sa verification.");
      return;
    }

    setSubmitting(true);
    try {
      const selfiePath = await uploadToKyc(selfieFile, "selfie");
      const reqPath = reqFile ? await uploadToKyc(reqFile, "requirement") : null;

      const { error } = await supabase.from("kyc_applications").upsert(
        {
          user_id: user!.id,
          requested_role: role,
          full_name: fullName.trim(),
          contact_number: contactNumber.trim(),
          address: address.trim(),
          vehicle_or_shop_info: extraInfo.trim() || null,
          selfie_url: selfiePath,
          requirement_doc_url: reqPath,
          status: "pending",
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,requested_role" },
      );

      if (error) {
        throw new Error(error.message);
      }

      await refresh();
      toast.success(
        `Naisumite na ang application at selfie verification para sa ${role.toUpperCase()}.`,
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Hindi naisumite ang requirements.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="form-stack">
      <div className="flex items-center gap-2 font-semibold text-sm">
        <ShieldCheck size={17} />
        <span>Account Registration & Selfie KYC</span>
      </div>

      <div>
        <label className="form-label" htmlFor="kyc-role-select">
          Piliin ang Account Type
        </label>
        <select
          id="kyc-role-select"
          value={role}
          onChange={(e) => setRole(e.target.value as RoleChoice)}
          className="w-full rounded-md border px-3 py-2 text-sm bg-background"
          disabled={submitting}
        >
          <option value="customer">Customer (Booking & Pitaka)</option>
          <option value="rider">Rider (Delivery & Driver Requirements)</option>
          <option value="seller">Seller (Hatid Mart & Store Requirements)</option>
        </select>
      </div>

      <div>
        <label className="form-label" htmlFor="kyc-fullname">
          Buong Pangalan
        </label>
        <Input
          id="kyc-fullname"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Buong pangalan ayon sa valid ID"
          disabled={submitting}
          required
        />
      </div>

      <div>
        <label className="form-label" htmlFor="kyc-contact">
          Mobile / Contact Number
        </label>
        <Input
          id="kyc-contact"
          value={contactNumber}
          onChange={(e) => setContactNumber(e.target.value)}
          placeholder="09XX XXX XXXX"
          disabled={submitting}
          required
        />
      </div>

      <div>
        <label className="form-label" htmlFor="kyc-address">
          Tirahan / Pickup Area
        </label>
        <Input
          id="kyc-address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Brgy., City / Municipality"
          disabled={submitting}
          required
        />
      </div>

      {role !== "customer" && (
        <div>
          <label className="form-label" htmlFor="kyc-extra">
            {role === "rider"
              ? "Sasakyan at Plate Number (hal. Motorcycle / Tricycle)"
              : "Pangalan ng Tindahan / Produkto"}
          </label>
          <Input
            id="kyc-extra"
            value={extraInfo}
            onChange={(e) => setExtraInfo(e.target.value)}
            placeholder={
              role === "rider" ? "Unit / Plate / License info" : "Store name / Business details"
            }
            disabled={submitting}
          />
        </div>
      )}

      <div>
        <label className="form-label flex items-center gap-1.5" htmlFor="kyc-selfie">
          <Camera size={15} />
          Selfie Verification (Required)
        </label>
        <input
          id="kyc-selfie"
          type="file"
          accept="image/*"
          capture="user"
          onChange={(e) => setSelfieFile(e.target.files?.[0] ?? null)}
          disabled={submitting}
          required
          className="block w-full text-xs"
        />
      </div>

      <div>
        <label className="form-label flex items-center gap-1.5" htmlFor="kyc-req">
          <FileUp size={15} />
          Requirements / Valid ID / Permit (Optional sa start)
        </label>
        <input
          id="kyc-req"
          type="file"
          accept="image/*,.pdf"
          onChange={(e) => setReqFile(e.target.files?.[0] ?? null)}
          disabled={submitting}
          className="block w-full text-xs"
        />
      </div>

      <Button type="submit" disabled={submitting}>
        {submitting ? "Nagpapasa…" : `I-submit ang ${role.toUpperCase()} Application`}
      </Button>
    </form>
  );
}
