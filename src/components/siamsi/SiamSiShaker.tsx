"use client";

import { useEffect, useRef, useState } from "react";
import { ShortNote } from "@/components/Disclaimer";
import { stickByNumber, type SiamSiStick, type StickLevel } from "@/data/siamsi-sticks";
import { drawStickNumber } from "@/lib/draw";

const levelClass: Record<StickLevel, string> = {
  excellent: "text-gold border-gold/50",
  good: "text-jade border-jade/40",
  middle: "text-cream border-white/20",
  steady: "text-clay border-clay/40",
};

const sections = [
  { key: "overall", label: "ภาพรวม" },
  { key: "work", label: "การงาน" },
  { key: "money", label: "การเงิน" },
  { key: "love", label: "ความรัก" },
  { key: "health", label: "สุขภาพ" },
] as const;

export function SiamSiShaker() {
  const [phase, setPhase] = useState<"idle" | "shaking" | "revealed">("idle");
  const [stick, setStick] = useState<SiamSiStick | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  function shake() {
    if (timer.current) window.clearTimeout(timer.current);
    setPhase("shaking");
    setStick(null);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(() => {
      setStick(stickByNumber(drawStickNumber()));
      setPhase("revealed");
    }, reduce ? 0 : 1600);
  }

  return (
    <div className="space-y-5">
      <div className="panel px-4 py-6">
        <div className={`relative mx-auto h-52 w-56 ${phase === "shaking" ? "rattling" : ""}`} aria-hidden="true">
          {["a", "b", "c", "d", "e", "f", "g"].map((id, index) => (
            <span
              key={id}
              className="absolute bottom-16 h-24 w-2 rounded-full bg-gradient-to-b from-[#f6e7b2] to-[#c4963a]"
              style={{ left: `${22 + index * 8}%`, transform: `rotate(${(index - 3) * 7}deg)` }}
            />
          ))}
          <div className="absolute inset-x-4 bottom-2 h-20 rounded-b-[4rem] border-2 border-gold/70 bg-gradient-to-b from-[#3a2268] to-[#120818]" />
        </div>
        <p className="sr-only" aria-live="polite">
          {phase === "shaking" ? "กำลังเขย่าเซียมซี" : stick ? `ได้ไม้ที่ ${stick.number}` : "ยังไม่ได้เขย่า"}
        </p>
        <button
          type="button"
          onClick={shake}
          disabled={phase === "shaking"}
          className="mt-2 w-full rounded-full bg-gold px-5 py-3 text-base font-semibold text-night transition hover:bg-gold-deep disabled:opacity-60"
        >
          {phase === "shaking" ? "กำลังเขย่า..." : stick ? "เขย่าใหม่" : "เขย่าเซียมซี"}
        </button>
      </div>

      {stick && phase === "revealed" ? (
        <article className="lift space-y-4" aria-live="polite">
          <div className="panel flex flex-col items-center px-5 py-6 text-center">
            <div className="flex h-36 w-12 items-center justify-center rounded-full bg-gradient-to-b from-gold to-gold-deep text-night">
              <span className="text-2xl font-semibold">{stick.number}</span>
            </div>
            <p className="mt-4 text-sm text-mist">ไม้ที่ {stick.number}</p>
            <h2 className="mt-1 text-2xl font-semibold text-cream">{stick.title}</h2>
            <p className={`mt-3 rounded-full border px-3 py-1 text-sm ${levelClass[stick.level]}`}>{stick.levelLabel}</p>
            <div className="mt-5 space-y-1 text-sm leading-7 text-gold">
              {stick.poem.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
          {sections.map((section) => (
            <section key={section.key} className="panel p-4">
              <h3 className="text-sm font-semibold text-gold">{section.label}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cream">{stick[section.key]}</p>
            </section>
          ))}
          <p className="text-center text-xs leading-relaxed text-mist/80">
            ส่วนสุขภาพเป็นคำชวนดูแลตัวเอง หากมีอาการจริงให้พบผู้เชี่ยวชาญ
          </p>
          <ShortNote />
        </article>
      ) : null}
    </div>
  );
}
