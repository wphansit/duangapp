import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { PhoneReader } from "@/components/phone/PhoneReader";

export const metadata: Metadata = {
  title: "วิเคราะห์เบอร์โทร",
  description: "อ่านเบอร์มือถือ 10 หลักตามเลขศาสตร์ไทย จากคู่เลขเจ็ดหลักท้ายและผลรวม เพื่อความบันเทิง",
};

export default function PhonePage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <PageIntro eyebrow="เบอร์มือถือ" title="วิเคราะห์เบอร์โทร">
        อ่านตามเลขศาสตร์เบอร์มงคลของไทย ดูคู่เลขหกคู่ในเจ็ดหลักท้าย โดยให้คู่ท้ายมีน้ำหนักมากสุด
        แล้วดูผลรวมของทั้งสิบหลักประกอบ เป็นความเชื่อสำหรับความบันเทิง
      </PageIntro>
      <PhoneReader />
    </div>
  );
}
