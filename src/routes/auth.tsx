import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { LogIn, UserPlus, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/components/account-provider";
import { KycRoleOnboarding } from "@/components/kyc-role-onboarding";

export const Route = createFileRoute("/auth")({
  component: AuthRoutePage,
});

function AuthRoutePage() {
  const { user, refresh } = useAccount();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      toast.error("Ilagay ang email at password.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) throw new Error(error.message);
        await refresh();
        toast.success("Matagumpay na naka-sign in.");
      } else {
        const { error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
        });
        if (error) throw new Error(error.message);
        await refresh();
        toast.success("Nagawan ng account. Puwede ka nang mag-fill up at mag-KYC.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Hindi natuloy ang authentication.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignOut() {
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw new Error(error.message);
      await refresh();
      toast.success("Naka-sign out na.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Hindi nakapag-sign out.");
    } finally {
      setSubmitting(false);
    }
  }

  function applyBotCredentials(botEmail: string) {
    setMode("signin");
    setEmail(botEmail);
    setPassword("123456");
  }

  return (
    <main className="page-container space-y-4 p-4">
      <section className="card space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-bold">
              {user ? "Naka-Sign In na Account" : mode === "signin" ? "Sign In" : "Create Account"}
            </h1>
            <p className="text-xs opacity-80">
              {user
                ? `Naka-login bilang ${user.email ?? "User"}`
                : "Mag-sign in o gumawa ng account bago mag-fill up at mag-selfie KYC."}
            </p>
          </div>

          {user ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void handleSignOut()}
              disabled={submitting}
            >
              <LogOut size={15} className="mr-1" />
              Sign Out
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant={mode === "signin" ? "default" : "outline"}
                onClick={() => setMode("signin")}
                disabled={submitting}
              >
                <LogIn size={15} className="mr-1" />
                Sign In
              </Button>
              <Button
                type="button"
                size="sm"
                variant={mode === "signup" ? "default" : "outline"}
                onClick={() => setMode("signup")}
                disabled={submitting}
              >
                <UserPlus size={15} className="mr-1" />
                Sign Up
              </Button>
            </div>
          )}
        </div>

        {!user && (
          <>
            <form onSubmit={(e) => void handleAuth(e)} className="form-stack space-y-3">
              <div>
                <label className="form-label" htmlFor="auth-email">
                  Email Address
                </label>
                <Input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="halimbawa@gmail.com"
                  disabled={submitting}
                  required
                />
              </div>

              <div>
                <label className="form-label" htmlFor="auth-password">
                  Password
                </label>
                <Input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={submitting}
                  required
                />
              </div>

              <Button type="submit" disabled={submitting} className="w-full">
                {submitting
                  ? "Nagpoproseso…"
                  : mode === "signin"
                    ? "Sign In"
                    : "Create Account"}
              </Button>
            </form>

            <div className="pt-2 border-t space-y-2">
              <p className="text-xs font-medium opacity-80">Quick Test Accounts (Password: 123456)</p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => applyBotCredentials("hatidcostumer1@gmail.com")}
                >
                  Customer Bot
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => applyBotCredentials("hatidrider1@gmail.com")}
                >
                  Rider Bot
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => applyBotCredentials("hatidseller1@gmail.com")}
                >
                  Seller Bot
                </Button>
              </div>
            </div>
          </>
        )}
      </section>

      <section className="card">
        <KycRoleOnboarding />
      </section>
    </main>
  );
                }
