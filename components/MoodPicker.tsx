"use client";

export const MOODS = [
  { value: 1, label: "Low", emoji: "\u{1F62B}" },
  { value: 2, label: "Down", emoji: "\u{1F615}" },
  { value: 3, label: "Okay", emoji: "\u{1F642}" },
  { value: 4, label: "Good", emoji: "\u{1F60A}" },
  { value: 5, label: "Great", emoji: "\u{1F60D}" },
] as const;

export default function MoodPicker({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex justify-between">
      {MOODS.map((m) => (
        <button
          key={m.value}
          type="button"
          onClick={() => onChange(m.value)}
          className={`tap flex flex-col items-center gap-1 rounded-2xl px-3 py-2 ${
            value === m.value ? "bg-muted" : ""
          }`}
        >
          <span className="text-2xl">{m.emoji}</span>
          <span className="text-[11px] text-ink-soft">{m.label}</span>
        </button>
      ))}
    </div>
  );
}
