export type IconName =
  | "home"
  | "book"
  | "chart"
  | "user"
  | "settings"
  | "sun"
  | "moon"
  | "spark"
  | "clock"
  | "check"
  | "arrow-right"
  | "arrow-left"
  | "chevron-down"
  | "lightbulb"
  | "edit"
  | "close";

const paths: Record<IconName, string> = {
  home: "m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21zm0 0v13",
  chart: "M4 19V5m0 14h16M8 15l3-4 3 2 5-7",
  user: "M20 21a8 8 0 0 0-16 0m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
  settings: "M4 6h16M4 12h16M4 18h16m-11-2v4m6-10v4M9 4v4",
  sun: "M12 3v2m0 14v2M5.64 5.64l1.42 1.42m9.88 9.88 1.42 1.42M3 12h2m14 0h2M5.64 18.36l1.42-1.42m9.88-9.88 1.42-1.42M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  moon: "M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.6 8.6 0 1 0 11 11",
  spark: "m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z",
  clock: "M12 8v4l2.5 2.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  check: "m5 12 4 4L19 6",
  "arrow-right": "M5 12h14m-6-6 6 6-6 6",
  "arrow-left": "M19 12H5m6 6-6-6 6-6",
  "chevron-down": "m6 9 6 6 6-6",
  lightbulb: "M9 18h6m-5 3h4m-2-19a7 7 0 0 0-4 12.7c.5.4 1 1.1 1 1.8h6c0-.7.5-1.4 1-1.8A7 7 0 0 0 12 2z",
  edit: "m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10zM14 7l3 3",
  close: "m6 6 12 12M18 6 6 18",
};

export default function Icon({
  name,
  className,
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d={paths[name]} />
    </svg>
  );
}
