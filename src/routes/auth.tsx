import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Loader2, Mail } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/components/account-provider";
import { AppShell, PageHeading } from "@/components/app-shell";
import { BrandEmblem } from "@/components/brand";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/auth")({
  head: () =>
    pageMeta(
      "Sign in",
      "Sign in to your Ebyahetap (E-TAP) account to book, shop and access your wallet securely.",
    ),
  component: Auth,
});

function Auth() {
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const { user, refresh, signOut } = useAccount();
  const navigate = useNavigate();

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");

    const cleanEmail = email.trim().toLowerCase();
    const parsed = z.string().email().safeParse(cleanEmail);
    if (!parsed.success) {
      setError("Enter a valid email address.");
      return;
    }
    if (mode !== "reset" && password.length < 8) {
      setError("Use at least 8 characters for your password.");
      return;
    }
    if (mode === "signup" && (!consent || name.trim().length < 2)) {
      setError("Enter your name and accept the terms.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "reset") {
        const { error: failure } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: window.location.origin + "/reset-password",
        });
        if (failure) throw failure;
        setMessage("Check your email for a password reset link.");
      } else if (mode === "signup") {
        const { error: failure } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { full_name: name.trim() },
          },
        });
        if (failure) throw failure;
        setMessage("Check your email to confirm your account before signing in.");
      } else {
        const { data, error: failure } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (failure || !data.session) {
          throw failure || new Error("Invalid credentials.");
        }
        await refresh();
        await navigate({ to: "/profile" });
      }
    } catch (failure) {
      await supabase.auth.signOut();
      setError(failure instanceof Error ? failure.message : "Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function social(provider: "google" | "lovable") {
    setBusy(true);
    setError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        setError(result.error.message);
        return;
      }
      if (!result.redirected) {
        await refresh();
        await navigate({ to: "/profile" });
      }
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell>
      <div className="max-w-md mx-auto">
        <div className="flex justify-center mb-5">
          <BrandEmblem className="!w-20 !h-20" />
        </div>
        <PageHeading
          title={user ? "You’re signed in" : "Your everyday kasama"}
          subtitle={user ? (user.email ?? "Welcome back.") : "One account. More possibilities."}
        />
        {user ? (
          <div className="form-stack">
            <Button asChild>
              <Link to="/profile">Go to my profile</Link>
            </Button>
            <Button variant="outline" onClick={() => void signOut()}>
              Sign out
            </Button>
          </div>
        ) : (
          <>
            <div className="segmented mb-6">
              <Button
                variant="ghost"
                className={mode === "login" ? "selected" : ""}
                onClick={() => {
                  setMode("login");
                  setError("");
                  setMessage("");
                }}
              >
                Sign in
              </Button>
              <Button
                variant="ghost"
                className={mode === "signup" ? "selected" : ""}
                onClick={() => {
                  setMode("signup");
                  setError("");
                  setMessage("");
                }}
              >
                Create account
              </Button>
            </div>
            <form className="form-stack" onSubmit={(event) => void submit(event)}>
              {mode === "signup" && (
                <label>
                  <span className="form-label">Full name</span>
                  <input
                    className="form-control"
                    autoComplete="name"
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </label>
              )}
              <label>
                <span className="form-label">Email address</span>
                <input
                  type="email"
                  className="form-control"
                  autoComplete="email"
                  maxLength={255}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </label>
              {mode !== "reset" && (
                <label>
                  <span className="form-label">Password</span>
                  <input
                    type="password"
                    className="form-control"
                    minLength={8}
                    maxLength={128}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </label>
              )}
              {mode === "signup" && (
                <label className="flex items-start gap-2 text-xs leading-5">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                  />
                  <span>
                    I accept the{" "}
                    <Link to="/terms" className="text-primary underline">
                      Terms
                    </Link>{" "}
                    and{" "}
                    <Link to="/privacy" className="text-primary underline">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
              )}
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
              {message && (
                <p role="status" className="notice">
                  {message}
                </p>
              )}
              <Button type="submit" size="lg" disabled={busy}>
                {busy ? <Loader2 className="animate-spin" /> : <Mail />}
                {mode === "signup"
                  ? "Create my account"
                  : mode === "reset"
                    ? "Send reset link"
                    : "Sign in"}
              </Button>
            </form>
            <Button
              variant="link"
              className="w-full my-2"
              onClick={() => setMode(mode === "reset" ? "login" : "reset")}
            >
              {mode === "reset" ? "Back to sign in" : "Forgot your password?"}
            </Button>
            <div className="border-t border-border pt-5 form-stack">
              <Button
                variant="outline"
                size="lg"
                disabled={busy}
                onClick={() => void social("google")}
              >
                <GoogleLogo />
                Continue with Google
              </Button>
              <Button
                variant="outline"
                size="lg"
                disabled={busy}
                onClick={() => void social("lovable")}
              >
                <LovableMark />
                Continue with Lovable
              </Button>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

function GoogleLogo() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}
