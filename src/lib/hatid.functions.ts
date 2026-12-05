import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
const stop = z.object({
  name: z.string().trim().min(2).max(100),
  address: z.string().trim().min(5).max(300),
  contact: z.string().max(20),
  notes: z.string().max(500),
});
export const bookDelivery = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        vehicle: z.string(),
        pickup: z.string().trim().min(5).max(300),
        stops: z.array(stop).min(1).max(10),
        payment: z.enum(["Wallet", "COD"]),
        request: z.uuid(),
        service: z.string().max(60),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const result = await context.supabase.rpc("create_booking", {
      p_vehicle: data.vehicle,
      p_pickup: data.pickup,
      p_stops: data.stops,
      p_payment: data.payment,
      p_request: data.request,
      p_service: data.service,
    });
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });
export const walletRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        type: z.enum(["deposit", "withdrawal"]),
        amount: z.number().positive().max(100000),
        channel: z.enum(["AUB", "GCash", "Maya", "Merchant QR"]),
        reference: z.string().trim().min(3).max(120),
        request: z.uuid(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const result = await context.supabase.rpc("request_wallet_action", {
      p_type: data.type,
      p_amount: data.amount,
      p_channel: data.channel,
      p_reference: data.reference,
      p_request: data.request,
    });
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });

export const setSuperAdminBudget = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        newBudget: z.number().min(0).max(99999999999.99),
        notes: z.string().trim().max(300).default(""),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const result = await context.supabase.rpc("set_super_admin_budget", {
      p_new_budget: data.newBudget,
      p_notes: data.notes,
    });
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });

export const getBudgetStockStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const result = await context.supabase.rpc("get_budget_stock_status");
    if (result.error) throw new Error(result.error.message);
    return result.data as {
      balance: number;
      target_stock: number;
      low_stock_threshold: number;
      critical_threshold: number;
      monitoring_enabled: boolean;
      status: "healthy" | "low_stock" | "critical" | "disabled";
      updated_at: string;
    };
  });

export const configureBudgetStockMonitoring = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        targetStock: z.number().min(0),
        lowStockThreshold: z.number().min(0),
        criticalThreshold: z.number().min(0),
        monitoringEnabled: z.boolean(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const result = await context.supabase.rpc("configure_budget_stock_monitoring", {
      p_target_stock: data.targetStock,
      p_low_stock_threshold: data.lowStockThreshold,
      p_critical_threshold: data.criticalThreshold,
      p_monitoring_enabled: data.monitoringEnabled,
    });
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });

export const transferBudgetToUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        targetUserId: z.uuid(),
        amount: z.number().positive().max(10000000),
        referenceCode: z.string().trim().min(3).max(120),
        notes: z.string().trim().max(300).default(""),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const result = await context.supabase.rpc("transfer_budget_to_user", {
      p_target_user_id: data.targetUserId,
      p_amount: data.amount,
      p_reference_code: data.referenceCode,
      p_notes: data.notes,
    });
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });

export const reviewWalletRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        transactionId: z.uuid(),
        action: z.enum(["approve", "reject"]),
        notes: z.string().trim().min(3).max(3000),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const result = await context.supabase.rpc("admin_review", {
      p_kind: "wallet",
      p_id: data.transactionId,
      p_action: data.action,
      p_notes: data.notes,
      p_hold_days: 0,
    });
    if (result.error) throw new Error(result.error.message);
    return true;
  });

// The cash-in QR sits in private storage; signed-in users get a short-lived link instead of direct storage access.
export const getCashInQr = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin
      .from("platform_settings")
      .select("admin_payment_qr")
      .eq("id", 1)
      .maybeSingle();
    const path = data?.admin_payment_qr;
    if (!path || !path.startsWith("qr/")) return { url: null };
    const signed = await supabaseAdmin.storage.from("wallet-proofs").createSignedUrl(path, 600);
    return { url: signed.data?.signedUrl ?? null };
  });
