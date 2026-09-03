"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SettingsPage() {
  const [name, setName] = useState("");
  const [avgCycleLength, setAvgCycleLength] = useState(28);
  const [avgPeriodLength, setAvgPeriodLength] = useState(5);
  const [email, setEmail] = useState("");
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      setEmail(user.email ?? "");

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();
      if (profile) {
        setName(profile.name || "");
        setAvgCycleLength(profile.avg_cycle_length);
        setAvgPeriodLength(profile.avg_period_length);
      }
    })();
  }, []);

  const save = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    await supabase
      .from("profiles")
      .update({
        name,
        avg_cycle_length: avgCycleLength,
        avg_period_length: avgPeriodLength,
      })
      .eq("id", user.id);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const deleteAllData = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("daily_logs").delete().eq("user_id", user.id);
    await supabase.from("periods").delete().eq("user_id", user.id);
    await supabase
      .from("profiles")
      .update({ onboarded: false, last_period_start: null })
      .eq("id", user.id);
    router.push("/onboarding");
  };

  return (
    <div className="px-6 pt-14 pb-6">
      <h1 className="font-display text-2xl text-ink mb-6">Settings</h1>

      <div className="flex flex-col gap-5">
        <div>
          <label className="text-sm text-ink-soft mb-1 block">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-ink"
          />
        </div>

        <div>
          <label className="text-sm text-ink-soft mb-1 block">Email</label>
          <p className="w-full rounded-xl bg-muted/40 px-4 py-3 text-ink-soft text-sm">
            {email}
          </p>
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
          onClick={save}
          className="tap rounded-xl bg-primary py-3.5 text-white font-medium"
        >
          {saved ? "Saved" : "Save changes"}
        </button>

        <button
          onClick={logout}
          className="tap rounded-xl border border-line py-3.5 text-ink font-medium mt-4"
        >
          Log out
        </button>

        {!confirmDelete ? (
          <button
            onClick={() => setConfirmDelete(true)}
            className="tap text-sm text-primary-dark mt-2"
          >
            Delete all my data
          </button>
        ) : (
          <div className="rounded-card border border-primary/40 p-4 mt-2">
            <p className="text-sm text-ink mb-3">
              This permanently deletes your logs and period history. This
              can't be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(false)}
                className="tap flex-1 rounded-xl border border-line py-2.5 text-sm text-ink-soft"
              >
                Keep my data
              </button>
              <button
                onClick={deleteAllData}
                className="tap flex-1 rounded-xl bg-primary py-2.5 text-sm text-white font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
