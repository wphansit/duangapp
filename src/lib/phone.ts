import {
  digitMeanings,
  pairMeanings,
  sumMeaningFor,
  type DigitMeaning,
  type PairMeaning,
  type SumMeaning,
} from "@/data/phone-meanings";

const THAI_DIGITS = "๐๑๒๓๔๕๖๗๘๙";

/** เลขศาสตร์เบอร์มงคลอ่านเจ็ดหลักท้าย สามหลักแรกเป็นรหัสเครือข่ายจึงไม่นำมาอ่านคู่ */
export const PAIR_START = 3;

/** หกคู่ที่เหลื่อมกันในเจ็ดหลักท้าย คู่ท้ายมีน้ำหนักมากสุด */
const PAIR_WEIGHTS = [1, 1.1, 1.2, 1.4, 1.7, 2.2];

/** ผลรวมเป็นส่วนประกอบรอง คู่เลขเป็นหลัก */
const SUM_SHARE = 0.15;
const SUM_SCORE_GOOD = 92;
const SUM_SCORE_PLAIN = 62;

export const pairSlotLabels = ["คู่แรก", "คู่สอง", "คู่สาม", "คู่สี่", "คู่ห้า", "คู่ท้าย"];

export const pairLoudness = ["เบา", "เบา", "กลาง", "กลาง", "ดัง", "ดังสุด"];

export type PhoneGradeKey = "high" | "good" | "mid" | "low" | "care";

export type PhoneGrade = {
  key: PhoneGradeKey;
  label: string;
  summary: string;
};

export type PairReading = PairMeaning & {
  index: number;
  weight: number;
};

export type DigitEcho = {
  digit: number;
  count: number;
  meaning: DigitMeaning;
};

export type PhoneReading = {
  digits: string;
  formatted: string;
  sum: number;
  sumMeaning: SumMeaning;
  pairs: PairReading[];
  echoes: DigitEcho[];
  score: number;
  grade: PhoneGrade;
  tail: PairReading;
  best: PairReading;
  concern: PairReading;
};

export function normalizePhone(input: string): string {
  const mapped = [...input]
    .map((char) => {
      const thaiIndex = THAI_DIGITS.indexOf(char);
      return thaiIndex >= 0 ? String(thaiIndex) : char;
    })
    .join("");
  return mapped.replace(/\D/g, "");
}

export function formatPhone(digits: string): string {
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
}

export function validatePhone(
  input: string,
): { ok: true; digits: string } | { ok: false; message: string } {
  const digits = normalizePhone(input);
  if (!digits) {
    return { ok: false, message: "กรอกเบอร์มือถือก่อนเปิดอ่าน" };
  }
  if (digits.length !== 10) {
    return { ok: false, message: "เบอร์ต้องเป็นตัวเลข 10 หลัก" };
  }
  if (!digits.startsWith("0")) {
    return { ok: false, message: "เบอร์มือถือต้องขึ้นต้นด้วย 0" };
  }
  return { ok: true, digits };
}

export function gradeFor(score: number): PhoneGrade {
  if (score >= 82) {
    return {
      key: "high",
      label: "มงคลเด่น",
      summary: "คู่เลขส่วนใหญ่เป็นคู่ดีตามตำรา โดยเฉพาะช่วงท้ายเบอร์",
    };
  }
  if (score >= 70) {
    return {
      key: "good",
      label: "ดี",
      summary: "คู่ดีมากกว่าคู่เสีย มีบางคู่ที่ตำราเตือนไว้",
    };
  }
  if (score >= 58) {
    return {
      key: "mid",
      label: "ปานกลาง",
      summary: "มีทั้งคู่ดีและคู่ที่ตำราเตือน ปนกันพอๆ กัน",
    };
  }
  if (score >= 46) {
    return {
      key: "low",
      label: "ควรระวัง",
      summary: "คู่ที่ตำราเตือนมีมากกว่าคู่ดี อ่านเป็นข้อเตือนใจได้",
    };
  }
  return {
    key: "care",
    label: "ตำราไม่นิยม",
    summary: "คู่เลขส่วนใหญ่เป็นคู่ที่ตำราเตือน โดยเฉพาะช่วงท้ายเบอร์ เป็นความเชื่อ ไม่ใช่คำตัดสิน",
  };
}

export function analyzePhone(digits: string): PhoneReading {
  const numbers = [...digits].map(Number);
  const sum = numbers.reduce((total, digit) => total + digit, 0);
  const sumMeaning = sumMeaningFor(sum);

  let weighted = 0;
  let weightTotal = 0;
  const pairs: PairReading[] = PAIR_WEIGHTS.map((weight, index) => {
    const start = PAIR_START + index;
    const meaning = pairMeanings[digits.slice(start, start + 2)];
    weighted += meaning.score * weight;
    weightTotal += weight;
    return { ...meaning, index, weight };
  });

  const pairScore = weighted / weightTotal;
  const sumScore = sumMeaning.good ? SUM_SCORE_GOOD : SUM_SCORE_PLAIN;
  const score = Math.round(pairScore * (1 - SUM_SHARE) + sumScore * SUM_SHARE);

  const counts = new Map<number, number>();
  for (const digit of numbers.slice(PAIR_START)) {
    counts.set(digit, (counts.get(digit) ?? 0) + 1);
  }

  const echoes: DigitEcho[] = [...counts.entries()]
    .filter(([, count]) => count >= 3)
    .map(([digit, count]) => ({ digit, count, meaning: digitMeanings[digit] }));

  const tail = pairs[pairs.length - 1];
  const best = pairs.reduce((current, item) => (item.score > current.score ? item : current));
  const concern = pairs.reduce((current, item) => (item.score < current.score ? item : current));

  return {
    digits,
    formatted: formatPhone(digits),
    sum,
    sumMeaning,
    pairs,
    echoes,
    score,
    grade: gradeFor(score),
    tail,
    best,
    concern,
  };
}
