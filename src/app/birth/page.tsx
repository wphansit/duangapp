import type { Metadata } from "next";
import { BirthReader } from "@/components/birth/BirthReader";
import { SOURCE_CREDIT } from "@/components/fortune/Marks";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = {
  title: "ดวงตามวัน-ปีเกิด",
  description: "อ่านปีนักษัตร วันเกิด และกลุ่มเดือนจากคำสรุปที่เรียบเรียงจากตำราพรหมชาติ เพื่อความบันเทิง",
};

export default function BirthPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <PageIntro eyebrow="เพื่อความบันเทิง" title="ดวงตามวัน-ปีเกิด">
        กรอกวันเดือนปีเกิด แล้วอ่านภาพรวมปีนักษัตร ดวงตามวันในสัปดาห์ กลุ่มเดือน และคู่วันกับเดือน
        ผลนี้สำหรับความบันเทิง {SOURCE_CREDIT}
      </PageIntro>
      <BirthReader />
    </div>
  );
}
