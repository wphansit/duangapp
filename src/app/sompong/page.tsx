import type { Metadata } from "next";
import { SOURCE_CREDIT } from "@/components/fortune/Marks";
import { PageIntro } from "@/components/PageIntro";
import { SompongReader } from "@/components/sompong/SompongReader";

export const metadata: Metadata = {
  title: "ดูสมพงศ์คู่",
  description: "เทียบปีเกิดสองคนจากประเภท ธาตุ สมพงศ์สมบัติ และคู่ภาพปีเกิด ที่เรียบเรียงจากตำราพรหมชาติ เพื่อความบันเทิง",
};

export default function SompongPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <PageIntro eyebrow="เพื่อความบันเทิง" title="ดูสมพงศ์คู่">
        กรอกวันเกิดหรือปีเกิดของสองคน แล้วอ่านความเข้ากันตามประเภท ธาตุ สมพงศ์สมบัติ และคู่ภาพปีเกิด
        ผลนี้สำหรับความบันเทิง {SOURCE_CREDIT}
      </PageIntro>
      <SompongReader />
    </div>
  );
}
