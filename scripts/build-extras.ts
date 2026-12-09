/**
 * Builds src/core/extras-data.ts — the curated daily-life-guidance verses and hadith quoted under
 * reminders (Canvas `Extra:`). Text is fetched verbatim from free, keyless sources, never typed by hand:
 *   verses -> api.alquran.cloud  Arabic (quran-uthmani) + Urdu (ur.ahmedali, Ahmed Ali — a plain, meaning-based
 *             translation; Kanzul Iman read too word-for-word out of context)
 *   hadith -> fawazahmed0 hadith-api  Urdu only (urd-<book> editions), the Prophet's ﷺ words
 *             extracted from the narration (the chain of narrators is dropped)
 *
 *   Sunan Abi Dawud / Tirmidhi / Nasa'i / Ibn Majah only where al-Albani grades the hadith sahih or hasan
 *
 * Only SHORT entries are kept (see MAX_*): a reminder should be glanceable, not a paragraph.
 * Candidates over the limit are skipped automatically, so it's fine to list generously.
 *
 * The references live in scripts/extras-refs.ts, split into a Zohr list (namaz / iman) and a general list.
 * To add or remove an entry: edit that file, then `npm run build:extras` and review the diff.
 */
import { promises as fs } from "node:fs";
import { HADITH_GENERAL, HADITH_ZOHR, VERSES_GENERAL, VERSES_ZOHR } from "./extras-refs";

const BOOKS = {
  bukhari: "Sahih al-Bukhari",
  muslim: "Sahih Muslim",
  abudawud: "Sunan Abi Dawud",
  tirmidhi: "Jami at-Tirmidhi",
  nasai: "Sunan an-Nasa'i",
  ibnmajah: "Sunan Ibn Majah",
} as const;
type Book = keyof typeof BOOKS;
/** Sahih al-Bukhari and Sahih Muslim are taken whole; every other book must be graded sahih/hasan by al-Albani. */
const GRADED: ReadonlySet<Book> = new Set(["abudawud", "tirmidhi", "nasai", "ibnmajah"]);

/** Character limits (≈ one Slack line on desktop). */
const MAX_VERSE_ARABIC = 140;
const MAX_VERSE_URDU = 135;
const MAX_HADITH_URDU = 145;
const QURAN = "https://api.alquran.cloud/v1/ayah";
/** Urdu translation edition on alquran.cloud. */
const URDU = "ur.ahmedali";
const HADITH = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions";
// jsDelivr only serves files it already has cached (the repo exceeds its 150 MB package limit);
// the same files are on GitHub directly.
const HADITH_GITHUB = "https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions";

interface Entry {
  arabic?: string;
  urdu: string;
  ref: string;
  /** Namaz / iman guidance: the only kind quoted under Zohr. */
  zohr?: true;
}

async function getJson<T>(url: string, maxAttempts = 4): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(60_000) });
      if (res.ok) return (await res.json()) as T;
      throw new Error(`HTTP ${res.status}`);
    } catch (err) {
      if (attempt >= maxAttempts) throw new Error(`${url}: ${err instanceof Error ? err.message : err}`);
      await new Promise((r) => setTimeout(r, 1000 * attempt)); // network blips / CDN 403s
    }
  }
}

const clean = (s: string): string =>
  s
    .replace(/[\u200c-\u200f\u202a-\u202e]/g, "") // invisible joiners and direction marks
    .replace(/\s+/g, " ")
    .replace(/\s+([،۔,.!؟?])/g, "$1") // "ہے ،" -> "ہے،"
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")") // "( اینٹ )" -> "(اینٹ)"
    .trim();

/**
 * The Prophet's ﷺ words from an Urdu narration: the first quoted span (” “ or "), or the text after
 * the last "فرمایا" when it isn't quoted. Null if neither is found (it's a narrator's description).
 */
export function extractSaying(urdu: string): string | null {
  const saying = rawSaying(clean(urdu));
  // Drop a leftover connector from the narration: "کہ غصہ نہ کر" / "کرتے تھے کہ تم میں ..." -> the words only.
  // ...and a narrator's afterword ("چنانچہ اس کے بعد میں ...") that follows the words.
  // ...and the translator's footnote markers ("۱؎") and leftover quote marks.
  if (!saying) return null;
  return saying
    .replace(/^.{0,15}?کہ\s+/, "")
    .replace(/\s*چنانچہ .*$/, "")
    .replace(/\s*[۰-۹0-9]+\s*؎/g, "")
    .replace(/’’|‘ ‘|''|‘‘|’|‘/g, "")
    .replace(/\s+/g, " ")
    .replace(/^[\s:،-]+|[\s:،-]+$/g, "")
    .trim();
}

/** Urdu translations can carry footnote and sajdah markers inline: "(۵۴)", "، ف۱۱۰)", "السجدة۔۵". */
export function cleanVerseUrdu(urdu: string): string {
  return clean(urdu)
    .replace(/[\s،]*\(?\s*السجد\s?ة.*$/, "")
    .replace(/[\s،]*ف\s*[۰-۹0-9]+\)?/g, "")
    .replace(/\s*\([۰-۹0-9]+\)/g, "")
    .replace(/[\s،,\-–]+$/, "")
    .trim();
}

function rawSaying(t: string): string | null {
  const open = t.search(/["“”]/);
  if (open !== -1) {
    const rest = t.slice(open + 1);
    const close = rest.search(/["“”]/);
    const saying = (close === -1 ? rest : rest.slice(0, close)).trim();
    if (saying.length >= 15) return saying.replace(/^[:،\s]+/, "");
  }
  const said = t.lastIndexOf("فرمایا");
  if (said !== -1) {
    const saying = t.slice(said + "فرمایا".length).replace(/^[\s:،]+/, "").trim();
    if (saying.length >= 15) return saying;
  }
  return null;
}

async function buildVerses(): Promise<Entry[]> {
  // One small request per verse (both editions at once), a few in parallel — robust on slow links.
  type Ayah = { data: Array<{ text: string; edition: { identifier: string } }> };
  const refs = [...VERSES_ZOHR.map((r) => [r, true] as const), ...VERSES_GENERAL.map((r) => [r, false] as const)];
  const fetched = await mapLimit(refs, 6, ([ref]) =>
    getJson<Ayah>(`${QURAN}/${ref}/editions/quran-uthmani,${URDU}`),
  );

  const out: Entry[] = [];
  refs.forEach(([ref, zohr], i) => {
    const data = fetched[i]!.data;
    const arabicRaw = data.find((d) => d.edition.identifier === "quran-uthmani")?.text;
    const urduRaw = data.find((d) => d.edition.identifier === URDU)?.text;
    if (!arabicRaw || !urduRaw) throw new Error(`verse ${ref} not found`);
    // The translation ends mid-flow verses with "،" or "-"; a standalone quote reads better without it.
    // The source prefixes ayah 1 of every surah but Al-Fatiha with the Bismillah (4 words). Its diacritics
    // aren't in a fixed order (shadda/fatha), so match the first word and drop four rather than the exact text.
    let arabic = clean(arabicRaw);
    if (ref.endsWith(":1") && ref !== "1:1" && arabic.startsWith("بِسْمِ")) arabic = arabic.split(" ").slice(4).join(" ");
    const urdu = cleanVerseUrdu(urduRaw);
    if (arabic.length > MAX_VERSE_ARABIC || urdu.length > MAX_VERSE_URDU) {
      console.warn(`skip verse ${ref}: too long (ar ${arabic.length}, ur ${urdu.length})`);
      return;
    }
    out.push({ arabic, urdu, ref: `Qur'an ${ref}`, ...(zohr ? { zohr: true as const } : {}) });
  });
  return out;
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const worker = async (): Promise<void> => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]!);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

/** al-Albani's grade is sahih or hasan (not da'if, mawdu', munkar, shadh). */
function gradedSound(grades: Array<{ name: string; grade: string }> | undefined): boolean {
  const albani = grades?.find((g) => /albani/i.test(g.name))?.grade ?? "";
  return /sahih|hasan/i.test(albani) && !/da.?if|mawdu|munkar|shadh|weak/i.test(albani);
}

async function buildHadith(): Promise<Entry[]> {
  // "book:cited" or "muslim:cited@file" (Muslim's per-file numbers are a running sequence).
  const jobs = [...HADITH_ZOHR.map((r) => [r, true] as const), ...HADITH_GENERAL.map((r) => [r, false] as const)].map(
    ([ref, zohr]) => {
      const m = /^(\w+):(\d+)(?:@(\d+))?$/.exec(ref);
      if (!m || !(m[1]! in BOOKS)) throw new Error(`bad hadith ref "${ref}"`);
      const book = m[1] as Book;
      if (book === "muslim" && !m[3]) throw new Error(`Muslim ref "${ref}" needs @file`);
      const file = Number(m[3] ?? m[2]);
      return { book, cited: Number(m[2]), zohr, url: `${HADITH}/urd-${book}/${file}.json` };
    },
  );

  // One small file per hadith (the whole-book files are several MB — too slow on a weak link).
  type One = { hadiths: Array<{ text: string; grades?: Array<{ name: string; grade: string }> }> };
  const fetched = await mapLimit(jobs, 6, ({ url }) =>
    getJson<One>(url, 1).catch(() => getJson<One>(url.replace(HADITH, HADITH_GITHUB))),
  );

  const out: Entry[] = [];
  jobs.forEach(({ book, cited, zohr }, i) => {
    const label = `${BOOKS[book]} ${cited}`;
    const h = fetched[i]!.hadiths[0];
    if (GRADED.has(book) && !gradedSound(h?.grades)) return void console.warn(`skip ${label}: not graded sahih/hasan`);
    const saying = h?.text ? extractSaying(h.text) : null;
    if (!saying) return void console.warn(`skip ${label}: no quoted saying found`);
    if (saying.length > MAX_HADITH_URDU) return void console.warn(`skip ${label}: too long (${saying.length})`);
    out.push({ urdu: saying, ref: label, ...(zohr ? { zohr: true as const } : {}) });
  });
  return out;
}

/** Drop repeats of the same words (the same saying is often in several books): first listing wins. */
function dedupe(entries: Entry[]): Entry[] {
  const seen = new Set<string>();
  return entries.filter((e) => {
    const key = e.urdu.replace(/[^\u0600-\u06ff]/g, "");
    if (seen.has(key)) return void console.warn(`skip ${e.ref}: same text as an earlier entry`), false;
    seen.add(key);
    return true;
  });
}

const verses = dedupe(await buildVerses());
const hadith = dedupe(await buildHadith());

const file = `/**
 * GENERATED by scripts/build-extras.ts — do not hand-edit (re-run \`npm run build:extras\`).
 * Daily-life guidance quoted under reminders (Canvas \`Extra:\`).
 * Verses: Arabic (Uthmani) + Urdu (Ahmed Ali) via api.alquran.cloud.
 * Hadith: Urdu via fawazahmed0/hadith-api (the Prophet's ﷺ words, chain of narrators omitted).
 * Entries marked \`zohr\` (namaz / iman) are the only ones quoted under the Zohr reminder.
 * References: scripts/extras-refs.ts.
 */
import type { Extra } from "./types";

export const EXTRA_VERSES: Extra[] = ${JSON.stringify(verses, null, 2)};

export const EXTRA_HADITH: Extra[] = ${JSON.stringify(hadith, null, 2)};
`;
await fs.writeFile("src/core/extras-data.ts", file);
const zohr = [...verses, ...hadith].filter((e) => e.zohr).length;
console.log(
  `wrote src/core/extras-data.ts: ${verses.length} verses, ${hadith.length} hadith (${zohr} for Zohr, ${verses.length + hadith.length - zohr} general)`,
);
