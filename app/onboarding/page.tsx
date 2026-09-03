"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function OnboardingPage() {
  const [name, setName] = useState("");
  const [lastPeriodStart, setLastPeriodStart] = useState("");
  const [avgCycleLength, setAvgCycleLength] = useState(28);
  const [avgPeriodLength, setAvgPeriodLength] = useState(5);
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    // If already onboarded, skip straight to dashboard.
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("profiles")
        .select("onboarded")
        .eq("id", user.id)
        .single();
      if (data?.onboarded) router.replace("/");
    })();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSaving(false);
      return;
    }

    await supabase.from("profiles").upsert({
      id: user.id,
      name,
      avg_cycle_length: avgCycleLength,
      avg_period_length: avgPeriodLength,
      last_period_start: lastPeriodStart,
      onboarded: true,
    });

    await supabase.from("periods").insert({
      user_id: user.id,
      start_date: lastPeriodStart,
    });

    setSaving(false);
    router.push("/");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col justify-center px-8">
      <h1 className="font-display text-3xl text-ink mb-1">Let's set up</h1>
      <p className="text-ink-soft text-sm mb-8">
        This helps Bloom predict your cycle. You can change it later.
      </p>

      <form onSubmit={submit} className="flex flex-col gap-5">
        <div>
          <label className="text-sm text-ink-soft mb-1 block">
            What should we call you?
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-ink"
            placeholder="Your name"
          />
        </div>

        <div>
          <label className="text-sm text-ink-soft mb-1 block">
            First day of your last period
          </label>
          <input
            type="date"
            required
            value={lastPeriodStart}
            onChange={(e) => setLastPeriodStart(e.target.value)}
            max={new Date().toISOString().slice(0, 10)}
            className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-ink"
          />
        </div>

        <div>
          <label className="text-sm text-ink-soft mb-1 block">
            Average cycle length: {avgCycleLength} days
          </label>
          <input
            type="range"
            min={21}
            max={40}
            value={avgCycleLength}
            onChange={(e) => setAvgCycleLength(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>

        <div>
          <label className="text-sm text-ink-soft mb-1 block">
            Average period length: {avgPeriodLength} days
          </label>
          <input
            type="range"
            min={2}
            max={10}
            value={avgPeriodLength}
            onChange={(e) => setAvgPeriodLength(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="tap mt-3 rounded-xl bg-primary py-3.5 text-white font-medium disabled:opacity-60"
        >
          {saving ? "Saving..." : "Start tracking"}
        </button>
      </form>
    </div>
  );
}
