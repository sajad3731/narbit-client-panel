/**
 * PAYA settlement cycles for IRT withdrawals to non-Saderat accounts.
 * Times are Tehran local time, in minutes from midnight.
 *
 * Keys follow `Date#getDay()` in Tehran (0 = Sunday … 6 = Saturday). Friday
 * has no cycle: requests roll to the first cycle of the next working day.
 * Official holidays are not modelled here — the page says so in copy.
 */
const WEEKDAY_CYCLES = [225, 645, 825, 1125]; // 03:45, 10:45, 13:45, 18:45
const THURSDAY_CYCLES = [225, 645, 825]; // 03:45, 10:45, 13:45

export const CYCLES_BY_WEEKDAY: Record<number, number[]> = {
  6: WEEKDAY_CYCLES, // شنبه
  0: WEEKDAY_CYCLES, // یکشنبه
  1: WEEKDAY_CYCLES, // دوشنبه
  2: WEEKDAY_CYCLES, // سه‌شنبه
  3: WEEKDAY_CYCLES, // چهارشنبه
  4: THURSDAY_CYCLES, // پنج‌شنبه
  5: [], // جمعه
};

/** Typical delay between a cycle starting and funds showing up, in minutes. */
export const ARRIVAL_MIN_DELAY = 30;
export const ARRIVAL_MAX_DELAY = 45;

export const WEEKDAY_NAMES: Record<number, string> = {
  6: "شنبه",
  0: "یکشنبه",
  1: "دوشنبه",
  2: "سه‌شنبه",
  3: "چهارشنبه",
  4: "پنج‌شنبه",
  5: "جمعه",
};

export const scheduleRows = [
  {
    id: "sat-wed",
    title: "شنبه تا چهارشنبه",
    caption: "۴ سیکل در روز",
    cycles: WEEKDAY_CYCLES,
  },
  {
    id: "thu",
    title: "پنج‌شنبه",
    caption: "۳ سیکل در روز",
    cycles: THURSDAY_CYCLES,
  },
  {
    id: "fri",
    title: "جمعه و تعطیلات رسمی",
    caption: "اولین سیکل روز کاری بعد (۳:۴۵ صبح)",
    cycles: [] as number[],
  },
];

export const formatMinutes = (minutes: number) => {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${h}:${m.toString().padStart(2, "0")}`;
};

export const faqData = [
  {
    question: "چرا برداشت به حساب بانک صادرات آنی است؟",
    answer:
      "برداشت به حساب‌های بانک صادرات به‌صورت درون‌بانکی انجام می‌شود و نیازی به منتظر ماندن برای سیکل پایا ندارد؛ بنابراین مبلغ بلافاصله پس از تأیید درخواست به حساب شما واریز می‌شود.",
    id: "1",
  },
  {
    question: "ساعت واریز پایا در ناربیت چه زمانی است؟",
    answer:
      "برداشت‌های تومانی به بانک‌های غیر از صادرات در سیکل‌های پایا واریز می‌شوند: شنبه تا چهارشنبه ساعت ۳:۴۵، ۱۰:۴۵، ۱۳:۴۵ و ۱۸:۴۵؛ پنج‌شنبه ساعت ۳:۴۵، ۱۰:۴۵ و ۱۳:۴۵. در جمعه و تعطیلات رسمی، درخواست به اولین سیکل روز کاری بعد (۳:۴۵ صبح) منتقل می‌شود.",
    id: "0",
  },
  {
    question: "سیکل پایا چیست و چرا برداشت به سایر بانک‌ها زمان‌بر است؟",
    answer:
      "پایا سامانهٔ انتقال وجه بین‌بانکی بانک مرکزی است که تراکنش‌ها را به‌صورت دسته‌ای و در ساعت‌های مشخص (سیکل) تسویه می‌کند. درخواست برداشت شما در اولین سیکل بعد از ثبت درخواست ارسال می‌شود.",
    id: "2",
  },
  {
    question: "بعد از شروع سیکل، چقدر طول می‌کشد تا پول به حسابم برسد؟",
    answer:
      "معمولاً حدود ۳۰ تا ۴۵ دقیقه پس از شروع سیکل، مبلغ در حساب شما قابل مشاهده است. این زمان به پردازش بانک مقصد بستگی دارد و ممکن است در برخی بانک‌ها کمی بیشتر شود.",
    id: "3",
  },
  {
    question: "اگر جمعه یا روز تعطیل درخواست برداشت ثبت کنم چه می‌شود؟",
    answer:
      "در جمعه‌ها و تعطیلات رسمی سیکل پایا اجرا نمی‌شود. درخواست شما در اولین سیکل روز کاری بعد، یعنی ساعت ۳:۴۵ صبح، ارسال می‌شود.",
    id: "4",
  },
];
