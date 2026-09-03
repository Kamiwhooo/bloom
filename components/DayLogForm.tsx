"use client";

import { useState } from "react";
import MoodPicker from "./MoodPicker";
import { SYMPTOMS, FLOW_LEVELS } from "@/lib/symptoms";
import { createClient } from "@/lib/supabase/client";

export interface DayLogValue {
  date: string; // ISO yyyy-mm-dd
  flow: (typeof FLOW_LEVELS)[number];
  mood: number | null;
  symptoms: string[];
  note: string;
}

export default function DayLogForm({
  initial,
  onSaved,
  onCancel,
}: {
  initial: DayLogValue;
  onSaved: (value: DayLogValue) => void;
  onCancel?: () => void;
}) {
  const [value, setValue] = useState<DayLogValue>(initial);
  const [saving, setSaving] = useState(false);
  const supabase = createClient();

  const toggleSymptom = (s: string) => {
    setValue((v) => ({
      ...v,
      symptoms: v.symptoms.includes(s)
        ? v.symptoms.filter((x) => x !== s)
        : [...v.symptoms, s],
    }));
  };

  const save = async () => {
    setSaving(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSaving(false);
      return;
    }
    await supabase.from("daily_logs").upsert(
      {
        user_id: user.id,
        log_date: value.date,
        flow: value.flow,
        mood: value.mood,
        symptoms: value.symptoms,
        note: value.note,
      },
      { onConflict: "user_id,log_date" }
    );
    setSaving(false);
    onSaved(value);
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-sm font-medium text-ink mb-2">Flow</p>
        <div className="flex gap-2">
          {FLOW_LEVELS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setValue((v) => ({ ...v, flow: f }))}
              className={`tap flex-1 rounded-xl py-2 text-sm border ${
                value.flow === f
                  ? "bg-primary text-white border-primary"
                  : "border-line text-ink-soft"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-ink mb-2">Mood</p>
        <MoodPicker
          value={value.mood}
          onChange={(m) => setValue((v) => ({ ...v, mood: m }))}
        />
      </div>

      <div>
        <p className="text-sm font-medium text-ink mb-2">Symptoms</p>
        <div className="flex flex-wrap gap-2">
          {SYMPTOMS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggleSymptom(s)}
              className={`tap rounded-full px-3 py-1.5 text-sm border ${
                value.symptoms.includes(s)
                  ? "bg-sage text-white border-sage"
                  : "border-line text-ink-soft"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-ink mb-2">Note</p>
        <textarea
          value={value.note}
          onChange={(e) => setValue((v) => ({ ...v, note: e.target.value }))}
          placeholder="Anything worth remembering about today"
          rows={3}
          className="w-full rounded-xl border border-line bg-surface p-3 text-sm text-ink placeholder:text-ink-soft/70 resize-none"
        />
      </div>

      <div className="flex gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="tap flex-1 rounded-xl border border-line py-3 text-sm font-medium text-ink-soft"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="tap flex-1 rounded-xl bg-primary py-3 text-sm font-medium text-white disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save entry"}
        </button>
      </div>
    </div>
  );
}
