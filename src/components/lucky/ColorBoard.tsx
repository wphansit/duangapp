import { COLOR_SWATCH, LUCKY_DAYS, luckyDay, type LuckyDay } from "@/lib/lucky-color";
import { UncertainMark } from "@/components/fortune/Marks";
import { formatThaiDate, type WeekdayName } from "@/lib/civil-date";

export function ColorSwatch({ day, className = "h-11 w-11" }: { day: WeekdayName; className?: string }) {
  return (
    <span
      className={`inline-block shrink-0 rounded-full border border-gold/40 ${className}`}
      style={{ background: COLOR_SWATCH[day] }}
      aria-hidden="true"
    />
  );
}

function ColorRow({ day, highlight = false }: { day: LuckyDay; highlight?: boolean }) {
  return (
    <li className={`panel flex items-center gap-3 p-3 ${highlight ? "border-gold/70" : ""}`}>
      <ColorSwatch day={day.day} />
      <div className="min-w-0">
        <p className="font-semibold text-cream">
          วัน{day.day}
          {highlight ? <span className="ml-2 text-xs font-medium text-gold">วันนี้</span> : null}
        </p>
        <p className="text-sm leading-relaxed text-mist">{day.color}</p>
        {day.uncertain ? (
          <p className="mt-1">
            <UncertainMark />
          </p>
        ) : null}
      </div>
    </li>
  );
}

export function ColorList({ today }: { today?: WeekdayName }) {
  return (
    <ul className="space-y-2" aria-label="สีทั้งเจ็ดวัน">
      {LUCKY_DAYS.map((day) => (
        <ColorRow key={day.day} day={day} highlight={day.day === today} />
      ))}
    </ul>
  );
}

export function TodayBanner({
  year,
  month,
  day,
  weekday,
}: {
  year: number;
  month: number;
  day: number;
  weekday: WeekdayName;
}) {
  const item = luckyDay(weekday);
  if (!item) return null;
  return (
    <section className="panel p-5" aria-label="สีของวันนี้">
      <p className="text-sm text-gold">ตามตำราพรหมชาติ · เวลาประเทศไทย</p>
      <div className="mt-4 flex items-center gap-4">
        <ColorSwatch day={item.day} className="h-16 w-16" />
        <div>
          <p className="text-sm text-mist">{formatThaiDate(year, month, day, weekday)}</p>
          <p className="mt-1 text-2xl font-semibold text-cream">{item.color}</p>
          {item.uncertain ? (
            <p className="mt-2">
              <UncertainMark />
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
