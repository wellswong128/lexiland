import assert from "node:assert/strict";
import test from "node:test";

import { getDateKeyForTimezone } from "../src/features/reminders/reminderDate.js";
import {
  buildReminderSettingsPatchFromSnapshot,
  syncReminderSettingsFromSnapshot,
} from "../server/api/handlers/user-daily-snapshot.js";

test("getDateKeyForTimezone formats the calendar day in the supplied timezone", () => {
  const now = new Date("2026-01-01T01:30:00.000Z");

  assert.equal(getDateKeyForTimezone("America/Los_Angeles", now), "2025-12-31");
  assert.equal(getDateKeyForTimezone("Asia/Hong_Kong", now), "2026-01-01");
});

test("buildReminderSettingsPatchFromSnapshot keeps only valid device settings", () => {
  assert.deepEqual(
    buildReminderSettingsPatchFromSnapshot({
      locale: "en",
      timezone: "America/New_York",
    }),
    {
      locale: "en",
      timezone: "America/New_York",
    },
  );

  assert.deepEqual(
    buildReminderSettingsPatchFromSnapshot({
      locale: "zh-HK",
      timezone: "not/a-timezone",
    }),
    {
      locale: "zh-HK",
    },
  );
});

test("syncReminderSettingsFromSnapshot refreshes the user's existing settings row", async () => {
  const calls = [];
  const fakeClient = {
    from(table) {
      calls.push({ table });
      return {
        update(patch) {
          calls.push({ patch });
          return {
            eq(column, value) {
              calls.push({ column, value });
              return Promise.resolve({ error: null });
            },
          };
        },
      };
    },
  };

  await syncReminderSettingsFromSnapshot(fakeClient, "user-123", {
    locale: "en",
    timezone: "America/New_York",
  });

  assert.deepEqual(calls, [
    { table: "user_reminder_settings" },
    { patch: { locale: "en", timezone: "America/New_York" } },
    { column: "user_id", value: "user-123" },
  ]);
});
