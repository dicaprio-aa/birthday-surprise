import { methodNotAllowed, sendJson } from "./lib/http.js";
import { createPublicAuthClient, getSupabaseConfig } from "./lib/supabase.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return methodNotAllowed(res, ["POST"]);
  }

  let config;
  try {
    config = getSupabaseConfig();
  } catch {
    return sendJson(res, 503, { error: "Sign-in is not configured yet." });
  }

  const email =
    req.body && typeof req.body.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";
  if (!email || email !== config.recipientEmail) {
    return sendJson(res, 400, { error: "Use the configured recipient email." });
  }

  try {
    const client = createPublicAuthClient();
    const { error } = await client.auth.signInWithOtp({
      email: config.recipientEmail,
      options: { shouldCreateUser: false },
    });

    if (error) {
      console.error("Could not send birthday sign-in code.", error.code || error.name);
      return sendJson(res, 502, { error: "Could not send a sign-in code. Try again shortly." });
    }

    return sendJson(res, 200, { sent: true });
  } catch (error) {
    console.error("Birthday sign-in request failed.", error.code || error.name || "UnknownError");
    return sendJson(res, 502, { error: "Could not send a sign-in code. Try again shortly." });
  }
}
