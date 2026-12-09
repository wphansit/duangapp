import assert from "node:assert/strict";
import { test } from "node:test";
import { pairMeanings, sumMeaningFor } from "../data/phone-meanings";
import { analyzePhone } from "./phone";

test("คู่เลขครบ 100 คู่ และคู่สลับมีความหมายเดียวกัน", () => {
  assert.equal(Object.keys(pairMeanings).length, 100);
  assert.equal(pairMeanings["14"].text, pairMeanings["41"].text);
  assert.equal(pairMeanings["41"].title, "พุธ–อาทิตย์");
  assert.equal(pairMeanings["88"].title, "ราหูซ้อน");
});

test("คู่ที่เลขศาสตร์ไทยถือว่าเสียได้คะแนนต่ำกว่าคู่ดี", () => {
  for (const pair of ["13", "31", "18", "81", "48", "84", "88", "77", "37", "00"]) {
    assert.equal(pairMeanings[pair].tone, "bad", pair);
  }
  for (const pair of ["56", "65", "45", "24", "42", "59", "15", "99"]) {
    assert.equal(pairMeanings[pair].tone, "good", pair);
  }
});

test("อ่านเฉพาะหกคู่ในเจ็ดหลักท้าย", () => {
  const reading = analyzePhone("0814565456");
  assert.deepEqual(
    reading.pairs.map((item) => item.pair),
    ["45", "56", "65", "54", "45", "56"],
  );
  assert.equal(reading.tail.pair, "56");
  assert.equal(reading.sum, 44);
  assert.equal(reading.sumMeaning.good, true);
  assert.equal(reading.grade.key, "high");
});

test("เบอร์ที่เต็มไปด้วยคู่เสียได้เกรดต่ำ", () => {
  const reading = analyzePhone("0891318137");
  assert.equal(reading.grade.key, "care");
  assert.equal(sumMeaningFor(72).good, false);
});
