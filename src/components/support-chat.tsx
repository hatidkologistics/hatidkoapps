import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import type { UIMessage, ChatStatus } from "ai";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Button } from "@/components/ui/button";
import { BrandEmblem } from "./brand";
import { useAccount } from "./account-provider";
import { supabase } from "@/integrations/supabase/client";
import { escalateSupport } from "@/lib/support.functions";
export function SupportChat() {
  const { user } = useAccount();
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("ready");
  const [error, setError] = useState("");
  const [input, setInput] = useState("");
  const textarea = useRef<HTMLTextAreaElement>(null);
  const abort = useRef<AbortController | null>(null);
  const escalate = useServerFn(escalateSupport);
  const history = useQuery({
    queryKey: ["support", user?.id],
    enabled: !!user,
    queryFn: async () => {
      if (!user) return [];
      const rows = [];
      let offset = 0;
      for (;;) {
        const { data, error: failure } = await supabase
          .from("ai_support_messages")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at")
          .range(offset, offset + 499);
        if (failure) throw failure;
        rows.push(...data);
        if (data.length < 500) break;
        offset += 500;
      }
      return rows;
    },
  });
  useEffect(() => {
    if (history.data)
      setMessages(
        history.data.map((row) => ({
          id: row.id,
          role: row.sender === "user" ? "user" : "assistant",
          parts: [{ type: "text", text: row.message }],
        })),
      );
  }, [history.data]);
  useEffect(() => {
    textarea.current?.focus();
  }, [status]);
  useEffect(() => () => abort.current?.abort(), []);
  async function send(text: string) {
    if (!text.trim() || status === "streaming" || status === "submitted") return;
    const request = crypto.randomUUID();
    setInput("");
    setError("");
    setMessages((previous) => [
      ...previous,
      { id: request, role: "user", parts: [{ type: "text", text }] },
    ]);
    setStatus("submitted");
    textarea.current?.focus();
    const controller = new AbortController();
    abort.current = controller;
    let answer = "";
    let assistantAdded = false;
    try {
      const { data } = await supabase.auth.getSession();
      if (!data.session) throw new Error("Sign in to continue.");
      const response = await fetch("/api/support", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },
        body: JSON.stringify({ text, request }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Unable to complete your support request.");
      const reader = response.body?.getReader();
      if (!reader) throw new Error("Support stream unavailable.");
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const chunk = await reader.read();
        if (chunk.done) break;
        buffer += decoder.decode(chunk.value, { stream: true });
        let newline;
        while ((newline = buffer.indexOf("\n")) >= 0) {
          const line = buffer.slice(0, newline);
          buffer = buffer.slice(newline + 1);
          const event: unknown = JSON.parse(line);
          if (!event || typeof event !== "object" || !("type" in event)) continue;
          if (event.type === "error")
            throw new Error("Support could not complete the reply. Your message was saved.");
          if (event.type === "delta" && "text" in event && typeof event.text === "string") {
            answer += event.text;
            setStatus("streaming");
            const message: UIMessage = {
              id: request + "-assistant",
              role: "assistant",
              parts: [{ type: "text", text: answer }],
            };
            setMessages((previous) =>
              assistantAdded
                ? previous.map((item) => (item.id === message.id ? message : item))
                : [...previous, message],
            );
            assistantAdded = true;
          }
        }
      }
      setStatus("ready");
    } catch (failure) {
      if (controller.signal.aborted) {
        setStatus("ready");
        setError("Reply stopped. Your message remains saved.");
      } else {
        setError(failure instanceof Error ? failure.message : "Support is unavailable.");
        setStatus("error");
        setInput(text);
      }
    } finally {
      abort.current = null;
      textarea.current?.focus();
    }
  }
  if (!user)
    return (
      <div className="form-stack">
        <div className="flex items-center gap-3">
          <BrandEmblem />
          <p className="text-sm">Kumusta! Your everyday support kasama is here.</p>
        </div>
        <div className="notice">
          Sign in to save your conversation and get account support. Never share passwords, OTPs or
          complete ID numbers.
        </div>
        <Button asChild>
          <Link to="/auth">Sign in for support</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/help">Browse help center</Link>
        </Button>
      </div>
    );
  return (
    <div className="form-stack">
      <div className="flex items-center gap-2">
        <BrandEmblem className="!w-9 !h-9" />
        <span className="text-xs text-muted-foreground">Hatid Ko · Your support kasama</span>
      </div>
      <Conversation className="h-[320px]">
        <ConversationContent>
          {messages.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Kumusta! How can I help with your hatid today?
            </p>
          )}
          {messages.map((message) => (
            <Message key={message.id} from={message.role}>
              <MessageContent
                className={
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-transparent text-foreground"
                }
              >
                {message.parts.map((part, i) =>
                  part.type === "text" ? (
                    <MessageResponse key={i}>{part.text}</MessageResponse>
                  ) : null,
                )}
              </MessageContent>
            </Message>
          ))}
          {status === "submitted" && <Shimmer>Thinking…</Shimmer>}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      {error && (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
      <PromptInput onSubmit={({ text }) => send(text)}>
        <PromptInputTextarea
          ref={textarea}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask your Hatid Ko kasama…"
          maxLength={3000}
        />
        <PromptInputFooter className="justify-end">
          <PromptInputSubmit
            status={status}
            disabled={!input.trim() && status === "ready"}
            onStop={() => abort.current?.abort()}
          />
        </PromptInputFooter>
      </PromptInput>
      <Button
        variant="outline"
        onClick={async () => {
          try {
            await escalate();
            setError("Your conversation has been sent to platform management.");
          } catch {
            setError("Unable to escalate. Please try again.");
          }
        }}
      >
        Talk to Admin / Escalate Ticket
      </Button>
    </div>
  );
}
