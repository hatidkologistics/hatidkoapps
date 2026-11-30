import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { streamResponse, GatewayError, type ResponsesInputItem } from "@lovable.dev/ai-gateway";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
export const Route = createFileRoute("/api/support")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const auth = request.headers.get("authorization");
        if (!auth?.startsWith("Bearer "))
          return Response.json({ error: "Sign in required" }, { status: 401 });
        const url = process.env["SUPABASE_URL"];
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        if (!url || !key)
          return Response.json({ error: "Support is unavailable" }, { status: 503 });
        const client = createClient<Database>(url, key, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: {
            headers: { Authorization: auth },
            fetch: (input, init) => {
              const headers = new Headers(init?.headers);
              headers.set("apikey", key);
              return fetch(input, { ...init, headers });
            },
          },
        });
        const { data: identity, error: authError } = await client.auth.getUser(auth.slice(7));
        if (authError || !identity.user)
          return Response.json({ error: "Sign in required" }, { status: 401 });
        const parsed = z
          .object({ text: z.string().trim().min(1).max(3000), request: z.uuid() })
          .safeParse(await request.json().catch(() => null));
        if (!parsed.success)
          return Response.json(
            { error: "Enter a message under 3,000 characters" },
            { status: 400 },
          );
        const userId = identity.user.id;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: prior, error: priorError } = await client
          .from("ai_support_messages")
          .select("*")
          .eq("user_id", userId)
          .eq("request_key", parsed.data.request);
        if (priorError)
          return Response.json({ error: "Unable to check your request" }, { status: 500 });
        if (prior?.length)
          return Response.json(
            { error: "This message was already submitted. Reload to see its saved status." },
            { status: 409 },
          );
        const history: ResponsesInputItem[] = [];
        let offset = 0;
        for (;;) {
          const { data: rows, error } = await client
            .from("ai_support_messages")
            .select("sender,message")
            .eq("user_id", userId)
            .order("created_at", { ascending: true })
            .range(offset, offset + 499);
          if (error)
            return Response.json({ error: "Unable to load support history" }, { status: 500 });
          for (const row of rows ?? [])
            history.push({
              role: row.sender === "user" ? "user" : "assistant",
              content: row.message,
            });
          if ((rows?.length ?? 0) < 500) break;
          offset += 500;
        }
        const saved = await supabaseAdmin.from("ai_support_messages").insert({
          user_id: userId,
          sender: "user",
          message: parsed.data.text,
          request_key: parsed.data.request,
        });
        if (saved.error)
          return Response.json({ error: "Unable to save your message" }, { status: 500 });
        history.push({ role: "user", content: parsed.data.text });
        const { data: settings } = await client
          .from("platform_settings")
          .select("*")
          .eq("id", 1)
          .single();
        const encoder = new TextEncoder();
        const body = new ReadableStream<Uint8Array>({
          async start(controller) {
            let text = "";
            let completed = false;
            function send(event: object) {
              controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
            }
            try {
              const response = await streamResponse(
                {
                  model: "openai/gpt-6-astra",
                  input: history,
                  instructions: `You are Hatid Ko customer support, a helpful Philippine delivery and marketplace assistant. Reply in the user's language, Tagalog, Taglish or English. Be concise and accurate. Never claim to move money, book a ride, approve identity, change an account or resolve an investigation. Never ask for full IDs, passwords, OTPs or PINs. Explain Express bookings, multi-stops, Mart, Pitaka cash-in/out (minimum ₱100), rider COD wallet minimum ₱50, signed rider contract, privacy consent, frozen/banned appeals, ratings and badges. Normal rider commissions: direct 8%, referred 9%; holiday direct 11%, referred 12%. Fare holiday add-on 3%. Loans have 10% interest, 15/45 days, require permits and owner approval; unavailable when disabled. Owner identity is Hatid Ko Platform Management. Current settings: ${JSON.stringify(settings)}. Direct account-specific issues to Talk to Admin. Do not provide legal or financial advice.`,
                },
                { signal: request.signal },
              );
              for await (const event of response) {
                if (event.type === "response.output_text.delta") {
                  text += event.delta;
                  send({ type: "delta", text: event.delta });
                }
                if (event.type === "response.completed") completed = true;
                if (event.type === "response.incomplete") throw new Error("Response incomplete");
              }
              if (!completed || !text) throw new Error("No complete support response");
              const result = await supabaseAdmin.from("ai_support_messages").insert({
                user_id: userId,
                sender: "assistant",
                message: text,
                request_key: parsed.data.request,
              });
              if (result.error) throw new Error("Response could not be saved");
              send({ type: "done" });
            } catch (error) {
              if (error instanceof GatewayError)
                console.error("Support gateway error", { code: error.code, ids: error.ids });
              send({
                type: "error",
                message:
                  "Support could not complete this reply. Your message is saved; try again or talk to admin.",
              });
            } finally {
              controller.close();
            }
          },
        });
        return new Response(body, {
          headers: { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" },
        });
      },
    },
  },
});
