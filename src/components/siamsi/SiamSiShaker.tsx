"use client";

import { useEffect, useRef, useState } from "react";
import { ShortNote } from "@/components/Disclaimer";
import { stickByNumber, type SiamSiStick, type StickLevel } from "@/data/siamsi-sticks";
import { drawStickNumber } from "@/lib/draw";
import { SiamSiCup, SiamSiStickArt } from "./SiamSiArt";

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
        <div className={`mx-auto w-48 ${phase === "shaking" ? "rattling" : ""}`} aria-hidden="true">
          <SiamSiCup className="h-auto w-full" />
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
            <SiamSiStickArt number={stick.number} className="h-40 w-auto drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)]" />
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
