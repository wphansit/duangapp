export function Disclaimer() {
  return (
    <aside className="panel px-4 py-4">
      <p className="text-sm font-medium text-gold">เพื่อความบันเทิง</p>
      <p className="mt-2 text-sm leading-relaxed text-mist">
        คำอ่านในดวงแอปแต่งขึ้นเพื่อความบันเทิงและการใคร่ครวญเท่านั้น ไม่ใช่คำทำนายที่พิสูจน์ได้
        และไม่ใช่คำแนะนำด้านการแพทย์ การเงิน กฎหมาย หรือความสัมพันธ์ อย่านำผลไปใช้ตัดสินการเดิมพัน
        การลงทุน หรืออาการเจ็บป่วย หากไม่สบายให้ปรึกษาผู้เชี่ยวชาญ
      </p>
    </aside>
  );
}

export function ShortNote() {
  return <p className="text-center text-xs leading-relaxed text-mist/80">ผลนี้ทำขึ้นเพื่อความบันเทิงเท่านั้น</p>;
}
