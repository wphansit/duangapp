import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readSompong } from "./sompong";

describe("sompong rules", () => {
  it("reads type, element, both sombat directions, and the birth-year pair", () => {
    const result = readSompong({ kind: "year", year: 1996 }, { kind: "year", year: 2533 });
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.reading.people[0].yearName, "ปีชวด");
    assert.equal(result.reading.people[1].yearName, "ปีมะเมีย");
    assert.equal(result.reading.people[1].zodiacYear, 1990);
    assert.equal(result.reading.type.status, "ready");
    if (result.reading.type.status !== "ready") return;
    assert.equal(result.reading.type.score, 5);
    assert.equal(result.reading.element.status, "ready");
    if (result.reading.element.status !== "ready") return;
    assert.equal(result.reading.element.score, 4);
    assert.ok(result.reading.sombat);
    assert.equal(result.reading.sombat?.forward.role, "เศรษฐี");
    assert.equal(result.reading.sombat?.backward.role, "ค้าปลา");
    assert.equal(result.reading.picture.status, "ready");
  });

  it("applies the gold-element note and flags an uncertain sombat role", () => {
    const gold = readSompong({ kind: "year", year: 1988 }, { kind: "year", year: 1995 });
    assert.equal(gold.ok, true);
    if (!gold.ok) return;
    assert.equal(gold.reading.people[0].yearName, "ปีมะโรง");
    assert.equal(gold.reading.element.status, "gold");

    const uncertain = readSompong({ kind: "year", year: 1995 }, { kind: "year", year: 2022 });
    assert.equal(uncertain.ok, true);
    if (!uncertain.ok) return;
    assert.equal(uncertain.reading.people[0].yearName, "ปีกุน");
    assert.equal(uncertain.reading.people[1].yearName, "ปีขาล");
    assert.equal(uncertain.reading.sombat?.forward.uncertain, true);
    assert.equal(uncertain.reading.sombat?.forward.role, "เทวดา");
  });

  it("leaves pairs the book does not state, and keeps conflicting pairs unresolved", () => {
    const missing = readSompong({ kind: "date", year: 1990, month: 8, day: 1 }, { kind: "year", year: 1989 });
    assert.equal(missing.ok, true);
    if (!missing.ok) return;
    assert.equal(missing.reading.type.status, "missing");

    const sameWater = readSompong({ kind: "year", year: 1996 }, { kind: "year", year: 1995 });
    assert.equal(sameWater.ok, true);
    if (!sameWater.ok) return;
    assert.equal(sameWater.reading.element.status, "missing");

    const conflict = readSompong({ kind: "year", year: 1999 }, { kind: "year", year: 1995 });
    assert.equal(conflict.ok, true);
    if (!conflict.ok) return;
    assert.equal(conflict.reading.picture.status, "conflict");
    if (conflict.reading.picture.status !== "conflict") return;
    assert.equal(conflict.reading.picture.mentions.length, 3);
  });

  it("marks the repeated female-deva rule as uncertain", () => {
    const result = readSompong({ kind: "year", year: 1990 }, { kind: "year", year: 1991 });
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.reading.type.status, "ready");
    if (result.reading.type.status !== "ready") return;
    assert.equal(result.reading.type.uncertain, true);
    assert.equal(result.reading.type.score, 3);
  });

  it("uses the Gregorian year by default for a full date", () => {
    const result = readSompong({ kind: "date", year: 1996, month: 3, day: 1 }, { kind: "year", year: 1996 });
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.reading.people[0].yearName, "ปีชวด");
    assert.match(result.reading.people[0].zodiacNote, /ค\.ศ\. 1996/);
    assert.equal(result.reading.people[1].yearName, "ปีชวด");
  });

  it("counts a date before waxing 1 of month 5 as the previous zodiac year", () => {
    const result = readSompong(
      { kind: "date", year: 1996, month: 3, day: 1 },
      { kind: "year", year: 1996 },
      "month-5",
    );
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.reading.people[0].yearName, "ปีกุน");
    assert.match(result.reading.people[0].zodiacNote, /ค\.ศ\. 1995/);
    assert.equal(result.reading.people[0].lunarLabel?.includes("เดือน ๔"), true);
    assert.equal(result.reading.people[1].yearName, "ปีชวด");
    assert.equal(result.reading.people[1].fromYearOnly, true);
    assert.match(result.reading.people[1].zodiacNote, /ยังไม่มีวันเกิด/);
    assert.equal(result.reading.people[1].lunarLabel, null);
  });

  it("uses the birth-certificate boundary for a full date and leaves a year-only entry unchanged", () => {
    const result = readSompong(
      { kind: "date", year: 1996, month: 3, day: 1 },
      { kind: "year", year: 1996 },
      "month-1",
    );
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.reading.people[0].yearName, "ปีชวด");
    assert.equal(result.reading.people[1].yearName, "ปีชวด");
    assert.match(result.reading.people[1].zodiacNote, /ยังไม่มีวันเกิด/);
  });
});
