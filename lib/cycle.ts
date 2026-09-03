export type Phase = "menstrual" | "follicular" | "ovulation" | "luteal";

export interface CycleSettings {
  lastPeriodStart: string; // ISO date, first day of most recent period
  avgCycleLength: number; // days, e.g. 28
  avgPeriodLength: number; // days, e.g. 5
}

export interface CycleStatus {
  cycleDay: number; // 1-indexed day within the current cycle
  phase: Phase;
  daysUntilNextPeriod: number;
  ovulationDay: number; // cycle day of predicted ovulation
  fertileWindowStart: number; // cycle day
  fertileWindowEnd: number; // cycle day
  nextPeriodDate: Date;
}

const DAY_MS = 1000 * 60 * 60 * 24;

export function daysBetween(a: Date, b: Date): number {
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / DAY_MS);
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** Computes cycle status for `today` given the user's settings. */
export function getCycleStatus(
  settings: CycleSettings,
  today: Date = new Date()
): CycleStatus {
  const start = new Date(settings.lastPeriodStart);
  const cycleLen = settings.avgCycleLength;
  const periodLen = settings.avgPeriodLength;

  const rawElapsed = daysBetween(start, today);
  const cycleDay = ((rawElapsed % cycleLen) + cycleLen) % cycleLen; // 0-indexed
  const displayDay = cycleDay + 1;

  const ovulationDay = cycleLen - 14; // luteal phase is ~14 days regardless of cycle length
  const fertileStart = Math.max(1, ovulationDay - 5);
  const fertileEnd = ovulationDay + 1;

  let phase: Phase;
  if (displayDay <= periodLen) phase = "menstrual";
  else if (displayDay < fertileStart) phase = "follicular";
  else if (displayDay <= fertileEnd) phase = "ovulation";
  else phase = "luteal";

  const cyclesElapsed = Math.floor(rawElapsed / cycleLen);
  const nextPeriodDate = addDays(start, (cyclesElapsed + 1) * cycleLen);
  const daysUntilNextPeriod = daysBetween(today, nextPeriodDate);

  return {
    cycleDay: displayDay,
    phase,
    daysUntilNextPeriod,
    ovulationDay,
    fertileWindowStart: fertileStart,
    fertileWindowEnd: fertileEnd,
    nextPeriodDate,
  };
}

export const PHASE_LABEL: Record<Phase, string> = {
  menstrual: "Period",
  follicular: "Follicular phase",
  ovulation: "Ovulation window",
  luteal: "Luteal phase",
};

export const PHASE_COLOR: Record<Phase, string> = {
  menstrual: "#C97B84",
  follicular: "#E8CFC9",
  ovulation: "#A8B89C",
  luteal: "#D9C2BD",
};

/** Given a history of period start dates, compute average cycle & period length. */
export function computeAverages(periodStarts: string[], periodLengths: number[]) {
  const dates = periodStarts
    .map((d) => new Date(d))
    .sort((a, b) => a.getTime() - b.getTime());

  const cycleLengths: number[] = [];
  for (let i = 1; i < dates.length; i++) {
    cycleLengths.push(daysBetween(dates[i - 1], dates[i]));
  }

  const avgCycle =
    cycleLengths.length > 0
      ? Math.round(cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length)
      : null;

  const avgPeriod =
    periodLengths.length > 0
      ? Math.round(
          periodLengths.reduce((a, b) => a + b, 0) / periodLengths.length
        )
      : null;

  return { avgCycle, avgPeriod, cycleLengths };
}

/** Classifies a given calendar date relative to a cycle for calendar rendering. */
export function classifyDate(
  date: Date,
  settings: CycleSettings,
  loggedPeriodDates: Set<string>
): "period" | "predicted-period" | "fertile" | "ovulation" | "none" {
  const iso = date.toISOString().slice(0, 10);
  if (loggedPeriodDates.has(iso)) return "period";

  const status = getCycleStatusForDate(settings, date);
  if (status.cycleDay <= settings.avgPeriodLength) return "predicted-period";
  if (status.cycleDay === status.ovulationDay) return "ovulation";
  if (
    status.cycleDay >= status.fertileWindowStart &&
    status.cycleDay <= status.fertileWindowEnd
  )
    return "fertile";
  return "none";
}

function getCycleStatusForDate(settings: CycleSettings, date: Date): CycleStatus {
  return getCycleStatus(settings, date);
}
