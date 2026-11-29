import { methodNotAllowed, sendJson } from "./lib/http.js";
import { createSessionClient } from "./lib/supabase.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return methodNotAllowed(res, ["POST"]);
  }

  try {
    const { client, cookiesToSet } = createSessionClient(req);
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) {
      console.error("Birthday sign-out failed.", error.code || error.name);
      return sendJson(res, 502, { error: "Could not sign out. Try again." }, cookiesToSet);
    }
    return sendJson(res, 200, { signedOut: true }, cookiesToSet);
  } catch (error) {
    console.error("Birthday sign-out failed.", error.code || error.name || "UnknownError");
    return sendJson(res, 503, { error: "Sign-out is not available right now." });
  }
}
