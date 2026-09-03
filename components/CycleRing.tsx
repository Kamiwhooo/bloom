"use client";

import { CycleStatus, PHASE_COLOR, PHASE_LABEL } from "@/lib/cycle";

export default function CycleRing({
  status,
  cycleLength,
}: {
  status: CycleStatus;
  cycleLength: number;
}) {
  const size = 260;
  const stroke = 14;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;

  const progress = status.cycleDay / cycleLength;
  const dash = circumference * progress;

  return (
    <div className="relative flex items-center justify-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="#F0E2DE"
          strokeWidth={stroke}
        />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={PHASE_COLOR[status.phase]}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-display text-6xl leading-none text-ink">
          {status.cycleDay}
        </span>
        <span className="text-xs text-ink-soft mt-1 tracking-wide">
          cycle day
        </span>
        <span className="mt-3 text-sm font-medium text-primary-dark">
          {PHASE_LABEL[status.phase]}
        </span>
      </div>
    </div>
  );
}
