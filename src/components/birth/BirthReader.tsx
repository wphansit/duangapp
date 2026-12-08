"use client";

import { useRef, useState, type FormEvent, type RefObject } from "react";
import { ShortNote } from "@/components/Disclaimer";
import { BulletList, FieldList, UncertainMark } from "@/components/fortune/Marks";
import { ZodiacRuleField } from "@/components/fortune/ZodiacRuleField";
import { monthCalendarMode } from "@/config/month-calendar";
import { parseIsoDate } from "@/lib/civil-date";
import { readBirth, type BirthReading } from "@/lib/birth-reading";
import { LUNAR_YEAR_MAX, LUNAR_YEAR_MIN } from "@/lib/thai-lunar";
import { DEFAULT_ZODIAC_RULE, type ZodiacRule } from "@/lib/zodiac-year";

const ratingClass: Record<string, string> = {
  ดีมาก: "text-gold",
  ดี: "text-jade",
  กลาง: "text-cream",
  ลำบาก: "text-clay",
  เสี่ยง: "text-blush",
};

function joinThai(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} และ ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} และ ${items[items.length - 1]}`;
}

export function BirthReader() {
  const [date, setDate] = useState("");
  const [rule, setRule] = useState<ZodiacRule>(DEFAULT_ZODIAC_RULE);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState<BirthReading | null>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseIsoDate(date);
    if (!parsed) {
      setReading(null);
      setError("กรอกวันเดือนปีเกิดก่อนเปิดอ่าน");
      return;
    }
    const result = readBirth({ ...parsed, zodiacRule: rule });
    if (!result.ok) {
      setReading(null);
      setError(result.message);
      return;
    }
    setError(null);
    setReading(result.reading);
    requestAnimationFrame(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      resultRef.current?.focus();
    });
  }

  return (
    <div className="space-y-6">
      <aside className="panel space-y-2 p-4 text-sm leading-relaxed text-mist">
        <p>
          ปีนักษัตรตามโหราศาสตร์ไทยเปลี่ยนวันขึ้น ๑ ค่ำ เดือน ๕ ซึ่งเลื่อนไปมาในช่วงมีนาคมถึงเมษายน
          ไม่ใช่วันสงกรานต์ที่ 13 เมษายน และไม่ใช่ตรุษจีน
        </p>
        <p>
          สูติบัตรและปฏิทินหลวงเปลี่ยนปีนักษัตรวันขึ้น ๑ ค่ำ เดือนอ้าย ซึ่งมักตกในช่วงพฤศจิกายนถึงธันวาคม
          สลับเกณฑ์ได้ด้านล่าง
        </p>
        <p>
          {monthCalendarMode === "thai-lunar"
            ? "กลุ่มเดือนในตำราใช้เดือนจันทรคติไทย เดือนอ้ายเป็นเดือน 1 เดือนยี่เป็นเดือน 2 ไปจนถึงเดือน 12 ปีที่มีเดือน ๘๘ จะนับเดือนนั้นรวมกับเดือน 8 เพราะตำราไม่ได้แยกกลุ่มไว้"
            : "กลุ่มเดือนในตำราถูกจับกับเดือนปฏิทินสากล มกราคมเป็นเดือน 1 ถึงธันวาคมเป็นเดือน 12"}
        </p>
        <p>
          วันจันทรคติคำนวณตามสุริยยาตร์ และตรวจกับวันมาฆบูชา วันวิสาขบูชา วันอาสาฬหบูชาได้ในช่วง ค.ศ. {LUNAR_YEAR_MIN}–
          {LUNAR_YEAR_MAX} บางปีที่วันอธิกวารถูกย้ายไปปีข้างเคียง (เช่น พ.ศ. 2542–2543 และ 2558–2559) ขึ้นแรมอาจคลาดจากปฏิทินที่เผยแพร่หนึ่งวัน
          ไม่ได้กรอกเวลาเกิด จึงใช้วันที่ตามปฏิทิน ไม่ตัดตอนพระอาทิตย์ขึ้น
        </p>
      </aside>

      <form onSubmit={onSubmit} className="panel space-y-4 p-4" noValidate>
        <div>
          <label htmlFor="birth-date" className="text-sm font-medium text-cream">
            วันเดือนปีเกิด
          </label>
          <input
            id="birth-date"
            name="birth-date"
            type="date"
            autoComplete="bday"
            required
            min={`${LUNAR_YEAR_MIN}-01-01`}
            max={`${LUNAR_YEAR_MAX}-12-31`}
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setError(null);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "birth-error" : "birth-hint"}
            className="mt-2 w-full rounded-2xl border border-gold/30 bg-night/70 px-4 py-3 text-base text-cream"
          />
          <p id="birth-hint" className="mt-2 text-xs text-mist/80">
            วันในสัปดาห์และวันจันทรคติคำนวณจากวันที่กรอก
          </p>
        </div>
        <ZodiacRuleField name="birth-zodiac-rule" value={rule} onChange={setRule} />
        <div>
          {error ? (
            <p id="birth-error" role="alert" className="mt-2 text-sm text-blush">
              {error}
            </p>
          ) : null}
        </div>
        <button
          type="submit"
          className="w-full rounded-full bg-gold px-5 py-3 text-base font-semibold text-night transition hover:bg-gold-deep"
        >
          เปิดดวงวันเกิด
        </button>
      </form>

      {reading ? <BirthResult reading={reading} resultRef={resultRef} /> : null}
    </div>
  );
}

function BirthResult({
  reading,
  resultRef,
}: {
  reading: BirthReading;
  resultRef: RefObject<HTMLHeadingElement | null>;
}) {
  return (
    <section className="space-y-4" aria-live="polite">
      <div className="panel p-5">
        <h2 ref={resultRef} tabIndex={-1} className="scroll-mt-24 text-lg font-semibold text-cream outline-none">
          {reading.dateLabel}
        </h2>
        <p className="mt-2 text-lg text-gold">{reading.lunarLabel}</p>
        <p className="mt-3 text-2xl font-semibold text-cream">
          {reading.yearName} · {reading.animal}
        </p>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-gold">ธาตุปีเกิด</dt>
            <dd className="mt-1 text-cream">{reading.yearElement}</dd>
          </div>
          <div>
            <dt className="text-xs text-gold">กลุ่มปี</dt>
            <dd className="mt-1 text-cream">{reading.group}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-gold">ต้นขวัญ</dt>
            <dd className="mt-1 text-cream">
              {reading.kwanTree}
              {reading.kwanTreeUncertain ? (
                <span className="ml-2">
                  <UncertainMark />
                </span>
              ) : null}
            </dd>
          </div>
        </dl>
        <p className="mt-4 text-sm leading-relaxed text-mist">{reading.zodiacNote}</p>
        {reading.countedAsBookMonth ? (
          <p className="mt-2 text-sm leading-relaxed text-mist">
            เดือน ๘๘ เป็นเดือนอธิกมาส กลุ่มเดือนนับรวมกับเดือน 8
          </p>
        ) : null}
      </div>

      <article className="panel p-5">
        <h3 className="text-lg font-semibold text-cream">ภาพรวมปีเกิด</h3>
        {reading.overview.uncertain ? (
          <p className="mt-2">
            <UncertainMark />
          </p>
        ) : null}
        <p className="mt-3 text-sm leading-relaxed text-mist">{reading.overview.summary}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-xs text-gold">ชาย</p>
            <p className="mt-1 text-sm leading-relaxed text-cream">{reading.overview.male}</p>
          </div>
          <div>
            <p className="text-xs text-gold">หญิง</p>
            <p className="mt-1 text-sm leading-relaxed text-cream">{reading.overview.female}</p>
          </div>
        </div>
      </article>

      <article className="panel p-5">
        <h3 className="text-lg font-semibold text-cream">ดวงวัน{reading.weekday}ของปีนี้</h3>
        <p className={`mt-3 text-2xl font-semibold ${ratingClass[reading.weekdayReading.rating] ?? "text-cream"}`}>
          {reading.weekdayReading.rating}
        </p>
        {reading.weekdayReading.uncertain ? (
          <p className="mt-2">
            <UncertainMark />
          </p>
        ) : null}
        <p className="mt-3 text-sm leading-relaxed text-mist">{reading.weekdayReading.summary}</p>
      </article>

      <article className="panel p-5">
        <h3 className="text-lg font-semibold text-cream">กลุ่มเดือนเกิด</h3>
        <p className="mt-2 text-sm text-mist">{joinThai(reading.monthGroup.monthNames)}</p>
        {reading.monthGroup.uncertain ? (
          <p className="mt-2">
            <UncertainMark />
          </p>
        ) : null}
        <FieldList fields={[reading.monthGroup.form, reading.monthGroup.element, ...reading.monthGroup.fields]} />
      </article>

      <article className="panel p-5">
        <h3 className="text-lg font-semibold text-cream">คู่วันเกิดกับเดือนเกิด</h3>
        {reading.pair.status === "missing" ? (
          <p className="mt-3 text-sm leading-relaxed text-mist">
            ตำราไม่ได้ให้คำอ่านของวัน{reading.weekday}คู่กับเดือนเกิดนี้ มีเฉพาะชุดวันกับเดือนที่ระบุไว้ในตาราง
          </p>
        ) : (
          <>
            {reading.pair.uncertain ? (
              <p className="mt-2">
                <UncertainMark />
              </p>
            ) : null}
            <FieldList fields={[reading.pair.figure, ...reading.pair.fields]} />
          </>
        )}
      </article>

      <article className="panel p-5">
        <h3 className="text-lg font-semibold text-cream">พระประจำวัน ธาตุ และสัตว์</h3>
        {reading.weekdayInfo.softUncertain ? (
          <p className="mt-2">
            <UncertainMark />
          </p>
        ) : null}
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-gold">พระประจำวัน</dt>
            <dd className="mt-1 text-cream">{reading.weekdayInfo.buddha}</dd>
          </div>
          <div>
            <dt className="text-xs text-gold">{reading.weekdayInfo.element.label}</dt>
            <dd className="mt-1 text-cream">
              {reading.weekdayInfo.element.value}
              {reading.weekdayInfo.element.uncertain ? (
                <span className="mt-1 block">
                  <UncertainMark />
                </span>
              ) : null}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-gold">สัตว์ประจำวัน</dt>
            <dd className="mt-1 text-cream">{reading.weekdayInfo.creature}</dd>
          </div>
        </dl>
        <h4 className="mt-5 text-sm font-medium text-gold">นิสัย</h4>
        <BulletList items={reading.weekdayInfo.traits} />
        <h4 className="mt-4 text-sm font-medium text-gold">จังหวะชีวิต</h4>
        <BulletList items={reading.weekdayInfo.life} />
        <h4 className="mt-4 text-sm font-medium text-gold">ข้อควรระวัง</h4>
        <p className="mt-2 text-sm leading-relaxed text-mist">{reading.weekdayInfo.caution}</p>
      </article>

      <ShortNote />
    </section>
  );
}
