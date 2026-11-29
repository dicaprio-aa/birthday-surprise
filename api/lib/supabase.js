import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { parse, serialize } from "cookie";

export class ConfigurationError extends Error {}

export function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const recipientEmail = process.env.BIRTHDAY_RECIPIENT_EMAIL;

  if (!url || !anonKey || !serviceRoleKey || !recipientEmail) {
    throw new ConfigurationError("Supabase server configuration is incomplete.");
  }

  return {
    url,
    anonKey,
    serviceRoleKey,
    recipientEmail: recipientEmail.trim().toLowerCase(),
  };
}

export function createSessionClient(req) {
  const { url, anonKey } = getSupabaseConfig();
  const cookies = parse(req.headers.cookie || "");
  const cookiesToSet = [];
  const secure = process.env.NODE_ENV === "production";

  const client = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return Object.entries(cookies).map(([name, value]) => ({ name, value }));
      },
      setAll(values) {
        for (const { name, value, options } of values) {
          cookies[name] = value;
          cookiesToSet.push(
            serialize(name, value, {
              ...options,
              path: "/",
              httpOnly: true,
              secure,
              sameSite: "lax",
            }),
          );
        }
      },
    },
  });

  return { client, cookiesToSet };
}

export function createPublicAuthClient() {
  const { url, anonKey } = getSupabaseConfig();
  return createClient(url, anonKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
}

export function createServiceClient() {
  const { url, serviceRoleKey } = getSupabaseConfig();
  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
}

export function isVerifiedRecipient(user, recipientEmail) {
  return Boolean(
    user &&
      user.email_confirmed_at &&
      typeof user.email === "string" &&
      user.email.trim().toLowerCase() === recipientEmail,
  );
}

export async function authorizeRecipient(req) {
  const { recipientEmail } = getSupabaseConfig();
  const { client, cookiesToSet } = createSessionClient(req);
  const { data, error } = await client.auth.getUser();

  if (error) {
    if (error.name === "AuthSessionMissingError" || error.status === 401) {
      return { kind: "signed-out", cookiesToSet };
    }
    return { kind: "error", error, cookiesToSet };
  }

  const user = data.user;
  if (!user) {
    return { kind: "signed-out", cookiesToSet };
  }

  if (!isVerifiedRecipient(user, recipientEmail)) {
    return { kind: "forbidden", cookiesToSet };
  }

  return { kind: "authorized", client, user, cookiesToSet };
}
