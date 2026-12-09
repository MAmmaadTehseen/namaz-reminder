/**
 * Domain types for the namaz reminder engine.
 * This module is framework-agnostic — no imports of next/react/server-only.
 */

/** 0 = Sunday ... 6 = Saturday (matches JS Date.getDay + Intl weekday mapping used here). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** A single prayer parsed from the Canvas. */
export interface PrayerSlot {
  /** Lowercased identifier, e.g. "zuhr". Used as the stable dedupe key part. */
  key: string;
  /** Time as written, "HH:MM" 24-hour. */
  time: string;
  /** Minutes since local midnight for `time`. */
  minutes: number;
  /** Resolved lead time N (per-prayer `off=` override, else the schedule default). */
  offsetMin: number;
  /** Optional short note appended to the standard message, e.g. "on second floor". */
  note?: string;
  /** Optional full message template overriding the default; supports {time} {time24} {prayer}. */
  template?: string;
  /** Weekdays on which THIS prayer's reminder is skipped (e.g. Zuhr on Friday). */
  skipDays?: Weekday[];
  /** Per-weekday time overrides, e.g. { 3: "16:45" } for `wed=16:45`. Beats the base time. */
  weekdayTimes?: Partial<Record<Weekday, string>>;
  /** One-off date overrides, e.g. { "2026-12-25": "13:00" }. Beats weekday overrides AND `skip=`. */
  dateTimes?: Record<string, string>;
  /** false when the Canvas line was commented out (`# zuhr = ...`). */
  enabled: boolean;
  /** true when this slot was filled from last-known-good because the Canvas line failed to parse. */
  fromLastKnownGood?: boolean;
}

/** The full parsed schedule + any validation notes. */
export interface ParsedSchedule {
  /** Soft kill switch from the Canvas `Status:` line. */
  status: "on" | "off";
  /** Global lead time (from `default_offset`, else the config fallback). */
  defaultOffset: number;
  /** Days to skip (from `Weekend:`, else the config default). */
  weekendDays: Weekday[];
  /** Dates to skip, "YYYY-MM-DD" (from `Holidays:`). */
  holidays: string[];
  /** Curated verse/hadith appended to each reminder (from the Canvas `Extra:` line). Default "off". */
  extra: ExtraKind;
  /** All recognised prayer lines (enabled + disabled). */
  prayers: PrayerSlot[];
  /** Non-fatal issues (duplicate keys, unknown directives). */
  warnings: string[];
  /** Hard parse failures (malformed time lines) — trigger an owner alert. */
  errors: string[];
}

/** What the Canvas `Extra:` directive asks to append to reminders. */
export type ExtraKind = "off" | "verse" | "hadith" | "both";

/** A curated verse (Arabic + Urdu) or hadith (Urdu only) with its reference, e.g. "Qur'an 2:153". */
export interface Extra {
  /** Arabic text — verses only. */
  arabic?: string;
  urdu: string;
  ref: string;
  /** Namaz / iman guidance: the only entries quoted under the Zohr reminder. */
  zohr?: boolean;
}

/** Persisted "last valid time we saw for each prayer", used as a fallback on parse failure. */
export type LastKnownGood = Record<string, { time: string; offsetMin: number }>;

/** Result of a single tick, returned to the CI script (logged) / dashboard. */
export interface TickResult {
  status: "posted" | "skipped" | "noop" | "error";
  reason?: string;
  /** dedupe keys posted this run, e.g. ["asr@17:00"]. */
  posted: string[];
  /** prayers that were due but already sent today. */
  alreadySent: string[];
  /** prayers whose window is not open yet / already passed. */
  notDue: string[];
  /** prayers skipped today by their per-prayer `skip=` day list (e.g. Zuhr on Friday). */
  skippedDay: string[];
  /** Full text of each message built this run (posted, or would-post under DRY_RUN). */
  previews: string[];
  /** parse/network problems surfaced this run. */
  problems: string[];
  /** Canvas last-edited unix ts, when available (freshness signal). */
  canvasEditTimestamp: number | null;
  /** true when DRY_RUN suppressed real posting. */
  dryRun: boolean;
}
