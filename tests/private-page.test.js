import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { preparePrivatePage } from "../api/private-page.js";

test("private page routes all personal media through authorized endpoints", async () => {
  const source = await readFile(
    new URL("../private/surprise.html", import.meta.url),
    "utf8",
  );
  const page = preparePrivatePage(source);

  assert.match(page, /src="\/api\/private-media\?file=memory-0\.jpg"/);
  assert.match(page, /privateMediaUrl\(media\.src\)/);
  assert.match(page, /src="\/stickers\/dance\.webm"/);
  assert.doesNotMatch(page, /wish-list|open-wishes|Guest wishes/);
  assert.match(page, /id="private-sign-out"/);
  assert.match(page, /href="\/private-dashboard\.css"/);
  assert.doesNotMatch(page, /src="memory-[0-9]+\.jpg"/);
  assert.match(page, /finalDancer\.currentTime=0;finalDancer\.play\(\)/);
  assert.match(page, /class="final-dancer"[^>]+src="\/stickers\/dance\.webm" muted playsinline loop/);
});
