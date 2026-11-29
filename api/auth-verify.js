import { methodNotAllowed, sendJson } from "./lib/http.js";
import { createSessionClient, getSupabaseConfig } from "./lib/supabase.js";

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

  const token =
    req.body && typeof req.body.token === "string" ? req.body.token.trim() : "";
  if (!/^\d{6}$/.test(token)) {
    return sendJson(res, 400, { error: "Enter the six-digit code from your email." });
  }

  try {
    const { client, cookiesToSet } = createSessionClient(req);
    const { data, error } = await client.auth.verifyOtp({
      email: config.recipientEmail,
      token,
      type: "email",
    });

    if (error || !data.user) {
      if (error) {
        console.error("Birthday sign-in code was rejected.", error.code || error.name);
      }
      return sendJson(
        res,
        400,
        { error: "That code could not be verified. Check it or request a new one." },
        cookiesToSet,
      );
    }

    const verifiedEmail =
      typeof data.user.email === "string" ? data.user.email.trim().toLowerCase() : "";
    if (verifiedEmail !== config.recipientEmail || !data.user.email_confirmed_at) {
      await client.auth.signOut({ scope: "local" });
      return sendJson(res, 403, { error: "This account is not permitted." }, cookiesToSet);
    }

    return sendJson(res, 200, { signedIn: true }, cookiesToSet);
  } catch (error) {
    console.error("Birthday sign-in verification failed.", error.code || error.name || "UnknownError");
    return sendJson(res, 502, { error: "Sign-in could not be completed. Try again shortly." });
  }
}
