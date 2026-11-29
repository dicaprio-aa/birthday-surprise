import test, { before } from "node:test";
import assert from "node:assert/strict";
import privatePage from "../api/private-page.js";
import privateMedia from "../api/private-media.js";

before(() => {
  process.env.SUPABASE_URL = "https://example.supabase.co";
  process.env.SUPABASE_ANON_KEY = "test-anon-key";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role-key";
  process.env.BIRTHDAY_RECIPIENT_EMAIL = "recipient@example.test";
  process.env.NODE_ENV = "test";
});

function createResponse() {
  return {
    headers: {},
    statusCode: 0,
    body: "",
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value;
    },
    end(body = "") {
      this.body = body;
    },
  };
}

test("signed-out root requests receive login HTML, not the surprise", async () => {
  const response = createResponse();
  await privatePage(
    { method: "GET", headers: { cookie: "" } },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.match(response.headers["cache-control"], /no-store/);
  assert.match(response.body, /Recipient email/);
  assert.doesNotMatch(response.body, /Our little memories|Happy birthday my love/);
});

test("private media rejects signed-out visitors", async () => {
  const mediaResponse = createResponse();
  await privateMedia(
    {
      method: "GET",
      headers: { cookie: "" },
      query: { file: "memory-0.jpg" },
    },
    mediaResponse,
  );
  assert.equal(mediaResponse.statusCode, 401);
});

test("the public sticker is not available through the private-media allowlist", async () => {
  const response = createResponse();
  await privateMedia(
    {
      method: "GET",
      headers: { cookie: "" },
      query: { file: "stickers/dance.webm" },
    },
    response,
  );
  assert.equal(response.statusCode, 404);
});
