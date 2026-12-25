import { CalendarClock, Info } from "lucide-react";
import { ARRIVAL_MAX_DELAY, formatMinutes, scheduleRows } from "./constants";

const DAY_MINUTES = 24 * 60;
const axisLabels = [0, 6, 12, 18, 24];

/** 24h track with one marker per cycle; the tinted tail is the settlement window. */
const DayTrack = ({ cycles }: { cycles: number[] }) => (
  <div className="relative h-2 w-full rounded-full bg-muted">
    {cycles.map((time) => (
      <div key={time}>
        <span
          className="absolute top-0 h-2 rounded-full bg-orange-500/25"
          style={{
            insetInlineStart: `${(time / DAY_MINUTES) * 100}%`,
            width: `${(ARRIVAL_MAX_DELAY / DAY_MINUTES) * 100}%`,
          }}
        />
        <span
          className="absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-background bg-orange-500 shadow-sm ltr:-translate-x-1/2 rtl:translate-x-1/2"
          style={{ insetInlineStart: `${(time / DAY_MINUTES) * 100}%` }}
        />
      </div>
    ))}
  </div>
);

const ScheduleSection = () => {
  return (
    <section className="w-full bg-background px-4 pb-10 md:pb-16">
      <div className="mx-auto w-full max-w-[1072px]">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-5 w-5 text-orange-600" />
          <h2 className="text-xl font-bold text-foreground">
            ساعت‌های سیکل پایا
          </h2>
        </div>
        <p className="mt-2 text-sm font-medium text-muted-foreground">
          درخواست برداشت شما در اولین سیکل بعد از ثبت، ارسال می‌شود.
        </p>

        <div className="mt-6 divide-y overflow-hidden rounded-2xl border bg-card">
          {scheduleRows.map((row) => (
            <div
              key={row.id}
              className="grid gap-4 p-5 md:grid-cols-[200px_1fr] md:items-center md:gap-8 md:p-6"
            >
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  {row.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-muted-foreground">
                  {row.caption}
                </p>
              </div>

              {row.cycles.length > 0 ? (
                <div>
                  <div className="flex flex-wrap gap-2">
                    {row.cycles.map((time) => (
                      <span
                        key={time}
                        className="rounded-lg bg-muted px-3 py-1.5 text-sm font-bold text-foreground"
                      >
                        {formatMinutes(time)}
                      </span>
                    ))}
                  </div>
                  <div className="mt-5 hidden md:block">
                    <DayTrack cycles={row.cycles} />
                    <div className="mt-2 flex justify-between text-[10px] font-medium text-muted-foreground">
                      {axisLabels.map((h) => (
                        <span key={h}>{h}:00</span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="rounded-lg border border-dashed px-3 py-2.5 text-sm font-medium text-muted-foreground">
                  سیکلی اجرا نمی‌شود؛ درخواست‌ها در اولین سیکل روز کاری بعد
                  (۳:۴۵ صبح) ارسال می‌شوند.
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-2xl bg-orange-500/10 p-4 md:p-5">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
          <p className="text-sm leading-7 font-medium text-foreground">
            معمولاً حدود <b>نیم ساعت تا ۴۵ دقیقه</b> بعد از شروع هر سیکل، پول در
            حسابتان دیده می‌شود. مثلاً برای سیکل ۱۰:۴۵، واریز بین ۱۱:۱۵ تا ۱۱:۳۰
            انجام می‌شود.
          </p>
        </div>
      </div>
    </section>
  );
};

export default ScheduleSection;
