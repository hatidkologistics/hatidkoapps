import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
export const escalateSupport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("ai_support_messages")
      .update({ escalated_to_admin: true })
      .eq("user_id", context.userId);
    if (error) throw new Error("Unable to escalate your conversation.");
    return { success: true };
  });
