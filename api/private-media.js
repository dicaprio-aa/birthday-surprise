import { methodNotAllowed, sendJson } from "./lib/http.js";
import { isPrivateMediaPath } from "./lib/private-media.js";
import {
  authorizeRecipient,
  createServiceClient,
  getSupabaseConfig,
} from "./lib/supabase.js";

const bucketName = "birthday-private-media";
const signedUrlLifetimeSeconds = 900;

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return methodNotAllowed(res, ["GET"]);
  }

  let config;
  try {
    config = getSupabaseConfig();
  } catch {
    return sendJson(res, 503, { error: "Private media is not configured yet." });
  }

  const file = typeof req.query?.file === "string" ? req.query.file : "";
  if (!isPrivateMediaPath(file)) {
    return sendJson(res, 404, { error: "Media not found." });
  }

  try {
    const authorization = await authorizeRecipient(req);
    if (authorization.kind !== "authorized") {
      const status = authorization.kind === "forbidden" ? 403 : 401;
      if (authorization.kind === "error") {
        console.error("Could not verify birthday recipient.", authorization.error.code || authorization.error.name);
        return sendJson(res, 503, { error: "Private media is temporarily unavailable." }, authorization.cookiesToSet);
      }
      return sendJson(res, status, { error: "Recipient sign-in is required." }, authorization.cookiesToSet);
    }

    const client = createServiceClient();
    const { data, error } = await client.storage
      .from(bucketName)
      .createSignedUrl(file, signedUrlLifetimeSeconds);

    if (error || !data.signedUrl) {
      console.error("Could not create a private media URL.", error?.statusCode || error?.name);
      return sendJson(res, 502, { error: "Private media could not be loaded." }, authorization.cookiesToSet);
    }

    const signedUrl = new URL(data.signedUrl);
    if (signedUrl.origin !== new URL(config.url).origin) {
      console.error("Supabase returned a private media URL for an unexpected host.");
      return sendJson(res, 502, { error: "Private media could not be loaded." }, authorization.cookiesToSet);
    }

    res.statusCode = 302;
    res.setHeader("Location", signedUrl.toString());
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    if (authorization.cookiesToSet.length > 0) {
      res.setHeader("Set-Cookie", authorization.cookiesToSet);
    }
    return res.end();
  } catch (error) {
    console.error("Private media request failed.", error.code || error.name || "UnknownError");
    return sendJson(res, 503, { error: "Private media is temporarily unavailable." });
  }
}
