"use client";

export default function MoodSparkline({
  points,
}: {
  points: { date: string; mood: number }[];
}) {
  if (points.length < 2) {
    return (
      <p className="text-sm text-ink-soft">
        Log your mood on a few more days to see a trend.
      </p>
    );
  }

  const width = 320;
  const height = 90;
  const padding = 10;
  const maxMood = 5;
  const minMood = 1;

  const stepX = (width - padding * 2) / (points.length - 1);
  const coords = points.map((p, i) => {
    const x = padding + i * stepX;
    const y =
      height -
      padding -
      ((p.mood - minMood) / (maxMood - minMood)) * (height - padding * 2);
    return `${x},${y}`;
  });

  const path = `M ${coords.join(" L ")}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      height={height}
      preserveAspectRatio="none"
    >
      <path d={path} fill="none" stroke="#C97B84" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {coords.map((c, i) => {
        const [x, y] = c.split(",");
        return <circle key={i} cx={x} cy={y} r="2.5" fill="#C97B84" />;
      })}
    </svg>
  );
}
