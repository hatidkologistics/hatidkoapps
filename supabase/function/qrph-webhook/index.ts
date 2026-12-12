import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const webhookSecret = Deno.env.get("QRPH_WEBHOOK_SECRET") ?? "";

    // Opsyonal pero recommended: i-verify ang secret header mula sa gateway/proxy
    if (webhookSecret) {
      const incomingSecret = req.headers.get("x-webhook-secret");
      if (incomingSecret !== webhookSecret) {
        return new Response(JSON.stringify({ error: "Unauthorized webhook" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    const payload = await req.json();

    // I-adapt ang fields ayon sa payload ng iyong payment gateway / webhook sender
    const status = String(payload?.status ?? payload?.data?.attributes?.status ?? "").toLowerCase();
    const externalRef = String(
      payload?.reference_id ?? payload?.id ?? payload?.data?.id ?? ""
    ).trim();
    const userId = String(
      payload?.user_id ?? payload?.metadata?.user_id ?? payload?.data?.attributes?.metadata?.user_id ?? ""
    ).trim();
    const rawAmount = Number(
      payload?.amount ?? payload?.data?.attributes?.amount ?? 0
    );

    // Kung naka-centavos ang gateway (hal. PayMongo), i-divide sa 100 kung may flag na is_centavos: true
    const amount = payload?.is_centavos ? rawAmount / 100 : rawAmount;

    if (!["paid", "succeeded", "settled", "completed"].includes(status)) {
      return new Response(JSON.stringify({ ignored: true, status }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (!externalRef || !userId || !amount || amount <= 0) {
      return new Response(
        JSON.stringify({ error: "Missing or invalid externalRef, userId, or amount" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const { data, error } = await supabase.rpc("credit_wallet_from_qrph", {
      p_external_ref: externalRef,
      p_user_id: userId,
      p_amount: amount,
    });

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true, result: data }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Unexpected error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
