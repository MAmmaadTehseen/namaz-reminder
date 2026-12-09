import { describe, it, expect } from "vitest";
import { generalSlot, isZohr, pickExtra, shuffledIndex, workdayNumber, type ExtraAt } from "./extras";
import { EXTRA_HADITH, EXTRA_VERSES } from "./extras-data";
import type { Extra, Weekday } from "./types";

const verses: Extra[] = [0, 1, 2, 3, 4, 5, 6].map((i) => ({ arabic: `ع${i}`, urdu: `آیت${i}`, ref: `Qur'an 1:${i}` }));
const hadith: Extra[] = [0, 1, 2].map((i) => ({ urdu: `حدیث${i}`, ref: `Sahih al-Bukhari ${i}` }));
const lists = { verses, hadith };
const SAT_SUN: Weekday[] = [0, 6];
const at = (dateKey: string, prayer: string, slot = 0): ExtraAt => ({ dateKey, prayer, slot, weekendDays: SAT_SUN });

/** Every Mon–Fri "YYYY-MM-DD" of a year. */
function workdays(year: number): string[] {
  const out: string[] = [];
  for (let d = new Date(Date.UTC(year, 0, 1)); d.getUTCFullYear() === year; d.setUTCDate(d.getUTCDate() + 1)) {
    if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

describe("pickExtra", () => {
  it("returns null when off or the date is malformed", () => {
    expect(pickExtra("off", at("2026-11-18", "asr"), lists)).toBeNull();
    expect(pickExtra("verse", at("18-11-2026", "asr"), lists)).toBeNull();
  });

  it("is deterministic (DRY_RUN shows what the real run posts) and moves on the next day", () => {
    const a = pickExtra("verse", at("2026-11-18", "asr", 1), lists);
    expect(pickExtra("verse", at("2026-11-18", "asr", 1), lists)).toEqual(a);
    expect(pickExtra("verse", at("2026-11-19", "asr", 1), lists)).not.toEqual(a);
  });

  it("hadith are Urdu only; verses carry Arabic + Urdu; both mixes them", () => {
    expect(pickExtra("hadith", at("2026-11-18", "asr"), lists)!.arabic).toBeUndefined();
    expect(pickExtra("verse", at("2026-11-18", "asr"), lists)!.arabic).toBeTruthy();
    const kinds = new Set(workdays(2026).map((d) => (pickExtra("both", at(d, "asr"), lists)!.arabic ? "v" : "h")));
    expect(kinds).toEqual(new Set(["v", "h"]));
  });

  it("Zohr only gets namaz/iman entries; the other prayers never do", () => {
    const tagged = { verses: verses.map((v, i) => ({ ...v, zohr: i < 3 })), hadith };
    for (const d of workdays(2026).slice(0, 60)) {
      expect(pickExtra("verse", at(d, "zuhr"), tagged)!.zohr).toBe(true);
      expect(pickExtra("verse", at(d, "Zohr"), tagged)!.zohr).toBe(true);
      for (const slot of [0, 1, 2, 3]) expect(pickExtra("verse", at(d, "asr", slot), tagged)!.zohr).toBe(false);
    }
  });

  it("falls back to the whole list when nothing is tagged for a lane", () => {
    expect(pickExtra("hadith", at("2026-11-18", "zuhr"), lists)).not.toBeNull();
  });

  it("never repeats within a day, even across a reshuffle", () => {
    const pool = Array.from({ length: 13 }, (_, i) => ({ urdu: `h${i}`, ref: `r${i}` }));
    for (const d of workdays(2027)) {
      const refs = [0, 1, 2, 3].map((slot) => pickExtra("hadith", at(d, "asr", slot), { verses: [], hadith: pool })!.ref);
      expect(new Set(refs).size).toBe(4);
    }
  });

  it("uses every entry once before any repeats", () => {
    for (const n of [7, 50, 320]) {
      for (const pass of [0, 1, 2]) {
        const seen = new Set(Array.from({ length: n }, (_, i) => shuffledIndex(n, pass * n + i, "t")));
        expect(seen.size).toBe(n);
      }
    }
  });
});

describe("generalSlot / isZohr", () => {
  it("counts only the non-Zohr prayers before this one", () => {
    const keys = ["fajr", "zuhr", "asr", "maghrib", "isha"];
    expect(keys.map((_, i) => generalSlot(keys, i))).toEqual([0, 1, 1, 2, 3]);
    expect(["zuhr", "Zohr", "dhuhr", "asr"].map(isZohr)).toEqual([true, true, true, false]);
  });
});

describe("workdayNumber", () => {
  it("skips weekends: Friday and the next Monday are consecutive", () => {
    const fri = workdayNumber("2026-12-04", SAT_SUN)!;
    expect(workdayNumber("2026-12-05", SAT_SUN)).toBe(fri + 1); // Sat: counts Fri as done
    expect(workdayNumber("2026-12-07", SAT_SUN)).toBe(fri + 1); // Mon
    expect(workdayNumber("2026-12-08", SAT_SUN)).toBe(fri + 2); // Tue
    expect(workdayNumber("2026-12-08", [])).toBe(Date.UTC(2026, 11, 8) / 86_400_000);
  });
});

describe("a real year (curated list, Mon–Fri, 4 reminders a day)", () => {
  const days = workdays(2027);

  const counts = (refs: string[]): number[] => [...refs.reduce((m, r) => m.set(r, (m.get(r) ?? 0) + 1), new Map<string, number>()).values()];
  const all = [...EXTRA_VERSES, ...EXTRA_HADITH];

  it("Zohr: every namaz/iman entry is shown before any repeats", () => {
    const n = all.filter((e) => e.zohr).length;
    const refs = days.map((d) => pickExtra("both", at(d, "zuhr"))!.ref);
    expect(new Set(refs.slice(0, Math.min(n, days.length))).size).toBe(Math.min(n, days.length));
    expect(Math.max(...counts(refs))).toBeLessThanOrEqual(2);
  });

  it("other prayers: every general entry is shown, each as often as the list size allows", () => {
    const refs = days.flatMap((d) => [0, 1, 2, 3].map((slot) => pickExtra("both", at(d, "asr", slot))!.ref));
    const n = all.filter((e) => !e.zohr).length;
    expect(new Set(refs.slice(0, n)).size).toBe(n);
    const c = counts(refs);
    expect(c.length).toBe(n);
    expect(Math.max(...c) - Math.min(...c)).toBeLessThanOrEqual(1);
  });
});

describe("curated data (extras-data.ts)", () => {
  it("has enough entries, all short (a glance, not a paragraph)", () => {
    const all = [...EXTRA_VERSES, ...EXTRA_HADITH];
    expect(all.filter((e) => e.zohr).length).toBeGreaterThanOrEqual(240);
    expect(all.filter((e) => !e.zohr).length).toBeGreaterThanOrEqual(300);
    for (const v of EXTRA_VERSES) {
      expect(v.arabic!.length).toBeLessThanOrEqual(140);
      expect(v.urdu.length).toBeLessThanOrEqual(135);
    }
    for (const h of EXTRA_HADITH) expect(h.urdu.length).toBeLessThanOrEqual(145);
  });

  it("verses are Arabic + Urdu, hadith Urdu only, with clean references", () => {
    for (const v of EXTRA_VERSES) {
      expect(v.arabic).toMatch(/[؀-ۿ]/);
      expect(v.urdu).toMatch(/[؀-ۿ]/);
      expect(v.ref).toMatch(/^Qur'an \d+:\d+$/);
    }
    for (const h of EXTRA_HADITH) {
      expect(h.arabic).toBeUndefined();
      expect(h.urdu).toMatch(/[؀-ۿ]/);
      expect(h.ref).toMatch(/^(Sahih al-Bukhari|Sahih Muslim|Sunan Abi Dawud|Jami at-Tirmidhi|Sunan an-Nasa'i|Sunan Ibn Majah) \d+$/);
    }
  });

  it("has no duplicate references", () => {
    const refs = [...EXTRA_VERSES, ...EXTRA_HADITH].map((e) => e.ref);
    expect(new Set(refs).size).toBe(refs.length);
  });
});
