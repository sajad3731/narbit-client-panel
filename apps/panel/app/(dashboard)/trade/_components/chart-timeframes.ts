/** Chart timeframes in trailing days; 1 is the hourly one. */
export const timeList = [
  { value: 1, label: "روزانه", changeLabel: "تغییرات ۲۴ ساعت" },
  { value: 7, label: "هفتگی", changeLabel: "تغییرات ۷ روز" },
  { value: 30, label: "ماهانه", changeLabel: "تغییرات ۳۰ روز" },
] as const;

export type TimeValue = (typeof timeList)[number]["value"];

/** Timeframe selected when the chart first renders. */
export const DEFAULT_TIME: TimeValue = 1;
