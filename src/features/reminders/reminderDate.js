import { getLocalDateKey } from "../../lib/learningActivity.js";

export function detectReminderTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Hong_Kong";
  } catch {
    return "Asia/Hong_Kong";
  }
}

export function getDateKeyForTimezone(timezone, date = new Date()) {
  const safeTimezone = String(timezone || "").trim();

  if (!safeTimezone) {
    return getLocalDateKey(date);
  }

  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: safeTimezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    const parts = Object.fromEntries(
      formatter.formatToParts(date).map((part) => [part.type, part.value]),
    );

    return `${parts.year}-${parts.month}-${parts.day}`;
  } catch {
    return getLocalDateKey(date);
  }
}
