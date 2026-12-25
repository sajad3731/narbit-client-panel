"use client";

import * as React from "react";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import {
  type DayButton,
  DayPicker,
  getDefaultClassNames,
} from "react-day-picker";
import { DayPicker as PersianDayPicker } from "react-day-picker/persian";

import { cn } from "../../lib/utils";
import { Button, buttonVariants } from "./button";

/** Labels for Jalali (Shamsi) calendar from i18n: short weekdays (ش،ی،د،س،چ،پ،ج) and months (فروردین، اردیبهشت، …). */
export type CalendarLabels = {
  daysShort: string[];
  months: string[];
};

/** Default Persian short weekday names (Sat–Fri): ش، ی، د، س، چ، پ، ج */
const DEFAULT_JALALI_DAYS_SHORT: string[] = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
/** Default Persian month names (فروردین … اسفند) */
const DEFAULT_JALALI_MONTHS: string[] = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

// Convert Gregorian date (Miladi) to Jalali date (Shamsi)
// This is a minimal, dependency-free implementation using the Jalaali conversion algorithm
export function toJalali(gDate: Date) {
  // Algorithm taken from https://github.com/jalaali/jalaali-js, MIT License
  function div(a: number, b: number) {
    return ~~(a / b);
  }
  const gy = gDate.getFullYear() - 1600;
  const gm = gDate.getMonth();
  const gd = gDate.getDate() - 1;
  let g_day_no =
    365 * gy + div(gy + 3, 4) - div(gy + 99, 100) + div(gy + 399, 400);
  for (let i = 0; i < gm; ++i)
    g_day_no += [
      31,
      28 + (gy % 4 === 0 && (gy % 100 !== 0 || gy % 400 === 0) ? 1 : 0),
      31,
      30,
      31,
      30,
      31,
      31,
      30,
      31,
      30,
      31,
    ][i];
  g_day_no += gd;
  let j_day_no = g_day_no - 79;
  const j_np = div(j_day_no, 12053);
  j_day_no = j_day_no % 12053;
  let jy = 979 + 33 * j_np + 4 * div(j_day_no, 1461);
  j_day_no %= 1461;
  if (j_day_no >= 366) {
    jy += div(j_day_no - 1, 365);
    j_day_no = (j_day_no - 1) % 365;
  }
  let jm;
  for (
    jm = 0;
    jm < 11 && j_day_no >= [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 29][jm];
    ++jm
  )
    j_day_no -= [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 29][jm];
  const jd = j_day_no + 1;
  return { jy, jm: jm, jd };
}

const defaultClassNamesFactory = () => getDefaultClassNames();

function buildClassNames(
  defaultClassNames: ReturnType<typeof getDefaultClassNames>,
  buttonVariant: React.ComponentProps<typeof Button>["variant"],
  captionLayout: string,
  classNames?: Record<string, string>
) {
  return {
    root: cn("w-fit min-w-[286px] rounded-lg", defaultClassNames.root),
    months: cn(
      "relative flex flex-col gap-4 md:flex-row",
      defaultClassNames.months
    ),
    month: cn("flex w-full flex-col gap-4", defaultClassNames.month),
    nav: cn(
      "absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1",
      defaultClassNames.nav
    ),
    button_previous: cn(
      buttonVariants({ variant: buttonVariant }),
      "h-[--cell-size] w-[--cell-size] select-none p-0 aria-disabled:opacity-50 mt-2 ml-2",
      defaultClassNames.button_previous
    ),
    button_next: cn(
      buttonVariants({ variant: buttonVariant }),
      "h-[--cell-size] w-[--cell-size] select-none p-0 aria-disabled:opacity-50 mt-2 mr-2",
      defaultClassNames.button_next
    ),
    month_caption: cn(
      "flex h-[--cell-size] w-full items-center justify-center px-[--cell-size]",
      defaultClassNames.month_caption
    ),
    dropdowns: cn(
      "flex h-[--cell-size] w-full items-center justify-center gap-1.5 text-sm font-medium",
      defaultClassNames.dropdowns
    ),
    dropdown_root: cn(
      "has-focus:border-ring min-w-[106px] border-input shadow-xs has-focus:ring-ring/50 has-focus:ring-[3px] relative rounded-md border",
      defaultClassNames.dropdown_root
    ),
    dropdown: cn(
      "bg-popover absolute inset-0 opacity-0",
      defaultClassNames.dropdown
    ),
    caption_label: cn(
      "select-none font-medium flex items-center justify-around",
      captionLayout === "label"
        ? "text-sm"
        : "[&>svg]:text-muted-foreground flex h-8 items-center gap-1 rounded-md pl-2 pr-1 text-sm [&>svg]:size-3.5",
      defaultClassNames.caption_label
    ),
    table: "w-full border-collapse",
    weekdays: cn("flex", defaultClassNames.weekdays),
    weekday: cn(
      "text-muted-foreground flex-1 select-none rounded-md text-[0.8rem] font-normal min-w-[var(--cell-size)]",
      defaultClassNames.weekday
    ),
    week: cn("mt-2 flex w-full", defaultClassNames.week),
    week_number_header: cn(
      "w-[--cell-size] select-none",
      defaultClassNames.week_number_header
    ),
    week_number: cn(
      "text-muted-foreground select-none text-[0.8rem]",
      defaultClassNames.week_number
    ),
    day: cn(
      "group/day relative aspect-square h-full w-full select-none p-0 text-center [&:first-child[data-selected=true]_button]:rounded-l-md [&:last-child[data-selected=true]_button]:rounded-r-md",
      defaultClassNames.day
    ),
    range_start: cn("bg-accent rounded-l-md", defaultClassNames.range_start),
    range_middle: cn("rounded-none", defaultClassNames.range_middle),
    range_end: cn("bg-accent rounded-r-md", defaultClassNames.range_end),
    today: cn(
      "bg-accent text-accent-foreground rounded-md data-[selected=true]:rounded-none",
      defaultClassNames.today
    ),
    outside: cn(
      "text-muted-foreground aria-selected:text-muted-foreground",
      defaultClassNames.outside
    ),
    disabled: cn(
      "text-muted-foreground opacity-50",
      defaultClassNames.disabled
    ),
    hidden: cn("invisible", defaultClassNames.hidden),
    ...classNames,
  };
}

const calendarSizeClasses = {
  default: "p-3 [--cell-size:2rem]",
  lg: "p-4 [--cell-size:3rem] [&_.rdp-weekday]:text-sm [&_.rdp-caption_label]:text-base [&_.rdp-day_button]:text-sm",
} as const;

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  formatters,
  components,
  calendarLocale = "fa",
  calendarLabels,
  size = "default",
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
  /** Use "fa" for Jalali (Shamsi) Persian calendar. Omit for Gregorian. */
  calendarLocale?: "fa" | "en";
  /** For Jalali: day/month labels from i18n (e.g. common.calendar). */
  calendarLabels?: CalendarLabels;
  /** Calendar cell and text size. Use "lg" for a larger calendar (e.g. in date picker popovers). */
  size?: "default" | "lg";
}) {
  const defaultClassNames = defaultClassNamesFactory();
  const isJalali = calendarLocale === "fa";
  const sizeClass = calendarSizeClasses[size];
  const calendarWrapperClass = cn(
    "bg-background group/calendar",
    sizeClass,
    "[[data-slot=card-content]_&]:bg-transparent [[data-slot=popover-content]_&]:bg-transparent",
    String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
    String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`
  );

  const baseClassNames = React.useMemo(
    () =>
      buildClassNames(
        defaultClassNames,
        buttonVariant,
        captionLayout,
        classNames
      ),
    [defaultClassNames, buttonVariant, captionLayout, classNames]
  );

  const sharedComponents = React.useMemo(
    () => ({
      Root: (
        rootProps: React.HTMLAttributes<HTMLDivElement> & {
          rootRef?: React.Ref<HTMLDivElement>;
        }
      ) => {
        const { className: rootClassName, rootRef, ...rest } = rootProps;
        return (
          <div
            data-slot="calendar"
            ref={rootRef}
            className={cn(rootClassName)}
            {...rest}
          />
        );
      },
      Chevron: (chevronProps: {
        className?: string;
        orientation?: string;
        [key: string]: unknown;
      }) => {
        const {
          className: chevronClassName,
          orientation,
          ...rest
        } = chevronProps;
        if (orientation === "left")
          return (
            <ChevronLeftIcon
              className={cn("size-4", chevronClassName)}
              {...rest}
            />
          );
        if (orientation === "right")
          return (
            <ChevronRightIcon
              className={cn("size-4", chevronClassName)}
              {...rest}
            />
          );
        return (
          <ChevronDownIcon
            className={cn("size-4", chevronClassName)}
            {...rest}
          />
        );
      },
      DayButton: CalendarDayButton,
      WeekNumber: (weekProps: React.TdHTMLAttributes<HTMLTableCellElement>) => {
        const { children, ...rest } = weekProps;
        return (
          <td {...rest}>
            <div className="flex size-[--cell-size] items-center justify-center text-center">
              {children}
            </div>
          </td>
        );
      },
      ...components,
    }),
    [components]
  );

  const jalaliFormatters = React.useMemo(() => {
    const daysShort = calendarLabels?.daysShort ?? DEFAULT_JALALI_DAYS_SHORT;
    const months = calendarLabels?.months ?? DEFAULT_JALALI_MONTHS;
    return {
      formatWeekdayName: (weekday: Date | number) => {
        const dayIndex =
          typeof weekday === "number" ? weekday : (weekday.getDay() + 1) % 7;
        return daysShort[dayIndex] ?? "";
      },
      formatMonthDropdown: (month: Date) => {
        const monthIndex = toJalali(month).jm;
        return months[monthIndex] ?? "";
      },
      formatMonthCaption: (
        month: Date,
        _options?: unknown,
        dateLib?: {
          getMonth: (d: Date) => number;
          format: (d: Date, f: string) => string;
        }
      ) => {
        const monthIndex = toJalali(month).jm;
        const year =
          dateLib?.format(month, "yyyy") ?? month.getFullYear().toString();
        return `${months[monthIndex] ?? ""} ${year}`;
      },
    };
  }, [calendarLabels]);

  if (isJalali) {
    const { locale, ...restProps } = props;
    void locale;
    return (
      <PersianDayPicker
        dir="rtl"
        numerals="arabext"
        showOutsideDays={showOutsideDays}
        className={cn(calendarWrapperClass, className)}
        captionLayout={captionLayout}
        formatters={{ ...jalaliFormatters, ...formatters }}
        classNames={baseClassNames}
        components={sharedComponents}
        {...restProps}
      />
    );
  }

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(calendarWrapperClass, className)}
      captionLayout={captionLayout}
      formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString("default", { month: "short" }),
        ...formatters,
      }}
      classNames={baseClassNames}
      components={sharedComponents}
      {...props}
    />
  );
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames();

  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        "gap-1 font-normal data-[range-end=true]:rounded-md data-[range-start=true]:rounded-md [&>span]:text-xs flex aspect-square h-auto w-full min-w-[--cell-size] flex-col leading-none group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:border-ring group-data-[focused=true]/day:ring-[3px] group-data-[focused=true]/day:ring-ring/50 data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-accent data-[range-middle=true]:text-accent-foreground data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground [&>span]:opacity-70",
        defaultClassNames.day,
        className
      )}
      {...props}
    />
  );
}

export { Calendar, CalendarDayButton };
