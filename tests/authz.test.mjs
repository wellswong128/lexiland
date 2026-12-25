import assert from "node:assert/strict";
import test from "node:test";

import { requireAiApiAccess } from "../server/api/_authz.js";

const ORIGINAL_IMPORT_API_KEY = process.env.IMPORT_API_KEY;
const ORIGINAL_VERCEL = process.env.VERCEL;

function restoreEnv() {
  if (ORIGINAL_IMPORT_API_KEY === undefined) {
    delete process.env.IMPORT_API_KEY;
  } else {
    process.env.IMPORT_API_KEY = ORIGINAL_IMPORT_API_KEY;
  }

  if (ORIGINAL_VERCEL === undefined) {
    delete process.env.VERCEL;
  } else {
    process.env.VERCEL = ORIGINAL_VERCEL;
  }
}

test.afterEach(restoreEnv);

test("AI API access rejects anonymous requests", async () => {
  delete process.env.IMPORT_API_KEY;

  await assert.rejects(
    () => requireAiApiAccess({ headers: {} }),
    (error) => {
      assert.equal(error.statusCode, 401);
      assert.match(error.message, /sign in to use AI features/i);
      return true;
    },
  );
});

test("AI API access still allows the configured import API key", async () => {
  process.env.IMPORT_API_KEY = "test-import-key";

  const result = await requireAiApiAccess({
    headers: {
      "x-lexiland-import-key": "test-import-key",
    },
  });

  assert.deepEqual(result, { source: "import-key", role: "owner", user: null });
});

test("AI API access rejects mismatched import API keys before auth lookup", async () => {
  process.env.IMPORT_API_KEY = "expected-key";

  await assert.rejects(
    () =>
      requireAiApiAccess({
        headers: {
          "x-lexiland-import-key": "wrong-key",
        },
      }),
    (error) => {
      assert.equal(error.statusCode, 401);
      assert.match(error.message, /invalid import api key/i);
      return true;
    },
  );
});
