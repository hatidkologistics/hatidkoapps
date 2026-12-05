import { createFileRoute } from "@tanstack/react-router";

// Product photos live in a private bucket; this serves a short-lived link for listed products only.
export const Route = createFileRoute("/api/product-image/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const missing = new Response("Not found", { status: 404 });
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(params.id))
          return missing;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: product } = await supabaseAdmin
          .from("mart_products")
          .select("image_url,stock,seller_id")
          .eq("id", params.id)
          .maybeSingle();
        if (!product || !product.image_url || product.stock <= 0) return missing;
        const { data: seller } = await supabaseAdmin
          .from("profiles")
          .select("kyc_status")
          .eq("id", product.seller_id)
          .maybeSingle();
        if (!seller || seller.kyc_status === "frozen" || seller.kyc_status === "banned")
          return missing;
        const signed = await supabaseAdmin.storage
          .from("mart-products")
          .createSignedUrl(product.image_url, 3600);
        if (signed.error) return missing;
        return new Response(null, {
          status: 302,
          headers: { Location: signed.data.signedUrl, "Cache-Control": "public, max-age=1800" },
        });
      },
    },
  },
});
