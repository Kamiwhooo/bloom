"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { computeAverages, daysBetween } from "@/lib/cycle";
import MoodSparkline from "@/components/MoodSparkline";

export default function InsightsPage() {
  const [avgCycle, setAvgCycle] = useState<number | null>(null);
  const [avgPeriod, setAvgPeriod] = useState<number | null>(null);
  const [cycleLengths, setCycleLengths] = useState<number[]>([]);
  const [periodCount, setPeriodCount] = useState(0);
  const [moodPoints, setMoodPoints] = useState<
    { date: string; mood: number }[]
  >([]);
  const supabase = createClient();

  useEffect(() => {
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: periods } = await supabase
        .from("periods")
        .select("start_date")
        .eq("user_id", user.id)
        .order("start_date", { ascending: true });

      const starts = (periods || []).map((p) => p.start_date as string);
      setPeriodCount(starts.length);

      const { data: profile } = await supabase
        .from("profiles")
        .select("avg_cycle_length, avg_period_length")
        .eq("id", user.id)
        .single();

      const { avgCycle: computedCycle, cycleLengths } = computeAverages(
        starts,
        []
      );
      setAvgCycle(computedCycle ?? profile?.avg_cycle_length ?? null);
      setAvgPeriod(profile?.avg_period_length ?? null);
      setCycleLengths(cycleLengths);

      const since = new Date();
      since.setDate(since.getDate() - 30);
      const { data: logs } = await supabase
        .from("daily_logs")
        .select("log_date, mood")
        .eq("user_id", user.id)
        .gte("log_date", since.toISOString().slice(0, 10))
        .not("mood", "is", null)
        .order("log_date", { ascending: true });

      setMoodPoints(
        (logs || []).map((l: any) => ({ date: l.log_date, mood: l.mood }))
      );
    })();
  }, []);

  return (
    <div className="px-6 pt-14 pb-6">
      <h1 className="font-display text-2xl text-ink mb-6">Insights</h1>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <StatCard label="Avg. cycle length" value={avgCycle ? `${avgCycle}d` : "—"} />
        <StatCard label="Avg. period length" value={avgPeriod ? `${avgPeriod}d` : "—"} />
      </div>

      <div className="rounded-card bg-surface border border-line p-5 mb-6">
        <p className="text-sm font-medium text-ink mb-3">
          Mood, last 30 days
        </p>
        <MoodSparkline points={moodPoints} />
      </div>

      <div className="rounded-card bg-surface border border-line p-5">
        <p className="text-sm font-medium text-ink mb-3">Cycle history</p>
        {cycleLengths.length === 0 ? (
          <p className="text-sm text-ink-soft">
            Log a couple more periods to see your cycle history here.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {cycleLengths
              .slice()
              .reverse()
              .map((len, i) => (
                <li
                  key={i}
                  className="flex justify-between text-sm text-ink-soft border-b border-line last:border-0 pb-2"
                >
                  <span>Cycle {cycleLengths.length - i}</span>
                  <span className="text-ink font-medium">{len} days</span>
                </li>
              ))}
          </ul>
        )}
        <p className="text-xs text-ink-soft mt-3">
          {periodCount} period{periodCount === 1 ? "" : "s"} logged
        </p>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card bg-surface border border-line p-5">
      <p className="font-display text-3xl text-ink">{value}</p>
      <p className="text-xs text-ink-soft mt-1">{label}</p>
    </div>
  );
}
