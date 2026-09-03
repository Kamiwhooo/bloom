"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { DropletIcon } from "@/components/icons";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
    }

    router.push("/onboarding");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col justify-center px-8">
      <div className="flex flex-col items-center mb-10">
        <DropletIcon color="#C97B84" />
        <h1 className="font-display text-3xl mt-3 text-ink">Bloom</h1>
        <p className="text-ink-soft text-sm mt-1">
          A calm space to track your cycle
        </p>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <div>
          <label className="text-sm text-ink-soft mb-1 block">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-ink"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="text-sm text-ink-soft mb-1 block">Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-ink"
            placeholder="At least 6 characters"
          />
        </div>

        {error && <p className="text-sm text-primary-dark">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="tap mt-2 rounded-xl bg-primary py-3.5 text-white font-medium disabled:opacity-60"
        >
          {loading
            ? "Please wait..."
            : mode === "login"
            ? "Log in"
            : "Create account"}
        </button>
      </form>

      <button
        onClick={() => setMode(mode === "login" ? "signup" : "login")}
        className="tap mt-6 text-sm text-ink-soft text-center"
      >
        {mode === "login"
          ? "New here? Create an account"
          : "Already have an account? Log in"}
      </button>
    </div>
  );
}
