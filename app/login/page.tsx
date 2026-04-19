"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [magicSent, setMagicSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createClient();

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
      else router.replace("/campaigns");
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setError(error.message);
      else setMagicSent(true);
    }

    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-0)" }}>
      <div
        className="w-full max-w-sm rounded-lg p-8 flex flex-col gap-6"
        style={{ background: "var(--bg-1)", border: "1px solid var(--bg-3)" }}
      >
        {/* Brand */}
        <div className="flex flex-col gap-1">
          <span className="font-serif text-2xl" style={{ color: "var(--accent)" }}>
            DM Copilot
          </span>
          <span className="text-sm" style={{ color: "var(--ink-2)" }}>
            {mode === "signin" ? "Sign in to your campaign" : "Create your account"}
          </span>
        </div>

        {magicSent ? (
          <p className="text-sm" style={{ color: "var(--ok)" }}>
            Check your email to confirm your account, then sign in.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-mono uppercase tracking-wide" style={{ color: "var(--ink-3)" }}>
                Email
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded px-3 py-2 text-sm outline-none focus:ring-1"
                style={{
                  background: "var(--bg-2)",
                  color: "var(--ink-0)",
                  border: "1px solid var(--bg-3)",
                }}
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-mono uppercase tracking-wide" style={{ color: "var(--ink-3)" }}>
                Password
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded px-3 py-2 text-sm outline-none focus:ring-1"
                style={{
                  background: "var(--bg-2)",
                  color: "var(--ink-0)",
                  border: "1px solid var(--bg-3)",
                }}
              />
            </label>

            {error && (
              <p className="text-xs" style={{ color: "var(--bad)" }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="rounded px-4 py-2 text-sm font-medium transition-opacity disabled:opacity-50"
              style={{ background: "var(--accent)", color: "var(--bg-0)" }}
            >
              {loading ? "…" : mode === "signin" ? "Sign in" : "Create account"}
            </button>
          </form>
        )}

        <button
          onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(null); }}
          className="text-xs self-center"
          style={{ color: "var(--ink-3)" }}
        >
          {mode === "signin" ? "No account? Sign up" : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
}
