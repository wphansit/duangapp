import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { TarotTable } from "@/components/tarot/TarotTable";

export const metadata: Metadata = {
  title: "ไพ่ทาโร่",
  description: "จั่วไพ่ทาโร่ประจำวันหรือปูสามใบอดีต ปัจจุบัน อนาคต จากสำรับ 78 ใบที่เขียนความหมายขึ้นใหม่",
};

export default function TarotPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <PageIntro eyebrow="สำรับเดิม ชื่อใหม่" title="ไพ่ทาโร่">
        สำรับ 78 ใบของดวงแอปมีทั้งไพ่ใหญ่และไพ่ชุดไม้ไผ่ ถ้วยน้ำค้าง ขนนก และเหรียญ ความหมายฝั่งหงายและกลับหัวเขียนขึ้นใหม่
        ภาพไพ่เป็นลวดลายของแอป ไม่ใช้ภาพที่มีลิขสิทธิ์
      </PageIntro>
      <TarotTable />
    </div>
  );
}
