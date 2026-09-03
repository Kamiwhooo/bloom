export function HomeIcon({ active }: { active?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 11.5 12 4l8 7.5M6 10v9h5v-5h2v5h5v-9"
        stroke={active ? "#C97B84" : "#8A7570"}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CalendarIcon({ active }: { active?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect
        x="4"
        y="5.5"
        width="16"
        height="14.5"
        rx="3"
        stroke={active ? "#C97B84" : "#8A7570"}
        strokeWidth="1.8"
      />
      <path
        d="M8 3.5v4M16 3.5v4M4 10h16"
        stroke={active ? "#C97B84" : "#8A7570"}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function InsightsIcon({ active }: { active?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 20V10M12 20V4M20 20v-7"
        stroke={active ? "#C97B84" : "#8A7570"}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SettingsIcon({ active }: { active?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <circle
        cx="12"
        cy="12"
        r="3"
        stroke={active ? "#C97B84" : "#8A7570"}
        strokeWidth="1.8"
      />
      <path
        d="M19.4 13.5c.1-.5.1-1 0-1.5l1.6-1.2-1.5-2.6-1.9.6a6 6 0 0 0-1.3-.75L15.9 6h-3l-.4 2.05c-.47.18-.9.44-1.3.75l-1.9-.6-1.5 2.6L9.4 12c-.1.5-.1 1 0 1.5l-1.6 1.2 1.5 2.6 1.9-.6c.4.31.83.57 1.3.75L13 20h3l.4-2.05c.47-.18.9-.44 1.3-.75l1.9.6 1.5-2.6-1.7-1.2Z"
        stroke={active ? "#C97B84" : "#8A7570"}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PlusIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 5v14M5 12h14"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DropletIcon({ color = "#C97B84" }: { color?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 3c3.5 4.2 6 7.6 6 10.8A6 6 0 1 1 6 13.8C6 10.6 8.5 7.2 12 3Z"
        fill={color}
      />
    </svg>
  );
}

export function BackIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M15 5 8 12l7 7"
        stroke="#3A2E2E"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
