import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";

test("the private page function matches Vercel config and guest wishes stay removed", async () => {
  const config = JSON.parse(
    await readFile(new URL("../vercel.json", import.meta.url), "utf8"),
  );
  assert.ok(existsSync(new URL("../api/private-page.js", import.meta.url)));
  assert.equal(config.rewrites.some((rewrite) => rewrite.source === "/wish"), false);
  assert.equal(existsSync(new URL("../api/wishes.js", import.meta.url)), false);
  assert.equal(existsSync(new URL("../public/wish.html", import.meta.url)), false);
});
