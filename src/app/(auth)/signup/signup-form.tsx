"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Music2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { LinkPreviewCard } from "@/components/link-preview-card";
import type { LinkPreview } from "@/lib/link-preview";

export function SignupForm({ next, preview }: { next: string | null; preview: LinkPreview | null }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);

  const loginUrl = `/login${next ? `?next=${encodeURIComponent(next)}` : ""}`;
  const confirmRedirect = `${typeof window !== "undefined" ? window.location.origin : ""}${loginUrl}`;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (username.length < 3) {
      setError("Username must be at least 3 characters");
      setLoading(false);
      return;
    }

    if (!agreedToTerms) {
      setError("You must agree to the Terms of Service to continue.");
      setLoading(false);
      return;
    }

    const supabase = createClient();

    const { data: existingUsername } = await supabase
      .from("profiles")
      .select("id")
      .eq("username_lower", username.toLowerCase())
      .maybeSingle();
    if (existingUsername) {
      setError("That username is taken — try another.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username },
        emailRedirectTo: confirmRedirect,
      },
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("rate limit") || msg.includes("email rate")) {
        setError("Too many sign-up attempts right now. Please wait a few minutes and try again.");
      } else if (msg.includes("already registered") || msg.includes("user already exists")) {
        setError("An account with this email already exists. Try signing in instead.");
      } else if (msg.includes("database error")) {
        setError("That username is taken — try another.");
      } else {
        setError(error.message);
      }
      setLoading(false);
    } else if (!data.session) {
      // Email confirmation is required — no session yet, so /feed would just bounce to /login.
      setConfirmationSent(true);
      setLoading(false);
    } else {
      if (preview && data.user && data.user.id !== preview.userId) {
        await supabase.from("follows").insert({ follower_id: data.user.id, following_id: preview.userId });
      }
      router.push(next ?? "/feed");
      router.refresh();
    }
  }

  async function handleResend() {
    setResending(true);
    const supabase = createClient();
    await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: confirmRedirect },
    });
    setResending(false);
    setResent(true);
  }

  if (confirmationSent) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4 bg-background">
        <div className="w-full max-w-sm space-y-6 text-center">
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
            <Mail className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Confirmation email sent</h1>
            <p className="text-muted-foreground mt-2 text-sm">
              Check <span className="font-medium text-foreground">{email}</span> for a link to
              activate your account.
            </p>
            <p className="text-muted-foreground mt-1 text-sm">
              Remember to check your spam folder.
            </p>
          </div>
          <button
            onClick={handleResend}
            disabled={resending || resent}
            className="text-sm text-primary font-medium hover:underline disabled:opacity-50 disabled:no-underline"
          >
            {resent ? "Email resent" : resending ? "Resending…" : "Didn't get it? Resend email"}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Music2 className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">SOTD</span>
          </Link>
          <h1 className="text-2xl font-bold">Create an account</h1>
          <p className="text-muted-foreground mt-1 text-sm">Start sharing your daily song</p>
        </div>

        {preview && <LinkPreviewCard preview={preview} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium block mb-1.5" htmlFor="username">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value.replace(/[^A-Za-z0-9]/g, ""))}
              required
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="yourname"
              maxLength={30}
            />
          </div>

          <div>
            <label className="text-sm font-medium block mb-1.5" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="text-sm font-medium block mb-1.5" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Min. 8 characters"
            />
          </div>

          <label className="flex items-start gap-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              I agree to the{" "}
              <Link href="/terms" target="_blank" className="text-primary hover:underline">
                Terms of Service
              </Link>
            </span>
          </label>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !agreedToTerms}
            className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href={loginUrl} className="text-primary font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
