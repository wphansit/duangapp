"use client";

import { useState } from "react";
import { ShortNote } from "@/components/Disclaimer";
import { CardBack, TarotCardView } from "@/components/tarot/TarotCardView";
import { tarotDeck } from "@/data/tarot-cards";
import { drawCards, type DrawnCard } from "@/lib/draw";

type Spread = "daily" | "path";

const positions = [
  { title: "อดีต", hint: "สิ่งที่ยังส่งผลมาถึงตอนนี้" },
  { title: "ปัจจุบัน", hint: "บรรยากาศที่คุณยืนอยู่" },
  { title: "อนาคต", hint: "แนวโน้มถ้าเดินต่อแบบนี้ ไม่ใช่คำสั่งให้ไปทางนั้น" },
];

export function TarotTable() {
  const [spread, setSpread] = useState<Spread>("daily");
  const [drawn, setDrawn] = useState<DrawnCard[] | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [nonce, setNonce] = useState(0);

  function choose(next: Spread) {
    setSpread(next);
    setDrawn(null);
    setRevealed(false);
  }

  function draw() {
    const count = spread === "daily" ? 1 : 3;
    setRevealed(false);
    setDrawn(drawCards(count));
    setNonce((current) => current + 1);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setRevealed(true));
    });
  }

  const count = spread === "daily" ? 1 : 3;

  return (
    <div className="space-y-5">
      <div className="panel p-3" role="group" aria-label="รูปแบบการจั่ว">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={spread === "daily"}
            onClick={() => choose("daily")}
            className={`rounded-2xl px-3 py-3 text-sm font-medium ${spread === "daily" ? "bg-gold text-night" : "text-mist"}`}
          >
            ไพ่ประจำวัน
          </button>
          <button
            type="button"
            aria-pressed={spread === "path"}
            onClick={() => choose("path")}
            className={`rounded-2xl px-3 py-3 text-sm font-medium ${spread === "path" ? "bg-gold text-night" : "text-mist"}`}
          >
            อดีต ปัจจุบัน อนาคต
          </button>
        </div>
        <p className="px-2 pt-3 text-sm leading-relaxed text-mist">
          {spread === "daily"
            ? "จั่วหนึ่งใบสำหรับใคร่ครวญวันนี้"
            : "ปูสามใบ อ่านสิ่งที่ผ่านมา สิ่งที่กำลังเป็น และแนวโน้มข้างหน้า"}
        </p>
      </div>

      <div className={spread === "daily" ? "mx-auto w-full max-w-[220px]" : "grid grid-cols-3 gap-2"}>
        {Array.from({ length: count }, (_, index) => {
          const item = drawn?.[index];
          return (
            <div key={item ? `${nonce}-${item.card.id}` : `slot-${spread}-${index}`}>
              {spread === "path" ? (
                <p className="mb-2 text-center text-xs text-gold">{positions[index].title}</p>
              ) : (
                <p className="mb-2 text-center text-xs text-gold">วันนี้</p>
              )}
              {item ? (
                <TarotCardView card={item.card} reversed={item.reversed} revealed={revealed} delay={index * 160} />
              ) : (
                <div className="scene aspect-[2/3.15] w-full">
                  <div className="card-3d">
                    <CardBack />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={draw}
        className="w-full rounded-full bg-gold px-5 py-3 text-base font-semibold text-night transition hover:bg-gold-deep"
      >
        {drawn ? "จั่วใหม่" : "จั่วไพ่"}
      </button>
      <p className="text-center text-xs text-mist/80">สำรับ {tarotDeck.length} ใบ · โอกาสกลับหัวประมาณหนึ่งในสาม</p>

      {drawn && revealed ? (
        <div className="space-y-3" aria-live="polite">
          {drawn.map((item, index) => (
            <article key={item.card.id} className="panel p-4">
              <p className="text-xs text-gold">{spread === "path" ? positions[index].title : "ไพ่ประจำวัน"}</p>
              {spread === "path" ? <p className="mt-1 text-xs text-mist">{positions[index].hint}</p> : null}
              <h2 className="mt-2 text-xl font-semibold text-cream">{item.card.name}</h2>
              <p className="text-sm text-mist">
                {item.card.rankLabel} · {item.reversed ? "กลับหัว" : "หงาย"}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-cream">
                {item.reversed ? item.card.reversed : item.card.upright}
              </p>
            </article>
          ))}
          <ShortNote />
        </div>
      ) : null}
    </div>
  );
}
