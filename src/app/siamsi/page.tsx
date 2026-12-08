import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { SiamSiShaker } from "@/components/siamsi/SiamSiShaker";

export const metadata: Metadata = {
  title: "เซียมซีออนไลน์",
  description: "เขย่าเซียมซีออนไลน์แล้วรับไม้ 1 ถึง 28 พร้อมคำอ่านภาพรวม งาน การเงิน ความรัก และสุขภาพ",
};

export default function SiamSiPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <PageIntro eyebrow="ไม้ที่ 1 ถึง 28" title="เซียมซีออนไลน์">
        เขย่าถ้วยแล้วรับไม้หนึ่งใบ แต่ละไม้มีคำกลอนและคำอ่านห้าด้านที่แต่งขึ้นใหม่สำหรับดวงแอป ใช้ใคร่ครวญได้ ไม่ใช่คำชี้ขาด
      </PageIntro>
      <SiamSiShaker />
    </div>
  );
}
