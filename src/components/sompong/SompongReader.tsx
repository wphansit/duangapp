"use client";

import { useRef, useState, type FormEvent, type RefObject } from "react";
import { ShortNote } from "@/components/Disclaimer";
import { UncertainMark } from "@/components/fortune/Marks";
import { ZodiacRuleField } from "@/components/fortune/ZodiacRuleField";
import { parseIsoDate, toAsciiDigits } from "@/lib/civil-date";
import { readSompong, type PersonQuery, type PersonView, type SombatView, type SompongReading } from "@/lib/sompong";
import { LUNAR_YEAR_MAX, LUNAR_YEAR_MIN } from "@/lib/thai-lunar";
import { DEFAULT_ZODIAC_RULE, type ZodiacRule } from "@/lib/zodiac-year";

type Mode = "date" | "year";

type PersonForm = {
  mode: Mode;
  date: string;
  year: string;
};

const emptyPerson: PersonForm = { mode: "date", date: "", year: "" };

function toQuery(person: PersonForm, who: string): { ok: true; query: PersonQuery } | { ok: false; message: string } {
  if (person.mode === "date") {
    const parsed = parseIsoDate(person.date);
    if (!parsed) return { ok: false, message: `กรอกวันเกิดของ${who}` };
    return { ok: true, query: { kind: "date", ...parsed } };
  }
  const digits = toAsciiDigits(person.year).replace(/\D/g, "");
  if (!digits) return { ok: false, message: `กรอกปีเกิดของ${who}` };
  return { ok: true, query: { kind: "year", year: Number(digits) } };
}

export function SompongReader() {
  const [first, setFirst] = useState<PersonForm>(emptyPerson);
  const [second, setSecond] = useState<PersonForm>(emptyPerson);
  const [rule, setRule] = useState<ZodiacRule>(DEFAULT_ZODIAC_RULE);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState<SompongReading | null>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const left = toQuery(first, "คนที่ 1");
    if (!left.ok) {
      setReading(null);
      setError(left.message);
      return;
    }
    const right = toQuery(second, "คนที่ 2");
    if (!right.ok) {
      setReading(null);
      setError(right.message);
      return;
    }
    const result = readSompong(left.query, right.query, rule);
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
          ถ้ากรอกวันเกิด ปีนักษัตรตามโหราศาสตร์ไทยเปลี่ยนวันขึ้น ๑ ค่ำ เดือน ๕ ไม่ใช่วันสงกรานต์ที่ 13 เมษายน
          สลับเป็นเกณฑ์สูติบัตรได้ ซึ่งเปลี่ยนวันขึ้น ๑ ค่ำ เดือนอ้าย
        </p>
        <p>
          ถ้ากรอกเฉพาะปี จะใช้ปีนักษัตรของเลขปีนั้นตรง ๆ เพราะไม่มีวันให้เทียบว่ารอดขึ้น ๑ ค่ำหรือยัง
          รับทั้ง ค.ศ. เช่น 1996 และ พ.ศ. เช่น 2539 วันเกิดที่แปลงเป็นวันจันทรคติได้คือ ค.ศ. {LUNAR_YEAR_MIN}–{LUNAR_YEAR_MAX}
        </p>
      </aside>

      <form onSubmit={onSubmit} className="panel space-y-5 p-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <PersonFields legend="คนที่ 1" person={first} onChange={setFirst} />
          <PersonFields legend="คนที่ 2" person={second} onChange={setSecond} />
        </div>
        <ZodiacRuleField name="sompong-zodiac-rule" value={rule} onChange={setRule} />
        {error ? (
          <p role="alert" className="text-sm text-blush">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          className="w-full rounded-full bg-gold px-5 py-3 text-base font-semibold text-night transition hover:bg-gold-deep"
        >
          เปิดสมพงศ์
        </button>
      </form>

      {reading ? <SompongResult reading={reading} resultRef={resultRef} /> : null}
    </div>
  );
}

function PersonFields({
  legend,
  person,
  onChange,
}: {
  legend: string;
  person: PersonForm;
  onChange: (next: PersonForm) => void;
}) {
  const name = legend === "คนที่ 1" ? "first" : "second";
  return (
    <fieldset className="space-y-3 rounded-2xl border border-gold/20 p-3">
      <legend className="px-1 text-sm font-medium text-cream">{legend}</legend>
      <div className="flex gap-4 text-sm text-mist">
        <label className="inline-flex items-center gap-2">
          <input
            type="radio"
            name={`${name}-mode`}
            checked={person.mode === "date"}
            onChange={() => onChange({ ...person, mode: "date" })}
            className="accent-gold"
          />
          วันเกิด
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="radio"
            name={`${name}-mode`}
            checked={person.mode === "year"}
            onChange={() => onChange({ ...person, mode: "year" })}
            className="accent-gold"
          />
          เฉพาะปี
        </label>
      </div>
      {person.mode === "date" ? (
        <input
          type="date"
          aria-label={`วันเกิด${legend}`}
          autoComplete="bday"
          min={`${LUNAR_YEAR_MIN}-01-01`}
          max={`${LUNAR_YEAR_MAX}-12-31`}
          value={person.date}
          onChange={(event) => onChange({ ...person, date: event.target.value })}
          className="w-full rounded-2xl border border-gold/30 bg-night/70 px-4 py-3 text-base text-cream"
        />
      ) : (
        <input
          inputMode="numeric"
          aria-label={`ปีเกิด${legend}`}
          placeholder="1996 หรือ 2539"
          value={person.year}
          onChange={(event) => onChange({ ...person, year: toAsciiDigits(event.target.value).replace(/[^\d]/g, "").slice(0, 4) })}
          className="w-full rounded-2xl border border-gold/30 bg-night/70 px-4 py-3 text-base text-cream placeholder:text-mist/40"
        />
      )}
    </fieldset>
  );
}

function personLine(person: PersonView): string {
  return person.zodiacNote;
}

function SompongResult({
  reading,
  resultRef,
}: {
  reading: SompongReading;
  resultRef: RefObject<HTMLHeadingElement | null>;
}) {
  const [left, right] = reading.people;
  return (
    <section className="space-y-4" aria-live="polite">
      <div className="panel p-5">
        <h2 ref={resultRef} tabIndex={-1} className="scroll-mt-24 text-lg font-semibold text-cream outline-none">
          คู่ปีเกิด
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <PersonCard label="คนที่ 1" person={left} />
          <PersonCard label="คนที่ 2" person={right} />
        </div>
      </div>

      <article className="panel p-5">
        <h3 className="text-lg font-semibold text-cream">สมพงศ์กำเนิด</h3>
        <p className="mt-2 text-sm text-mist">
          {reading.type.left} กับ {reading.type.right}
        </p>
        {reading.type.status === "missing" ? (
          <p className="mt-3 text-sm leading-relaxed text-mist">ตำราไม่ได้กล่าวถึงคู่นี้</p>
        ) : (
          <ScoreBlock score={reading.type.score} label={reading.type.label} summary={reading.type.summary} uncertain={reading.type.uncertain} />
        )}
      </article>

      <article className="panel p-5">
        <h3 className="text-lg font-semibold text-cream">สมพงศ์ธาตุ</h3>
        <p className="mt-2 text-sm text-mist">
          {reading.element.left} กับ {reading.element.right}
        </p>
        {reading.element.status === "gold" ? (
          <p className="mt-3 text-sm leading-relaxed text-cream">{reading.element.note}</p>
        ) : reading.element.status === "missing" ? (
          <p className="mt-3 text-sm leading-relaxed text-mist">ตำราไม่ได้กล่าวถึงคู่นี้</p>
        ) : (
          <ScoreBlock
            score={reading.element.score}
            label={reading.element.label}
            summary={reading.element.summary}
            uncertain={reading.element.uncertain}
          />
        )}
      </article>

      <article className="panel p-5">
        <h3 className="text-lg font-semibold text-cream">สมพงศ์สมบัติ</h3>
        <p className="mt-2 text-sm leading-relaxed text-mist">
          ตารางเรียงลำดับปีและไม่สมมาตร ตำราไม่ได้กำหนดว่าฝ่ายใดอยู่ลำดับแรก จึงแสดงทั้งสองทิศ
          ระดับสูง กลาง ต่ำ เป็นการจัดกลุ่มโทนในข้อมูลชุดนี้
        </p>
        {reading.sombat ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <SombatCard from={left.yearName} to={right.yearName} role={reading.sombat.forward} />
            <SombatCard from={right.yearName} to={left.yearName} role={reading.sombat.backward} />
          </div>
        ) : (
          <p className="mt-3 text-sm text-mist">ตำราไม่ได้กล่าวถึงคู่นี้</p>
        )}
      </article>

      <article className="panel p-5">
        <h3 className="text-lg font-semibold text-cream">ภาพสมพงศ์ปีเกิด</h3>
        {reading.picture.status === "missing" ? (
          <p className="mt-3 text-sm leading-relaxed text-mist">ตำราไม่ได้กล่าวถึงคู่นี้</p>
        ) : reading.picture.status === "conflict" ? (
          <div className="mt-3 space-y-3">
            <p className="text-sm text-clay">ตำราระบุไม่ตรงกัน จึงแสดงทุกตอนที่มีคู่นี้ไว้โดยไม่เลือกคะแนนเดียว</p>
            <ul className="space-y-2">
              {reading.picture.mentions.map((mention) => (
                <li key={`${mention.section}-${mention.summary}`} className="text-sm leading-relaxed text-cream">
                  <span className="text-gold">{mention.section}</span>
                  <span className="text-mist"> · </span>
                  {mention.summary}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ScoreBlock
            score={reading.picture.score}
            label={reading.picture.label}
            summary={reading.picture.summary}
            uncertain={reading.picture.uncertain}
          />
        )}
      </article>

      <ShortNote />
    </section>
  );
}

function ScoreBlock({
  score,
  label,
  summary,
  uncertain,
}: {
  score: number;
  label: string;
  summary: string;
  uncertain: boolean;
}) {
  return (
    <div className="mt-3">
      <p className="text-2xl font-semibold text-gold">
        {label}
        <span className="ml-2 text-base font-medium text-mist">{score}/5</span>
      </p>
      {uncertain ? (
        <p className="mt-2">
          <UncertainMark />
        </p>
      ) : null}
      <p className="mt-3 text-sm leading-relaxed text-cream">{summary}</p>
    </div>
  );
}

function PersonCard({ label, person }: { label: string; person: PersonView }) {
  return (
    <div className="rounded-2xl border border-gold/20 p-3">
      <p className="text-xs text-gold">{label}</p>
      <p className="mt-1 text-xl font-semibold text-cream">
        {person.yearName} · {person.animal}
      </p>
      {person.lunarLabel ? <p className="mt-2 text-sm text-gold">{person.lunarLabel}</p> : null}
      <p className="mt-2 text-sm leading-relaxed text-mist">{personLine(person)}</p>
    </div>
  );
}

function SombatCard({ from, to, role }: { from: string; to: string; role: SombatView }) {
  return (
    <div className="rounded-2xl border border-gold/20 p-3">
      <p className="text-xs text-gold">
        {from} → {to}
      </p>
      <p className="mt-1 text-lg font-semibold text-cream">{role.role}</p>
      <p className="mt-1 text-sm text-mist">โทน{role.tierLabel}</p>
      {role.uncertain ? (
        <p className="mt-2">
          <UncertainMark />
        </p>
      ) : null}
    </div>
  );
}
