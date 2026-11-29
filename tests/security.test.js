import test from "node:test";
import assert from "node:assert/strict";
import { isPrivateMediaPath } from "../api/lib/private-media.js";
import { isVerifiedRecipient } from "../api/lib/supabase.js";

test("private media paths are an explicit allowlist", () => {
  assert.equal(isPrivateMediaPath("memory-0.jpg"), true);
  assert.equal(isPrivateMediaPath("our/WhatsApp Video 2026-11-25 at 10.02.00 PM.mp4"), true);
  assert.equal(isPrivateMediaPath("../index.html"), false);
  assert.equal(isPrivateMediaPath("stickers/dance.webm"), false);
});

test("only the configured, verified email qualifies as the recipient", () => {
  assert.equal(
    isVerifiedRecipient(
      { email: "Recipient@example.test", email_confirmed_at: "2026-01-01T00:00:00Z" },
      "recipient@example.test",
    ),
    true,
  );
  assert.equal(
    isVerifiedRecipient(
      { email: "other@example.test", email_confirmed_at: "2026-01-01T00:00:00Z" },
      "recipient@example.test",
    ),
    false,
  );
  assert.equal(
    isVerifiedRecipient({ email: "recipient@example.test", email_confirmed_at: null }, "recipient@example.test"),
    false,
  );
});
