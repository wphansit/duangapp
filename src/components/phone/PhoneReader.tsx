"use client";

import { useRef, useState, type FormEvent } from "react";
import { ShortNote } from "@/components/Disclaimer";
import {
  analyzePhone,
  formatPhone,
  normalizePhone,
  pairLoudness,
  pairSlotLabels,
  validatePhone,
  type PhoneGradeKey,
  type PhoneReading,
} from "@/lib/phone";

const gradeClass: Record<PhoneGradeKey, string> = {
  high: "text-gold",
  good: "text-jade",
  mid: "text-cream",
  low: "text-clay",
  care: "text-blush",
};

function toneClass(score: number) {
  if (score >= 80) return "text-gold";
  if (score >= 62) return "text-cream";
  return "text-blush";
}

export function PhoneReader() {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState<PhoneReading | null>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  function onChange(next: string) {
    const digits = normalizePhone(next).slice(0, 10);
    setValue(formatPhone(digits));
    setError(null);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validatePhone(value);
    if (!result.ok) {
      setReading(null);
      setError(result.message);
      return;
    }
    setError(null);
    setReading(analyzePhone(result.digits));
    requestAnimationFrame(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      resultRef.current?.focus();
    });
  }

  const addition = reading ? [...reading.digits].join(" + ") : "";

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="panel space-y-4 p-4" noValidate>
        <div>
          <label htmlFor="phone" className="text-sm font-medium text-cream">
            เบอร์มือถือ
          </label>
          <input
            id="phone"
            name="phone"
            inputMode="numeric"
            autoComplete="tel"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="081-234-5678"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "phone-error" : "phone-hint"}
            className="mt-2 w-full rounded-2xl border border-gold/30 bg-night/70 px-4 py-3 text-base tracking-wide text-cream placeholder:text-mist/40"
          />
          <p id="phone-hint" className="mt-2 text-xs text-mist/80">
            รับตัวเลข 10 หลักที่ขึ้นต้นด้วย 0 ทั้งเลขอารบิกและเลขไทย
          </p>
          {error ? (
            <p id="phone-error" role="alert" className="mt-2 text-sm text-blush">
              {error}
            </p>
          ) : null}
        </div>
        <button
          type="submit"
          className="w-full rounded-full bg-gold px-5 py-3 text-base font-semibold text-night transition hover:bg-gold-deep"
        >
          เปิดดวงเบอร์
        </button>
      </form>

      {reading ? (
        <section className="space-y-4" aria-live="polite">
          <div className="panel p-5">
            <h2 ref={resultRef} tabIndex={-1} className="scroll-mt-24 text-lg font-semibold text-cream outline-none">
              ผลการอ่าน {reading.formatted}
            </h2>
            <div className="mt-5 flex flex-col items-center gap-4 sm:flex-row sm:items-center">
              <div
                className="grid h-36 w-36 place-items-center rounded-full"
                style={{ background: `conic-gradient(#e6c56b ${reading.score * 3.6}deg, rgba(255,255,255,0.12) 0deg)` }}
                role="meter"
                aria-valuenow={reading.score}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="คะแนนรวม"
              >
                <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-plum">
                  <span className="text-4xl leading-none font-semibold text-gold">{reading.score}</span>
                  <span className="mt-1 text-xs text-mist">จาก 100</span>
                </div>
              </div>
              <div className="text-center sm:text-left">
                <p className={`text-2xl font-semibold ${gradeClass[reading.grade.key]}`}>{reading.grade.label}</p>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-mist">{reading.grade.summary}</p>
              </div>
            </div>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gold" style={{ width: `${reading.score}%` }} />
            </div>
          </div>

          <article className="panel p-5">
            <h3 className="font-semibold text-gold">เลขแกน {reading.root}</h3>
            <p className="mt-1 text-xl font-semibold text-cream">{reading.rootMeaning.title}</p>
            <p className="mt-2 text-sm leading-relaxed text-mist">{reading.rootMeaning.essence}</p>
            <p className="mt-2 text-sm leading-relaxed text-cream">{reading.rootMeaning.advice}</p>
            <p className="mt-4 text-sm leading-relaxed text-mist">
              ผลรวม {addition} = {reading.sum}
              {reading.steps.length > 1 ? ` แล้วยุบเป็น ${reading.steps.slice(1).join(" → ")}` : " ซึ่งเป็นเลขแกนอยู่แล้ว"}
            </p>
            {reading.echoes.length > 0 ? (
              <ul className="mt-4 space-y-2 text-sm text-mist">
                {reading.echoes.map((echo) => (
                  <li key={echo.digit}>
                    เลข {echo.digit} ปรากฏ {echo.count} ครั้ง เรื่อง «{echo.meaning.title}» จึงถูกย้ำในเบอร์นี้
                  </li>
                ))}
              </ul>
            ) : null}
          </article>

          <article className="panel p-5">
            <h3 className="font-semibold text-cream">คู่เลขเรียง</h3>
            <p className="mt-2 text-sm leading-relaxed text-mist">
              อ่านทีละสองหลักที่เหลื่อมกัน คู่ท้าย {reading.tail.pair} «{reading.tail.title}» ดังสุด
              {reading.best.pair !== reading.tail.pair ? ` คู่ที่หนุนสุดคือ ${reading.best.pair}` : ""}
              {reading.concern.pair !== reading.best.pair ? ` และคู่ที่ควรดูให้ดีคือ ${reading.concern.pair}` : ""}
            </p>
            <ol className="mt-3 divide-y divide-white/10">
              {reading.pairs.map((pair) => (
                <li key={`${pair.index}-${pair.pair}`} className="flex gap-3 py-3">
                  <div className="w-14 shrink-0 text-center">
                    <div className="text-lg font-semibold text-gold">{pair.pair}</div>
                    <div className="text-[11px] text-mist">{pairSlotLabels[pair.index]}</div>
                    <div className="text-[11px] text-gold/80">{pairLoudness[pair.index]}</div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="font-medium text-cream">{pair.title}</p>
                      <p className={`text-sm tabular-nums ${toneClass(pair.score)}`}>{pair.score}</p>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-mist">{pair.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </article>
          <ShortNote />
        </section>
      ) : null}
    </div>
  );
}
