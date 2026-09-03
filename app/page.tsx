"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getCycleStatus, CycleSettings } from "@/lib/cycle";
import CycleRing from "@/components/CycleRing";
import Sheet from "@/components/Sheet";
import DayLogForm, { DayLogValue } from "@/components/DayLogForm";
import { PlusIcon } from "@/components/icons";

const todayISO = () => new Date().toISOString().slice(0, 10);

export default function DashboardPage() {
  const [settings, setSettings] = useState<CycleSettings | null>(null);
  const [name, setName] = useState("");
  const [todayLog, setTodayLog] = useState<DayLogValue | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  const load = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (!profile?.onboarded) {
      router.replace("/onboarding");
      return;
    }

    setName(profile.name || "");
    setSettings({
      lastPeriodStart: profile.last_period_start,
      avgCycleLength: profile.avg_cycle_length,
      avgPeriodLength: profile.avg_period_length,
    });

    const { data: log } = await supabase
      .from("daily_logs")
      .select("*")
      .eq("user_id", user.id)
      .eq("log_date", todayISO())
      .maybeSingle();

    if (log) {
      setTodayLog({
        date: log.log_date,
        flow: log.flow,
        mood: log.mood,
        symptoms: log.symptoms,
        note: log.note,
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading || !settings) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-ink-soft text-sm">Loading...</p>
      </div>
    );
  }

  const status = getCycleStatus(settings);

  return (
    <div className="px-6 pt-14">
      <p className="text-ink-soft text-sm">
        {new Date().toLocaleDateString(undefined, {
          weekday: "long",
          month: "long",
          day: "numeric",
        })}
      </p>
      <h1 className="font-display text-2xl text-ink mt-1">
        Hi{name ? `, ${name}` : ""}
      </h1>

      <div className="mt-10 flex justify-center">
        <CycleRing status={status} cycleLength={settings.avgCycleLength} />
      </div>

      <div className="mt-10 rounded-card bg-surface border border-line p-5">
        <p className="text-sm text-ink-soft">
          {status.daysUntilNextPeriod <= 0
            ? "Your period may start today"
            : `${status.daysUntilNextPeriod} day${
                status.daysUntilNextPeriod === 1 ? "" : "s"
              } until your next period`}
        </p>
        <p className="text-sm text-ink-soft mt-1">
          Predicted:{" "}
          {status.nextPeriodDate.toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          })}
        </p>
      </div>

      <button
        onClick={() => setSheetOpen(true)}
        className="tap mt-6 w-full flex items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-white font-medium"
      >
        <PlusIcon />
        {todayLog ? "Edit today's log" : "Log today"}
      </button>

      {sheetOpen && (
        <Sheet title="Today" onClose={() => setSheetOpen(false)}>
          <DayLogForm
            initial={
              todayLog ?? {
                date: todayISO(),
                flow: "None",
                mood: null,
                symptoms: [],
                note: "",
              }
            }
            onSaved={(v) => {
              setTodayLog(v);
              setSheetOpen(false);
            }}
            onCancel={() => setSheetOpen(false)}
          />
        </Sheet>
      )}
    </div>
  );
}
