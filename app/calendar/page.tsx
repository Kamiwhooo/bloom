"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { CycleSettings, classifyDate } from "@/lib/cycle";
import Sheet from "@/components/Sheet";
import DayLogForm, { DayLogValue } from "@/components/DayLogForm";

const DOT_COLOR: Record<string, string> = {
  period: "#C97B84",
  "predicted-period": "#E8CFC9",
  ovulation: "#A8B89C",
  fertile: "#CFE0C7",
  none: "transparent",
};

export default function CalendarPage() {
  const [settings, setSettings] = useState<CycleSettings | null>(null);
  const [periodDates, setPeriodDates] = useState<Set<string>>(new Set());
  const [loggedDates, setLoggedDates] = useState<Record<string, DayLogValue>>(
    {}
  );
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d;
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const supabase = createClient();

  const load = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from("profiles")
      .select("last_period_start, avg_cycle_length, avg_period_length")
      .eq("id", user.id)
      .single();

    if (profile) {
      setSettings({
        lastPeriodStart: profile.last_period_start,
        avgCycleLength: profile.avg_cycle_length,
        avgPeriodLength: profile.avg_period_length,
      });
    }

    const { data: logs } = await supabase
      .from("daily_logs")
      .select("*")
      .eq("user_id", user.id);

    const map: Record<string, DayLogValue> = {};
    const periods = new Set<string>();
    (logs || []).forEach((l: any) => {
      map[l.log_date] = {
        date: l.log_date,
        flow: l.flow,
        mood: l.mood,
        symptoms: l.symptoms,
        note: l.note,
      };
      if (l.flow && l.flow !== "None") periods.add(l.log_date);
    });
    setLoggedDates(map);
    setPeriodDates(periods);
  };

  useEffect(() => {
    load();
  }, []);

  const monthGrid = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (Date | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    return cells;
  }, [cursor]);

  const monthLabel = cursor.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="px-6 pt-14">
      <h1 className="font-display text-2xl text-ink mb-6">Calendar</h1>

      <div className="flex items-center justify-between mb-4">
        <button
          className="tap text-ink-soft px-2"
          onClick={() =>
            setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))
          }
        >
          ‹
        </button>
        <p className="font-medium text-ink">{monthLabel}</p>
        <button
          className="tap text-ink-soft px-2"
          onClick={() =>
            setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))
          }
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-y-2 text-center">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span key={i} className="text-xs text-ink-soft">
            {d}
          </span>
        ))}
        {monthGrid.map((date, i) => {
          if (!date) return <div key={i} />;
          const iso = date.toISOString().slice(0, 10);
          const isToday = iso === new Date().toISOString().slice(0, 10);
          const category = settings
            ? classifyDate(date, settings, periodDates)
            : "none";
          const hasLog = !!loggedDates[iso];

          return (
            <button
              key={i}
              onClick={() => setSelectedDate(iso)}
              className="tap flex flex-col items-center gap-1 py-1"
            >
              <span
                className={`h-9 w-9 flex items-center justify-center rounded-full text-sm ${
                  isToday ? "border border-primary" : ""
                }`}
                style={{
                  background:
                    category === "none" ? "transparent" : DOT_COLOR[category],
                  color: category === "period" ? "#fff" : "#3A2E2E",
                }}
              >
                {date.getDate()}
              </span>
              <span
                className="h-1 w-1 rounded-full"
                style={{ background: hasLog ? "#C97B84" : "transparent" }}
              />
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex flex-col gap-2 text-sm text-ink-soft">
        <Legend color="#C97B84" label="Logged period" />
        <Legend color="#E8CFC9" label="Predicted period" />
        <Legend color="#CFE0C7" label="Fertile window" />
        <Legend color="#A8B89C" label="Predicted ovulation" />
      </div>

      {selectedDate && (
        <Sheet
          title={new Date(selectedDate).toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
          onClose={() => setSelectedDate(null)}
        >
          <DayLogForm
            initial={
              loggedDates[selectedDate] ?? {
                date: selectedDate,
                flow: "None",
                mood: null,
                symptoms: [],
                note: "",
              }
            }
            onSaved={() => {
              setSelectedDate(null);
              load();
            }}
            onCancel={() => setSelectedDate(null)}
          />
        </Sheet>
      )}
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className="h-3 w-3 rounded-full inline-block"
        style={{ background: color }}
      />
      {label}
    </div>
  );
}
