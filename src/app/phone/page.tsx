import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { PhoneReader } from "@/components/phone/PhoneReader";

export const metadata: Metadata = {
  title: "วิเคราะห์เบอร์โทร",
  description: "อ่านเบอร์มือถือ 10 หลักจากผลรวม เลขแกน และคู่เลขเรียง พร้อมคะแนนรวม เพื่อความบันเทิง",
};

export default function PhonePage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <PageIntro eyebrow="เบอร์มือถือ" title="วิเคราะห์เบอร์โทร">
        บวกทุกหลักจนเหลือเลขแกนหลักเดียว แล้วอ่านคู่เลขที่เหลื่อมกันเก้าคู่ โดยให้คู่ท้ายมีน้ำหนักมากกว่าคู่ต้น
        เป็นระบบตัวเลขของดวงแอปสำหรับความบันเทิง
      </PageIntro>
      <PhoneReader />
    </div>
  );
}
