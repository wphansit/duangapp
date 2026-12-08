import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ShortNote } from "@/components/Disclaimer";
import { SOURCE_CREDIT } from "@/components/fortune/Marks";
import { ColorList, TodayBanner } from "@/components/lucky/ColorBoard";
import { PageIntro } from "@/components/PageIntro";
import { bangkokDateParts } from "@/lib/civil-date";

export const metadata: Metadata = {
  title: "สีมงคลประจำวัน",
  description: "สีประจำวันทั้งเจ็ดวันตามตำราพรหมชาติ เป็นคนละชุดกับสีที่คุ้นกันทั่วไป เพื่อความบันเทิง",
};

async function TodayColors() {
  await connection();
  const today = bangkokDateParts(new Date());
  return (
    <div className="space-y-4">
      <TodayBanner year={today.year} month={today.month} day={today.day} weekday={today.weekday} />
      <ColorList today={today.weekday} />
    </div>
  );
}

export default function LuckyColorsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <PageIntro eyebrow="เพื่อความบันเทิง" title="สีมงคลประจำวัน">
        สีประจำวันทั้งเจ็ดวันมีป้ายกำกับว่าตามตำราพรหมชาติ เป็นคนละชุดกับสีประจำวันที่คุ้นกันทั่วไป
        ผลนี้สำหรับความบันเทิง {SOURCE_CREDIT}
      </PageIntro>
      <div className="space-y-4">
        <p className="text-sm font-medium text-gold">ตามตำราพรหมชาติ</p>
        <Suspense fallback={<ColorList />}>
          <TodayColors />
        </Suspense>
        <ShortNote />
      </div>
    </div>
  );
}
