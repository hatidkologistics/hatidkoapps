import { createFileRoute } from "@tanstack/react-router";

// Serve bytes for listed products only; private storage addresses never reach the browser.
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
        const image = await supabaseAdmin.storage
          .from("mart-products")
          .download(product.image_url);
        if (image.error || !["image/jpeg", "image/png", "image/webp"].includes(image.data.type))
          return missing;
        return new Response(image.data, {
          headers: {
            "Content-Type": image.data.type,
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
