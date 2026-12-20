import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function getCurrentUserRole(): Promise<
  "passenger" | "rider" | "seller" | "admin" | null
> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (error || !data?.role) return null;
  return data.role;
}

export async function submitCashInRequestToDb(params: {
  amount: number;
  channel: "GCash" | "Maya QR" | "Bank";
  referenceNo: string;
}) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Kailangan naka-login muna.");

  const { data, error } = await supabase
    .from("cash_in_requests")
    .insert({
      user_id: user.id,
      amount: params.amount,
      channel: params.channel,
      reference_no: params.referenceNo.trim(),
      status: "pending",
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function approveCashInAsAdmin(requestId: string) {
  const { error } = await supabase.rpc("approve_cash_in", {
    p_request_id: requestId,
  });
  if (error) throw error;
}
