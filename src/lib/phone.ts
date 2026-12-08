import { digitMeanings, pairMeanings, type DigitMeaning, type PairMeaning } from "@/data/phone-meanings";

const THAI_DIGITS = "๐๑๒๓๔๕๖๗๘๙";

/** คู่ต้นเบา คู่ท้ายดังสุด ในระบบคะแนนของดวงแอป */
const PAIR_WEIGHTS = [1, 1.05, 1.1, 1.15, 1.25, 1.4, 1.55, 1.75, 2.1];

export const pairSlotLabels = ["คู่ต้น", "คู่สอง", "คู่สาม", "คู่สี่", "คู่ห้า", "คู่หก", "คู่เจ็ด", "คู่แปด", "คู่ท้าย"];

export const pairLoudness = ["เบา", "เบา", "กลาง", "กลาง", "กลาง", "ดัง", "ดัง", "ดังมาก", "ดังสุด"];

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
  steps: number[];
  root: number;
  rootMeaning: DigitMeaning;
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

export function collapseSteps(sum: number): number[] {
  const steps = [sum];
  let value = sum;
  while (value > 9) {
    value = [...String(value)].reduce((total, digit) => total + Number(digit), 0);
    steps.push(value);
  }
  return steps;
}

export function gradeFor(score: number): PhoneGrade {
  if (score >= 85) {
    return {
      key: "high",
      label: "มงคลเด่น",
      summary: "คู่เลขส่วนใหญ่ไหลไปทางเดียวกัน โดยเฉพาะช่วงท้ายเบอร์",
    };
  }
  if (score >= 72) {
    return {
      key: "good",
      label: "ราบรื่น",
      summary: "จังหวะโดยรวมใช้ได้ มีบางคู่ที่ควรเดินช้าลง",
    };
  }
  if (score >= 58) {
    return {
      key: "mid",
      label: "สายกลาง",
      summary: "มีทั้งช่วงที่หนุนและช่วงที่สะดุด สลับกันไป",
    };
  }
  if (score >= 45) {
    return {
      key: "low",
      label: "ต้องประคอง",
      summary: "เบอร์นี้เรียกความพยายามมากกว่าโชคช่วย ใช้เป็นเครื่องเตือนใจได้ดี",
    };
  }
  return {
    key: "care",
    label: "จังหวะหนัก",
    summary: "คู่เลขท้ายดึงคะแนนลง เหมาะกับการทบทวนมากกว่าการเร่ง",
  };
}

export function analyzePhone(digits: string): PhoneReading {
  const numbers = [...digits].map(Number);
  const sum = numbers.reduce((total, digit) => total + digit, 0);
  const steps = collapseSteps(sum);
  const root = steps[steps.length - 1];
  const rootMeaning = digitMeanings[root];

  let weighted = 0;
  let weightTotal = 0;
  const pairs: PairReading[] = PAIR_WEIGHTS.map((weight, index) => {
    const pair = digits.slice(index, index + 2);
    const meaning = pairMeanings[pair];
    weighted += meaning.score * weight;
    weightTotal += weight;
    return { ...meaning, index, weight };
  });

  const pairScore = weighted / weightTotal;
  const score = Math.round(pairScore * 0.78 + rootMeaning.score * 0.22);
  const counts = new Map<number, number>();
  for (const digit of numbers) {
    counts.set(digit, (counts.get(digit) ?? 0) + 1);
  }

  const echoes: DigitEcho[] = [...counts.entries()]
    .filter(([, count]) => count >= 3)
    .map(([digit, count]) => ({ digit, count, meaning: digitMeanings[digit] }));

  const tail = pairs[8];
  const best = pairs.reduce((current, item) => (item.score > current.score ? item : current));
  const concern = pairs.reduce((current, item) => (item.score < current.score ? item : current));

  return {
    digits,
    formatted: formatPhone(digits),
    sum,
    steps,
    root,
    rootMeaning,
    pairs,
    echoes,
    score,
    grade: gradeFor(score),
    tail,
    best,
    concern,
  };
}
