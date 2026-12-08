import { FeatureCard } from "@/components/FeatureCard";
import { DuangMark } from "@/components/DuangMark";
import { siamSiSticks } from "@/data/siamsi-sticks";
import { tarotDeck } from "@/data/tarot-cards";

const ready = [
  {
    href: "/birth",
    title: "ดวงตามวัน-ปีเกิด",
    description: "กรอกวันเกิดเพื่ออ่านปีนักษัตร วันในสัปดาห์ และกลุ่มเดือน จากคำสรุปในตำราพรหมชาติ",
    icon: "calendar" as const,
  },
  {
    href: "/sompong",
    title: "ดูสมพงศ์คู่",
    description: "เทียบปีเกิดสองคน ดูประเภท ธาตุ สมพงศ์สมบัติ และคู่ภาพปีเกิด",
    icon: "pair" as const,
  },
  {
    href: "/lucky-colors",
    title: "สีมงคลประจำวัน",
    description: "สีทั้งเจ็ดวันตามตำราพรหมชาติ เป็นคนละชุดกับสีประจำวันที่คุ้นกันทั่วไป",
    icon: "palette" as const,
  },
  {
    href: "/phone",
    title: "วิเคราะห์เบอร์โทร",
    description: "กรอกเบอร์มือถือ 10 หลัก แล้วอ่านผลรวม เลขแกน และคู่เลขที่เรียงกัน พร้อมคะแนนรวม",
    icon: "phone" as const,
  },
  {
    href: "/tarot",
    title: "ไพ่ทาโร่",
    description: "จั่วไพ่ประจำวันหนึ่งใบ หรือปูสามใบเพื่อมองอดีต ปัจจุบัน และอนาคต",
    icon: "cards" as const,
  },
  {
    href: "/siamsi",
    title: "เซียมซีออนไลน์",
    description: "เขย่าแล้วรับไม้หมายเลข 1 ถึง 28 อ่านภาพรวม งาน การเงิน ความรัก และสุขภาพ",
    icon: "sticks" as const,
  },
];

const soon = [
  {
    title: "ทำนายฝัน",
    description: "คลังความฝันกำลังเขียนอยู่ ยังไม่เปิดให้ค้น",
    icon: "moon" as const,
  },
  {
    title: "แบบทดสอบบุคลิก",
    description: "ชุดคำถามชวนรู้จักตัวเองยังอยู่ในขั้นเรียงข้อ",
    icon: "mask" as const,
  },
  {
    title: "วอลเปเปอร์มงคล",
    description: "ภาพพื้นหลังสำหรับเก็บไว้ดูจะตามมาในรอบหน้า ยังไม่มีให้ดาวน์โหลด",
    icon: "image" as const,
  },
  {
    title: "บทความ",
    description: "เรื่องสั้นเกี่ยวกับจังหวะชีวิตและการใคร่ครวญจะค่อยๆ เพิ่ม",
    icon: "scroll" as const,
  },
  {
    title: "ร้านค้า",
    description: "ชั้นสินค้ายังว่าง ยังไม่เปิดขายของใดๆ",
    icon: "bag" as const,
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <section className="text-center">
        <DuangMark className="mx-auto h-14 w-14 text-gold" />
        <p className="mt-4 text-sm tracking-wide text-gold">เพื่อความบันเทิง</p>
        <h1 className="mt-2 text-4xl font-semibold text-cream">ดวงแอป</h1>
        <p className="mt-1 text-sm tracking-[0.18em] text-gold/80">DuangApp</p>
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-mist">
          พื้นที่เงียบๆ สำหรับอ่านวันเกิด ปีนักษัตร คู่สมพงศ์ สีมงคล เบอร์โทร ไพ่ทาโร่ และเซียมซี
          ถ้อยคำทั้งชุดเขียนขึ้นใหม่ในดวงแอป
        </p>
        <ul className="mx-auto mt-6 grid max-w-sm grid-cols-3 gap-2 text-center">
          <li className="panel px-2 py-3">
            <p className="text-lg font-semibold text-gold">10</p>
            <p className="text-xs text-mist">หลักของเบอร์</p>
          </li>
          <li className="panel px-2 py-3">
            <p className="text-lg font-semibold text-gold">{tarotDeck.length}</p>
            <p className="text-xs text-mist">ใบในสำรับ</p>
          </li>
          <li className="panel px-2 py-3">
            <p className="text-lg font-semibold text-gold">{siamSiSticks.length}</p>
            <p className="text-xs text-mist">ไม้เซียมซี</p>
          </li>
        </ul>
      </section>

      <section className="mt-8" aria-label="เครื่องมือที่เปิดแล้ว">
        <h2 className="mb-3 text-sm font-medium text-gold">เปิดอ่านได้แล้ว</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {ready.map((item) => (
            <FeatureCard key={item.href} {...item} />
          ))}
        </div>
      </section>

      <section className="mt-8" aria-label="กำลังจะมา">
        <h2 className="mb-3 text-sm font-medium text-gold">กำลังจะมา</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {soon.map((item) => (
            <FeatureCard key={item.title} {...item} soon />
          ))}
        </div>
      </section>
    </div>
  );
}
